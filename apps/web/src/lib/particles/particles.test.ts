import test from "node:test";
import assert from "node:assert/strict";
import { PARTICLE_VARIANTS, introDelayMs, nextBackend, paletteFor, particleLoadWaitMs, pickBackend, remainingIntroDelayMs, tierFor, tslPlan } from "./config.ts";
import type { Capabilities } from "./config.ts";
import { palettes } from "../../../../../packages/design-tokens/src/palettes.ts";
import { buildLayout } from "./layouts.ts";
import { particleAt } from "./simulate.ts";
import type { SimState } from "./simulate.ts";

const good: Capabilities = { reducedMotion: false, saveData: false, deviceMemory: 8, cores: 8, narrow: false, hasWebGPU: true, hasWebGL2: true, hasCanvas2D: true };
const OFFICIAL = new Set(["#101010", "#C6A15B", "#F4F0E7", "#77746D", "#171717", "#F04B35", "#F2C94D", "#F5F1E8", "#123B35", "#78B9A5", "#E9F2ED", "#FFFFFF", "#20252B", "#D77931", "#9CA5AC", "#E8E7E2", "#6D1E21", "#F0A62B", "#F5E6C7", "#25201C", "#123B4A", "#39AAA8", "#DDF1EE"]);

test("backend: cadeia webgpu → webgl2 → canvas2d → static", () => {
  assert.equal(pickBackend(good), "webgpu");
  assert.equal(pickBackend({ ...good, hasWebGPU: false }), "webgl2");
  assert.equal(pickBackend({ ...good, hasWebGPU: false, hasWebGL2: false }), "canvas2d");
  assert.equal(pickBackend({ ...good, hasWebGPU: false, hasWebGL2: false, hasCanvas2D: false }), "static");
});
test("backend: movimento reduzido e equipamento limitado → estático", () => {
  assert.equal(pickBackend({ ...good, reducedMotion: true }), "static");
  assert.equal(pickBackend({ ...good, saveData: true }), "static");
  assert.equal(pickBackend({ ...good, deviceMemory: 2 }), "static");
  assert.equal(pickBackend({ ...good, cores: 2 }), "static");
});
test("degradação em execução termina sempre em static", () => {
  assert.equal(nextBackend("webgpu"), "webgl2");
  assert.equal(nextBackend("webgl2"), "canvas2d");
  assert.equal(nextBackend("canvas2d"), "static");
  assert.equal(nextBackend("static"), "static");
});
test("classes de dispositivo", () => {
  assert.equal(tierFor({ saveData: false, deviceMemory: 8, cores: 8, narrow: false }), "high");
  assert.equal(tierFor({ saveData: false, deviceMemory: 8, cores: 8, narrow: true }), "mid");
  assert.equal(tierFor({ saveData: false, deviceMemory: 4, cores: 8, narrow: false }), "mid");
  assert.equal(tierFor({ saveData: true, narrow: false }), "low");
});
test("atraso de montagem acompanha a abertura", () => {
  assert.equal(introDelayMs("skip"), 0);
  assert.equal(introDelayMs("lite"), 1500);
  assert.equal(introDelayMs(undefined), 4300);
});
test("paletas das partículas só usam HEX oficiais", () => {
  for (const v of PARTICLE_VARIANTS) { const p = paletteFor(v, palettes); assert.equal(p.length, 4); for (const h of p) assert.ok(OFFICIAL.has(h.toUpperCase()), `${v}: ${h}`); }
});
test("layouts: determinísticos, finitos, limitados e com o número pedido", () => {
  for (const v of PARTICLE_VARIANTS) {
    const a = buildLayout(v, 600), b = buildLayout(v, 600);
    assert.equal(a.count, 600);
    assert.deepEqual(Array.from(a.home), Array.from(b.home), `${v} determinístico`);
    for (const arr of [a.home, a.scatter, a.seed]) for (const n of arr) assert.ok(Number.isFinite(n));
    for (let i = 0; i < 600; i++) { assert.ok(Math.abs(a.home[i * 3]!) <= 1.05 && Math.abs(a.home[i * 3 + 1]!) <= 1.05, `${v} fora de limites`); assert.ok(a.seed[i * 4 + 1]! > 0 && a.seed[i * 4 + 1]! <= 1); }
  }
});
test("layouts: variantes diferentes produzem composições diferentes", () => {
  const sigs = new Set(PARTICLE_VARIANTS.map((v) => Array.from(buildLayout(v, 300).home.slice(0, 30)).join(",")));
  assert.equal(sigs.size, PARTICLE_VARIANTS.length);
});
const st = (o: Partial<SimState> = {}): SimState => ({ assemble: 1, time: 0, aspect: 1.6, centerX: 0, pointerX: 9, pointerY: 9, pointerStrength: 0, ...o });
test("simulação: assemble=1 fica perto da composição; assemble=0 perto da dispersão", () => {
  const l = buildLayout("grafica", 200), o = [0, 0, 0, 0];
  let dHome = 0, dScatter = 0;
  for (let i = 0; i < 200; i++) {
    particleAt(l, i, st({ assemble: 1 }), o); dHome += Math.hypot(o[0]! - l.home[i * 3]!, o[1]! - l.home[i * 3 + 1]!);
    particleAt(l, i, st({ assemble: 0 }), o); dScatter += Math.hypot(o[0]! - l.scatter[i * 3]! * 1.6 * 1.1, o[1]! - l.scatter[i * 3 + 1]! * 1.2);
  }
  assert.ok(dHome / 200 < 0.06, `média ${dHome / 200}`);
  assert.ok(dScatter / 200 < 0.06, `média ${dScatter / 200}`);
});
test("simulação: rato repele; sem força não há efeito; saída sempre finita", () => {
  const l = buildLayout("corporate", 100), a = [0, 0, 0, 0], b = [0, 0, 0, 0];
  particleAt(l, 3, st(), a);
  particleAt(l, 3, st({ pointerX: a[0]! + 0.01, pointerY: a[1]!, pointerStrength: 1 }), b);
  assert.ok(Math.hypot(b[0]! - a[0]!, b[1]! - a[1]!) > 0.02, "deve afastar-se do rato");
  particleAt(l, 3, st({ pointerX: a[0]!, pointerY: a[1]!, pointerStrength: 0 }), b);
  assert.ok(Math.abs(b[0]! - a[0]!) < 1e-9);
  for (let i = 0; i < 100; i++) { particleAt(l, i, st({ assemble: i / 100, time: i, pointerStrength: 1 }), a); for (const n of a) assert.ok(Number.isFinite(n)); assert.ok(a[2]! >= 0 && a[2]! <= 1.01); }
});
test("plano TSL: webgl2 força WebGL e nunca pede adaptador; webgpu exige adaptador e só aceita webgpu", () => {
  assert.deepEqual(tslPlan("webgl2"), { forceWebGL: true, needsAdapter: false, accepts: "webgl2" });
  assert.deepEqual(tslPlan("webgpu"), { forceWebGL: false, needsAdapter: true, accepts: "webgpu" });
});
test("cadeia completa: cada falha leva ao backend seguinte com o plano certo, até static", () => {
  let b = pickBackend(good);
  const seen: string[] = [];
  while (b !== "static") { seen.push(b === "canvas2d" ? b : `${b}:force=${tslPlan(b).forceWebGL}`); b = nextBackend(b); }
  assert.deepEqual(seen, ["webgpu:force=false", "webgl2:force=true", "canvas2d"]);
});

test("telemovel (estreito + tactil) usa Canvas2D em vez do Three.js; tablet e PC mantem o renderer GPU", () => {
  assert.equal(pickBackend({ ...good, narrow: true, coarse: true }), "canvas2d");
  assert.equal(pickBackend({ ...good, narrow: true, coarse: true, hasCanvas2D: false }), "static");
  assert.equal(pickBackend({ ...good, narrow: false, coarse: true }), "webgpu", "tablet largo");
  assert.equal(pickBackend({ ...good, narrow: true, coarse: false }), "webgpu", "janela estreita com rato");
  assert.equal(pickBackend({ ...good, narrow: true, coarse: true, deviceMemory: 2 }), "static", "low continua estatico");
});
test("o atraso da montagem desconta o tempo ja decorrido; nunca e negativo", () => {
  assert.equal(remainingIntroDelayMs(undefined, 1000), 3300);
  assert.equal(remainingIntroDelayMs(undefined, 9000), 0);
  assert.equal(remainingIntroDelayMs("skip", 0), 0);
  assert.equal(remainingIntroDelayMs("lite", 500), 1000);
});
test("o descarregamento do renderer espera pela abertura (margem 0,9 s) e arranca logo sem abertura", () => {
  assert.equal(particleLoadWaitMs(undefined, 0), 3400);
  assert.equal(particleLoadWaitMs(undefined, 3500), 0);
  assert.equal(particleLoadWaitMs("skip", 0), 0);
  assert.equal(particleLoadWaitMs("lite", 0), 600);
});
