import test from "node:test";
import assert from "node:assert/strict";
import { allowsParallax, motionModeFor } from "./mode.ts";

const base = { reducedMotion: false, saveData: false, narrow: false, coarsePointer: false };

test("movimento reduzido tem prioridade sobre tudo", () => {
  assert.equal(motionModeFor({ ...base, reducedMotion: true, saveData: true }), "none");
});
test("equipamento fraco ou poupança de dados dá lite", () => {
  assert.equal(motionModeFor({ ...base, saveData: true }), "lite");
  assert.equal(motionModeFor({ ...base, deviceMemory: 2 }), "lite");
  assert.equal(motionModeFor({ ...base, cores: 2 }), "lite");
});
test("telemóvel (estreito e táctil) dá lite; estreito com rato mantém full", () => {
  assert.equal(motionModeFor({ ...base, narrow: true, coarsePointer: true }), "lite");
  assert.equal(motionModeFor({ ...base, narrow: true }), "full");
});
test("equipamento normal dá full e só full permite parallax", () => {
  assert.equal(motionModeFor({ ...base, deviceMemory: 8, cores: 8 }), "full");
  assert.equal(allowsParallax("full"), true);
  assert.equal(allowsParallax("lite"), false);
  assert.equal(allowsParallax("none"), false);
});
