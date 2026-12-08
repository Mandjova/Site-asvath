import { test } from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_PARAMS, checkPasswordPolicy, hashPassword, needsRehash, verifyAgainstDummy, verifyPassword } from "./password.ts";
import {
  SESSION_ABSOLUTE_SECONDS, SESSION_IDLE_SECONDS, clearedSessionCookie, cookieName, csrfTokenFor, hashSessionToken,
  isPlausibleToken, newSessionToken, sessionCookie, sessionExpiry, verifyCsrf,
} from "./session.ts";
import { ROLES, can } from "./permissions.ts";

const FAST = { N: 1024, r: 8, p: 1, keyLen: 32 }; // só para testes rápidos

test("hash: formato, sal único, verificação correcta e incorrecta", async () => {
  const a = await hashPassword("uma-palavra-passe-longa", FAST);
  const b = await hashPassword("uma-palavra-passe-longa", FAST);
  assert.match(a, /^scrypt\$1024\$8\$1\$[\w-]+\$[\w-]+$/);
  assert.notEqual(a, b);
  assert.ok(!a.includes("uma-palavra-passe-longa"));
  assert.equal(await verifyPassword("uma-palavra-passe-longa", a), true);
  assert.equal(await verifyPassword("outra-palavra-passe", a), false);
  assert.equal(await verifyPassword("uma-palavra-passe-longa", "lixo"), false);
  assert.equal(await verifyPassword("uma-palavra-passe-longa", "scrypt$1$1$1$AA$AA"), false);
});

test("hash: parâmetros por omissão cumprem o mínimo OWASP escolhido e funcionam", async () => {
  assert.deepEqual(DEFAULT_PARAMS, { N: 65536, r: 8, p: 2, keyLen: 32 });
  const h = await hashPassword("palavra-passe-de-teste-1");
  assert.equal(await verifyPassword("palavra-passe-de-teste-1", h), true);
  assert.equal(needsRehash(h), false);
});

test("needsRehash detecta parâmetros mais fracos e formatos inválidos", async () => {
  const weak = await hashPassword("uma-palavra-passe-longa", FAST);
  assert.equal(needsRehash(weak), true);
  assert.equal(needsRehash("lixo"), true);
});

test("política: comprimento mínimo e máximo; sem regras de composição", async () => {
  assert.ok(checkPasswordPolicy("curta"));
  assert.ok(checkPasswordPolicy("x".repeat(129)));
  assert.equal(checkPasswordPolicy("somente letras minusculas"), null);
  await assert.rejects(hashPassword("curta", FAST));
  assert.equal(await verifyPassword("x".repeat(5000), await hashPassword("uma-palavra-passe-longa", FAST)), false);
});

test("utilizador inexistente: verifyAgainstDummy gasta tempo e devolve sempre false", async () => {
  assert.equal(await verifyAgainstDummy("qualquer coisa", FAST), false);
});

test("tokens de sessão: 256 bits, únicos, só o hash SHA-256 é derivável; formato validado", () => {
  const t1 = newSessionToken(), t2 = newSessionToken();
  assert.notEqual(t1, t2);
  assert.equal(Buffer.from(t1, "base64url").length, 32);
  assert.ok(isPlausibleToken(t1));
  for (const bad of ["", "curto", "a".repeat(44), "../etc/passwd" + "a".repeat(30), 5, null]) assert.equal(isPlausibleToken(bad), false);
  const h = hashSessionToken(t1);
  assert.equal(h.length, 32);
  assert.deepEqual(h, hashSessionToken(t1));
  assert.notDeepEqual(h, hashSessionToken(t2));
  assert.ok(!h.toString("base64url").includes(t1));
});

test("expiração: inactividade e duração absoluta", () => {
  const t0 = new Date("2026-12-08T10:00:00Z");
  const at = (s: number) => new Date(t0.getTime() + s * 1000);
  assert.deepEqual(sessionExpiry(t0, t0, at(60)), { valid: true });
  assert.deepEqual(sessionExpiry(t0, t0, at(SESSION_IDLE_SECONDS)), { valid: false, reason: "idle" });
  assert.deepEqual(sessionExpiry(t0, at(SESSION_ABSOLUTE_SECONDS - 60), at(SESSION_ABSOLUTE_SECONDS)), { valid: false, reason: "absolute" });
});

test("CSRF: token ligado à sessão e ao segredo; rejeita ausente, alterado e de outra sessão", () => {
  const s1 = hashSessionToken(newSessionToken()), s2 = hashSessionToken(newSessionToken());
  const t = csrfTokenFor(s1, "segredo-a");
  assert.equal(verifyCsrf(t, s1, "segredo-a"), true);
  assert.equal(verifyCsrf(t, s2, "segredo-a"), false);
  assert.equal(verifyCsrf(t, s1, "segredo-b"), false);
  assert.equal(verifyCsrf(t + "x", s1, "segredo-a"), false);
  for (const bad of [undefined, null, "", 5, "x".repeat(500)]) assert.equal(verifyCsrf(bad, s1, "segredo-a"), false);
});

test("cookie de sessão: HttpOnly, SameSite=Strict, Secure e prefixo __Host- em produção", () => {
  const c = sessionCookie("tok", { secure: true, maxAgeSeconds: 100 });
  assert.match(c, /^__Host-asvath_session=tok; Path=\/; HttpOnly; SameSite=Strict; Max-Age=100; Secure$/);
  assert.ok(!/Domain=/i.test(c));
  const dev = sessionCookie("tok", { secure: false, maxAgeSeconds: 100 });
  assert.ok(dev.startsWith("asvath_session=tok") && !dev.includes("Secure") && dev.includes("HttpOnly"));
  assert.equal(cookieName(true), "__Host-asvath_session");
  assert.match(clearedSessionCookie(true), /Max-Age=0; Secure$/);
});

test("permissões: menor privilégio por papel; valores desconhecidos nunca têm acesso", () => {
  assert.equal(can("READER", "submissions.read"), true);
  assert.equal(can("READER", "submissions.change_status"), false);
  assert.equal(can("OPERATOR", "submissions.change_status"), true);
  assert.equal(can("OPERATOR", "audit.read"), false);
  assert.equal(can("OPERATOR", "users.manage"), false);
  assert.equal(can("ADMIN", "audit.read"), true);
  for (const bad of [undefined, null, "admin", "ROOT", 1, {}]) assert.equal(can(bad, "submissions.read"), false);
  assert.equal(ROLES.length, 3);
});
