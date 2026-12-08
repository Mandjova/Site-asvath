# Fase 2 — Auditoria final (07/12/2026)

**Projeto:** ASVATH — Architecture of Possibilities
**Âmbito:** auditoria técnica, visual, funcional e de qualidade antes do encerramento da Fase 2.
**Regra seguida:** preservar integralmente os designs aprovados; **nenhum ficheiro de código, estilo ou configuração foi alterado**. Os defeitos foram registados, não corrigidos (não há correções autorizadas).
**Estado da Fase 2: NÃO CONCLUÍDA.** A Fase 3 não foi iniciada. A decisão é do proprietário.

> Evidências: capturas em `docs/audit/screenshots/`, dados brutos em `docs/audit/data/`, scripts reutilizáveis em `docs/audit/scripts/`.

---

## 1. Estado inicial do repositório
| Item | Valor |
|---|---|
| Raiz | `ASVATH-SITE` (monorepo pnpm: `apps/web`, `apps/admin`, `packages/design-tokens`) |
| Branch | `main` |
| Commits | **1** — `311eebd chore: establish ASVATH project foundation` |
| Alterações por guardar | **54** (`git status --short`): toda a Fase 2 existe apenas no disco, **sem nenhum commit** |
| Ações destrutivas | nenhuma (`reset --hard`, `clean`, eliminações, atualização de dependências: não executados) |
| Experiências | feitas numa **cópia descartável** (`/home/claude/exp`, sem `loading.tsx`) fora do repositório |

## 2. Ambiente e versões
| Componente | Versão |
|---|---|
| Node.js | 24.12.0 (versão-base do projeto; obtido por pacote npm na sandbox) |
| pnpm | 9.15.0 |
| Next.js / React / TypeScript | 15.5.29 / 19.3.1 / 5.9.3 |
| `motion` / `three` / `@types/three` | 14.14.0 / 0.187.0 / 0.187.0 |
| Browser de teste | Chromium 158 headless (`@sparticuz/chromium`), WebGL por **software (SwiftShader)**, **1 núcleo de CPU** |
| Ferramentas | puppeteer-core 26.0.0, axe-core 4.14.1, Lighthouse 12.8.2 |
| Fontes | **reais** (Cormorant Garamond, Manrope, IBM Plex Mono) embutidas no build a partir de `@fontsource`, injetadas por ficheiro local porque a sandbox não alcança `fonts.googleapis.com`. Em produção o Next descarrega-as do Google. |

## 3. Páginas auditadas
Início `/`, Sobre `/sobre`, Áreas `/areas`, Gráfica `/grafica`, Vinil `/vinil`, Higienização `/higienizacao`, **Rolote** `/rolote` (designação a substituir por Restaurante, ver F-01), Serralharia `/serralharia`, Farmácia `/farmacia`, Contactos `/contactos`, Portefólio `/portfolio`, **404** (`/pagina-inexistente`). Estados de carregamento: `loading.tsx` analisado (F-04, F-05); estado vazio da galeria analisado (F-07); `error.tsx` revisto só no código (não foi possível provocar um erro de execução).
`apps/admin` foi verificado em lint/typecheck/testes/build, **não** no browser.

## 4. Testes executados
1. Estado do repositório, versões e scripts.
2. `pnpm install --frozen-lockfile` e `pnpm check` (verify, verify:site, lint, typecheck, testes, build).
3. **Matriz automática** 12 páginas × 6 resoluções (72 carregamentos): HTTP, `h1`, overflow horizontal, imagens, títulos, conteúdo preso, CLS/LCP, consola, rede.
4. Capturas de ecrã inteiro a 1440×900 e 390×844 (24) + revisão visual por montagem.
5. Introdução: 1.ª visita, duração (3 medições), saltar, visitas seguintes, modo «lite».
6. Movimento reduzido nas 12 páginas; modo **sem JavaScript**.
7. Funcional: 461 links (24 únicos), CTAs, âncoras, `tel:`/`mailto:`, redirecionamentos, `robots.txt`, `sitemap.xml`, 404.
8. Menus desktop e mobile; **formulário** (validação, estados, rede).
9. Teclado: ordem de Tab, foco visível, skip-link.
10. **axe-core** em 24 combinações; **Lighthouse** em 3 combinações.
11. Auditoria de conteúdo das áreas (texto real).
12. Diagnósticos dirigidos: CLS, títulos presos, #418, sem JS.

## 5. Resultados dos testes
### 5.1 Build e qualidade (`pnpm check`, Node 24.12.0)
`exit 0` · verify **41** OK · verify:site **86** OK (0 falhas) · lint e typecheck sem erros · testes `design-tokens` 7/7, `web` 29/29 · build web e admin OK, **16 páginas** estáticas · 0 avisos de engine, 0 `MODULE_TYPELESS_PACKAGE_JSON`.

### 5.2 Matriz (por resolução; 12 páginas cada)
| Resolução | Páginas | Sem overflow horizontal | Imagens partidas | `img` sem alt | Páginas com CLS > 0,1 | #418 | Erros de página |
|---|---|---|---|---|---|---|---|
| 1920x1080 | 12 | 12 | 0 | 0 | 8 | 1 | 0 |
| 1440x900 | 12 | 12 | 0 | 0 | 8 | 0 | 0 |
| 1366x768 | 12 | 12 | 0 | 0 | 9 | 0 | 0 |
| 768x1024 | 12 | 12 | 0 | 0 | 0 | 2 | 0 |
| 390x844 | 12 | 12 | 0 | 0 | 0 | 1 | 0 |
| 360x800 | 12 | 12 | 0 | 0 | 0 | 1 | 0 |

Todas as páginas devolvem o código esperado (11 × 200, 404 × 404), com exatamente 1 `h1`, sem pedidos falhados e sem erros de consola (exceto o 404 do recurso, esperado na página 404). O site tem **uma única** `<img>` (em `/sobre`, com `alt`); o resto é SVG/CSS.

### 5.3 Introdução (Minimal Flash Cut)
| Verificação | Resultado |
|---|---|
| Duração (3 medições, 1.ª visita, desktop) | **5,09 / 5,21 / 5,22 s** — cumpre «aproximadamente cinco segundos» |
| Botão «Saltar introdução» | funciona: desaparece em **136 ms**, grava `asv-intro=1`, o CTA fica clicável |
| Visitas seguintes (mesma sessão) | não repete (`data-intro="skip"`) |
| Equipamento fraco (modo «lite») | termina em **≈ 1,95 s** |
| `pointer-events` | `none` durante toda a introdução (não bloqueia cliques) |
| Reprodução manual | **não existe** (não há controlo para rever a introdução) |
| Sequência das cenas | vista em 3 capturas (`docs/audit/screenshots/intro-t*-1440.jpg`); não foi feita análise quadro a quadro |

### 5.4 Movimento reduzido e sem JavaScript
- **Reduzido (12 páginas):** sem introdução, sem `data-reveal` pendentes, sem overlay de transição, partículas em composição estática, **0 títulos escondidos**, 0 erros. **APROVADO.**
- **Sem JavaScript:** a introdução desaparece sozinha e não tapa nada, **mas todo o conteúdo das páginas fica oculto** (F-05).

### 5.5 Funcional
| Verificação | Resultado |
|---|---|
| Links internos (16 destinos únicos) | todos **200** |
| Âncoras `#…` | 0 partidas |
| CTAs «Pedir orçamento» (11 páginas) | todos → `/contactos?modalidade=orcamento#formulario`; Gráfica e Vinil acrescentam `servico=` correto |
| `tel:` | `+244947908720`, `+244930744474` (formato válido) |
| `mailto:` | `asvathcosta15@gmail.com` (formato válido) |
| Links externos | WhatsApp `wa.me/244947908720`, 2 links Google Maps (não seguidos: sem rede) |
| 404 | `h1` «Página não encontrada.», link «Voltar ao início», cabeçalho e rodapé presentes |
| `/rolote` | 200 (sem redirecionamento) · `/restaurante` → **404** (F-01) |
| Menu desktop | abre «Áreas» com 7 links; fecha com Esc |
| Menu mobile | abre com 12 links, bloqueia scroll, fecha com Esc, sem overflow |

### 5.6 Formulário (decisão aprovada mantida)
- Duas modalidades presentes: `CONTACT_MESSAGE` e `QUOTE_REQUEST` (esta acrescenta serviço, medidas, quantidade e prazo). Campo *honeypot* `website` oculto.
- Validação: submeter vazio marca 4 campos `aria-invalid`, mostra mensagem agregada e foca o primeiro campo.
- Submissão válida: mostra **«O envio online ainda não está disponível… não foi enviado nem guardado»**; **nenhum pedido de rede** foi feito; **sem mensagem falsa de sucesso**. Conforme o requisito (persistência e email pertencem à Fase 3).
- Defeito de texto: «A sua mensagem não foi **enviado**» (concordância) — F-13.

### 5.7 Acessibilidade
- **axe-core** (WCAG 2.0/2.1/2.2 A/AA + boas práticas), 12 páginas × 2 resoluções: **0 violações**. Fica 1 verificação *incomplete* (contraste sobre gradientes/partículas) que exige revisão manual.
- **Lighthouse acessibilidade: 100** (início desktop e mobile, contactos mobile).
- **Teclado:** primeiro Tab = «Saltar para o conteúdo» (visível, leva o foco a `#conteudo`); **85 paragens medidas, todas com contorno `solid 2px`**; ordem lógica. Paragens «fora de vista» assinaladas pelo script são provavelmente scroll suave ainda em curso (não verificado).
- Contrastes das paletas: cobertos pelos testes unitários de `design-tokens` (7/7); o contraste efetivo sobre as partículas não foi medido.
- Alvos < 24 px: 11–16 por página (sobretudo links de listas no rodapé, 23 px de altura); o axe (`target-size`, WCAG 2.2) **não** os assinala.

### 5.8 Desempenho (Lighthouse 12.8.2 — ver limitações)
| Página | Perf. | Acess. | Boas práticas | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|
| Início, mobile | 36 | 100 | 100 | 100 | 4,2 s | **0,411** | 3 290 ms |
| Início, desktop | 39 | 100 | 100 | 100 | 3,8 s | 0 | 5 990 ms |
| Contactos, mobile | 43 | 100 | 100 | 91 | 3,8 s | **0,411** | 1 580 ms |
**A pontuação de desempenho e o TBT NÃO são representativos**: foram medidos com 1 núcleo de CPU e WebGL por software, e as partículas competem com o thread principal. Só o **CLS** é uma medição estrutural fiável (confirma F-04). A falha de «meta-description» em `/contactos` **não se reproduz com `curl`** (a descrição está presente nas 11 páginas, com canonical e Open Graph); causa não apurada (hipótese não verificada: metadados em *streaming* numa página dinâmica).

## 6. Screenshots e evidências
`docs/audit/screenshots/`: `<pagina>-1440x900.jpg` e `<pagina>-390x844.jpg` (24 de ecrã inteiro), `montage-desktop.jpg`, `montage-mobile.jpg`, `intro-t1200/t3200/t4200-1440.jpg`, `menu-mobile-open-390.jpg`, `contactos-after-submit-1440.jpg`, `focus-skiplink-1440.jpg`, `nojs-home-7s-1440.jpg` e `EVID-*` (título escondido; página sem JS).
**Revisão visual feita por montagem em 1440 e 390** (12 páginas): identidades distintas e coerentes, sem cortes nem sobreposições, aviso do formulário visível. As capturas de 1920, 1366, 768 e 360 **não foram revistas visualmente** (só métricas automáticas).

## 7. Problemas encontrados
Gravidades: **Crítico** (impede uso/segurança) · **Alto** · **Médio** · **Baixo**. Nenhum problema Crítico foi encontrado.

### F-01 · Rolote não foi substituído por Restaurante — **Alto**
- **Onde:** rota `/rolote`, menu, títulos, sitemap, tokens, transições, documentação.
- **Evidência:** `GET /rolote` → 200 sem redirecionamento; `GET /restaurante` → 404; 3 links «Rolote» nas páginas; título da página «Rolote».
- **Causa provável:** a decisão D3-R1 mantinha «Rolote»; a nova designação do proprietário não foi aplicada.
- **Correção:** renomear rota, menu, títulos, sitemap, tokens e docs; redirecionamento permanente `/rolote` → `/restaurante`.
- **Altera o design aprovado?** Não (nome e rota; a paleta e a composição não mudam).

### F-02 · Paleta da Gráfica diverge da indicada na auditoria — **Alto (decisão)**
- **Evidência:** auditoria indica `#101010 #C6A15B #F4F0E7 #FF5A1F`; o código (`palettes.ts`, tokens, v0.9) tem `#171717 #F04B35 #F2C94D #F5F1E8`. As restantes cinco paletas **coincidem** com as indicadas.
- **Causa provável:** a lista da auditoria usa uma paleta diferente da oficial (possível engano de transcrição, ou decisão posterior não refletida no código).
- **Correção:** o proprietário confirma qual é a oficial. **Nada foi alterado.**
- **Altera o design?** Sim, se a lista da auditoria for a correta.

### F-03 · Títulos de revelação por máscara nunca se revelam — **Alto**
- **Onde:** todos os `<div class="mask-wrap">` (ex.: «Galeria», «Informação em preparação.», «Venha ter connosco.», «Portefólio»); 3–5 por página.
- **Descrição:** ficam com `clip-path: inset(0 0 100%)` e `data-reveal="pending"` **permanentemente**, mesmo levados ao centro do ecrã e esperando 1,3 s. O texto não é visível; fica um vazio entre o rótulo e o conteúdo.
- **Evidência:** `docs/audit/screenshots/EVID-mask-heading-hidden-1440.jpg`; teste mínimo do `IntersectionObserver` no Chromium: alvo sem `clip-path` → `ratio 1`; alvo totalmente cortado → `ratio 0` (com limiar 0,12 nunca interseta). **Idêntico no projeto original** (pré-existente), pelo que a migração para Motion o herdou.
- **Causa provável:** a máscara é aplicada ao próprio elemento observado; o Chromium considera o seu `clip-path` ao calcular a interseção.
- **Correção:** observar um elemento não cortado (o contentor ou um sentinela) e aplicar a máscara ao filho, mantendo a mesma animação.
- **Altera o design?** **Não**: restitui a revelação que o design já prevê.
- **Nota de processo:** o E2E anterior só testava a revelação «fade» e não apanhou este defeito.

### F-04 · `loading.tsx` da raiz provoca CLS elevado — **Médio**
- **Evidência:** CLS 0,4189 em **25 das 36** combinações de desktop (1920, 1440, 1366); Lighthouse mobile **0,411**. Sequência medida: aos ~148 ms o `main` tem 450 px e o rodapé está em `y=523`; aos ~213 ms o `main` tem 2909 px e o rodapé salta para `y=2982`. O HTML de produção traz o fallback pendente (`<!--$?--><template id="B:0">…class="loading"`) e o conteúdo real chega por `$RC`.
- **Confirmação experimental** (cópia sem `loading.tsx`): **0 shifts**. O original tem o mesmo padrão (pré-existente).
- **Correção recomendada:** remover ou ajustar o `loading.tsx` raiz.
- **Altera o design?** Altera apenas o estado de carregamento (barra de progresso); requer decisão do proprietário.

### F-05 · Sem JavaScript, todo o conteúdo fica oculto — **Médio**
- **Evidência:** em `/`, `/farmacia`, `/contactos`, `/sobre`, `/grafica` o `h1` está dentro de `<div hidden id="S:n">` (0×0 px) e o `<main>` mostra só a barra «A carregar…». Na cópia sem `loading.tsx` o `h1` aparece (103 px).
- **Causa:** mesma do F-04 (o conteúdo só é revelado pelo script `$RC`).
- **Correção:** a de F-04.
- **Nota de processo:** o E2E anterior tinha um teste «sem JS» que verificava só a opacidade e passava por engano.

### F-06 · Erro de hidratação React #418 intermitente — **Médio**
- **Evidência:** matriz atual **5/72** (1920 `/contactos`, 768 `/vinil` e `/rolote`, 390 `/rolote`, 360 `/higienizacao`); `/farmacia` 3/50 e 4/70 em dois testes; **original 3/70**. Ocorre ~100–170 ms após a navegação.
- **Não é causado** pelo `loading.tsx` (2/60 sem ele) **nem** pela introdução. Não reproduz em dev (0/30 com CPU ×6). **Causa não identificada.**
- **Impacto:** o React refaz a árvore no cliente (custo de desempenho e possível flash); sem falha funcional visível.
- **Correção:** investigação própria (diff completo do React em dev, ordem de hidratação).
- **Altera o design?** Não.

### F-07 · Moldura da galeria vazia colapsa em ≥ 768 px — **Médio**
- **Evidência:** `.gallery-frame` mede **14×12 px** a 768, 1366, 1440 e 1920 (esperado ~224×168); correto (224×168) a 360 e 390.
- **Causa provável:** `width: min(100%, 14rem)` dentro de uma coluna `auto` do grid (`grid-template-columns: auto 1fr` ≥ 48 rem): dependência circular.
- **Correção:** largura fixa/`min-width` na coluna (ex.: `14rem`).
- **Altera o design?** Não: restitui o tamanho previsto no CSS.

### F-08 · A Fase 2 não está em nenhum commit — **Alto (processo)**
- **Evidência:** 1 commit; 54 alterações por guardar.
- **Correção:** commitar após aprovação do proprietário (não feito: sem autorização).

### F-09 · Farmácia não é apresentada como «projeto em planeamento» — **Médio (conteúdo)**
- **Evidência:** a página diz «A informação detalhada desta área está em preparação…», mostra o título «Catálogo e preços» e o CTA «Falar connosco»; nunca diz «planeamento». O cabeçalho global tem «Pedir orçamento».
- **Mitigação existente:** o formulário de orçamento **não** inclui a Farmácia nos serviços.
- **Correção:** texto explícito de projeto em planeamento e remoção do título «Catálogo e preços» nesta página.
- **Altera o design?** Só o texto.

### F-10 · «Como chegar» em áreas sem local físico — **Baixo (conteúdo)**
- **Evidência:** Farmácia, Serralharia, Rolote e Higienização têm «Como chegar → /contactos#como-chegar» (morada da Gráfica). Pode sugerir instalações próprias inexistentes (a Serralharia não deve inventar oficina).
- **Correção:** retirar o CTA destas áreas ou reformulá-lo.

### F-11 · `sitemap.xml`, `robots.txt` e metadados apontam para `http://localhost:3000` — **Médio (configuração)**
- **Evidência:** `lib/site.ts`: `NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"`; sitemap e robots devolvem `localhost:3000`.
- **Causa:** variável não definida no build.
- **Correção:** definir `NEXT_PUBLIC_SITE_URL` no deploy (e idealmente falhar o build de produção se faltar).
- **Fase:** deploy/Fase 3.

### F-12 · O Vinil não tem paleta própria — **Baixo (informativo)**
- **Evidência:** o Vinil usa os tokens da ASVATH (carvão, champagne) — `--asv-*`; não há tokens `vinil`. Não foi substituído pela paleta da Gráfica (conforme o requisito). **Confirmar se é o pretendido.**

### F-13 · Erro de concordância no aviso do formulário — **Baixo**
- «A sua mensagem não foi **enviado** nem guardado» → «enviada» (modalidade mensagem). Correção de texto.

### F-14 · Falha «meta-description» do Lighthouse em `/contactos` — **Baixo (a apurar)**
- A descrição está no HTML (curl). Provável efeito do *streaming* de metadados numa página dinâmica; **não verificado**.

### F-15 · Fragilidades do meu trabalho anterior (declaradas) — **Baixo (processo)**
- O E2E usava a chave de sessão errada (`asvath-intro` em vez de `asv-intro`): a introdução esteve sempre ativa nesses testes.
- O teste «sem JS» e a revelação «mask» não estavam bem cobertos (F-03, F-05).
- A Adenda III.11 indicava «4/70» para o original; o valor real é **3/70** (corrigido em `docs/PHASE2_REPORT.md`).

## 8. Correções realizadas
**Nenhuma ao código, estilos ou configuração.** Documentação: corrigida a contagem de hidratação em `docs/PHASE2_REPORT.md` (III.11); acrescentados este relatório e `docs/audit/`.

## 9. Problemas pendentes
F-01, F-02, F-03, F-04, F-05, F-06, F-07, F-08, F-09, F-10, F-11, F-12, F-13, F-14. Decisões do proprietário necessárias: F-01, F-02, F-04/F-05 (autorizar), F-08, F-09/F-10 (texto).
**Pendências futuras (Fase 3, não implementadas):** persistência e envio de formulários, email, base de dados, APIs de produção, autenticação, painel administrativo operacional, integrações externas.

## 10. Limitações dos testes
- **Hardware:** 1 núcleo de CPU e WebGL por software; o desempenho (TBT, FPS, LCP) **não é representativo** de dispositivos reais. Nenhum teste em telemóveis/tablets reais.
- **WebGPU nativo não verificado** (sem adaptador GPU).
- **Só Chromium** (nenhum Safari/Firefox). O comportamento do F-03 noutros motores não foi testado.
- **Fontes:** reais, mas injetadas localmente; o carregamento a partir do Google (e o CLS associado) não foi medido.
- **Revisão visual** só em 1440 e 390 (as outras resoluções: apenas métricas).
- **axe:** não avalia contraste sobre gradientes/partículas (1 *incomplete*).
- **Links externos** não seguidos (sem rede); correção dos números de telefone/morada **não** verificada com o proprietário.
- **`error.tsx`** só revisto no código; **`apps/admin`** não testado no browser.
- Medições de #418 dependem da metodologia (temporização); a causa continua desconhecida.

## 11. Estado de responsividade
12 páginas × 6 resoluções: **sem scroll horizontal, sem conteúdo cortado detetado automaticamente, sem imagens partidas**. Menu desktop e mobile funcionais. Defeito conhecido: F-07 (moldura da galeria ≥ 768 px). Revisão visual feita em 1440 e 390.

## 12. Estado das animações
Introdução, saltar, repetição e modo «lite» **funcionam**; movimento reduzido **correto**; transições e partículas estáveis (testes anteriores 54/54). **Defeito:** F-03 (títulos por máscara ficam escondidos) e F-05 (sem JS).

## 13. Estado da acessibilidade
axe **0 violações**; Lighthouse **100**; teclado e foco **OK**; skip-link **OK**. Pendente: revisão manual de contraste sobre partículas/gradientes; F-03 (conteúdo visual escondido).

## 14. Resultado do build
`pnpm install --frozen-lockfile` OK · `pnpm check` **exit 0** (verify 41, verify:site 86, testes 7 + 29, lint e typecheck limpos, 16 páginas) em Node 24.12.0. Ressalva: fontes injetadas localmente por falta de rede.

## 15. Parecer final
### Tabela de aprovação
| Critério | Estado |
|---|---|
| Identidade visual | APROVADO COM PENDÊNCIAS |
| Responsividade | APROVADO COM PENDÊNCIAS |
| Animações | REPROVADO |
| Navegação | APROVADO COM PENDÊNCIAS |
| Funcionalidades | APROVADO COM PENDÊNCIAS |
| Qualidade do código | APROVADO COM PENDÊNCIAS |
| Build de produção | APROVADO |
| Acessibilidade | APROVADO COM PENDÊNCIAS |
| Desempenho | REPROVADO |

**Fundamentação (resumo):** *Animações* reprovado porque os títulos por máscara ficam permanentemente escondidos (F-03), contrariando «nenhuma animação deve ocultar conteúdo». *Desempenho* reprovado exclusivamente pelo CLS 0,41 (F-04), medido por duas ferramentas; as restantes métricas de desempenho não são conclusivas neste ambiente. *Identidade, Navegação, Funcionalidades, Código, Acessibilidade e Responsividade* aprovados com pendências (F-01, F-02, F-07, F-08, F-09, F-05, F-06…).

### Resumo executivo ao proprietário
A Fase 2 está **tecnicamente sólida** (build e testes passam, 0 violações de acessibilidade, sem scroll horizontal em nenhuma das 72 combinações, formulário honesto, navegação e CTAs corretos), mas **não pode ser declarada concluída**. Há **três bloqueios**: (1) os **títulos de várias secções ficam invisíveis** (F-03); (2) o **`loading.tsx`** causa um CLS de 0,41 e esconde o conteúdo sem JavaScript (F-04/F-05); (3) as decisões em aberto sobre **Rolote→Restaurante** (F-01) e a **paleta da Gráfica** (F-02). Todo o trabalho da Fase 2 continua **sem commit** (F-08). Nenhum defeito é Crítico e nenhuma correção altera os designs aprovados, exceto a decisão F-02.

**Aguardo a sua decisão. Não avancei para a Fase 3.**
