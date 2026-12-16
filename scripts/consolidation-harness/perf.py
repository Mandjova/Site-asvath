import http.server, threading, functools, statistics, sys
from playwright.sync_api import sync_playwright
H=functools.partial(http.server.SimpleHTTPRequestHandler, directory="/home/claude/work/h/dist"); H.log_message=lambda *a,**k: None
srv=http.server.ThreadingHTTPServer(("127.0.0.1",8795),H); threading.Thread(target=srv.serve_forever,daemon=True).start()
SAMP="""window.__F=[];let l=performance.now();(function f(n){window.__F.push([n,n-l]);l=n;requestAnimationFrame(f)})(l);"""
def run(rate,url="",ms=9500):
    with sync_playwright() as p:
        b=p.chromium.launch(); pg=b.new_page(viewport={"width":1366,"height":768})
        c=pg.context.new_cdp_session(pg); c.send("Emulation.setCPUThrottlingRate",{"rate":rate})
        pg.add_init_script(SAMP); pg.goto("http://127.0.0.1:8795/index.html"+url); pg.wait_for_timeout(ms)
        F=pg.evaluate("window.__F"); b.close()
    t0=F[0][0]; 
    def stats(a,z):
        d=[x[1] for x in F if a<=x[0]-t0<z and x[1]<500]
        if not d: return None
        d.sort(); return (round(1000/statistics.mean(d)), round(d[int(len(d)*.95)]), sum(1 for x in d if x>50))
    return {"abertura 0-4,5s":stats(500,4500),"cortina+hero 4,5-6,5s":stats(4500,6500),"hero em repouso 7-9s":stats(7000,9400)}
print("(fps médio, p95 frame ms, nº frames >50ms)")
for r in (1,4,6): print(f"CPU {r}x:",run(r))
