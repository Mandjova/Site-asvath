/**
 * Travao por desempenho real (puro e testavel). Mede o intervalo medio entre frames numa janela e avisa se o aparelho nao
 * aguenta: o chamador degrada para o backend seguinte (webgpu -> webgl2 -> canvas2d -> estatico). O hardware declarado
 * (deviceMemory, nucleos) nao ve calor, bateria nem a carga de outras abas; isto ve.
 *
 * - `warmup`: frames ignorados no inicio (compilacao de shaders e primeiras pinturas).
 * - `sample`: frames medidos depois do aquecimento.
 * - `slowMs`: media de ms por frame acima da qual o aparelho e considerado lento.
 * - Intervalos > `gapMs` (aba em segundo plano, pausa) nao contam: reiniciam a medicao.
 */
export interface FpsGuardOptions {
  warmup?: number;
  sample?: number;
  slowMs: number;
  gapMs?: number;
  onSlow: () => void;
}

export interface FpsGuard {
  tick(nowMs: number): void;
  /** Esquece a medicao (ex.: quando o renderer pausa). */
  reset(): void;
}

export function createFpsGuard(o: FpsGuardOptions): FpsGuard {
  const warmup = o.warmup ?? 30, sample = o.sample ?? 90, gap = o.gapMs ?? 250;
  let last = -1, seen = 0, sum = 0, n = 0, done = false;
  return {
    reset() { last = -1; seen = 0; sum = 0; n = 0; },
    tick(now) {
      if (done) return;
      if (last < 0) { last = now; return; }
      const dt = now - last;
      last = now;
      if (dt > gap) { seen = 0; sum = 0; n = 0; return; }
      if (seen < warmup) { seen++; return; }
      sum += dt; n++;
      if (n < sample) return;
      done = true;
      if (sum / n > o.slowMs) o.onSlow();
    },
  };
}
