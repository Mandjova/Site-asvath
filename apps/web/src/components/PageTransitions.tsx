"use client";

import { animate } from "motion/react";
import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { currentMotionMode } from "@/lib/motion/probe";

/**
 * Transição por fragmentação e reconstrução ao entrar ou sair de uma área (Gráfica, Aplicação de vinil, Farmácia, Serralharia, Restaurante, Higienização).
 * Honestidade técnica: não fragmenta uma captura da página. Uma grelha de fragmentos independentes (Web Animations API)
 * cobre o ecrã com a paleta da página de origem, a navegação normal do Next (`router.push`) acontece por baixo,
 * os fragmentos mudam para a paleta de destino e dispersam-se em cascata, revelando a página já estável.
 *
 * Garantias: links normais e histórico preservados (pushState do Next); entrada direta por URL e voltar/avançar sem efeito;
 * sem efeito com prefers-reduced-motion, teclas modificadoras, target, âncoras ou links externos; temporizador de segurança
 * (3,5 s) que limpa o overlay e força a navegação clássica; nunca bloqueia (pointer-events none).
 */
const SERVICE_PATHS = ["/grafica", "/vinil", "/farmacia", "/serralharia", "/restaurante", "/higienizacao"];
const isService = (p: string) => SERVICE_PATHS.some((s) => p === s || p.startsWith(`${s}/`));

const GRAFICA = ["var(--grafica-tinta)", "var(--grafica-coral)", "var(--grafica-amarelo-impressao)", "var(--grafica-papel-natural)"];
const CORPORATE = ["var(--asv-carvao)", "var(--asv-champagne)", "var(--asv-branco-quente)", "var(--asv-cinza-mineral)"];
const FARMACIA = ["var(--farm-verde-profundo)", "var(--farm-verde-agua)", "var(--farm-verde-nevoa)", "var(--farm-branco)"];
const SERRALHARIA = ["var(--serr-grafite)", "var(--serr-cobre)", "var(--serr-metal)", "var(--serr-cinza-claro)"];
const ROLOTE = ["var(--rol-castanho)", "var(--rol-tomate)", "var(--rol-ambar)", "var(--rol-creme)"];
const HIGIENIZACAO = ["var(--hig-azul)", "var(--hig-turquesa)", "var(--hig-nevoa)", "var(--hig-branco)"];
const PALETTES: Array<[string, string[]]> = [
  ["/grafica", GRAFICA], ["/farmacia", FARMACIA], ["/serralharia", SERRALHARIA], ["/restaurante", ROLOTE], ["/higienizacao", HIGIENIZACAO],
];
const paletteFor = (p: string) => PALETTES.find(([base]) => p === base || p.startsWith(`${base}/`))?.[1] ?? CORPORATE;

const COVER_MS = 420;
const UNCOVER_MS = 520;
const SAFETY_MS = 3500;
const EASE = [0.5, 0, 0.2, 1] as const;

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

export function PageTransitions() {
  const router = useRouter();
  const pathname = usePathname();
  const pathRef = useRef(pathname);
  const waiter = useRef<(() => void) | null>(null);
  /** Chamado quando a rota muda depois de a animação já ter falhado (a navegação em curso termina a guarda). */
  const guard = useRef<(() => void) | null>(null);
  const abort = useRef<(() => void) | null>(null);
  const busy = useRef(false);

  useEffect(() => {
    pathRef.current = pathname;
    if (guard.current) {
      const g = guard.current;
      guard.current = null;
      g();
    }
    if (waiter.current) {
      const done = waiter.current;
      waiter.current = null;
      requestAnimationFrame(() => requestAnimationFrame(done));
    }
  }, [pathname]);

  useEffect(() => {
    const norm = (p: string) => p.replace(/\/$/, "") || "/";
    const run = async (href: string, target: string) => {
      busy.current = true;
      const from = paletteFor(pathRef.current);
      const to = paletteFor(target);
      const narrow = window.innerWidth < 700;
      // Modo lite (telemovel/equipamento fraco): 24 fragmentos em vez de 45-54 (cada um e uma animacao em JS na thread principal).
      const lite = currentMotionMode() === "lite";
      const cols = narrow ? (lite ? 4 : 5) : lite ? 6 : 9;
      const rows = narrow ? (lite ? 6 : 9) : lite ? 4 : 6;
      const rand = rng(cols * 131 + rows * 17 + target.length);

      let overlay: HTMLDivElement | null = null;
      let pushed = false; // router.push já foi chamado
      let settled = false;
      const running: Array<{ stop(): void }> = [];
      const atTarget = () => norm(window.location.pathname) === target || norm(pathRef.current) === target;
      const cleanup = () => {
        running.forEach((r) => { try { r.stop(); } catch { /* já terminada */ } });
        overlay?.remove();
        document.documentElement.removeAttribute("data-transitioning");
        busy.current = false;
        waiter.current = null;
      };
      /** Termina SEMPRE uma só vez: limpa temporizador, animações e overlay; navega à moda clássica só se preciso. */
      const settle = (hardNavigateIfNeeded: boolean) => {
        if (settled) return;
        settled = true;
        window.clearTimeout(safety);
        guard.current = null;
        abort.current = null;
        cleanup();
        if (hardNavigateIfNeeded && !atTarget()) window.location.assign(href); // nunca ficar preso; nunca duplicar
      };
      const safety = window.setTimeout(() => settle(true), SAFETY_MS);
      abort.current = () => settle(false);

      let arrived: Promise<void> = Promise.resolve();
      try {
        overlay = document.createElement("div");
        overlay.className = "pt-overlay";
        overlay.setAttribute("aria-hidden", "true");
        overlay.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
        overlay.style.gridTemplateRows = `repeat(${rows}, 1fr)`;
        const tiles: HTMLElement[] = [];
        for (let i = 0; i < cols * rows; i++) {
          const t = document.createElement("div");
          t.className = "pt-tile";
          t.style.background = from[Math.floor(rand() * from.length)] ?? "var(--asv-carvao)";
          overlay.appendChild(t);
          tiles.push(t);
        }
        document.body.appendChild(overlay);
        document.documentElement.setAttribute("data-transitioning", "true");

        // 1. Fragmentos entram (composição anterior a desfazer-se/cobrir)
        const covers = tiles.map((t, i) => {
          const dx = (rand() - 0.5) * 120;
          const dy = (rand() - 0.5) * 120;
          const rot = (rand() - 0.5) * 50;
          const c = animate(
            t,
            { x: [dx, 0], y: [dy, 0], rotate: [rot, 0], scale: [0, 1.03], opacity: [0, 1] },
            { duration: COVER_MS / 1000, delay: ((i % cols) * 14 + Math.floor(i / cols) * 10) / 1000, ease: EASE },
          );
          running.push(c);
          return c.finished;
        });
        arrived = new Promise<void>((resolve) => {
          waiter.current = resolve;
        });
        router.push(href);
        pushed = true;
        await Promise.all(covers);
        await arrived;
        if (settled) return;

        // 2. Nova identidade: os fragmentos mudam para a paleta de destino
        tiles.forEach((t) => {
          t.style.background = to[Math.floor(rand() * to.length)] ?? "var(--asv-carvao)";
        });

        // 3. Reconstrução: dispersão em cascata a revelar a página estável
        const order = tiles.map((_, i) => i).sort(() => rand() - 0.5);
        const uncovers = order.map((idx, k) => {
          const t = tiles[idx] as HTMLElement;
          const dx = (rand() - 0.5) * 160;
          const dy = (rand() - 0.5) * 160;
          const rot = (rand() - 0.5) * 70;
          const u = animate(
            t,
            { x: [0, dx], y: [0, dy], rotate: [0, rot], scale: [1.03, 0], opacity: [1, 0] },
            { duration: UNCOVER_MS / 1000, delay: (k * 6) / 1000, ease: EASE },
          );
          running.push(u);
          return u.finished;
        });
        await Promise.all(uncovers);
        settle(false);
      } catch {
        if (settled) return;
        // Falha de animação/DOM. O overlay sai sempre; a navegação nunca fica bloqueada.
        if (!pushed) settle(true); // falhou antes de router.push: navegação clássica imediata (se ainda não está no destino)
        else if (atTarget()) settle(false); // destino já alcançado: nada a fazer, sem navegação duplicada
        else {
          // Navegação em curso: tirar o overlay já e deixar a guarda terminar quando a rota mudar (ou o temporizador navegar à moda clássica)
          cleanup();
          guard.current = () => settle(false);
        }
      }
    };

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      let url: URL;
      try {
        url = new URL(a.href, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin) return;
      const target = url.pathname.replace(/\/$/, "") || "/";
      const current = pathRef.current.replace(/\/$/, "") || "/";
      if (target === current) return; // mesma página / âncora
      if (!isService(target) && !isService(current)) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      if (busy.current) return; // transição em curso: não engolir o clique, deixar a navegação normal acontecer
      e.preventDefault();
      void run(url.pathname + url.search + url.hash, target);
    };

    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      abort.current?.(); // desmontagem a meio: nunca deixar overlay nem temporizador
    };
  }, [router]);

  return null;
}
