# Fase 3 — Testes

## Executados nesta sessão (Node 22, sem BD, sem browser)
| Suite | Resultado |
|---|---|
| `apps/web` — `node --test "src/**/*.test.ts"` | 55/55 (29 pré-existentes + 26 novos: parse, handler, adaptador SQL) |
| `apps/admin` — `node --test "src/**/*.test.ts"` | 10/10 (auth: hash, tokens, expiração, CSRF, cookies, permissões) |
| `packages/design-tokens` | 7/7 |
| `scripts/verify-foundation.mjs`, `scripts/verify-site.mjs` | passam (instalação não verificada) |

Cobrem: 201 só após gravação; BD/limitador/segredo em falta ⇒ 503; 422/429/413/415/405/403/400; honeypot; idempotência (simulada); consulta SQL constante com dados só em parâmetros; log sem dados pessoais; compatibilidade das respostas com `parseSubmissionResponse` do cliente.

## NÃO executados (requerem ambiente completo)
`pnpm install --frozen-lockfile`, `tsc`, ESLint, `next build`; migrações e permissões em PostgreSQL; concorrência; integração HTTP real; e2e/regressão visual (Chromium); testes de notificações, login e CSP. **Não há qualquer afirmação de que passam.**

## Comandos para o ambiente completo
```
pnpm install --frozen-lockfile && pnpm check
docker compose up -d db   # PostgreSQL 17 local; criar papéis (db/roles.local.sql) e correr scripts/db/migrate.mjs
```
