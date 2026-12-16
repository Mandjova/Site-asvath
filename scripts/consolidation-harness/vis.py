import http.server, threading, functools
from playwright.sync_api import sync_playwright
H=functools.partial(http.server.SimpleHTTPRequestHandler, directory="/home/claude/work/h/dist"); H.log_message=lambda *a,**k: None
srv=http.server.ThreadingHTTPServer(("127.0.0.1",8788),H); threading.Thread(target=srv.serve_forever,daemon=True).start()
Q="""()=>({v:getComputedStyle(document.querySelector('main')).visibility,intro:!!document.querySelector('.intro')})"""
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={"width":1280,"height":800})
    pg.add_init_script("window.__M=[];(function l(){const m=document.querySelector('main');const i=document.querySelector('.intro');if(m){window.__M.push([Math.round(performance.now()),getComputedStyle(m).visibility,!!i,i?getComputedStyle(i).clipPath:null])}requestAnimationFrame(l)})()")
    pg.goto("http://127.0.0.1:8788/index.html"); pg.wait_for_timeout(7000)
    M=pg.evaluate("window.__M")
    ch=[(M[0][0],M[0][1])]+[(b[0],b[1]) for a,b in zip(M,M[1:]) if a[1]!=b[1]]
    start=next(m[0] for m in M if m[2])  # 1.º frame com abertura
    print("main visibility (t ms desde 1.º frame):",[(t-start,v) for t,v in ch])
    cur=next((m[0]-start for m in M if m[3] and m[3]!='inset(0px)'),None)
    print("a cortina começa a abrir (clip-path ≠ inset(0)) a",cur,"ms")
    # skip a meio
    pg.goto("http://127.0.0.1:8788/index.html"); pg.wait_for_timeout(1500); pg.click(".intro-skip"); pg.wait_for_timeout(200)
    print("depois de «Saltar» (1,5 s):",pg.evaluate(Q))
    # replay
    pg.wait_for_timeout(9000); pg.evaluate("window.dispatchEvent(new Event('asv:intro-replay'))"); pg.wait_for_timeout(300)
    print("replay: início:",pg.evaluate(Q)); pg.wait_for_timeout(5600); print("replay: fim:",pg.evaluate(Q))
    b.close()
