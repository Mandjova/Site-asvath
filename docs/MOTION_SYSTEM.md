# Sistema de movimento do website (04–05/12/2026)

Não toca na abertura (`Intro.tsx`, `intro.css`, `ReplayIntro.tsx`, script do layout) nem em `motion.css`. *(Consolidação 05/12/2026: `introTimeline.ts` ganhou só as constantes de sincronização com o Hero; ver `docs/CONSOLIDATION_REPORT.md`. `--hero-t0` passou de 4300 ms para 4550 ms, o início da cortina da abertura «Minimal Flash Cut».)*

## Módulos novos (isolados)
- `lib/motion/mode.ts` (+teste): modo `full | lite | none`. `probe.ts`: leitura no cliente. `tiers.ts` (+teste): hierarquia da cascata (identificador 0 → título 70 → imagem 150 → texto 240 → botão 360 → decoração 440 ms), todos menores que a duração dos movimentos (sobreposição garantida).
- `components/motion/MotionBoot.tsx`: `html[data-mo]`, `--hero-t0` (sincroniza o hero com a abertura via `introDelayMs`, a mesma regra das partículas; 0 em navegação interna) e pausa de animações contínuas fora do ecrã (`data-live-gate` / `data-live`).
- `components/motion/ScrollDraw.tsx`: desenho ligado ao scroll (Motion `scroll`+`animate`), uma forma por linguagem de área.
- `styles/choreo.css` (heróis + linguagem por área), `reveal-children.css` (filhos das revelações), `interact.css` (botões, ligações, imagens, formulários).

## Ficheiros partilhados alterados
`Reveal.tsx` (mantém `animate`+`inView` e `data-reveal`; acrescenta antecipação em 3 pontos, `tier`, `lang`, `kind="media"`, modo lite, disparo por aproximação de 14 %), `ui.tsx`, `SiteShell.tsx` (1 linha), `layout.tsx` (3 imports CSS), `Parallax.tsx`, `ScrollMarquee.tsx`, `ArchitectureArt.tsx` (classes), `Gallery.tsx`, `UnitTiles.tsx`, `SiteFooter.tsx`, páginas `/`, `/grafica`, `/vinil`, `/sobre`, `/areas`, `UnitPage`. Os `<Reveal>` que embrulhavam `SectionHead` foram removidos (animação dupla).
Não havia git neste pacote: não foi possível correr `git status/diff` nem confirmar conflitos com o outro agente.

## Verificação
`scripts/motion-harness` compila os componentes reais com esbuild e corre em Chromium. **Usa um shim de `motion/react`** (WAAPI + IntersectionObserver), porque `motion`/`next` não estão instalados neste ambiente. Capturas e resultados em `docs/evidence/motion-system/`.
