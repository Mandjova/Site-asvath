import type { Layout } from "@/lib/particles/layouts";

export interface RendererOptions {
  /** Backend PEDIDO pela cadeia de fallback (o renderer não escolhe sozinho nem aceita outro). */
  backend: "webgpu" | "webgl2" | "canvas2d";
  palette: string[];
  dpr: number;
  /** Dispositivo GPU perdido: o chamador degrada para o backend seguinte. */
  onLost?: () => void;
}
export interface ParticleRenderer {
  /** Backend efetivamente em uso (o WebGPURenderer pode recorrer a WebGL 2 sozinho). */
  readonly backend: "webgpu" | "webgl2" | "canvas2d";
  /** 0 (disperso) → 1 (composição). */
  setAssemble(v: number): void;
  setPointer(x: number, y: number, strength: number): void;
  setCenterX(x: number): void;
  resize(width: number, height: number): void;
  setRunning(running: boolean): void;
  dispose(): void;
}
export type RendererFactory = (canvas: HTMLCanvasElement, layout: Layout, opts: RendererOptions) => Promise<ParticleRenderer>;
