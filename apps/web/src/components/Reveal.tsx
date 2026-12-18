"use client";

import { animate, inView } from "motion/react";
import { useEffect, useRef } from "react";
import type { ReactNode } from "react";

const EASE = [0.2, 0.7, 0.2, 1] as const;

/**
 * Leituras de layout agrupadas. Cada Reveal media a sua posicao (getBoundingClientRect) e escrevia estilos logo a seguir:
 * com ~43 instancias isso forcava ate 43 recalculos de layout na hidratacao. Agora todas as instancias montadas no mesmo
 * commit enfileiram-se, as posicoes sao lidas de uma so vez e so depois se escreve. O comportamento e o mesmo.
 */
interface RevealJob { el: HTMLElement; run: () => void }
let queue: RevealJob[] = [];
function enqueue(job: RevealJob) {
  queue.push(job);
  if (queue.length > 1) return;
  queueMicrotask(() => {
    const jobs = queue;
    queue = [];
    const limit = window.innerHeight * 0.92;
    const tops = jobs.map((j) => j.el.getBoundingClientRect().top); // todas as leituras primeiro
    jobs.forEach((j, i) => { if ((tops[i] ?? 0) >= limit) j.run(); }); // so abaixo da dobra: depois as escritas
  });
}

/**
 * Revelação progressiva ao fazer scroll, com Motion (animate + inView). Conteúdo visível por omissão (sem JavaScript e
 * com prefers-reduced-motion nada fica escondido). Só elementos abaixo da dobra são ocultados e revelados.
 * `data-reveal` continua a existir apenas para as linhas desenhadas em CSS (motion.css).
 */
export function Reveal({
  children,
  delay = 0,
  className,
  kind = "fade",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  /** fade: opacidade + deslocamento; mask: revelação por máscara (títulos). */
  kind?: "fade" | "mask";
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let cancelled = false;
    let teardown: (() => void) | undefined;
    enqueue({
      el,
      run: () => {
        if (cancelled) return;
        const mask = kind === "mask";
        el.dataset.reveal = "pending";
        el.dataset.revealKind = kind;
        const hidden = mask ? { opacity: 1, clipPath: "inset(0 0 100% 0)", transform: "translate3d(0, 0.45em, 0)" } : { opacity: 0, transform: "translate3d(0, 26px, 0)" };
        const shown = mask ? { opacity: 1, clipPath: "inset(-12% -3% -22% -3%)", transform: "translate3d(0, 0, 0)" } : { opacity: 1, transform: "translate3d(0, 0, 0)" };
        const setup = animate(el, hidden, { duration: 0 });
        let running: ReturnType<typeof animate> | null = null;

        // Com a mascara fechada (clip-path 100%) o proprio elemento nunca conta como visivel para o IntersectionObserver e o
        // reveal nao disparava (titulos de seccao invisiveis): observa-se o pai, que nao esta recortado.
        const stop = inView(
          mask ? (el.parentElement ?? el) : el,
          () => {
            el.dataset.reveal = "shown";
            running = animate(el, shown, { duration: mask ? 0.95 : 0.8, delay: delay / 1000, ease: EASE });
            running.finished.then(() => { el.style.removeProperty("transform"); el.style.removeProperty("clip-path"); el.style.opacity = ""; }).catch(() => undefined);
          },
          { amount: 0.12, margin: "0px 0px -6% 0px" },
        );

        teardown = () => {
          stop();
          setup.stop();
          running?.stop();
          el.style.removeProperty("transform");
          el.style.removeProperty("clip-path");
          el.style.removeProperty("opacity");
          delete el.dataset.reveal;
        };
      },
    });

    return () => {
      cancelled = true;
      teardown?.();
    };
  }, [delay, kind]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
