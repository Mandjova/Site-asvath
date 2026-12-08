import { launch, openPage, BASE, ROUTES, sleep } from "./lib.mjs";
import fs from "node:fs"; import { createRequire } from "node:module";
const axeSrc = fs.readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
const browser = await launch(); const res = {}; const agg = {};
for (const [w, h, touch] of [[1440, 900, false], [390, 844, true]]) for (const route of ROUTES) {
  const { page } = await openPage(browser, { w, h, touch }); await page.goto(BASE + route, { waitUntil: "networkidle0" }); await sleep(3000);
  await page.evaluate((s) => { (0, eval)(s); }, axeSrc);
  const r = await page.evaluate(async () => { const x = await axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] } }); return { v: x.violations.map((v) => ({ id: v.id, impact: v.impact, n: v.nodes.length, help: v.help, sample: v.nodes.slice(0, 2).map((n) => (n.target || []).join(" ").slice(0, 70) + " :: " + (n.any?.[0]?.message || n.failureSummary || "").slice(0, 110)) })), passes: x.passes.length, incomplete: x.incomplete.map((i) => i.id) }; });
  res[`${route}@${w}`] = r;
  for (const v of r.v) { const k = `${v.id} [${v.impact}]`; agg[k] = agg[k] || { help: v.help, pages: new Set(), nodes: 0, sample: v.sample[0] }; agg[k].pages.add(`${route}@${w}`); agg[k].nodes += v.n; }
  await page.close(); }
fs.writeFileSync("/tmp/audit/json/axe.json", JSON.stringify(res, null, 1));
console.log("páginas×viewports analisadas:", Object.keys(res).length, "| regras passadas (média):", Math.round(Object.values(res).reduce((a, r) => a + r.passes, 0) / Object.keys(res).length));
for (const [k, v] of Object.entries(agg).sort((a, b) => b[1].nodes - a[1].nodes)) console.log(`${k}: ${v.nodes} nós em ${v.pages.size} páginas — ${v.help}\n    ex: ${v.sample}`);
if (!Object.keys(agg).length) console.log("sem violações");
console.log("incomplete (revisão manual) únicos:", [...new Set(Object.values(res).flatMap((r) => r.incomplete))].join(", "));
await browser.close();
