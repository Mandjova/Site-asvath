import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { INTRO_DURATION_MS, INTRO_SCENES } from "./introTimeline.ts";

test("a abertura dura exatamente 5000 ms e as cenas são contíguas", () => {
  assert.equal(INTRO_DURATION_MS, 5000);
  assert.equal(INTRO_SCENES[0]?.start, 0);
  assert.equal(INTRO_SCENES[INTRO_SCENES.length - 1]?.end, 5000);
  for (let i = 1; i < INTRO_SCENES.length; i++) {
    assert.equal(INTRO_SCENES[i]?.start, INTRO_SCENES[i - 1]?.end, `corte ${i}`);
  }
});

test("ritmo de referência: impacto, 5 universos e assinatura (7 cenas)", () => {
  assert.deepEqual(INTRO_SCENES.map((s) => s.id), ["impact", "print", "care", "metal", "clean", "warm", "final"]);
  const ref: Array<[number, number]> = [[0, 600], [600, 1500], [1500, 2300], [2300, 3000], [3000, 3700], [3700, 4300], [4300, 5000]];
  assert.deepEqual(INTRO_SCENES.map((s) => [s.start, s.end]), ref);
});

test("no máximo ~1,5 cortes por segundo (abaixo do limiar de 3 flashes/s, WCAG 2.3.1)", () => {
  const cuts = INTRO_SCENES.length - 1;
  assert.ok(cuts / (INTRO_DURATION_MS / 1000) < 3);
});

test("styles/intro.css usa a mesma duração e as mesmas cenas", () => {
  const css = readFileSync(new URL("../styles/intro.css", import.meta.url), "utf8");
  assert.ok(css.includes(`${INTRO_DURATION_MS}ms`), "duração de vida 5000ms em falta no CSS");
  assert.ok(/prefers-reduced-motion: reduce/.test(css));
  for (const s of INTRO_SCENES) assert.ok(css.includes(`.s-${s.id}`), `cena ${s.id} sem estilos`);
});
