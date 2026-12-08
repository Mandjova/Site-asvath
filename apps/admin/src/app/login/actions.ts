"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { authDeps, isSecure, authSecret, requestIp } from "@/lib/server/context";
import { login, logout } from "@/lib/server/auth/service";
import { cookieName, verifyCsrf } from "@/lib/server/auth/session";
import { currentSession } from "@/lib/server/context";

export interface LoginState { error?: string }

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = formData.get("email");
  const password = formData.get("password");
  if (typeof email !== "string" || typeof password !== "string") return { error: "Credenciais inválidas." };
  const deps = await authDeps().catch(() => null);
  if (!deps) return { error: "Serviço indisponível. Tente mais tarde." };

  const r = await login({ email, password, ip: await requestIp() }, deps);
  if (!r.ok) {
    if (r.reason === "rate_limited") return { error: `Demasiadas tentativas. Tente novamente dentro de ${Math.max(1, Math.ceil((r.retryAfterSeconds ?? 60) / 60))} min.` };
    if (r.reason === "unavailable") return { error: "Serviço indisponível. Tente mais tarde." };
    return { error: "Credenciais inválidas." };
  }
  (await cookies()).set(cookieName(isSecure()), r.token, { httpOnly: true, secure: isSecure(), sameSite: "strict", path: "/", maxAge: r.maxAgeSeconds });
  redirect("/");
}

export async function logoutAction(formData: FormData): Promise<void> {
  const jar = await cookies();
  const token = jar.get(cookieName(isSecure()))?.value;
  const session = await currentSession();
  const secret = authSecret();
  // Só revoga com CSRF válido; o cookie é sempre limpo (logout nunca falha para o utilizador).
  if (session && secret && verifyCsrf(formData.get("csrf"), session.idHash, secret)) {
    const deps = await authDeps().catch(() => null);
    if (deps) await logout(token, deps);
  }
  jar.set(cookieName(isSecure()), "", { httpOnly: true, secure: isSecure(), sameSite: "strict", path: "/", maxAge: 0 });
  redirect("/login");
}
