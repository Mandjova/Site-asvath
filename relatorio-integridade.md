# Fase 3 — Relatório de integridade da transferência

Gerado em 09/12/2026. Origem: repositório de trabalho (branch `fase-3`). **Nada foi aplicado no repositório oficial; não houve push, merge, reset nem limpeza; o repositório de trabalho não foi alterado** (HEAD antes e depois: `0d62f21cc20cfdb4269d9bc9a73b948b94a2a6c9`, `git status` limpo).

## 1. Esclarecimento sobre «os cinco commits»
A branch `fase-3` tem hoje **11 commits** sobre a tag `fase-2-base-validada` (não 5). Os cinco primeiros são os já entregues anteriormente (patches 0001–0005); os seis seguintes (0006–0011) foram acrescentados depois (login, painel, worker, CSP, testes de BD, documentação) e **dependem dos cinco primeiros**. Entrego por isso:
- `patches/` — a série completa, 11 patches, aplicável em sequência;
- `patches-primeiros-5/` — apenas os cinco primeiros, como pedido literalmente. **Sozinhos não contêm o login, o painel com dados reais, o worker nem a CSP.**

| Patch | Assunto |
|---|---|
| 0001 | migrações 0001–0007, papéis e executor |
| 0002 | POST /api/submissions + testes |
| 0003 | primitivas de autenticação + testes |
| 0004 | documentação inicial |
| 0005 | correcção de referência em documentação |
| 0006 | serviços de autenticação e caixa de entrada, stores PostgreSQL, testes |
| 0007 | login, middleware, painel com dados reais, mudança de estado |
| 0008 | primeiro administrador (CLI) e worker da outbox |
| 0009 | CSP Report-Only, Permissions-Policy, endpoint de relatórios |
| 0010 | testes de integração de BD (escritos, não executados) |
| 0011 | documentação: progresso, plano de integração, autenticação, segurança, operação |

## 2. Conteúdo entregue
`patches/`, `patches-primeiros-5/`, `ASVATH-SITE-fase3.bundle`, `git-log-oneline-decorate-all.txt`, `git-status-short-branch.txt`, `ficheiros-por-patch.txt`, `ficheiros-uniao.txt`, `SHA256SUMS.txt`, este relatório.
Ficheiros alterados no total: **59 novos (A) e 15 modificados (M)**, 0 apagados/renomeados. Os 15 modificados são os listados no plano de integração (env, configs, layout/páginas do painel, CSS do painel, `DECISIONS.md`, `package.json` raiz e do admin).

## 3. Verificações feitas (em clones descartáveis, fora do repositório de trabalho)
| Verificação | Resultado |
|---|---|
| `git bundle verify` | «The bundle records a complete history» |
| Refs no bundle | `refs/heads/fase-3` = 0d62f21, `refs/heads/main` = 2474074, `refs/tags/fase-2-base-validada` (anotada, aponta para 2474074), HEAD |
| Clone do bundle: commit e árvore de `fase-3` | iguais à origem (árvore `b1b575a01129a76f632a8232384159395f5c28da`) |
| `git fsck` no clone | sem erros |
| `git am` dos 11 patches sobre a tag `fase-2-base-validada` | OK, sem conflitos; **árvore resultante idêntica** à de `fase-3` |
| Testes no clone | web 59/59, admin 25/25, scripts 8/8, `db/tests` 7 *skipped*; `verify-foundation` e `verify-site` passam |

Estes testes são de unidade/simulação em Node 22; **não** são a validação de referência (Node 24, PostgreSQL 17, build, e2e).

## 4. Atenção ao integrar no repositório oficial
- **O bundle não partilha raiz com o histórico oficial.** A sua raiz é o commit criado a partir do ZIP da Fase 2 (sem `.git`); o repositório oficial tem a Fase 1 (`311eebd`) e a Fase 2 por commitar. **Não fazer `git pull`/`merge` do bundle no repositório oficial** (histórias não relacionadas). O bundle serve como arquivo de segurança e para inspecção.
- **Via recomendada:** no repositório oficial, depois de commitar a Fase 2 validada (F-08) e criar a branch `fase-3`, aplicar os patches com `git am --3way patches/*.patch`. Em conflito, parar e resolver; sem `--force` nem `reset --hard`. (Simulação anterior sobre a Fase 1 + Fase 2 reconstruída: sem conflitos; o real pode diferir se a Fase 2 tocou nos ficheiros modificados listados.)
- As correcções F-03/F-04/F-05 da auditoria não estão na base usada; não há sobreposição com os ficheiros da Fase 3.

## 5. Confirmação pedida no ponto 6 — P16
**Não posso confirmar, e a confirmação seria falsa: os patches NÃO incluem a implementação da P16 aprovada.**
- Não recebi nesta conversa a matriz de estados nem as regras de segurança aprovadas em 09/12/2026; só tenho conhecimento de que a aprovação existe pelo que me indicou agora.
- O código actual usa estados **provisórios** (os propostos em `model.ts`) e uma matriz de transições **permissiva** (qualquer estado válido da mesma categoria). Está assinalado como provisório em `apps/admin/src/lib/status-labels.ts`, `apps/admin/src/lib/server/inbox/service.ts`, `db/migrations/0003_submissoes.sql` e `0006_funcoes_privilegiadas.sql`, e na documentação.
- O `CHECK` de estados da migração 0003 e o conjunto «em aberto» do dashboard também são provisórios.
- Para implementar a P16 preciso do documento com: estados por categoria (códigos e rótulos), transições permitidas, papéis que podem executar cada transição e as regras de segurança aprovadas. Será um commit adicional (0012+), com testes, e a série deve ser regenerada.
- Por isso, **se a transferência for feita agora, a P16 terá de ser acrescentada depois**; recomendo esperar por esse commit se o objectivo é transferir a versão com a P16 aprovada.

## 6. Limitações
Série não validada no ambiente de referência: sem `pnpm install`, `tsc` do projecto, ESLint, `next build`, PostgreSQL, e2e nem regressão visual. O driver `pg` não está instalado nem aprovado. Estado completo em `docs/FASE-3-PROGRESSO.md`.
