# Fase 3 — Base de dados

**Estado: migrações revistas, NÃO executadas.** Ficheiros: `db/migrations/0001…0007`, `db/roles.local.sql` (papéis locais), `scripts/db/migrate.mjs`.

| Migração | Conteúdo |
|---|---|
| 0001 | Schema `app`; fecha `public`; `ALTER DEFAULT PRIVILEGES` (sem grants automáticos) |
| 0002 | `admin_users`, `sessions` (guarda hash do token) |
| 0003 | `submissions` (tabela única, CHECKs por categoria, `UNIQUE(client_submission_id)`), `submission_status_history` |
| 0004 | `notifications` (outbox, `UNIQUE(submission_id,type)`) |
| 0005 | `audit_log` (imutável: triggers), `rate_limit_buckets`, `login_attempts` |
| 0006 | Funções `SECURITY DEFINER` (dono `asvath_definer`, `search_path` fixo, EXECUTE explícito): `submit_submission`, `consume_rate_limit`, `change_submission_status`, `claim_notifications`, `finish_notification` |
| 0007 | Grants por papel; `REVOKE UPDATE, DELETE, TRUNCATE` em auditoria/histórico |

Estados em `submissions` são **os propostos** (P16, por aprovar). Sem faturação, catálogos nem anexos.

## Papéis
`asvath_web` só EXECUTE em `submit_submission` e `consume_rate_limit`. `asvath_admin`: leitura, gestão de utilizadores/sessões, INSERT em auditoria, `change_submission_status`. `asvath_worker`: só `claim_notifications` e `finish_notification`. `asvath_migrator`: dono do esquema (CI/deploy).

## Testes de permissões a executar (por papel real)
web: SELECT/INSERT directo → erro; `submit_submission` → ok; repetição do mesmo `client_submission_id` → mesmo id e uma só notificação · admin: UPDATE/DELETE/TRUNCATE em `audit_log` → erro; UPDATE directo em `submissions` → erro; DDL → erro · worker: SELECT em tabelas → erro; dois workers nunca recebem a mesma notificação · PUBLIC: EXECUTE e USAGE → erro · novas tabelas sem grants automáticos · constraints (categoria/estado/quantidade/canal de contacto/formato do id).

## Pontos abertos
Neon (pooling e funções `SECURITY DEFINER`, criação de papéis), rate limit em BD vs outro armazenamento (D-02), `asvath_admin` lê `password_hash` (avaliar função de verificação), retenção/limpeza (P13).
