import http.server, threading, functools
from playwright.sync_api import sync_playwright
H=functools.partial(http.server.SimpleHTTPRequestHandler, directory="/home/claude/work/h/dist2"); H.log_message=lambda *a,**k: None
srv=http.server.ThreadingHTTPServer(("127.0.0.1",8789),H); threading.Thread(target=srv.serve_forever,daemon=True).start()
HW="Object.defineProperty(navigator,'hardwareConcurrency',{get:()=>8});Object.defineProperty(navigator,'deviceMemory',{get:()=>8});"
def go(rate,wait,cap=None):
    with sync_playwright() as p:
        b=p.chromium.launch(); pg=b.new_page(viewport={"width":1366,"height":768})
        c=pg.context.new_cdp_session(pg); c.send("Emulation.setCPUThrottlingRate",{"rate":rate})
        errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)[:100]))
        pg.add_init_script(HW+"window.__C=[];setInterval(()=>{const c=document.querySelector('.pf-canvas');window.__C.push([Math.round(performance.now()/1000),c&&c.width,sessionStorage.getItem('asv-pf-cap')])},500);"+(f"sessionStorage.setItem('asv-pf-cap','{cap}');" if cap else ""))
        pg.goto("http://127.0.0.1:8789/index.html?skip"); pg.wait_for_timeout(wait)
        C=pg.evaluate("window.__C"); b.close()
    seen=[]; 
    for t,w,cp in C:
        k=(w,cp)
        if not seen or seen[-1][1]!=k: seen.append((t,k))
    return seen,errs
print("PC rápido simulado (1x, 8 núcleos): mantém-se em 'alta'")
print("  ",go(1,9000))
print("PC fraco (12x, 8 núcleos simulados): deve descer e memorizar")
print("  ",go(12,22000))
print("Página seguinte (cap=mid memorizado): arranca já em 'média'")
print("  ",go(1,4000,cap="mid"))
