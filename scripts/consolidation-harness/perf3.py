import http.server, threading, functools, sys, json
from playwright.sync_api import sync_playwright
H=functools.partial(http.server.SimpleHTTPRequestHandler, directory="/home/claude/work/h/dist2"); H.log_message=lambda *a,**k: None
srv=http.server.ThreadingHTTPServer(("127.0.0.1",8793),H); threading.Thread(target=srv.serve_forever,daemon=True).start()
def go(rate, wait, url="", cap=None):
    with sync_playwright() as p:
        b=p.chromium.launch(args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"]); pg=b.new_page(viewport={"width":1366,"height":768})
        c=pg.context.new_cdp_session(pg); c.send("Emulation.setCPUThrottlingRate",{"rate":rate})
        errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)[:120])); pg.on("console",lambda m: errs.append(m.text[:100]) if m.type=="error" and "404" not in m.text else None)
        pg.add_init_script("window.__L=[];new MutationObserver(()=>{const c=document.querySelector('.pf-canvas');const i=!!document.querySelector('.intro');const e=document.querySelector('.pf');window.__L.push([Math.round(performance.now()),i,!!c,e&&e.dataset.pf,c&&c.dataset.backend,c&&c.dataset.requestedBackend])}).observe(document,{subtree:true,childList:true,attributes:true});"+(f"sessionStorage.setItem('asv-pf-cap','{cap}');" if cap else ""))
        pg.goto("http://127.0.0.1:8793/index.html"+url); pg.wait_for_timeout(wait)
        L=pg.evaluate("window.__L"); st=pg.evaluate("(()=>{const e=document.querySelector('.pf');const c=document.querySelector('.pf-canvas');return {pf:e&&e.dataset.pf, backend:e&&e.dataset.pfBackend, req:c&&c.dataset.requestedBackend, cap:sessionStorage.getItem('asv-pf-cap')}})()")
        b.close()
    first_canvas=next((l[0] for l in L if l[2]),None); intro_gone=next((l[0] for l in L if not l[1] and l[0]>800),None)
    return first_canvas,intro_gone,st,errs
print("1) 1x: canvas só depois da abertura?")
fc,ig,st,errs=go(1,9000); print("   abertura sai a",ig,"ms | primeiro <canvas> montado a",fc,"ms | estado:",st,"| erros:",errs)
print("2) 1x, segunda visita (?skip): arranca logo")
fc,ig,st,errs=go(1,3000,"?skip"); print("   primeiro <canvas> a",fc,"ms | estado:",st,"| erros:",errs)
print("3) 1x durante 9 s depois do arranque: NÃO deve degradar")
fc,ig,st,errs=go(1,9000,"?skip"); print("   estado:",st,"| erros:",errs)
print("4) CPU 12x (PC muito fraco): deve degradar e memorizar o degrau")
fc,ig,st,errs=go(12,16000,"?skip"); print("   estado:",st,"| erros:",errs)
print("5) página seguinte já começa no degrau memorizado (cap=low)")
fc,ig,st,errs=go(1,2500,"?skip",cap="low"); print("   estado:",st,"| erros:",errs)
