/**
 * Criação do PRIMEIRO administrador (lógica testável). A palavra-passe nunca vem de ficheiros, argumentos
 * nem variáveis de ambiente: é pedida interactivamente (ver create-first-admin.ts) e só o hash é guardado.
 */
import { checkPasswordPolicy, hashPassword } from "../../apps/admin/src/lib/server/auth/password.ts";
import type { ScryptParams } from "../../apps/admin/src/lib/server/auth/password.ts";

export interface Query {
  (text: string, values?: readonly unknown[]): Promise<{ rows: Array<Record<string, unknown>> }>;
}

export function normalizeEmail(e: string): string {
  return e.normalize("NFKC").trim().toLowerCase();
}

export function validateInput(i: { email: string; name: string; password: string; confirm: string }): string | null {
  const email = normalizeEmail(i.email);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return "Email inválido.";
  const name = i.name.trim();
  if (name.length < 1 || name.length > 120) return "Nome inválido (1–120 caracteres).";
  if (i.password !== i.confirm) return "As palavras-passe não coincidem.";
  return checkPasswordPolicy(i.password);
}

export async function createFirstAdmin(
  q: Query,
  i: { email: string; name: string; password: string; confirm: string; allowAdditional?: boolean },
  params?: ScryptParams,
): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  const err = validateInput(i);
  if (err) return { ok: false, error: err };
  const existing = await q("SELECT count(*)::int AS n FROM app.admin_users WHERE role = 'ADMIN' AND active");
  if (!i.allowAdditional && Number(existing.rows[0]?.n) > 0) {
    return { ok: false, error: "Já existe um administrador activo. Use --allow-additional para criar outro de forma consciente." };
  }
  const hash = await hashPassword(i.password, params);
  const ins = await q("INSERT INTO app.admin_users (email, name, role, password_hash) VALUES ($1,$2,'ADMIN',$3) RETURNING id", [normalizeEmail(i.email), i.name.trim(), hash]);
  const id = ins.rows[0]?.id;
  if (typeof id !== "string") return { ok: false, error: "Falha ao criar o utilizador." };
  await q("INSERT INTO app.audit_log (actor_id, action, entity, entity_id, metadata) VALUES (NULL,'ADMIN_BOOTSTRAPPED','admin_user',$1,'{}'::jsonb)", [id]);
  return { ok: true, id };
}
