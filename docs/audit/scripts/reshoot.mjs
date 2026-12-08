import { launch, openPage, BASE, ROUTES, sleep, slug } from "./lib.mjs";
const browser = await launch(); const check = [];
for (const [vn, w, h, touch] of [["1440x900", 1440, 900, false], ["390x844", 390, 844, true]]) for (const route of ROUTES) {
  const { page } = await openPage(browser, { w, h, touch }); await page.goto(BASE + route, { waitUntil: "networkidle0" }); await sleep(3500);
  await page.addStyleTag({ content: "html{scroll-behavior:auto !important}" });
  await page.evaluate(async () => { const H = document.documentElement.scrollHeight; for (let y = 0; y < H; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 90)); } scrollTo(0, 0); await new Promise((r) => setTimeout(r, 900)); });
  const st = await page.evaluate(() => { const sk = document.querySelector(".skip-link"); const r = sk?.getBoundingClientRect(); const hd = document.querySelector("header")?.getBoundingClientRect(); return { scrollY: Math.round(scrollY), skipVisible: !!r && r.top >= 0 && r.bottom > 0, headerTop: Math.round(hd?.top ?? -1) }; });
  check.push(`${route}@${vn} ${JSON.stringify(st)}`);
  await page.screenshot({ path: `/tmp/audit/shots/${slug(route)}-${vn}.jpg`, type: "jpeg", quality: 62, fullPage: true }); await page.close(); }
console.log(check.filter((c) => !/"scrollY":0,"skipVisible":false,"headerTop":0/.test(c)).join("\n") || "todas: scrollY=0, skip-link oculto, header no topo"); await browser.close();
