import time
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); c=b.new_context(viewport={"width":1280,"height":720},record_video_dir="out/vid-tr",record_video_size={"width":1280,"height":720}); pg=c.new_page(); errs=[]
    pg.on("console",lambda m: errs.append(m.text) if m.type=="error" else None); pg.on("pageerror",lambda e: errs.append(str(e)))
    pg.goto("http://localhost:8765/tr.html"); pg.wait_for_timeout(500); pg.screenshot(path="out/tr-0-home.png")
    pg.click("#go"); t0=time.time()
    for i,ms in enumerate([150,420,650,900,1200,1700]):
        pg.wait_for_timeout(max(0,ms-(time.time()-t0)*1000)); pg.screenshot(path=f"out/tr-{i+1}.png")
    st=pg.evaluate("({path:location.pathname,overlay:!!document.querySelector('.pt-overlay'),flag:document.documentElement.hasAttribute('data-transitioning'),tiles:document.querySelectorAll('.pt-tile').length})")
    print(st, errs); c.close(); b.close()
