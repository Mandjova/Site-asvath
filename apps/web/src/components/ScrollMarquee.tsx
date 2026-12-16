"use client";

import { animate, scroll } from "motion/react";
import { useEffect, useRef } from "react";
import { currentMotionMode } from "@/lib/motion/probe";

/** Faixa tipográfica que se desloca na horizontal com o scroll (movimento de composição / bobine de impressão). */
export function ScrollMarquee({ words, className, reverse = false }: { words: readonly string[]; className?: string; reverse?: boolean }) {
  const track = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = track.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches || currentMotionMode() === "none") return;
    const dir = reverse ? 1 : -1;
    const stop = scroll(animate(el, { transform: [`translate3d(${dir === -1 ? 0 : -22}%, 0, 0)`, `translate3d(${dir === -1 ? -22 : 0}%, 0, 0)`] }, { ease: "linear" }), { target: el, offset: ["start end", "end start"] });
    return () => { stop(); el.style.removeProperty("transform"); };
  }, [reverse]);
  const line = words.map((w) => `${w} ✦ `).join("");
  return (
    <div className={`marquee ${className ?? ""}`.trim()} aria-hidden="true" data-live-gate="">
      <div ref={track} className="marquee-track"><span>{line}</span><span>{line}</span><span>{line}</span></div>
    </div>
  );
}
