import { serve, chromium } from "./lib.mjs";
import fs from "node:fs";
const EV = "/home/claude/evidence"; fs.mkdirSync(EV, { recursive: true });
const s = await serve(); const b = await chromium.launch();
const results = []; const t = (n, ok, d = "") => { results.push({ n, ok, d }); console.log((ok ? "PASS " : "FAIL ") + n + (d ? "  — " + d : "")); };
const full = () => { Object.defineProperty(navigator, "hardwareConcurrency", { get: () => 8 }); Object.defineProperty(navigator, "deviceMemory", { get: () => 8 }); };

async function open(path, opts = {}) {
  const ctx = await b.newContext({ viewport: opts.viewport ?? { width: 1280, height: 800 }, ...(opts.ctx ?? {}) });
  const p = await ctx.newPage(); const errs = [];
  p.on("console", (m) => { if (m.type() === "error" && !/favicon|404/.test(m.text())) errs.push(m.text()); }); p.on("pageerror", (e) => errs.push("pageerror: " + e.message));
  await p.addInitScript(full);
  await p.goto(`http://localhost:8765/${path}.html?intro=skip`);
  await p.waitForFunction(() => window.__READY__);
  return { ctx, p, errs };
}
// congela todas as animações numa instante (deterministico) e devolve o relógio
const freezeAt = (p, ms) => p.evaluate((ms) => { document.getAnimations().forEach((a) => { a.pause(); a.currentTime = ms; }); return document.getAnimations().length; }, ms);
const info = (p, sel) => p.evaluate((sel) => { const el = document.querySelector(sel); if (!el) return null; const a = el.getAnimations({ subtree: false }).find((x) => x.animationName && x.pseudoElement == null) ?? el.getAnimations()[0]; if (!a) return { none: true }; const tm = a.effect.getTiming(); return { name: a.animationName, delay: tm.delay, dur: tm.duration, end: tm.delay + tm.duration }; }, sel);

// ---- 1. Hero principal: sequência, hierarquia, sobreposição ----
{
  const { ctx, p, errs } = await open("index");
  await p.evaluate(() => document.getAnimations().forEach((a) => a.pause()));
  const seq = {};
  const sel = { eyebrow: ".hero .eyebrow", line1: ".hero h1 .line:nth-child(1)", line2: ".hero h1 .line:nth-child(2)", wordmark: ".hero-wordmark", grid: ".a-grid", arcOuter: ".a-arc-outer", arcInner: ".a-arc-inner", door: ".a-door", base: ".a-base", plate: ".logo-plate", lead: ".hero .lead", btn1: ".hero-actions .btn:nth-child(1)", btn2: ".hero-actions .btn:nth-child(2)" };
  for (const [k, v] of Object.entries(sel)) seq[k] = await info(p, v);
  console.log(JSON.stringify(seq));
  const missing = Object.entries(seq).filter(([, v]) => !v || v.none).map(([k]) => k);
  t("Hero: todos os elementos coreografados têm animação", missing.length === 0, missing.join(",") || "13/13");
  const order = ["eyebrow", "line1", "line2", "lead", "btn1", "btn2"].map((k) => seq[k].delay);
  t("Hero: ordem hierárquica (identificador → título → texto → botões)", order.every((v, i) => i === 0 || v > order[i - 1]), order.join(" < "));
  t("Hero: desenho (arcos/porta) começa depois do título e antes do texto", seq.arcOuter.delay > seq.line1.delay && seq.door.delay < seq.lead.delay + 100, `arco ${seq.arcOuter.delay}, porta ${seq.door.delay}, texto ${seq.lead.delay}`);
  const chain = ["eyebrow", "line1", "line2", "lead", "btn1"]; let overlap = true; const det = [];
  for (let i = 1; i < chain.length; i++) { const ok = seq[chain[i]].delay < seq[chain[i - 1]].end; overlap = overlap && ok; det.push(`${chain[i]}@${seq[chain[i]].delay}<${chain[i - 1]} fim ${seq[chain[i - 1]].end}`); }
  t("Hero: keyframes sobrepostos (cada elemento começa antes de o anterior acabar)", overlap, det.join("; "));
  const total = Math.max(...Object.values(seq).map((v) => v.end));
  t("Hero: sequência completa ≤ 2,2 s (sem esperas)", total <= 2200, total + " ms");
  t("Hero: elementos distintos usam animações distintas (não é o mesmo fade)", new Set(Object.values(seq).map((v) => v.name)).size >= 8, [...new Set(Object.values(seq).map((v) => v.name))].join(","));
  // Antecipação: o valor recua no sentido contrário aos 20 % antes de avançar (lido em 0 %, 20 % e 100 % do tempo)
  const prep = (selr, props) => p.evaluate(({ selr, props }) => { const el = document.querySelector(selr); const a = el.getAnimations().find((x) => x.animationName); const d = a.effect.getTiming(); const out = {}; for (const prop of props) out[prop] = []; for (const f of [0, 0.2, 0.999]) { a.pause(); a.currentTime = d.delay + d.duration * f; for (const prop of props) out[prop].push(getComputedStyle(el)[prop]); } return out; }, { selr, props });
  const num = (v, i) => { const parts = (v === "none" ? "0px 0px" : v).split(" "); return parseFloat(parts[i] ?? "0"); };
  const title = (await prep(".hero h1 .line:nth-child(1)", ["translate"])).translate;
  t("Antecipação: título desce (0,5em→0,58em) antes de subir", num(title[1], 1) > num(title[0], 1) && Math.abs(num(title[2], 1)) < 1, title.join(" → "));
  const cta = (await prep(".hero-actions .btn:nth-child(1)", ["translate", "scale"]));
  t("Antecipação: botão afunda (14px→19px) e encolhe (0,96→0,945) antes de subir", num(cta.translate[1], 1) > num(cta.translate[0], 1) && Math.abs(num(cta.translate[2], 1)) < 0.5 && parseFloat(cta.scale[1]) < parseFloat(cta.scale[0]), `${cta.translate.join(" → ")} | escala ${cta.scale.join(" → ")}`);
  const plate = await prep(".logo-plate", ["translate", "scale"]);
  t("Antecipação: placa do logótipo recua (−40px→−51px) antes de ocupar a posição", num(plate.translate[1], 0) < num(plate.translate[0], 0) && Math.abs(num(plate.translate[2], 0)) < 0.5, plate.translate.join(" → "));
  t("Antecipação: placa aumenta ligeiramente a escala (1,04→1,075) antes de assentar em 1", parseFloat(plate.scale[1]) > parseFloat(plate.scale[0]) && Math.abs(parseFloat(plate.scale[2]) - 1) < 0.01, plate.scale.join(" → "));
  // Frames para evidência
  for (const ms of [250, 700, 1100, 1600, 2400]) { await freezeAt(p, ms); await p.waitForTimeout(80); await p.screenshot({ path: `${EV}/hero-home-${String(ms).padStart(4, "0")}ms.png` }); }
  t("Hero: sem erros na consola", errs.length === 0, errs.join(" | "));
  await ctx.close();
}

// ---- 2. Linguagem de movimento distinta por área (hero) ----
{
  const pages = { index: "/", areas: "/areas", grafica: "/grafica", vinil: "/vinil", higienizacao: "/higienizacao", restaurante: "/restaurante", serralharia: "/serralharia", farmacia: "/farmacia" };
  const names = {};
  for (const [file, label] of Object.entries(pages)) {
    const { ctx, p, errs } = await open(file);
    await p.evaluate(() => document.getAnimations().forEach((a) => a.pause()));
    const n = await p.evaluate(() => { const h = document.querySelector("h1[data-rise]") ?? document.querySelector("h1 .line[data-rise]"); const a = h?.getAnimations().find((x) => x.animationName); return a?.animationName ?? null; });
    names[label] = n;
    if (!["index", "areas"].includes(file)) for (const ms of [500, 1000, 2200]) { await freezeAt(p, ms); await p.waitForTimeout(60); await p.screenshot({ path: `${EV}/hero-${file}-${ms}ms.png` }); }
    t(`Hero ${label}: sem erros de consola`, errs.length === 0, errs.join(" | "));
    await ctx.close();
  }
  console.log(JSON.stringify(names));
  const area = ["/grafica", "/vinil", "/higienizacao", "/restaurante", "/serralharia", "/farmacia"].map((k) => names[k]);
  t("Áreas: cada uma tem a sua animação de título (6 distintas)", new Set(area).size === 6 && area.every(Boolean), area.join(", "));
  t("Áreas: Gráfica=varredura, Vinil=descolagem, Higienização=água, Restaurante=rotação, Serralharia=corte, Farmácia=íris",
    names["/grafica"] === "ch-wipe" && names["/vinil"] === "ch-peel" && names["/higienizacao"] === "ch-flow" && names["/restaurante"] === "ch-plate-rot" && names["/serralharia"] === "ch-cut" && names["/farmacia"] === "ch-iris");
}
fs.writeFileSync("/home/claude/evidence/results-hero.json", JSON.stringify(results, null, 2));
console.log(`\n${results.filter((r) => r.ok).length}/${results.length} passaram`);
await b.close(); s.close();
