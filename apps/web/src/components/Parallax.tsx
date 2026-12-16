"use client";

import { animate, scroll } from "motion/react";
import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { allowsParallax } from "@/lib/motion/mode";
import { currentMotionMode } from "@/lib/motion/probe";

/**
 * Parallax subtil ligado ao scroll (Motion scroll + animate). Só com ponteiro/ecrã largo e sem movimento reduzido
 * (nada de parallax pesado em mobile). Liberta o observador ao desmontar.
 */
export function Parallax({ children, from = 40, to = -40, className }: { children: ReactNode; from?: number; to?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || window.innerWidth < 700 || !allowsParallax(currentMotionMode())) return;
    const stop = scroll(animate(el, { transform: [`translate3d(0, ${from}px, 0)`, `translate3d(0, ${to}px, 0)`] }, { ease: "linear" }), { target: el, offset: ["start end", "end start"] });
    return () => { stop(); el.style.removeProperty("transform"); };
  }, [from, to]);
  return <div ref={ref} className={className}>{children}</div>;
}
