/**
 * Modo de movimento do visitante (puro e testável, sem acesso ao DOM).
 * - none: prefers-reduced-motion. Nada é escondido nem animado; todo o conteúdo fica visível.
 * - lite: equipamento fraco, poupança de dados ou ecrã estreito táctil. Revelações simples (opacidade + deslocamento curto), sem parallax.
 * - full: composição completa.
 */
export type MotionMode = "full" | "lite" | "none";

export interface MotionProbe {
  reducedMotion: boolean;
  saveData: boolean;
  deviceMemory?: number;
  cores?: number;
  narrow: boolean;
  coarsePointer: boolean;
}

export function motionModeFor(p: MotionProbe): MotionMode {
  if (p.reducedMotion) return "none";
  if (p.saveData) return "lite";
  if (p.deviceMemory !== undefined && p.deviceMemory <= 2) return "lite";
  if (p.cores !== undefined && p.cores <= 2) return "lite";
  if (p.narrow && p.coarsePointer) return "lite";
  return "full";
}

/** Só o parallax por ponteiro/scroll pesado exige "full"; em "lite" fica desligado. */
export const allowsParallax = (m: MotionMode): boolean => m === "full";
