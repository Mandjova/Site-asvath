// Verificação offline da fundação (não requer pnpm install). Requer Node com type stripping (>= 22.18; baseline do projeto: ver engines).
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let failures = 0;
const ok = (m) => console.log(`  OK   ${m}`);
const fail = (m) => { failures++; console.error(`  FAIL ${m}`); };
const check = (cond, m) => (cond ? ok(m) : fail(m));

console.log("Estrutura");
for (const p of [
  "package.json", "pnpm-workspace.yaml", "tsconfig.base.json", ".env.example", "docker-compose.yml",
  "apps/web/package.json", "apps/admin/package.json", "packages/design-tokens/package.json",
  "apps/web/.env.example", "apps/admin/.env.example",
]) check(existsSync(join(root, p)), p);

console.log("Versão de Node");
{
  const nvmrc = readFileSync(join(root, ".nvmrc"), "utf8").trim().replace(/^v/, "");
  const range = JSON.parse(readFileSync(join(root, "package.json"), "utf8")).engines?.node ?? "";
  const min = /^>=\s*(\d+)\.(\d+)/.exec(range);
  check(!!min, `engines.node declarado (${range || "em falta"})`);
  if (min) {
    const [mj, mn] = [Number(min[1]), Number(min[2])];
    check(Number(nvmrc.split(".")[0]) >= mj, `.nvmrc (${nvmrc}) coerente com engines (${range})`);
    const [rj, rn] = process.versions.node.split(".").map(Number);
    if (rj < mj || (rj === mj && rn < mn)) console.warn(`  WARN Node em execução ${process.versions.node} < ${mj}.${mn} (baseline do projeto); usar "nvm use" / .nvmrc`);
    else ok(`Node em execução ${process.versions.node} cumpre ${range}`);
  }
}

console.log("JSON válido e nomes dos pacotes");
const names = { "apps/web": "@asvath/web", "apps/admin": "@asvath/admin", "packages/design-tokens": "@asvath/design-tokens" };
for (const [dir, name] of Object.entries(names)) {
  try {
    const j = JSON.parse(readFileSync(join(root, dir, "package.json"), "utf8"));
    check(j.name === name, `${dir} → ${name}`);
  } catch (e) { fail(`${dir}/package.json inválido: ${e.message}`); }
}
for (const f of ["package.json", "tsconfig.base.json", "apps/web/tsconfig.json", "apps/admin/tsconfig.json", "packages/design-tokens/tsconfig.json"]) {
  try { JSON.parse(readFileSync(join(root, f), "utf8")); ok(`${f} é JSON válido`); } catch (e) { fail(`${f}: ${e.message}`); }
}

console.log("Paletas oficiais (HEX inalterados)");
const { palettes } = await import(pathToFileURL(join(root, "packages/design-tokens/src/palettes.ts")).href);
const official = {
  asvath: ["#101010", "#C6A15B", "#F4F0E7", "#77746D"],
  grafica: ["#171717", "#F04B35", "#F2C94D", "#F5F1E8"],
  farmacia: ["#123B35", "#78B9A5", "#E9F2ED", "#FFFFFF"],
  serralharia: ["#20252B", "#D77931", "#9CA5AC", "#E8E7E2"],
  rolote: ["#6D1E21", "#F0A62B", "#F5E6C7", "#25201C"],
  higienizacao: ["#123B4A", "#39AAA8", "#DDF1EE", "#FFFFFF"],
};
for (const [k, v] of Object.entries(official)) {
  check(JSON.stringify(Object.values(palettes[k])) === JSON.stringify(v), `paleta ${k}`);
}
const css = readFileSync(join(root, "packages/design-tokens/src/tokens.css"), "utf8").toUpperCase();
for (const hex of [...official.asvath, ...official.grafica]) check(css.includes(hex.toUpperCase()), `tokens.css contém ${hex}`);

console.log("Contraste (WCAG)");
const { contrastRatio } = await import(pathToFileURL(join(root, "packages/design-tokens/src/contrast.ts")).href);
const r = contrastRatio("#77746D", "#F4F0E7");
check(Math.abs(r - 4.1) < 0.05 && r < 4.5, `cinza mineral / branco quente = ${r.toFixed(2)}:1 (< 4,5, não usar em texto normal)`);
console.log(`  INFO champagne / carvão = ${contrastRatio("#C6A15B", "#101010").toFixed(2)}:1; branco quente / carvão = ${contrastRatio("#F4F0E7", "#101010").toFixed(2)}:1`);

console.log("Segredos");
for (const f of [".env.example", "apps/web/.env.example", "apps/admin/.env.example"]) {
  const bad = readFileSync(join(root, f), "utf8").split("\n")
    .filter((l) => /^(DATABASE_URL|.*KEY|.*SECRET|.*PASSWORD)=.+/.test(l) && !/change-me-local-only/.test(l));
  check(bad.length === 0, `${f} sem valores de segredo`);
}
function walk(d, out = []) {
  for (const n of readdirSync(d)) {
    if (["node_modules", ".next", ".git"].includes(n)) continue;
    const p = join(d, n); statSync(p).isDirectory() ? walk(p, out) : out.push(p);
  }
  return out;
}
const files = walk(root);
check(!files.some((f) => /catalogo\.pdf$/i.test(f)), "catalogo.pdf ausente (dados bancários, P8)");
const leaks = files.filter((f) => /\.(ts|tsx|md|json|css|mjs|yml)$/.test(f) && !f.endsWith("verify-foundation.mjs"))
  .filter((f) => /5001125664|postgres(ql)?:\/\/[^\s"']+:[^\s"']+@/.test(readFileSync(f, "utf8")));
check(leaks.length === 0, "sem NIF nem URLs de base de dados com credenciais");

console.log(failures ? `\n${failures} verificação(ões) falharam.` : "\nTodas as verificações offline passaram.");
process.exit(failures ? 1 : 0);
