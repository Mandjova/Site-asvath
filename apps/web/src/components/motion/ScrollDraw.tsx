"use client";

import { animate, scroll } from "motion/react";
import { useEffect, useRef } from "react";
import { allowsParallax } from "@/lib/motion/mode";
import { currentMotionMode } from "@/lib/motion/probe";
import { useMotionLang } from "../MotionLang";
import type { MotionKind } from "../MotionLang";

/**
 * Elemento gráfico que se desenha enquanto a secção atravessa o ecrã (scroll ligado ao progresso, reversível). O desenho
 * pertence à linguagem da área: arquitectura (arco e prumo), registo de impressão, bandas de vinil, ondas, círculos
 * de mesa, chapa com cotas e órbitas. Decorativo (aria-hidden); sem JavaScript, com movimento reduzido ou em modo lite
 * as linhas ficam desenhadas e estáticas. As linhas começam em cascata (cada uma um pouco depois da anterior).
 */
const SHAPES: Record<MotionKind, readonly string[]> = {
  corporate: ["M60 380V170a140 140 0 0 1 280 0v210", "M110 380V180a90 90 0 0 1 180 0v200", "M200 380V80", "M20 380H380"],
  grafica: ["M200 30V370", "M30 200H370", "M120 200a80 80 0 1 0 160 0a80 80 0 1 0-160 0", "M40 76V40H76M324 40H360V76M360 324V360H324M76 360H40V324"],
  vinil: ["M70 380L230 20", "M140 380L300 20", "M210 380L370 20", "M20 300L150 20"],
  higienizacao: ["M0 150q50-50 100 0t100 0t100 0t100 0", "M0 210q50 50 100 0t100 0t100 0t100 0", "M0 270q50-40 100 0t100 0t100 0t100 0", "M0 330q50 40 100 0t100 0t100 0t100 0"],
  restaurante: ["M350 200a150 150 0 1 0-300 0a150 150 0 1 0 300 0", "M300 200a100 100 0 1 0-200 0a100 100 0 1 0 200 0", "M250 200a50 50 0 1 0-100 0a50 50 0 1 0 100 0", "M60 330C140 270 260 280 350 350"],
  serralharia: ["M60 120L240 60L340 150L310 320L120 350L50 250Z", "M60 385H310M60 372V398M310 372V398", "M26 120V350M14 120H38M14 350H38", "M110 170L280 140L300 250L160 290Z"],
  farmacia: ["M360 200a160 160 0 1 0-320 0a160 160 0 1 0 320 0", "M310 200a110 110 0 1 0-220 0a110 110 0 1 0 220 0", "M260 200a60 60 0 1 0-120 0a60 60 0 1 0 120 0", "M200 40C290 40 360 110 360 200"],
};

export function ScrollDraw({ className }: { className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const lang = useMotionLang();

  useEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !allowsParallax(currentMotionMode()) || window.innerWidth < 900) return;
    const paths = Array.from(svg.querySelectorAll("path"));
    const stops = paths.map((p, i) => {
      const a = 0.05 + i * 0.1;
      const timeline = animate(p, { strokeDashoffset: [1, 1, 0, 0] }, { times: [0, a, a + 0.42, 1], ease: "linear" });
      return scroll(timeline, { target: svg, offset: ["start end", "end 35%"] });
    });
    return () => {
      stops.forEach((stop) => stop());
      paths.forEach((p) => p.style.removeProperty("stroke-dashoffset"));
    };
  }, [lang]);

  return (
    <svg ref={ref} className={`scroll-draw ${className ?? ""}`.trim()} viewBox="0 0 400 400" role="presentation" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid meet">
      <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        {SHAPES[lang].map((d) => (
          <path key={d} d={d} pathLength={1} strokeDasharray={1} />
        ))}
      </g>
    </svg>
  );
}
