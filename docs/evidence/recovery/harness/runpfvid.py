from playwright.sync_api import sync_playwright
JS="""
() => new Promise(done => {
  const ease=t=>t*t*(3-2*t); const R=Object.values(window.rs); const names=Object.keys(window.rs);
  const tw=(a,b,d)=>new Promise(r=>{const t0=performance.now();const f=n=>{const k=Math.min(1,(n-t0)/d);R.forEach(o=>o.r.setAssemble(a+(b-a)*ease(k)));k<1?requestAnimationFrame(f):r()};requestAnimationFrame(f)});
  (async()=>{ let img=true; await new Promise(r=>setTimeout(r,1200));
    for(let i=0;i<2;i++){ await tw(1,0,1900); img=!img; names.forEach(n=>window.rs[n].r.setLayout(img?window.rs[n].img:window.rs[n].abs)); await tw(0,1,2200); await new Promise(r=>setTimeout(r,1500)); }
    done(); })();
})
"""
with sync_playwright() as p:
    b=p.chromium.launch(); c=b.new_context(viewport={"width":1440,"height":740},record_video_dir="out/vid-pf",record_video_size={"width":1440,"height":740}); pg=c.new_page()
    pg.goto("http://localhost:8765/pf.html"); pg.wait_for_function("window.ready===true"); pg.evaluate(JS); pg.screenshot(path="out/pf-final.png"); c.close(); b.close()
