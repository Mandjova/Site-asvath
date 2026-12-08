# Fase 3 — Operação (o que existe)

## Variáveis (ver `.env.example` de cada app)
`DATABASE_URL` (papel da app), `ANTISPAM_SECRET` (obrigatório para submissões), `AUTH_SECRET` (≥32 bytes, painel), `SITE_ALLOWED_ORIGINS`, `TRUSTED_IP_HEADER`, `NEXT_PUBLIC_SUBMISSIONS_ENDPOINT=/api/submissions`, `MIGRATION_DATABASE_URL` (só migrações/bootstrap), `WORKER_DATABASE_URL`, `NOTIFY_RECIPIENTS`, `ADMIN_BASE_URL`.

## Base de dados
`db/roles.local.sql` (apenas local) → `node scripts/db/migrate.mjs` (ligação directa, papel `asvath_migrator`) → definir palavras-passe dos papéis fora do Git.

## Worker de notificações — `node scripts/worker/run.ts` (execução única, para agendador)
Reclama pedidos pendentes com `FOR UPDATE SKIP LOCKED`, envia, fecha com backoff exponencial (máx. 4 h, 8 tentativas) e recupera `SENDING` abandonados (>10 min). **Bloqueado por dependência externa:** não há fornecedor de email aprovado nem destinatários; sem configuração o worker sai com código 3 **sem reclamar nada** (as notificações ficam `PENDING`). O email contém só categoria, referência, data/hora e ligação ao painel.

## Backups e restauro
**Não implementado nem testado.** Depende do plano Neon contratado (decisão 7) e de um teste real de restauro numa base descartável. Nenhuma garantia é afirmada.

## Deploy
**Não preparado nem executado.** Sem autorização de publicação.
