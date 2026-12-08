/** Implementações PostgreSQL dos armazenamentos do painel. Só consultas parametrizadas. NÃO TESTADO contra BD. */
import type { SqlPool } from "./db.ts";
import type { AdminUser, AuditEntry, AuthStore, SessionRow, UserRow } from "./auth/service.ts";
import { isRole } from "./auth/permissions.ts";
import type { StatusStore } from "./inbox/service.ts";
import type { Category } from "../model";

const str = (v: unknown): string => (typeof v === "string" ? v : "");

function toUser(r: Record<string, unknown>): AdminUser | null {
  if (typeof r.id !== "string" || !isRole(r.role)) return null;
  return { id: r.id, email: str(r.email), name: str(r.name), role: r.role, active: r.active === true };
}

export function createAuthStore(pool: SqlPool): AuthStore {
  return {
    async findUserByEmail(email) {
      const { rows } = await pool.query("SELECT id, email, name, role, active, password_hash FROM app.admin_users WHERE email = $1", [email]);
      const r = rows[0];
      const u = r ? toUser(r) : null;
      return r && u ? ({ ...u, passwordHash: str(r.password_hash) } satisfies UserRow) : null;
    },
    async createSession(idHash, userId, expiresAt) {
      await pool.query("INSERT INTO app.sessions (id, user_id, expires_at) VALUES ($1,$2,$3)", [idHash, userId, expiresAt]);
    },
    async getSession(idHash) {
      const { rows } = await pool.query(
        `SELECT s.id AS session_id, s.created_at, s.last_seen_at, s.expires_at, s.revoked_at,
                u.id, u.email, u.name, u.role, u.active
           FROM app.sessions s JOIN app.admin_users u ON u.id = s.user_id WHERE s.id = $1`,
        [idHash],
      );
      const r = rows[0];
      const user = r ? toUser(r) : null;
      if (!r || !user || !(r.created_at instanceof Date) || !(r.last_seen_at instanceof Date) || !(r.expires_at instanceof Date)) return null;
      return { idHash, createdAt: r.created_at, lastSeenAt: r.last_seen_at, expiresAt: r.expires_at, revokedAt: r.revoked_at instanceof Date ? r.revoked_at : null, user } satisfies SessionRow;
    },
    async touchSession(idHash, now) { await pool.query("UPDATE app.sessions SET last_seen_at = $2 WHERE id = $1 AND revoked_at IS NULL", [idHash, now]); },
    async revokeSession(idHash) { await pool.query("UPDATE app.sessions SET revoked_at = now() WHERE id = $1 AND revoked_at IS NULL", [idHash]); },
    async updatePasswordHash(userId, hash) { await pool.query("UPDATE app.admin_users SET password_hash = $2, updated_at = now() WHERE id = $1", [userId, hash]); },
    async markLogin(userId, now) { await pool.query("UPDATE app.admin_users SET last_login_at = $2 WHERE id = $1", [userId, now]); },
    async recordAttempt(a) { await pool.query("INSERT INTO app.login_attempts (email_hash, ip_hash, success) VALUES ($1,$2,$3)", [a.emailHash, a.ipHash, a.success]); },
    async audit(e: AuditEntry) { await insertAudit(pool, e); },
    async consume(scope, keyHash, windowSeconds, max) {
      const { rows } = await pool.query("SELECT app.consume_rate_limit($1,$2,$3,$4) AS wait", [scope, keyHash, windowSeconds, max]);
      const w = rows[0]?.wait;
      if (typeof w !== "number") throw new Error("limitador sem resposta");
      return w;
    },
  };
}

export async function insertAudit(pool: SqlPool, e: AuditEntry): Promise<void> {
  await pool.query("INSERT INTO app.audit_log (actor_id, action, entity, entity_id, metadata) VALUES ($1,$2,$3,$4,$5::jsonb)", [
    e.actorId, e.action, e.entity, e.entityId, JSON.stringify(e.metadata ?? {}),
  ]);
}

export function createStatusStore(pool: SqlPool): StatusStore {
  return {
    async getSubmissionState(id) {
      const { rows } = await pool.query("SELECT category, status FROM app.submissions WHERE id = $1", [id]);
      const r = rows[0];
      if (!r || (r.category !== "CONTACT_MESSAGE" && r.category !== "QUOTE_REQUEST")) return null;
      return { category: r.category as Category, status: str(r.status) };
    },
    async changeStatus(id, to, actorId) { await pool.query("SELECT app.change_submission_status($1,$2,$3)", [id, to, actorId]); },
    async audit(e) { await insertAudit(pool, e); },
  };
}

// ---- Leituras do painel -------------------------------------------------------------------------------

export interface ListRow { id: string; category: Category; status: string; name: string; serviceInterest: string | null; quoteServiceType: string | null; createdAt: Date }

export function mapListRow(r: Record<string, unknown>): ListRow | null {
  if (typeof r.id !== "string" || (r.category !== "CONTACT_MESSAGE" && r.category !== "QUOTE_REQUEST") || !(r.created_at instanceof Date)) return null;
  return { id: r.id, category: r.category, status: str(r.status), name: str(r.name), serviceInterest: typeof r.service_interest === "string" ? r.service_interest : null, quoteServiceType: typeof r.quote_service_type === "string" ? r.quote_service_type : null, createdAt: r.created_at };
}

export const OPEN_QUOTE_STATUSES = ["RECEIVED", "IN_REVIEW", "AWAITING_CLIENT", "QUOTE_SENT"] as const; // «em aberto»: PROVISÓRIO (P16)

export async function loadDashboard(pool: SqlPool) {
  const a = await pool.query(
    `SELECT count(*) FILTER (WHERE category = 'CONTACT_MESSAGE' AND status = 'NEW')::int AS new_messages,
            count(*) FILTER (WHERE category = 'QUOTE_REQUEST' AND status = ANY($1::text[]))::int AS open_quotes
       FROM app.submissions`,
    [OPEN_QUOTE_STATUSES],
  );
  const b = await pool.query("SELECT count(*)::int AS failed FROM app.notifications WHERE status = 'FAILED'");
  const c = await pool.query("SELECT id, category, status, name, service_interest, quote_service_type, created_at FROM app.submissions ORDER BY created_at DESC, id LIMIT 5");
  const n = (v: unknown) => (typeof v === "number" ? v : 0);
  return {
    newMessages: n(a.rows[0]?.new_messages),
    openQuotes: n(a.rows[0]?.open_quotes),
    failedNotifications: n(b.rows[0]?.failed),
    recent: c.rows.map(mapListRow).filter((x): x is ListRow => x !== null),
  };
}

export interface DetailData {
  id: string; category: Category; status: string; name: string; phone: string | null; email: string | null; message: string | null;
  serviceInterest: string | null; quoteServiceType: string | null; quoteMeasures: string | null; quoteQuantity: number | null; quoteDeadline: string | null; createdAt: Date;
  history: Array<{ from: string | null; to: string; at: Date; actor: string | null }>;
  notification: { status: string; attempts: number; sentAt: Date | null } | null;
}

export async function loadDetail(pool: SqlPool, id: string): Promise<DetailData | null> {
  const { rows } = await pool.query("SELECT * FROM app.submissions WHERE id = $1", [id]);
  const r = rows[0];
  const base = r ? mapListRow(r) : null;
  if (!r || !base) return null;
  const h = await pool.query(
    `SELECT h.from_status, h.to_status, h.at, u.name AS actor_name FROM app.submission_status_history h
       LEFT JOIN app.admin_users u ON u.id = h.actor_id WHERE h.submission_id = $1 ORDER BY h.at DESC, h.id DESC`,
    [id],
  );
  const nt = await pool.query("SELECT status, attempts, sent_at FROM app.notifications WHERE submission_id = $1 ORDER BY id LIMIT 1", [id]);
  const o = (v: unknown) => (typeof v === "string" ? v : null);
  const nr = nt.rows[0];
  return {
    id: base.id, category: base.category, status: base.status, name: base.name, createdAt: base.createdAt,
    phone: o(r.phone), email: o(r.email), message: o(r.message), serviceInterest: base.serviceInterest, quoteServiceType: base.quoteServiceType,
    quoteMeasures: o(r.quote_measures), quoteQuantity: typeof r.quote_quantity === "number" ? r.quote_quantity : null, quoteDeadline: o(r.quote_deadline),
    history: h.rows.filter((x) => x.at instanceof Date).map((x) => ({ from: o(x.from_status), to: str(x.to_status), at: x.at as Date, actor: o(x.actor_name) })),
    notification: nr ? { status: str(nr.status), attempts: typeof nr.attempts === "number" ? nr.attempts : 0, sentAt: nr.sent_at instanceof Date ? nr.sent_at : null } : null,
  };
}
