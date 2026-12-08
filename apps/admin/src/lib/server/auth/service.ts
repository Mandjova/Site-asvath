/**
 * Serviço de autenticação do painel (independente do Next; armazenamento injectado).
 * Falhas de armazenamento/limitador ⇒ "unavailable" (nunca autentica). Logs/auditoria sem palavras-passe,
 * tokens nem emails em claro (usa HMAC do email/IP).
 */
import { createHmac } from "node:crypto";
import { needsRehash, hashPassword, verifyAgainstDummy, verifyPassword } from "./password.ts";
import type { ScryptParams } from "./password.ts";
import { SESSION_ABSOLUTE_SECONDS, csrfTokenFor, hashSessionToken, isPlausibleToken, newSessionToken, sessionExpiry } from "./session.ts";
import type { Role } from "./permissions.ts";

export interface AdminUser { id: string; email: string; name: string; role: Role; active: boolean }
export interface UserRow extends AdminUser { passwordHash: string }
export interface SessionRow { idHash: Buffer; createdAt: Date; lastSeenAt: Date; expiresAt: Date; revokedAt: Date | null; user: AdminUser }

export interface AuditEntry { actorId: string | null; action: string; entity: string; entityId: string | null; metadata?: Record<string, string | number | boolean> }

export interface AuthStore {
  findUserByEmail(email: string): Promise<UserRow | null>;
  createSession(idHash: Buffer, userId: string, expiresAt: Date): Promise<void>;
  getSession(idHash: Buffer): Promise<SessionRow | null>;
  touchSession(idHash: Buffer, now: Date): Promise<void>;
  revokeSession(idHash: Buffer): Promise<void>;
  updatePasswordHash(userId: string, hash: string): Promise<void>;
  markLogin(userId: string, now: Date): Promise<void>;
  recordAttempt(a: { emailHash: Buffer | null; ipHash: Buffer | null; success: boolean }): Promise<void>;
  audit(e: AuditEntry): Promise<void>;
  /** 0 = permitido; >0 = segundos a esperar. */
  consume(scope: string, keyHash: Buffer, windowSeconds: number, max: number): Promise<number>;
}

export interface AuthDeps {
  store: AuthStore;
  secret: string; // AUTH_SECRET
  now?: () => Date;
  params?: ScryptParams;
}

export const LOGIN_LIMITS = { ip: { windowSeconds: 900, max: 20 }, email: { windowSeconds: 900, max: 5 } } as const;
const TOUCH_AFTER_MS = 60_000;

const hmac = (secret: string, v: string) => createHmac("sha256", secret).update(v).digest();
export const normalizeEmail = (e: string) => e.normalize("NFKC").trim().toLowerCase();

export type LoginResult =
  | { ok: true; token: string; maxAgeSeconds: number; user: AdminUser }
  | { ok: false; reason: "invalid" | "rate_limited" | "unavailable"; retryAfterSeconds?: number };

export async function login(input: { email: string; password: string; ip: string }, deps: AuthDeps): Promise<LoginResult> {
  const now = (deps.now ?? (() => new Date()))();
  const email = normalizeEmail(input.email);
  const emailOk = email.length > 0 && email.length <= 254 && email.includes("@");
  const emailHash = hmac(deps.secret, `email:${email}`);
  const ipHash = hmac(deps.secret, `ip:${input.ip}`);
  const { store } = deps;

  try {
    for (const [scope, key, l] of [["login:ip", ipHash, LOGIN_LIMITS.ip], ["login:email", emailHash, LOGIN_LIMITS.email]] as const) {
      const wait = await store.consume(scope, key, l.windowSeconds, l.max);
      if (wait > 0) {
        await store.audit({ actorId: null, action: "LOGIN_THROTTLED", entity: "session", entityId: null, metadata: { scope } });
        return { ok: false, reason: "rate_limited", retryAfterSeconds: wait };
      }
    }

    const user = emailOk ? await store.findUserByEmail(email) : null;
    const good = user && user.active ? await verifyPassword(input.password, user.passwordHash) : await verifyAgainstDummy(input.password, deps.params);
    if (!user || !user.active || !good) {
      await store.recordAttempt({ emailHash, ipHash, success: false });
      await store.audit({ actorId: null, action: "LOGIN_FAILURE", entity: "session", entityId: null });
      return { ok: false, reason: "invalid" };
    }

    if (needsRehash(user.passwordHash, deps.params)) await store.updatePasswordHash(user.id, await hashPassword(input.password, deps.params));
    const token = newSessionToken();
    await store.createSession(hashSessionToken(token), user.id, new Date(now.getTime() + SESSION_ABSOLUTE_SECONDS * 1000));
    await store.markLogin(user.id, now);
    await store.recordAttempt({ emailHash, ipHash, success: true });
    await store.audit({ actorId: user.id, action: "LOGIN_SUCCESS", entity: "session", entityId: null });
    const { passwordHash: _omit, ...safe } = user;
    void _omit;
    return { ok: true, token, maxAgeSeconds: SESSION_ABSOLUTE_SECONDS, user: safe };
  } catch {
    return { ok: false, reason: "unavailable" };
  }
}

export interface ValidSession { user: AdminUser; idHash: Buffer; csrfToken: string }

export async function validateSession(token: unknown, deps: AuthDeps): Promise<ValidSession | null> {
  if (!isPlausibleToken(token)) return null;
  const now = (deps.now ?? (() => new Date()))();
  try {
    const idHash = hashSessionToken(token);
    const s = await deps.store.getSession(idHash);
    if (!s || s.revokedAt) return null;
    if (s.expiresAt.getTime() <= now.getTime()) return null;
    if (!sessionExpiry(s.createdAt, s.lastSeenAt, now).valid) return null;
    if (!s.user.active) return null;
    if (now.getTime() - s.lastSeenAt.getTime() > TOUCH_AFTER_MS) await deps.store.touchSession(idHash, now);
    return { user: s.user, idHash, csrfToken: csrfTokenFor(idHash, deps.secret) };
  } catch {
    return null; // falha de armazenamento ⇒ sem sessão (fecha por omissão)
  }
}

export async function logout(token: unknown, deps: AuthDeps): Promise<void> {
  if (!isPlausibleToken(token)) return;
  try {
    const idHash = hashSessionToken(token);
    const s = await deps.store.getSession(idHash);
    await deps.store.revokeSession(idHash);
    if (s) await deps.store.audit({ actorId: s.user.id, action: "LOGOUT", entity: "session", entityId: null });
  } catch {
    /* a revogação é tentada; o cookie é sempre limpo pelo chamador */
  }
}
