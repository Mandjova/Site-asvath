// Verificação ESTÁTICA de dependências (sem rede): apanha, antes do Netlify, o erro «Cannot resolve <pacote>».
//  1. Todo o import «nu» em apps/*/src (ex.: "motion/react", "three/webgpu", "next/link") pertence a um
//     pacote declarado em dependencies/devDependencies DESSA app.
//  2. O pnpm-lock.yaml está alinhado com os package.json (mesmos especificadores): condição do
//     `pnpm install --frozen-lockfile`.
//  3. Cada dependência directa tem a sua entrada resolvida no lockfile.
// Não substitui a instalação real: só detecta desalinhamentos. Uso: node scripts/verify-deps.mjs [raiz]
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { builtinModules } from "node:module";

const root = process.argv[2] ?? process.cwd();
const fails = [];
const ok = (m) => console.log(`  OK   ${m}`);
const fail = (m) => { fails.push(m); console.log(`  FALHA ${m}`); };

const apps = ["apps/web", "apps/admin", "packages/design-tokens"].filter((p) => existsSync(join(root, p, "package.json")));
const pkgs = Object.fromEntries(apps.map((p) => [p, JSON.parse(readFileSync(join(root, p, "package.json"), "utf8"))]));
const lock = readFileSync(join(root, "pnpm-lock.yaml"), "utf8");

// --- lockfile: importers ---------------------------------------------------------------------------------
function importerDeps(path) {
  const lines = lock.split("\n");
  const start = lines.findIndex((l) => l === `  ${path}:`);
  if (start < 0) return null;
  const out = {};
  let section = null, name = null;
  for (let i = start + 1; i < lines.length; i++) {
    const l = lines[i];
    if (/^  \S/.test(l) || /^\S/.test(l)) break; // próximo importer / secção
    let m;
    if ((m = l.match(/^ {4}(dependencies|devDependencies|optionalDependencies):/))) { section = m[1]; continue; }
    if ((m = l.match(/^ {6}'?([^':]+)'?:$/)) && section) { name = m[1]; out[name] = { section }; continue; }
    if ((m = l.match(/^ {8}specifier: (.+)$/)) && name) out[name].specifier = m[1].replace(/^'|'$/g, "");
    if ((m = l.match(/^ {8}version: (.+)$/)) && name) out[name].version = m[1];
  }
  return out;
}

console.log("Lockfile alinhado com os package.json");
for (const p of apps) {
  const imp = importerDeps(p);
  if (!imp) { fail(`${p}: sem entrada em importers do pnpm-lock.yaml`); continue; }
  const declared = { ...pkgs[p].dependencies, ...pkgs[p].devDependencies };
  let bad = 0;
  for (const [n, spec] of Object.entries(declared)) {
    if (!imp[n]) { fail(`${p}: «${n}» está no package.json mas não no lockfile`); bad++; }
    else if (imp[n].specifier !== spec) { fail(`${p}: «${n}» especificador diferente (package.json ${spec} ≠ lockfile ${imp[n].specifier})`); bad++; }
  }
  for (const n of Object.keys(imp)) if (!(n in declared)) { fail(`${p}: «${n}» está no lockfile mas não no package.json`); bad++; }
  if (!bad) ok(`${p}: ${Object.keys(declared).length} dependências coerentes (versões resolvidas: ${["motion", "three", "next", "react"].filter((n) => imp[n]).map((n) => `${n}@${imp[n].version.split("(")[0]}`).join(", ") || "—"})`);
}

// --- imports ---------------------------------------------------------------------------------------------
console.log("Imports com dependência declarada");
const builtins = new Set([...builtinModules, ...builtinModules.map((m) => `node:${m}`)]);
const pkgName = (spec) => (spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0]);
const RE = /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+|\brequire\s*\(\s*)["']([^"']+)["']/g;
function walk(dir, acc = []) {
  for (const e of readdirSync(dir)) {
    if (e === "node_modules" || e === ".next") continue;
    const f = join(dir, e);
    if (statSync(f).isDirectory()) walk(f, acc);
    else if (/\.(tsx?|mjs|jsx?)$/.test(e) && !/\.test\.tsx?$/.test(e)) acc.push(f);
  }
  return acc;
}
for (const p of apps) {
  const src = join(root, p, "src");
  if (!existsSync(src)) continue;
  const declared = new Set(Object.keys({ ...pkgs[p].dependencies, ...pkgs[p].devDependencies }));
  const missing = new Map();
  for (const f of walk(src)) {
    const text = readFileSync(f, "utf8").replace(/\/\*[\s\S]*?\*\/|(^|[^:])\/\/.*$/gm, "$1");
    for (const m of text.matchAll(RE)) {
      const s = m[1];
      if (s.startsWith(".") || s.startsWith("@/") || s.startsWith("/") || builtins.has(s)) continue;
      const n = pkgName(s);
      if (!declared.has(n)) (missing.get(s) ?? missing.set(s, new Set()).get(s)).add(f.replace(root + "/", ""));
    }
  }
  if (missing.size === 0) ok(`${p}: todos os imports nus têm pacote declarado`);
  for (const [s, files] of missing) fail(`${p}: import «${s}» sem «${pkgName(s)}» declarado em ${p}/package.json (usado em ${[...files][0]}${files.size > 1 ? ` e +${files.size - 1}` : ""})`);
}

console.log(fails.length ? `\n${fails.length} problema(s).` : "\nDependências coerentes (verificação estática).");
process.exitCode = fails.length ? 1 : 0;
