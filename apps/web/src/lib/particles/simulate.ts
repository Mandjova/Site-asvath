import type { Layout } from "./layouts";

/**
 * Modelo de movimento ÚNICO. O shader TSL (renderers/tsl.ts) implementa a mesma fórmula na GPU;
 * o fallback Canvas 2D e os testes usam esta versão em CPU. Espaço mundo: altura [-1,1], largura [-aspect, aspect].
 */
export interface SimState {
  /** Montagem 0 (disperso) → 1 (composição). */
  assemble: number;
  time: number;
  aspect: number;
  /** Deslocamento horizontal da composição (mundo). */
  centerX: number;
  pointerX: number;
  pointerY: number;
  /** 0 desliga a repulsão do rato. */
  pointerStrength: number;
}

export const DELAY_SPREAD = 0.55;
export const POINTER_RADIUS = 0.32;

export const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const easeInOut = (t: number) => t * t * (3 - 2 * t);
const smoothstep = (a: number, b: number, x: number) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };

/** Escreve [x, y, alpha, size] da partícula i em out. */
export function particleAt(l: Layout, i: number, s: SimState, out: Float32Array | number[]): void {
  const phase = l.seed[i * 4]!, size = l.seed[i * 4 + 1]!, delay = l.seed[i * 4 + 2]!;
  const local = easeInOut(clamp01(s.assemble * (1 + DELAY_SPREAD) - delay * DELAY_SPREAD));
  const hx = l.home[i * 3]! + s.centerX / 1, hy = l.home[i * 3 + 1]!;
  const sx = l.scatter[i * 3]! * s.aspect * 1.1, sy = l.scatter[i * 3 + 1]! * 1.2;
  let x = sx + (hx - sx) * local, y = sy + (hy - sy) * local;
  const amp = 0.012 + 0.04 * (1 - local * 0.7);
  x += Math.sin(s.time * 0.6 + phase * 6.2832) * amp;
  y += Math.cos(s.time * 0.5 + phase * 5.1) * amp;
  if (s.pointerStrength > 0) {
    const dx = x - s.pointerX, dy = y - s.pointerY, d = Math.hypot(dx, dy) || 1e-4;
    const push = (1 - smoothstep(0, POINTER_RADIUS, d)) * s.pointerStrength * 0.14;
    x += (dx / d) * push; y += (dy / d) * push;
  }
  out[0] = x; out[1] = y;
  out[2] = (0.25 + 0.55 * local) * (0.8 + 0.2 * Math.sin(s.time * 1.3 + phase * 6.2832));
  out[3] = size;
}
