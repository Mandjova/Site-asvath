# Recuperação da Fase 2 — relatório de execução (04/12/2026)

**Estado: NÃO validado de ponta a ponta.** O ambiente de trabalho não tinha rede, `pnpm` nem `node_modules` (remoção intencional do
ZIP, confirmada pelo responsável). Node disponível: 22.23.5 (o projecto pede 24.12.0; a versão do projecto não foi alterada).
Não foi possível executar `pnpm install`, `pnpm check` (lint/typecheck/build), os E2E em Chromium contra o site Next, nem validar o
caminho WebGPU/TSL. **Nada abaixo é declarado aprovado sem a prova indicada.** A aprovação pertence ao responsável.

## Causas encontradas (auditoria)
| Sintoma | Causa no código |
|---|---|
| Introdução «não aparecia» | Chave `asv-intro` gravada no INÍCIO no `sessionStorage` e lida pelo script do layout; movimento reduzido omitia-a por completo; ≤2 núcleos/≤1 GB davam versão «lite». Sem modo de demonstração. |
| Site «parado» | Com «reduzir movimento» do sistema, tudo se desligava ao mesmo tempo (Reveal, transições, partículas → SVG, introdução). Equipamento com ≤2 núcleos/≤2 GB tinha partículas estáticas. |
| Partículas só decorativas | Os layouts eram figuras geométricas abstractas; nunca existiu amostragem de imagens. |
| Transição | Grelha de mosaicos de cor, não fragmentação da página. |
| Gráfica | Hero igual às restantes áreas; na Home tinha o mesmo peso que o Vinil. |
| Farmácia/Serralharia | Mesma página genérica das áreas activas (CTA «Falar connosco» e «Como chegar» na Farmácia). |
| Nome antigo da área | Nome em rotas, tokens, paletas, scripts, docs, sitemap. |

## Alterações
1. **Nome antigo → Restaurante** (rota `/restaurante`, `units.ts`, paletas, tokens `data-theme`, CSS, scripts, docs). Verificado: 0 ocorrências no repositório.
2. **Introdução** (`layout.tsx`, `Intro.tsx`, `intro.css`, `motion.css`, `ReplayIntro.tsx`): chave `asv-intro-v2` só gravada quando a abertura TERMINA;
   `?intro=1` ou `#intro` forçam; `?intro=0` salta; botão «Rever introdução» no rodapé (evento `asv:intro-replay`); movimento reduzido → versão **calma**
   (só opacidade, ~2,6 s, nunca omitida); «lite» só com poupança de dados/≤1 GB.
3. **Imagem → partículas** (`lib/particles/artworks.ts`, `imageLayout.ts`, `ParticleCanvas.tsx`, renderers com `setLayout`): cada área tem uma composição
   SVG própria (só cores da sua paleta); é rasterizada, cada partícula nasce sobre um píxel opaco e usa a cor da paleta mais próxima. Sequência:
   imagem (em partículas) → dispersão em cascata (afastamento radial com torção) → recomposição noutra composição → dispersão → imagem. SVG estático = a mesma imagem.
   Nova variante `vinil` (identidade aprovada = tokens da Gráfica; desenho e comportamento próprios). Equipamento fraco: Canvas 2D com 650 partículas (já não fica parado);
   só movimento reduzido e poupança de dados dão a imagem estática.
4. **Transição por desintegração/reconstrução** (`PageTransitions.tsx`, `transition.css`): a página visível é clonada em fragmentos (5×4; 3×5 estreito; 3×3 fraco),
   separam-se com a cor de fundo da área de destino nas fendas, `router.push` acontece por baixo, os fragmentos dispersam-se em cascata diagonal e os blocos da nova
   página reconstroem-se em sequência. Mantidos: segurança 3,5 s, sem navegação duplicada, voltar do browser, `inert`, movimento reduzido sem efeito.
   Limitação: canvases WebGL do hero não são copiados para os fragmentos (o clone mostra o hero sem partículas).
5. **Motion por área** (`MotionLang.tsx`, `Reveal.tsx`, `Parallax.tsx`, `ScrollMarquee.tsx`, `areas.css`): o `Reveal` escolhe a coreografia da área
   (gráfica: varredura de tinta; vinil: descolagem diagonal; higienização: fluida; restaurante: expressiva com ressalto; serralharia: técnica e curta; farmácia: suave com desfoque);
   parallax subtil só ≥700 px; faixas tipográficas ligadas ao scroll; pormenores de hover por área.
6. **Gráfica**: hero maior com tinta/registo, faixa tipográfica, bloco comercial «Pedir orçamento» logo após o hero, numeração editorial. **Home**: secção própria e
   dominante para a Gráfica (partículas da Gráfica + CTA), restantes áreas depois; texto institucional verdadeiro (Gráfica principal; vinil, higienização e restaurante activos;
   serralharia já realizada; farmácia em planeamento).
7. **Estados das áreas** (`units.ts`, `UnitPage.tsx`): `ativo` / `secundario` / `planeamento`. Farmácia: «Em planeamento», sem contactos, orçamento, galeria nem formulários.
   Serralharia: «serviço que a ASVATH já realiza, sem espaço próprio»; sem «Como chegar».

## Testes REALMENTE executados
| Teste | Resultado |
|---|---|
| `node --test` (apps/web, 31 testes, incl. novos de amostragem de imagem e paletas) | 31/31 passam |
| `node --test` (design-tokens, 7 testes de contraste) | 7/7 passam |
| `scripts/verify-site.mjs`, `scripts/verify-foundation.mjs` | passam |
| Introdução em Chromium real (harness com o CSS/React reais): 5 s, cenas, 2.ª visita salta, `?intro=1`, evento de repetição, movimento reduzido → calma (2,85 s medido), mobile 390×844, sem erros de consola | OK (vídeos e fotogramas em `docs/evidence/recovery/`) |
| Imagem→partículas em Chromium real com o renderer Canvas 2D e o amostrador reais, 7 áreas | OK (montada / dispersão / vídeo) |
| Transição por fragmentação em Chromium real (`PageTransitions.tsx` real; `motion/react` e `next/navigation` substituídos por shims mínimos) | OK: fragmenta, dispersa, reconstrói, overlay removido |

## NÃO executado (sem prova) — a validar antes de qualquer aprovação
- `pnpm install --frozen-lockfile`, `pnpm check`, `pnpm build`, typecheck e lint (sem rede/`node_modules`; um `tsc` parcial não é válido sem `@types`).
- E2E (`scripts/e2e-browser.mjs`, ajustado: chave `asv-intro-v2`; fragmentos ≥9) contra o site Next real.
- Caminho WebGPU/WebGL 2 com TSL (`tsl.ts`, incl. o novo `setLayout`) e o `ParticleCanvas.tsx` com Motion real. A parte Canvas 2D e a amostragem foram testadas; o shader TSL não.
- Gravação de scroll das páginas reais (Motion `inView`/`scroll`), capturas das páginas Next em desktop/mobile, erros de hidratação.
- Teste de teclas/`Escape`, botão voltar e clique durante a transição no site real.
- Rever contraste das novas faixas (`.u-marquee` usa `--accent` sobre `--bg`) com `contrast.test.ts` das paletas.

## Pendências de conteúdo (não inventado)
Serviços, catálogo, preços das áreas não-Gráfica, galerias, horários específicos e menus ficam «Por publicar».

## Como reproduzir a validação
`pnpm install --frozen-lockfile && pnpm check`, depois abrir `/?intro=1` (reproduz a introdução) e `scripts/e2e-browser.mjs`.
O harness de Chromium usado nas provas está em `docs/evidence/recovery/harness/` (esbuild + Playwright; ver `run*.py`).

## Actualização — abertura «Minimal Flash Cut» (substitui a abertura descrita acima)
A abertura foi reconstruída (só `Intro.tsx`, `intro.css`, `introTimeline.ts` e o teste). Cinco cenas de 1 s: corporativa (#101010, champagne), Gráfica (#171717, coral/amarelo),
Higienização (#123B4A, turquesa/névoa), Farmácia (#123B35, água/névoa), revelação ASVATH com cortina para o Hero. Fundos sólidos, 4 flashes de corte (pico 0,3; 150 ms),
desenhos de contorno que se desenham e se movem, composição própria em paisagem e em retrato. Mecanismos preservados: primeira visita, `?intro=1`, botão «Rever introdução»,
«Saltar», Escape, versão calma (movimento reduzido) e «lite». Provas em `docs/evidence/intro-minimal-flash-cut/` (vídeos em tempo real, cenas desktop/mobile, cortes).
Duração medida no browser (animationstart→animationend): 4,95 s.
