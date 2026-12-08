# Movimento, abertura e transições — evolução cinematográfica (Fase 2)

Estado: **atualizado a 04/12/2026**. Motion.dev e Three.js/TSL **estão implementados** (ver a secção «Motion.dev e partículas Three.js/TSL: implementação» no fim).
O texto desta página até «5. Não implementado» é o histórico de 03/12/2026 (movimento nativo, sem bibliotecas).

## 1. Abertura de 5000 ms
- **Fonte única:** `src/lib/introTimeline.ts` (7 cenas, 0–5000 ms). `styles/intro.css` repete `5000ms` e `introTimeline.test.ts` garante que coincidem.
- **Narrativa:** impacto (0–600) → impressão (600–1500) → cuidado (1500–2300) → metal (2300–3000) → higienização (3000–3700) → calor (3700–4300) → assinatura e transição para a página (4300–5000).
  Cada cena tem composição própria (arcos e feixe; retícula, marcas de registo e desalinhamento de cor; anéis, massa orgânica e cápsulas; placas angulares e linhas técnicas; ondas e gotas; massas expressivas e sol; fragmentos que convergem).
- **Cores:** só paletas oficiais (Higienização: #123B4A, #39AAA8, #DDF1EE, #FFFFFF, aceite pelo cliente). As identidades Farmácia, Serralharia, Rolote e Higienização existem como variáveis `--farm-*`, `--serr-*`, `--rol-*`, `--hig-*` e
  **só podem ser usadas em `styles/intro.css`** (`verify:site`). A abertura não nomeia serviços nem faz promessas comerciais.
- **Fotossensibilidade:** todos os fundos são escuros (testado) e há 6 cortes em 5 s (< 3 flashes/s, WCAG 2.3.1). Não há flashes claros.
- **Comportamento:** o tempo de vida pertence ao CSS (`i-life`, 5000 ms, termina sozinha mesmo sem JavaScript). Não bloqueia: `pointer-events: none`, exceto o botão **Saltar introdução**; **Escape** também salta.
  Uma vez por sessão (`sessionStorage`). Um script inline no `<body>` do layout define `html[data-intro]` antes da pintura: `skip` (movimento reduzido ou já vista), `lite` (≤ 2 GB de memória, ≤ 2 núcleos ou poupança de dados: versão simplificada de 1800 ms) ou completa.
- **Telemóvel:** composições em `vmin`/percentagens (sem cortes laterais; verificado a 375 px).

## 2. Movimento no scroll (sem biblioteca)
| Efeito | Implementação |
|---|---|
| Títulos de secção por máscara | `Reveal kind="mask"` (clip-path + deslocamento, IntersectionObserver) |
| Blocos em cascata | `Reveal` com `delay` |
| Linhas que se desenham | `::before` com `scaleX` em `.fact`, `.card-flat`, `.target` |
| Profundidade ligada ao scroll | `HeroStage` define `--sp` (0–1, rAF, passivo); o arco e a palavra do Hero reagem (também em toque) |
| Parallax de rato | `HeroStage` (só `hover: hover` + `pointer: fine`) |
Tudo desligado com `prefers-reduced-motion`; sem JavaScript o conteúdo fica visível.

## 3. Transição por fragmentação (`PageTransitions`)
Ao entrar ou sair de `/grafica` ou `/vinil`: uma grelha de 54 fragmentos (45 em telemóvel) cobre o ecrã com a paleta de origem (Web Animations API), `router.push` corre por baixo, os fragmentos mudam para a paleta de destino e dispersam-se em cascata.
**Não** fragmenta uma captura da página (seria pesado e frágil). Garantias: histórico e links normais preservados, entrada direta e Voltar sem efeito, sem efeito com movimento reduzido, teclas modificadoras ou links externos, temporizador de segurança de 3,5 s (limpa e força navegação clássica), `pointer-events: none`.

## 4. Testes (Chromium + harness; ver `PHASE2_REPORT.md`)
Abertura: duração CSS = 5000 ms, 7 cenas com início/duração iguais à linha temporal, ~5,1 s em ecrã, não bloqueia, saltar (botão e Escape), uma vez por sessão, nova sessão repete, movimento reduzido, versão simplificada, sem JavaScript, consola limpa, 7 capturas por cena a 1280 px e 375 px.
Transições: início, destino, ≥ 40 fragmentos, paletas, duração, sem estado preso, histórico/Voltar, Gráfica→Vinil, movimento reduzido, Ctrl+clique, entrada direta, temporizador de segurança, telemóvel.
**Limite:** o harness substitui o router do Next por um equivalente por `pushState`; a transição não foi executada com o router real.

## 5. Não implementado (e porquê) — *histórico a 03/12/2026; os dois primeiros pontos foram superados a 04/12/2026*
- **Motion.dev** *(superado: implementado a 04/12/2026)*: exigia `pnpm add` e atualizar o lockfile; sem rede aqui. O movimento atual é nativo e funciona sem a biblioteca.
- **Three.js + TSL (partículas)** *(superado: implementado a 04/12/2026)*: idem, e não pode ser verificado sem o pacote. Não existe nenhum efeito de partículas nem WebGL/WebGPU; **nenhum efeito usa TSL**.
- **Páginas das quatro áreas:** aprovadas em D3-R1 e implementadas (ver `UnitPage`, `units.css`); o conteúdo comercial aguarda validação.
- **Autorização:** Motion.dev e Three.js/TSL foram autorizados; instalados e verificados a 04/12/2026 (`docs/DEPENDENCIES_PREFLIGHT.md`).


---

## Motion.dev e partículas Three.js/TSL: implementação (04/12/2026)

### Motion (`motion/react`, 14.14.0)
| Componente | Uso |
|---|---|
| `MotionProvider` | `LazyMotion` (`domAnimation`) + `MotionConfig reducedMotion="user"` em `SiteShell`. |
| `Reveal` | `animate` + `inView`: entrada por opacidade/deslocamento ou por máscara (títulos). Conteúdo visível por omissão (sem JS e com `prefers-reduced-motion` nada é ocultado); só elementos abaixo da dobra são armados. Estilos inline removidos no fim. |
| `HeroStage` | `useScroll` + `useSpring` + `useMotionValue` escrevem `--sp`, `--mx`, `--my` (CSS). Rato só com `hover: hover` + `pointer: fine`. |
| `PageTransitions` | Fragmentos animados com `animate` (x/y/rotate/scale/opacity); mantém o temporizador de segurança e a limpeza. |
| `ParticleCanvas` | `animate` (montagem 2,6 s) e `scroll` (dispersão ao sair do hero) comandam o renderer. |
A abertura (`Intro`) continua em CSS/JS próprio (timeline de 5 s, sem alterações).

### Partículas (`components/particles`, `lib/particles`)
- **Variantes** (cores só das paletas oficiais): corporate (arcos), grafica (meio-tom), farmacia (órbitas), serralharia (moldura angular), rolote (raios), higienizacao (ondas).
  Ligadas aos heroes: Home, as 4 áreas, Gráfica e Aplicação de vinil.
- **Renderer TSL** (`tsl.ts`): `three/webgpu` + `three/tsl`, `SpriteNodeMaterial` instanciado; movimento todo em `positionNode`/`colorNode`/`opacityNode` (sem compute),
  por isso o mesmo código corre em WebGPU e em WebGL 2 (`WebGPURenderer` com `forceWebGL`). Fórmula espelhada em `lib/particles/simulate.ts`.
- **Cadeia de fallback**: WebGPU+TSL → WebGL 2+TSL → Canvas 2D (metade das partículas) → composição SVG estática. Estático também com `prefers-reduced-motion`,
  `saveData`, memória ≤ 2 GB, ≤ 2 núcleos e sem JavaScript. Falha em execução (init, contexto/dispositivo perdido) degrada para o seguinte.
- **Carga**: o chunk só é pedido quando o campo está (quase) visível e há condições para animar; `three` nunca entra no servidor nem no JS inicial.
- **Custo**: 2400 (alto) / 1300 (médio) partículas; DPR limitado a 1,75/1,25; pausa fora de vista e com o separador oculto; dispose completo ao desmontar.
- **Acessibilidade**: `aria-hidden`, `pointer-events: none`, atrás do texto; montagem atrasada até ao fim da abertura (`introDelayMs`).

### Testes
- Unitários (`lib/particles/particles.test.ts`, 12): cadeia de backends, degradação, classes de dispositivo, atraso, paletas oficiais, layouts (determinismo, limites, variantes distintas), simulação.
- `verify:site`: 32 verificações estruturais desta implementação (86 no total) (Motion usado, TSL/forceWebGL, dispose, fallbacks, reduced-motion, ssr:false, sem import estático de `three`).
- E2E em browser real (`scripts/e2e-browser.mjs`, fora de `pnpm check`): 54 verificações (27 iniciais + as da revisão de 04/12/2026) (TSL em WebGL 2, pixels desenhados, rato, Canvas 2D sem WebGL, reduced-motion,
  sem JS, equipamento fraco, Reveal, HeroStage, transição de página, mobile, ausência de erros de consola).
- **Não verificado**: execução em **WebGPU nativo** (o Chromium da validação não tem adaptador GPU); o ramo WebGPU usa o mesmo grafo TSL mas deve ser visto num computador com GPU.


### Revisão técnica de 04/12/2026 — correções e estado final
- **Cadeia de backends determinística:** `ParticleCanvas` passa o backend pedido a `tsl.ts`; `tslPlan(webgl2)` → `forceWebGL: true`, sem adaptador; `tslPlan(webgpu)` → exige adaptador e só aceita WebGPU.
  O `WebGPURenderer` recorre sozinho a WebGL 2 se o WebGPU falhar (o construtor sobrescreve `getFallback`); esse resultado é rejeitado para que a degradação seja sempre decidida pela cadeia.
  Cada tentativa falhada liberta geometria, material e renderer; as promessas assíncronas de `dispose()`/`setAnimationLoop()` são tratadas (rejeitam se a inicialização falhou).
- **Transições** (`PageTransitions.tsx`): `settle()` único e idempotente. Falha antes de `router.push` → navegação clássica; falha depois → overlay removido e, se o destino ainda não foi alcançado, o temporizador de segurança (3,5 s) navega à moda clássica **uma só vez**;
  destino já alcançado → nunca navega de novo; clique durante a transição não é engolido; desmontagem a meio limpa tudo.
- **Medições:** transição natural ≈ 1,4 s sem carga de GPU; 4–5 s com WebGL por software (SwiftShader), onde o limite de segurança atua sem duplicar a navegação.
- **Limites:** WebGPU nativo não verificado (ramo WebGPU testado com adaptador simulado); sem dispositivos reais; validação visual pendente. React #418 pré-existente nas áreas (ver `PHASE2_REPORT.md`, III.11).
