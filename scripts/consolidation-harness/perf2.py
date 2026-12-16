import http.server, threading, functools, statistics
from playwright.sync_api import sync_playwright
H=functools.partial(http.server.SimpleHTTPRequestHandler, directory="/home/claude/work/h/dist"); H.log_message=lambda *a,**k: None
srv=http.server.ThreadingHTTPServer(("127.0.0.1",8794),H); threading.Thread(target=srv.serve_forever,daemon=True).start()
SAMP="""window.__F=[];let l=performance.now();(function f(n){window.__F.push([n,n-l]);l=n;requestAnimationFrame(f)})(l);"""
def run(css,rate=6):
    with sync_playwright() as p:
        b=p.chromium.launch(); pg=b.new_page(viewport={"width":1366,"height":768})
        c=pg.context.new_cdp_session(pg); c.send("Emulation.setCPUThrottlingRate",{"rate":rate})
        pg.add_init_script(SAMP+("document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent=%r;document.head.append(s)});"%css))
        pg.goto("http://127.0.0.1:8794/index.html"); pg.wait_for_timeout(5200)
        F=pg.evaluate("window.__F"); b.close()
    t0=F[0][0]; d=sorted(x[1] for x in F if 500<=x[0]-t0<4500 and x[1]<500)
    return round(1000/statistics.mean(d)), round(d[int(len(d)*.95)])
print("base (6x)                 :",run(""))
print("sem página por baixo      :",run("main{display:none!important}"))
print("sem flashes do intro      :",run(".intro .flash,.intro [class*=flash]{display:none!important}"))
print("sem desenhos de fundo(svg):",run(".intro svg{display:none!important}"))
print("---- variantes de optimização (6x) ----")
HIDE='@keyframes m-show{to{visibility:visible}}html:not([data-intro]) body:has(.intro) main{visibility:hidden;animation:m-show 1ms steps(1,end) 4540ms forwards}'
CONTAIN='.intro{contain:strict}.scene{contain:strict}'
LAYERS='.spin,.spin-r,.tilt,.float,.bob,.rise,.pulse,.drift-y,.wave,.pop{will-change:transform,translate,rotate,scale}'
print("A contain               :",run(CONTAIN))
print("B main oculto sob intro :",run(HIDE))
print("C camadas p/ movimento  :",run(LAYERS))
print("A+B                     :",run(CONTAIN+HIDE))
print("A+B+C                   :",run(CONTAIN+HIDE+LAYERS))
print("---- que animação pesa (6x), média de 2 execuções ----")
def avg(css): 
    a=[run(css)[0] for _ in range(2)]; return round(sum(a)/2)
print("base                         :",avg(""))
print("sem s-push (zoom do desenho) :",avg(".art{animation:none!important}"))
print("sem traços a desenhar (.dr)  :",avg(".dr{animation:none!important;stroke-dashoffset:0!important}"))
print("sem movimentos próprios      :",avg(".spin,.spin-r,.tilt,.float,.bob,.rise,.pulse,.drift-y,.wave{animation:none!important}"))
print("sem pops                     :",avg(".pop{animation:none!important;scale:1!important}"))
