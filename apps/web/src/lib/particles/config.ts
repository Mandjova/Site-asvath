/** Variantes visuais das partículas (uma por identidade). Cores SEMPRE das paletas oficiais (design-tokens). */
export type ParticleVariant = "corporate" | "grafica" | "vinil" | "farmacia" | "serralharia" | "restaurante" | "higienizacao";
export const PARTICLE_VARIANTS: readonly ParticleVariant[] = ["corporate", "grafica", "vinil", "farmacia", "serralharia", "restaurante", "higienizacao"];

export type Palettes = typeof import("../../../../../packages/design-tokens/src/palettes").palettes;

/** As paletas vêm de @asvath/design-tokens (injetadas: este módulo é puro e testável sem resolver o pacote). */
export function paletteFor(v: ParticleVariant, palettes: Palettes): string[] {
  switch (v) {
    case "corporate": return [palettes.asvath.champagne, palettes.asvath.brancoQuente, palettes.asvath.cinzaMineral, palettes.asvath.champagne];
    case "grafica": return [palettes.grafica.coral, palettes.grafica.amareloImpressao, palettes.grafica.papelNatural, palettes.grafica.coral];
    // Vinil: mesmas cores que a página /vinil já usa hoje (paleta da Gráfica); sem cores novas.
    case "vinil": return [palettes.grafica.coral, palettes.grafica.amareloImpressao, palettes.grafica.papelNatural, palettes.grafica.coral];
    case "farmacia": return [palettes.farmacia.verdeAgua, palettes.farmacia.verdeNevoa, palettes.farmacia.branco, palettes.farmacia.verdeAgua];
    case "serralharia": return [palettes.serralharia.laranjaCobre, palettes.serralharia.metalEscovado, palettes.serralharia.cinzaClaro, palettes.serralharia.laranjaCobre];
    // Restaurante: valores cromaticos da paleta oficial (chave `rolote` em design-tokens, HEX inalterados).
    case "restaurante": return [palettes.rolote.ambar, palettes.rolote.creme, palettes.rolote.ambar, palettes.rolote.creme];
    case "higienizacao": return [palettes.higienizacao.turquesaMineral, palettes.higienizacao.verdeNevoa, palettes.higienizacao.brancoPuro, palettes.higienizacao.turquesaMineral];
  }
}

export type Backend = "webgpu" | "webgl2" | "canvas2d" | "static";
export type Tier = "high" | "mid" | "low";

export interface Capabilities {
  reducedMotion: boolean;
  saveData: boolean;
  deviceMemory?: number;
  cores?: number;
  narrow: boolean;
  /** Ponteiro grosso (ecra tactil). Com `narrow` identifica um telemovel. */
  coarse?: boolean;
  hasWebGPU: boolean;
  hasWebGL2: boolean;
  hasCanvas2D: boolean;
}

/** Classe do dispositivo. «low» não executa partículas animadas (composição estática). */
export function tierFor(c: Pick<Capabilities, "saveData" | "deviceMemory" | "cores" | "narrow">): Tier {
  if (c.saveData || (c.deviceMemory !== undefined && c.deviceMemory <= 2) || (c.cores !== undefined && c.cores <= 2)) return "low";
  if (c.narrow || (c.deviceMemory !== undefined && c.deviceMemory <= 4) || (c.cores !== undefined && c.cores <= 4)) return "mid";
  return "high";
}

export const PARTICLE_COUNT: Record<Tier, number> = { high: 2400, mid: 1300, low: 0 };
export const MAX_DPR: Record<Tier, number> = { high: 1.75, mid: 1.25, low: 1 };

/** Cadeia: webgpu → webgl2 (mesmo TSL, WebGPURenderer com forceWebGL) → canvas2d → static. */
export function pickBackend(c: Capabilities): Backend {
  if (c.reducedMotion) return "static";
  if (tierFor(c) === "low") return "static";
  // Telemovel (estreito + tactil): o Three.js custa ~312 KB gzip (1,16 MB a analisar) por um efeito decorativo, e o Safari/iOS
  // nem declara deviceMemory. Canvas2D (1 KB) corre a mesma formula; sem Canvas2D fica a composicao estatica.
  if (c.narrow && c.coarse) return c.hasCanvas2D ? "canvas2d" : "static";
  if (c.hasWebGPU) return "webgpu";
  if (c.hasWebGL2) return "webgl2";
  if (c.hasCanvas2D) return "canvas2d";
  return "static";
}

/** Degradação em caso de falha em execução (contexto perdido, init falhou). */
export function nextBackend(b: Backend): Backend {
  return b === "webgpu" ? "webgl2" : b === "webgl2" ? "canvas2d" : "static";
}

/** Atraso até a montagem das partículas, para não correr por baixo da abertura de 5 s. */
export function introDelayMs(introAttr: string | undefined): number {
  if (introAttr === "skip") return 0;
  if (introAttr === "lite") return 1500;
  return 4300;
}

/** Atraso ate a montagem, descontado o tempo ja decorrido desde o carregamento (performance.now()). */
export function remainingIntroDelayMs(introAttr: string | undefined, elapsedMs: number): number {
  return Math.max(0, introDelayMs(introAttr) - Math.max(0, elapsedMs));
}

/**
 * Quando comecar a descarregar o renderer. O chunk (e o init do GPU) nao deve competir com a abertura: espera-se ate
 * `margin` ms antes da montagem (tempo para descarregar e arrancar), e comeca ja se a abertura nao existe ou ja acabou.
 */
export function particleLoadWaitMs(introAttr: string | undefined, elapsedMs: number, margin = 900): number {
  return Math.max(0, remainingIntroDelayMs(introAttr, elapsedMs) - margin);
}

export type TslBackend = "webgpu" | "webgl2";

/**
 * Plano do renderer TSL para o backend PEDIDO pela cadeia de fallback.
 * - webgl2: forceWebGL obrigatório; nunca se pede adaptador WebGPU.
 * - webgpu: exige adaptador e só aceita o resultado webgpu. O WebGPURenderer do three recorre sozinho a WebGL 2 se o
 *   backend WebGPU falhar (o construtor sobrescreve getFallback e não o podemos desligar); esse resultado é REJEITADO
 *   para que a degradação seja sempre decidida pela nossa cadeia (webgpu → webgl2 com forceWebGL → canvas2d → static).
 */
export function tslPlan(requested: TslBackend): { forceWebGL: boolean; needsAdapter: boolean; accepts: TslBackend } {
  return requested === "webgl2"
    ? { forceWebGL: true, needsAdapter: false, accepts: "webgl2" }
    : { forceWebGL: false, needsAdapter: true, accepts: "webgpu" };
}
