import type { ParticleVariant } from "./config";

/** PRNG determinístico (mulberry32): o mesmo seed gera sempre a mesma composição (SSR = cliente). */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface Layout {
  count: number;
  /** Posição final (composição), espaço unitário: |x|,|y| ≤ ~1. xyz por partícula. */
  home: Float32Array;
  /** Posição dispersa, espaço unitário [-1,1]². */
  scatter: Float32Array;
  /** Por partícula: fase [0,1), tamanho [0.5,1], atraso [0,1], índice de cor [0,1). */
  seed: Float32Array;
}

type Point = [number, number, number]; // x, y, tamanho relativo
const TAU = Math.PI * 2;

function shape(variant: ParticleVariant, count: number, r: () => number): Point[] {
  const pts: Point[] = [];
  const push = (x: number, y: number, s = 1) => pts.push([x, y, s]);
  switch (variant) {
    case "corporate": // arcos concêntricos + feixe vertical: «arquitetura de possibilidades»
      for (let i = 0; i < count; i++) {
        if (i % 7 === 0) { push((r() - 0.5) * 0.04, -0.95 + r() * 1.9, 0.7); continue; }
        const ring = 1 + (i % 3);
        const a = Math.PI * (0.15 + r() * 0.95);
        const rad = 0.3 + ring * 0.2;
        push(Math.cos(a) * rad, Math.sin(a) * rad - 0.1, 0.6 + r() * 0.4);
      }
      break;
    case "grafica": { // retícula de meio-tom: o tamanho cresce para o centro
      const n = Math.ceil(Math.sqrt(count * 1.3));
      for (let gy = 0; gy < n && pts.length < count; gy++) for (let gx = 0; gx < n && pts.length < count; gx++) {
        const x = (gx / (n - 1)) * 2 - 1, y = (gy / (n - 1)) * 2 - 1, d = Math.hypot(x, y);
        if (d > 1) continue;
        push(x * 0.95, y * 0.95, Math.max(0.35, 1 - d));
      }
      while (pts.length < count) { const a = r() * TAU, d = Math.sqrt(r()); push(Math.cos(a) * d * 0.95, Math.sin(a) * d * 0.95, 0.4); }
      break;
    }
    case "vinil": // película: folha rectangular com o canto inferior direito a descolar (as partículas do canto são maiores)
      // COMPOSIÇÃO PROVISÓRIA: nenhuma página usa esta variante hoje (/vinil usa "grafica"); substituir pelo layout original do Vinil, se existir.
      for (let i = 0; i < count; i++) {
        const x = (r() * 2 - 1) * 0.8, y = (r() * 2 - 1) * 0.65;
        push(x, y, x + y > 0.55 ? 0.9 : 0.4 + r() * 0.4);
      }
      break;
    case "farmacia": // órbitas suaves inclinadas
      for (let i = 0; i < count; i++) {
        const k = i % 3, a = r() * TAU, rx = 0.55 + k * 0.18, ry = 0.28 + k * 0.1, tilt = (k - 1) * 0.55;
        const x = Math.cos(a) * rx, y = Math.sin(a) * ry;
        push(x * Math.cos(tilt) - y * Math.sin(tilt), x * Math.sin(tilt) + y * Math.cos(tilt), 0.55 + r() * 0.45);
      }
      break;
    case "serralharia": // moldura angular (hexágono) e diagonais técnicas
      for (let i = 0; i < count; i++) {
        const side = Math.floor(r() * 6), t = r();
        const a0 = (side / 6) * TAU, a1 = ((side + 1) / 6) * TAU;
        const x0 = Math.cos(a0) * 0.85, y0 = Math.sin(a0) * 0.85, x1 = Math.cos(a1) * 0.85, y1 = Math.sin(a1) * 0.85;
        if (i % 5 === 0) push((r() - 0.5) * 1.7, (r() - 0.5) * 0.02 + (i % 2 ? 0.2 : -0.2), 0.5); // barras
        else push(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, 0.6 + r() * 0.4);
      }
      break;
    case "restaurante": // sol de raios radiais, comprimentos irregulares
      for (let i = 0; i < count; i++) {
        const ray = Math.floor(r() * 24), a = (ray / 24) * TAU, len = 0.25 + r() * (ray % 2 ? 0.45 : 0.7);
        push(Math.cos(a) * len, Math.sin(a) * len, 0.5 + r() * 0.5);
      }
      break;
    case "higienizacao": // ondas e gotas que sobem
      for (let i = 0; i < count; i++) {
        if (i % 6 === 0) { push((r() * 2 - 1) * 0.9, (r() * 2 - 1) * 0.9, 0.8 + r() * 0.2); continue; }
        const band = i % 4, x = (r() * 2 - 1) * 0.95;
        push(x, Math.sin(x * 4 + band) * 0.16 + (band - 1.5) * 0.3, 0.45 + r() * 0.4);
      }
      break;
  }
  return pts.slice(0, count);
}

const VARIANT_SEED: Record<ParticleVariant, number> = { corporate: 11, grafica: 23, vinil: 29, farmacia: 37, serralharia: 41, restaurante: 53, higienizacao: 67 };
const round = (n: number) => Math.round(n * 1000) / 1000;

export function buildLayout(variant: ParticleVariant, count: number): Layout {
  const r = rng(VARIANT_SEED[variant] * 7919 + count);
  const pts = shape(variant, count, r);
  const home = new Float32Array(count * 3), scatter = new Float32Array(count * 3), seed = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    const p = pts[i] ?? [0, 0, 0.5];
    home[i * 3] = round(p[0]); home[i * 3 + 1] = round(p[1]); home[i * 3 + 2] = 0;
    scatter[i * 3] = round(r() * 2 - 1); scatter[i * 3 + 1] = round(r() * 2 - 1); scatter[i * 3 + 2] = 0;
    seed[i * 4] = round(r()); seed[i * 4 + 1] = round(p[2]); seed[i * 4 + 2] = round(r()); seed[i * 4 + 3] = round(r());
  }
  return { count, home, scatter, seed };
}
