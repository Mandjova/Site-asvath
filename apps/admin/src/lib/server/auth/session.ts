/**
 * Sessões: o token vive só no cookie; na base de dados guarda-se apenas o SHA-256 (32 bytes).
 * CSRF: token derivado por HMAC do identificador (hash) da sessão — sem estado adicional.
 */
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

export const SESSION_IDLE_SECONDS = 60 * 60 * 2; // inactividade (PROPOSTA)
export const SESSION_ABSOLUTE_SECONDS = 60 * 60 * 12; // duração máxima (PROPOSTA)

export function newSessionToken(): string {
  return randomBytes(32).toString("base64url"); // 256 bits
}

export function hashSessionToken(token: string): Buffer {
  return createHash("sha256").update(token, "utf8").digest();
}

export function isPlausibleToken(token: unknown): token is string {
  return typeof token === "string" && /^[A-Za-z0-9_-]{43}$/.test(token);
}

export function sessionExpiry(createdAt: Date, lastSeenAt: Date, now: Date): { valid: boolean; reason?: "idle" | "absolute" } {
  if (now.getTime() - createdAt.getTime() >= SESSION_ABSOLUTE_SECONDS * 1000) return { valid: false, reason: "absolute" };
  if (now.getTime() - lastSeenAt.getTime() >= SESSION_IDLE_SECONDS * 1000) return { valid: false, reason: "idle" };
  return { valid: true };
}

export function csrfTokenFor(sessionIdHash: Buffer, secret: string): string {
  return createHmac("sha256", secret).update("csrf:").update(sessionIdHash).digest("base64url");
}

export function verifyCsrf(provided: unknown, sessionIdHash: Buffer, secret: string): boolean {
  if (typeof provided !== "string" || provided.length > 128) return false;
  const expected = Buffer.from(csrfTokenFor(sessionIdHash, secret));
  const got = Buffer.from(provided);
  return got.length === expected.length && timingSafeEqual(got, expected);
}

export interface CookieOptions {
  secure: boolean;
  maxAgeSeconds: number;
}

/** __Host- exige Secure, Path=/ e sem Domain; em HTTP local (sem Secure) usa-se um nome simples. */
export const cookieName = (secure: boolean): string => (secure ? "__Host-asvath_session" : "asvath_session");

export function sessionCookie(token: string, o: CookieOptions): string {
  const attrs = [`${cookieName(o.secure)}=${token}`, "Path=/", "HttpOnly", "SameSite=Strict", `Max-Age=${o.maxAgeSeconds}`];
  if (o.secure) attrs.push("Secure");
  return attrs.join("; ");
}

export function clearedSessionCookie(secure: boolean): string {
  const attrs = [`${cookieName(secure)}=`, "Path=/", "HttpOnly", "SameSite=Strict", "Max-Age=0"];
  if (secure) attrs.push("Secure");
  return attrs.join("; ");
}
