import http.server, threading, functools
from playwright.sync_api import sync_playwright
H=functools.partial(http.server.SimpleHTTPRequestHandler, directory="/home/claude/work/h/dist"); H.log_message=lambda *a,**k: None
srv=http.server.ThreadingHTTPServer(("127.0.0.1",8798),H); threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={"width":1280,"height":800},reduced_motion="reduce"); pg=ctx.new_page()
    errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto("http://127.0.0.1:8798/index.html"); pg.wait_for_timeout(600)
    r=pg.evaluate("""()=>({attr:document.documentElement.dataset.intro, intro:!!document.querySelector('.intro'), dur:getComputedStyle(document.querySelector('.intro')).animationDuration,
      lead:getComputedStyle(document.querySelector('.hero .lead')).opacity, btn:getComputedStyle(document.querySelector('.hero-actions .btn')).opacity,
      heroAnims:document.getAnimations().filter(a=>a instanceof CSSAnimation&&/^ch-/.test(a.animationName)).length})""")
    print("movimento reduzido @0,6 s:",r,"erros:",errs)
    pg.wait_for_timeout(3000)
    print("@3,6 s abertura no DOM:",pg.evaluate("!!document.querySelector('.intro')"))
    b.close()
