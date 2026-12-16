# Relatório — correcção dos erros TypeScript e consolidação dos universos

Data: 09/12/2026 · Agente 2 (Fase 3) · **Resultado: tarefa NÃO concluída pelo critério da ordem** (ver §1 e §6).

## 1. Resultado principal: os seis diagnósticos não se reproduzem em nenhuma árvore que eu tenho
O diagnóstico vem de uma árvore que não me foi entregue. Corri um diagnóstico só de leitura (`diagnose-universos.mjs`, incluído) nos três estados que existem:

| Verificação | ZIP de auditoria (base da minha branch `fase-3` original) | 1.º ZIP (linhagem Restaurante/Vinil) — antes | 1.º ZIP — depois das correcções |
|---|---|---|---|
| `UnitId` com `restaurante` (diag. 1 e 2) | FALHA | OK | OK |
| `Intro.tsx` exporta `INTRO_REPLAY_EVENT` (diag. 3) | OK¹ | OK | OK |
| `ParticleVariant` com `vinil` / `restaurante` (diag. 5 e 6) | FALHA / FALHA | OK / OK | OK / OK |
| `artworkSvg` exaustivo (diag. 4) | FALHA (faltam variantes) | OK de facto², sem fecho explícito | OK, com `assertNever` |
| `/restaurante` existe | FALHA (não existe) | OK | OK |
| `/rolote` redirecciona 308 | FALHA | FALHA (era uma página com erro de tipos) | **OK** |
| Gráfica com `#FF5A1F` | FALHA (paleta antiga) | OK | OK |
| `pnpm build` no script `check` | OK | OK | OK |
¹ no ZIP de auditoria não há `ReplayIntro` nem `restaurante`; ² o switch cobria todas as variantes; faltava o fecho explícito.

**Conclusão:** a árvore onde correu `pnpm typecheck` é uma **mistura de versões** (tem `restaurante/page.tsx` e `ReplayIntro.tsx`, mas `UnitId`, `ParticleVariant` e `Intro.tsx` de versões mais antigas). Não a consigo ver, por isso **não corrigi às cegas** esses seis pontos: qualquer «correcção» inventada podia divergir do que existe aí. Para os fechar preciso de:
1. a árvore real actual (ZIP **com** `.git`);
2. a saída completa de `pnpm --filter @asvath/web typecheck`;
3. a saída de `node scripts/diagnose-universos.mjs` nessa árvore (diz exactamente que ficheiro está em que versão).

Provável correcção, a confirmar: alinhar `units.ts`, `particles/config.ts` e `Intro.tsx` com a linhagem do 1.º ZIP (que já os tem consistentes), em vez de editar tipos à mão.

## 2. Base de trabalho usada (nova, em cópia; nada dos repositórios anteriores foi alterado)
Repositório `work-b`: histórico da Fase 1 do 1.º ZIP + commit `snapshot-zip-original` (working tree não versionado, congelado e etiquetado) + **os 11 patches da Fase 3 aplicados com `git am --3way`: sem conflitos** + 1 commit de correcção. Todas as alterações da Fase 3 estão preservadas. O repositório `fase-3` original, os patches e o bundle da transferência anterior continuam intactos.

## 3. Alterações feitas (commit `e9bf6a3`, 6 ficheiros)
| Ficheiro | Alteração |
|---|---|
| `apps/web/src/app/rolote/page.tsx` | **removido**: era uma página que comparava com `"rolote"`, já fora de `UnitId` (erro de tipos real). Verifiquei antes que nenhum outro ficheiro ligava a `/rolote` |
| `apps/web/next.config.ts` | `redirects()`: `/rolote` → `/restaurante`, permanente (308) |
| `apps/web/src/lib/particles/artworks.ts` | `assertNever` e `default` em `artworkSvg` (exaustividade explícita, sem casts nem `@ts-ignore`) |
| `apps/web/src/lib/particles/artworks.test.ts` (novo) | para as 7 variantes: SVG bem formado (tags e atributos), caminhos `d` válidos (comandos, número de argumentos, flags de arco), sem `NaN/undefined`, **só cores da paleta oficial** da variante; variante desconhecida lança; testes do próprio validador |
| `apps/web/src/lib/routes.test.ts` (novo) | Restaurante é a unidade; `/rolote` não é página e redirecciona 308; sitemap tem `/restaurante` e não `rolote`; nenhuma ligação interna a `/rolote` |
| `scripts/diagnose-universos.mjs` (novo) | diagnóstico só de leitura (acima) |

## 4. Verificação dos restantes pontos da ordem (nesta base)
- **§2 Restaurante:** `UnitId`, temas `restaurante-dark/light` (`ui.tsx`, `units.ts`, `base.css`), transições, portefólio e sitemap já usam `restaurante`; zero referências a `rolote-dark/light`. **Não alterei o design.** No hero a composição do Restaurante vem do sistema de partículas, não de `RestauranteArt` na `UnitPage`: manter.
- **Resíduo conhecido, não alterado:** o prefixo legado `--rol-*` em 17 sítios (5 ficheiros: `UnitArt.tsx`, `PageTransitions.tsx`, `units.css`, `intro.css`, `tokens.css`). Renomear sem teste visual em browser é arriscado; fica como decisão sua. Os valores cromáticos do Restaurante estão em `palettes.ts`.
- **§3 Partículas:** `vinil` e `restaurante` já estão em `ParticleVariant`; `paletteFor` cobre todas as variantes; os testes de partículas existentes e os novos passam. Os valores do Vinil são os que o Vinil já usava (documentado em `palettes.ts`); não inventei nenhuma cor.
- **§5 ReplayIntro:** não está órfão (usado no rodapé) e `Intro.tsx` exporta e escuta o evento. **Sem alterações** à introdução, duração, `--hero-t0`, Escape, movimento reduzido ou sessão.
- **§6 Paleta da Gráfica:** já tem o laranja `#FF5A1F`; os valores antigos pertencem ao Vinil por decisão documentada. Os testes de tokens (9) passam. Não houve alterações.
- **§7 Script:** `package.json` tem `pnpm build`; «pnpmbuild» era só formatação do terminal.

## 5. Resultados exactos (Node 22.23, sem pnpm/rede/`node_modules`)
| Comando pedido | Resultado |
|---|---|
| `pnpm --filter @asvath/web typecheck`, `pnpm typecheck`, `pnpm lint`, `pnpm build`, `pnpm check` | **NÃO EXECUTADOS** (sem pnpm, sem dependências instaladas, sem rede; Node 22 em vez de ≥24.12) |
| `pnpm test` (equivalente com `node --test`) | web **80/80**, admin **25/25**, design-tokens **9/9**, scripts **8/8**; `db/tests` **7 skipped** (sem PostgreSQL) |
| `pnpm verify` / `pnpm verify:site` (executados directamente com `node`) | «Todas as verificações offline/estáticas passaram» |
| Verificação de tipos | **apenas aproximada** (TypeScript 6 com stubs de React/Next): sem erros nos itens dos diagnósticos; **não substitui** o `tsc` do projecto |
| **Validação no browser** (`/`, `/grafica`, `/vinil`, `/restaurante`, `/higienizacao`, `/farmacia`, `/serralharia`, `/rolote`, `/contactos`) | **NÃO EXECUTADA**: não há Next instalado, logo não há servidor; **não existem evidências visuais** |

## 6. Pendente
Os seis diagnósticos da árvore real; `pnpm check` completo; build; browser (páginas, consola, partículas, transições, mobile/desktop, introdução, movimento reduzido, redirecção `/rolote`); decisão sobre o prefixo `--rol-*`; escolha da base oficial (a linhagem do 1.º ZIP vs. o ZIP de auditoria: a minha Fase 3 aplica-se limpa a ambas).

## 7. Confirmações
- Nenhuma alteração visual ou de conteúdo: só roteamento (redirecção), um fecho de tipos, testes e um script de diagnóstico.
- Nenhum `reset --hard`, `clean`, rebase, merge, push ou apagamento de patches/bundles/evidências; o ficheiro de página removido está no histórico Git (`snapshot-zip-original`).
- Sem dependências novas; sem alterações de autenticação nem BD.
- Não publicado; sem deploy.
