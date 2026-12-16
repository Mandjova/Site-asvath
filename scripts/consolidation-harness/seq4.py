import http.server, threading, functools
from playwright.sync_api import sync_playwright
from PIL import Image
H=functools.partial(http.server.SimpleHTTPRequestHandler, directory="/home/claude/work/h/dist4"); H.log_message=lambda *a,**k: None
srv=http.server.ThreadingHTTPServer(("127.0.0.1",8769),H); threading.Thread(target=srv.serve_forever,daemon=True).start()
HW="Object.defineProperty(navigator,'hardwareConcurrency',{get:()=>8});Object.defineProperty(navigator,'deviceMemory',{get:()=>8});"
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={"width":1280,"height":760})
    pg.add_init_script(HW)
    pg.goto("http://127.0.0.1:8769/index.html?skip")
    print("modo:",pg.evaluate("document.documentElement.dataset.mo"))
    # pausar e saltar no tempo todas as animações CSS do hero (como na abertura)
    pg.evaluate("document.getAnimations().forEach(a=>a.pause())")
    shots=[]
    for t in (250,700,1100,1500,2000,2800):
        pg.evaluate("t=>document.getAnimations().forEach(a=>{a.currentTime=t})",t); pg.wait_for_timeout(80)
        f=f"/home/claude/work/h/vseq_{t}.png"; pg.screenshot(path=f,clip={"x":0,"y":70,"width":1280,"height":690}); shots.append(f)
    b.close()
ims=[Image.open(f).resize((640,345)) for f in shots]
W=Image.new("RGB",(640*3,345*2))
for i,im in enumerate(ims): W.paste(im,((i%3)*640,(i//3)*345))
W.save("/home/claude/work/h/vseq_sheet.png")
