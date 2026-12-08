import puppeteer from "puppeteer-core"; import chromium from "@sparticuz/chromium";
const b = await puppeteer.launch({ executablePath: await chromium.executablePath(), args: chromium.args, headless: "shell" });
const port = process.argv[4] ?? "3102"; const route = process.argv[2] ?? "/"; const runs = +(process.argv[3] ?? 10); let bad = 0; const seen = new Set();
for (let i = 0; i < runs; i++) {
  const p = await b.newPage(); await p.setViewport({ width: 1440, height: 900 });
  const errs = []; p.on("pageerror", (e) => errs.push(e.message)); p.on("console", (m) => { if (/hydrat|did not match|didn't match/i.test(m.text())) errs.push(m.text()); });
  await p.evaluateOnNewDocument(() => { try { sessionStorage.setItem("asvath-intro", "1"); } catch {} });
  await p.goto(`http://localhost:${port}${route}`, { waitUntil: "networkidle0" }); await new Promise((r) => setTimeout(r, 1200));
  if (errs.length) { bad++; const k = errs.join("\n").slice(0, 1800); if (!seen.has(k.slice(0, 200))) { seen.add(k.slice(0, 200)); console.log(`--- run ${i}\n${k}`); } } await p.close();
}
console.log(`${route}: ${bad}/${runs} com aviso de hidratação`); await b.close();
