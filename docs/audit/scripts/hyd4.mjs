import { launch, sleep } from "./lib.mjs";
const base = process.argv[2], route = process.argv[3], N = +process.argv[4]; const browser = await launch(); let bad = 0; const times = [];
for (let i = 0; i < N; i++) {
  const page = await browser.newPage(); await page.setViewport({ width: 1440, height: 900 });
  let t0 = 0; const ev = [];
  page.on("pageerror", (e) => { if (/#418/.test(e.message)) ev.push(Date.now() - t0); });
  page.on("framenavigated", () => {}); 
  await page.evaluateOnNewDocument(() => { try { sessionStorage.setItem("asvath-intro", "1"); } catch {} });
  t0 = Date.now(); let loadAt = 0, idleAt = 0; page.once("load", () => (loadAt = Date.now() - t0));
  await page.goto(base + route, { waitUntil: "networkidle0" }); idleAt = Date.now() - t0; await sleep(1500);
  if (ev.length) { bad++; times.push({ err: ev[0], load: loadAt, idle: idleAt }); }
  await page.close();
}
console.log(`${route}: ${bad}/${N}`, JSON.stringify(times)); await browser.close();
