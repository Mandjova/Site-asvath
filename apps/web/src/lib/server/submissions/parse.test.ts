import { test } from "node:test";
import assert from "node:assert/strict";
import { cleanText, parseSubmissionBody } from "./parse.ts";

const ID = "00000000-0000-4000-8000-000000000000";
const msg = (o: Record<string, unknown> = {}) => ({
  clientSubmissionId: ID, category: "CONTACT_MESSAGE", name: "Ana", email: "ana@exemplo.com", message: "Olá", website: "", ...o,
});
const quote = (o: Record<string, unknown> = {}) => ({
  clientSubmissionId: ID, category: "QUOTE_REQUEST", name: "Ana", phone: "+244 947 908 720",
  quote: { serviceType: "LONA", quantity: 4, measures: "2x1 m", deadline: "7 dias" }, website: "", ...o,
});

test("mensagem válida é aceite e normalizada", () => {
  const r = parseSubmissionBody(msg({ name: "  Ana\u202E  ", message: "Olá\r\nmundo\u0000" }));
  assert.ok(r.ok);
  if (r.ok) {
    assert.equal(r.payload.name, "Ana");
    assert.equal(r.payload.message, "Olá\nmundo");
    assert.equal(r.payload.category, "CONTACT_MESSAGE");
  }
});

test("orçamento válido mantém campos de orçamento e não mistura os de mensagem", () => {
  const r = parseSubmissionBody(quote({ serviceInterest: "VINIL" }));
  assert.ok(r.ok);
  if (r.ok) {
    assert.equal(r.payload.quote?.serviceType, "LONA");
    assert.equal(r.payload.quote?.quantity, 4);
    assert.equal(r.payload.serviceInterest, undefined);
  }
});

test("corpo mal formado: não-objecto, chave desconhecida, categoria e clientSubmissionId maus", () => {
  for (const body of [null, [], "x", 5, msg({ extra: 1 }), msg({ category: "OUTRA" }), msg({ clientSubmissionId: "curto" }),
    msg({ clientSubmissionId: "x'; DROP TABLE app.submissions;--" }), msg({ clientSubmissionId: 12345678 }),
    quote({ quote: { serviceType: "LONA", sql: "x" } }), quote({ quote: "LONA" })]) {
    const r = parseSubmissionBody(body);
    assert.ok(!r.ok && r.kind === "malformed", JSON.stringify(body));
  }
});

test("honeypot preenchido (qualquer tipo) nunca passa", () => {
  for (const w of ["http://spam", " ", 1, true, {}]) {
    const r = parseSubmissionBody(msg({ website: w }));
    assert.ok(!r.ok && r.kind === "honeypot");
  }
});

test("regras do contrato são repetidas no servidor (422 com erros por campo)", () => {
  const r = parseSubmissionBody(msg({ name: "", email: "", message: "" }));
  assert.ok(!r.ok && r.kind === "invalid");
  if (!r.ok && r.kind === "invalid") {
    assert.ok(r.errors.name && r.errors.contactChannel && r.errors.message);
  }
  const r2 = parseSubmissionBody(quote({ quote: { serviceType: "NAO_EXISTE", quantity: 0 } }));
  assert.ok(!r2.ok && r2.kind === "invalid");
  if (!r2.ok && r2.kind === "invalid") assert.ok(r2.errors.quoteServiceType && r2.errors.quantity);
});

test("tipos errados dão 422 (não rebentam)", () => {
  const r = parseSubmissionBody(msg({ name: 123, email: { a: 1 } }));
  assert.ok(!r.ok && r.kind === "invalid");
  const r2 = parseSubmissionBody(quote({ quote: { serviceType: "LONA", quantity: "4" } }));
  assert.ok(!r2.ok && r2.kind === "invalid");
  const r3 = parseSubmissionBody(quote({ quote: { serviceType: "LONA", quantity: 1.5 } }));
  assert.ok(!r3.ok && r3.kind === "invalid");
});

test("limites de tamanho são impostos no servidor", () => {
  const r = parseSubmissionBody(msg({ message: "a".repeat(2001) }));
  assert.ok(!r.ok && r.kind === "invalid");
  const r2 = parseSubmissionBody(msg({ name: "n".repeat(121) }));
  assert.ok(!r2.ok && r2.kind === "invalid");
});

test("XSS e SQL em campos de texto são dados: guardados tal como vêm (escape é na apresentação/parametrização)", () => {
  const evil = `<script>alert(1)</script>'; DROP TABLE app.submissions;--`;
  const r = parseSubmissionBody(msg({ message: evil }));
  assert.ok(r.ok);
  if (r.ok) assert.equal(r.payload.message, evil);
});

test("cleanText: NFC, controlos, bidi, linhas", () => {
  assert.equal(cleanText("e\u0301", false), "\u00e9");
  assert.equal(cleanText("a\u0007b\u202Ec", false), "abc");
  assert.equal(cleanText("a\n\tb", false), "a b");
  assert.equal(cleanText("a\r\nb\rc", true), "a\nb\nc");
});
