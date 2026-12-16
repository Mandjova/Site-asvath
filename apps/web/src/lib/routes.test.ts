import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { units } from "./units.ts";

const root = new URL("../../", import.meta.url);

test("Restaurante é o universo aprovado e Rolote já não existe como unidade nem como página", () => {
  assert.ok(units.some((u) => u.id === "restaurante"));
  assert.ok(!units.some((u) => (u.id as string) === "rolote"));
  assert.ok(existsSync(new URL("src/app/restaurante/page.tsx", root)));
  assert.ok(!existsSync(new URL("src/app/rolote/page.tsx", root)), "/rolote não pode ser uma página");
});

test("/rolote redirecciona de forma permanente para /restaurante", async () => {
  const cfg = await readFile(new URL("next.config.ts", root), "utf8");
  assert.match(cfg, /source:\s*"\/rolote",\s*destination:\s*"\/restaurante",\s*permanent:\s*true/);
});

test("sitemap tem /restaurante e não tem /rolote", async () => {
  const s = await readFile(new URL("src/app/sitemap.ts", root), "utf8");
  assert.ok(s.includes('"/restaurante"') && !s.includes("rolote"));
});

test("nenhuma ligação interna aponta para /rolote (só a redirecção o menciona)", async () => {
  const { readdir } = await import("node:fs/promises");
  const hits: string[] = [];
  async function walk(dir: URL) {
    for (const e of await readdir(dir, { withFileTypes: true })) {
      const u = new URL(e.name + (e.isDirectory() ? "/" : ""), dir);
      if (e.isDirectory()) await walk(u);
      else if (/\.(tsx?|css|md)$/.test(e.name) && !e.name.endsWith(".test.ts") && (await readFile(u, "utf8")).includes("/rolote")) hits.push(e.name);
    }
  }
  await walk(new URL("src/", root));
  assert.deepEqual(hits, []);
});
