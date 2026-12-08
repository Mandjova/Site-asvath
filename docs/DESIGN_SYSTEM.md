# Sistema visual — Fase 2

Conceito aprovado: **Architecture of Possibilities** (cinematográfico, editorial, arquitetónico, cromatismo Mixed).

## Tokens (`packages/design-tokens`)
- `palettes.ts`: as 5 paletas oficiais (HEX inalterados; verificados por `pnpm verify` e `pnpm test`).
- `tokens.css`: variáveis `--asv-*` e `--grafica-*` + **temas de secção** via `data-theme`:
  `dark`, `light` (ASVATH), `grafica-dark`, `grafica-light` (Gráfica). Cada tema define `--bg`, `--fg`, `--accent`,
  `--btn-bg/--btn-fg`, `--focus`, `--line`. Farmácia, Serralharia, Rolote e Higienização têm temas `*-dark`/`*-light` próprios (D3-R1).
- `contrast.ts`: rácio WCAG usado nos testes.

## Regras de contraste (testadas)
| Combinação | Rácio | Uso permitido |
|---|---|---|
| branco quente / carvão | 16,7 | texto normal |
| champagne / carvão | 7,8 | texto normal (escuro) |
| carvão / champagne | 7,8 | botão primário |
| coral / tinta · tinta / coral | 4,9 | texto normal (Gráfica escura), botão |
| champagne / branco quente | 2,1 | **só decorativo** (linhas, formas) |
| coral / papel natural | 3,2 | só texto grande ou gráficos |
| cinza mineral (qualquer fundo) | 4,1 | só texto grande (numerais) |

Consequências no CSS: em secções claras o realce itálico dos títulos usa a cor do texto (não o dourado); eyebrows em
secções claras usam a cor do texto; os erros de formulário não usam uma cor nova, mas espessura de contorno, texto «Erro:»
e resumo com `role="alert"`.

## Tipografia — PROPOSTA (pendente de aprovação)
Cormorant Garamond (títulos), Manrope (interface), IBM Plex Mono (etiquetas), via `next/font/google` (**requer rede no
build**). Fallbacks definidos (Georgia / system-ui / ui-monospace). Para trocar, alterar `src/app/layout.tsx`.

## Composição
- **Hero (início):** marca integrada como palavra gigante em contorno + composição SVG de arcos em camadas
  (`ArchitectureArt`) + placa do logótipo sobreposta. Três profundidades de parallax (`--d`).
- **Gráfica:** linguagem de impressão: marcas de registo, barra de cor (tinta/coral/amarelo/papel), meio-tom, texto com
  desalinhamento de cor.
- **Aplicação de vinil:** faixas diagonais de vinil + tríptico de pictogramas (viatura, vitrine, fachada).
  Não existe paleta própria para vinil: usa a paleta corporativa.
- Alternância claro/escuro por secção (Mixed). Nenhuma fotografia (P6).

## Movimento
| Efeito | Implementação | Condições |
|---|---|---|
| Abertura (D13) | `Intro` + `intro.css`, **5000 ms**, 7 cenas, salto (botão/Escape), termina por CSS | uma vez por sessão; omitida com reduced-motion; versão simplificada em equipamento limitado (ver `MOTION_AND_INTRO.md`) |
| Entrada do Hero/títulos | `[data-rise]` (CSS, escalonada por `--i`) | desligada com reduced-motion |
| Revelação ao scroll | `Reveal` (IntersectionObserver) | só abaixo da dobra; sem JS tudo visível |
| Parallax | `HeroStage` (rAF amortecido, ±1) | só `hover: hover` + `pointer: fine`; desligado em toque e reduced-motion |
| Navegação | sublinhado animado, mega menu, menu móvel | — |
Apenas `transform` e `opacity`. Sem bibliotecas de animação.

## Responsividade
Mobile-first; ponto de quebra de navegação a 62rem (menu móvel em ecrã completo abaixo). Testado a 375, 768, 1280 e 1920 px.


## Higienização Profissional
Paleta aceite pelo cliente: #123B4A, #39AAA8, #DDF1EE, #FFFFFF (`palettes.higienizacao`). Usada na abertura e na página `/higienizacao` (D3-R1), com temas `higienizacao-dark`/`higienizacao-light`.
