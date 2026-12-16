import http.server, threading, functools
from playwright.sync_api import sync_playwright
H=functools.partial(http.server.SimpleHTTPRequestHandler, directory="/home/claude/work/h/dist"); H.log_message=lambda *a,**k: None
srv=http.server.ThreadingHTTPServer(("127.0.0.1",8777),H); threading.Thread(target=srv.serve_forever,daemon=True).start()
def rgb(h): h=h.lstrip('#'); return f"rgb({int(h[0:2],16)}, {int(h[2:4],16)}, {int(h[4:6],16)})"
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={"width":960,"height":540})
    pg.goto("http://127.0.0.1:8777/index.html?skip"); pg.wait_for_timeout(500)
    r=pg.evaluate("""()=>{const out={};const mk=(cls,tag='div')=>{const e=document.createElement(tag);e.className=cls;document.body.append(e);return e};
      const vm=mk('marquee v-marquee'); const cs=getComputedStyle(vm); out.vm=[cs.backgroundColor,cs.color];
      const gm=mk('marquee g-marquee'); const cg=getComputedStyle(gm); out.gm=[cg.backgroundColor,cg.color];
      const root=getComputedStyle(document.documentElement); for(const k of ['--vinil-tinta','--vinil-coral','--vinil-amarelo','--vinil-papel','--grafica-preto','--grafica-dourado','--grafica-creme','--grafica-laranja','--asv-carvao','--asv-champagne','--asv-branco-quente','--farm-verde-profundo','--serr-cobre','--rol-ambar','--hig-turquesa']) out[k]=root.getPropertyValue(k).trim();
      const th=(n)=>{const e=document.createElement('div');e.setAttribute('data-theme',n);document.body.append(e);const c=getComputedStyle(e);return [c.getPropertyValue('--bg').trim(),c.getPropertyValue('--fg').trim(),c.getPropertyValue('--accent').trim(),c.getPropertyValue('--btn-bg').trim()]};
      out.themeFarm=th('farmacia-dark'); out.themeSerr=th('serralharia-light'); out.themeHig=th('higienizacao-dark'); out.themeRol=th('restaurante-light'); out.themeCorp=th('dark'); return out}""")
    for k,v in r.items(): print(f"{k:22s}",v)
    ok=(r['vm']==[rgb('#F2C94D'),rgb('#171717')] and r['--vinil-coral'].upper()=='#F04B35' and r['--vinil-papel'].upper()=='#F5F1E8' and r['gm']==[rgb('#FF5A1F'),rgb('#101010')])
    print("VINIL inalterado e Gráfica nova:", "OK" if ok else "FALHA")
    # cena da Gráfica na abertura (2.ª), com a paleta nova
    pg.goto("http://127.0.0.1:8777/index.html"); pg.wait_for_timeout(400)
    pg.evaluate("document.getAnimations().forEach(a=>a.pause())")
    pg.evaluate("document.getAnimations().forEach(a=>{a.currentTime=1500})"); pg.wait_for_timeout(120)
    pg.screenshot(path="/home/claude/work/h/intro_grafica_scene.png")
    b.close()
