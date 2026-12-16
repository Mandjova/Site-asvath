from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={"width":1280,"height":720})
    pg.add_init_script("window.__t={};addEventListener('animationstart',e=>{if(e.target.classList&&e.target.classList.contains('intro'))__t.s=performance.now()},true);addEventListener('animationend',e=>{if(e.target.classList&&e.target.classList.contains('intro'))__t.e=performance.now()},true)")
    pg.goto("http://localhost:8765/index.html?intro=1"); pg.wait_for_selector(".intro",state="detached",timeout=8000); pg.wait_for_timeout(200)
    t=pg.evaluate("__t"); print(t, "duração medida (ms):", round(t["e"]-t["s"]))
    b.close()
