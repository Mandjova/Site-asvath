from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={"width":1440,"height":740}); errs=[]
    pg.on("console",lambda m: errs.append(m.text) if m.type=="error" else None); pg.on("pageerror",lambda e: errs.append(str(e)))
    pg.goto("http://localhost:8765/pf.html"); pg.wait_for_function("window.ready===true",timeout=20000)
    for name,v in [("assembled",1),("half",0.45),("scattered",0)]:
        pg.evaluate(f"Object.values(window.rs).forEach(o=>o.r.setAssemble({v}))"); pg.wait_for_timeout(250); pg.screenshot(path=f"out/pf-{name}.png")
    print("errors",errs); b.close()
