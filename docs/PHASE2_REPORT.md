# Relatório da Fase 2 — Design e Experiência Digital

> **Estado atual: 04/12/2026.** Motion e Three.js/TSL estão instalados, verificados e **implementados**; ver a **Adenda III** no fim.
> As secções e adendas anteriores preservam o histórico a 03/12/2026; onde ficaram desatualizadas estão assinaladas «(histórico)».
> **A Fase 2 continua aberta e não foi aprovada.** A Fase 3 não foi iniciada.

## 1. Resumo executivo
Foram desenvolvidos o site público (7 rotas + 404/erro/carregamento), a interface do painel administrativo e o formulário integrado
(frontend + contrato), sobre a fundação da Fase 1, sem dependências novas *(histórico, 03/12/2026: em 04/12 foram aprovadas e instaladas `motion`, `three` e `@types/three`; ver Adenda III)*. O código passou nos testes que este ambiente permite
(unitários, estáticos, e2e em Chromium). **A Fase 2 não pode ser declarada concluída**: o ambiente não tem rede, por isso `pnpm install`, o
`lint` do Next, o `tsc` com tipos reais e o `next build` **não foram executados**. A aprovação pertence ao responsável.

## 2–5. Implementado
- **Páginas:** início (Hero, empresa, áreas, proposta, portefólio, atendimento, CTA), sobre, áreas, Gráfica (serviços, catálogo e preços,
  galeria, CTA), aplicação de vinil (superfícies, materiais, galeria, CTA), portefólio, contactos (formulário, contactos, horário, como chegar).
- **Componentes:** `SiteHeader` (mega menu + menu móvel), `SiteFooter`, `Intro`, `HeroStage`, `ArchitectureArt`, `Reveal`, `IntegratedForm`,
  `PriceTable`, `Gallery`, `ContactPanel`, `Pictograms`, `ui` (Section, ButtonLink, CtaBand).
- **Identidade:** paletas oficiais via tokens; temas ASVATH e Gráfica; alternância claro/escuro; sem fotografia; logótipo D5 em placa. Ver `DESIGN_SYSTEM.md`.
- **Animações:** abertura curta, entradas escalonadas, revelação ao scroll, parallax de rato amortecido, microinterações; tudo condicionado a
  reduced-motion, rato e desempenho (só transform/opacity).
- **Responsividade:** 375, 768, 1280 e 1920 px, sem scroll horizontal; menu móvel dedicado.

## 7. Painel (interface)
Painel, caixa de entrada (categorias, pesquisa, estados propostos, estado vazio), detalhe. Aviso permanente «sem autenticação · sem dados reais».
Não há dados de demonstração. Autenticação/autorização: Fase 3 (P12).

## 8. Formulário
Frontend completo e contrato documentado (`FORM_CONTRACT.md`). Sem endpoint, mostra «não foi enviado nem guardado» e nunca sucesso.
Só um `201` completo é tratado como persistido (testado com servidor simulado: 200, 202, 429, 5xx, 201 incompleto e erro de rede → nunca sucesso).

## 9. Testes executados (todos neste ambiente)
| Verificação | Resultado |
|---|---|
| `pnpm verify` (fundação) e `pnpm verify:site` (rotas, links, HEX, movimento, dados proibidos, dependências) | passam |
| Testes unitários: contrato do formulário, transporte, preços, contraste | 16/16 |
| E2E Chromium (Playwright) sobre SSR + hidratação com React 19: 8 rotas × 4 viewports (consola sem erros/avisos, hidratação, um `h1`, ids únicos, títulos sem saltos, nomes acessíveis, `alt`, rótulos, sem overflow), links, âncoras, abertura, reduced-motion, parallax rato/toque, mega menu, teclado e foco, menu móvel, formulário, dados proibidos | 365/365 |
| E2E do formulário com endpoint simulado (contrato 201/422/429/5xx/rede, duplo clique) | 11/11 |
| E2E do painel (3 viewports, filtros, sem dados inventados, menu móvel) | 33/33 |
| `tsc` com declarações mínimas de React/Next (verificação aproximada) | site e tokens sem erros; no painel 3 avisos `implicit any` em handlers, artefacto das declarações |
Evidências: `docs/evidence/*.png` (capturas com fontes de recurso).

## 10. Problemas encontrados e corrigidos
Espaçamento título→texto nas páginas de abertura; ambiguidade de seletores nos testes; texto «A sua pedido» no estado de indisponibilidade;
incompatibilidade de hidratação num caso artificial do harness. NIF excluído também dos próprios scripts.

## 11. Limitações
- **Não executados:** `pnpm install`, ESLint (`next/core-web-vitals`), `tsc` com `@types/react`, `next build`. O harness substitui `next/link`, `next/image`,
  `next/navigation` e `next/font` por equivalentes simples: não valida o compilador do Next, a otimização de imagens, o download de fontes nem os metadados gerados.
- Só Chromium; sem dispositivos reais, sem Lighthouse/desempenho, sem leitor de ecrã, sem contraste automático sobre o resultado renderizado (contraste validado por tokens).
- Fontes: proposta pendente; as capturas usam fontes de recurso, o aspeto final com Cormorant/Manrope/Plex Mono pode diferir ligeiramente.
- Portefólio vazio (P6). Logótipo raster (P9). Preços por confirmar (valores atuais, IVA, variações). Coordenadas de «Traçar rota» da v0.8 por confirmar;
  nome no Google Maps (P2). Email provisório (P5). Regras de campos provisórias. Sem política de privacidade/consentimento. Sem mapa incorporado.
- Vinil sem paleta própria (usa a corporativa). Sem anexos (P14).

## 12–13. Ficheiros e dependências
Novos/alterados: `apps/web/src/**` (app, components, lib, styles), `apps/web/public/brand/asvath-logo.jpg`, `apps/admin/src/**`,
`packages/design-tokens/src/{tokens.css,contrast.test.ts}`, `scripts/verify-site.mjs`, `tsconfig.base.json` (`allowImportingTsExtensions`),
`package.json` (scripts `test`, `verify:site`, `check`), `apps/*/package.json` (script `test` no web), `docs/**`. **Dependências adicionadas: nenhuma.**

## 14. Git e GitHub
Sem acesso ao repositório neste ambiente: **nada foi enviado**. Entrega por ZIP; copiar sobre o repositório (manter o `pnpm-lock.yaml` existente) e
fazer commits coerentes (sugestão: tokens/estilos, site, formulário, painel, docs).

## 16. Critérios de aceitação
| Critério | Estado |
|---|---|
| Identidade, paletas, Hero, abertura curta, Mixed | Concluído (testado em Chromium) |
| Gráfica e Vinil com identidade própria; D3 (hoje D3-R1) respeitado | Concluído |
| Formulário sem persistência simulada nem falso sucesso | Concluído |
| Painel visual sem dados nem autenticação fictícios | Concluído |
| Responsividade, teclado, reduced-motion | Concluído (Chromium) |
| Lint, tipos reais e build do Next | **Não verificado (bloqueado: sem rede)** |
| Portefólio com trabalhos autorizados | Parcial (estrutura pronta; sem imagens autorizadas) |
| Desempenho e leitor de ecrã | Não implementado/verificado |

## 17. Estado final
**Parcialmente concluída** *(histórico, 03/12)*. A 04/12/2026 o `pnpm check` completo passou em Node 24.12.0 (Adenda III). A Fase 2 **não** está concluída: faltam validação visual, validação em dispositivos reais, o problema de hidratação pré-existente e a aprovação do responsável.

## 18. Preparação para a Fase 3
Contrato de resposta definido; `clientSubmissionId` para idempotência; categorias e payload prontos; variáveis em `.env.example`; contrato a mover para
pacote partilhado; endpoint a definir em `NEXT_PUBLIC_SUBMISSIONS_ENDPOINT` ou rota interna; painel com modelo de categorias/estados a ligar. Decisões necessárias:
P12, P13, P14, P15, P16, P17 e a obrigatoriedade final dos campos.


---
# Adenda — evolução cinematográfica (parcial)

Pedido: abertura de 5 s, Motion.dev, transições por fragmentação, Three.js/TSL e universos visuais por serviço.

| Item | Estado |
|---|---|
| Abertura de 5000 ms (7 cenas, saltar, uma vez por sessão, movimento reduzido, versão simplificada, sem JS) | **Concluído** (testado em Chromium) |
| Paleta Higienização integrada nos tokens | **Concluído** (só na abertura) |
| Movimento no scroll (máscaras, linhas, profundidade, cascatas) | **Concluído, sem Motion.dev** |
| Transição por fragmentação entre áreas | **Concluído e testado com router simulado**; falta validar com o router real do Next |
| Motion.dev | *(histórico, 03/12)* Bloqueado (sem rede/lockfile) → **implementado em 04/12/2026** (Adenda III) |
| Three.js + TSL (partículas) e fallback | *(histórico, 03/12)* Não implementado → **implementado em 04/12/2026** com cadeia de fallback (Adenda III) |
| Universos próprios de Farmácia/Serralharia/Rolote/Higienização (Hero, página) | **Superado por D3-R1 (03/12/2026)**: ver adenda seguinte |
| Vinil com tratamento próprio | Parcial: composição já distinta; *(histórico: sem partículas → em 04/12 tem partículas da variante Gráfica)* |

Testes desta adenda (neste ambiente): unitários 17 (web) + 5 (tokens); abertura 21/21; transições 16/16; bateria principal 365/365; formulário com endpoint 11/11; painel 33/33; `verify`, `verify:site` passam.
**Por correr no vosso computador:** `pnpm install --frozen-lockfile` (dependências inalteradas), `lint`, `typecheck`, `test`, `build`. Ver `MOTION_AND_INTRO.md`.


---
# Adenda II — atualização formal do âmbito (03/12/2026)

| Item | Estado |
|---|---|
| D3 atualizada para **D3-R1** (`docs/DECISIONS.md`); documentos de âmbito corrigidos | **Concluído** |
| Páginas `/farmacia`, `/serralharia`, `/rolote`, `/higienizacao`, cada uma com Hero, composição, tema e paleta próprios | **Concluído** (testado em Chromium; 4 viewports) |
| Conteúdo comercial dessas áreas (serviços, catálogo, preços, galeria, texto institucional) | **Por validar** — estruturas «Por publicar»; nada inventado |
| Navegação (mega menu, menu móvel, rodapé, áreas, início), sitemap e transições com as seis áreas | **Concluído** |
| Validação de versões de Motion e Three.js/TSL | **Concluído** (`docs/DEPENDENCIES_PREFLIGHT.md`) |
| Instalação de `motion`, `three`, `@types/three` | *(histórico, 03/12)* Bloqueado → **instalado** (confirmado em 04/12/2026) |
| Integração Motion, partículas Three.js/TSL e fallbacks | *(histórico, 03/12)* Não implementado → **implementado em 04/12/2026** (Adenda III); validação visual e em dispositivos reais pendente |
| Verificações reais de lint, TypeScript e build com estas alterações | **Por correr** no computador do responsável (`pnpm check`) |

Testes (neste ambiente): bateria principal 528/528 (12 rotas × 4 viewports, links, formulário, conteúdos proibidos, universos), abertura 21/21, transições 16/16,
formulário com endpoint 11/11, painel 33/33; unitários 17 (web) + 7 (tokens); `verify` e `verify:site` passam.


---
# Adenda III — Motion e Three.js/TSL: instalação, verificador, implementação e revisão técnica (04/12/2026)

**A Fase 2 não está concluída nem aprovada.** Esta adenda regista o que foi feito, o que foi verificado e o que continua por validar.

## III.1 Dependências efetivamente instaladas (apenas `apps/web`)
| Pacote | Tipo | Declarada | Lockfile (specifier → versão) | Instalada |
|---|---|---|---|---|
| `motion` | dependencies | 14.14.0 | 14.14.0 → 14.14.0 | 14.14.0 |
| `three` | dependencies | 0.187.0 | 0.187.0 → 0.187.0 | 0.187.0 |
| `@types/three` | devDependencies | 0.187.0 | 0.187.0 → 0.187.0 | 0.187.0 |

Face ao ZIP original: `pnpm-lock.yaml`, `package.json` da raiz, `pnpm-workspace.yaml` e `apps/admin/package.json` são **idênticos**; `apps/web/package.json` e
`packages/design-tokens/package.json` diferem **apenas** por `"type": "module"` (ver III.8). Nenhuma outra dependência foi adicionada, removida ou atualizada.

## III.2 Correção do verificador
`scripts/verify-site.mjs`: a regra «sem dependências novas» passou a **lista explícita** (base + `motion`, `three`, `@types/three`), com versão exata e coerência
manifesto = `pnpm-lock.yaml` (specifier e versão resolvida) = `node_modules`. Mantém `apps/admin` e `packages/*` sem dependências novas e proíbe `framer-motion`,
`@react-three/*` e `import "three"` (só `three/webgpu` e `three/tsl`). Foi **testada com 9 mutações** que têm de falhar (todas bloquearam e os ficheiros foram restaurados):
`framer-motion` em web, `three` com `^`, `motion` em admin, devDependency não autorizada, `@types/three` desalinhado, desvio de versão no lockfile,
`import "three"` sem subcaminho, remoção de `forceWebGL`, e temporizador de transição a voltar a navegar sempre.

## III.3 Implementação Motion (`motion/react` 14.14.0)
`MotionProvider` (`LazyMotion` + `MotionConfig reducedMotion="user"`), `Reveal` (`animate` + `inView`), `HeroStage` (`useScroll`/`useSpring`/`useMotionValue` →
`--sp`, `--mx`, `--my`), transições de página (`animate`) e a montagem/dispersão das partículas (`animate` + `scroll`). A abertura de 5 s continua em CSS/JS próprio.

## III.4 Implementação Three.js/TSL
`components/particles` e `lib/particles`: seis variantes (corporate, grafica, farmacia, serralharia, rolote, higienizacao) com cores só das paletas oficiais, ligadas à Home,
às quatro áreas, à Gráfica e ao Vinil. Renderer em `three/webgpu` + `three/tsl` (`SpriteNodeMaterial` instanciado; movimento em `positionNode`/`colorNode`/`opacityNode`, sem compute,
por isso o mesmo código corre em WebGPU e em WebGL 2). Carregado só no cliente e só quando há condições para animar; pausa fora de vista e com o separador oculto.

## III.5 Fallbacks (cadeia determinística)
WebGPU+TSL → WebGL 2+TSL (`forceWebGL: true`) → Canvas 2D (mesma fórmula de movimento, metade das partículas) → composição SVG estática. Estático também com `prefers-reduced-motion`,
`saveData`, memória ≤ 2 GB, ≤ 2 núcleos e sem JavaScript. Falhas em execução (inicialização, contexto/dispositivo perdido) degradam para o passo seguinte.

## III.6 Correções da revisão técnica de 04/12/2026
1. **Fallback WebGPU → WebGL 2.** O renderer recebe o backend **pedido** pela cadeia (`opts.backend`; plano em `tslPlan`). `webgl2` usa sempre `forceWebGL: true` e nunca pede adaptador WebGPU;
   `webgpu` exige adaptador e só aceita um backend WebGPU. Verificado na fonte do three: o construtor do `WebGPURenderer` sobrescreve sempre `getFallback` e recorre **silenciosamente** a
   WebGL 2 se o WebGPU falhar, o que tornava a cadeia ambígua e o backend reportado inexato; esse resultado passa a ser rejeitado para a decisão ser da nossa cadeia.
   Os recursos de cada tentativa falhada são libertados; `Renderer.dispose()` e `setAnimationLoop()` são assíncronos e **rejeitam** se a inicialização falhou, o que gerava erros não capturados — agora tratados.
2. **Transições.** Nunca bloqueiam a navegação: falha antes de `router.push` → navegação clássica; o temporizador de segurança só navega à moda clássica se o destino **ainda não foi alcançado**
   (antes navegava sempre, duplicando a navegação se a animação demorasse mais de 3,5 s); um clique durante uma transição já não é engolido; overlay, animações e temporizador são sempre limpos.
3. **E2E reforçado** (ver III.7), incluindo falhas simuladas de WebGPU com adaptador presente, falha dupla, contexto perdido e recuperação das transições; `mid` passou a asserção efetiva.

## III.7 Resultados reais dos testes (Node 24.12.0, `pnpm install --frozen-lockfile` + `pnpm check`)
| Etapa | Resultado |
|---|---|
| `pnpm install --frozen-lockfile` | passa (lockfile atualizado) |
| `pnpm verify` | 41 verificações OK |
| `pnpm verify:site` | 86 verificações OK, 0 falhas |
| lint | sem erros (web e admin) |
| typecheck | sem erros (web, admin, design-tokens) |
| testes | `design-tokens` 7/7; `web` 29/29 (12 de partículas: cadeia de backends, plano TSL, layouts, simulação, paletas) |
| build de produção | web e admin compilam; 16 páginas estáticas no web |
| avisos | 0 de engine, 0 de `MODULE_TYPELESS_PACKAGE_JSON` |
| E2E Chromium (`scripts/e2e-browser.mjs`, fora de `pnpm check`) | 54/54 |
O E2E cobre: partículas TSL a desenhar em WebGL 2; WebGPU com adaptador presente e inicialização falhada → 2.ª tentativa com `forceWebGL=true` e partículas a desenhar; falha dupla → Canvas 2D; adaptador nulo; contexto perdido;
movimento reduzido; sem JavaScript; equipamento fraco; Reveal; HeroStage; transição normal, falha antes e depois de `router.push`, animação travada, navegação retida; mobile; sem erros de consola.

## III.8 Aviso `MODULE_TYPELESS_PACKAGE_JSON`
Reproduzido em Node 24.12 (6 ocorrências); causa: `.test.ts` com ESM em pacotes sem `"type"`. Corrigido com `"type": "module"` em `apps/web` e `packages/design-tokens` (0 avisos; tudo continua a passar). Reversível removendo a linha.

## III.9 Limitações — WebGPU
- **O WebGPU nativo não foi executado.** O Chromium de validação não tem adaptador GPU. O ramo WebGPU foi testado com um adaptador **simulado** cuja inicialização falha (prova a cadeia, não o desenho em WebGPU real).
- O ramo WebGL 2 correu em **WebGL por software (SwiftShader)**.
- O grafo TSL é o mesmo, mas o aspeto e o desempenho em WebGPU real têm de ser vistos num computador com GPU.

## III.10 Limitações — desempenho e dispositivos reais
- Nada foi medido em dispositivos reais (sem Lighthouse, sem telemóveis/tablets reais, sem medição de FPS/consumo/bateria). A contagem de partículas (2400/1300), o DPR máximo e os limiares de equipamento fraco são estimativas conservadoras por afinar.
- Com WebGL por software a transição por fragmentação demora 4–5 s (acima do limite de segurança de 3,5 s, que atua sem duplicar a navegação); sem carga de GPU termina naturalmente em ≈ 1,4 s. O comportamento em equipamento real tem de ser confirmado.
- O build foi feito com **fontes Google simuladas** (a sandbox não alcança `fonts.googleapis.com`); o build com fontes reais não foi executado aqui.
- O ambiente de validação usou Node 24.12.0, pnpm 9.15.0 e um Chromium obtido por pacote npm; não é o computador do responsável.

## III.11 Problema pré-existente: erro de hidratação React #418
Intermitente e **anterior** às alterações desta adenda. Medido com o mesmo teste em `/farmacia`: ZIP original **3/70** carregamentos com o erro (2/30 + 1/40); versão atual 3/50.
*(Correção de 07/12/2026: esta adenda indicava «4/70» para o original; a soma real das medições é 3/70.)* Na versão atual, a matriz da auditoria de 07/12/2026 (72 carregamentos) viu o erro 5 vezes, **também em `/contactos` e `/vinil`**,
pelo que a afirmação anterior de que seria exclusivo das páginas das áreas **não se mantém**. Ocorre durante a hidratação inicial (96–167 ms após a navegação). Não reproduz em modo de desenvolvimento (0/30 com CPU ×6) e **não** é causado pelo `loading.tsx`
(continua 2/60 numa cópia sem ele). A causa **não foi identificada**. Ver `docs/FASE-2-AUDITORIA-FINAL.md` (F-06).

## III.12 Pendências
- Validação visual das partículas e das animações pelo responsável (todas as variantes, desktop e mobile, claro/escuro de cada identidade).
- Validação em dispositivos reais e em WebGPU nativo; afinação de densidade/DPR.
- Investigação do #418 nas páginas das áreas.
- Build com fontes reais; `pnpm check` no computador do responsável.
- Itens de conteúdo e decisões já listados (P2–P10, P12–P17, D3-R1).
- **Aprovação da Fase 2 pelo responsável** (não solicitada nem presumida).
