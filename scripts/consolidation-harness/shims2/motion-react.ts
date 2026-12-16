// SHIM de teste (NÃO é a biblioteca Motion): implementa só animate / inView / scroll com WAAPI + IntersectionObserver,
// com a mesma forma de uso que o projecto tem. Serve para exercitar o código do projecto num Chromium real.
type Frames = Record<string, any>;
const css = (k: string) => k.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase());
const nums = (e: any) => Array.isArray(e) && typeof e[0] === "number";
const bez = (e: any) => (nums(e) ? `cubic-bezier(${e.join(",")})` : e === "linear" ? "linear" : "ease");

export function animate(el: any, kf: Frames, opt: any = {}) {
  if (typeof el === "number") { // tween numérico (ParticleCanvas): animate(from, to, {duration, onUpdate, onComplete})
    const to = kf as unknown as number, d = (opt.duration ?? 1) * 1000, t0 = performance.now(); let raf = 0, stopped = false;
    const step = (t: number) => { if (stopped) return; const k = Math.min(1, (t - t0) / d); opt.onUpdate?.(el + (to - el) * k); if (k < 1) raf = requestAnimationFrame(step); else opt.onComplete?.(); };
    raf = requestAnimationFrame(step);
    return { stop: () => { stopped = true; cancelAnimationFrame(raf); } } as any;
  }
  const els: HTMLElement[] = el instanceof Element ? [el] : Array.from(el);
  const dur = (opt.duration ?? 0.3) * 1000, delay = (opt.delay ?? 0) * 1000;
  const anims: Animation[] = [];
  for (const node of els) {
    const keys = Object.keys(kf);
    if (dur === 0) { keys.forEach((k) => { const v = Array.isArray(kf[k]) ? kf[k][kf[k].length - 1] : kf[k]; (node.style as any)[k] = v; }); continue; }
    const n = Math.max(...keys.map((k) => (Array.isArray(kf[k]) ? kf[k].length : 1)));
    const times = opt.times ?? Array.from({ length: n }, (_, i) => (n === 1 ? 1 : i / (n - 1)));
    const segs = Array.isArray(opt.ease) && !nums(opt.ease) ? opt.ease : null;
    const frames = Array.from({ length: n }, (_, i) => {
      const f: any = { offset: times[i] };
      keys.forEach((k) => { const a = Array.isArray(kf[k]) ? kf[k] : [kf[k]]; f[k === "transform" ? "transform" : k] = a[Math.min(i, a.length - 1)]; });
      f.easing = segs ? bez(segs[Math.min(i, segs.length - 1)]) : bez(opt.ease);
      return f;
    });
    const a = node.animate(frames, { duration: dur, delay, fill: "both" });
    (a as any).__keys = keys; anims.push(a);
  }
  const finished = Promise.all(anims.map((a) => a.finished.then(() => {
    try { a.commitStyles(); } catch {}
    a.cancel();
  }))).then(() => undefined);
  return { finished, stop: () => anims.forEach((a) => a.cancel()), __anims: anims, duration: dur / 1000 } as any;
}

export function inView(el: Element, cb: (info: any) => void | (() => void), opt: any = {}) {
  let leave: void | (() => void);
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) { leave = cb(e); }
      else if (typeof leave === "function") { leave(); leave = undefined; }
    }
  }, { rootMargin: opt.margin ?? "0px", threshold: opt.amount === "all" ? 1 : (opt.amount ?? 0) });
  io.observe(el);
  return () => io.disconnect();
}

const pos = (s: string, size: number) => s === "start" ? 0 : s === "center" ? size / 2 : s === "end" ? size : s.endsWith("%") ? (parseFloat(s) / 100) * size : parseFloat(s);
export function scroll(anim: any, opt: any = {}) {
  const target: Element = opt.target;
  const [a, b] = opt.offset ?? ["start end", "end start"];
  const parse = (o: string) => o.split(" ");
  const update = () => {
    const r = target.getBoundingClientRect(), vh = innerHeight;
    const [ta, va] = parse(a), [tb, vb] = parse(b);
    const startY = r.top + scrollY + pos(ta!, r.height) - pos(va!, vh);
    const endY = r.top + scrollY + pos(tb!, r.height) - pos(vb!, vh);
    const p = Math.max(0, Math.min(1, (scrollY - startY) / Math.max(1, endY - startY)));
    (anim.__anims ?? []).forEach((x: Animation) => { x.pause(); x.currentTime = p * ((x.effect as any).getComputedTiming().endTime as number); });
  };
  update(); addEventListener("scroll", update, { passive: true });
  return () => removeEventListener("scroll", update);
}
export const LazyMotion = ({ children }: any) => children;
export const MotionConfig = ({ children }: any) => children;
export const domAnimation = {};
