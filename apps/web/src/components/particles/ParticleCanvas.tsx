"use client";

import { useEffect, useRef } from "react";
import { animate, scroll } from "motion/react";
import { palettes } from "@asvath/design-tokens";
import { MAX_DPR, PARTICLE_COUNT, paletteFor, remainingIntroDelayMs } from "@/lib/particles/config";
import type { Backend, ParticleVariant, Tier } from "@/lib/particles/config";
import { buildLayout } from "@/lib/particles/layouts";
import type { ParticleRenderer } from "./types";

/**
 * Executa um renderer (TSL sobre WebGPU/WebGL 2, ou Canvas 2D). Carregado com next/dynamic (ssr: false) só quando há
 * condições para animar. Motion liga a montagem (entrada) e o scroll (dispersão ao sair do hero) às partículas.
 * Limpeza completa ao desmontar: observadores, animações, listeners, geometria, material e renderer.
 */
export default function ParticleCanvas({
  variant, backend, tier, onReady, onFail,
}: {
  variant: ParticleVariant;
  backend: Exclude<Backend, "static">;
  tier: Tier;
  onReady: (actual: "webgpu" | "webgl2" | "canvas2d") => void;
  onFail: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const host = (canvas.closest("section") ?? canvas.parentElement) as HTMLElement;
    let cancelled = false;
    let renderer: ParticleRenderer | null = null;
    const cleanups: Array<() => void> = [];

    const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR[tier]);
    const count = backend === "canvas2d" ? Math.round(PARTICLE_COUNT[tier] / 2) : PARTICLE_COUNT[tier];
    const layout = buildLayout(variant, count);
    const palette = paletteFor(variant, palettes);

    let failed = false;
    const fail = () => { if (cancelled || failed) return; failed = true; onFail(); };
    const onLost = (e: Event) => { e.preventDefault(); fail(); };
    canvas.addEventListener("webglcontextlost", onLost);
    cleanups.push(() => canvas.removeEventListener("webglcontextlost", onLost));

    (async () => {
      try {
        const make = backend === "canvas2d" ? (await import("./canvas2d")).createCanvas2DRenderer : (await import("./tsl")).createTslRenderer;
        canvas.dataset.requestedBackend = backend;
        const r = await make(canvas, layout, { palette, dpr, backend, onLost: fail });
        if (cancelled) { r.dispose(); return; }
        renderer = r;

        let intro = 0, away = 0, visible = true, tabVisible = !document.hidden;
        const apply = () => r.setAssemble(intro * (1 - Math.min(1, away * 1.4)));
        const run = () => r.setRunning(visible && tabVisible);

        const measure = () => {
          const rect = host.getBoundingClientRect();
          const w = Math.max(1, Math.round(rect.width)), h = Math.max(1, Math.round(rect.height));
          r.resize(w, h);
          const wide = window.matchMedia("(min-width: 56rem)").matches;
          r.setCenterX(wide ? Math.max(0, w / h - 1) : 0);
        };
        measure();
        const ro = new ResizeObserver(measure);
        ro.observe(host);
        cleanups.push(() => ro.disconnect());

        const io = new IntersectionObserver((es) => { visible = es.some((e) => e.isIntersecting); run(); }, { threshold: 0 });
        io.observe(host);
        cleanups.push(() => io.disconnect());
        const onVis = () => { tabVisible = !document.hidden; run(); };
        document.addEventListener("visibilitychange", onVis);
        cleanups.push(() => document.removeEventListener("visibilitychange", onVis));

        // Motion: entrada (montagem) e scroll (dispersão ao sair do hero)
        const entry = animate(0, 1, { duration: 2.6, delay: remainingIntroDelayMs(document.documentElement.dataset.intro, performance.now()) / 1000, ease: [0.5, 0, 0.2, 1], onUpdate: (v) => { intro = v; apply(); } });
        cleanups.push(() => entry.stop());
        const stopScroll = scroll((p: number) => { away = p; apply(); }, { target: host, offset: ["start start", "end start"] });
        cleanups.push(stopScroll);

        // Rato (só ponteiro fino)
        if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
          const move = (e: PointerEvent) => {
            if (e.pointerType !== "mouse") return;
            const rect = host.getBoundingClientRect();
            const aspect = rect.width / rect.height;
            r.setPointer(((e.clientX - rect.left) / rect.width * 2 - 1) * aspect, -((e.clientY - rect.top) / rect.height * 2 - 1), 1);
          };
          const leave = () => r.setPointer(9, 9, 0);
          host.addEventListener("pointermove", move);
          host.addEventListener("pointerleave", leave);
          cleanups.push(() => { host.removeEventListener("pointermove", move); host.removeEventListener("pointerleave", leave); });
        }

        run();
        canvas.dataset.backend = r.backend;
        onReady(r.backend);
      } catch {
        fail();
      }
    })();

    return () => {
      cancelled = true;
      cleanups.forEach((c) => c());
      renderer?.dispose();
      renderer = null;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variant, backend, tier]);

  return <canvas ref={canvasRef} className="pf-canvas" />;
}
