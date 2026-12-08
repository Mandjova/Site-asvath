/**
 * Regras do painel: listagem/pesquisa/filtros (construção de SQL parametrizado), detalhe e mudança de estado.
 * Armazenamento injectado; sem Next. Os estados são PROVISÓRIOS (P16).
 */
import { can } from "../auth/permissions.ts";
import type { Role } from "../auth/permissions.ts";
import type { Category } from "../../model";
import { isTransitionAllowed, isValidStatus } from "../../status-labels.ts";

export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const PAGE_SIZE = 25;

export interface ListFilters { category?: Category; status?: string; q?: string; page?: number }

export const escapeLike = (s: string) => s.replace(/[\\%_]/g, (c) => `\\${c}`);

/** Constrói a consulta de listagem. Todos os valores vão em parâmetros; filtros desconhecidos são ignorados. */
export function buildListQuery(f: ListFilters): { text: string; countText: string; values: unknown[]; countValues: unknown[] } {
  const where: string[] = [];
  const values: unknown[] = [];
  const add = (v: unknown) => (values.push(v), `$${values.length}`);

  if (f.category === "CONTACT_MESSAGE" || f.category === "QUOTE_REQUEST") where.push(`s.category = ${add(f.category)}`);
  if (f.status && f.category && isValidStatus(f.category, f.status)) where.push(`s.status = ${add(f.status)}`);
  const q = (f.q ?? "").normalize("NFC").trim().slice(0, 100);
  if (q) {
    const p = add(`%${escapeLike(q)}%`);
    where.push(`(s.name ILIKE ${p} ESCAPE '\\' OR s.email ILIKE ${p} ESCAPE '\\' OR s.phone ILIKE ${p} ESCAPE '\\' OR s.id::text ILIKE ${p} ESCAPE '\\')`);
  }
  const w = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const countValues = [...values];
  const page = Math.max(1, Math.min(10_000, Math.trunc(f.page ?? 1) || 1));
  const limit = add(PAGE_SIZE);
  const offset = add((page - 1) * PAGE_SIZE);
  return {
    text: `SELECT s.id, s.category, s.status, s.name, s.service_interest, s.quote_service_type, s.created_at FROM app.submissions s ${w} ORDER BY s.created_at DESC, s.id LIMIT ${limit} OFFSET ${offset}`,
    countText: `SELECT count(*)::int AS total FROM app.submissions s ${w}`,
    values,
    countValues,
  };
}

export interface StatusStore {
  getSubmissionState(id: string): Promise<{ category: Category; status: string } | null>;
  /** Função SQL app.change_submission_status (UPDATE + histórico atómicos). */
  changeStatus(id: string, to: string, actorId: string): Promise<void>;
  audit(e: { actorId: string; action: string; entity: string; entityId: string; metadata: Record<string, string> }): Promise<void>;
}

export type ChangeResult = { ok: true } | { ok: false; reason: "forbidden" | "invalid_id" | "not_found" | "invalid_status" | "unavailable" };

export async function changeStatus(
  input: { actor: { id: string; role: Role }; submissionId: string; to: string },
  store: StatusStore,
): Promise<ChangeResult> {
  if (!can(input.actor.role, "submissions.change_status")) return { ok: false, reason: "forbidden" };
  if (!UUID_RE.test(input.submissionId)) return { ok: false, reason: "invalid_id" };
  try {
    const cur = await store.getSubmissionState(input.submissionId);
    if (!cur) return { ok: false, reason: "not_found" };
    if (!isTransitionAllowed(cur.category, cur.status, input.to)) return { ok: false, reason: "invalid_status" };
    await store.changeStatus(input.submissionId, input.to, input.actor.id);
    await store.audit({ actorId: input.actor.id, action: "SUBMISSION_STATUS_CHANGED", entity: "submission", entityId: input.submissionId, metadata: { from: cur.status, to: input.to } });
    return { ok: true };
  } catch {
    return { ok: false, reason: "unavailable" };
  }
}
