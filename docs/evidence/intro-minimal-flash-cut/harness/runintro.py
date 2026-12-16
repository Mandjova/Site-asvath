import time, json
from playwright.sync_api import sync_playwright
U="http://localhost:8765/index.html"; res={}
TIMES=[150,500,950,1060,1500,1950,2060,2500,2950,3060,3500,3950,4100,4350,4650,4800]
with sync_playwright() as p:
    b=p.chromium.launch()
    for name,vp,mob in [("d",{"width":1280,"height":720},False),("m",{"width":390,"height":844},True)]:
        c=b.new_context(viewport=vp,is_mobile=mob); pg=c.new_page(); errs=[]
        pg.on("console",lambda m: errs.append(m.text) if m.type=="error" else None); pg.on("pageerror",lambda e: errs.append(str(e)))
        pg.goto(U+"?intro=1"); pg.wait_for_selector(".intro")
        for t in TIMES:
            pg.evaluate("t=>document.getAnimations().forEach(a=>{a.pause();a.currentTime=t})",t); pg.wait_for_timeout(60)
            pg.screenshot(path=f"out/f-{name}-{t:04d}.png")
        res[name+"_errors"]=errs; c.close()
    # tempo real, desktop com vídeo
    c=b.new_context(viewport={"width":1280,"height":720},record_video_dir="out/vid",record_video_size={"width":1280,"height":720}); pg=c.new_page()
    pg.goto(U+"?intro=1"); pg.wait_for_selector(".intro"); t0=time.time()
    res["info"]=pg.evaluate("""()=>({scenes:[...document.querySelectorAll('.scene')].map(s=>s.className),paths:document.querySelectorAll('.dr').length,anims:document.getAnimations().length})""")
    pg.wait_for_selector(".intro",state="detached",timeout=7000); res["real_duration_s"]=round(time.time()-t0,2)
    res["key"]=pg.evaluate("sessionStorage.getItem('asv-intro-v2')"); pg.wait_for_timeout(300)
    pg.goto(U); pg.wait_for_timeout(300); res["second_visit_hidden"]=pg.evaluate("!document.querySelector('.intro')||getComputedStyle(document.querySelector('.intro')).display==='none'")
    pg.evaluate("window.dispatchEvent(new Event('asv:intro-replay'))"); pg.wait_for_timeout(400); res["replay_event_visible"]=pg.evaluate("!!document.querySelector('.intro')")
    c.close()
    # mobile em tempo real
    c=b.new_context(viewport={"width":390,"height":844},is_mobile=True,record_video_dir="out/vid-m",record_video_size={"width":390,"height":844}); pg=c.new_page(); pg.goto(U+"?intro=1"); pg.wait_for_selector(".intro",state="detached",timeout=7000); c.close()
    # movimento reduzido
    c=b.new_context(viewport={"width":1280,"height":720},reduced_motion="reduce"); pg=c.new_page(); t0=time.time(); pg.goto(U); pg.wait_for_timeout(1200)
    res["calm_attr"]=pg.evaluate("document.documentElement.dataset.intro"); pg.screenshot(path="out/f-calm.png")
    pg.wait_for_selector(".intro",state="detached",timeout=5000); res["calm_s"]=round(time.time()-t0,2); c.close(); b.close()
print(json.dumps(res,indent=1))
