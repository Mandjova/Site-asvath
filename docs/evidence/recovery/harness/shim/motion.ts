// Shim mínimo de motion/react (animate) com Web Animations API — só para o teste em Chromium sem node_modules.
const T: Record<string,(v:number)=>string> = {};
export function animate(el: any, kf: Record<string, any>, o: any = {}) {
  const keys = Object.keys(kf); const n = Math.max(...keys.map(k => kf[k].length));
  const frames: any[] = [];
  for (let i = 0; i < n; i++) {
    const f: any = {}; let tf = "";
    for (const k of keys) { const v = kf[k][i] ?? kf[k][kf[k].length-1];
      if (k==="x") tf += `translateX(${v}px) `; else if (k==="y") tf += `translateY(${v}px) `; else if (k==="rotate") tf += `rotate(${v}deg) `; else if (k==="scale") tf += `scale(${v}) `; else f[k]=v; }
    if (tf) f.transform = tf.trim(); frames.push(f);
  }
  const e = o.ease || [0,0,1,1];
  const a = el.animate(frames, { duration: (o.duration||0)*1000, delay: (o.delay||0)*1000, easing: `cubic-bezier(${e.join(",")})`, fill: "both" });
  const finished = a.finished.then(()=>{}, ()=>{});
  return { finished, stop(){ try{a.cancel()}catch{} }, then: (r:any)=>finished.then(r) };
}
export function inView(){ return ()=>{}; }
export function scroll(){ return ()=>{}; }
