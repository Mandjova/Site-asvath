# Evolução premium da Aplicação de vinil (06/12/2026)

Fase 2. Página `/vinil` independente, sobre a identidade oficial do Vinil (preservada).
**Estado:** implementado e verificado com um harness em Chromium (componentes e CSS reais; `motion/react` e `next/link` simulados). **Não foi executado `pnpm install`, `pnpm check`, `next build`, o E2E com Puppeteer nem a hidratação real do Next/React** (ver secção F).

## 0. Auditoria prévia
- **Base:** a versão consolidada com a Gráfica premium (cópia integral antes de alterar, guardada fora do zip). Sem Git.
- **`/vinil` antes:** Hero com partículas, faixas diagonais em champagne corporativo e três pictogramas; faixa amarela; «Três superfícies»; materiais; galeria vazia; CTA. A identidade oficial do Vinil só aparecia na faixa, nas partículas, na sombra dos botões e na transição de página.
- **Paleta oficial do Vinil (verificada no código actual):** `--vinil-tinta #171717`, `--vinil-coral #F04B35`, `--vinil-amarelo #F2C94D`, `--vinil-papel #F5F1E8`; `palettes.vinil` com os mesmos valores.
- **Conteúdo realmente confirmado (e só ele foi usado):** personalização de **viaturas, vitrines e fachadas** (textos já existentes); materiais **vinil, vinil fosco, vinil perfurado**; os preços por m² constam do catálogo da **Gráfica** (a página só liga para lá); contactos e horário oficiais; categoria do formulário **«Aplicação de vinil»** (`APLICACAO_VINIL`) já existente. Portefólio: **0 trabalhos autorizados**. Nada de películas específicas, aplicações, garantias, prazos, preços ou capacidades foi inventado.

## A. Resultado visual
| Secção | Superfície | Composição |
|---|---|---|
| **Hero** | Tinta `#171717` | «Aplicação de vinil» com a descolagem diagonal do sistema global (`ch-peel`); «Superfícies que *comunicam*.»; **fachada com montra** em contornos neutros, com cotas, que é **transformada por uma película** que varre na diagonal (aba que dá um tranco, linha de aplicação amarela, reflexo); CTAs *Pedir orçamento* e *Explorar serviços*. Linhas diagonais de aplicação e reflexo de vidro. Legenda: «Antes → Depois · ilustração conceptual». |
| Faixa | Amarelo | Marquee do Vinil intacto, dentro de um invólucro com corte diagonal. |
| **Apresentação** | Papel `#F5F1E8` com linhas diagonais | «Da superfície à *marca*.» + painel de vidro chanfrado (aplicamos em, materiais, onde, atendimento) com reflexo amarelo que passa. |
| **Serviços** | Tinta | Viaturas, Vitrines, Fachadas como **três painéis em escada** com topo inclinado; cada superfície está coberta por uma película (amarela, coral, papel) que se descola. |
| **Processo visual** | Papel | 4 passos (Superfície original, Preparação, Aplicação da película, Superfície final) com a mesma fachada; contornos que se desenham, película que assenta na diagonal, superfície que se completa. **Ilustração conceptual, sem descrever procedimento técnico** (dito na página). |
| **Materiais** | Tinta | Vinil, vinil fosco, vinil perfurado como **amostras cortadas na diagonal** (mesma cor, acabamento diferente), sem preços. |
| **Portefólio** | Papel | Painel de vidro vazio, pronto a receber trabalhos autorizados. |
| **Orçamento** | **Amarelo** | «Vamos *personalizar*?» enorme, botão tinta, telefone e WhatsApp; película coral diagonal com parallax. |
| **Fecho** | Tinta | Ligação clara à Gráfica (faixa neutra em papel, para não misturar identidades), índice das outras áreas com barra amarela que desliza, assinatura. |

**Diferença face à Gráfica:** a Gráfica é preto/dourado/creme/laranja, papel, grão, marcas de corte, registo e mesa de impressão. O Vinil é tinta/amarelo/coral/papel quente, **transparência, película, vidro, cortes diagonais e linhas de medida**; não usa folhas, grão nem marcas de corte (verificação estática garante). A superfície de impacto é amarela (na Gráfica é laranja).

## B. Identidade
- **Tokens preservados:** `--vinil-*` e `palettes.vinil` **idênticos** (comparação antes/depois, 0 linhas removidas/alteradas em `tokens.css`).
- **Acrescentado apenas:** 3 temas (`vinil-dark`, `vinil-light`, `vinil-amarelo`) que **só leem** `--vinil-*` (e o cinza mineral corporativo). Verificação estática impede HEX avulso e tokens da Gráfica.
- **Contrastes** (testes existentes dos valores do Vinil + regras): papel/tinta e tinta/papel > 15:1; amarelo/tinta > 11:1; coral/tinta 4,9:1 (texto e formas sobre tinta); **coral sobre papel 3,2:1 → só títulos grandes e formas** (usado em «marca» e «superfície final», em corpo de título).
- **Partículas do Vinil, marquee, sombra dos botões e transição de página:** inalterados (ficheiros idênticos). As partículas continuam no Hero, mais discretas por CSS da página (máscara e opacidade; a composição estática fica oculta porque a cena própria ocupa o seu lugar).
- **Sem regressões:** medido em Chromium: `.v-marquee` `rgb(242,201,77)` sobre `rgb(23,23,23)`; temas de Farmácia, Serralharia, Restaurante, Higienização e corporativo com os valores aprovados; paleta oficial da Gráfica intacta; **página `/grafica` idêntica pixel a pixel** (página inteira, estado final) entre a cópia anterior e a actual.

## C. Movimento
Nenhum sistema paralelo. Reutilizado: `data-rise` + `--hero-t0`, `ch-peel` (descolagem diagonal do título, já definida para o Vinil), `Reveal` (kinds `mask`/`media`, tiers), `Parallax`, `ScrollMarquee`, `ScrollDraw` (forma «vinil», diagonais) e `MotionBoot`, com as curvas globais (`--ch-ease`, `--ch-snap`, `--ch-io`).
- **Hero (ms desde `--hero-t0`):** identificador 60 · título descola 180 · claim 300 · moldura 250 · contornos desenham-se 300+ (antecipação) · cotas 700 · **aba da película 0–330 → varrimento 1100–2600** · reflexo e linha de aplicação acompanham.
- **Secções:** película que se descola de cada superfície (com pequeno recuo de antecipação), reflexo que passa no painel, película que assenta no passo 3 e completa o passo 4, amostras que se abrem na diagonal, barra amarela que desliza nas ligações.
- **Modos:** *full* completo · *lite* (película só com opacidade; sem varrimento, aba nem cotas) · *none* e reduced motion (nada escondido, zero animações) · sem JavaScript (estado final por omissão). Só `clip-path`, `opacity`, `translate` e `stroke-dashoffset`; sem animações contínuas, nada a pausar fora do ecrã.
- **Sincronização com a abertura:** usa `--hero-t0` (arranca aos 4550 ms, quando a cortina sobe); `Intro`/`introTimeline`/`ReplayIntro` não foram tocados.

## D. Navegação
- Rota `/vinil` preservada. Menu: «Aplicação de vinil» continua no painel «Áreas» (com o estado activo da área); **a entrada própria da Gráfica ficou intacta e sem duplicados**; menu móvel com ambas.
- Ligações da página: `/contactos?modalidade=orcamento&servico=vinil#formulario` (5 CTAs), `#servicos`, `/grafica#precos` (catálogo), `/grafica`, `/farmacia`, `/serralharia`, `/restaurante`, `/higienizacao`, `tel:` e WhatsApp: **todas existem**.
- **Formulário:** só o integrado; `servico=vinil` pré-selecciona a categoria existente, e a submissão continua `QUOTE_REQUEST` (código não alterado). Não há segundo formulário (verificação estática).

## E. Ficheiros
**Novos:** `components/vinil/{ShopScene,MaterialSwatches}.tsx`, `styles/vinil.css`, `docs/VINIL_REPORT.md`, `docs/evidence/vinil/*`, scripts em `scripts/consolidation-harness/`.
**Alterados:** `app/vinil/page.tsx` (reescrita), `app/layout.tsx` (+1 import CSS), `components/ui.tsx` (só o tipo `Theme`), `packages/design-tokens/src/tokens.css` (só adições: 3 temas), `scripts/{verify-site,e2e-browser}.mjs` (verificações novas), `docs/{DESIGN_SYSTEM,PROJECT_STATUS}.md`.
**Protegidos, confirmados idênticos à cópia anterior:** `Intro.tsx`, `intro.css`, `introTimeline.ts`, `ReplayIntro.tsx`, `Reveal.tsx`, `MotionBoot.tsx`, `motion.css`, `choreo.css`, `reveal-children.css`, `interact.css`, `areas.css`, `SiteHeader.tsx`, `PageTransitions.tsx`, `IntegratedForm.tsx`, `lib/submission`, `config.ts` e `ParticleField/Canvas` (partículas), `app/grafica/*`, `styles/grafica.css`, `components/grafica/*`, páginas das outras áreas, `package.json`, `pnpm-lock.yaml`, `next.config`.

## F. Testes
**Executados (resultados reais):**
- `node --test` web **43/43**; design-tokens **9/9**; `verify:foundation` e `verify:site` (com 5 verificações novas do Vinil): **passam**.
- Harness Chromium **30/30**: modos full/lite/none; estados finais (película fora, passo 3 na diagonal, passo 4 completo, amostras abertas) com e sem Reveal; menu desktop e móvel; todas as ligações para rotas existentes; CTAs com `servico=vinil`; âncoras; foco visível por teclado; **sem erros de consola**; **sem scroll horizontal** (1440 e 390 px).
- Comparações: tokens `--vinil-*`, `--farm/--serr/--rol/--hig/--grafica/--asv` antes/depois **idênticos**; ficheiros protegidos idênticos; `/grafica` idêntica pixel a pixel.
- Coreografia do Hero observada fotograma a fotograma (`docs/evidence/vinil/hero-coreografia-full.png`).

**NÃO executados (limitação do ambiente):** `pnpm install`, `pnpm check`, `next build`; `tsc`/`eslint` do projecto completo; `e2e-browser.mjs` (foi actualizado com um caso `/vinil`, só verificada a sintaxe; requer Puppeteer + build); **hidratação real** do React 19/Next (o harness simula `next/link` e `motion/react`); Safari/Firefox/dispositivos reais; tipos de letra reais (o harness usou Georgia/monospace, mais largas); auditoria automática de acessibilidade (axe/Lighthouse); medição de desempenho em GPU real (as partículas do Vinil só foram exercitadas em Canvas 2D).

**Problemas encontrados e corrigidos:** composição estática das partículas visível por trás da cena do Hero (ocultada); faixa de ligação à Gráfica em coral misturava identidades (passou a papel); espaçamento no bloco dos materiais.

## G. Pendências
- **Imagens reais autorizadas** de viaturas, vitrines e fachadas (a galeria está pronta; `lib/portfolio.ts` vazio). Quando existirem, convém mostrar antes/depois reais no Hero ou no processo.
- **Confirmar com o proprietário** se há processo/etapas que possam ser descritas como facto (hoje o «Processo visual» é apenas conceptual e diz-o); e se há outros suportes além de viaturas, vitrines e fachadas.
- **Preços da aplicação:** continuam por orçamento; os preços por m² dos materiais estão na Gráfica (decisão anterior).
- Rever em dispositivo real: legibilidade do título em 2 linhas com as fontes finais, desempenho do Hero com partículas + película em equipamentos fracos (o modo *lite* trata-o), e o grau de visibilidade das partículas (podem sair do Hero se o proprietário preferir menos elementos).
- `.vinil-bands` e `.vinil-triptych` (CSS em `sections.css`/`choreo.css`/`interact.css`) deixaram de ser usados pelo Vinil; mantidos por prudência (ficheiros protegidos).
