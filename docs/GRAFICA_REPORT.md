# Evolução premium da Gráfica ASVATH (05/12/2026)

Fase 2. Página independente `/grafica`, entrada própria no menu e paleta oficial nova.
**Estado:** implementado e verificado com um harness em Chromium (componentes e CSS reais; `motion/react` e `next/link` simulados). **Não foi executado `pnpm install`, `next build` nem o E2E com Puppeteer** (ver secção F).

## 0. Auditoria prévia (resumo)
- **Base:** a versão consolidada (abertura Minimal Flash Cut + sistema de movimento + optimizações de desempenho). Sem Git; cópia integral antes de alterar (guardada fora do zip entregue).
- **`/grafica` antes:** Hero com partículas, 2 serviços em lista, tabela de preços, faixa de CTA. Gráfica só existia dentro do painel «Áreas».
- **Conteúdo realmente confirmado** (e só ele foi usado): serviços **Impressão** e **Materiais promocionais**; materiais **Lona, Vinil, Vinil fosco, Vinil perfurado** com preço por m² (`lib/services.ts`); destinatários (particulares, empresas, instituições e comércios); morada, horário, telefone e WhatsApp (`lib/site.ts`); lema «Architecture of Possibilities». Portefólio: **0 trabalhos autorizados** (`lib/portfolio.ts`).
- **Achado crítico:** o Vinil usava os tokens da Gráfica (marquee, partículas, transição de página, sombra dos botões). Mudar a Gráfica sem cuidado alteraria o Vinil. Foi desacoplado (secção C).

## A. Resultado visual
Página em 7 movimentos, alternando superfícies para dar ritmo:
| Secção | Superfície | Composição |
|---|---|---|
| **Hero** | Preto | «GRÁFICA» gigante em maiúsculas com varredura de tinta e registo laranja desalinhado; claim «Impressão com *acabamento*.»; **mesa de impressão**: três folhas sobrepostas (contorno dourado, dourado, creme) com marcas de corte, «G» tipográfico, régua, registo, ponto laranja de impacto e barra de cores com a paleta oficial. Grelha editorial esbatida. CTAs: *Pedir orçamento* e *Explorar serviços*. |
| Faixa | Laranja | Marquee «Impressão ✦ Lona ✦ Vinil ✦ Materiais promocionais» (preto sobre laranja). |
| **Apresentação** | Creme com grão de papel | Afirmação «A Gráfica é o *principal* serviço da ASVATH.» com realce laranja que varre; ficha editorial (serviços, materiais, onde, atendimento) com marcas de corte; canto inferior dobrado (recorte de papel). |
| **Serviços** | Preto | Duas placas desfasadas (não uma grelha de cartões): **Impressão** (folha com três passagens de tinta e registo) e **Materiais promocionais** (camadas de papel recortadas que se abrem em leque). |
| **Catálogo e preços** | Creme | Tabela de preços existente (dados inalterados), com realce laranja nas linhas. |
| **Portefólio** | Preto | Folha de contacto vazia, elegante, pronta para receber trabalhos. |
| **Orçamento** | **Laranja (única superfície)** | «Precisa de *imprimir*?» em tipografia enorme, botão preto, telefone e WhatsApp, meio-tom. |
| **Fecho** | Preto | Índice editorial das outras áreas + assinatura «ASVATH / Architecture of Possibilities». |

**Diferenciação:** é a única página com Hero tipográfico de impressão, superfícies creme com papel, cantos recortados/dobrados e uma superfície laranja. As outras áreas mantêm as suas identidades. A Gráfica deixou de usar partículas no Hero (cumpre «evitar partículas aleatórias» e poupa GPU).

## B. Navegação
- **Entrada própria «Gráfica» → `/grafica`** no menu principal desktop (entre «Sobre» e «Áreas») e no menu móvel (primeira área, com etiqueta «Principal serviço»).
- Destaque subtil: ponto laranja + sublinhado laranja. Estados: **normal, hover** (ponto cresce, sublinhado), **focus** (contorno visível), **active** (`aria-current="page"`, ponto com halo).
- O painel «Áreas» passou a listar só as restantes áreas (**sem ligação duplicada**). `/areas` continua a listar todas.
- Verificado (24 verificações, ver F): uma única ligação a `/grafica` por menu; rotas existentes; âncoras `#servicos`, etc. existem.

## C. Identidade
**Paleta oficial aplicada:** preto `#101010`, dourado `#C6A15B`, creme `#F4F0E7`, laranja `#FF5A1F` (`tokens.css`, `palettes.ts`, temas `grafica-dark`, `grafica-light` e novo `grafica-impacto`).
- **Regras de contraste (testadas):** laranja sobre preto 6,1:1 (texto e botão com texto preto); **laranja sobre creme 2,7:1 → nunca texto**, só formas; por isso em secções claras o realce é preto com barra laranja por trás.
- **Referências antigas actualizadas:** tokens, `base.css`, `sections.css`, `areas.css` (marquee, barras de tinta, sombra de botões), `choreo.css` (desalinhamento de tinta), `PageTransitions.tsx`, `config.ts` (partículas), testes de contraste e de partículas, `verify-foundation.mjs`, `verify-site.mjs`.
- **Os nomes antigos de tokens** (`--grafica-tinta/-coral/-amarelo-impressao/-papel-natural`) só sobrevivem como **ponte** para `styles/intro.css` (abertura protegida, não editada): a cena da Gráfica da abertura passa a mostrar laranja e dourado sobre preto sem tocar naquele ficheiro. Uma verificação estática garante que só `intro.css` os usa.
- **Mantidos, com justificação (pertencem ao Vinil):** `#F04B35`, `#F2C94D`, `#F5F1E8`, `#171717` ficam em `--vinil-*` e `palettes.vinil`, com **exactamente os mesmos valores**. Provado em Chromium: `.v-marquee` continua `rgb(242,201,77)` sobre `rgb(23,23,23)`; partículas do Vinil `["#F2C94D","#F04B35","#F5F1E8","#F2C94D"]` (teste). Farmácia, Serralharia, Restaurante e Higienização: temas medidos iguais aos aprovados.

## D. Movimento
Nenhum sistema paralelo: reutiliza `data-rise` + `--hero-t0`, `Reveal` (kinds `mask`/`media`, tiers), `Parallax`, `ScrollMarquee`, `ScrollDraw` e `MotionBoot`, com as mesmas curvas (`--ch-ease`, `--ch-snap`, `--ch-io`).
- **Hero (sobreposto, a partir de `--hero-t0`):** identificador 60 ms · título varre 180 · claim 300 · folhas 300/420/540 (com antecipação: recuam antes de assentar) · régua 820 · «G» 900 · ponto 1000 · barra de cores 1150–1420. Tudo termina antes dos 2,5 s e sincroniza com a abertura (arranca aos 4550 ms, quando a cortina sobe).
- **Secções:** realce laranja varre (após o título), tinta passa em três faixas desfasadas, camadas de papel abrem em leque, numeral desliza, registo roda; linhas do índice reagem ao hover.
- **Modos:** *full* completo · *lite* (Hero só com opacidade, sem rotações/recortes) · *none* / reduced motion (nada escondido, zero animações) · sem JavaScript (estado final por omissão). Sem animações contínuas, por isso nada a pausar fora do ecrã; só `transform`/`opacity`/`clip-path`.

## E. Ficheiros
**Novos:** `app/grafica/page.tsx` (reescrita), `components/grafica/{CropMarks,HeroSheets,ServiceVisuals}.tsx`, `styles/grafica.css`, `docs/GRAFICA_REPORT.md`, `docs/evidence/grafica/*`, scripts em `scripts/consolidation-harness/`.
**Alterados:** `packages/design-tokens/src/{tokens.css,palettes.ts,contrast.test.ts}`; `apps/web/src/` `components/{SiteHeader,PageTransitions,ui}.tsx`, `app/layout.tsx` (+1 import CSS), `lib/particles/{config,particles.test}.ts`, `styles/{layout,base,sections,areas,choreo}.css`; `scripts/{verify-site,verify-foundation,e2e-browser}.mjs`; `docs/DESIGN_SYSTEM.md`.
**Protegidos, não alterados:** `Intro.tsx`, `intro.css`, `introTimeline.ts`, `ReplayIntro.tsx`, `Reveal.tsx`, `MotionBoot.tsx`, `motion.css`, `package.json`, `pnpm-lock.yaml`, `next.config`, estrutura monorepo, formulário e submissão (`IntegratedForm`, `lib/submission`), páginas das outras áreas.

## F. Testes
**Executados (resultados reais):**
- `node --test` web: **43/43**; design-tokens: **9/9**; `verify:foundation` e `verify:site` (incl. 6 verificações novas da Gráfica/Vinil/menu): **passam**.
- Harness Chromium, **24/24**: modos full/lite/none (nada escondido em none, revelações todas concluídas, Hero lite só com opacidade), menu desktop (entrada própria, 1 ligação, `aria-current`, hover, foco por teclado) e mobile, todas as ligações internas apontam para rotas existentes, CTAs vão para `/contactos?modalidade=orcamento&servico=grafica#formulario`, âncoras existem, **sem erros de consola**, **sem scroll horizontal** em 1440 e 390 px.
- Regressão: Vinil e restantes áreas com cores idênticas; abertura intacta (cena da Gráfica legível com a paleta nova).
- Integração com o formulário: confirmado no código que `modalidade=orcamento&servico=grafica` pré-selecciona `QUOTE_REQUEST` e Gráfica (`contactos/page.tsx`); não há segundo formulário (verificação estática).

**NÃO executados (por limitação do ambiente):** `pnpm install`/`next build`, `tsc`/`eslint` do projecto completo (só typecheck isolado, sem erros reais nos ficheiros novos), `e2e-browser.mjs` (requer Puppeteer + build; foi actualizado mas não corrido), hidratação real do Next/React 19 (o harness simula `next/link` e `motion/react`), Safari/Firefox/dispositivos reais, tipografia real (Cormorant/Manrope/Plex Mono; o harness usou Georgia e monospace, mais largas), auditoria automática de acessibilidade (axe/Lighthouse).

## G. Pendências
- **Imagens autorizadas** para o portefólio (a estrutura está pronta; `lib/portfolio.ts` vazio).
- **Preços**: continuam «por confirmar antes do lançamento» (decisão anterior); a página só repete os existentes.
- **Outros serviços gráficos** (cartões, banners, brochuras…) **não foram incluídos** porque não estão confirmados. Quando houver lista oficial, acrescentar placas em `app/grafica/page.tsx`.
- Cena da Gráfica na abertura: com a paleta nova o fundo coincide com o da cena corporativa (ambos `#101010`); o corte continua marcado pelo flash e pelas cores. Um fundo creme nessa cena daria um corte mais forte, mas exigiria editar `intro.css` (protegido).
- Vinil: continua visualmente igual ao anterior (que coincidia com a antiga paleta da Gráfica). Dar-lhe identidade própria é uma decisão separada.
- Rever em dispositivo real: legibilidade do «G», peso do grão de papel e `--g-cut` (canto dobrado) com as fontes finais.
- `.ink-plate` (CSS em `areas.css`) deixou de ser usado pela Gráfica; foi mantido por prudência.
