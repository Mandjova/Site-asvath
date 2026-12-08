# Fase 3 — Estado de execução

Última actualização: 08/12/2026 (2.ª sessão). Base: `ASVATH-SITE-fase2-auditoria-final.zip`. Recuperação: tag `fase-2-base-validada`; trabalho na branch `fase-3`. Integração com o repositório oficial: ver `FASE-3-PLANO-INTEGRACAO.md` (proposta, não aplicada).

**A Fase 3 NÃO está tecnicamente concluída.** Falta toda a validação em ambiente real (secção «Validação obrigatória»).

## Legenda
**IMPL** implementado · **TEST-U** testado só em unidade/simulação (Node 22) · **NÃO TEST** não testado · **BLOQ** bloqueado · **DEC** pendente de decisão · **EXT** pendente de serviço externo · **NI** não implementado.

## Estado por funcionalidade
| # | Funcionalidade | Estado |
|---|---|---|
| 1 | Login/logout, sessões (hash do token), expiração, CSRF, cookies, throttling | IMPL · TEST-U (armazenamento simulado) · NÃO TEST contra BD/Next/browser. Mecanismo provisório (scrypt) — **DEC P12** |
| 2 | Protecção de rotas (middleware + `requireSession` em páginas/acções) | IMPL · NÃO TEST (sem servidor Next) |
| 3 | Autorização por papéis (ADMIN/OPERATOR/READER) | IMPL · TEST-U · matriz **DEC** |
| 4 | Primeiro administrador (CLI interactiva) | IMPL · TEST-U (lógica) · NÃO TEST contra BD |
| 5 | Painel com dados reais (dashboard, caixa de entrada, detalhe) | IMPL · NÃO TEST (sem BD nem build); tipos verificados só de forma aproximada |
| 6 | Pesquisa e filtros (SQL parametrizado, paginação) | IMPL · TEST-U (construção da consulta) · NÃO TEST contra BD |
| 7 | Alteração de estados | IMPL (estados **provisórios**) · TEST-U · **DEC P16** (matriz de transições permissiva até aprovação) |
| 8 | Histórico de alterações | IMPL (função SQL + leitura no detalhe) · NÃO TEST contra BD |
| 9 | Outbox transaccional (na mesma transacção da submissão) | IMPL em SQL · teste de BD escrito · NÃO TEST |
| 10 | Worker de notificações | IMPL (núcleo + execução única) · TEST-U · **BLOQ/EXT**: sem fornecedor, remetente nem destinatários aprovados — não reclama nada sem configuração |
| 11 | CSP | **Report-Only** IMPL + endpoint de relatórios · TEST-U (configuração e resumo). Política estrita (nonce) **NI** |
| 12 | `POST /api/submissions` e formulário | IMPL · TEST-U · NÃO TEST contra BD/Next. Activação: `NEXT_PUBLIC_SUBMISSIONS_ENDPOINT=/api/submissions` |
| 13 | Migrações 0001–0007, papéis, auditoria imutável | IMPL em SQL · revistas estaticamente · **NÃO EXECUTADAS** · testes de permissões escritos, **não executados** |
| 14 | Driver PostgreSQL `pg` | **EXT/DEC**: sem rede; por aprovar (decisão 15) e instalar; actualizar lockfile e `verify-site` |
| 15 | HSTS | **BLOQ**: HTTPS/domínio por confirmar |
| 16 | Backups e restauro | **NI** (depende do plano Neon, decisão 7) |
| 17 | Retenção/eliminação, textos de privacidade | **DEC** 8 e 13 |
| 18 | Testes e2e, regressão visual, build, ESLint, `pnpm install` | **NI/NÃO TEST** (exigem Node 24, pnpm, rede, Chromium) |
| 19 | Deploy | **NI** (sem autorização de publicação) |

## Testes executados nesta sessão (Node 22; **não são validação de produção**)
| Suite | Resultado |
|---|---|
| `apps/web` | 59/59 (29 pré-existentes + 30 novos) |
| `apps/admin` | 25/25 (todos novos) |
| `packages/design-tokens` | 7/7 |
| `scripts/` (worker, bootstrap) | 8/8 |
| `db/tests` (permissões, idempotência, concorrência, constraints, rate limit) | 7 escritos · **7 skipped** (sem PostgreSQL) |
| `verify-foundation`, `verify-site` | passam |
| Verificação de tipos | **aproximada** com TypeScript 6 e stubs de React/Next (o `tsc` do projecto não correu): sem erros nos ficheiros novos, excepto os causados pelos stubs |

## Validação obrigatória ainda por fazer (ambiente de referência)
Node ≥ 24.12 · pnpm compatível com o lockfile · PostgreSQL 17 · rede · driver aprovado · BD de testes isolada:
`pnpm install --frozen-lockfile` · `tsc` · ESLint · `next build` · migrações desde base vazia · `db/tests` com papéis reais · testes de autenticação, submissões, idempotência e outbox contra a BD · e2e de browser · regressão visual da Fase 2 · teste real de backup/restauro.

## Decisões do proprietário que bloqueiam ou condicionam (resumo; detalhe em `FASE-3-DECISOES-PENDENTES.md`)
Alojamento e região · domínio/DNS · fornecedor e remetente de email · destinatários · mecanismo de autenticação (scrypt provisório) · recuperação/2FA · estados e transições (P16) · retenção · anexos (desactivados) · regras dos campos · primeiro administrador · política de logs · textos legais · dependências externas (driver `pg`).

## Aviso sobre a base
O ZIP oficial não tinha `.git`; a tag e a branch foram criadas localmente a partir dele. As correcções F-03/F-04/F-05 da auditoria da Fase 2 não estão nesse ZIP; a Fase 3 não toca nos ficheiros envolvidos.
