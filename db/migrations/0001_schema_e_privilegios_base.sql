-- Migração 0001_schema_e_privilegios_base
-- Fase 3 · revisão estática feita; AINDA NÃO EXECUTADA contra PostgreSQL (ver docs/FASE-3-TESTES.md)

CREATE SCHEMA IF NOT EXISTS app AUTHORIZATION asvath_migrator;

-- Fechar o schema public e o que vier por omissão.
REVOKE ALL ON SCHEMA public FROM PUBLIC;
REVOKE ALL ON SCHEMA app    FROM PUBLIC;

GRANT USAGE ON SCHEMA app TO asvath_definer, asvath_web, asvath_admin, asvath_worker;

-- Novos objectos criados pelo migrator NÃO herdam permissões automáticas.
ALTER DEFAULT PRIVILEGES FOR ROLE asvath_migrator IN SCHEMA app REVOKE ALL ON TABLES    FROM PUBLIC;
ALTER DEFAULT PRIVILEGES FOR ROLE asvath_migrator IN SCHEMA app REVOKE ALL ON SEQUENCES FROM PUBLIC;
ALTER DEFAULT PRIVILEGES FOR ROLE asvath_migrator IN SCHEMA app REVOKE ALL ON FUNCTIONS FROM PUBLIC;
-- (por defeito o PostgreSQL dá EXECUTE a PUBLIC em funções novas: o REVOKE acima corrige isso.)
