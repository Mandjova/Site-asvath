"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState } from "react";
import { palettes } from "@asvath/design-tokens";
import { nextBackend, paletteFor, particleLoadWaitMs, pickBackend, tierFor } from "@/lib/particles/config";
import type { Backend, Capabilities, ParticleVariant, Tier } from "@/lib/particles/config";
import { buildLayout } from "@/lib/particles/layouts";

// O chunk (Motion + renderer) só é pedido quando há condições para animar; three nunca entra no servidor.
const ParticleCanvas = dynamic(() => import("./ParticleCanvas"), { ssr: false });

function probeCapabilities(): Capabilities {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean }; gpu?: unknown };
  let hasWebGL2 = false;
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    hasWebGL2 = !!gl;
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    hasWebGL2 = false;
  }
  let hasCanvas2D = false;
  try { hasCanvas2D = !!document.createElement("canvas").getContext("2d"); } catch { hasCanvas2D = false; }
  return {
    reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    saveData: !!nav.connection?.saveData,
    deviceMemory: nav.deviceMemory,
    cores: nav.hardwareConcurrency,
    narrow: window.innerWidth < 700,
    coarse: window.matchMedia("(pointer: coarse)").matches,
    hasWebGPU: !!nav.gpu,
    hasWebGL2,
    hasCanvas2D,
  };
}

/** Composição estática (SVG): HTML do servidor, sem JavaScript, movimento reduzido ou equipamento limitado. Mesmo layout determinístico. */
function StaticComposition({ variant }: { variant: ParticleVariant }) {
  const dots = useMemo(() => {
    const l = buildLayout(variant, 150), pal = paletteFor(variant, palettes);
    return Array.from({ length: l.count }, (_, i) => ({
      cx: l.home[i * 3]!, cy: -l.home[i * 3 + 1]!, r: 0.016 * l.seed[i * 4 + 1]!,
      fill: pal[Math.min(3, Math.floor(l.seed[i * 4 + 3]! * 4))]!, o: 0.35 + l.seed[i * 4 + 1]! * 0.4,
    }));
  }, [variant]);
  return (
    <svg className="pf-static" viewBox="-1.05 -1.05 2.1 2.1" aria-hidden="true" focusable="false">
      {dots.map((d, i) => <circle key={i} cx={d.cx} cy={d.cy} r={Math.max(0.006, d.r)} fill={d.fill} opacity={d.o} />)}
    </svg>
  );
}

/**
 * Campo de partículas decorativo (aria-hidden, sem eventos). Cadeia de fallback:
 * WebGPU+TSL → WebGL 2+TSL (forceWebGL) → Canvas 2D → composição SVG estática (movimento reduzido, equipamento limitado, sem JS).
 */
export function ParticleField({ variant, className }: { variant: ParticleVariant; className?: string }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [backend, setBackend] = useState<Backend>("static");
  const [tier, setTier] = useState<Tier>("high");
  const [ready, setReady] = useState<string | null>(null);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    let started = false;
    let timer = 0;
    const io = new IntersectionObserver((es) => {
      if (started || !es.some((e) => e.isIntersecting)) return;
      started = true;
      io.disconnect();
      // Nao descarregar nem iniciar o renderer por baixo da abertura (5 s de animacao): espera ate ~0,9 s antes da montagem.
      const wait = particleLoadWaitMs(document.documentElement.dataset.intro, performance.now());
      timer = window.setTimeout(() => {
        const caps = probeCapabilities();
        setTier(tierFor(caps));
        setBackend(pickBackend(caps));
      }, wait);
    }, { rootMargin: "200px" });
    io.observe(el);
    return () => { io.disconnect(); window.clearTimeout(timer); };
  }, []);

  const state = backend === "static" ? "static" : ready ? "running" : "loading";
  return (
    <div ref={rootRef} className={`pf ${className ?? ""}`.trim()} data-variant={variant} data-pf={state} data-pf-backend={ready ?? backend} aria-hidden="true">
      <StaticComposition variant={variant} />
      {backend !== "static" && (
        <ParticleCanvas
          key={backend}
          variant={variant}
          backend={backend}
          tier={tier}
          onReady={(actual) => setReady(actual)}
          onFail={() => { setReady(null); setBackend((b) => nextBackend(b)); }}
        />
      )}
    </div>
  );
}
