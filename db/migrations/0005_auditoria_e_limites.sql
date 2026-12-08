-- Migração 0005_auditoria_e_limites
-- Fase 3 · revisão estática feita; AINDA NÃO EXECUTADA contra PostgreSQL (ver docs/FASE-3-TESTES.md)

CREATE TABLE app.audit_log (
  id        bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  at        timestamptz NOT NULL DEFAULT now(),
  actor_id  uuid REFERENCES app.admin_users(id),
  action    text NOT NULL CHECK (char_length(action) <= 80),
  entity    text NOT NULL CHECK (char_length(entity) <= 60),
  entity_id text CHECK (entity_id IS NULL OR char_length(entity_id) <= 80),
  metadata  jsonb NOT NULL DEFAULT '{}'::jsonb          -- sem PII, palavras-passe nem tokens (revisto na aplicação)
);
CREATE INDEX audit_at_idx ON app.audit_log (at DESC);

-- Imutabilidade: defesa em profundidade (REVOKE nos papéis + trigger que também trava o dono).
CREATE FUNCTION app.audit_log_immutable() RETURNS trigger
LANGUAGE plpgsql SET search_path = pg_catalog AS $$
BEGIN
  RAISE EXCEPTION 'audit_log é só de inserção';
END $$;
CREATE TRIGGER audit_log_no_update_delete
  BEFORE UPDATE OR DELETE ON app.audit_log
  FOR EACH ROW EXECUTE FUNCTION app.audit_log_immutable();
CREATE TRIGGER audit_log_no_truncate
  BEFORE TRUNCATE ON app.audit_log
  FOR EACH STATEMENT EXECUTE FUNCTION app.audit_log_immutable();

-- Limites de utilização (rate limit em BD). A chave é um HMAC do IP (ANTISPAM_SECRET), nunca o IP.
CREATE TABLE app.rate_limit_buckets (
  scope        text    NOT NULL,                       -- ex.: 'submit', 'login'
  key_hash     bytea   NOT NULL CHECK (octet_length(key_hash) = 32),
  window_start timestamptz NOT NULL,
  hits         integer NOT NULL DEFAULT 0,
  PRIMARY KEY (scope, key_hash, window_start)
);
CREATE INDEX rlb_window_idx ON app.rate_limit_buckets (window_start);  -- limpeza periódica

CREATE TABLE app.login_attempts (
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  at         timestamptz NOT NULL DEFAULT now(),
  email_hash bytea CHECK (email_hash IS NULL OR octet_length(email_hash) = 32),   -- HMAC, não o email
  ip_hash    bytea CHECK (ip_hash IS NULL OR octet_length(ip_hash) = 32),
  success    boolean NOT NULL
);
CREATE INDEX login_attempts_email_idx ON app.login_attempts (email_hash, at DESC);
CREATE INDEX login_attempts_ip_idx    ON app.login_attempts (ip_hash, at DESC);
