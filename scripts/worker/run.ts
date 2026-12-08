// Execução única do worker (para agendador/cron do alojamento). NÃO TESTADO contra PostgreSQL.
// Variáveis: WORKER_DATABASE_URL (papel asvath_worker), NOTIFY_RECIPIENTS (lista por vírgulas), ADMIN_BASE_URL,
// EMAIL_PROVIDER (nenhum fornecedor está aprovado/implementado: sem ele o worker sai sem reclamar nada).
import { NotConfiguredError, runBatch } from "./core.ts";
import type { Claimed, EmailSender, WorkerStore } from "./core.ts";

const url = process.env.WORKER_DATABASE_URL;
if (!url) { console.error("WORKER_DATABASE_URL não definida."); process.exit(2); }

// Os fornecedores de email serão acrescentados quando o proprietário decidir (decisão 3). Até lá: nenhum.
const sender: EmailSender | null = null;

const driver = "pg";
let pg: { Pool: new (c: Record<string, unknown>) => { query: (t: string, v?: readonly unknown[]) => Promise<{ rows: Array<Record<string, unknown>> }>; end(): Promise<void> } };
try {
  const m = await import(driver);
  pg = m.default?.Pool ? m.default : m;
} catch {
  console.error("Driver 'pg' não instalado (dependência por instalar com rede).");
  process.exit(2);
}
const pool = new pg.Pool({ connectionString: url, max: 2, statement_timeout: 10000 });
const store: WorkerStore = {
  async claim(limit) {
    const { rows } = await pool.query("SELECT out_notification_id, out_submission_id, out_type, out_submission_created_at, out_attempts FROM app.claim_notifications($1)", [limit]);
    return rows.flatMap((r): Claimed[] =>
      typeof r.out_notification_id === "string" || typeof r.out_notification_id === "number"
        ? [{ notificationId: Number(r.out_notification_id), submissionId: String(r.out_submission_id), type: String(r.out_type), submissionCreatedAt: r.out_submission_created_at as Date, attempts: Number(r.out_attempts) }]
        : [],
    );
  },
  async finish(id, ok, error) { await pool.query("SELECT app.finish_notification($1,$2,$3)", [id, ok, error]); },
};

try {
  const recipients = (process.env.NOTIFY_RECIPIENTS ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  const r = await runBatch(store, sender, { recipients, adminBaseUrl: process.env.ADMIN_BASE_URL ?? "" });
  console.log(JSON.stringify({ event: "worker_batch", ...r }));
} catch (e) {
  if (e instanceof NotConfiguredError) { console.error(`BLOQUEADO: ${e.message}. Nenhuma notificação foi reclamada.`); process.exitCode = 3; }
  else { console.error("worker_failure"); process.exitCode = 1; }
} finally {
  await pool.end();
}
