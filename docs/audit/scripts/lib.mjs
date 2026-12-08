import puppeteer from "puppeteer-core";
import chromium from "@sparticuz/chromium";
export const BASE = process.env.BASE ?? "http://localhost:3100";
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const ROUTES = ["/", "/sobre", "/areas", "/grafica", "/vinil", "/higienizacao", "/rolote", "/serralharia", "/farmacia", "/contactos", "/portfolio", "/pagina-inexistente"];
export const VPS = { "1920x1080": [1920, 1080], "1440x900": [1440, 900], "1366x768": [1366, 768], "768x1024": [768, 1024], "390x844": [390, 844], "360x800": [360, 800] };
export async function launch() {
  return puppeteer.launch({ executablePath: await chromium.executablePath(), args: [...chromium.args, "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"], headless: "shell" });
}
/** Página com dispositivo simulado. real=true: valores reais do headless (1 núcleo, sem hover). */
export async function openPage(browser, { w = 1440, h = 900, reduced = false, js = true, real = false, skipIntro = true, touch = false } = {}) {
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: h, deviceScaleFactor: 1, isMobile: touch, hasTouch: touch });
  if (!js) await page.setJavaScriptEnabled(false);
  const log = { console: [], pageerrors: [], hydration: 0, failed: [], http: [] };
  page.on("pageerror", (e) => { if (/Minified React error #418/.test(e.message)) log.hydration++; else log.pageerrors.push(e.message.slice(0, 200)); });
  page.on("console", (m) => { if (m.type() === "error") log.console.push(m.text().slice(0, 200)); });
  page.on("requestfailed", (r) => log.failed.push(`${r.url().slice(0, 120)} (${r.failure()?.errorText})`));
  page.on("response", (r) => { if (r.status() >= 400) log.http.push(`${r.status()} ${r.url().slice(0, 120)}`); });
  if (reduced) await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  await page.evaluateOnNewDocument((real, skipIntro, touch) => {
    if (skipIntro) try { sessionStorage.setItem("asv-intro", "1"); } catch {}
    if (!real) {
      Object.defineProperty(navigator, "hardwareConcurrency", { get: () => (touch ? 6 : 8) });
      Object.defineProperty(navigator, "deviceMemory", { get: () => (touch ? 4 : 8) });
      if (!touch) { const mm = window.matchMedia.bind(window); window.matchMedia = (q) => { const r = mm(q); return /hover: hover\) and \(pointer: fine/.test(q) ? new Proxy(r, { get: (t, k) => (k === "matches" ? true : typeof t[k] === "function" ? t[k].bind(t) : t[k]) }) : r; }; }
    }
    // CLS e LCP
    window.__cls = 0; window.__lcp = 0;
    try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: "layout-shift", buffered: true }); } catch {}
    try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lcp = e.startTime; }).observe({ type: "largest-contentful-paint", buffered: true }); } catch {}
  }, real, skipIntro, touch);
  return { page, log };
}
export const slug = (r) => (r === "/" ? "home" : r.replace(/^\//, "").replace(/\W+/g, "-"));
