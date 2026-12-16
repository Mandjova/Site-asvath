import { motionModeFor } from "./mode";
import type { MotionMode } from "./mode";

let cached: MotionMode | null = null;

/** Lê o equipamento uma vez por carregamento (só no cliente). Movimento reduzido é reavaliado sempre: o utilizador pode mudá-lo. */
export function currentMotionMode(): MotionMode {
  if (typeof window === "undefined") return "none";
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return "none";
  if (cached) return cached;
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  cached = motionModeFor({
    reducedMotion: false,
    saveData: !!nav.connection?.saveData,
    deviceMemory: nav.deviceMemory,
    cores: nav.hardwareConcurrency,
    narrow: window.innerWidth < 700,
    coarsePointer: window.matchMedia("(pointer: coarse)").matches,
  });
  return cached;
}
