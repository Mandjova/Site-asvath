# Fase 3 — Testes

## Executados nesta sessão (Node 22, sem BD, sem browser)
| Suite | Resultado |
|---|---|
| `apps/web` — `node --test "src/**/*.test.ts"` | 59/59 (29 pré-existentes + 30 novos: parse, handler, adaptador SQL, CSP) |
| `apps/admin` — `node --test "src/**/*.test.ts"` | 25/25 (hash, tokens, expiração, CSRF, cookies, permissões, serviço de login/sessões, listagem/filtros, estados) |
| `scripts/` — worker e bootstrap | 8/8 |
| `db/tests` — permissões por papel real, idempotência, concorrência da outbox, constraints, rate limit | 7 escritos, **7 skipped** (sem PostgreSQL): **não executados** |
| `packages/design-tokens` | 7/7 |
| `scripts/verify-foundation.mjs`, `scripts/verify-site.mjs` | passam (instalação não verificada) |

Cobrem: 201 só após gravação; BD/limitador/segredo em falta ⇒ 503; 422/429/413/415/405/403/400; honeypot; idempotência (simulada); consulta SQL constante com dados só em parâmetros; log sem dados pessoais; compatibilidade das respostas com `parseSubmissionResponse` do cliente.

## NÃO executados (requerem ambiente completo)
`pnpm install --frozen-lockfile`, `tsc`, ESLint, `next build`; migrações e permissões em PostgreSQL (testes escritos em `db/tests`); concorrência; integração HTTP real; e2e/regressão visual (Chromium); testes de notificações, login e CSP. **Não há qualquer afirmação de que passam.**

## Comandos para o ambiente completo
```
pnpm install --frozen-lockfile && pnpm check
docker compose up -d db   # PostgreSQL 17 local; criar papéis (db/roles.local.sql) e correr scripts/db/migrate.mjs
```
