# Fase 3 — Arquitectura (apenas o que está implementado)

Monorepo inalterado (`apps/web`, `apps/admin`, `packages/design-tokens`). Sem novos pacotes de workspace (um `package.json` novo exigiria alterar o `pnpm-lock.yaml`, impossível sem rede).

## Submissões (`apps/web`)
```
POST /api/submissions  (app/api/submissions/route.ts, runtime nodejs)
  └─ lib/server/submissions/handler.ts   fluxo e códigos HTTP (dependências injectadas, sem Next)
       ├─ origem (Sec-Fetch-Site / Origin), Content-Type, tamanho (16 KiB)
       ├─ rate limit por HMAC(IP) antes de ler o corpo        → app.consume_rate_limit
       ├─ lib/server/submissions/parse.ts  corpo não fiável → regras do contrato (contract.ts)
       └─ lib/server/db.ts                gravação → app.submit_submission (idempotente)
```
- **201** só com a linha devolvida pela base de dados; **422** erros por campo; **429** + `Retry-After`; **503** falha de BD/limitador/configuração; honeypot → 400 neutro; **nunca** 201 sem gravação.
- O email não participa neste fluxo; a notificação é uma linha em `app.notifications` criada na mesma transacção.
- Logs: só eventos e códigos técnicos (nenhum dado pessoal).
- Sem `ANTISPAM_SECRET` o endpoint responde 503 (sem segredo por omissão).

## Autenticação (`apps/admin/src/lib/server/auth`) — primitivas
`password.ts` (scrypt, política 12–128, hash dummy anti-enumeração), `session.ts` (token 256 bits, só hash SHA-256, expiração por inactividade/absoluta, CSRF por HMAC, cookies `__Host-`/HttpOnly/SameSite=Strict/Secure), `permissions.ts` (ADMIN/OPERATOR/READER). **Ainda não ligadas a rotas** (login, middleware, painel: próxima etapa).

## Base de dados
Ver `docs/FASE-3-BASE-DE-DADOS.md`.
