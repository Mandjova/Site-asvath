# Fase 3 — Plano de integração com o repositório oficial

**Estado: PROPOSTA. Nada foi aplicado ao repositório oficial. O repositório de trabalho não foi adoptado.**

## Situação
- Repositório oficial (GitHub): histórico da Fase 1 (`311eebd`); a Fase 2 está por commitar (54 alterações segundo o Agente 1).
- Repositório de trabalho desta sessão: nasceu do ZIP oficial (sem histórico). Contém `main` (1 commit base, tag `fase-2-base-validada`) e `fase-3` (commits da Fase 3). **Nenhum commit foi perdido; `fase-3` não foi apagada nem substituída.**

## Simulação feita (repositório descartável, sem tocar nos originais)
Reconstruí o histórico provável: `311eebd` (Fase 1) + 1 commit «Fase 2 validada» (árvore do ZIP oficial), e apliquei os 5 primeiros commits da Fase 3 com `git am`:
- **Resultado: aplicam-se em sequência, sem conflitos; a árvore final é idêntica à do repositório de trabalho.**
- O «conflito» do patch 5 numa verificação isolada era falso: depende do patch 4.

## Ficheiros partilhados com a Fase 2 que a Fase 3 modifica (únicos pontos de conflito possível)
| Ficheiro | Alteração | Risco |
|---|---|---|
| `apps/admin/package.json` | `"type": "module"` + script `test` | Baixo (conflito só se o Agente 1 o tocou) |
| `apps/admin/src/app/layout.tsx`, `components/AdminShell.tsx` | sessão, utilizador, terminar sessão (design preservado) | Médio se a Fase 2 mexeu no admin depois do ZIP |
| `apps/admin/src/app/page.tsx`, `inbox/page.tsx`, `inbox/[id]/page.tsx`, `components/InboxView.tsx` | passam a usar dados reais; mesmas classes CSS | Médio (idem) |
| `apps/admin/src/styles/admin.css` | acrescentadas regras no fim (login, ligações como separadores, paginação) | Baixo |
| `apps/web/next.config.ts`, `apps/admin/next.config.ts` | CSP Report-Only + Permissions-Policy | Baixo/Médio |
| `.env.example` (raiz, web, admin) | variáveis novas no fim | Baixo |
| `package.json` (raiz) | script `test` inclui `scripts/` e `db/tests/` | Baixo |
| `docs/DECISIONS.md` | entrada D5 no fim | Baixo |

Tudo o resto são ficheiros **novos**. **Nenhum ficheiro de páginas públicas, componentes visuais, animações, `layout.tsx` do site, `loading.tsx` ou `contract.ts` foi alterado.**

## Passos propostos (a executar pelo proprietário ou com a sua autorização)
1. No repositório oficial: commitar a Fase 2 validada e criar a tag (F-08). Fazer cópia de segurança (`git bundle create fase2.bundle --all`).
2. Criar a branch `fase-3` a partir desse commit.
3. Trazer o trabalho: `git am --3way fase-3-patches/*.patch` (ou `git fetch` do repositório de trabalho e `git cherry-pick`). Em caso de conflito: **parar, não usar `--force`/`reset --hard`**, resolver ficheiro a ficheiro.
4. Correr `pnpm install --frozen-lockfile` (o lockfile só muda quando o driver for aprovado e instalado) e `pnpm check`.
5. Só depois, se o proprietário concordar, descontinuar o repositório de trabalho.

Se o commit oficial da Fase 2 já incluir as correcções F-03/F-04/F-05, não há sobreposição com a Fase 3 (ficheiros diferentes).
