import http.server, threading, functools, sys
from playwright.sync_api import sync_playwright
H=functools.partial(http.server.SimpleHTTPRequestHandler, directory="/home/claude/work/h/dist4"); H.log_message=lambda *a,**k: None
srv=http.server.ThreadingHTTPServer(("127.0.0.1",8771),H); threading.Thread(target=srv.serve_forever,daemon=True).start()
def shoot(name,vw,vh,mobile=False,extra=""):
    with sync_playwright() as p:
        b=p.chromium.launch(); ctx=b.new_context(viewport={"width":vw,"height":vh},is_mobile=mobile,has_touch=mobile,device_scale_factor=1)
        pg=ctx.new_page(); errs=[]
        pg.on("pageerror",lambda e:errs.append(str(e)[:150])); pg.on("console",lambda m: errs.append(m.text[:120]) if m.type=="error" and "404" not in m.text else None)
        pg.goto("http://127.0.0.1:8771/index.html?skip"+extra); pg.wait_for_timeout(3200)
        pg.screenshot(path=f"/home/claude/work/h/v_{name}_hero.png")
        H=pg.evaluate("document.documentElement.scrollHeight")
        y=0
        while y<H: pg.evaluate(f"window.scrollTo(0,{y})"); pg.wait_for_timeout(350); y+=int(vh*0.6)
        pg.wait_for_timeout(1500); pg.evaluate("window.scrollTo(0,0)"); pg.wait_for_timeout(300)
        pg.screenshot(path=f"/home/claude/work/h/v_{name}_full.png",full_page=True)
        ov=pg.evaluate("document.documentElement.scrollWidth-document.documentElement.clientWidth")
        print(name,"altura",H,"| overflowX",ov,"| erros",errs)
        b.close()
shoot("d",1440,900); shoot("m",390,844,True)
