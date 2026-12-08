import { test } from "node:test";
import assert from "node:assert/strict";
import { PAGE_SIZE, buildListQuery, changeStatus, escapeLike } from "./service.ts";
import type { StatusStore } from "./service.ts";
import { STATUS_BY_CATEGORY, isTransitionAllowed, isValidStatus, statusLabel } from "../../status-labels.ts";

const SID = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const actor = (role: "ADMIN" | "OPERATOR" | "READER") => ({ id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", role });

function fakeStore(state: { category: "CONTACT_MESSAGE" | "QUOTE_REQUEST"; status: string } | null, fail = false) {
  const calls: string[] = [];
  const store: StatusStore = {
    async getSubmissionState() { return state; },
    async changeStatus(id, to, a) { if (fail) throw new Error("db"); calls.push(`change:${id}:${to}:${a}`); },
    async audit(e) { calls.push(`audit:${e.action}:${e.metadata.from}->${e.metadata.to}`); },
  };
  return { store, calls };
}

test("listagem sem filtros: consulta constante, paginação em parâmetros", () => {
  const q = buildListQuery({});
  assert.ok(!q.text.includes("WHERE"));
  assert.deepEqual(q.values, [PAGE_SIZE, 0]);
  assert.deepEqual(q.countValues, []);
});

test("filtros e pesquisa: valores só em parâmetros; wildcard escapado; injecção inócua", () => {
  const evil = "x'; DROP TABLE app.submissions;--%_\\";
  const q = buildListQuery({ category: "QUOTE_REQUEST", status: "APPROVED", q: evil, page: 3 });
  assert.ok(!q.text.includes("DROP") && !q.text.includes("APPROVED") && !q.text.includes("QUOTE_REQUEST"));
  assert.equal(q.values[0], "QUOTE_REQUEST");
  assert.equal(q.values[1], "APPROVED");
  assert.equal(q.values[2], `%${escapeLike(evil)}%`);
  assert.equal(q.values[2], "%x'; DROP TABLE app.submissions;--\\%\\_\\\\%");
  assert.deepEqual(q.values.slice(3), [PAGE_SIZE, 2 * PAGE_SIZE]);
  assert.equal(q.countValues.length, 3);
});

test("estado só filtra se for válido para a categoria; categoria desconhecida é ignorada; página limitada", () => {
  assert.deepEqual(buildListQuery({ category: "CONTACT_MESSAGE", status: "APPROVED" }).values, ["CONTACT_MESSAGE", PAGE_SIZE, 0]); // estado inválido ignorado, categoria aplica-se
  assert.deepEqual(buildListQuery({ status: "NEW" }).values, [PAGE_SIZE, 0]);
  assert.deepEqual(buildListQuery({ category: "OUTRA" as never }).values, [PAGE_SIZE, 0]);
  assert.equal(buildListQuery({ page: -5 }).values.at(-1), 0);
  assert.equal(buildListQuery({ page: Number.NaN }).values.at(-1), 0);
  assert.equal(buildListQuery({ page: 1e9 }).values.at(-1), 9999 * PAGE_SIZE);
});

test("estados provisórios coincidem com o CHECK da migração 0003", async () => {
  const { readFile } = await import("node:fs/promises");
  const sql = await readFile(new URL("../../../../../../db/migrations/0003_submissoes.sql", import.meta.url), "utf8");
  for (const cat of ["CONTACT_MESSAGE", "QUOTE_REQUEST"] as const) for (const s of STATUS_BY_CATEGORY[cat]) assert.ok(sql.includes(`'${s.code}'`), s.code);
  assert.equal(statusLabel("QUOTE_REQUEST", "QUOTE_SENT"), "Orçamento enviado");
  assert.equal(isValidStatus("CONTACT_MESSAGE", "APPROVED"), false);
  assert.equal(isTransitionAllowed("CONTACT_MESSAGE", "NEW", "NEW"), false);
});

test("mudança de estado: OPERATOR/ADMIN sim; READER não; grava e audita", async () => {
  const f = fakeStore({ category: "CONTACT_MESSAGE", status: "NEW" });
  assert.deepEqual(await changeStatus({ actor: actor("OPERATOR"), submissionId: SID, to: "ANSWERED" }, f.store), { ok: true });
  assert.deepEqual(f.calls, [`change:${SID}:ANSWERED:aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa`, "audit:SUBMISSION_STATUS_CHANGED:NEW->ANSWERED"]);
  const f2 = fakeStore({ category: "CONTACT_MESSAGE", status: "NEW" });
  assert.deepEqual(await changeStatus({ actor: actor("READER"), submissionId: SID, to: "ANSWERED" }, f2.store), { ok: false, reason: "forbidden" });
  assert.equal(f2.calls.length, 0);
});

test("mudança de estado: id inválido, inexistente, estado de outra categoria, igual, e falha de BD", async () => {
  const st = { category: "CONTACT_MESSAGE", status: "NEW" } as const;
  assert.deepEqual(await changeStatus({ actor: actor("ADMIN"), submissionId: "x' OR 1=1", to: "ANSWERED" }, fakeStore(st).store), { ok: false, reason: "invalid_id" });
  assert.deepEqual(await changeStatus({ actor: actor("ADMIN"), submissionId: SID, to: "ANSWERED" }, fakeStore(null).store), { ok: false, reason: "not_found" });
  assert.deepEqual(await changeStatus({ actor: actor("ADMIN"), submissionId: SID, to: "APPROVED" }, fakeStore(st).store), { ok: false, reason: "invalid_status" });
  assert.deepEqual(await changeStatus({ actor: actor("ADMIN"), submissionId: SID, to: "NEW" }, fakeStore(st).store), { ok: false, reason: "invalid_status" });
  const f = fakeStore(st, true);
  assert.deepEqual(await changeStatus({ actor: actor("ADMIN"), submissionId: SID, to: "ANSWERED" }, f.store), { ok: false, reason: "unavailable" });
  assert.ok(!f.calls.some((c) => c.startsWith("audit")), "não audita uma mudança que falhou");
});
