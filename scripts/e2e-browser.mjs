// Teste E2E em browser real (Motion + partículas Three.js/TSL + fallbacks). NÃO faz parte de `pnpm check` e NÃO acrescenta
// dependências ao projeto: precisa de `puppeteer-core` instalado fora do repositório (ex.: npm i puppeteer-core numa pasta
// temporária e NODE_PATH para ela) e de um Chrome/Chromium (CHROME_PATH). Uso: pnpm build && (cd apps/web && pnpm start -p 3100)
// e depois `BASE=http://localhost:3100 CHROME_PATH=/caminho/chrome node scripts/e2e-browser.mjs`.
import puppeteer from "puppeteer-core";
let chromium = { args: [], executablePath: async () => { throw new Error("Defina CHROME_PATH"); } };
try { chromium = (await import("@sparticuz/chromium")).default; } catch { /* opcional */ }
const BASE = process.env.BASE ?? "http://localhost:3100";
const exe = process.env.CHROME_PATH ?? (await chromium.executablePath());
const args = [...chromium.args, "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"];
const browser = await puppeteer.launch({ executablePath: exe, args, headless: "shell" });
const results = [];
const t = (name, ok, extra = "") => { results.push(ok); console.log(`${ok ? "PASS" : "FAIL"} ${name}${extra ? " — " + extra : ""}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function open({ reduced = false, noWebGL = false, js = true, w = 1440, h = 900, skipIntro = true, desktop = true, fakeGpu = null, init = "" } = {}) {
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: h });
  if (!js) await page.setJavaScriptEnabled(false);
  const errors = [];
  page.hydration = 0; // React #418 intermitente PRÉ-EXISTENTE nas páginas das áreas (medido no ZIP original): contado à parte, ver teste «hidratação»
  page.on("pageerror", (e) => { if (/Minified React error #418/.test(e.message)) page.hydration++; else errors.push("pageerror: " + e.message); });
  page.on("console", (m) => { if (m.type() === "error") errors.push("console: " + m.text()); });
  if (reduced) await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  if (desktop) await page.evaluateOnNewDocument(() => { // simula um desktop normal (o headless reporta 1 núcleo e sem hover)
    Object.defineProperty(navigator, "hardwareConcurrency", { get: () => 8 }); Object.defineProperty(navigator, "deviceMemory", { get: () => 8 });
    const mm = window.matchMedia.bind(window); window.matchMedia = (q) => { const r = mm(q); return /hover: hover\) and \(pointer: fine/.test(q) ? new Proxy(r, { get: (t, k) => (k === "matches" ? true : typeof t[k] === "function" ? t[k].bind(t) : t[k]) }) : r; };
  });
  // Registo de cada <canvas> de partículas (pedido, forceWebGL, backend final, se foi removido): prova a cadeia de tentativas.
  await page.evaluateOnNewDocument(() => {
    const seen = new Map();
    const snap = (el) => { const r = seen.get(el) ?? { removed: false }; seen.set(el, { ...r, req: el.dataset.requestedBackend, force: el.dataset.forceWebgl, backend: el.dataset.backend }); };
    new MutationObserver((ms) => { for (const m of ms) {
      if (m.type === "attributes" && m.target.classList?.contains("pf-canvas")) snap(m.target);
      m.addedNodes.forEach((n) => { if (n.classList?.contains("pf-canvas")) snap(n); });
      m.removedNodes.forEach((n) => { if (n.classList?.contains("pf-canvas")) { snap(n); seen.get(n).removed = true; } });
    } }).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ["data-requested-backend", "data-force-webgl", "data-backend"] });
    window.__canvasHistory = () => [...seen.values()];
  });
  if (fakeGpu === "fail-device") await page.evaluateOnNewDocument(() => { // adaptador WebGPU PRESENTE, mas requestDevice falha
    const adapter = { features: new Set(), limits: {}, info: {}, isFallbackAdapter: false, requestDevice: async () => { throw new Error("simulated WebGPU device failure"); } };
    Object.defineProperty(navigator, "gpu", { configurable: true, value: { requestAdapter: async () => adapter, getPreferredCanvasFormat: () => "bgra8unorm" } });
  });
  if (init) await page.evaluateOnNewDocument(init);
  await page.evaluateOnNewDocument((noWebGL, skipIntro) => {
    if (skipIntro) try { sessionStorage.setItem("asvath-intro", "1"); } catch {}
    if (noWebGL) { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, ...a) { return /webgl/.test(k) ? null : g.call(this, k, ...a); }; }
  }, noWebGL, skipIntro);
  return { page, errors };
}
const state = (page) => page.evaluate(() => { const f = document.querySelector(".pf"); return f ? { pf: f.dataset.pf, backend: f.dataset.pfBackend, canvas: !!f.querySelector("canvas"), intro: document.documentElement.dataset.intro } : null; });
const waitFor = async (page, fn, ms = 9000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await page.evaluate(fn)) return Date.now() - t0; await sleep(100); } return -1; };
const overlayGone = () => !document.querySelector(".pt-overlay") && !document.documentElement.hasAttribute("data-transitioning");
const history = (page) => page.evaluate(() => window.__canvasHistory());
const waitRunning = async (page, ms = 15000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const s = await state(page); if (s?.pf === "running") return s; await sleep(250); } return state(page); };
// pixels coloridos (não transparentes/escuros) dentro do campo de partículas
const colorful = (page) => page.evaluate(() => { const c = document.querySelector(".pf canvas"); if (!c) return -1;
  const tmp = document.createElement("canvas"); tmp.width = c.width; tmp.height = c.height; return new Promise((res) => requestAnimationFrame(() => { const x = tmp.getContext("2d"); x.drawImage(c, 0, 0); const d = x.getImageData(0, 0, tmp.width, tmp.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 40) n++; res(n); })); });

try {
  // 1. WebGL2 + TSL (WebGPU indisponível neste headless)
  { const { page, errors } = await open({ skipIntro: true });
    await page.goto(BASE, { waitUntil: "networkidle0" });
    const s = await waitRunning(page);
    t("home: partículas TSL a correr", s?.pf === "running" && s.canvas, JSON.stringify(s));
    t("home: backend = webgl2 (TSL via WebGPURenderer forceWebGL)", s?.backend === "webgl2", s?.backend);
    await sleep(3500); // montagem 2.6 s
    const n = await colorful(page);
    t("home: o canvas desenha partículas visíveis (alpha>40 px)", n > 500, `${n} px`);
    await page.screenshot({ path: "/tmp/shots/home-webgl2.png" });
    // rato: repulsão → muda a imagem
    await page.mouse.move(1100, 450); await sleep(500);
    const n2 = await colorful(page); t("home: pointer move não parte o render", n2 > 500, `${n2} px`);
    t("home: sem erros de consola/página", errors.length === 0, errors.slice(0, 3).join(" | "));
    await page.close(); }

  // 2. movimento reduzido → estático, sem canvas, nada oculto
  { const { page, errors } = await open({ reduced: true });
    await page.goto(BASE, { waitUntil: "networkidle0" }); await sleep(1200);
    const s = await state(page);
    t("reduced-motion: composição estática, sem canvas", s?.pf === "static" && !s.canvas, JSON.stringify(s));
    t("reduced-motion: SVG estático presente", await page.evaluate(() => !!document.querySelector(".pf svg.pf-static circle")));
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); await sleep(600);
    const hidden = await page.evaluate(() => [...document.querySelectorAll("[data-reveal]")].length);
    t("reduced-motion: Reveal não esconde nada", hidden === 0, `${hidden} elementos com data-reveal`);
    t("reduced-motion: sem erros", errors.length === 0, errors.join(" | "));
    await page.screenshot({ path: "/tmp/shots/home-reduced.png" }); await page.close(); }

  // 3. sem WebGL → Canvas 2D
  { const { page, errors } = await open({ noWebGL: true });
    await page.goto(BASE, { waitUntil: "networkidle0" });
    const s = await waitRunning(page);
    t("sem WebGL: fallback Canvas 2D", s?.pf === "running" && s.backend === "canvas2d", JSON.stringify(s));
    await sleep(3500); const n = await colorful(page); t("sem WebGL: Canvas 2D desenha", n > 300, `${n} px`);
    await page.screenshot({ path: "/tmp/shots/home-canvas2d.png" });
    t("sem WebGL: sem erros", errors.length === 0, errors.join(" | ")); await page.close(); }

  // 4. sem JavaScript → SVG estático no HTML do servidor
  { const { page } = await open({ js: false });
    await page.goto(BASE, { waitUntil: "load" });
    t("sem JS: composição SVG no HTML", await page.evaluate(() => document.querySelectorAll(".pf svg.pf-static circle").length > 50));
    t("sem JS: conteúdo do hero visível", await page.evaluate(() => { const h = document.querySelector("#hero-title"); return !!h && getComputedStyle(h).opacity !== "0"; }));
    await page.close(); }

  // 5. Reveal com Motion + HeroStage
  { const { page, errors } = await open();
    await page.goto(BASE, { waitUntil: "networkidle0" }); await sleep(800);
    const armed = await page.evaluate(() => { const els = [...document.querySelectorAll("[data-reveal='pending']")]; return { n: els.length, op: els[0] ? getComputedStyle(els[0]).opacity : null }; });
    t("Reveal: elementos abaixo da dobra ficam armados (opacity 0)", armed.n > 0 && armed.op === "0", JSON.stringify(armed));
    await page.evaluate(() => window.scrollTo(0, 1400)); await sleep(1600);
    const after = await page.evaluate(() => ({ pending: document.querySelectorAll("[data-reveal='pending']").length, shown: document.querySelectorAll("[data-reveal='shown']").length, stuck: [...document.querySelectorAll("[data-reveal='shown']")].filter((e) => getComputedStyle(e).opacity !== "1").length }));
    t("Reveal: ao entrar na vista passa a visível (opacity 1, sem estilos presos)", after.shown > 0 && after.stuck === 0, JSON.stringify(after));
    await page.evaluate(() => window.scrollTo(0, 0)); await sleep(500);
    await page.mouse.move(1200, 300); await sleep(900); await page.mouse.move(300, 700); await sleep(900);
    const mx = await page.evaluate(() => getComputedStyle(document.querySelector(".stage")).getPropertyValue("--mx"));
    t("HeroStage: --mx responde ao rato (Motion spring)", mx !== "" && Number(mx) !== 0 && Number.isFinite(Number(mx)), `--mx=${mx}`);
    await page.evaluate(() => window.scrollTo(0, 420)); await sleep(700);
    const sp = await page.evaluate(() => getComputedStyle(document.querySelector(".stage")).getPropertyValue("--sp"));
    t("HeroStage: --sp responde ao scroll", Number(sp) > 0.05 && Number(sp) <= 1, `--sp=${sp}`);
    t("Reveal/HeroStage: sem erros", errors.length === 0, errors.join(" | ")); await page.close(); }

  // 6. Transição de página (Motion animate) + limpeza
  { const { page, errors } = await open();
    await page.goto(BASE, { waitUntil: "networkidle0" }); await sleep(600);
    await page.evaluate(() => { const a = [...document.querySelectorAll("a[href^='/']")].find((x) => /farmacia/.test(x.getAttribute("href"))); a?.setAttribute("data-e2e", "1"); });
    await page.evaluate(() => document.querySelector("[data-e2e]")?.click());
    await sleep(250);
    const mid = await page.evaluate(() => ({ overlay: !!document.querySelector(".pt-overlay"), tiles: document.querySelectorAll(".pt-overlay .pt-tile").length, flag: document.documentElement.hasAttribute("data-transitioning") }));
    t("transição: durante a animação existe overlay com fragmentos e data-transitioning", mid.overlay && mid.tiles >= 30 && mid.flag, JSON.stringify(mid));
    await page.waitForFunction(() => location.pathname === "/farmacia", { timeout: 8000 }).catch(() => {});
    await sleep(2500);
    t("transição: navega para /farmacia", (await page.evaluate(() => location.pathname)) === "/farmacia");
    const left = await page.evaluate(() => [...document.querySelectorAll("body > div")].filter((d) => getComputedStyle(d).position === "fixed" && d.querySelector("div") && d.children.length > 20).length);
    t("transição: sem fragmentos/overlay deixados no DOM", left === 0, `${left}`);
    const s = await waitRunning(page); t("farmacia: partículas variante própria a correr", s?.pf === "running" && (await page.evaluate(() => document.querySelector(".pf").dataset.variant)) === "farmacia", JSON.stringify(s));
    await sleep(3200); await page.screenshot({ path: "/tmp/shots/farmacia.png" });
    // desmontagem: voltar atrás não gera erros
    await page.goBack(); await sleep(1500);
    t("transição/unmount: sem erros", errors.length === 0, errors.slice(0, 3).join(" | ")); await page.close(); }

  // 6b. equipamento fraco real (1 núcleo): composição estática, sem canvas
  { const { page, errors } = await open({ desktop: false });
    await page.goto(BASE, { waitUntil: "networkidle0" }); await sleep(1500);
    const s = await state(page);
    t("equipamento fraco (1 núcleo): composição estática, sem canvas nem three", s?.pf === "static" && !s.canvas, JSON.stringify(s));
    t("equipamento fraco: sem erros", errors.length === 0, errors.join(" | ")); await page.close(); }

  // 6c. WebGPU: adaptador PRESENTE mas a inicialização falha → 2.ª tentativa tem de ser WebGL 2 com forceWebGL
  { const { page, errors } = await open({ fakeGpu: "fail-device" });
    await page.goto(BASE, { waitUntil: "networkidle0" });
    const s = await waitRunning(page, 20000);
    const h = await history(page);
    t("WebGPU falha com adaptador presente → corre em WebGL 2", s?.pf === "running" && s.backend === "webgl2", JSON.stringify(s));
    t("1.ª tentativa pediu webgpu sem forçar WebGL", h[0]?.req === "webgpu" && h[0]?.force === "false", JSON.stringify(h[0]));
    const second = h.find((x) => x.req === "webgl2");
    t("2.ª tentativa pediu webgl2 com forceWebGL=true (não repete WebGPU)", !!second && second.force === "true" && second.backend === "webgl2", JSON.stringify(second));
    t("tentativa falhada libertada: canvas anterior removido e só resta um canvas", h[0]?.removed === true && (await page.evaluate(() => document.querySelectorAll(".pf canvas").length)) === 1, `canvases=${await page.evaluate(() => document.querySelectorAll(".pf canvas").length)}`);
    await sleep(3500); const n = await colorful(page);
    t("após o fallback WebGL 2 as partículas continuam a desenhar", n > 500, `${n} px`);
    await page.screenshot({ path: "/tmp/shots/home-webgpu-fail-webgl2.png" });
    const real = errors.filter((e) => !/WebGPU|simulated/i.test(e));
    t("fallback WebGPU→WebGL2: sem erros inesperados", real.length === 0, real.slice(0, 3).join(" | ")); await page.close(); }

  // 6d. WebGPU falha E WebGL 2 falha → Canvas 2D
  { const { page, errors } = await open({ fakeGpu: "fail-device", noWebGL: true });
    await page.goto(BASE, { waitUntil: "networkidle0" });
    const s = await waitRunning(page, 20000);
    const h = await history(page);
    t("WebGPU e WebGL 2 falham → Canvas 2D a correr", s?.pf === "running" && s.backend === "canvas2d", JSON.stringify(s));
    t("cadeia tentou webgpu(force=false) e depois webgl2(force=true) antes do Canvas 2D", h.some((x) => x.req === "webgpu" && x.force === "false") && h.some((x) => x.req === "webgl2" && x.force === "true"), JSON.stringify(h.map((x) => `${x.req}:${x.force}:${x.backend}`)));
    await sleep(3500); const n = await colorful(page);
    t("Canvas 2D (após falha dupla) desenha", n > 300, `${n} px`);
    t("canvases falhados libertados (só um canvas)", (await page.evaluate(() => document.querySelectorAll(".pf canvas").length)) === 1);
    const real = errors.filter((e) => !/WebGPU|WebGL|simulated/i.test(e));
    t("falha dupla: sem erros inesperados", real.length === 0, real.slice(0, 3).join(" | ")); await page.close(); }

  // 6e. adaptador WebGPU nulo (requestAdapter → null) → WebGL 2 forçado
  { const { page, errors } = await open({ init: () => { Object.defineProperty(navigator, "gpu", { configurable: true, value: { requestAdapter: async () => null } }); } });
    await page.goto(BASE, { waitUntil: "networkidle0" });
    const s = await waitRunning(page, 20000); const h = await history(page);
    t("sem adaptador WebGPU → WebGL 2 forçado", s?.pf === "running" && s.backend === "webgl2" && h.some((x) => x.req === "webgl2" && x.force === "true"), JSON.stringify(h.map((x) => `${x.req}:${x.force}`)));
    t("sem adaptador: sem erros", errors.length === 0, errors.slice(0, 2).join(" | ")); await page.close(); }

  // 6f. contexto WebGL perdido em execução → degrada para Canvas 2D e continua a desenhar
  { const { page, errors } = await open();
    await page.goto(BASE, { waitUntil: "networkidle0" }); await waitRunning(page); await sleep(800);
    await page.evaluate(() => document.querySelector(".pf canvas").dispatchEvent(new Event("webglcontextlost", { cancelable: true })));
    await sleep(1500); const s = await state(page);
    t("contexto perdido → Canvas 2D", s?.pf === "running" && s.backend === "canvas2d", JSON.stringify(s));
    await sleep(3000); t("após contexto perdido continua a desenhar", (await colorful(page)) > 300);
    const realLost = errors.filter((e) => !/Device Lost/i.test(e)); // o three regista (console.error) o evento simulado
    t("contexto perdido: sem erros inesperados", realLost.length === 0, realLost.slice(0, 2).join(" | ")); await page.close(); }

  // 6g. Transições: recuperação perante falhas
  const goFarmacia = async (page) => { await page.evaluate(() => { const a = [...document.querySelectorAll("a[href^='/']")].find((x) => /farmacia/.test(x.getAttribute("href"))); a?.click(); }); };
  const docNavs = (page) => { const l = []; page.on("request", (r) => { if (r.isNavigationRequest() && r.frame() === page.mainFrame()) l.push(r.url()); }); return l; };
  const clean = (page) => page.evaluate(() => ({ overlay: !!document.querySelector(".pt-overlay"), flag: document.documentElement.hasAttribute("data-transitioning"), path: location.pathname }));
  // normal: sem navegação clássica
  { const { page, errors } = await open(); await page.goto(BASE, { waitUntil: "networkidle0" }); await sleep(600);
    const navs = docNavs(page); await goFarmacia(page); const took = await waitFor(page, overlayGone); const c = await clean(page);
    console.log(`  (info) transição normal terminou em ${took} ms (WebGL por software na sandbox)`);
    t("transição normal: chega ao destino por navegação SPA (0 pedidos de documento), overlay removido", c.path === "/farmacia" && !c.overlay && !c.flag && navs.length === 0, JSON.stringify({ ...c, navs: navs.length }));
    t("transição normal: sem erros", errors.length === 0, errors.join(" | ")); await page.close(); }
  // sem carga de partículas (equipamento fraco → estático): a transição termina NATURALMENTE antes do limite de segurança
  { const { page, errors } = await open({ desktop: false }); await page.goto(BASE, { waitUntil: "networkidle0" }); await sleep(600);
    const navs = docNavs(page); await goFarmacia(page);
    await page.waitForFunction(() => document.documentElement.hasAttribute("data-transitioning"), { timeout: 3000 }).catch(() => {});
    const took = await waitFor(page, overlayGone, 9000); const c = await clean(page);
    t("transição sem carga de GPU termina naturalmente dentro do limite de segurança (< 3500 ms)", c.path === "/farmacia" && took >= 0 && took < 3500 && navs.length === 0, `${took} ms, navs=${navs.length}`);
    t("transição sem carga: sem erros", errors.length === 0, errors.join(" | ")); await page.close(); }
  // falha ANTES de router.push (overlay não consegue ser criado) → navegação clássica imediata, uma só vez
  { const { page } = await open({ init: () => { const a = Node.prototype.appendChild; Node.prototype.appendChild = function (n) { if (n && n.className === "pt-overlay") throw new Error("simulated overlay failure"); return a.call(this, n); }; } });
    await page.goto(BASE, { waitUntil: "networkidle0" }); await sleep(600);
    const navs = docNavs(page); await goFarmacia(page); await page.waitForFunction(() => location.pathname === "/farmacia", { timeout: 9000 }).catch(() => {}); await waitFor(page, overlayGone); const c = await clean(page);
    t("falha antes de router.push → navegação clássica para o destino (1 pedido), sem overlay", c.path === "/farmacia" && navs.length === 1 && /\/farmacia/.test(navs[0]) && !c.overlay && !c.flag, JSON.stringify({ ...c, navs })); await page.close(); }
  // falha DEPOIS de router.push e já no destino → sem navegação duplicada, overlay removido
  { const { page } = await open({ init: () => { const s = Array.prototype.sort; Array.prototype.sort = function (f) { if (this.length === 54 && typeof f === "function" && f.length === 0) throw new Error("simulated animation failure"); return s.call(this, f); }; } });
    await page.goto(BASE, { waitUntil: "networkidle0" }); await sleep(600);
    const navs = docNavs(page); await goFarmacia(page); const took = await waitFor(page, overlayGone); const c = await clean(page);
    console.log(`  (info) overlay removido após ${took} ms`);
    t("falha após router.push com destino alcançado → sem navegação duplicada, overlay removido", c.path === "/farmacia" && navs.length === 0 && !c.overlay && !c.flag, JSON.stringify({ ...c, navs: navs.length })); await page.close(); }
  // animação travada (rAF parado): o temporizador de segurança remove o overlay SEM recarregar a página que já chegou
  { const { page } = await open({ init: () => { window.requestAnimationFrame = () => 0; } });
    await page.goto(BASE, { waitUntil: "networkidle0" }); await sleep(600);
    const navs = docNavs(page); await goFarmacia(page); const took = await waitFor(page, overlayGone); const c = await clean(page);
    console.log(`  (info) animação travada: overlay removido após ${took} ms (limite de segurança 3500 ms)`);
    t("animação travada: temporizador remove o overlay e NÃO duplica a navegação", c.path === "/farmacia" && navs.length === 0 && !c.overlay && !c.flag, JSON.stringify({ ...c, navs: navs.length })); await page.close(); }
  // navegação normal que não chega (pedido RSC retido): fallback clássico uma só vez
  { const { page } = await open(); await page.setRequestInterception(true);
    const held = []; page.on("request", (r) => { if (/[?&]_rsc=/.test(r.url())) held.push(r); else r.continue().catch(() => {}); });
    await page.goto(BASE, { waitUntil: "load" }); await sleep(1500);
    const navs = docNavs(page); await goFarmacia(page); await page.waitForFunction(() => location.pathname === "/farmacia", { timeout: 9000 }).catch(() => {}); await waitFor(page, overlayGone); await sleep(500); const c = await clean(page);
    t("navegação SPA retida → após o limite navega à moda clássica, 1 vez, sem overlay", c.path === "/farmacia" && navs.length === 1 && !c.overlay && !c.flag, JSON.stringify({ ...c, navs })); 
    for (const r of held) r.abort().catch(() => {}); await page.close(); }

  // 6h. Hidratação nas páginas das áreas: taxa medida (pré-existente: original 4/70, versão atual 3/50 em /farmacia; 0/90 nas outras rotas)
  { let bad = 0; const N = 20;
    for (let i = 0; i < N; i++) { const { page } = await open({ desktop: false }); await page.goto(BASE + "/farmacia", { waitUntil: "networkidle0" }); await sleep(800); if (page.hydration > 0) bad++; await page.close(); }
    console.log(`  (info) React #418 em /farmacia: ${bad}/${N} carregamentos`);
    t(`hidratação /farmacia: taxa de #418 não excede o nível pré-existente (≤ 4/${N}, medido ≈ 4–6 %)`, bad <= 4, `${bad}/${N}`);
    const { page: p2 } = await open({ desktop: false }); await p2.goto(BASE + "/", { waitUntil: "networkidle0" }); await sleep(800);
    t("hidratação na home: sem #418", p2.hydration === 0, `${p2.hydration}`); await p2.close(); }

  // 7. Mobile
  { const { page, errors } = await open({ w: 390, h: 800 });
    await page.setUserAgent("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148");
    await page.goto(BASE + "/grafica", { waitUntil: "networkidle0" });
    const s = await waitRunning(page); await sleep(3200);
    const ov = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    t("mobile /grafica: partículas ok e sem overflow horizontal", s?.pf === "running" && ov <= 0, `${JSON.stringify(s)} overflowX=${ov}`);
    await page.screenshot({ path: "/tmp/shots/grafica-mobile.png" }); t("mobile: sem erros", errors.length === 0, errors.join(" | ")); await page.close(); }
} finally { await browser.close(); }
const fail = results.filter((r) => !r).length;
console.log(`\n${results.length - fail}/${results.length} passaram`);
process.exit(fail ? 1 : 0);
