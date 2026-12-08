"use client";

import { m, useMotionValue, useScroll, useSpring, useTransform } from "motion/react";
import { useEffect, useRef } from "react";
import type { CSSProperties, ReactNode } from "react";

/**
 * Parallax e profundidade com Motion (useScroll, useSpring, useMotionValue). Os valores escrevem apenas as variáveis CSS
 * --sp (scroll 0–1), --mx e --my (rato −1…1, amortecido). O rato só é ouvido com hover + pointer fino e sem
 * prefers-reduced-motion; em ecrãs táteis o scroll continua a dar profundidade. Com movimento reduzido nada se move.
 */
export function HeroStage({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const sp = useTransform(scrollYProgress, (v) => Math.max(0, Math.min(1, v)));
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const smx = useSpring(mx, { stiffness: 90, damping: 22, mass: 0.6 });
  const smy = useSpring(my, { stiffness: 90, damping: 22, mass: 0.6 });
  const spOut = useMotionValue(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const unSp = sp.on("change", (v) => spOut.set(v));
    spOut.set(sp.get());

    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return () => unSp();

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect();
      mx.set(Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2)));
      my.set(Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2)));
    };
    const onLeave = () => { mx.set(0); my.set(0); };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      unSp();
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, [sp, spOut, mx, my]);

  const style = { "--sp": spOut, "--mx": smx, "--my": smy } as unknown as CSSProperties;
  return (
    <m.div ref={ref} className="stage" style={style}>
      {children}
    </m.div>
  );
}
