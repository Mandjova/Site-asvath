import { createFpsGuard } from "@/lib/particles/fpsGuard";
import { particleAt } from "@/lib/particles/simulate";
import type { SimState } from "@/lib/particles/simulate";
import type { ParticleRenderer, RendererFactory } from "./types";

/** Fallback sem WebGL: mesma fórmula de movimento (lib/particles/simulate.ts) desenhada em Canvas 2D. Não usa TSL. */
export const createCanvas2DRenderer: RendererFactory = async (canvas, layout, opts) => {
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D indisponível");
  const state: SimState = { assemble: 0, time: 0, aspect: 1, centerX: 0, pointerX: 9, pointerY: 9, pointerStrength: 0 };
  const out = new Float32Array(4);
  const t0 = performance.now();
  let w = 1, h = 1, raf = 0, running = false, lastDraw = 0;
  // A deriva e lenta: 30 fps bastam e poupam ~metade da CPU/bateria. O travao desiste (-> estatico) se nem 22 fps se aguentam.
  const FRAME_MS = 1000 / 30 - 2;
  const guard = createFpsGuard({ warmup: 30, sample: 60, slowMs: 45, onSlow: () => opts.onLost?.() });

  const draw = (now: number) => {
    raf = 0;
    if (!running) return;
    if (now - lastDraw < FRAME_MS) { raf = requestAnimationFrame(draw); return; }
    lastDraw = now;
    guard.tick(now);
    state.time = (now - t0) / 1000;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(opts.dpr, 0, 0, opts.dpr, 0, 0);
    const radiusBase = 0.016 * (h / 2);
    for (let i = 0; i < layout.count; i++) {
      particleAt(layout, i, state, out);
      const colorIdx = Math.min(3, Math.floor(layout.seed[i * 4 + 3]! * 4));
      ctx.globalAlpha = Math.min(1, out[2]!);
      ctx.fillStyle = opts.palette[colorIdx]!;
      ctx.beginPath();
      ctx.arc((out[0]! / state.aspect * 0.5 + 0.5) * w, (0.5 - out[1]! * 0.5) * h, Math.max(0.6, radiusBase * out[3]!), 0, 6.2832);
      ctx.fill();
    }
    raf = requestAnimationFrame(draw);
  };

  return {
    backend: "canvas2d",
    setAssemble: (v) => { state.assemble = v; },
    setPointer: (x, y, s) => { state.pointerX = x; state.pointerY = y; state.pointerStrength = s; },
    setCenterX: (x) => { state.centerX = x; },
    resize: (nw, nh) => {
      w = Math.max(1, nw); h = Math.max(1, nh); state.aspect = w / h;
      canvas.width = Math.round(w * opts.dpr); canvas.height = Math.round(h * opts.dpr);
    },
    setRunning: (r) => { running = r; if (!r) { guard.reset(); lastDraw = 0; } if (r && !raf) raf = requestAnimationFrame(draw); if (!r && raf) { cancelAnimationFrame(raf); raf = 0; } },
    dispose: () => { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; ctx.clearRect(0, 0, canvas.width, canvas.height); },
  } satisfies ParticleRenderer;
};
