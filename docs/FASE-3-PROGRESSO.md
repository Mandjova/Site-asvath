# Fase 3 — Estado de execução (08/12/2026)

Base: `ASVATH-SITE-fase2-auditoria-final.zip` (indicada pelo proprietário). Ponto de recuperação: tag `fase-2-base-validada`; trabalho na branch `fase-3`.
Legenda: **IT** implementado e testado · **INT** implementado, não testado integralmente · **EXT** pendente de configuração externa · **DEC** pendente de decisão · **NI** não implementado.

## Aviso sobre a base
O ZIP oficial não inclui `.git`. O commit/tag foram criados **a partir desse ZIP** (histórico novo: não contém o commit da Fase 1 nem o remoto GitHub). É preciso reconciliar com o repositório do proprietário (opções no relatório da sessão: aplicar os patches `fase-3-patches` sobre o repositório do proprietário, ou adoptar este repositório). A auditoria da Fase 2 listava correcções (F-03, F-04/F-05) que **não estão neste ZIP**; se o proprietário as aplicou, vêm noutro commit — a Fase 3 não toca nos ficheiros envolvidos (`loading.tsx`, `Reveal`).

## Limitações do ambiente desta sessão
Node 22 (projecto exige ≥ 24.12), **sem pnpm, sem `node_modules`, sem rede e sem PostgreSQL**. Por isso **não foram executados**: `pnpm install --frozen-lockfile`, `tsc`, ESLint, `next build`, testes contra PostgreSQL, testes de browser/e2e e regressão visual.

## Estado por requisito

| Requisito | Estado | Nota |
|---|---|---|
| Ponto de recuperação Git + branch | IT | Ver aviso acima |
| Migrações 0001–0007 (esquema, papéis, constraints, funções) | **INT** | Revistas estaticamente (corrigidas colisões de nomes em PL/pgSQL); **nunca executadas**. Executor `scripts/db/migrate.mjs` também não testado |
| Papéis `asvath_*` e permissões | **INT** | Definidos em SQL; testes positivos/negativos **por escrever e executar** (lista em `docs/FASE-3-BASE-DE-DADOS.md`) |
| `POST /api/submissions`: validação servidor, normalização, honeypot, limites de corpo, origem, rate limit, idempotência, 201/422/429/503 | **INT** | Lógica pura **testada** (26 testes com BD simulada); não testado contra PostgreSQL nem num servidor Next real |
| Ligação `pg` | **EXT** | Driver por instalar (sem rede). `lib/server/db.ts` carrega-o dinamicamente |
| Formulário ligado ao backend | INT | Activa-se com `NEXT_PUBLIC_SUBMISSIONS_ENDPOINT=/api/submissions`; **nenhum ficheiro de UI foi alterado** |
| Hash de palavras-passe, tokens, CSRF, cookies, expiração, matriz de papéis | **IT (unidade)** | 10 testes. scrypt; Argon2id não verificável aqui |
| Login/logout, sessões em BD, middleware, rotas protegidas, primeiro administrador | NI | Próxima etapa |
| Painel com dados reais, estados, histórico | NI / DEC | Estados dependem de P16 |
| Outbox, worker, email | NI / EXT | Funções SQL escritas (INT); envio depende de fornecedor, remetente e destinatários |
| CSP, HSTS, Permissions-Policy | NI | HSTS depende de HTTPS confirmado |
| Auditoria (tabela imutável) | INT | SQL; sem escrita pela aplicação ainda |
| Backups e restauro | NI | Depende do plano Neon e de um teste real |
| Testes e2e, regressão visual, build | NI | Exigem ambiente com Node 24, pnpm, rede e Chromium |

## Verificadores do projecto (executáveis aqui)
`node scripts/verify-foundation.mjs` e `node scripts/verify-site.mjs`: **passam** com as alterações (a instalação de `node_modules` não pôde ser verificada).
Testes unitários: web 55/55 (29 existentes + 26 novos), admin 10/10 (novos), design-tokens 7/7.
