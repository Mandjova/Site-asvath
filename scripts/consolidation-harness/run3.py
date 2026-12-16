import http.server, threading, functools
from playwright.sync_api import sync_playwright
H=functools.partial(http.server.SimpleHTTPRequestHandler, directory="/home/claude/work/h/dist"); H.log_message=lambda *a,**k: None
srv=http.server.ThreadingHTTPServer(("127.0.0.1",8796),H); threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(); pg.goto("http://127.0.0.1:8796/index.html?skip"); pg.wait_for_timeout(300)
    print(pg.evaluate("""()=>{const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');document.body.append(svg);
      const mk=c=>{const e=document.createElementNS('http://www.w3.org/2000/svg','path');e.setAttribute('class',c);svg.append(e);const s=getComputedStyle(e);return c+' → '+s.animationName+' / '+s.animationDuration};
      return [mk('wave wave-1'),mk('wave wave-2'),mk('float'),mk('float float-2')]}"""))
    b.close()
