import { test } from "node:test";
import assert from "node:assert/strict";
import { hashPassword } from "./password.ts";
import { LOGIN_LIMITS, login, logout, validateSession } from "./service.ts";
import type { AuditEntry, AuthStore, SessionRow, UserRow } from "./service.ts";
import { SESSION_ABSOLUTE_SECONDS, SESSION_IDLE_SECONDS, hashSessionToken } from "./session.ts";

const FAST = { N: 1024, r: 8, p: 1, keyLen: 32 };
const SECRET = "segredo-de-teste-com-32-bytes-ou-mais!!";
const T0 = new Date("2026-12-08T10:00:00Z");

async function setup(over: Partial<{ active: boolean; role: UserRow["role"]; weakHash: boolean }> = {}) {
  const user: UserRow = {
    id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", email: "admin@exemplo.test", name: "Admin", role: over.role ?? "ADMIN",
    active: over.active ?? true, passwordHash: await hashPassword("palavra-passe-correcta", FAST),
  };
  const sessions = new Map<string, SessionRow>();
  const audits: AuditEntry[] = [];
  const attempts: Array<{ success: boolean }> = [];
  const counters = new Map<string, number>();
  let now = T0;
  let failStore = false;
  const store: AuthStore = {
    async findUserByEmail(e) { if (failStore) throw new Error("db"); return e === user.email ? user : null; },
    async createSession(idHash, userId, expiresAt) {
      sessions.set(idHash.toString("hex"), { idHash, createdAt: now, lastSeenAt: now, expiresAt, revokedAt: null, user: { id: userId, email: user.email, name: user.name, role: user.role, active: user.active } });
    },
    async getSession(idHash) { if (failStore) throw new Error("db"); return sessions.get(idHash.toString("hex")) ?? null; },
    async touchSession(idHash, n) { const s = sessions.get(idHash.toString("hex")); if (s) s.lastSeenAt = n; },
    async revokeSession(idHash) { const s = sessions.get(idHash.toString("hex")); if (s) s.revokedAt = now; },
    async updatePasswordHash(_id, h) { user.passwordHash = h; },
    async markLogin() {},
    async recordAttempt(a) { attempts.push({ success: a.success }); },
    async audit(e) { audits.push(e); },
    async consume(scope, key, _w, max) { const k = scope + key.toString("hex"); const n = (counters.get(k) ?? 0) + 1; counters.set(k, n); return n > max ? 60 : 0; },
  };
  const deps = { store, secret: SECRET, now: () => now, params: FAST };
  return { user, sessions, audits, attempts, deps, setNow: (d: Date) => (now = d), fail: (v: boolean) => (failStore = v) };
}
const ok = { email: "admin@exemplo.test", password: "palavra-passe-correcta", ip: "203.0.113.5" };

test("login válido: cria sessão (só o hash fica guardado), audita sem dados sensíveis", async () => {
  const s = await setup();
  const r = await login(ok, s.deps);
  assert.ok(r.ok);
  if (r.ok) {
    assert.equal(r.maxAgeSeconds, SESSION_ABSOLUTE_SECONDS);
    assert.equal(s.sessions.size, 1);
    assert.ok(![...s.sessions.keys()].some((k) => k === r.token));
    assert.ok(s.sessions.has(hashSessionToken(r.token).toString("hex")));
    assert.equal(r.user.email, "admin@exemplo.test");
    assert.ok(!("passwordHash" in r.user));
  }
  assert.deepEqual(s.audits.map((a) => a.action), ["LOGIN_SUCCESS"]);
  assert.ok(!JSON.stringify(s.audits).includes("palavra-passe") && !JSON.stringify(s.audits).includes("@"));
});

test("login inválido: palavra-passe errada, utilizador inexistente, inactivo → mesma resposta, sem sessão", async () => {
  const s = await setup();
  for (const input of [{ ...ok, password: "errada-errada-errada" }, { ...ok, email: "outro@exemplo.test" }, { ...ok, email: "" }, { ...ok, email: "x".repeat(300) + "@a" }]) {
    assert.deepEqual(await login(input, s.deps), { ok: false, reason: "invalid" });
  }
  const inactive = await setup({ active: false });
  assert.deepEqual(await login(ok, inactive.deps), { ok: false, reason: "invalid" });
  assert.equal(s.sessions.size, 0);
  assert.ok(s.attempts.every((a) => !a.success));
});

test("email normalizado (maiúsculas e espaços)", async () => {
  const s = await setup();
  assert.ok((await login({ ...ok, email: "  ADMIN@Exemplo.TEST " }, s.deps)).ok);
});

test("força bruta: depois de 5 falhas por email o login é bloqueado, mesmo com a palavra-passe certa", async () => {
  const s = await setup();
  for (let i = 0; i < LOGIN_LIMITS.email.max; i++) await login({ ...ok, password: "errada-errada-errada" }, s.deps);
  const r = await login(ok, s.deps);
  assert.deepEqual(r, { ok: false, reason: "rate_limited", retryAfterSeconds: 60 });
  assert.equal(s.sessions.size, 0);
  assert.ok(s.audits.some((a) => a.action === "LOGIN_THROTTLED"));
});

test("falha do armazenamento nunca autentica (unavailable)", async () => {
  const s = await setup();
  s.fail(true);
  assert.deepEqual(await login(ok, s.deps), { ok: false, reason: "unavailable" });
});

test("palavra-passe com hash fraco é migrada no login", async () => {
  const s = await setup();
  s.user.passwordHash = await hashPassword("palavra-passe-correcta", { N: 512, r: 8, p: 1, keyLen: 32 });
  const before = s.user.passwordHash;
  assert.ok((await login(ok, s.deps)).ok);
  assert.notEqual(s.user.passwordHash, before);
  assert.match(s.user.passwordHash, /^scrypt\$1024\$/);
});

test("validateSession: válida, devolve CSRF; token inválido/desconhecido → null", async () => {
  const s = await setup();
  const r = await login(ok, s.deps);
  assert.ok(r.ok);
  if (!r.ok) return;
  const v = await validateSession(r.token, s.deps);
  assert.ok(v && v.user.role === "ADMIN" && v.csrfToken.length > 20);
  for (const bad of [undefined, "", "abc", "A".repeat(43), 42]) assert.equal(await validateSession(bad, s.deps), null);
});

test("sessão expira por inactividade e por duração absoluta; o último acesso é renovado", async () => {
  const s = await setup();
  const r = await login(ok, s.deps);
  assert.ok(r.ok);
  if (!r.ok) return;
  s.setNow(new Date(T0.getTime() + 5 * 60_000));
  assert.ok(await validateSession(r.token, s.deps));
  assert.equal([...s.sessions.values()][0]!.lastSeenAt.getTime(), T0.getTime() + 5 * 60_000);
  s.setNow(new Date(T0.getTime() + 5 * 60_000 + SESSION_IDLE_SECONDS * 1000));
  assert.equal(await validateSession(r.token, s.deps), null);
  // activa dentro da inactividade mas além da duração absoluta
  const s2 = await setup();
  const r2 = await login(ok, s2.deps);
  assert.ok(r2.ok);
  if (!r2.ok) return;
  for (let t = 3600; t <= SESSION_ABSOLUTE_SECONDS; t += 3600) {
    s2.setNow(new Date(T0.getTime() + t * 1000));
    const v = await validateSession(r2.token, s2.deps);
    if (t < SESSION_ABSOLUTE_SECONDS) assert.ok(v, `t=${t}`); else assert.equal(v, null);
  }
});

test("logout revoga a sessão e audita; utilizador desactivado perde a sessão; BD em falha ⇒ sem sessão", async () => {
  const s = await setup();
  const r = await login(ok, s.deps);
  assert.ok(r.ok);
  if (!r.ok) return;
  s.user.active = false;
  [...s.sessions.values()][0]!.user.active = false;
  assert.equal(await validateSession(r.token, s.deps), null);
  s.user.active = true;
  [...s.sessions.values()][0]!.user.active = true;
  assert.ok(await validateSession(r.token, s.deps));
  s.fail(true);
  assert.equal(await validateSession(r.token, s.deps), null);
  s.fail(false);
  await logout(r.token, s.deps);
  assert.equal(await validateSession(r.token, s.deps), null);
  assert.ok(s.audits.some((a) => a.action === "LOGOUT"));
  await logout("lixo", s.deps); // não lança
});
