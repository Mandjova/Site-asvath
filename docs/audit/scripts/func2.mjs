import { launch, openPage, BASE, sleep } from "./lib.mjs";
const browser = await launch(); const R = {};
// ---------- Menu desktop
{ const { page } = await openPage(browser, { w: 1440, h: 900 }); await page.goto(BASE + "/", { waitUntil: "networkidle0" }); await sleep(800);
  const btn = await page.$("button[aria-expanded][aria-controls], header button[aria-haspopup], header nav button"); R.desktopMenuBtn = btn ? await btn.evaluate((e) => `${e.textContent.trim()} expanded=${e.getAttribute("aria-expanded")} controls=${e.getAttribute("aria-controls")}`) : "não encontrado";
  if (btn) { await btn.click(); await sleep(500); R.desktopOpen = await page.evaluate(() => ({ expanded: document.querySelector("header button[aria-expanded]")?.getAttribute("aria-expanded"), items: [...document.querySelectorAll("header [class*='mega'] a, header [role='menu'] a, header .mega a")].map((a) => a.getAttribute("href")) }));
    await page.keyboard.press("Escape"); await sleep(400); R.desktopEsc = await page.evaluate(() => document.querySelector("header button[aria-expanded]")?.getAttribute("aria-expanded")); }
  await page.close(); }
// ---------- Menu mobile
{ const { page } = await openPage(browser, { w: 390, h: 844, touch: true }); await page.goto(BASE + "/", { waitUntil: "networkidle0" }); await sleep(800);
  const mb = (await page.evaluateHandle(() => [...document.querySelectorAll("header button")].find((b) => { const r = b.getBoundingClientRect(); return r.width > 0 && r.height > 0; }) ?? null)).asElement(); R.mobileBtn = mb ? await mb.evaluate((e) => `${e.textContent.trim()} expanded=${e.getAttribute("aria-expanded")} label=${e.getAttribute("aria-label")}`) : "não encontrado";
  if (mb) { await mb.click(); await sleep(700); R.mobileOpen = await page.evaluate(() => { const links = [...document.querySelectorAll("header a, [class*='mobile'] a, [class*='drawer'] a")].filter((a) => { const r = a.getBoundingClientRect(); return r.width > 0 && r.height > 0; }); return { expanded: [...document.querySelectorAll("header button")].map((b) => b.getAttribute("aria-expanded")).join(","), visibleLinks: links.map((a) => a.textContent.trim().slice(0, 20)), overflowX: document.documentElement.scrollWidth - innerWidth, bodyLocked: getComputedStyle(document.body).overflow }; });
    await page.screenshot({ path: "/tmp/audit/shots/menu-mobile-open-390.jpg", type: "jpeg", quality: 60 });
    await page.keyboard.press("Escape"); await sleep(500); R.mobileEsc = await page.evaluate(() => [...document.querySelectorAll("header button")].map((b) => b.getAttribute("aria-expanded")).join(",")); }
  await page.close(); }
// ---------- Formulário
{ const { page } = await openPage(browser, { w: 1440, h: 900 }); const posts = []; page.on("request", (r) => { if (r.method() !== "GET") posts.push(`${r.method()} ${r.url().slice(0, 90)}`); });
  await page.goto(BASE + "/contactos", { waitUntil: "networkidle0" }); await sleep(800);
  R.forms = await page.evaluate(() => [...document.forms].map((f) => ({ id: f.id, action: f.getAttribute("action"), noValidate: f.noValidate, fields: [...f.elements].filter((e) => e.name || e.id).map((e) => { const lab = e.labels?.[0]?.textContent?.trim().slice(0, 30) || e.getAttribute("aria-label") || ""; return `${e.tagName.toLowerCase()}[${e.type}] name=${e.name} req=${e.required} label="${lab}" ac=${e.autocomplete || ""} hidden=${e.closest(".hp, [hidden], [aria-hidden='true']") ? "sim" : "não"}`; }) })));
  R.radios = await page.evaluate(() => [...document.querySelectorAll("input[type=radio]")].map((r) => `${r.name}=${r.value}${r.checked ? "*" : ""}`));
  // submeter vazio
  const sub = await page.$("form button[type=submit], form [type=submit]"); R.submitBtn = sub ? await sub.evaluate((e) => e.textContent.trim()) : "n/d";
  if (sub) { await sub.click(); await sleep(700); R.emptySubmit = await page.evaluate(() => ({ invalid: [...document.querySelectorAll("[aria-invalid='true']")].map((e) => e.name), alerts: [...document.querySelectorAll("[role=alert], [role=status], .field-error, [id$='-error']")].map((e) => e.textContent.trim().slice(0, 70)).filter(Boolean), focus: document.activeElement?.name || document.activeElement?.tagName })); }
  // preencher válido (mensagem geral)
  const fill = async (sel, v) => { const e = await page.$(sel); if (e) { await e.click({ clickCount: 3 }); await e.type(v); } };
  await fill("input[name=name]", "Teste Auditoria"); await fill("input[name=email]", "auditoria@example.com"); await fill("input[name=phone]", "+244900000000"); await fill("textarea[name=message]", "Mensagem de teste da auditoria da Fase 2.");
  for (const c of await page.$$("input[type=checkbox]")) { if (!(await c.evaluate((e) => e.checked))) await c.click(); }
  if (sub) { await sub.click(); await sleep(1500); R.validSubmit = await page.evaluate(() => ({ statusText: [...document.querySelectorAll("[role=status], [role=alert], .form-status, [class*='status']")].map((e) => e.textContent.trim().replace(/\s+/g, " ").slice(0, 160)).filter(Boolean), falseSuccess: /enviad[ao]|sucesso|obrigad[ao]|recebemos|registad/i.test(document.querySelector("form")?.parentElement?.textContent || "") })); }
  R.networkNonGet = posts; await page.screenshot({ path: "/tmp/audit/shots/contactos-after-submit-1440.jpg", type: "jpeg", quality: 60, fullPage: true });
  // modalidade orçamento
  await page.goto(BASE + "/contactos?modalidade=orcamento&servico=grafica#formulario", { waitUntil: "networkidle0" }); await sleep(800);
  R.quoteMode = await page.evaluate(() => ({ radios: [...document.querySelectorAll("input[type=radio]")].map((r) => `${r.value}${r.checked ? "*" : ""}`), selects: [...document.querySelectorAll("select")].map((s) => `${s.name}=${s.value}`), extra: [...document.forms[0]?.elements ?? []].map((e) => e.name).filter(Boolean) }));
  await page.close(); }
console.log(JSON.stringify(R, null, 1).slice(0, 7000)); await browser.close();
