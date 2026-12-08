import { launch, openPage, BASE, ROUTES, sleep } from "./lib.mjs";
import fs from "node:fs";
const browser = await launch(); const out = {}; const real = ROUTES.filter((r) => r !== "/pagina-inexistente");
const { page } = await openPage(browser, { w: 1440, h: 900 });
// 1) inventário de links por página
const links = {}; const hashes = [];
for (const r of real) { await page.goto(BASE + r, { waitUntil: "networkidle0" }); await sleep(600);
  const l = await page.evaluate(() => [...document.querySelectorAll("a[href]")].map((a) => ({ href: a.getAttribute("href"), text: (a.textContent || "").trim().replace(/\s+/g, " ").slice(0, 40), target: a.target || "", rel: a.rel || "", inNav: !!a.closest("header, nav, footer") })));
  links[r] = l;
  for (const a of l) if (a.href?.startsWith("#") && a.href.length > 1) { const ok = await page.evaluate((id) => !!document.getElementById(id), a.href.slice(1)); if (!ok) hashes.push(`${r} ${a.href}`); } }
out.totalLinks = Object.values(links).reduce((n, l) => n + l.length, 0);
const uniq = [...new Set(Object.values(links).flat().map((a) => a.href))];
out.uniqueHrefs = uniq.length;
const kind = (h) => (h.startsWith("tel:") ? "tel" : h.startsWith("mailto:") ? "mailto" : h.startsWith("#") ? "hash" : /^https?:/.test(h) ? "externo" : h.startsWith("/") ? "interno" : "outro");
out.byKind = uniq.reduce((a, h) => ((a[kind(h)] = (a[kind(h)] || 0) + 1), a), {});
out.tel = uniq.filter((h) => kind(h) === "tel"); out.mailto = uniq.filter((h) => kind(h) === "mailto"); out.externos = uniq.filter((h) => kind(h) === "externo"); out.hashBroken = hashes;
// 2) estado HTTP e destino final de cada link interno
await page.goto(BASE + "/", { waitUntil: "networkidle0" });
out.internos = await page.evaluate(async (hs) => { const r = []; for (const h of hs) { try { const x = await fetch(h, { redirect: "follow" }); r.push(`${x.status} ${h}${x.redirected ? " -> " + new URL(x.url).pathname : ""}`); } catch (e) { r.push("ERR " + h); } } return r; }, uniq.filter((h) => kind(h) === "interno").map((h) => h.split("#")[0] || "/"));
out.internosNaoOK = out.internos.filter((s) => !s.startsWith("200"));
// 3) CTAs «orçamento»
out.ctas = {}; for (const r of real) out.ctas[r] = [...new Set(links[r].filter((a) => /or[çc]amento/i.test(a.text)).map((a) => a.href))];
out.linksRolote = [...new Set(Object.entries(links).flatMap(([r, l]) => l.filter((a) => /rolote/i.test(a.href + a.text)).map((a) => `${a.href}|${a.text}`)))];
// 4) redirecionamentos / ficheiros
for (const p of ["/rolote", "/restaurante", "/robots.txt", "/sitemap.xml", "/pagina-inexistente"]) { const r = await page.evaluate(async (p) => { const x = await fetch(p, { redirect: "manual" }); const t = await x.text(); return { status: x.status, type: x.type, len: t.length, sample: p.endsWith(".xml") || p.endsWith(".txt") ? t.slice(0, 600) : "" }; }, p); out["GET " + p] = r; }
// 5) 404
await page.goto(BASE + "/pagina-inexistente", { waitUntil: "networkidle0" });
out.page404 = await page.evaluate(() => ({ h1: document.querySelector("h1")?.textContent?.trim(), links: [...document.querySelectorAll("main a")].map((a) => a.getAttribute("href") + "|" + a.textContent.trim()), hasHeaderFooter: !!document.querySelector("header") && !!document.querySelector("footer") }));
fs.writeFileSync("/tmp/audit/json/func-links.json", JSON.stringify({ out, links }, null, 1));
console.log(JSON.stringify(out, null, 1).slice(0, 6500));
await browser.close();
