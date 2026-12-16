// Diagnóstico SÓ DE LEITURA da coerência entre os universos (Restaurante/Vinil) numa árvore do projecto.
// Uso (na raiz do repositório):  node scripts/diagnose-universos.mjs
// Não altera nada. Imprime, para cada verificação, OK / FALHA e o que procurar.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const w = (p) => join(root, "apps/web/src", p);
const read = (p) => (existsSync(w(p)) ? readFileSync(w(p), "utf8") : null);
const checks = [];
const add = (id, desc, ok, hint) => checks.push({ id, desc, ok, hint });

const units = read("lib/units.ts");
const cfg = read("lib/particles/config.ts");
const art = read("lib/particles/artworks.ts");
const intro = read("components/Intro.tsx");
const replay = read("components/ReplayIntro.tsx");
const rolote = read("app/rolote/page.tsx");
const resto = read("app/restaurante/page.tsx");
const nextCfg = existsSync(join(root, "apps/web/next.config.ts")) ? readFileSync(join(root, "apps/web/next.config.ts"), "utf8") : "";

const unionOf = (src, name) => { const m = src?.match(new RegExp(`export type ${name}\\s*=([^;]+);`)); return m ? m[1] : ""; };
add("D1/D2", 'UnitId contém "restaurante" (e não "rolote")', /"restaurante"/.test(unionOf(units, "UnitId")) && !/"rolote"/.test(unionOf(units, "UnitId")), "lib/units.ts está numa versão anterior à consolidação do Restaurante");
add("D3", "Intro.tsx exporta INTRO_REPLAY_EVENT (se ReplayIntro existir)", !replay || /export const INTRO_REPLAY_EVENT/.test(intro ?? ""), "Intro.tsx e ReplayIntro.tsx são de versões diferentes");
add("D3b", "ReplayIntro está em uso (não órfão)", !replay || /ReplayIntro/.test(read("components/SiteFooter.tsx") ?? ""), "componente órfão: decidir remover ou ligar");
const pv = unionOf(cfg, "ParticleVariant");
add("D5", 'ParticleVariant contém "vinil"', /"vinil"/.test(pv), "lib/particles/config.ts anterior à variante Vinil");
add("D6", 'ParticleVariant contém "restaurante"', /"restaurante"/.test(pv), "lib/particles/config.ts anterior à variante Restaurante");
const cases = [...(art ?? "").matchAll(/case "([a-z]+)"/g)].map((m) => m[1]);
const variants = [...pv.matchAll(/"([a-z]+)"/g)].map((m) => m[1]);
add("D4", "artworkSvg tem um case para cada variante e fecho exaustivo", variants.length > 0 && variants.every((v) => cases.includes(v)) && /assertNever|default:/.test(art ?? ""), `faltam casos: ${variants.filter((v) => !cases.includes(v)).join(", ") || "(nenhum; falta default/assertNever)"}`);
add("R1", "/restaurante existe como página", !!resto, "falta apps/web/src/app/restaurante/page.tsx");
add("R2", "/rolote não é página e redirecciona 308 para /restaurante", !rolote && /source:\s*"\/rolote"[^}]*destination:\s*"\/restaurante"[^}]*permanent:\s*true/.test(nextCfg), "ver apps/web/next.config.ts e apps/web/src/app/rolote");
const pal = existsSync(join(root, "packages/design-tokens/src/palettes.ts")) ? readFileSync(join(root, "packages/design-tokens/src/palettes.ts"), "utf8") : "";
add("P1", "Paleta da Gráfica inclui #FF5A1F", /FF5A1F/i.test(pal), "packages/design-tokens/src/palettes.ts na paleta antiga");
add("S1", 'scripts.check usa "pnpm build" (não "pnpmbuild")', !/pnpmbuild/.test(readFileSync(join(root, "package.json"), "utf8")), "erro de escrita em package.json");

let bad = 0;
for (const c of checks) { if (!c.ok) bad++; console.log(`${c.ok ? "OK    " : "FALHA "} ${c.id.padEnd(6)} ${c.desc}${c.ok ? "" : `\n         → ${c.hint}`}`); }
console.log(`\n${checks.length - bad}/${checks.length} verificações OK`);
process.exitCode = bad ? 1 : 0;
