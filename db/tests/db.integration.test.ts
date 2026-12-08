/**
 * Testes de integração da BD com os PAPÉIS REAIS. ESCRITOS MAS NÃO EXECUTADOS nesta sessão (sem PostgreSQL).
 * Correm só com uma BD DESCARTÁVEL já migrada (node scripts/db/migrate.mjs) e estas variáveis:
 *   PG_TEST_OWNER_URL, PG_TEST_WEB_URL, PG_TEST_ADMIN_URL, PG_TEST_WORKER_URL  (um papel por URL; nunca produção)
 * Sem elas, todos os testes aparecem como «skipped» (não como aprovados).
 */
import { test } from "node:test";
import assert from "node:assert/strict";

const urls = {
  owner: process.env.PG_TEST_OWNER_URL, web: process.env.PG_TEST_WEB_URL,
  admin: process.env.PG_TEST_ADMIN_URL, worker: process.env.PG_TEST_WORKER_URL,
};
const enabled = Object.values(urls).every(Boolean);
const skip = enabled ? false : "defina PG_TEST_*_URL (BD descartável migrada) para executar";

type Role = keyof typeof urls;
interface Client { query(t: string, v?: unknown[]): Promise<{ rows: Array<Record<string, unknown>> }>; end(): Promise<void> }
const driver = "pg";
async function connect(role: Role): Promise<Client> {
  const m = await import(driver);
  const c: Client & { connect(): Promise<void> } = new (m.default?.Client ?? m.Client)({ connectionString: urls[role] });
  await c.connect();
  return c;
}
async function denied(p: Promise<unknown>): Promise<string> {
  try { await p; } catch (e) { return String((e as { code?: string }).code); }
  assert.fail("devia ter sido recusado");
}
const uid = () => `t-${Date.now()}-${Math.random().toString(16).slice(2)}`;
const SUBMIT = "SELECT * FROM app.submit_submission($1,'CONTACT_MESSAGE','Ana',NULL,'ana@exemplo.test','GRAFICA','Olá',NULL,NULL,NULL,NULL)";

test("migrações 0001–0007 aplicadas", { skip }, async () => {
  const o = await connect("owner");
  const { rows } = await o.query("SELECT name FROM app.schema_migrations ORDER BY name");
  assert.equal(rows.length, 7);
  await o.end();
});

test("asvath_web: sem acesso a tabelas; submit_submission funciona e é idempotente (1 notificação)", { skip }, async () => {
  const web = await connect("web"), owner = await connect("owner");
  assert.equal(await denied(web.query("SELECT * FROM app.submissions")), "42501");
  assert.equal(await denied(web.query("INSERT INTO app.submissions (client_submission_id,category,status,name,email) VALUES ('x12345678','CONTACT_MESSAGE','NEW','A','a@b.c')")), "42501");
  assert.equal(await denied(web.query("SELECT * FROM app.claim_notifications(1)")), "42501");
  const id = uid();
  const a = (await web.query(SUBMIT, [id])).rows[0]!, b = (await web.query(SUBMIT, [id])).rows[0]!;
  assert.equal(a.out_id, b.out_id);
  assert.equal(a.out_created, true);
  assert.equal(b.out_created, false);
  const n = await owner.query("SELECT count(*)::int AS n FROM app.notifications WHERE submission_id = $1", [a.out_id]);
  assert.equal(n.rows[0]!.n, 1);
  await web.end(); await owner.end();
});

test("constraints: categoria, estado, canal de contacto, formato do id, mistura de campos", { skip }, async () => {
  const o = await connect("owner");
  const ins = (cols: string, vals: string) => o.query(`INSERT INTO app.submissions (client_submission_id,${cols}) VALUES ('${uid()}',${vals})`);
  assert.equal(await denied(ins("category,status,name,email", "'OUTRA','NEW','A','a@b.c'")), "23514");
  assert.equal(await denied(ins("category,status,name,email", "'CONTACT_MESSAGE','APPROVED','A','a@b.c'")), "23514");
  assert.equal(await denied(ins("category,status,name", "'CONTACT_MESSAGE','NEW','A'")), "23514");
  assert.equal(await denied(o.query("INSERT INTO app.submissions (client_submission_id,category,status,name,email,message) VALUES ('curto','CONTACT_MESSAGE','NEW','A','a@b.c','m')")), "23514");
  assert.equal(await denied(ins("category,status,name,email,message,quote_measures", "'CONTACT_MESSAGE','NEW','A','a@b.c','m','2x1'")), "23514");
  await o.end();
});

test("asvath_admin: auditoria imutável, sem UPDATE directo, sem DDL; muda estado só pela função", { skip }, async () => {
  const web = await connect("web"), admin = await connect("admin"), owner = await connect("owner");
  const sub = (await web.query(SUBMIT, [uid()])).rows[0]!;
  await admin.query("INSERT INTO app.audit_log (actor_id,action,entity) VALUES (NULL,'TESTE','teste')");
  assert.equal(await denied(admin.query("UPDATE app.audit_log SET action='x'")), "42501");
  assert.equal(await denied(admin.query("DELETE FROM app.audit_log")), "42501");
  assert.equal(await denied(admin.query("TRUNCATE app.audit_log")), "42501");
  assert.equal(await denied(owner.query("UPDATE app.audit_log SET action='x'")), "P0001"); // trigger trava até o dono
  assert.equal(await denied(admin.query("UPDATE app.submissions SET status='IN_REVIEW'")), "42501");
  assert.equal(await denied(admin.query("CREATE TABLE app.x(a int)")), "42501");
  await admin.query("SELECT app.change_submission_status($1,'IN_REVIEW',NULL)", [sub.out_id]);
  const h = await admin.query("SELECT to_status FROM app.submission_status_history WHERE submission_id=$1", [sub.out_id]);
  assert.deepEqual(h.rows.map((r) => r.to_status), ["IN_REVIEW"]);
  assert.equal(await denied(admin.query("SELECT app.change_submission_status($1,'APPROVED',NULL)", [sub.out_id])), "23514"); // estado de outra categoria
  await web.end(); await admin.end(); await owner.end();
});

test("PUBLIC e papéis: privilégios de EXECUTE exactos", { skip }, async () => {
  const o = await connect("owner");
  const q = async (role: string, fn: string) => (await o.query("SELECT has_function_privilege($1,$2,'EXECUTE') AS ok", [role, fn])).rows[0]!.ok;
  const submit = "app.submit_submission(text,text,text,text,text,text,text,text,text,integer,text)";
  assert.equal(await q("public", submit), false);
  assert.equal(await q("asvath_web", submit), true);
  assert.equal(await q("asvath_admin", submit), false);
  assert.equal(await q("asvath_worker", submit), false);
  assert.equal(await q("asvath_worker", "app.claim_notifications(integer,interval)"), true);
  assert.equal(await q("asvath_web", "app.claim_notifications(integer,interval)"), false);
  await o.end();
});

test("outbox: dois workers em paralelo nunca recebem a mesma notificação; falha → PENDING com backoff; limite → FAILED", { skip }, async () => {
  const web = await connect("web"), w1 = await connect("worker"), w2 = await connect("worker"), owner = await connect("owner");
  await owner.query("UPDATE app.notifications SET status='SENT' WHERE status IN ('PENDING','SENDING')");
  for (let i = 0; i < 6; i++) await web.query(SUBMIT, [uid()]);
  const [a, b] = await Promise.all([w1.query("SELECT out_notification_id FROM app.claim_notifications(3)"), w2.query("SELECT out_notification_id FROM app.claim_notifications(3)")]);
  const ids = [...a.rows, ...b.rows].map((r) => String(r.out_notification_id));
  assert.equal(new Set(ids).size, ids.length, "sem duplicados entre workers");
  assert.equal(ids.length, 6);
  const first = a.rows[0]!.out_notification_id;
  await w1.query("SELECT app.finish_notification($1,false,'Error:EENVELOPE',8)", [first]);
  const st = (await owner.query("SELECT status, attempts, next_attempt_at > now() AS future, last_error FROM app.notifications WHERE id=$1", [first])).rows[0]!;
  assert.deepEqual([st.status, st.attempts, st.future, st.last_error], ["PENDING", 1, true, "Error:EENVELOPE"]);
  await w1.query("SELECT app.finish_notification($1,false,'x',1)", [first]);
  assert.equal((await owner.query("SELECT status FROM app.notifications WHERE id=$1", [first])).rows[0]!.status, "FAILED");
  assert.equal(await denied(w1.query("SELECT * FROM app.submissions")), "42501");
  await web.end(); await w1.end(); await w2.end(); await owner.end();
});

test("rate limit em BD: depois do máximo devolve segundos > 0", { skip }, async () => {
  const web = await connect("web");
  const key = Buffer.alloc(32, 7), scope = `t:${uid()}`;
  const r = [];
  for (let i = 0; i < 3; i++) r.push((await web.query("SELECT app.consume_rate_limit($1,$2,60,2) AS w", [scope, key])).rows[0]!.w);
  assert.deepEqual([r[0], r[1]], [0, 0]);
  assert.ok(Number(r[2]) > 0);
  await web.end();
});
