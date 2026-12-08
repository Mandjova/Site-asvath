// Executor de migrações (Fase 3). NÃO TESTADO contra PostgreSQL neste ambiente (sem BD nem driver).
// Uso: definir MIGRATION_DATABASE_URL (ligação directa, papel asvath_migrator) e correr  node scripts/db/migrate.mjs [--dry-run]
// - Usa a ligação DIRECTA (não "pooled") e o papel asvath_migrator. Nunca a usar a partir das aplicações.
// - Cada migração corre numa transacção; o checksum aplicado é guardado e comparado (não se editam migrações aplicadas).
import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const dir = join(dirname(fileURLToPath(import.meta.url)), "../../db/migrations");
const dry = process.argv.includes("--dry-run");
const url = process.env.MIGRATION_DATABASE_URL;
if (!url) { console.error("MIGRATION_DATABASE_URL não definida."); process.exit(2); }

let pg;
try { pg = (await import("pg")).default; } catch { console.error("Driver 'pg' não instalado (dependência por instalar com rede)."); process.exit(2); }

const files = (await readdir(dir)).filter((f) => /^\d{4}_.+\.sql$/.test(f)).sort();
const client = new pg.Client({ connectionString: url });
await client.connect();
try {
  await client.query("CREATE SCHEMA IF NOT EXISTS app");
  await client.query(`CREATE TABLE IF NOT EXISTS app.schema_migrations (
    name text PRIMARY KEY, checksum text NOT NULL, applied_at timestamptz NOT NULL DEFAULT now())`);
  const applied = new Map((await client.query("SELECT name, checksum FROM app.schema_migrations")).rows.map((r) => [r.name, r.checksum]));
  for (const f of files) {
    const sql = await readFile(join(dir, f), "utf8");
    const sum = createHash("sha256").update(sql).digest("hex");
    if (applied.has(f)) {
      if (applied.get(f) !== sum) throw new Error(`Migração ${f} foi alterada depois de aplicada.`);
      console.log(`= ${f} (já aplicada)`); continue;
    }
    console.log(`${dry ? "?" : "+"} ${f}`);
    if (dry) continue;
    await client.query("BEGIN");
    try {
      await client.query(sql);
      await client.query("INSERT INTO app.schema_migrations (name, checksum) VALUES ($1,$2)", [f, sum]);
      await client.query("COMMIT");
    } catch (e) { await client.query("ROLLBACK"); throw new Error(`Falhou ${f}: ${e.message}`); }
  }
} finally { await client.end(); }
