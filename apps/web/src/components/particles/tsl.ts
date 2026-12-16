import { tslPlan } from "@/lib/particles/config";
import { createFpsGuard } from "@/lib/particles/fpsGuard";
import type { TslBackend } from "@/lib/particles/config";
import { DELAY_SPREAD, POINTER_RADIUS } from "@/lib/particles/simulate";
import type { ParticleRenderer, RendererFactory } from "./types";

/**
 * Partículas com Three.js (three/webgpu) + TSL (three/tsl).
 * Todo o movimento acontece no shader (positionNode/colorNode/opacityNode), sem compute: por isso o MESMO código corre em
 * WebGPU e em WebGL 2 (WebGPURenderer com forceWebGL). A fórmula espelha lib/particles/simulate.ts.
 * O backend é o PEDIDO pela cadeia (opts.backend): webgl2 usa sempre forceWebGL; webgpu só aceita WebGPU (ver tslPlan).
 * Importado dinamicamente: nunca entra no servidor nem no bundle inicial.
 */
export const createTslRenderer: RendererFactory = async (canvas, layout, opts) => {
  if (opts.backend === "canvas2d") throw new Error("createTslRenderer não serve o backend canvas2d");
  const requested: TslBackend = opts.backend;
  const plan = tslPlan(requested);
  // Diagnóstico (só atributos de dados): o que foi pedido e se o WebGL foi forçado.
  canvas.dataset.requestedBackend = requested;
  canvas.dataset.forceWebgl = String(plan.forceWebGL);

  if (plan.needsAdapter) {
    const gpu = (navigator as Navigator & { gpu?: { requestAdapter(): Promise<unknown> } }).gpu;
    if (!gpu || !(await gpu.requestAdapter())) throw new Error("WebGPU sem adaptador");
  } else {
    // Sem WebGL 2 o WebGPURenderer lançaria um erro interno não capturável: falhar cedo e deixar a cadeia degradar.
    const probe = document.createElement("canvas").getContext("webgl2");
    if (!probe) throw new Error("WebGL 2 indisponível");
    probe.getExtension("WEBGL_lose_context")?.loseContext();
  }

  const THREE = await import("three/webgpu");
  const TSL = await import("three/tsl");
  const { Fn, uniform, vec2, vec3, float, mix, smoothstep, sin, cos, clamp, length, max, step, instancedBufferAttribute, uv } = TSL;

  const renderer = new THREE.WebGPURenderer({ canvas, antialias: false, alpha: true, forceWebGL: plan.forceWebGL });
  let geometry: InstanceType<typeof THREE.InstancedBufferGeometry> | null = null;
  let material: InstanceType<typeof THREE.SpriteNodeMaterial> | null = null;
  let mesh: InstanceType<typeof THREE.Mesh> | null = null;
  const scene = new THREE.Scene();
  const ignore = (p: unknown) => void Promise.resolve(p).catch(() => undefined);
  const release = () => {
    // setAnimationLoop() e dispose() do three são assíncronos e rejeitam se a inicialização falhou: tratar as promessas.
    ignore(renderer.setAnimationLoop(null));
    if (mesh) scene.remove(mesh);
    geometry?.dispose();
    material?.dispose();
    // Renderer.dispose() é assíncrono e REJEITA se a inicialização falhou (await this.init()): tratar sempre a promessa.
    ignore(renderer.dispose());
  };

  try {
    await renderer.init();
    const isGpu = !!(renderer.backend as unknown as { isWebGPUBackend?: boolean }).isWebGPUBackend;
    const actual: TslBackend = isGpu ? "webgpu" : "webgl2";
    if (actual !== plan.accepts) throw new Error(`Backend pedido ${requested}, obtido ${actual}`);

    const dev = (renderer.backend as unknown as { device?: { lost?: Promise<unknown> } }).device;
    void dev?.lost?.then(() => opts.onLost?.());
    renderer.setPixelRatio(opts.dpr);
    renderer.setClearColor(0x000000, 0);

    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
    camera.position.z = 1;

    geometry = new THREE.InstancedBufferGeometry();
    const quad = new THREE.PlaneGeometry(1, 1);
    geometry.index = quad.index;
    geometry.setAttribute("position", quad.getAttribute("position"));
    geometry.setAttribute("uv", quad.getAttribute("uv"));
    quad.dispose();
    geometry.instanceCount = layout.count;

    const aHome = instancedBufferAttribute(new THREE.InstancedBufferAttribute(layout.home, 3), "vec3") as unknown as ReturnType<typeof vec3>;
    const aScatter = instancedBufferAttribute(new THREE.InstancedBufferAttribute(layout.scatter, 3), "vec3") as unknown as ReturnType<typeof vec3>;
    const aSeed = instancedBufferAttribute(new THREE.InstancedBufferAttribute(layout.seed, 4), "vec4") as unknown as ReturnType<typeof TSL.vec4>;

    const uAssemble = uniform(0);
    const uTime = uniform(0);
    const uAspect = uniform(1);
    const uCenterX = uniform(0);
    const uPointer = uniform(new THREE.Vector2(9, 9));
    const uStrength = uniform(0);
    const uSize = uniform(0.016);
    const palette = opts.palette.map((hex) => uniform(new THREE.Color(hex)));

    const phase = aSeed.x, size = aSeed.y, delay = aSeed.z, colorSel = aSeed.w;
    const local = smoothstep(0, 1, clamp(uAssemble.mul(1 + DELAY_SPREAD).sub(delay.mul(DELAY_SPREAD)), 0, 1));

    const positionNode = Fn(() => {
      const home = vec3(aHome.x.add(uCenterX), aHome.y, 0);
      const scatter = vec3(aScatter.x.mul(uAspect).mul(1.1), aScatter.y.mul(1.2), 0);
      const base = mix(scatter, home, local);
      const amp = float(0.012).add(float(0.04).mul(float(1).sub(local.mul(0.7))));
      const drift = vec2(sin(uTime.mul(0.6).add(phase.mul(6.2832))).mul(amp), cos(uTime.mul(0.5).add(phase.mul(5.1))).mul(amp));
      const moved = base.xy.add(drift);
      const d = moved.sub(uPointer);
      const dl = max(length(d), 0.0001);
      const push = float(1).sub(smoothstep(0, POINTER_RADIUS, dl)).mul(uStrength).mul(0.14);
      return vec3(moved.add(d.div(dl).mul(push)), 0);
    })();

    const colorNode = mix(
      mix(palette[0]!, palette[1]!, step(0.25, colorSel)),
      mix(palette[2]!, palette[3]!, step(0.75, colorSel)),
      step(0.5, colorSel),
    );
    const disc = float(1).sub(smoothstep(0.32, 0.5, length(uv().sub(0.5))));
    const twinkle = float(0.8).add(float(0.2).mul(sin(uTime.mul(1.3).add(phase.mul(6.2832)))));
    const opacityNode = float(0.25).add(float(0.55).mul(local)).mul(twinkle).mul(disc);

    material = new THREE.SpriteNodeMaterial({ transparent: true, depthWrite: false, depthTest: false });
    material.positionNode = positionNode;
    material.colorNode = colorNode;
    material.opacityNode = opacityNode;
    material.scaleNode = vec2(uSize.mul(size));

    mesh = new THREE.Mesh(geometry, material);
    mesh.frustumCulled = false;
    scene.add(mesh);

    const t0 = performance.now();
    let running = false;
    // Travao por FPS real: se a media passar de ~33 fps de ritmo (30 ms/frame), degrada para Canvas2D (e, se ainda assim lento, estatico).
    const guard = createFpsGuard({ warmup: 60, sample: 120, slowMs: 30, onSlow: () => opts.onLost?.() });
    const frame = () => {
      guard.tick(performance.now());
      uTime.value = (performance.now() - t0) / 1000;
      renderer.render(scene, camera);
    };

    return {
      backend: actual,
      setAssemble: (v) => { uAssemble.value = v; },
      setPointer: (x, y, s) => { uPointer.value.set(x, y); uStrength.value = s; },
      setCenterX: (x) => { uCenterX.value = x; },
      resize: (w, h) => {
        const aspect = Math.max(1, w) / Math.max(1, h);
        camera.left = -aspect; camera.right = aspect; camera.top = 1; camera.bottom = -1;
        camera.updateProjectionMatrix();
        uAspect.value = aspect;
        renderer.setSize(Math.max(1, w), Math.max(1, h), false);
      },
      setRunning: (r) => {
        if (r === running) return;
        running = r;
        if (!r) guard.reset();
        ignore(renderer.setAnimationLoop(r ? frame : null));
      },
      dispose: () => {
        running = false;
        release();
      },
    } satisfies ParticleRenderer;
  } catch (e) {
    // Falha a meio da construção: libertar tudo desta tentativa antes de a cadeia tentar o backend seguinte.
    release();
    throw e;
  }
};
