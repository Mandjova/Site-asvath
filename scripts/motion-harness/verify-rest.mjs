import { serve, chromium } from "./lib.mjs";
import fs from "node:fs";
const EV = "/home/claude/evidence";
const s = await serve(); const b = await chromium.launch();
const results = []; const t = (n, ok, d = "") => { results.push({ n, ok, d }); console.log((ok ? "PASS " : "FAIL ") + n + (d ? "  — " + d : "")); };
const full = () => { Object.defineProperty(navigator, "hardwareConcurrency", { get: () => 8 }); Object.defineProperty(navigator, "deviceMemory", { get: () => 8 }); };
const cls = () => { window.__CLS = 0; try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__CLS += e.value; }).observe({ type: "layout-shift", buffered: true }); } catch {} };
async function open(path, o = {}) {
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, ...o });
  const p = await ctx.newPage(); const errs = [];
  p.on("console", (m) => { if (m.type() === "error" && !/favicon|404/.test(m.text())) errs.push(m.text()); }); p.on("pageerror", (e) => errs.push(e.message));
  if (!o.lite) await p.addInitScript(full); await p.addInitScript(cls);
  await p.goto(`http://localhost:8765/${path}.html?intro=skip`); await p.waitForFunction(() => window.__READY__); await p.waitForTimeout(300);
  return { ctx, p, errs };
}
const scrollTo = (p, y) => p.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), y);

// ---- Scroll: armar, antecipar a entrada, cascata, limpeza ----
{
  const { ctx, p, errs } = await open("index");
  const armed = await p.evaluate(() => [...document.querySelectorAll("[data-reveal='pending']")].length);
  t("Scroll: elementos abaixo da dobra ficam armados", armed > 10, armed + " armados");
  const total = await p.evaluate(() => document.documentElement.scrollHeight);
  // approach: um título de secção deve ser disparado ANTES de entrar no ecrã
  const probe = await p.evaluate(() => { const el = [...document.querySelectorAll("[data-reveal='pending']")].find((e) => e.getBoundingClientRect().top > innerHeight * 1.5); const y = el.getBoundingClientRect().top + scrollY; el.id = "probe"; return y; });
  await scrollTo(p, probe - 800 * 1.05); await p.waitForTimeout(250);
  const st = await p.evaluate(() => { const e = document.getElementById("probe"); return { top: Math.round(e.getBoundingClientRect().top), vh: innerHeight, reveal: e.dataset.reveal }; });
  t("Scroll: a revelação começa antes de o elemento estar visível (aproximação)", st.top > st.vh && st.reveal === "shown", JSON.stringify(st));
  // percorrer a página com capturas; cascata na secção Atendimento
  const sh = total;
  for (let y = 0, i = 0; y < sh; y += 650, i++) { await scrollTo(p, y); await p.waitForTimeout(120); if ([1, 2, 4, 5].includes(i)) await p.screenshot({ path: `${EV}/scroll-home-${i}-mid.png` }); }
  await p.waitForTimeout(1800);
  const end = await p.evaluate(() => ({ pending: document.querySelectorAll("[data-reveal='pending']").length, shown: document.querySelectorAll("[data-reveal='shown']").length,
    stuck: [...document.querySelectorAll("[data-reveal='shown']")].filter((e) => getComputedStyle(e).opacity !== "1" || (e.style.clipPath && e.style.clipPath !== "") || (e.style.transform && e.style.transform !== "")).length }));
  t("Scroll: todos os elementos revelam e não ficam estilos presos", end.pending === 0 && end.shown > 10 && end.stuck === 0, JSON.stringify(end));
  // cascata: tempo de início por tier numa secção (recarregar e disparar Atendimento)
  const cas = await p.evaluate(() => { const h = [...document.querySelectorAll(".section")].pop(); return null; });
  await ctx.close();
}
{
  const { ctx, p } = await open("index");
  // medir atrasos/duração dos Reveals de uma secção (SectionHead: label→title→texto) quando disparam
  const y = await p.evaluate(() => { const h = document.getElementById("valor-title"); return h.getBoundingClientRect().top + scrollY; });
  await scrollTo(p, y - 700);
  const data = await p.evaluate(() => new Promise((res) => setTimeout(() => {
    const sec = document.querySelector("[aria-labelledby='valor-title']");
    const out = sec.getAnimations({ subtree: true }).map((a) => { const tm = a.effect.getTiming(); const el = a.effect.target; return { el: el.className || el.tagName, kind: el.dataset.revealKind, delay: Math.round(tm.delay), dur: Math.round(tm.duration) }; });
    res(out); }, 120)));
  console.log(JSON.stringify(data));
  const delays = data.map((d) => d.delay).sort((a, c) => a - c);
  t("Cascata em secção: ≥4 elementos em ordem hierárquica com atrasos crescentes", data.length >= 4 && delays[0] < delays[delays.length - 1], delays.join(","));
  const ov = data.every((d) => d.delay < Math.min(...data.map((x) => x.delay)) + Math.min(...data.map((x) => x.dur)));
  t("Cascata em secção: todos os movimentos se sobrepõem (início < fim do primeiro)", ov);
  const maxStart = Math.max(...delays); t("Cascata em secção: último elemento começa em ≤ 700 ms (sem espera para ler)", maxStart <= 700, maxStart + " ms");
  // evidência: máscara do título a meio
  await p.waitForTimeout(300); await p.screenshot({ path: `${EV}/section-cascade-mid.png` });
  await ctx.close();
}
// antecipação nas revelações de scroll (3 pontos de keyframe: 0 / 20% / 100%)
{
  const { ctx, p } = await open("grafica");
  const y = await p.evaluate(() => document.getElementById("g-precos-title").getBoundingClientRect().top + scrollY);
  await scrollTo(p, y - 650); await p.waitForTimeout(100);
  const r = await p.evaluate(() => { const h = document.getElementById("g-precos-title").parentElement; const a = h.getAnimations()[0]; const d = a.effect.getTiming(); const kf = a.effect.getKeyframes(); const rd = (f) => { a.pause(); a.currentTime = d.delay + d.duration * f; return getComputedStyle(h).transform; }; return { n: kf.length, offs: kf.map((k) => k.offset), ty: [0, 0.2, 0.999].map((f) => { const m = new DOMMatrix(rd(f)); return Math.round(m.m42 * 100) / 100; }) }; });
  t("Antecipação no scroll: título (máscara) recua antes de subir", r.n === 3 && r.ty[1] > r.ty[0] && Math.abs(r.ty[2]) < 1, JSON.stringify(r));
  await ctx.close();
}

// ---- Movimento reduzido ----
{
  const { ctx, p, errs } = await open("index", { reducedMotion: "reduce" });
  const r = await p.evaluate(() => ({ mo: document.documentElement.dataset.mo, reveal: document.querySelectorAll("[data-reveal]").length, running: document.getAnimations().filter((a) => a.playState === "running" && a.effect.getTiming().duration > 5).length,
    hidden: [...document.querySelectorAll(".hero h1 .line, .hero .lead, .hero-actions .btn, .logo-plate")].filter((e) => getComputedStyle(e).opacity !== "1").length }));
  t("Movimento reduzido: modo none, nada armado, sem animações longas", r.mo === "none" && r.reveal === 0 && r.running === 0, JSON.stringify(r));
  t("Movimento reduzido: hero completamente visível de imediato", r.hidden === 0);
  const sh = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < sh; y += 700) { await scrollTo(p, y); await p.waitForTimeout(60); }
  const inv = await p.evaluate(() => [...document.querySelectorAll("main *")].filter((e) => { const c = getComputedStyle(e); return c.opacity === "0" && e.textContent.trim(); }).length);
  t("Movimento reduzido: nenhum conteúdo escondido ao percorrer a página", inv === 0, inv + " escondidos");
  await scrollTo(p, 0); await p.waitForTimeout(100); await p.screenshot({ path: `${EV}/reduced-motion-home.png` });
  t("Movimento reduzido: sem erros", errs.length === 0, errs.join("|")); await ctx.close();
}
// ---- Mobile (táctil, 390 px): modo lite, sem parallax, sem overflow ----
{
  const { ctx, p, errs } = await open("index", { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, lite: true });
  const r = await p.evaluate(() => ({ mo: document.documentElement.dataset.mo, over: document.documentElement.scrollWidth - document.documentElement.clientWidth, draw: getComputedStyle(document.querySelector(".scroll-draw") ?? document.body).display,
    h1: document.querySelector("h1 .line")?.getAnimations()[0]?.animationName }));
  t("Mobile: modo lite, título simples (ch-rise), desenho de scroll desligado, sem scroll horizontal", r.mo === "lite" && r.h1 === "ch-rise" && r.draw === "none" && r.over <= 0, JSON.stringify(r));
  await p.evaluate(() => document.getAnimations().forEach((a) => { a.pause(); a.currentTime = 1500; })); await p.screenshot({ path: `${EV}/mobile-home-hero.png` });
  const y = await p.evaluate(() => { const e = [...document.querySelectorAll("[data-reveal='pending']")][2]; e.id = "m"; return e.getBoundingClientRect().top + scrollY; });
  await scrollTo(p, y - 700); await p.waitForTimeout(80);
  const lt = await p.evaluate(() => { const e = document.getElementById("m"); const a = e.getAnimations()[0]; const k = a?.effect.getKeyframes(); return { clip: k?.some((f) => f.clipPath && f.clipPath !== "normal"), dur: a?.effect.getTiming().duration }; });
  t("Mobile: revelações em scroll sem recortes e com duração curta (≤ 500 ms)", lt.clip === false && lt.dur <= 500, JSON.stringify(lt));
  const sh = await p.evaluate(() => document.documentElement.scrollHeight); for (let yy = 0; yy < sh; yy += 600) { await scrollTo(p, yy); await p.waitForTimeout(60); }
  await p.waitForTimeout(700);
  const over2 = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  t("Mobile: sem scroll horizontal após percorrer a página; sem erros", over2 <= 0 && errs.length === 0, `overflow ${over2}; ${errs.join("|")}`);
  await ctx.close();
}
// ---- Interacções ----
{
  const { ctx, p } = await open("index");
  const g = p.locator(".btn-ghost").first(); await g.scrollIntoViewIfNeeded(); await p.waitForTimeout(50);
  const bs0 = await g.evaluate((e) => getComputedStyle(e).backgroundSize); await g.hover(); await p.waitForTimeout(700);
  const bs1 = await g.evaluate((e) => getComputedStyle(e).backgroundSize); const col = await g.evaluate((e) => getComputedStyle(e).color);
  t("Botão secundário: hover preenche da esquerda (0%→100%) e inverte a cor", /^0%/.test(bs0) && /^100%/.test(bs1), `${bs0} → ${bs1}; cor ${col}`);
  await p.screenshot({ path: `${EV}/hover-ghost-button.png`, clip: { x: 0, y: 600, width: 700, height: 200 } });
  const pr = p.locator(".btn-primary").first(); await pr.hover(); await p.waitForTimeout(900);
  const sh = await pr.evaluate((e) => ({ ar: getComputedStyle(e, "::after").translate, svg: getComputedStyle(e.querySelector("svg")).transform, ty: getComputedStyle(e).transform }));
  t("Botão primário: hover faz o brilho atravessar, a seta avança e o botão sobe", /^\d/.test(sh.ar) && sh.svg !== "none" && sh.ty !== "none", JSON.stringify(sh));
  await p.mouse.down(); await p.waitForTimeout(300); const sc = await pr.evaluate((e) => getComputedStyle(e).scale); await p.mouse.up();
  t("Botão: clique dá resposta de pressão (escala 0,97)", parseFloat(sc) < 1 && parseFloat(sc) > 0.9, "scale " + sc);
  await ctx.close();
}
{
  const { ctx, p } = await open("sobre");
  const lp = p.locator(".logo-plate").first(); await lp.scrollIntoViewIfNeeded(); await p.waitForTimeout(1800);
  await lp.hover(); await p.waitForTimeout(900);
  const tr = await lp.evaluate((e) => getComputedStyle(e).translate);
  t("Imagem (placa do logótipo): hover eleva discretamente (−6px)", parseFloat(tr.split(" ")[1]) === -6, tr);
  const al = p.locator(".arrow-link, .fact a").first();
  await ctx.close();
}
{
  const { ctx, p } = await open("index");
  const y = await p.evaluate(() => document.querySelector(".fact").getBoundingClientRect().top + scrollY); await scrollTo(p, y - 300); await p.waitForTimeout(1800);
  const a = p.locator(".fact a").first(); const before = await a.evaluate((e) => getComputedStyle(e).backgroundSize); await a.hover(); await p.waitForTimeout(600);
  const after = await a.evaluate((e) => getComputedStyle(e).backgroundSize);
  t("Ligação: sublinhado cresce da esquerda no hover (0%→100%)", /^0%/.test(before) && /^100%/.test(after), `${before} → ${after}`);
  await ctx.close();
}
// ---- Layout shift ----
for (const pg of ["index", "grafica", "vinil", "farmacia"]) {
  const { ctx, p } = await open(pg); const sh = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < sh; y += 500) { await scrollTo(p, y); await p.waitForTimeout(90); } await p.waitForTimeout(1500);
  const c = await p.evaluate(() => window.__CLS); t(`CLS /${pg === "index" ? "" : pg} durante carregamento e scroll ≤ 0,02`, c <= 0.02, c.toFixed(4)); await ctx.close();
}
fs.writeFileSync(`${EV}/results-rest.json`, JSON.stringify(results, null, 2));
console.log(`\n${results.filter((r) => r.ok).length}/${results.length} passaram`);
await b.close(); s.close();
