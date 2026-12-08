-- Migração 0003_submissoes
-- Fase 3 · revisão estática feita; AINDA NÃO EXECUTADA contra PostgreSQL (ver docs/FASE-3-TESTES.md)

-- Tabela única + CHECKs (PROPOSTA; alternativa: detalhes 1:1). Limites = LIMITS de contract.ts.
-- Estados abaixo vêm de apps/admin/src/lib/model.ts e são PROPOSTAS (P16): ajustar após decisão.
CREATE TABLE app.submissions (
  id                   uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_submission_id text NOT NULL,
  category             text NOT NULL CHECK (category IN ('CONTACT_MESSAGE','QUOTE_REQUEST')),
  status               text NOT NULL,
  name                 text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 120),
  phone                text CHECK (phone IS NULL OR char_length(phone) <= 30),
  email                text CHECK (email IS NULL OR char_length(email) <= 254),
  message              text CHECK (message IS NULL OR char_length(message) <= 2000),
  service_interest     text,            -- só CONTACT_MESSAGE
  quote_service_type   text,            -- só QUOTE_REQUEST
  quote_measures       text CHECK (quote_measures IS NULL OR char_length(quote_measures) <= 120),
  quote_quantity       integer CHECK (quote_quantity IS NULL OR quote_quantity BETWEEN 1 AND 100000),
  quote_deadline       text CHECK (quote_deadline IS NULL OR char_length(quote_deadline) <= 80),
  assigned_to          uuid REFERENCES app.admin_users(id),
  created_at           timestamptz NOT NULL DEFAULT now(),
  updated_at           timestamptz NOT NULL DEFAULT now(),

  -- clientSubmissionId é entrada não fiável: formato e tamanho limitados
  CONSTRAINT sub_client_id_fmt CHECK (client_submission_id ~ '^[A-Za-z0-9._-]{8,80}$'),
  CONSTRAINT sub_contact_channel CHECK (phone IS NOT NULL OR email IS NOT NULL),
  CONSTRAINT sub_message_required CHECK (category <> 'CONTACT_MESSAGE' OR message IS NOT NULL),
  -- campos de cada modalidade não se misturam
  CONSTRAINT sub_contact_fields CHECK (
    category <> 'CONTACT_MESSAGE'
    OR (quote_service_type IS NULL AND quote_measures IS NULL AND quote_quantity IS NULL AND quote_deadline IS NULL)),
  CONSTRAINT sub_quote_fields CHECK (
    category <> 'QUOTE_REQUEST'
    OR (quote_service_type IS NOT NULL AND service_interest IS NULL)),
  -- opções do formulário (dependem de decisões de conteúdo; actualizar por migração se mudarem)
  CONSTRAINT sub_service_interest CHECK (service_interest IS NULL OR service_interest IN ('GRAFICA','VINIL','OTHER')),
  CONSTRAINT sub_quote_service CHECK (quote_service_type IS NULL OR quote_service_type IN
    ('LONA','VINIL','VINIL_FOSCO','VINIL_PERFURADO','APLICACAO_VINIL','OTHER')),
  -- estados por categoria (PROPOSTA P16)
  CONSTRAINT sub_status_valid CHECK (
    (category = 'CONTACT_MESSAGE' AND status IN ('NEW','IN_REVIEW','ANSWERED','ARCHIVED','SPAM'))
 OR (category = 'QUOTE_REQUEST'   AND status IN ('RECEIVED','IN_REVIEW','AWAITING_CLIENT','QUOTE_SENT',
                                                 'APPROVED','REJECTED','COMPLETED','CANCELLED')))
);
CREATE UNIQUE INDEX submissions_client_id_uq ON app.submissions (client_submission_id);   -- idempotência
CREATE INDEX submissions_list_idx ON app.submissions (category, status, created_at DESC);
CREATE INDEX submissions_created_idx ON app.submissions (created_at DESC);

CREATE TABLE app.submission_status_history (
  id            bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  submission_id uuid NOT NULL REFERENCES app.submissions(id) ON DELETE RESTRICT,
  from_status   text,
  to_status     text NOT NULL,
  actor_id      uuid REFERENCES app.admin_users(id),
  at            timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ssh_submission_idx ON app.submission_status_history (submission_id, at);
