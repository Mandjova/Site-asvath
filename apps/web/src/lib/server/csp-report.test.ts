import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { summarizeCspReport } from "./csp-report.ts";

test("formato legado (csp-report) e Reporting API; remove query strings e dados", () => {
  const legacy = { "csp-report": { "violated-directive": "img-src 'self'", "blocked-uri": "https://cdn.exemplo.test/x.png?token=SEGREDO", "document-uri": "https://site.test/contactos?email=a@b.c" } };
  assert.deepEqual(summarizeCspReport(legacy), [{ directive: "img-src", blocked: "https://cdn.exemplo.test", path: "/contactos" }]);
  const modern = [{ type: "csp-violation", body: { effectiveDirective: "script-src-elem", blockedURL: "inline", documentURL: "https://site.test/" } }];
  assert.deepEqual(summarizeCspReport(modern), [{ directive: "script-src-elem", blocked: "inline", path: "/" }]);
  assert.ok(!JSON.stringify(summarizeCspReport(legacy)).includes("SEGREDO"));
});

test("entradas estranhas não rebentam e são limitadas", () => {
  assert.deepEqual(summarizeCspReport(null), []);
  assert.deepEqual(summarizeCspReport("x"), []);
  assert.equal(summarizeCspReport(Array.from({ length: 50 }, () => ({}))).length, 10);
});

for (const app of ["web", "admin"]) {
  test(`${app}: CSP só em Report-Only (nunca enforcing nesta fase) e com report-uri`, async () => {
    const cfg = await readFile(new URL(`../../../../${app}/next.config.ts`, import.meta.url), "utf8");
    assert.ok(cfg.includes("Content-Security-Policy-Report-Only"));
    assert.ok(!/key:\s*"Content-Security-Policy"/.test(cfg));
    assert.ok(cfg.includes("frame-ancestors 'none'") && cfg.includes("object-src 'none'") && cfg.includes("report-uri /api/csp-report"));
    assert.ok(cfg.includes("Permissions-Policy"));
  });
}
