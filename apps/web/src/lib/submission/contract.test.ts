import { test } from "node:test";
import assert from "node:assert/strict";
import { EMPTY_VALUES, parseSubmissionResponse, validateSubmission } from "./contract.ts";
import type { FormValues } from "./contract.ts";
import { isSubmissionBackendAvailable, sendSubmission } from "./transport.ts";

const v = (o: Partial<FormValues>): FormValues => ({ ...EMPTY_VALUES, ...o });
const ID = "00000000-0000-4000-8000-000000000000";

test("mensagem válida gera payload CONTACT_MESSAGE sem campos de orçamento", () => {
  const r = validateSubmission("CONTACT_MESSAGE", v({ name: " Ana ", email: "ana@exemplo.com", message: "Olá", serviceInterest: "VINIL" }), ID);
  assert.ok(r.ok);
  if (r.ok) {
    assert.equal(r.payload.category, "CONTACT_MESSAGE");
    assert.equal(r.payload.name, "Ana");
    assert.equal(r.payload.serviceInterest, "VINIL");
    assert.equal(r.payload.quote, undefined);
    assert.equal(r.payload.clientSubmissionId, ID);
  }
});

test("mensagem: nome, contacto e mensagem são exigidos (regras provisórias)", () => {
  const r = validateSubmission("CONTACT_MESSAGE", v({}), ID);
  assert.ok(!r.ok);
  if (!r.ok) {
    assert.ok(r.errors.name);
    assert.ok(r.errors.contactChannel);
    assert.ok(r.errors.message);
    assert.equal(r.errors.quoteServiceType, undefined);
  }
});

test("orçamento válido gera payload QUOTE_REQUEST com detalhes e quantidade numérica", () => {
  const r = validateSubmission(
    "QUOTE_REQUEST",
    v({ name: "Rui", phone: "+244 947 908 720", quoteServiceType: "VINIL_PERFURADO", measures: "2x3 m", quantity: "4", deadline: "2 semanas" }),
    ID,
  );
  assert.ok(r.ok);
  if (r.ok) {
    assert.equal(r.payload.category, "QUOTE_REQUEST");
    assert.deepEqual(r.payload.quote, { serviceType: "VINIL_PERFURADO", measures: "2x3 m", quantity: 4, deadline: "2 semanas" });
    assert.equal(r.payload.serviceInterest, undefined);
  }
});

test("orçamento exige tipo de serviço e valida a quantidade", () => {
  const r = validateSubmission("QUOTE_REQUEST", v({ name: "Rui", email: "rui@exemplo.com", quantity: "0" }), ID);
  assert.ok(!r.ok);
  if (!r.ok) {
    assert.ok(r.errors.quoteServiceType);
    assert.ok(r.errors.quantity);
    assert.equal(r.errors.message, undefined);
  }
});

test("email e telefone inválidos são rejeitados", () => {
  const r = validateSubmission("CONTACT_MESSAGE", v({ name: "A", email: "sem-arroba", phone: "abc", message: "x" }), ID);
  assert.ok(!r.ok);
  if (!r.ok) {
    assert.ok(r.errors.email);
    assert.ok(r.errors.phone);
  }
});

test("limites de tamanho são aplicados", () => {
  const r = validateSubmission("CONTACT_MESSAGE", v({ name: "A".repeat(121), email: "a@b.co", message: "m".repeat(2001) }), ID);
  assert.ok(!r.ok);
  if (!r.ok) {
    assert.ok(r.errors.name);
    assert.ok(r.errors.message);
  }
});

test("honeypot preenchido bloqueia a submissão", () => {
  const r = validateSubmission("CONTACT_MESSAGE", v({ name: "A", email: "a@b.co", message: "x", website: "http://spam" }), ID);
  assert.ok(!r.ok);
  if (!r.ok) assert.equal(r.blocked, true);
});

test("resposta: só 201 com corpo completo é confirmação de persistência", () => {
  const ok = parseSubmissionResponse(201, { id: "abc", category: "QUOTE_REQUEST", receivedAt: "2026-12-01T10:00:00Z" });
  assert.equal(ok.kind, "persisted");
  for (const status of [200, 202, 204, 500, 503]) {
    assert.equal(parseSubmissionResponse(status, { id: "abc", category: "QUOTE_REQUEST", receivedAt: "x" }).kind, "not_persisted", String(status));
  }
  assert.equal(parseSubmissionResponse(201, { id: "", category: "QUOTE_REQUEST", receivedAt: "x" }).kind, "not_persisted");
  assert.equal(parseSubmissionResponse(201, { id: "a", category: "OUTRO", receivedAt: "x" }).kind, "not_persisted");
  assert.equal(parseSubmissionResponse(201, null).kind, "not_persisted");
});

test("resposta 422 e 429 são mapeadas sem sucesso", () => {
  const inv = parseSubmissionResponse(422, { errors: { email: "Email inválido", desconhecido: "x" } });
  assert.equal(inv.kind, "invalid");
  if (inv.kind === "invalid") assert.deepEqual(inv.errors, { email: "Email inválido" });
  assert.deepEqual(parseSubmissionResponse(429, null, "30"), { kind: "rate_limited", retryAfterSeconds: 30 });
  assert.equal(parseSubmissionResponse(422, { errors: {} }).kind, "not_persisted");
});

test("sem endpoint nada é enviado (unavailable) e fetch não é chamado", async () => {
  let called = false;
  const r = await sendSubmission(
    { clientSubmissionId: ID, category: "CONTACT_MESSAGE", name: "A", website: "" },
    { endpoint: "", fetchImpl: async () => { called = true; throw new Error("não devia ser chamado"); } },
  );
  assert.deepEqual(r, { kind: "unavailable" });
  assert.equal(called, false);
  assert.equal(isSubmissionBackendAvailable(""), false);
  assert.equal(isSubmissionBackendAvailable("/api/submissions"), true);
});

test("com endpoint: 201 confirma; erro de rede nunca confirma", async () => {
  const payload = { clientSubmissionId: ID, category: "CONTACT_MESSAGE" as const, name: "A", website: "" };
  const good = await sendSubmission(payload, {
    endpoint: "/api/submissions",
    fetchImpl: async () => ({ status: 201, headers: { get: () => null }, json: async () => ({ id: "x1", category: "CONTACT_MESSAGE", receivedAt: "2026-12-01T00:00:00Z" }) }),
  });
  assert.equal(good.kind, "persisted");
  const bad = await sendSubmission(payload, {
    endpoint: "/api/submissions",
    fetchImpl: async () => { throw new Error("rede"); },
  });
  assert.equal(bad.kind, "not_persisted");
});
