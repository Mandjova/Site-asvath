import http.server, threading, functools, re
from playwright.sync_api import sync_playwright
H=functools.partial(http.server.SimpleHTTPRequestHandler, directory="/home/claude/work/h/dist3"); H.log_message=lambda *a,**k: None
srv=http.server.ThreadingHTTPServer(("127.0.0.1",8778),H); threading.Thread(target=srv.serve_forever,daemon=True).start()
HW8="Object.defineProperty(navigator,'hardwareConcurrency',{get:()=>8});Object.defineProperty(navigator,'deviceMemory',{get:()=>8});"
HW2="Object.defineProperty(navigator,'hardwareConcurrency',{get:()=>8});Object.defineProperty(navigator,'deviceMemory',{get:()=>2});"
R=[]
def t(name,ok,info=""): R.append(ok); print(("  PASS " if ok else "  FAIL ")+name+(f"  [{info}]" if info else ""))
def scroll_all(pg,vh):
    H=pg.evaluate("document.documentElement.scrollHeight"); y=0
    while y<H: pg.evaluate(f"window.scrollTo(0,{y})"); pg.wait_for_timeout(250); y+=int(vh*.6)
    pg.wait_for_timeout(1800)
def open_page(b,hw,reduced=False,vw=1440,vh=900,mobile=False):
    ctx=b.new_context(viewport={"width":vw,"height":vh},reduced_motion="reduce" if reduced else "no-preference",is_mobile=mobile,has_touch=mobile)
    pg=ctx.new_page(); errs=[]
    pg.on("pageerror",lambda e:errs.append(str(e)[:150])); pg.on("console",lambda m: errs.append(m.text[:120]) if m.type=="error" and "404" not in m.text else None)
    pg.add_init_script(hw); pg.goto("http://127.0.0.1:8778/index.html?skip"); pg.wait_for_timeout(2600); return pg,errs

with sync_playwright() as p:
    b=p.chromium.launch()
    print("== Modo FULL (desktop)")
    pg,errs=open_page(b,HW8)
    t("data-mo = full",pg.evaluate("document.documentElement.dataset.mo")=="full")
    pend=pg.evaluate("document.querySelectorAll('[data-reveal=pending]').length"); t("revelações armadas abaixo da dobra",pend>5,f"{pend} pendentes")
    t("hero visível sem esperar (título, CTA)",pg.evaluate("[...document.querySelectorAll('.gh h1,.gh .btn')].every(e=>getComputedStyle(e).opacity==='1')"))
    scroll_all(pg,900)
    t("todas as revelações chegam a 'shown'",pg.evaluate("document.querySelectorAll('[data-reveal=pending]').length")==0)
    st=pg.evaluate("""()=>({band:getComputedStyle(document.querySelector('.gv-band-3')).scale,layer:getComputedStyle(document.querySelector('.gv-l-1')).rotate,mark:getComputedStyle(document.querySelector('.g-mark')).backgroundSize})""")
    t("visuais dos serviços no estado final",st['band'] in('none','1','1 1') and st['layer']=='9deg' and '100%' in st['mark'],str(st))
    t("sem erros de consola/hidratação",errs==[],str(errs))
    pg.close()

    print("== Modo LITE (equipamento fraco)")
    pg,errs=open_page(b,HW2)
    t("data-mo = lite",pg.evaluate("document.documentElement.dataset.mo")=="lite")
    t("hero lite: folhas só com opacidade (ch-fade)",pg.evaluate("getComputedStyle(document.querySelector('.gh-sheet-front')).animationName")=="ch-fade")
    scroll_all(pg,900); t("revelações concluídas em lite",pg.evaluate("document.querySelectorAll('[data-reveal=pending]').length")==0)
    t("sem erros",errs==[],str(errs)); pg.close()

    print("== Movimento reduzido (none)")
    pg,errs=open_page(b,HW8,reduced=True)
    t("data-mo = none",pg.evaluate("document.documentElement.dataset.mo")=="none")
    t("nenhuma revelação armada (nada escondido)",pg.evaluate("document.querySelectorAll('[data-reveal]').length")==0)
    t("zero animações CSS no Hero",pg.evaluate("document.getAnimations().filter(a=>a.effect&&a.effect.target&&a.effect.target.closest&&a.effect.target.closest('.gh')).length")==0)
    st=pg.evaluate("""()=>({b:getComputedStyle(document.querySelector('.gv-band-1')).scale,m:getComputedStyle(document.querySelector('.g-mark')).backgroundSize,o:[...document.querySelectorAll('.gp-num,.gh-letter,.gh-dot,.gh-sw')].every(e=>getComputedStyle(e).opacity==='1')})""")
    t("conteúdo e visuais completos e estáticos",st['b'] in('none','1','1 1') and '100%' in st['m'] and st['o'],str(st))
    t("sem erros",errs==[],str(errs)); pg.close()

    print("== Navegação")
    pg,errs=open_page(b,HW8)
    d=pg.evaluate("""()=>({
      top:[...document.querySelectorAll('.nav-desktop > ul > li > a')].map(a=>a.textContent.trim()+'→'+a.getAttribute('href')),
      mega:[...document.querySelectorAll('.mega a')].map(a=>a.getAttribute('href')),
      cur:document.querySelector('.nav-grafica').getAttribute('aria-current'),
      count:document.querySelectorAll('.nav-desktop a[href="/grafica"]').length})""")
    t("desktop: entrada própria «Gráfica» → /grafica",'Gráfica→/grafica' in d['top'],str(d['top']))
    t("desktop: só 1 ligação a /grafica no menu e nenhuma duplicada no painel «Áreas»",d['count']==1 and '/grafica' not in d['mega'],f"count={d['count']} mega={d['mega']}")
    t("desktop: estado activo (aria-current=page) em /grafica",d['cur']=='page')
    # hover e foco
    pg.hover('.nav-grafica'); pg.wait_for_timeout(400)
    sc=pg.evaluate("getComputedStyle(document.querySelector('.nav-grafica-dot')).scale"); t("hover: ponto cresce",sc not in ('none','1'),sc)
    pg.mouse.move(5,300); pg.keyboard.press("Tab")
    pg.evaluate("document.querySelector('.nav-grafica').focus()"); pg.keyboard.press("Shift+Tab"); pg.keyboard.press("Tab"); pg.wait_for_timeout(200)
    fo=pg.evaluate("(()=>{const a=document.querySelector('.nav-grafica');return {f:document.activeElement===a,o:getComputedStyle(a).outlineStyle,w:getComputedStyle(a).outlineWidth}})()")
    t("teclado: foco visível na entrada Gráfica",fo['f'] and fo['o']!='none',str(fo))
    pg.close()
    pg,errs=open_page(b,HW8,vw=390,vh=844,mobile=True)
    pg.click(".menu-toggle"); pg.wait_for_timeout(300)
    m=pg.evaluate("""()=>({links:[...document.querySelectorAll('#'+document.querySelector('.menu-toggle').getAttribute('aria-controls')+' li a')].map(a=>a.textContent.trim().replace(/\\s+/g,' ')+'→'+a.getAttribute('href')),vis:!document.querySelector('.nav-mobile').hidden})""")
    print("      menu mobile:",m['links'])
    t("mobile: menu abre e tem «Gráfica» → /grafica uma só vez",m['vis'] and sum(1 for l in m['links'] if l.endswith('→/grafica'))==1)
    pg.screenshot(path="/home/claude/work/h/menu_mobile.png"); pg.close()

    print("== Ligações e formulário")
    pg,_=open_page(b,HW8)
    hr=pg.evaluate("[...new Set([...document.querySelectorAll('main a[href]')].map(a=>a.getAttribute('href')))]")
    print("      ",hr)
    routes={"/","/portfolio","/vinil","/farmacia","/serralharia","/restaurante","/higienizacao","/contactos","/grafica","/areas","/sobre"}
    bad=[h for h in hr if h.startswith('/') and h.split('#')[0].split('?')[0] not in routes]
    t("todas as ligações internas apontam para rotas existentes",not bad,str(bad))
    q=[h for h in hr if 'contactos' in h]; t("CTAs de orçamento → formulário integrado (modalidade=orcamento&servico=grafica#formulario)",q==["/contactos?modalidade=orcamento&servico=grafica#formulario"],str(q))
    ids=pg.evaluate("[...document.querySelectorAll('a[href^=\"#\"]')].map(a=>a.getAttribute('href').slice(1)).every(id=>document.getElementById(id))"); t("âncoras internas (#servicos, …) existem",ids)
    b.close()
print(f"\n{sum(R)}/{len(R)} verificações passaram")
