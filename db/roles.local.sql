-- Papéis de DESENVOLVIMENTO/CI (PostgreSQL local). Palavras-passe NUNCA aqui: defini-las fora do Git
-- (ex.: ALTER ROLE asvath_web PASSWORD '...' com variáveis do ambiente). Na Neon, criar os papéis pela
-- consola/API e confirmar na documentação actual como se atribuem e se podem ter LOGIN.
DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'asvath_migrator') THEN CREATE ROLE asvath_migrator LOGIN; END IF;
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'asvath_definer')  THEN CREATE ROLE asvath_definer NOLOGIN; END IF;
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'asvath_web')      THEN CREATE ROLE asvath_web LOGIN; END IF;
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'asvath_admin')    THEN CREATE ROLE asvath_admin LOGIN; END IF;
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'asvath_worker')   THEN CREATE ROLE asvath_worker LOGIN; END IF;
END $$;
