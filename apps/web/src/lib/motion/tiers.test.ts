import test from "node:test";
import assert from "node:assert/strict";
import { TIER_DELAY_MS, tierDelay } from "./tiers.ts";

test("a cascata respeita a hierarquia visual (ordem estritamente crescente)", () => {
  const order = ["label", "title", "media", "text", "cta", "deco"] as const;
  for (let i = 1; i < order.length; i++) assert.ok(TIER_DELAY_MS[order[i]!] > TIER_DELAY_MS[order[i - 1]!], order[i]);
});
test("os degraus são menores do que o movimento mais curto (0,5 s): há sempre sobreposição", () => {
  const steps = Object.values(TIER_DELAY_MS).sort((a, b) => a - b);
  for (let i = 1; i < steps.length; i++) assert.ok(steps[i]! - steps[i - 1]! < 500);
});
test("sem tier não há atraso", () => assert.equal(tierDelay(undefined), 0));
