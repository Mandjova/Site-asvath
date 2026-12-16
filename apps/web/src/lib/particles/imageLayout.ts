import type { Layout } from "./layouts";

/** PRNG determinístico (mulberry32), local para o módulo ficar sem dependências de valor (testável com node --test). */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const hex = (h: string): [number, number, number] => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

/**
 * Transforma píxeis RGBA (imagem real ou composição gráfica) em partículas.
 * - home: posição de cada partícula SOBRE um píxel opaco da imagem (a imagem é reconstruída exatamente pelas partículas);
 * - cor: a mais próxima das cores da paleta oficial da área (índice do slot, compatível com os dois renderers);
 * - scatter: dispersão ORGANIZADA (afastamento radial com torção, não ruído aleatório);
 * - atraso: cascata da esquerda para a direita, com ligeira variação.
 */
export function layoutFromPixels(rgba: Uint8ClampedArray | Uint8Array, size: number, palette: string[], count: number, seed: number): Layout {
  const r = rng(seed * 104729 + count);
  const cand: number[] = [];
  for (let i = 0; i < size * size; i++) if (rgba[i * 4 + 3]! > 128) cand.push(i);
  const pal = palette.map(hex);
  const home = new Float32Array(count * 3), scatter = new Float32Array(count * 3), seedArr = new Float32Array(count * 4);
  const round = (n: number) => Math.round(n * 1000) / 1000;
  for (let i = 0; i < count; i++) {
    let x = (r() * 2 - 1) * 0.6, y = (r() * 2 - 1) * 0.6, slot = 0;
    if (cand.length) {
      const px = cand[Math.floor(r() * cand.length)]!;
      const cx = px % size, cy = Math.floor(px / size);
      x = ((cx + r()) / size) * 2 - 1;
      y = -(((cy + r()) / size) * 2 - 1);
      const R = rgba[px * 4]!, G = rgba[px * 4 + 1]!, B = rgba[px * 4 + 2]!;
      let best = 1e9;
      pal.forEach((p, k) => { const d = (p[0] - R) ** 2 + (p[1] - G) ** 2 + (p[2] - B) ** 2; if (d < best - 1e-6) { best = d; slot = k; } });
    }
    x *= 0.92; y *= 0.92;
    const ang = Math.atan2(y, x) + 0.9, rad = Math.min(1, Math.hypot(x, y) * 0.8 + 0.55 + r() * 0.3);
    home[i * 3] = round(x); home[i * 3 + 1] = round(y);
    scatter[i * 3] = round(Math.cos(ang) * rad); scatter[i * 3 + 1] = round(Math.sin(ang) * rad);
    seedArr[i * 4] = round(r());
    seedArr[i * 4 + 1] = round(0.55 + r() * 0.45);
    seedArr[i * 4 + 2] = round(Math.min(1, Math.max(0, (x + 1) / 2 * 0.75 + r() * 0.25)));
    seedArr[i * 4 + 3] = round((slot + 0.5) / 4);
  }
  return { count, home, scatter, seed: seedArr };
}

export const IMAGE_SAMPLE_SIZE = 192;

/** Rasteriza o SVG para píxeis (só no browser). */
export async function rasterizeSvg(svg: string, size = IMAGE_SAMPLE_SIZE): Promise<Uint8ClampedArray> {
  const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
  try {
    const img = new Image();
    img.decoding = "async";
    await new Promise<void>((ok, ko) => { img.onload = () => ok(); img.onerror = () => ko(new Error("SVG não carregou")); img.src = url; });
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    if (!ctx) throw new Error("Canvas 2D indisponível");
    ctx.drawImage(img, 0, 0, size, size);
    return ctx.getImageData(0, 0, size, size).data;
  } finally {
    URL.revokeObjectURL(url);
  }
}
