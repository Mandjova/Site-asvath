import { test } from "node:test";
import assert from "node:assert/strict";
import { createFirstAdmin, validateInput } from "./bootstrap-core.ts";
import { verifyPassword } from "../../apps/admin/src/lib/server/auth/password.ts";

const FAST = { N: 1024, r: 8, p: 1, keyLen: 32 };
const good = { email: " Admin@Exemplo.Test ", name: "Admin", password: "uma-palavra-passe-longa", confirm: "uma-palavra-passe-longa" };

function fakeDb(adminCount: number) {
  const calls: Array<{ text: string; values?: readonly unknown[] }> = [];
  const q = async (text: string, values?: readonly unknown[]) => {
    calls.push({ text, values });
    if (text.startsWith("SELECT count")) return { rows: [{ n: adminCount }] };
    if (text.startsWith("INSERT INTO app.admin_users")) return { rows: [{ id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa" }] };
    return { rows: [] };
  };
  return { q, calls };
}

test("validação: email, nome, confirmação e política da palavra-passe", () => {
  assert.equal(validateInput(good), null);
  assert.ok(validateInput({ ...good, email: "sem-arroba" }));
  assert.ok(validateInput({ ...good, name: " " }));
  assert.ok(validateInput({ ...good, confirm: "diferente-diferente" }));
  assert.ok(validateInput({ ...good, password: "curta", confirm: "curta" }));
});

test("cria ADMIN com email normalizado, guarda só o hash e audita", async () => {
  const { q, calls } = fakeDb(0);
  const r = await createFirstAdmin(q, good, FAST);
  assert.deepEqual(r, { ok: true, id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa" });
  const ins = calls.find((c) => c.text.startsWith("INSERT INTO app.admin_users"))!;
  assert.equal(ins.values![0], "admin@exemplo.test");
  const hash = ins.values![2] as string;
  assert.ok(!hash.includes("uma-palavra-passe-longa"));
  assert.equal(await verifyPassword("uma-palavra-passe-longa", hash), true);
  assert.ok(calls.some((c) => c.text.includes("ADMIN_BOOTSTRAPPED")));
  assert.ok(!JSON.stringify(calls).includes("uma-palavra-passe-longa"));
});

test("recusa se já existe administrador activo (salvo opção explícita)", async () => {
  const a = fakeDb(1);
  const r = await createFirstAdmin(a.q, good, FAST);
  assert.equal(r.ok, false);
  assert.ok(!a.calls.some((c) => c.text.startsWith("INSERT")));
  const b = fakeDb(1);
  assert.equal((await createFirstAdmin(b.q, { ...good, allowAdditional: true }, FAST)).ok, true);
});
