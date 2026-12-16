# Consolidação das versões do website ASVATH (05/12/2026)

Integração da apresentação visual, da abertura «Minimal Flash Cut» e do sistema de movimento numa única aplicação.
**Estado:** consolidação técnica feita e verificada em Chromium com um harness; **o `pnpm install`, o `next build` e a validação completa no ambiente local ainda não foram executados.**

## 1. Versões e pastas identificadas

| Pasta (zip) | Conteúdo | Ficheiros |
|---|---|---|
| `ASVATH-SITE-recuperacao (2).zip` | Apresentação visual completa + abertura **Minimal Flash Cut** (reconstruída a 05/12 02:32–02:34) | 218 |
| `ASVATH-SITE-motion.zip` | Mesma base + sistema de movimento (05/12 02:52–02:59), com a abertura **antiga** de 7 cenas | 263 |

Nenhuma tinha Git (`git status`, branch e `git diff` não eram possíveis). Protecção: cópias integrais de ambas (`backup/`) antes de qualquer alteração; os zips originais ficam intactos.

**Prova de que não havia conflito real:** ambas partem da mesma base de 04/12 21:30. `recuperacao` só alterou 4 ficheiros da abertura (`Intro.tsx`, `intro.css`, `introTimeline.ts`, `introTimeline.test.ts`). `motion` só alterou o movimento e declarou não tocar na abertura; por isso esses 4 ficheiros estão na versão antiga em `motion`. A fusão é um merge de 3 vias sem sobreposição.

## 2. Versão base
`recuperacao` (única com a abertura aprovada). Sobrepuseram-se-lhe os 16 ficheiros partilhados alterados pelo `motion` e os ficheiros exclusivos dele, **depois de confirmar por diff que são aditivos** (`layout.tsx` +3 imports CSS, `SiteShell.tsx` +2 linhas, `ui.tsx` `draw`/`Reveal tier`, etc.).

## 3. Ficheiros integrados do `motion`
`components/motion/{MotionBoot,ScrollDraw}.tsx`, `lib/motion/{mode,probe,tiers}.ts` (+2 testes), `styles/{choreo,interact,reveal-children}.css`, `docs/MOTION_SYSTEM.md`, `docs/evidence/motion-system/`, `scripts/motion-harness/`; e as versões do `motion` de `layout.tsx`, `SiteShell.tsx`, `ui.tsx`, `Reveal.tsx`, `Parallax.tsx`, `ScrollMarquee.tsx`, `ArchitectureArt.tsx`, `Gallery.tsx`, `UnitTiles.tsx`, `UnitPage.tsx`, `SiteFooter.tsx` e as páginas `/`, `/grafica`, `/vinil`, `/sobre`, `/areas`.

## 4. Ficheiros modificados nesta consolidação (além da sobreposição)
| Ficheiro | Alteração |
|---|---|
| `lib/introTimeline.ts` | Só **acrescentadas** constantes de sincronização (`INTRO_CURTAIN_MS`, `INTRO_HERO_START_MS`=4550, `INTRO_LITE_*`). Cenas e duração intactas. |
| `lib/introTimeline.test.ts` | +2 testes: `--hero-t0`, `introDelayMs` e a cortina de `intro.css` têm de coincidir. |
| `lib/particles/config.ts` + `particles.test.ts` | `introDelayMs`: 4300→**4550** ms, lite 1500→**1640** ms (alinhado com a cortina). |
| `styles/choreo.css` | `--hero-t0`: 4300→**4550** ms; lite 1500→**1640** ms. |
| `components/motion/MotionBoot.tsx` | Correcções de sincronização (ponto 7). |
| `components/particles/ParticleField.tsx`, `ParticleCanvas.tsx`, `lib/particles/config.ts` (+ teste) | **Desempenho** (secção 12): partículas só arrancam depois da abertura e qualidade adaptativa. |
| `styles/choreo.css` (regra `hero-unhide`) | **Desempenho**: a página não é pintada enquanto a abertura a cobre. |
| `docs/MOTION_AND_INTRO.md`, `docs/MOTION_SYSTEM.md` | Nota a marcar o texto antigo da abertura como substituído. |
| `docs/PHASE2_RECOVERY_REPORT.md` | Versão da `recuperacao` (contém a Actualização da abertura). |

Não se alterou: `Intro.tsx`, `intro.css`, `ReplayIntro.tsx`, `motion.css`, `package.json`, `pnpm-lock.yaml`, tokens, nenhuma funcionalidade da Fase 3.

## 5. Conflitos e soluções
| # | Conflito | Solução |
|---|---|---|
| 1 | Abertura: 7 cenas (`motion`) vs 5 cenas Minimal Flash Cut (`recuperacao`) | Vence `recuperacao` (os 4 ficheiros). |
| 2 | `--hero-t0` calibrado para a abertura antiga (4300 ms); cortina nova sobe aos 4550 ms | Alinhado a 4550 ms; fonte única em `introTimeline.ts` com teste. |
| 3 | `MotionBoot` mudava `--hero-t0` a meio das animações → **salto visual** (provado em Chromium: opacidade 0,40→1 e 0→1) | Só se repõe a 0 após a cascata (`HERO_SETTLE_MS`=3500). |
| 4 | «Saltar introdução»/Escape antes dos 4,5 s deixava o Hero invisível até ao seu atraso | `MotionBoot` observa a saída da abertura e reinicia só as animações CSS pendentes que dependem de `--hero-t0`. |
| 5 | `PHASE2_RECOVERY_REPORT.md` com versões diferentes | Mantida a da `recuperacao` (superset). |
| 6 | Provas em vídeo da abertura **antiga** (`docs/evidence/recovery/*.mp4`, `.png`), só no `motion` | **Não importadas** (a `recuperacao` substituiu-as por `intro-minimal-flash-cut/`). Continuam no zip original do motion. |
| 7 | `packages/design-tokens/node_modules` (vazia, só `.bin`) | Não incluída; regenera-se com `pnpm install`. |

## 6. Duplicações
Nenhum componente duplicado nem import CSS repetido (13 imports únicos em `layout.tsx`, `choreo` depois de `units`/`areas`). Uma só abertura (`Intro.tsx`), um só `ReplayIntro`, um só `MotionBoot`. Um sistema por elemento: Heroes → CSS (`choreo.css`, `--hero-t0`); secções → `Reveal` (Motion); a abertura não partilha elementos com nenhum. Nada foi apagado.

## 7. Sincronização abertura ↔ Hero
- **Sequência (medida em Chromium, relativa ao início da abertura):** cortina começa a 4550 ms; primeiro keyframe do Hero a **4550 ms**; última cascata a 5510 ms; abertura sai do DOM ≈ 5000 ms.
- **Lite (1800 ms):** cortina a 1638 ms, Hero a 1640 ms. **Calma/movimento reduzido:** abertura de 2,6 s, Hero sem animações de movimento e sempre visível.
- **Segunda visita (`skip`):** Hero entra de imediato, sem abertura. **«Saltar» a meio:** o Hero entra logo, igual à segunda visita, sem saltos.
- **Reprodução manual:** a abertura repete-se e o Hero **não volta a esconder-se** (a cortina revela o Hero já assente; é o comportamento esperado).
- Sem erros de consola em nenhum cenário. Prova visual: `docs/evidence/consolidation/abertura-para-hero.png`. Scripts: `scripts/consolidation-harness/`.

## 8. Dependências
Inalteradas e coerentes entre as duas pastas: `motion` **14.14.0** (fixo, `package.json` e lockfile), `three` 0.187.0, `next` ^15.1.0, `react` ^19.0.0. `engines.node` ≥ 24.12.0, `pnpm@9.15.0`.

## 9. Verificação feita (e limites)
- `node --test` (apps/web/src/lib): **41/41**. `verify:site` e `verify:foundation`: **passam**. Typecheck isolado da função nova: OK.
- Harness com os componentes reais (`Intro`, `MotionBoot`, Home) em Chromium 158.
- **Limites:** o harness usa um shim de `motion/react` e um stub das partículas; não correu `next build`, nem `tsc`/`eslint` ao projecto completo, nem o Motion 14.14.0 real, nem dispositivos reais.

## 10. Pendentes
1. **Paleta nova da Gráfica NÃO está em nenhuma das versões recebidas.** Ambas têm ainda coral `#F04B35` / amarelo `#F2C94D` / papel `#F5F1E8` (`tokens.css`, `palettes.ts`, `contrast.test.ts`, `verify-foundation.mjs`, `particles.test.ts`, `base.css`, `sections.css`, `areas.css`, `PageTransitions.tsx`, cena Gráfica de `intro.css`). `#FF5A1F` não existe no código. Não foi aplicada: a tarefa proíbe redesenhar a Gráfica e a origem do trabalho aprovado não foi fornecida. **Se existir outra versão com a Gráfica nova, enviar-me-a; senão, autorizar a aplicação dos tokens.**
2. Colisão latente em `intro.css`: `.float` e `.wave` são globais e coincidem com `units.css`. Hoje sem efeito (provado: `units.css` carrega depois), mas depende da ordem dos imports em `layout.tsx`. Recomenda-se prefixar com `.intro` mais tarde.
3. Erro de hidratação React #418 nas páginas das áreas (pré-existente, ver `PROJECT_STATUS.md`).
4. `HERO_SETTLE_MS` (3500) foi dimensionado pela Home medida e pela leitura do CSS das outras páginas; confirmar nas 8 páginas.
5. Fase 3 (backend, autenticação, base de dados, notificações): não tocada.

## 11. Como executar
```bash
# Node >= 24.12 e pnpm 9.15 (ver .nvmrc)
pnpm install --frozen-lockfile
pnpm check            # verify + verify:site + lint + typecheck + test + build
pnpm dev:web          # http://localhost:3000
```
Testar a abertura: primeira visita (sem `sessionStorage`), `/?intro=1` (força), `/?intro=0` (salta), botão «Rever introdução», «Saltar introdução» aos ~1,5 s, e movimento reduzido nas definições do sistema.

## 12. Desempenho (pedido posterior: «rodar em qualquer dispositivo»)

**Diagnóstico (medido em Chromium, com o processador estrangulado 4× e 6×):**
- O campo de partículas arrancava assim que o Hero estava no ecrã, ou seja, **durante a abertura**: carregar o three.js, rasterizar a imagem e compilar shaders competiam com os 5 s da abertura.
- A qualidade só dependia de «dicas» do equipamento (memória/núcleos) e **nunca se adaptava** se a máquina não aguentasse; uma máquina «boa» com a aceleração por hardware desligada, ou com o `pnpm dev:web`, ficava a engasgar sem saída.
- A página (Hero, SVG, canvas) era pintada por baixo da abertura opaca durante ~4,5 s.
- O CSS e as animações de scroll estão em bom estado (60 fps a 1×; sem animação de propriedades de layout). O custo dos desenhos SVG da abertura está espalhado por várias animações, sem um único culpado.

**Correcções (sem alterar o aspecto, a duração nem as cenas da abertura):**
| Alteração | Efeito medido / verificado |
|---|---|
| Partículas só montam quando a abertura sai do DOM (rede de segurança 6,5 s); segunda visita e navegação arrancam logo. A composição estática (a mesma imagem) cobre a transição com *fade* | Canvas montado aos 5373 ms (antes ~300 ms), sem erros |
| **Qualidade adaptativa**: mede os frames reais; duas janelas de 1,2 s acima de 26 ms (< ~38 fps) descem um degrau (alta → média → baixa/Canvas 2D). O degrau fica memorizado em `sessionStorage` (`asv-pf-cap`) e as páginas seguintes arrancam nele | PC rápido simulado: mantém-se em alta; PC fraco: desce em ~3 s por degrau; página seguinte arranca no degrau memorizado |
| `main` fica `visibility: hidden` enquanto a abertura a cobre; visível 10 ms antes da cortina. Sai logo ao saltar/terminar a abertura; sem `:has()` nada muda | **Abertura a 6× CPU: 28 → 50 fps**; a 4×: 45 → 53 fps. Cortina+Hero a 6×: 38 → 46 fps |
| `pause` das partículas passou a medir-se desde o arranque do campo (antes somava 4550 ms à navegação interna) | Nas páginas internas a imagem desfaz-se ao fim de 1,4 s (antes ~6 s) |

**Limites:** o Chromium deste ambiente rasteriza por software e o `three.js` não está instalado aqui, pelo que o caminho WebGL/WebGPU real **não foi medido** (testou-se a cadeia de recurso até ao Canvas 2D e a lógica adaptativa, não o custo do shader). Os números absolutos num PC real serão melhores; o importante é a tendência.

**Para avaliar o desempenho a sério, não use `pnpm dev:web`.** O modo de desenvolvimento do Next.js é muito mais lento (React em modo debug, sem minificação, a compilar shaders do three.js sem optimização). Use:
```bash
pnpm build
pnpm start       # http://localhost:3000
```
Se ainda engasgar, verifique no browser que a **aceleração por hardware** está ligada (Chrome/Edge: Definições → Sistema → «Utilizar aceleração de hardware quando disponível»; `chrome://gpu` deve dizer «Hardware accelerated»).

**Ideias futuras (não aplicadas, por risco para o aspecto aprovado):** `content-visibility: auto` nas secções abaixo da dobra; prefixar `.float`/`.wave` de `intro.css` com `.intro`; reduzir pontos/camadas SVG da abertura.
