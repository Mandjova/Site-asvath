# Motion e Three.js/TSL — validação prévia (autorizada em 03/12/2026)

Estado a 03/12/2026 *(histórico; a instalação foi feita e verificada — ver «Estado atual (04/12/2026)» no fim)*: **versões validadas por pesquisa; instalação por fazer**. O ambiente onde o código é escrito não tem acesso ao registo npm, por isso a instalação
e a atualização do lockfile têm de ser feitas no computador do responsável. A implementação (Motion, partículas com TSL) começa depois, contra os tipos reais.

## Stack atual (inalterada)
Node ≥ 24.12 (baseline), pnpm 9.15.0, Next.js 15.5.29, React 19, TypeScript 5.x (`^5.6.3`), `skipLibCheck: true` em `tsconfig.base.json`.

## Versões encontradas
| Pacote | Versão proposta | Evidência | Notas |
|---|---|---|---|
| `three` | **0.187.0** (r187, 30/10/2026) | página npm e calendário de versões | `three/webgpu` e `three/tsl` existem desde r171 (nov. 2024). `WebGPURenderer` usa WebGPU e **recorre automaticamente a WebGL 2** quando indisponível (`forceWebGL: true` para testar). |
| `@types/three` | **a mesma linha 0.187.x** | npm indica que os tipos de `three` vêm de `@types/three` (DefinitelyTyped) | Confirmar a última 0.187.x publicada. |
| `motion` | **14.14.0** (última encontrada; um instantâneo mais antigo indicava 14.12.0) | página npm | Importa-se de `motion/react`. Tipos incluídos. Requer React ≥ 18.2; suporta App Router do Next.js. 2 dependências internas (`motion-dom`, `motion-utils`). **Confirmar a versão exata no registo antes de fixar.** |

## Compatibilidade
- **Node:** ambos são bibliotecas de browser; não impõem requisitos novos ao baseline Node ≥ 24.12.
- **Next.js 15.5 / React 19:** Motion ≥ 12 é compatível com React 19 (problemas antigos com Next 15 estão resolvidos nas versões atuais). Importar só em componentes cliente (`"use client"`).
- **TypeScript 5:** `@types/three` deixou de depender de `@webgpu/types` porque o TypeScript 6 já inclui os tipos WebGPU. Com TypeScript 5, tipos `GPU*` podem não resolver:
  com `skipLibCheck` os erros dentro dos `.d.ts` ficam ocultos. Só se o `typecheck` falhar por isso se justifica `@webgpu/types` (devDependency); **não instalar por antecipação**.
- **TSL:** disponível em `three/tsl` com `WebGPURenderer` de `three/webgpu`. `three` e `three/webgpu` são builds com classes distintas: usar **apenas** `three/webgpu` + `three/tsl` nos componentes de partículas.

## Dependências a adicionar (e porquê)
1. `motion` — animações de entrada, scroll e transições (pedido).
2. `three` — renderer e TSL (pedido).
3. `@types/three` (dev) — `three` não traz tipos.

**Não adicionar:** `@react-three/fiber`/`drei` (redundantes: um componente cliente com `three` direto basta e evita mais peso), `framer-motion` (é o mesmo que `motion`), `@webgpu/types` (só se necessário).

## Comandos (no computador do responsável, na raiz do projeto)
```powershell
# 1. Confirmar versões e requisitos no registo antes de fixar
pnpm view motion version dist-tags peerDependencies engines
pnpm view three version
pnpm view @types/three versions --json

# 2. Instalar versões fixas (ajustar @types/three e motion ao que o passo 1 confirmar)
pnpm --filter @asvath/web add --save-exact motion@14.14.0 three@0.187.0
pnpm --filter @asvath/web add -D --save-exact @types/three@0.187.0

# 3. O lockfile muda: confirmar que tudo continua verde antes de qualquer código novo
pnpm install --frozen-lockfile
pnpm check

# 4. Versionar
git add package.json apps/web/package.json pnpm-lock.yaml
git commit -m "chore(web): adicionar motion e three (versões fixas)"
```
Depois de executado, enviar o resultado do passo 1 e do `pnpm check`. Se alguma versão for diferente, a integração usa a que estiver instalada.

## Plano de implementação (depois da instalação)
- **Motion:** entradas e scroll com `motion/react` (`LazyMotion` + `domAnimation` para limitar o peso; `useScroll`/`useTransform`; respeito por `useReducedMotion`), substituindo `Reveal`/`HeroStage`; a transição por fragmentos passa a usar `animate` do Motion.
- **Partículas:** componente cliente carregado com `next/dynamic` (`ssr: false`) e por visibilidade; `WebGPURenderer` + TSL (uniforms de dispersão, reconstrução, morphing e rato/scroll); resolução (DPR) e densidade de partículas por classe de dispositivo; libertar geometria, materiais, texturas e renderer ao desmontar.
- **Fallbacks:** (1) `forceWebGL` (mesmo TSL sobre WebGL 2); (2) Canvas 2D quando não há WebGL; (3) composição SVG estática com movimento reduzido ou equipamento limitado. Documentar quais efeitos usam efetivamente TSL.
- Efeitos mais complexos: Gráfica, Farmácia, Serralharia, Higienização, Rolote e elementos especiais da página inicial; Aplicação de vinil com composição ligada à Gráfica.


---

## Estado atual (04/12/2026): dependências instaladas, verificador corrigido, implementação feita

### Dependências aprovadas (só `apps/web`)
| Pacote | Tipo | Versão (fixa, sem `^`) | Manifesto | Lockfile | Instalada |
|---|---|---|---|---|---|
| `motion` | dependencies | 14.14.0 | ✔ | ✔ | ✔ |
| `three` | dependencies | 0.187.0 | ✔ | ✔ | ✔ |
| `@types/three` | devDependencies | 0.187.0 | ✔ | ✔ | ✔ |

`apps/admin` e `packages/*` continuam **sem** dependências novas. Não foram removidas, substituídas nem atualizadas outras dependências.

### Regra de `verify:site` (scripts/verify-site.mjs)
A regra deixou de ser «sem dependências novas» e passou a **lista explícita**: o conjunto de `dependencies` e `devDependencies` de cada aplicação tem de ser
exatamente o aprovado (base + `APPROVED_WEB_EXTRA` + `APPROVED_WEB_DEV_EXTRA`). Qualquer outro pacote (incluindo `framer-motion`, `@react-three/*`), versão
diferente ou intervalo (`^`, `~`) falha. Além disso verifica: versão exata no manifesto, no `pnpm-lock.yaml` (specifier **e** versão resolvida) e em `node_modules`;
`@types/three` na mesma linha major.minor de `three`; `motion`/`three` **não** aparecem em `apps/admin` nem em `packages/`; ninguém importa `"three"`
(só `three/webgpu` e `three/tsl`). Para aprovar outra dependência é preciso editar a lista **e** registar a decisão em `DECISIONS.md`.

### `three/webgpu` e `three/tsl`
Importáveis com 0.187.0 (testado em Node 24.12 e no Chromium). `@types/three` 0.187.0 resolve `three/webgpu` e `three/tsl` com TypeScript 5 **sem** `@webgpu/types`.

### Aviso `MODULE_TYPELESS_PACKAGE_JSON`
Reproduzido em Node 24.12 (6 ocorrências em `pnpm test`): os ficheiros `.test.ts` (e `palettes.ts`, importado por eles) usam ESM em pacotes sem `"type"`.
Era inofensivo (o Node deteta ESM e reanalisa o ficheiro, com custo e ruído). Correção mínima: `"type": "module"` em `apps/web/package.json` e
`packages/design-tokens/package.json`. Após a alteração: 0 avisos; `pnpm check` e o E2E em browser continuam a passar. Para reverter, remover essa linha.
`apps/admin` não é afetado (não executa `.ts` em testes).


### Verificação adicional (revisão de 04/12/2026)
- `pnpm install --frozen-lockfile` passa; `pnpm check` passa em Node 24.12.0 (verify 41, verify:site 86, testes 7 + 29, build, 0 avisos).
- Face ao ZIP original: `pnpm-lock.yaml`, `package.json` da raiz, `pnpm-workspace.yaml` e `apps/admin/package.json` idênticos; `apps/web/package.json` e `packages/design-tokens/package.json` só ganham `"type": "module"`.
- Declaradas = lockfile = instaladas: `motion` 14.14.0, `three` 0.187.0, `@types/three` 0.187.0.
- O verificador foi repetido com 9 mutações (dependência não autorizada em web/admin e em devDependencies, `^` em `three`, `@types/three` desalinhado, desvio no lockfile, `import "three"`,
  remoção de `forceWebGL`, temporizador de transição a navegar sempre): todas falham como esperado.
- Nota sobre o three: `WebGPURenderer` recorre sozinho a WebGL 2 se o WebGPU falhar (não é possível desligar esse `getFallback`); a cadeia do projeto rejeita esse resultado e decide ela própria (ver `MOTION_AND_INTRO.md`).
