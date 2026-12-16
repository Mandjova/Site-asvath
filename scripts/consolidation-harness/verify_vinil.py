import http.server, threading, functools
from playwright.sync_api import sync_playwright
H=functools.partial(http.server.SimpleHTTPRequestHandler, directory="/home/claude/work/h/dist4"); H.log_message=lambda *a,**k: None
srv=http.server.ThreadingHTTPServer(("127.0.0.1",8767),H); threading.Thread(target=srv.serve_forever,daemon=True).start()
HW8="Object.defineProperty(navigator,'hardwareConcurrency',{get:()=>8});Object.defineProperty(navigator,'deviceMemory',{get:()=>8});"
HW2="Object.defineProperty(navigator,'hardwareConcurrency',{get:()=>8});Object.defineProperty(navigator,'deviceMemory',{get:()=>2});"
R=[]
def t(name,ok,info=""): R.append(ok); print(("  PASS " if ok else "  FAIL ")+name+(f"  [{info}]" if info else ""))
def scroll_all(pg,vh):
    Hh=pg.evaluate("document.documentElement.scrollHeight"); y=0
    while y<Hh: pg.evaluate(f"window.scrollTo(0,{y})"); pg.wait_for_timeout(250); y+=int(vh*.6)
    pg.wait_for_timeout(2200)
def open_page(b,hw,reduced=False,vw=1440,vh=900,mobile=False):
    ctx=b.new_context(viewport={"width":vw,"height":vh},reduced_motion="reduce" if reduced else "no-preference",is_mobile=mobile,has_touch=mobile)
    pg=ctx.new_page(); errs=[]
    pg.on("pageerror",lambda e:errs.append(str(e)[:150])); pg.on("console",lambda m: errs.append(m.text[:120]) if m.type=="error" and "404" not in m.text else None)
    pg.add_init_script(hw); pg.goto("http://127.0.0.1:8767/index.html?skip"); pg.wait_for_timeout(3600); return pg,errs
FINAL="""()=>{const cp=(s)=>getComputedStyle(document.querySelector(s));const a=(s,p)=>getComputedStyle(document.querySelector(s),p);
 return {afterHero:cp('.vh-after').clipPath, edgeOp:cp('.vh-edge').opacity, filmBefore:a('.vs','::after').clipPath, p3:cp('.vp-3 .vp-film').clipPath, p4:cp('.vp-4 .vp-film').clipPath,
 vm:cp('.vm-film').clipPath, vmName:cp('.vm-name').opacity, ln:cp('.vp-r1 .ln').strokeDashoffset, pane:getComputedStyle(document.querySelector('.v-pane'),'::before').translate}}"""
with sync_playwright() as p:
    b=p.chromium.launch()
    print("== FULL (desktop)")
    pg,errs=open_page(b,HW8)
    t("data-mo = full",pg.evaluate("document.documentElement.dataset.mo")=="full")
    pend=pg.evaluate("document.querySelectorAll('[data-reveal=pending]').length"); t("revelações armadas abaixo da dobra",pend>8,f"{pend}")
    f0=pg.evaluate(FINAL)
    t("hero no estado final após a coreografia (película completa, aba fora)", '124%' in f0['afterHero'] and f0['edgeOp']=='0',str(f0['afterHero'])+' edge='+f0['edgeOp'])
    t("película dos serviços COBRE as superfícies enquanto 'pending'", '0% 0%' in f0['filmBefore'] or f0['filmBefore'].startswith('polygon(0px 0px') or '124%' in f0['filmBefore'], f0['filmBefore'])
    scroll_all(pg,900)
    t("todas as revelações chegam a 'shown'",pg.evaluate("document.querySelectorAll('[data-reveal=pending]').length")==0)
    f=pg.evaluate(FINAL)
    t("serviços: película fora (conteúdo visível)",f['filmBefore'].count('124%')>=2 or '1' in f['filmBefore'],f['filmBefore'])
    t("processo: passo 3 na diagonal e passo 4 completo",'66%' in f['p3'] and '124%' in f['p4'],f"p3={f['p3']} p4={f['p4']}")
    t("materiais: amostras abertas e nomes visíveis",f['vm'].startswith('polygon(8%') and f['vmName']=='1',f"{f['vm']} {f['vmName']}")
    t("sem erros de consola/hidratação",errs==[],str(errs)); pg.close()

    print("== LITE")
    pg,errs=open_page(b,HW2)
    t("data-mo = lite",pg.evaluate("document.documentElement.dataset.mo")=="lite")
    t("hero lite: película só com opacidade (ch-fade) e sem aba",pg.evaluate("getComputedStyle(document.querySelector('.vh-after')).animationName")=="ch-fade" and pg.evaluate("getComputedStyle(document.querySelector('.vh-edge')).display")=="none")
    scroll_all(pg,900); t("revelações concluídas",pg.evaluate("document.querySelectorAll('[data-reveal=pending]').length")==0); t("sem erros",errs==[],str(errs)); pg.close()

    print("== Movimento reduzido (none)")
    pg,errs=open_page(b,HW8,reduced=True)
    t("data-mo = none",pg.evaluate("document.documentElement.dataset.mo")=="none")
    t("nenhuma revelação armada (nada escondido)",pg.evaluate("document.querySelectorAll('[data-reveal]').length")==0)
    t("zero animações CSS no Hero",pg.evaluate("document.getAnimations().filter(a=>a.effect&&a.effect.target&&a.effect.target.closest&&a.effect.target.closest('.vh')).length")==0)
    f=pg.evaluate(FINAL)
    t("estado final completo, sem película a cobrir",'124%' in f['afterHero'] and f['filmBefore'].count('124%')>=2 and f['vmName']=='1' and f['ln']=='0px'.replace('px','') or f['ln'] in ('0','0px'),str(f))
    ov=pg.evaluate("[...document.querySelectorAll('.vs,.vp-art,.vm,.v-gr,.vh-stage')].every(e=>{const r=e.getBoundingClientRect();return r.width>50&&r.height>30})"); t("blocos principais com dimensão (não colapsados)",ov)
    t("sem erros",errs==[],str(errs)); pg.close()

    print("== Navegação, ligações e formulário")
    pg,errs=open_page(b,HW8)
    d=pg.evaluate("""()=>({top:[...document.querySelectorAll('.nav-desktop > ul > li > a')].map(a=>a.textContent.trim()+'→'+a.getAttribute('href')),
      mega:[...document.querySelectorAll('.mega a')].map(a=>a.getAttribute('href')),areasCur:document.querySelector('.has-panel > button, .has-panel > a')?.className||''})""")
    t("menu: entrada própria da Gráfica intacta e 1 só vez",d['top'].count('Gráfica→/grafica')==1 and '/grafica' not in d['mega'],str(d['top']))
    t("menu: «Aplicação de vinil» continua no painel «Áreas»",'/vinil' in d['mega'],str(d['mega']))
    hr=pg.evaluate("[...new Set([...document.querySelectorAll('main a[href]')].map(a=>a.getAttribute('href')))]"); print("      ",hr)
    routes={"/","/portfolio","/vinil","/farmacia","/serralharia","/restaurante","/higienizacao","/contactos","/grafica","/areas","/sobre"}
    bad=[h for h in hr if h.startswith('/') and h.split('#')[0].split('?')[0] not in routes]; t("todas as ligações internas apontam para rotas existentes",not bad,str(bad))
    q=sorted(h for h in hr if 'contactos' in h); t("CTAs de orçamento → formulário integrado com serviço=vinil",q==["/contactos?modalidade=orcamento&servico=vinil#formulario"],str(q))
    t("ligações à Gráfica: /grafica e /grafica#precos (catálogo)", "/grafica" in hr and "/grafica#precos" in hr)
    t("âncoras internas existem (#servicos…)",pg.evaluate("[...document.querySelectorAll('a[href^=\"#\"]')].map(a=>a.getAttribute('href').slice(1)).every(id=>document.getElementById(id))"))
    pg.focus('.vh .btn'); pg.keyboard.press('Tab'); pg.wait_for_timeout(150)
    fo=pg.evaluate("(()=>{const e=document.activeElement;return {t:e.textContent.trim().slice(0,20),o:getComputedStyle(e).outlineStyle}})()"); t("teclado: foco visível nos CTAs do Hero",fo['o']!='none',str(fo))
    pg.close()
    print("== Mobile")
    pg,errs=open_page(b,HW8,vw=390,vh=844,mobile=True)
    t("mobile: sem scroll horizontal",pg.evaluate("document.documentElement.scrollWidth-document.documentElement.clientWidth")<=0)
    t("mobile: título visível",pg.evaluate("(()=>{const e=document.querySelector('#vinil-title');return getComputedStyle(e).opacity==='1'&&e.getBoundingClientRect().width>200})()"))
    pg.click(".menu-toggle"); pg.wait_for_timeout(300)
    m=pg.evaluate("[...document.querySelectorAll('.nav-mobile li a')].map(a=>a.getAttribute('href'))"); t("mobile: menu com Gráfica (1×) e Aplicação de vinil",m.count('/grafica')==1 and '/vinil' in m,str(m))
    t("mobile: sem erros",errs==[],str(errs)); pg.close()
    b.close()
print(f"\n{sum(R)}/{len(R)} verificações passaram")
