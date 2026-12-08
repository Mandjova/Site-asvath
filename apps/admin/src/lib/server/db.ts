/**
 * Ligação à BD do painel (papel asvath_admin). Mesmo padrão do site: SQL parametrizado e driver `pg`
 * carregado dinamicamente (PENDENTE: instalar a dependência com rede e passar a `import { Pool } from "pg"`).
 */
export interface SqlPool {
  query(text: string, values?: readonly unknown[]): Promise<{ rows: Array<Record<string, unknown>> }>;
}

let pool: SqlPool | undefined;

export async function loadPool(): Promise<SqlPool> {
  if (pool) return pool;
  const url = process.env.DATABASE_URL;
  if (!url) throw Object.assign(new Error("DATABASE_URL não definida"), { code: "NO_DATABASE_URL" });
  const driver = "pg";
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
