"use client";

import { inView } from "motion/react";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { introDelayMs } from "@/lib/particles/config";
import { currentMotionMode } from "@/lib/motion/probe";

/** Margem depois do arranque do Hero para a cascata terminar (a mais longa ≈ 2,1 s) antes de pôr --hero-t0 a 0. */
const HERO_SETTLE_MS = 3500;

/**
 * Se a abertura sai ANTES do Hero começar (botão «Saltar introdução» ou Escape), o Hero ficaria invisível até --hero-t0.
 * Põe --hero-t0 a 0 e reinicia só as animações CSS que ainda esperavam e dependem dessa variável (o atraso mudou),
 * para a cascata correr inteira, sem salto. Animações já em curso (saída natural, aos 5 s) não são tocadas.
 */
function startHeroNow(root: HTMLElement) {
  if (typeof CSSAnimation === "undefined") {
    root.style.setProperty("--hero-t0", "0ms");
    return;
  }
  const waiting = document
    .getAnimations()
    .filter((a): a is CSSAnimation => a instanceof CSSAnimation && Number(a.currentTime ?? 0) < Number(a.effect?.getTiming().delay ?? 0));
  if (waiting.length === 0) return;
  const before = waiting.map((a) => a.effect?.getTiming().delay);
  root.style.setProperty("--hero-t0", "0ms");
  void root.offsetHeight; // força o recálculo de estilos: os novos atrasos passam a valer
  waiting.forEach((a, i) => {
    if (a.effect?.getTiming().delay !== before[i]) a.currentTime = 0;
  });
}

/**
 * Arranque do sistema de movimento (sem marcação própria; não altera a abertura, só a observa).
 * 1) html[data-mo] = full | lite | none (o CSS de cena só se arma com full/lite; sem JavaScript nada fica escondido).
 * 2) --hero-t0: atraso das entradas dos heróis. No primeiro carregamento acompanha a abertura (lida de html[data-intro],
 *    a mesma regra das partículas; valores em lib/introTimeline.ts); em navegação interna é 0. O valor inicial vem do CSS
 *    (choreo.css), antes da pintura. Só é posto a 0 depois de a cascata terminar: mudar o atraso a meio faz saltar o progresso.
 *    Se a abertura for saltada antes do Hero começar, o Hero arranca de imediato (startHeroNow).
 * 3) data-live: pausa animações contínuas (ondas, faixas) quando a secção sai do ecrã, e retoma quando volta.
 */
export function MotionBoot() {
  const pathname = usePathname();
  const first = useRef(true);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.mo = currentMotionMode();
    const t0 = introDelayMs(root.dataset.intro);
    const timer = window.setTimeout(() => root.style.setProperty("--hero-t0", "0ms"), t0 + HERO_SETTLE_MS);
    let watcher: MutationObserver | undefined;
    const intro = t0 > 0 ? document.querySelector(".intro") : null;
    if (intro?.parentElement) {
      watcher = new MutationObserver(() => {
        if (intro.isConnected) return;
        watcher?.disconnect();
        startHeroNow(root);
      });
      watcher.observe(intro.parentElement, { childList: true });
    }
    return () => {
      window.clearTimeout(timer);
      watcher?.disconnect();
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (first.current) {
      first.current = false;
    } else {
      root.style.setProperty("--hero-t0", "0ms");
    }
    if (currentMotionMode() === "none") return;
    const targets = document.querySelectorAll<HTMLElement>("[data-live-gate]");
    const stops = Array.from(targets, (el) =>
      inView(el, () => {
        el.dataset.live = "on";
        return () => {
          el.dataset.live = "off";
        };
      }, { margin: "120px 0px 120px 0px" }),
    );
    return () => stops.forEach((stop) => stop());
  }, [pathname]);

  return null;
}
