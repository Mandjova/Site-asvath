import { launch, openPage, BASE, sleep } from "./lib.mjs";
const browser = await launch(); const { page } = await openPage(browser, { w: 1440, h: 900 });
await page.goto(BASE + "/farmacia", { waitUntil: "networkidle0" }); await sleep(2500);
// A) IntersectionObserver puro: o que reporta para um alvo com clip-path total vs sem clip-path?
const io = await page.evaluate(async () => {
  const mk = (clip) => { const d = document.createElement("div"); d.style.cssText = `position:fixed;left:40px;top:300px;width:300px;height:60px;background:red;${clip ? "clip-path:inset(0 0 100% 0);" : ""}`; document.body.appendChild(d); return d; };
  const test = (el, th) => new Promise((res) => { const o = new IntersectionObserver((es) => { res({ isIntersecting: es[0].isIntersecting, ratio: +es[0].intersectionRatio.toFixed(3) }); o.disconnect(); }, { threshold: th }); o.observe(el); setTimeout(() => res("sem callback"), 800); });
  const a = mk(false), b = mk(true), c = mk(true);
  const r = { semClip_th0: await test(a, 0), clipTotal_th0: await test(b, 0), clipTotal_th012: await test(c, 0.12) };
  [a, b, c].forEach((e) => e.remove()); return r;
});
console.log("IO puro:", JSON.stringify(io));
// B) evidência visual: título «Galeria» no centro do ecrã
await page.evaluate(() => { const e = [...document.querySelectorAll(".mask-wrap")].pop(); e.scrollIntoView({ block: "center" }); });
await sleep(2200);
await page.screenshot({ path: "/tmp/audit/shots/EVID-mask-heading-hidden-1440.jpg", type: "jpeg", quality: 70 });
console.log("estado:", JSON.stringify(await page.evaluate(() => { const e = [...document.querySelectorAll(".mask-wrap")].pop(); const r = e.getBoundingClientRect(); return { txt: e.textContent.trim(), reveal: e.dataset.reveal, clip: getComputedStyle(e).clipPath, topPx: Math.round(r.top), h: Math.round(r.height) }; })));
await browser.close();
