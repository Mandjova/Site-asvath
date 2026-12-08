-- Migração 0004_outbox_notificacoes
-- Fase 3 · revisão estática feita; AINDA NÃO EXECUTADA contra PostgreSQL (ver docs/FASE-3-TESTES.md)

CREATE TABLE app.notifications (
  id              bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  submission_id   uuid NOT NULL REFERENCES app.submissions(id) ON DELETE RESTRICT,
  type            text NOT NULL CHECK (type IN ('NEW_CONTACT_MESSAGE','NEW_QUOTE_REQUEST')),
  status          text NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING','SENDING','SENT','FAILED')),
  attempts        integer NOT NULL DEFAULT 0,
  next_attempt_at timestamptz NOT NULL DEFAULT now(),
  locked_at       timestamptz,
  last_error      text CHECK (last_error IS NULL OR char_length(last_error) <= 300),  -- sem dados pessoais
  created_at      timestamptz NOT NULL DEFAULT now(),
  sent_at         timestamptz,
  UNIQUE (submission_id, type)                                                         -- idempotência
);
CREATE INDEX notifications_due_idx ON app.notifications (next_attempt_at) WHERE status IN ('PENDING','SENDING');
