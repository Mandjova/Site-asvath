import time, json
from playwright.sync_api import sync_playwright
U="http://localhost:8765/index.html"
res={}
with sync_playwright() as p:
    b=p.chromium.launch()
    def ctx(**kw): return b.new_context(viewport={"width":1280,"height":720},record_video_dir="out/vid",record_video_size={"width":1280,"height":720},**kw)
    # 1 first entry, full
    c=ctx(); pg=c.new_page(); errs=[]; pg.on("console",lambda m: errs.append(m.text) if m.type=="error" else None); pg.on("pageerror",lambda e: errs.append(str(e)))
    t0=time.time(); pg.goto(U)
    for i,ms in enumerate([300,900,1900,2600,3300,4000,4700]):
        pg.wait_for_timeout(max(0,ms-(time.time()-t0)*1000)); pg.screenshot(path=f"out/intro-{i}-{ms}.png")
    pg.wait_for_selector(".intro",state="detached",timeout=4000); res["full_gone_s"]=round(time.time()-t0,2)
    res["key"]=pg.evaluate("sessionStorage.getItem('asv-intro-v2')"); res["errors"]=errs
    # 2 second load same session: skip
    pg.goto(U); pg.wait_for_timeout(300); res["second_visit_intro_visible"]=pg.evaluate("!!document.querySelector('.intro') && getComputedStyle(document.querySelector('.intro')).display!=='none'")
    # 3 force replay
    pg.goto(U+"?intro=1"); pg.wait_for_timeout(500); res["forced_visible"]=pg.evaluate("!!document.querySelector('.intro')")
    pg.wait_for_timeout(600); pg.screenshot(path="out/forced.png")
    # 4 replay via event
    pg.goto(U+"?intro=0"); pg.wait_for_timeout(300); res["intro0_hidden"]=pg.evaluate("getComputedStyle(document.querySelector('.intro')||document.body).display==='none' || !document.querySelector('.intro')")
    pg.evaluate("window.dispatchEvent(new Event('asv:intro-replay'))"); pg.wait_for_timeout(700); res["event_replay_visible"]=pg.evaluate("!!document.querySelector('.intro')")
    c.close()
    # 5 reduced motion -> calm, visible ~2.6s
    c=ctx(reduced_motion="reduce"); pg=c.new_page(); t0=time.time(); pg.goto(U); pg.wait_for_timeout(1500)
    res["calm_attr"]=pg.evaluate("document.documentElement.dataset.intro"); pg.screenshot(path="out/calm.png")
    res["calm_visible_1.5s"]=pg.evaluate("!!document.querySelector('.intro')")
    pg.wait_for_selector(".intro",state="detached",timeout=4000); res["calm_gone_s"]=round(time.time()-t0,2); c.close()
    # 6 mobile
    c=b.new_context(viewport={"width":390,"height":844},is_mobile=True,record_video_dir="out/vid-m",record_video_size={"width":390,"height":844}); pg=c.new_page(); pg.goto(U)
    for i,ms in enumerate([300,1000,1900,2600,3300,4000,4700]):
        pg.wait_for_timeout(700 if i else 300); pg.screenshot(path=f"out/m-{i}.png")
    c.close(); b.close()
print(json.dumps(res,indent=1))
