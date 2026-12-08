/**
 * Ligação à base de dados (PostgreSQL/Neon) e implementação do armazenamento e do limitador.
 *
 * Todas as consultas são PARAMETRIZADAS e chamam as funções SQL `app.*` (o papel `asvath_web` só tem
 * EXECUTE nelas — ver db/migrations). Nunca se concatenam dados do utilizador em SQL.
 *
 * PENDENTE (sem rede neste ambiente): o driver `pg` ainda não está em package.json/lockfile.
 * `loadPool()` importa-o dinamicamente e falha com mensagem clara se faltar. Ao instalar a dependência
 * (decisão 15 do proprietário), substituir por `import { Pool } from "pg"`.
 */
import type { RateLimiter, StoredSubmission, SubmissionStore } from "./submissions/handler.ts";
import type { SubmissionPayload } from "../submission/contract.ts";

export interface SqlPool {
  query(text: string, values?: readonly unknown[]): Promise<{ rows: Array<Record<string, unknown>> }>;
}

export const SUBMIT_SQL =
  "SELECT out_id, out_category, out_received_at, out_created FROM app.submit_submission($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)";
export const RATE_SQL = "SELECT app.consume_rate_limit($1,$2,$3,$4) AS wait";

export function submitParams(p: SubmissionPayload): unknown[] {
  return [
    p.clientSubmissionId,
    p.category,
    p.name,
    p.phone ?? null,
    p.email ?? null,
    p.serviceInterest ?? null,
    p.message ?? null,
    p.quote?.serviceType ?? null,
    p.quote?.measures ?? null,
    p.quote?.quantity ?? null,
    p.quote?.deadline ?? null,
  ];
}

export function createStore(pool: SqlPool): SubmissionStore {
  return {
    async save(payload) {
      const { rows } = await pool.query(SUBMIT_SQL, submitParams(payload));
      const row = rows[0];
      if (!row) throw Object.assign(new Error("sem confirmação da gravação"), { code: "NO_ROW" });
      const { out_id: id, out_category: category, out_received_at: at, out_created: created } = row;
      if (typeof id !== "string" || (category !== "CONTACT_MESSAGE" && category !== "QUOTE_REQUEST") || !(at instanceof Date)) {
        throw Object.assign(new Error("resposta da BD inválida"), { code: "BAD_ROW" });
      }
      const out: StoredSubmission = { id, category, receivedAt: at, created: created === true };
      return out;
    },
  };
}

export function createLimiter(pool: SqlPool): RateLimiter {
  return {
    async consume(scope, keyHash, windowSeconds, max) {
      const { rows } = await pool.query(RATE_SQL, [scope, keyHash, windowSeconds, max]);
      const wait = rows[0]?.wait;
      if (typeof wait !== "number") throw Object.assign(new Error("limitador sem resposta"), { code: "NO_ROW" });
      return wait;
    },
  };
}

let pool: SqlPool | undefined;

export async function loadPool(): Promise<SqlPool> {
  if (pool) return pool;
  const url = process.env.DATABASE_URL;
  if (!url) throw Object.assign(new Error("DATABASE_URL não definida"), { code: "NO_DATABASE_URL" });
  const driver = "pg"; // dinâmico de propósito (ver nota no topo)
  let mod: { Pool: new (cfg: Record<string, unknown>) => SqlPool };
  try {
    const m = await import(driver);
    mod = m.default?.Pool ? m.default : m;
  } catch {
    throw Object.assign(new Error("driver 'pg' não instalado"), { code: "NO_DRIVER" });
  }
  pool = new mod.Pool({ connectionString: url, max: 3, connectionTimeoutMillis: 5000, statement_timeout: 8000 });
  return pool;
}
