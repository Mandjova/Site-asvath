import { build } from "/opt/npm-tools/node_modules/esbuild/lib/main.js";
import fs from "node:fs"; import path from "node:path";
const web = "/home/claude/work/merged/ASVATH-SITE/apps/web/src", sh = "/home/claude/work/h/shims";
const alias = {
  "motion/react": `${sh}/motion-react.ts`, "next/navigation": `${sh}/next-navigation.ts`, "next/link": `${sh}/next-link.tsx`,
  "next/image": `${sh}/next-image.tsx`, "next/dynamic": `${sh}/next-dynamic.tsx`,
  "@/components/HeroStage": `${sh}/HeroStage.tsx`, "@/components/particles/ParticleField": `${sh}/ParticleField.tsx`,
  "@asvath/design-tokens": "/home/claude/work/merged/ASVATH-SITE/packages/design-tokens/src/index.ts",
  "@": web,
};
const aliasPlugin = { name: "alias", setup(b) {
  b.onResolve({ filter: /.*/ }, (a) => {
    for (const [k, v] of Object.entries(alias)) {
      if (a.path === k) return { path: v };
      if (k === "@" && a.path.startsWith("@/")) {
        const base = path.join(web, a.path.slice(2));
        const hit = ["", ".ts", ".tsx", "/index.ts", "/index.tsx"].map((e) => base + e).find((f) => fs.existsSync(f) && fs.statSync(f).isFile());
        if (hit) return { path: hit };
      }
    }
    // atalhos para ficheiros stubbed referenciados com o caminho @/...
    if (a.path === "./particles/ParticleField") return { path: `${sh}/ParticleField.tsx` };
    if (a.path === "./HeroStage") return { path: `${sh}/HeroStage.tsx` };
  });
  b.onResolve({ filter: /^@\/components\/(HeroStage|particles\/ParticleField)$/ }, (a) => ({ path: a.path.endsWith("HeroStage") ? `${sh}/HeroStage.tsx` : `${sh}/ParticleField.tsx` }));
}};
await build({
  entryPoints: ["/home/claude/work/h/entry.tsx"], bundle: true, outfile: "/home/claude/work/h/dist/app.js", format: "iife",
  jsx: "automatic", platform: "browser", nodePaths: ["/opt/npm-tools/node_modules"], plugins: [aliasPlugin], logLevel: "warning",
  define: { "process.env.NODE_ENV": '"development"', "process.env.NEXT_PUBLIC_SITE_URL": '"http://localhost"', "process.env.NEXT_PUBLIC_SUBMISSIONS_ENDPOINT": '""' },
});
// HTML + CSS reais do projecto, na mesma ordem do layout
const css = ["/home/claude/work/merged/ASVATH-SITE/packages/design-tokens/src/tokens.css", ...["base","layout","sections","form","motion","intro","transition","particles","units","areas","choreo","reveal-children","interact"].map((f) => `${web}/styles/${f}.css`)];
fs.mkdirSync("/home/claude/work/h/dist", { recursive: true });
fs.writeFileSync("/home/claude/work/h/dist/site.css", css.map((f) => fs.readFileSync(f, "utf8")).join("\n"));
const html = (p) => `<!doctype html><html lang="pt-PT"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="site.css"><style>:root{--font-display:Georgia;--font-body:system-ui;--font-mono:monospace}</style></head><body><div id="root"></div><script>window.__PATH__=${JSON.stringify(p)};if(/intro=skip/.test(location.search))document.documentElement.setAttribute("data-intro","skip");if(/intro=full/.test(location.search))document.documentElement.removeAttribute("data-intro");</script><script src="app.js"></script></body></html>`;
const inline = `(function(){var d=document.documentElement,q=location.search;if(/skip/.test(q))d.setAttribute("data-intro","skip");if(/lite/.test(q))d.setAttribute("data-intro","lite");if(matchMedia("(prefers-reduced-motion: reduce)").matches&&!/skip/.test(q))d.setAttribute("data-intro","calm");})();`;
const h = `<!doctype html><html lang="pt-PT"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="site.css"><style>:root{--font-display:Georgia;--font-body:system-ui;--font-mono:monospace}</style><script>${inline}</script></head><body><div id="root"></div><script src="app.js"></script></body></html>`;
fs.writeFileSync("/home/claude/work/h/dist/index.html", h);
console.log("build ok");
