-- Migração 0002_utilizadores_sessoes_auth
-- Fase 3 · revisão estática feita; AINDA NÃO EXECUTADA contra PostgreSQL (ver docs/FASE-3-TESTES.md)

CREATE TABLE app.admin_users (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email         text NOT NULL,
  name          text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 120),
  role          text NOT NULL CHECK (role IN ('ADMIN','OPERATOR','READER')),
  active        boolean NOT NULL DEFAULT true,
  password_hash text NOT NULL,                     -- hash adaptativo (Argon2id preferido); nunca a palavra-passe
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now(),
  last_login_at timestamptz,
  CONSTRAINT admin_users_email_norm CHECK (email = lower(btrim(email)) AND char_length(email) <= 254)
);
CREATE UNIQUE INDEX admin_users_email_uq ON app.admin_users (email);

CREATE TABLE app.sessions (
  id           bytea PRIMARY KEY,                  -- HASH (SHA-256) do token; o token só existe no cookie
  user_id      uuid NOT NULL REFERENCES app.admin_users(id) ON DELETE CASCADE,
  created_at   timestamptz NOT NULL DEFAULT now(),
  last_seen_at timestamptz NOT NULL DEFAULT now(),
  expires_at   timestamptz NOT NULL,
  revoked_at   timestamptz,
  CHECK (octet_length(id) = 32)
);
CREATE INDEX sessions_user_idx    ON app.sessions (user_id);
CREATE INDEX sessions_expires_idx ON app.sessions (expires_at);
