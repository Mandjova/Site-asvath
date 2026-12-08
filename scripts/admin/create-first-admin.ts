// Cria o primeiro administrador. NÃO TESTADO contra PostgreSQL neste ambiente.
// Uso (terminal interactivo):  node scripts/admin/create-first-admin.ts --email <email> --name "<nome>" [--allow-additional]
// Liga com MIGRATION_DATABASE_URL (papel dono do esquema); nunca com credenciais das aplicações.
import { createFirstAdmin } from "./bootstrap-core.ts";

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

function ask(prompt: string, hidden: boolean): Promise<string> {
  return new Promise((resolve) => {
    process.stdout.write(prompt);
    const stdin = process.stdin;
    let buf = "";
    stdin.setRawMode(hidden);
    stdin.resume();
    stdin.setEncoding("utf8");
    const onData = (ch: string) => {
      for (const c of ch) {
        if (c === "\u0003") process.exit(130);
        if (c === "\r" || c === "\n") {
          stdin.setRawMode(false);
          stdin.pause();
          stdin.off("data", onData);
          process.stdout.write("\n");
          return resolve(buf);
        }
        if (c === "\u007f") buf = buf.slice(0, -1);
        else buf += c;
        if (!hidden) process.stdout.write(c);
      }
    };
    stdin.on("data", onData);
  });
}

if (!process.stdin.isTTY) {
  console.error("Terminal interactivo necessário: a palavra-passe não é aceite por argumento, ficheiro nem ambiente.");
  process.exit(2);
}
const url = process.env.MIGRATION_DATABASE_URL;
const email = arg("email");
const name = arg("name");
if (!url || !email || !name) {
  console.error("Defina MIGRATION_DATABASE_URL e passe --email e --name.");
  process.exit(2);
}
const driver = "pg";
let pg: { Client: new (c: { connectionString: string }) => { connect(): Promise<void>; end(): Promise<void>; query: (t: string, v?: readonly unknown[]) => Promise<{ rows: Array<Record<string, unknown>> }> } };
try {
  const m = await import(driver);
  pg = m.default?.Client ? m.default : m;
} catch {
  console.error("Driver 'pg' não instalado (dependência por instalar com rede).");
  process.exit(2);
}
const password = await ask("Palavra-passe (mín. 12 caracteres): ", true);
const confirm = await ask("Repita a palavra-passe: ", true);
const client = new pg.Client({ connectionString: url });
await client.connect();
try {
  const r = await createFirstAdmin((t, v) => client.query(t, v), { email, name, password, confirm, allowAdditional: process.argv.includes("--allow-additional") });
  if (!r.ok) { console.error(r.error); process.exitCode = 1; } else console.log(`Administrador criado (id ${r.id}).`);
} finally {
  await client.end();
}
