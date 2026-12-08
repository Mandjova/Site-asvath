import { launch, openPage, BASE, sleep } from "./lib.mjs";
const browser = await launch(); const pats = /planeament|planead|em planeamento|projeto|projecto|em prepara|oficina|Kz|AOA|\bpre[çc]o|testemunh|certifica|garantia|24 ?h|licen[çc]a|alvar[áa]|receita|medicament|encomenda|reserv|menu\b|ementa|fotograf/i;
const RES = {};
for (const route of ["/farmacia", "/serralharia", "/rolote", "/higienizacao", "/grafica", "/vinil", "/portfolio", "/sobre", "/areas"]) { const { page } = await openPage(browser, { w: 1440, h: 900, reduced: true }); await page.goto(BASE + route, { waitUntil: "networkidle0" }); await sleep(600);
  const r = await page.evaluate((src) => { const re = new RegExp(src, "i"); const main = document.querySelector("main"); const out = []; const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT); let n; while ((n = walker.nextNode())) { const t = n.textContent.replace(/\s+/g, " ").trim(); if (t.length > 2 && re.test(t)) out.push(t.slice(0, 150)); } 
    const ctas = [...main.querySelectorAll("a, button")].map((a) => (a.textContent || "").trim().replace(/\s+/g, " ").slice(0, 30) + " -> " + (a.getAttribute("href") || a.type)).filter((s, i, a) => a.indexOf(s) === i).slice(0, 10);
    const sel = [...document.querySelectorAll("select option")].map((o) => o.textContent.trim()); return { hits: [...new Set(out)].slice(0, 12), ctas, imgs: main.querySelectorAll("img").length, prices: [...main.querySelectorAll("table")].map((t) => t.rows.length + " linhas") }; }, pats.source);
  RES[route] = r; await page.close(); }
const { page } = await openPage(browser, { w: 1440, h: 900 }); await page.goto(BASE + "/contactos?modalidade=orcamento", { waitUntil: "networkidle0" }); await sleep(500);
RES.opcoesServico = await page.evaluate(() => [...document.querySelectorAll("select option")].map((o) => o.textContent.trim()));
console.log(JSON.stringify(RES, null, 1).slice(0, 8500)); await browser.close();
