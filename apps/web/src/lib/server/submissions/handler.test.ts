import { test } from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { DEFAULT_LIMITS, DEFAULT_MAX_BODY_BYTES, handleSubmission, originAllowed } from "./handler.ts";
import type { HandlerConfig, HandlerDeps, HandlerRequest, RateLimiter, StoredSubmission, SubmissionStore } from "./handler.ts";

const ID = "00000000-0000-4000-8000-000000000000";
const goodBody = (o: Record<string, unknown> = {}) =>
  JSON.stringify({ clientSubmissionId: ID, category: "CONTACT_MESSAGE", name: "Ana", email: "ana@exemplo.com", message: "Olá", website: "", ...o });

function request(body: string, headers: Record<string, string> = {}, over: Partial<HandlerRequest> = {}): HandlerRequest {
  const h: Record<string, string> = {
    host: "asvath.test", origin: "https://asvath.test", "sec-fetch-site": "same-origin", "content-type": "application/json", ...headers,
  };
  return { method: "POST", header: (n) => h[n.toLowerCase()] ?? null, readText: async () => body, clientIp: "203.0.113.9", ...over };
}

const config = (o: Partial<HandlerConfig> = {}): HandlerConfig => ({
  allowedOrigins: [], antispamSecret: "segredo-de-teste", maxBodyBytes: DEFAULT_MAX_BODY_BYTES, limits: DEFAULT_LIMITS,
  hmac: (s, v) => createHmac("sha256", s).update(v).digest(), ...o,
});

function deps(o: { store?: SubmissionStore; limiter?: RateLimiter; config?: HandlerConfig } = {}) {
  const logs: Array<{ event: string; fields?: Record<string, unknown> }> = [];
  const saved: unknown[] = [];
  const store: SubmissionStore = o.store ?? {
    async save(p) {
      saved.push(p);
      const r: StoredSubmission = { id: "11111111-1111-4111-8111-111111111111", category: p.category, receivedAt: new Date("2026-12-08T10:00:00Z"), created: true };
      return r;
    },
  };
  const limiter: RateLimiter = o.limiter ?? { consume: async () => 0 };
  const d: HandlerDeps = { store, limiter, config: o.config ?? config(), log: (event, fields) => logs.push({ event, fields }) };
  return { d, logs, saved };
}

test("201 só depois da gravação confirmada, com o corpo do contrato", async () => {
  const { d, saved } = deps();
  const r = await handleSubmission(request(goodBody()), d);
  assert.equal(r.status, 201);
  assert.deepEqual(r.body, { id: "11111111-1111-4111-8111-111111111111", category: "CONTACT_MESSAGE", receivedAt: "2026-12-08T10:00:00.000Z" });
  assert.equal(saved.length, 1);
  assert.equal(r.headers["Cache-Control"], "no-store");
});

test("falha da base de dados NUNCA devolve 201 (503) e o log não contém dados pessoais", async () => {
  const store: SubmissionStore = { save: async () => { throw Object.assign(new Error("ana@exemplo.com Olá"), { code: "ECONNREFUSED" }); } };
  const { d, logs } = deps({ store });
  const r = await handleSubmission(request(goodBody()), d);
  assert.equal(r.status, 503);
  assert.notEqual(r.status, 201);
  const logText = JSON.stringify(logs);
  assert.ok(!logText.includes("ana@exemplo.com") && !logText.includes("Olá"));
  assert.ok(logText.includes("ECONNREFUSED"));
});

test("a BD a devolver 'nada' também não é sucesso (o store lança) e um store que lança de forma síncrona é tratado", async () => {
  const { d } = deps({ store: { save: () => { throw new Error("boom"); } } });
  const r = await handleSubmission(request(goodBody()), d);
  assert.equal(r.status, 503);
});

test("422 para dados inválidos, sem gravar", async () => {
  const { d, saved } = deps();
  const r = await handleSubmission(request(goodBody({ name: "", message: "" })), d);
  assert.equal(r.status, 422);
  assert.ok((r.body as { errors: Record<string, string> }).errors.name);
  assert.equal(saved.length, 0);
});

test("honeypot: nunca 201, não grava, regista evento", async () => {
  const { d, saved, logs } = deps();
  const r = await handleSubmission(request(goodBody({ website: "http://spam" })), d);
  assert.equal(r.status, 400);
  assert.equal(saved.length, 0);
  assert.ok(logs.some((l) => l.event === "honeypot_hit"));
});

test("429 com Retry-After; não grava", async () => {
  const { d, saved } = deps({ limiter: { consume: async (scope) => (scope === "submit:10m" ? 120 : 0) } });
  const r = await handleSubmission(request(goodBody()), d);
  assert.equal(r.status, 429);
  assert.equal(r.headers["Retry-After"], "120");
  assert.equal(saved.length, 0);
});

test("limitador usa HMAC do IP (nunca o IP em claro) e falha do limitador dá 503", async () => {
  const seen: Buffer[] = [];
  const { d } = deps({ limiter: { consume: async (_s, k) => { seen.push(k); return 0; } } });
  await handleSubmission(request(goodBody()), d);
  assert.equal(seen.length, DEFAULT_LIMITS.length);
  assert.equal(seen[0]!.length, 32);
  assert.ok(!seen[0]!.toString("utf8").includes("203.0.113.9"));
  const { d: d2, saved } = deps({ limiter: { consume: async () => { throw new Error("db down"); } } });
  const r = await handleSubmission(request(goodBody()), d2);
  assert.equal(r.status, 503);
  assert.equal(saved.length, 0);
});

test("sem ANTISPAM_SECRET: 503 (nunca um segredo por omissão)", async () => {
  const { d } = deps({ config: config({ antispamSecret: undefined }) });
  assert.equal((await handleSubmission(request(goodBody()), d)).status, 503);
});

test("origem: outra origem, Sec-Fetch-Site cross-site e ausência de ambos são rejeitados", async () => {
  const { d } = deps();
  assert.equal((await handleSubmission(request(goodBody(), { origin: "https://evil.test" }), d)).status, 403);
  assert.equal((await handleSubmission(request(goodBody(), { "sec-fetch-site": "cross-site" }), d)).status, 403);
  const noHeaders = request(goodBody(), {}, { header: (n) => ({ host: "asvath.test", "content-type": "application/json" } as Record<string, string>)[n.toLowerCase()] ?? null });
  assert.equal((await handleSubmission(noHeaders, d)).status, 403);
});

test("originAllowed: lista de origens explícita tem prioridade; host por x-forwarded-host", () => {
  assert.equal(originAllowed(request("{}", { origin: "https://asvath.pt" }), ["https://asvath.pt"]), true);
  assert.equal(originAllowed(request("{}", { origin: "https://asvath.test" }), ["https://asvath.pt"]), false);
  assert.equal(originAllowed(request("{}", { origin: "https://asvath.pt", "x-forwarded-host": "asvath.pt", host: "interno" }), []), true);
});

test("método, tipo de conteúdo e tamanho", async () => {
  const { d } = deps();
  assert.equal((await handleSubmission(request(goodBody(), {}, { method: "GET" }), d)).status, 405);
  assert.equal((await handleSubmission(request(goodBody(), { "content-type": "text/plain" }), d)).status, 415);
  assert.equal((await handleSubmission(request(goodBody(), { "content-length": "999999" }), d)).status, 413);
  assert.equal((await handleSubmission(request("x".repeat(DEFAULT_MAX_BODY_BYTES + 1)), d)).status, 413);
  assert.equal((await handleSubmission(request("{não é json"), d)).status, 400);
});

test("repetição com o mesmo clientSubmissionId devolve 201 com o mesmo registo (idempotência)", async () => {
  const seen = new Map<string, StoredSubmission>();
  const store: SubmissionStore = {
    async save(p) {
      const prev = seen.get(p.clientSubmissionId);
      if (prev) return { ...prev, created: false };
      const s: StoredSubmission = { id: "22222222-2222-4222-8222-222222222222", category: p.category, receivedAt: new Date(), created: true };
      seen.set(p.clientSubmissionId, s);
      return s;
    },
  };
  const { d } = deps({ store });
  const a = await handleSubmission(request(goodBody()), d);
  const b = await handleSubmission(request(goodBody()), d);
  assert.equal(a.status, 201);
  assert.equal(b.status, 201);
  assert.equal((a.body as { id: string }).id, (b.body as { id: string }).id);
  assert.equal(seen.size, 1);
});

test("o corpo de resposta 201 é aceite pelo parser do cliente (contrato)", async () => {
  const { parseSubmissionResponse } = await import("../../submission/contract.ts");
  const { d } = deps();
  const r = await handleSubmission(request(goodBody({ category: "QUOTE_REQUEST", email: undefined, phone: "+244 947 908 720", message: undefined, quote: { serviceType: "LONA" } })), d);
  assert.equal(r.status, 201);
  assert.equal(parseSubmissionResponse(r.status, r.body).kind, "persisted");
  const r422 = await handleSubmission(request(goodBody({ name: "" })), d);
  assert.equal(parseSubmissionResponse(r422.status, r422.body).kind, "invalid");
  const r429 = await handleSubmission(request(goodBody()), deps({ limiter: { consume: async () => 30 } }).d);
  assert.deepEqual(parseSubmissionResponse(r429.status, r429.body, r429.headers["Retry-After"]), { kind: "rate_limited", retryAfterSeconds: 30 });
});
