import { test } from "node:test";
import assert from "node:assert/strict";
import { RATE_SQL, SUBMIT_SQL, createLimiter, createStore, submitParams } from "./db.ts";
import type { SqlPool } from "./db.ts";
import type { SubmissionPayload } from "../submission/contract.ts";

const payload: SubmissionPayload = {
  clientSubmissionId: "00000000-0000-4000-8000-000000000000", category: "QUOTE_REQUEST", name: "Ana'); DROP TABLE x;--",
  phone: "+244 947 908 720", quote: { serviceType: "LONA", quantity: 4 }, website: "",
};

test("SQL parametrizado: o texto da consulta é constante e os dados vão em parâmetros", async () => {
  const calls: Array<{ text: string; values: readonly unknown[] | undefined }> = [];
  const pool: SqlPool = {
    async query(text, values) {
      calls.push({ text, values });
      return { rows: [{ out_id: "11111111-1111-4111-8111-111111111111", out_category: "QUOTE_REQUEST", out_received_at: new Date(), out_created: true }] };
    },
  };
  const r = await createStore(pool).save(payload);
  assert.equal(calls[0]!.text, SUBMIT_SQL);
  assert.ok(!calls[0]!.text.includes("DROP"));
  assert.equal(calls[0]!.values![2], payload.name);
  assert.equal(calls[0]!.values!.length, 11);
  assert.equal(r.category, "QUOTE_REQUEST");
  assert.equal(r.created, true);
});

test("submitParams: campos de mensagem e de orçamento ficam nos sítios certos, ausentes = null", () => {
  const p = submitParams(payload);
  assert.deepEqual([p[3], p[4], p[5], p[6], p[7], p[8], p[9], p[10]], ["+244 947 908 720", null, null, null, "LONA", null, 4, null]);
});

test("store lança (nunca devolve sucesso) se a BD não confirmar ou responder mal", async () => {
  await assert.rejects(createStore({ query: async () => ({ rows: [] }) }).save(payload), /sem confirmação/);
  await assert.rejects(createStore({ query: async () => ({ rows: [{ out_id: 1 }] }) }).save(payload), /inválida/);
  await assert.rejects(createStore({ query: async () => { throw Object.assign(new Error("x"), { code: "57P01" }); } }).save(payload));
});

test("limitador: consulta constante, devolve segundos e lança sem resposta", async () => {
  let seen: readonly unknown[] | undefined;
  const ok = createLimiter({ query: async (t, v) => { assert.equal(t, RATE_SQL); seen = v; return { rows: [{ wait: 7 }] }; } });
  assert.equal(await ok.consume("submit:10m", Buffer.alloc(32), 600, 5), 7);
  assert.equal(seen!.length, 4);
  await assert.rejects(createLimiter({ query: async () => ({ rows: [] }) }).consume("s", Buffer.alloc(32), 1, 1));
});
