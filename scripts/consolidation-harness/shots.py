import http.server, threading, functools
from playwright.sync_api import sync_playwright
from PIL import Image
H=functools.partial(http.server.SimpleHTTPRequestHandler, directory="/home/claude/work/h/dist"); H.log_message=lambda *a,**k: None
srv=http.server.ThreadingHTTPServer(("127.0.0.1",8797),H); threading.Thread(target=srv.serve_forever,daemon=True).start()
times=[500,1500,2500,3500,4300,4750,5000,5800]
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={"width":960,"height":540})
    pg.goto("http://127.0.0.1:8797/index.html"); 
    pg.wait_for_function("document.querySelector('.intro')")
    # pausa e salta por tempo: usar a timeline das animações para fotogramas exactos
    pg.evaluate("window.__A=document.getAnimations()")
    files=[]
    for t in times:
        pg.evaluate("""t=>{const base=document.getAnimations().find(a=>a.animationName==='i-life'); 
          const s=base?base.startTime:0; window.__s=window.__s??s; 
          document.getAnimations().forEach(a=>{a.pause(); a.currentTime=a.__ct??0});}""",t)
        break
    # abordagem simples: reiniciar com todas as animações pausadas e avançar currentTime = t para as animações CSS (delays incluídos)
    for t in times:
        pg.evaluate("""t=>{document.getAnimations().forEach(a=>{a.pause(); a.currentTime=t;});}""",t)
        pg.wait_for_timeout(120)
        f=f"/home/claude/work/h/s_{t}.png"; pg.screenshot(path=f); files.append(f)
    b.close()
ims=[Image.open(f).resize((480,270)) for f in files]
W=Image.new("RGB",(480*4,270*2))
for i,im in enumerate(ims): W.paste(im,((i%4)*480,(i//4)*270))
W.save("/home/claude/work/h/sheet.png")
