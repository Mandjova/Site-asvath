import { test } from "node:test";
import assert from "node:assert/strict";
import { NotConfiguredError, composeEmail, runBatch, safeError } from "./core.ts";
import type { BatchConfig, Claimed, EmailSender, OutgoingEmail, WorkerStore } from "./core.ts";

const claimed = (o: Partial<Claimed> = {}): Claimed => ({ notificationId: 1, submissionId: "11111111-1111-4111-8111-111111111111", type: "NEW_QUOTE_REQUEST", submissionCreatedAt: new Date("2026-12-08T10:00:00Z"), attempts: 1, ...o });
const cfg = { recipients: ["a@exemplo.test"], adminBaseUrl: "https://painel.exemplo.test/" };

function store(batch: Claimed[]) {
  const finished: Array<[number, boolean, string | null]> = [];
  let claims = 0;
  const s: WorkerStore = { async claim() { claims++; return batch; }, async finish(id, ok, err) { finished.push([id, ok, err]); } };
  return { s, finished, claims: () => claims };
}

test("email: só categoria, referência, data/hora e ligação ao painel (sem dados pessoais)", () => {
  const m = composeEmail(claimed(), cfg.adminBaseUrl);
  assert.equal(m.subject, "[ASVATH] Novo pedido de orçamento");
  assert.ok(m.text.includes("Referência: 11111111-1111-4111-8111-111111111111"));
  assert.ok(m.text.includes("https://painel.exemplo.test/inbox/11111111-1111-4111-8111-111111111111"));
  assert.ok(m.text.includes("11:00") || m.text.includes("(Luanda)"));
  assert.equal(composeEmail(claimed({ type: "NEW_CONTACT_MESSAGE" }), "https://x.test").subject, "[ASVATH] Nova mensagem de contacto");
});

test("sucesso: envia e fecha como enviada", async () => {
  const sent: OutgoingEmail[] = [];
  const sender: EmailSender = { async send(m) { sent.push(m); } };
  const { s, finished } = store([claimed(), claimed({ notificationId: 2 })]);
  assert.deepEqual(await runBatch(s, sender, cfg), { sent: 2, failed: 0 });
  assert.deepEqual(finished, [[1, true, null], [2, true, null]]);
  assert.deepEqual(sent[0]!.to, ["a@exemplo.test"]);
});

test("falha do fornecedor: regista só um código técnico (sem a mensagem, que pode ter endereços) e continua", async () => {
  const sender: EmailSender = { async send() { throw Object.assign(new Error("rejeitado: a@exemplo.test"), { code: "EENVELOPE" }); } };
  const { s, finished } = store([claimed(), claimed({ notificationId: 2 })]);
  assert.deepEqual(await runBatch(s, sender, cfg), { sent: 0, failed: 2 });
  assert.deepEqual(finished[0], [1, false, "Error:EENVELOPE"]);
  assert.ok(!JSON.stringify(finished).includes("exemplo.test"));
});

test("sem fornecedor, destinatários ou URL do painel: NÃO reclama nada (ficam pendentes)", async () => {
  const ok: EmailSender = { async send() {} };
  const cases: Array<[EmailSender | null, BatchConfig]> = [[null, cfg], [ok, { ...cfg, recipients: [] }], [ok, { ...cfg, adminBaseUrl: "" }]];
  for (const [sender, c] of cases) {
    const st = store([claimed()]);
    await assert.rejects(runBatch(st.s, sender, c), NotConfiguredError);
    assert.equal(st.claims(), 0);
    assert.equal(st.finished.length, 0);
  }
});

test("safeError", () => {
  assert.equal(safeError(new TypeError("x")), "TypeError");
  assert.equal(safeError("texto"), "Error");
  assert.equal(safeError(Object.assign(new Error("m"), { code: "ETIMEDOUT" })), "Error:ETIMEDOUT");
});
