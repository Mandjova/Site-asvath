import { launch, openPage, BASE, ROUTES, VPS, sleep, slug } from "./lib.mjs";
import fs from "node:fs";
const vpNames = process.argv[2].split(","); const out = {}; const browser = await launch();
const FULL = new Set(["1440x900", "390x844"]);
for (const vn of vpNames) { const [w, h] = VPS[vn]; const touch = w < 800;
  for (const route of ROUTES) {
    const { page, log } = await openPage(browser, { w, h, touch });
    let status = 0;
    try {
      const resp = await page.goto(BASE + route, { waitUntil: "networkidle0", timeout: 45000 }); status = resp?.status() ?? 0;
      await sleep(2500);
      // percorrer a página para ativar reveals e carregamentos preguiçosos
      await page.evaluate(async () => { const H = document.documentElement.scrollHeight; for (let y = 0; y < H; y += Math.max(300, innerHeight * 0.6)) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 140)); } scrollTo(0, H); await new Promise((r) => setTimeout(r, 600)); scrollTo(0, 0); await new Promise((r) => setTimeout(r, 700)); });
      const m = await page.evaluate(() => {
        const vw = innerWidth, de = document.documentElement;
        const off = [...document.querySelectorAll("body *")].filter((e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.right > vw + 2 && cs.position !== "fixed" && !e.closest("[aria-hidden='true'], svg, .marquee, .scroll-marquee, .pf, .intro, .pt-overlay"); }).slice(0, 5).map((e) => `${e.tagName.toLowerCase()}.${(e.className?.baseVal ?? e.className ?? "").toString().slice(0, 40)} right=${Math.round(e.getBoundingClientRect().right)}`);
        const imgs = [...document.images]; const hs = [...document.querySelectorAll("h1,h2,h3,h4")].map((e) => +e.tagName[1]);
        let skip = 0; for (let i = 1; i < hs.length; i++) if (hs[i] - hs[i - 1] > 1) skip++;
        const clipped = [...document.querySelectorAll("h1,h2,h3,p,a,button,li,span,label")].filter((e) => { const cs = getComputedStyle(e); return (cs.overflow === "hidden" || cs.overflowX === "hidden") && e.scrollWidth > e.clientWidth + 3 && e.clientWidth > 0 && !e.closest(".marquee, .scroll-marquee, [aria-hidden='true'], .intro, .pf") && cs.textOverflow !== "ellipsis"; }).slice(0, 4).map((e) => `${e.tagName.toLowerCase()}:${(e.textContent || "").trim().slice(0, 30)}`);
        const stuck = [...document.querySelectorAll("[data-reveal='pending']")].filter((e) => { const r = e.getBoundingClientRect(); return r.top < innerHeight * 3; }).length;
        const small = [...document.querySelectorAll("a[href], button, input, select, textarea")].filter((e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && (r.height < 24 || r.width < 24) && !e.closest(".hp, .sr-only, .intro"); }).length;
        return { title: document.title, h1: document.querySelectorAll("h1").length, hSkips: skip, overflowX: de.scrollWidth - vw, bodyScrollW: document.body.scrollWidth - vw, offenders: off, imgs: imgs.length, brokenImgs: imgs.filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.currentSrc.slice(-60)), noAlt: imgs.filter((i) => !i.hasAttribute("alt")).length, clipped, stuckReveal: stuck, smallTargets: small, cls: +(window.__cls || 0).toFixed(4), lcp: Math.round(window.__lcp || 0), scrollH: de.scrollHeight, lang: de.lang, dataIntro: de.dataset.intro ?? null, pf: document.querySelector(".pf")?.dataset.pf ?? null, pfBackend: document.querySelector(".pf")?.dataset.pfBackend ?? null };
      });
      const file = `/tmp/audit/shots/${slug(route)}-${vn}.jpg`;
      await page.screenshot({ path: file, type: "jpeg", quality: FULL.has(vn) ? 62 : 55, fullPage: FULL.has(vn) });
      out[`${route}@${vn}`] = { status, ...m, hydration418: log.hydration, consoleErrors: log.console, pageErrors: log.pageerrors, failed: log.failed, http: log.http };
    } catch (e) { out[`${route}@${vn}`] = { status, error: String(e).slice(0, 200) }; }
    await page.close();
  }
  console.log("viewport", vn, "ok");
}
fs.writeFileSync(`/tmp/audit/json/matrix-${vpNames.join("_")}.json`, JSON.stringify(out, null, 1)); await browser.close();
