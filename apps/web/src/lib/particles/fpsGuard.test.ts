import test from "node:test";
import assert from "node:assert/strict";
import { createFpsGuard } from "./fpsGuard.ts";

/** Corre `frames` frames a `ms` ms cada, a partir de t0; devolve o tempo final. */
function run(g: ReturnType<typeof createFpsGuard>, frames: number, ms: number, t0 = 0): number {
  let t = t0;
  for (let i = 0; i < frames; i++) { g.tick(t); t += ms; }
  return t;
}

test("60 fps estaveis: nao dispara", () => {
  let slow = 0;
  const g = createFpsGuard({ warmup: 10, sample: 20, slowMs: 30, onSlow: () => slow++ });
  run(g, 200, 16.7);
  assert.equal(slow, 0);
});
test("aparelho lento (50 ms/frame): dispara uma so vez, depois do aquecimento e da amostra", () => {
  let slow = 0;
  const g = createFpsGuard({ warmup: 10, sample: 20, slowMs: 30, onSlow: () => slow++ });
  run(g, 20, 50); // 1 (referencia) + 10 aquecimento + 9 amostras: ainda nao decide
  assert.equal(slow, 0);
  run(g, 200, 50, 5000);
  assert.equal(slow, 1);
});
test("o aquecimento nao conta: frames lentos iniciais (shaders) seguidos de 60 fps nao disparam", () => {
  let slow = 0;
  const g = createFpsGuard({ warmup: 10, sample: 20, slowMs: 30, onSlow: () => slow++ });
  const t = run(g, 11, 120); // referencia + 10 frames de aquecimento lentos
  run(g, 100, 16.7, t);
  assert.equal(slow, 0);
});
test("pausas longas (aba em segundo plano) reiniciam a medicao em vez de contar como lentidao", () => {
  let slow = 0;
  const g = createFpsGuard({ warmup: 10, sample: 20, slowMs: 30, gapMs: 250, onSlow: () => slow++ });
  let t = run(g, 25, 16.7);
  t += 10_000; // aba escondida
  run(g, 200, 16.7, t);
  assert.equal(slow, 0);
});
test("reset() esquece a medicao", () => {
  let slow = 0;
  const g = createFpsGuard({ warmup: 2, sample: 5, slowMs: 30, onSlow: () => slow++ });
  run(g, 5, 50);
  g.reset();
  run(g, 6, 50, 1000); // 1 referencia + 2 aquecimento + 3 amostras < 5: ainda nao decide
  assert.equal(slow, 0);
});
