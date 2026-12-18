// Verificação estática da Fase 2 (offline, sem dependências): rotas, links, cores, movimento, dados proibidos.
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join, dirname, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let failures = 0;
const ok = (m) => console.log(`  OK   ${m}`);
const fail = (m) => { failures++; console.error(`  FAIL ${m}`); };
const check = (c, m) => (c ? ok(m) : fail(m));
const walk = (d, out = []) => { for (const n of readdirSync(d)) { if (["node_modules", ".next", ".git"].includes(n)) continue; const p = join(d, n); statSync(p).isDirectory() ? walk(p, out) : out.push(p); } return out; };
const read = (f) => readFileSync(f, "utf8");
const web = join(root, "apps/web"), admin = join(root, "apps/admin");

console.log("Rotas e links internos (web)");
const pageFiles = walk(join(web, "src/app")).filter((f) => /page\.tsx$/.test(f));
const routes = new Set(pageFiles.map((f) => "/" + relative(join(web, "src/app"), dirname(f)).replace(/\\/g, "/")).map((r) => (r === "/." ? "/" : r)));
check(["/", "/sobre", "/areas", "/grafica", "/vinil", "/farmacia", "/serralharia", "/restaurante", "/higienizacao", "/portfolio", "/contactos"].every((r) => routes.has(r)), `rotas obrigatórias presentes (${[...routes].join(", ")})`);
const srcFiles = walk(join(web, "src")).filter((f) => /\.(tsx?|ts)$/.test(f) && !/\.test\./.test(f));
const hrefs = new Set();
for (const f of srcFiles) {
  const t = read(f);
  for (const m of t.matchAll(/(?:href|path)[=:]\s*[{"'`]*\s*["'`](\/[^"'`$ ]*)["'`]/g)) hrefs.add(m[1]);
  for (const m of t.matchAll(/\/contactos\?modalidade=orcamento/g)) hrefs.add("/contactos");
}
const bad = [...hrefs].filter((h) => { const p = h.split("#")[0].split("?")[0] || "/"; return !routes.has(p) && !/^\/(brand|api|sitemap|robots)/.test(p) && !p.startsWith("/portfolio/"); });
check(bad.length === 0, `links internos válidos (${hrefs.size} verificados)${bad.length ? ": " + bad.join(", ") : ""}`);
check(pageFiles.every((f) => /export const metadata/.test(read(f)) || /not-found/.test(f)), "todas as páginas do site exportam metadata (SEO)");
check(existsSync(join(web, "src/app/sitemap.ts")) && existsSync(join(web, "src/app/robots.ts")), "sitemap.ts e robots.ts presentes");
check(existsSync(join(web, "src/app/not-found.tsx")) && existsSync(join(web, "src/app/error.tsx")) && existsSync(join(web, "src/app/loading.tsx")), "estados 404, erro e carregamento presentes");

console.log("Cores: apenas HEX oficiais");
const official = new Set(["#101010", "#C6A15B", "#F4F0E7", "#77746D", "#171717", "#F04B35", "#F2C94D", "#F5F1E8", "#123B35", "#78B9A5", "#E9F2ED", "#FFFFFF", "#20252B", "#D77931", "#9CA5AC", "#E8E7E2", "#6D1E21", "#F0A62B", "#F5E6C7", "#25201C", "#123B4A", "#39AAA8", "#DDF1EE"].map((h) => h.toUpperCase()));
const colorFiles = [...walk(join(web, "src")), ...walk(join(admin, "src")), join(root, "packages/design-tokens/src/tokens.css")].filter((f) => /\.(css|tsx?)$/.test(f) && !/\.test\./.test(f));
const stray = [];
for (const f of colorFiles) for (const m of read(f).matchAll(/#[0-9a-fA-F]{3,8}\b/g)) { if (/^#\d+$/.test(m[0]) && m[0].length < 7) continue; if (!official.has(m[0].toUpperCase())) stray.push(`${relative(root, f)}: ${m[0]}`); }
check(stray.length === 0, `todos os HEX usados são oficiais${stray.length ? ": " + stray.slice(0, 6).join("; ") : ""}`);
// As identidades dos universos só podem ser usadas diretamente nos ficheiros de universos (D3-R1).
const scoped = /--(farm|serr|rol|hig)-/;
const leaks = [...walk(join(web, "src")), ...walk(join(admin, "src"))].filter((f) => /\.(css|tsx?)$/.test(f) && !/(intro\.css|units\.css|UnitArt\.tsx|PageTransitions\.tsx)$/.test(f) && scoped.test(read(f)));
check(leaks.length === 0, `variáveis --farm/--serr/--rol/--hig só em intro.css, units.css, UnitArt.tsx e PageTransitions.tsx${leaks.length ? ": " + leaks.map((f) => relative(root, f)).join(", ") : ""}`);

console.log("Movimento e acessibilidade (estático)");
check(/prefers-reduced-motion: reduce/.test(read(join(web, "src/styles/motion.css"))), "web: bloco prefers-reduced-motion presente");
check(/prefers-reduced-motion: reduce/.test(read(join(admin, "src/styles/admin.css"))), "admin: bloco prefers-reduced-motion presente");
check(/prefers-reduced-motion/.test(read(join(web, "src/components/Reveal.tsx"))) && /prefers-reduced-motion/.test(read(join(web, "src/components/HeroStage.tsx"))) && /prefers-reduced-motion/.test(read(join(web, "src/styles/intro.css"))), "Reveal, HeroStage e abertura (CSS + script do layout) respeitam prefers-reduced-motion");
check(/hover: hover\) and \(pointer: fine/.test(read(join(web, "src/components/HeroStage.tsx"))), "parallax só com rato (hover + pointer fino)");
check(/Saltar introdução/.test(read(join(web, "src/components/Intro.tsx"))) && /Escape/.test(read(join(web, "src/components/Intro.tsx"))), "abertura: botão «Saltar introdução» e tecla Escape");
check(/data-intro/.test(read(join(web, "src/app/layout.tsx"))) && /prefers-reduced-motion/.test(read(join(web, "src/app/layout.tsx"))) && /deviceMemory/.test(read(join(web, "src/app/layout.tsx"))), "layout decide abertura (skip / lite) antes da pintura");
check(/prefers-reduced-motion/.test(read(join(web, "src/components/PageTransitions.tsx"))) && /SAFETY_MS/.test(read(join(web, "src/components/PageTransitions.tsx"))), "transições: respeitam movimento reduzido e têm temporizador de segurança");
check(!/infinite/.test(read(join(web, "src/styles/motion.css")).replace(/animation-iteration-count: 1 !important/g, "")) || /loading-bar/.test(read(join(web, "src/styles/sections.css"))), "sem animações infinitas além do indicador de carregamento");

console.log("Separação das aplicações e segurança");
check(/noindex, nofollow/.test(read(join(admin, "next.config.ts"))) && /index: false/.test(read(join(admin, "src/app/layout.tsx"))), "admin: noindex em cabeçalho e metadata");
check(!/NEXT_PUBLIC_SUBMISSIONS_ENDPOINT/.test(srcFiles.filter((f) => !/transport\.ts$/.test(f)).map(read).join("\n")), "endpoint do formulário lido apenas em transport.ts");
const apiImportsAdmin = srcFiles.filter((f) => /admin/.test(read(f)) && /from ["']@asvath\/admin/.test(read(f)));
check(apiImportsAdmin.length === 0, "web não importa código da aplicação administrativa");

console.log("Dados proibidos e âmbito (D3)");
const allSrc = [...walk(join(web, "src")), ...walk(join(admin, "src"))].filter((f) => /\.(tsx?|css)$/.test(f) && !/\.test\./.test(f));
const text = allSrc.map(read).join("\n");
const NIF = new RegExp("50011" + "25664"); // construído por partes para não gravar o NIF no repositório
check(!NIF.test(text), "sem NIF");
check(!/\bIBAN\b|\bNIB\b|coordenadas banc/i.test(text.replace(/dados banc[^\n]*/gi, "")), "sem dados bancários");
const unitFiles = ["src/lib/units.ts", "src/components/UnitPage.tsx", "src/components/UnitTiles.tsx", "src/components/UnitArt.tsx", ...["farmacia", "serralharia", "restaurante", "higienizacao"].map((u) => `src/app/${u}/page.tsx`)].map((f) => join(web, f));
check(unitFiles.every(existsSync), "quatro páginas de universos e componentes presentes (D3-R1)");
const unitText = unitFiles.filter(existsSync).map(read).join("\n");
check(!/\d[\d.,]*\s*(Kz|AOA|€|\$)/.test(unitText), "páginas dos universos sem preços");
check(!/certifica|licen[çc]a|testemunho|garantia|l[ií]der|melhor|anos de experi|premiad|\d+\s*%/i.test(unitText), "páginas dos universos sem certificações, testemunhos, garantias ou promessas");
check(/Por publicar/.test(unitText) && /em prepara[çc][ãa]o/i.test(unitText), "conteúdo não validado assinalado («Por publicar», «em preparação»)");
check(!/24 ?horas|24 ?h\b/i.test(text), "sem prazo de 24 h prometido (não confirmado)");
check(!/wa\.me\/244930744474/.test(text), "WhatsApp só no número confirmado");
check(!/localStorage/.test(text), "sem localStorage (apenas sessionStorage para a abertura)");
check(!walk(root).some((f) => /catalogo\.pdf$/i.test(f)), "catalogo.pdf ausente");
const pub = existsSync(join(web, "public")) ? walk(join(web, "public")).map((f) => relative(join(web, "public"), f).replace(/\\/g, "/")) : [];
check(pub.length === 2 && pub.includes("brand/asvath-logo.png") && pub.includes("brand/asvath-logo-claro.png"), `public/ contém apenas o logótipo confirmado (D5), em PNG transparente (versão original e versão para fundo escuro): ${pub.join(", ")}`);

console.log("Dependências (lista explícita de aprovadas; qualquer outra falha)");
// Aprovadas em 03/12/2026 (docs/DEPENDENCIES_PREFLIGHT.md). Versões fixas, sem intervalos.
// Alterar esta lista exige decisão registada em docs/DECISIONS.md.
const APPROVED_WEB_EXTRA = { motion: "14.14.0", three: "0.187.0" };
const APPROVED_WEB_DEV_EXTRA = { "@types/three": "0.187.0" };
const BASE_DEPS = { "@asvath/design-tokens": "workspace:*", next: "^15.1.0", react: "^19.0.0", "react-dom": "^19.0.0" };
const BASE_DEV = { "@eslint/eslintrc": "^3.2.0", "@types/node": "^22.10.0", "@types/react": "^19.0.0", "@types/react-dom": "^19.0.0", eslint: "^9.16.0", "eslint-config-next": "^15.1.0", typescript: "^5.6.3" };
const expected = {
  "apps/web": { dependencies: { ...BASE_DEPS, ...APPROVED_WEB_EXTRA }, devDependencies: { ...BASE_DEV, ...APPROVED_WEB_DEV_EXTRA } },
  "apps/admin": { dependencies: BASE_DEPS, devDependencies: BASE_DEV }, // admin: nenhuma dependência nova (separação das aplicações)
};
const sortJson = (o) => JSON.stringify(Object.fromEntries(Object.entries(o ?? {}).sort(([a], [b]) => a.localeCompare(b))));
const lock = read(join(root, "pnpm-lock.yaml"));
// Lê o bloco `importers:` do pnpm-lock (v9): { "apps/web": { dependencies: { nome: {specifier, version} } } }
function lockImporter(key) {
  const out = { dependencies: {}, devDependencies: {} };
  const lines = lock.split(/\r?\n/);
  const i0 = lines.findIndex((l) => l === `  ${key}:`);
  if (i0 < 0) return null;
  let section = null, name = null;
  for (let i = i0 + 1; i < lines.length; i++) {
    const l = lines[i];
    if (/^ {2}\S/.test(l) || /^\S/.test(l)) break;
    let m;
    if ((m = /^ {4}(dependencies|devDependencies):$/.exec(l))) { section = m[1]; continue; }
    if ((m = /^ {6}'?([^':]+)'?:$/.exec(l)) && section) { name = m[1]; out[section][name] = {}; continue; }
    if ((m = /^ {8}(specifier|version): (.+)$/.exec(l)) && section && name) out[section][name][m[1]] = m[2].replace(/^'|'$/g, "");
  }
  return out;
}
for (const [dir, exp] of Object.entries(expected)) {
  const j = JSON.parse(read(join(root, dir, "package.json")));
  for (const kind of ["dependencies", "devDependencies"]) {
    const got = sortJson(j[kind]), want = sortJson(exp[kind]);
    const extra = Object.keys(j[kind] ?? {}).filter((n) => !(n in exp[kind]));
    const missing = Object.keys(exp[kind]).filter((n) => !(n in (j[kind] ?? {})));
    const wrong = Object.keys(exp[kind]).filter((n) => n in (j[kind] ?? {}) && j[kind][n] !== exp[kind][n]);
    check(got === want, `${dir}: ${kind} = lista aprovada${extra.length ? ` | NÃO AUTORIZADAS: ${extra.join(", ")}` : ""}${missing.length ? ` | em falta: ${missing.join(", ")}` : ""}${wrong.length ? ` | versão diferente: ${wrong.map((n) => `${n}@${j[kind][n]}`).join(", ")}` : ""}`);
  }
  check(!["peerDependencies", "optionalDependencies"].some((k) => j[k] && Object.keys(j[k]).length), `${dir}: sem peer/optionalDependencies não revistas`);
  // Lockfile: specifier e versão resolvida coincidem com o manifesto
  const li = lockImporter(dir);
  check(!!li, `${dir}: importer presente em pnpm-lock.yaml`);
  if (li) for (const kind of ["dependencies", "devDependencies"]) {
    const drift = [...Object.entries(j[kind] ?? {})].filter(([n, spec]) => li[kind][n]?.specifier !== spec).map(([n]) => n);
    const lockExtra = Object.keys(li[kind]).filter((n) => !(n in (j[kind] ?? {})));
    check(drift.length === 0 && lockExtra.length === 0, `${dir}: lockfile (${kind}) coincide com o manifesto${drift.length ? ` | diferem: ${drift.join(", ")}` : ""}${lockExtra.length ? ` | só no lockfile: ${lockExtra.join(", ")}` : ""}`);
  }
}
// Versões aprovadas: exatas no manifesto, no lockfile e instaladas
{
  const li = lockImporter("apps/web");
  const wj = JSON.parse(read(join(web, "package.json")));
  for (const [kind, set] of [["dependencies", APPROVED_WEB_EXTRA], ["devDependencies", APPROVED_WEB_DEV_EXTRA]]) {
    for (const [n, v] of Object.entries(set)) {
      check(/^\d+\.\d+\.\d+$/.test(wj[kind]?.[n] ?? ""), `${n}: versão fixa (sem ^ ou ~) no manifesto (${wj[kind]?.[n]})`);
      check(li?.[kind][n]?.version?.startsWith(v) && li[kind][n].specifier === v, `${n}@${v}: lockfile resolve exatamente ${v} (${li?.[kind][n]?.version ?? "ausente"})`);
      const inst = join(web, "node_modules", n, "package.json");
      if (existsSync(inst)) check(JSON.parse(read(inst)).version === v, `${n}: versão instalada = ${v}`);
      else console.log(`  INFO ${n}: node_modules ausente (instalação não verificada; correr pnpm install)`);
    }
  }
  // A linha @types/three deve acompanhar a linha three
  check(APPROVED_WEB_DEV_EXTRA["@types/three"].split(".").slice(0, 2).join(".") === APPROVED_WEB_EXTRA.three.split(".").slice(0, 2).join("."), "@types/three na mesma linha (major.minor) de three");
}
// Separação: motion/three só no web; nada no admin nem nos pacotes partilhados
for (const f of [...walk(join(admin, "src")), ...walk(join(root, "packages")).filter((f) => !f.includes("node_modules"))].filter((f) => /\.(tsx?|mjs|json)$/.test(f))) {
  if (/from [\"']((motion|three)(\/|[\"'])|framer-motion)/.test(read(f)) || /"(motion|three|framer-motion|@types\/three)"/.test(read(f))) fail(`${relative(root, f)}: motion/three fora de apps/web`);
}
ok("motion/three/framer-motion não aparecem em apps/admin nem em packages/");
// Importar three só de three/webgpu e three/tsl nos efeitos de partículas (builds distintas)
{
  const bareThree = srcFiles.filter((f) => /from [\"']three[\"']/.test(read(f)));
  check(bareThree.length === 0, `web: sem import de "three" (só three/webgpu e three/tsl)${bareThree.length ? ": " + bareThree.map((f) => relative(root, f)).join(", ") : ""}`);
  const fm = srcFiles.filter((f) => /framer-motion|@react-three\//.test(read(f)));
  check(fm.length === 0, "web: sem framer-motion nem @react-three/*");
}

console.log("Motion.dev e partículas Three.js/TSL (implementação, fallbacks, limpeza)");
{
  const src = (rel) => read(join(web, "src", rel));
  const has = (rel, re, msg) => check(re.test(src(rel)), `${rel}: ${msg}`);
  has("components/MotionProvider.tsx", /LazyMotion[\s\S]*domAnimation[\s\S]*reducedMotion="user"/, "LazyMotion + MotionConfig reducedMotion=\"user\"");
  has("components/SiteShell.tsx", /MotionProvider/, "usa MotionProvider");
  has("components/Reveal.tsx", /from "motion\/react"[\s\S]*animate[\s\S]*inView|inView[\s\S]*animate/, "Reveal usa Motion (animate + inView)");
  has("components/HeroStage.tsx", /useScroll[\s\S]*useSpring/, "HeroStage usa useScroll + useSpring");
  has("components/PageTransitions.tsx", /import \{ animate \} from "motion\/react"/, "transições usam Motion animate");
  has("components/particles/tsl.ts", /import\("three\/webgpu"\)[\s\S]*import\("three\/tsl"\)/, "importa three/webgpu e three/tsl dinamicamente");
  has("components/particles/tsl.ts", /forceWebGL/, "fallback WebGL 2 pelo mesmo renderer (forceWebGL)");
  has("components/particles/tsl.ts", /positionNode[\s\S]*colorNode[\s\S]*opacityNode/, "movimento em TSL (positionNode/colorNode/opacityNode)");
  has("components/particles/tsl.ts", /geometry\??\.dispose\(\)[\s\S]*material\??\.dispose\(\)[\s\S]*renderer\.dispose\(\)/, "dispose de geometria, material e renderer");
  has("components/particles/canvas2d.ts", /getContext\("2d"\)/, "fallback Canvas 2D");
  has("components/particles/ParticleField.tsx", /prefers-reduced-motion/, "respeita prefers-reduced-motion");
  has("components/particles/ParticleField.tsx", /ssr: false/, "renderer carregado só no cliente (ssr: false)");
  has("components/particles/ParticleField.tsx", /StaticComposition/, "composição SVG estática como fallback final");
  has("components/particles/ParticleField.tsx", /aria-hidden="true"/, "decorativo (aria-hidden)");
  has("components/particles/ParticleCanvas.tsx", /IntersectionObserver[\s\S]*visibilitychange/, "pausa fora de vista e com o separador oculto");
  has("components/particles/ParticleCanvas.tsx", /cleanups\.forEach[\s\S]*renderer\?\.dispose\(\)/, "limpeza completa ao desmontar");
  has("components/particles/ParticleCanvas.tsx", /webglcontextlost/, "trata perda de contexto WebGL");
  has("styles/particles.css", /pointer-events: none/, "campo de partículas não interceta eventos");
  has("styles/particles.css", /prefers-reduced-motion/, "CSS respeita movimento reduzido");
  // Cadeia de fallback determinística: o renderer recebe o backend pedido e rejeita outro resultado
  has("components/particles/tsl.ts", /tslPlan\(requested\)[\s\S]*forceWebGL: plan\.forceWebGL/, "forceWebGL decidido pelo plano do backend pedido");
  has("components/particles/tsl.ts", /actual !== plan\.accepts[\s\S]*throw/, "rejeita backend diferente do pedido (sem fallback silencioso do three)");
  has("components/particles/tsl.ts", /catch \(e\) \{[\s\S]*release\(\);[\s\S]*throw e/, "liberta os recursos da tentativa falhada antes de a cadeia seguir");
  has("components/particles/tsl.ts", /ignore\(renderer\.dispose\(\)\)[\s\S]*ignore\(renderer\.setAnimationLoop\(null\)\)|ignore\(renderer\.setAnimationLoop\(null\)\)[\s\S]*ignore\(renderer\.dispose\(\)\)/, "trata as promessas assíncronas de dispose/setAnimationLoop (rejeitam se init falhou)");
  has("components/particles/ParticleCanvas.tsx", /make\(canvas, layout, \{ palette, dpr, backend,/, "transmite o backend pedido ao renderer");
  has("components/particles/ParticleCanvas.tsx", /failed = true/, "degradação dispara uma só vez por tentativa");
  // Transições: nunca bloquear a navegação, nunca duplicá-la, limpar sempre
  has("components/PageTransitions.tsx", /const safety = window\.setTimeout\(\(\) => settle\(true\), SAFETY_MS\)/, "temporizador de segurança via settle()");
  has("components/PageTransitions.tsx", /hardNavigateIfNeeded && !atTarget\(\)\) window\.location\.assign\(href\)/, "navegação clássica só se o destino ainda não foi alcançado");
  has("components/PageTransitions.tsx", /if \(!pushed\) settle\(true\)/, "falha antes de router.push → navegação clássica");
  has("components/PageTransitions.tsx", /window\.clearTimeout\(safety\)/, "temporizador sempre limpo");
  has("components/PageTransitions.tsx", /if \(busy\.current\) return;[\s\S]{0,160}e\.preventDefault\(\)/, "clique durante a transição não é engolido");
  const staticHtml = read(join(web, "src/components/particles/ParticleField.tsx"));
  check(!/from "three/.test(staticHtml) && !/from "three/.test(read(join(web, "src/components/particles/ParticleCanvas.tsx"))), "three não é importado estaticamente (só import() dinâmico em tsl.ts)");
  const users = srcFiles.filter((f) => /<ParticleField/.test(read(f))).map((f) => relative(root, f));
  check(users.length >= 4, `ParticleField ligado a heroes (${users.length} ficheiros)`);
}

console.log(failures ? `\n${failures} verificação(ões) falharam.` : "\nTodas as verificações estáticas passaram.");
process.exit(failures ? 1 : 0);
