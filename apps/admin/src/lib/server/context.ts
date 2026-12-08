/**
 * Cola Next.js da autenticação: cookies, cabeçalhos, redirecções. A decisão de acesso é SEMPRE tomada aqui
 * (servidor), nunca só no middleware nem na interface. NÃO TESTADO num servidor Next real.
 */
import { createHmac } from "node:crypto";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { loadPool } from "./db.ts";
import { clientIpFrom } from "./ip.ts";
import { createAuthStore } from "./pg-stores.ts";
import { can } from "./auth/permissions.ts";
import type { Capability } from "./auth/permissions.ts";
import { validateSession } from "./auth/service.ts";
import type { AuthDeps, ValidSession } from "./auth/service.ts";
import { cookieName } from "./auth/session.ts";

export const isSecure = () => process.env.NODE_ENV === "production";
export const authSecret = () => process.env.AUTH_SECRET || undefined;

export async function authDeps(): Promise<AuthDeps | null> {
  const secret = authSecret();
  if (!secret || secret.length < 32) return null; // sem segredo forte não há autenticação
  return { store: createAuthStore(await loadPool()), secret };
}

/** Validada uma vez por pedido (layout + página partilham o resultado). */
export const currentSession = cache(async (): Promise<ValidSession | null> => {
  try {
    const token = (await cookies()).get(cookieName(isSecure()))?.value;
    if (!token) return null;
    const deps = await authDeps();
    return deps ? await validateSession(token, deps) : null;
  } catch {
    return null;
  }
});

/** Exige sessão válida (e capacidade). Sem sessão → /login; sem permissão → /acesso-negado. */
export async function requireSession(capability?: Capability): Promise<ValidSession> {
  const s = await currentSession();
  if (!s) redirect("/login");
  if (capability && !can(s.user.role, capability)) redirect("/acesso-negado");
  return s;
}

export async function requestIp(): Promise<string> {
  const h = await headers();
  return clientIpFrom((n) => h.get(n), process.env.TRUSTED_IP_HEADER);
}

export const hmacOf = (secret: string, v: string) => createHmac("sha256", secret).update(v).digest();
