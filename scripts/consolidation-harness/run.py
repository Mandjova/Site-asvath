import http.server, threading, functools, json, sys
from playwright.sync_api import sync_playwright
H=functools.partial(http.server.SimpleHTTPRequestHandler, directory="/home/claude/work/h/dist")
H.log_message=lambda *a,**k: None
srv=http.server.ThreadingHTTPServer(("127.0.0.1",8799),H); threading.Thread(target=srv.serve_forever,daemon=True).start()

SAMPLER = """
window.__S=[]; window.__T0=performance.now();
const sel={wm:'.hero-wordmark',h1:'.hero h1',lead:'.hero .lead',btn:'.hero-actions .btn',arc:'.hero-art .a-arc'};
(function loop(){
  const t=Math.round(performance.now()-window.__T0), r={t, intro:!!document.querySelector('.intro')};
  for(const k in sel){const e=document.querySelector(sel[k]); if(e){const cs=getComputedStyle(e); r[k]=+(+cs.opacity).toFixed(2); if(k==='h1'||k==='wm') r[k+'c']=cs.clipPath;}}
  const i=document.querySelector('.intro'); if(i) r.ic=getComputedStyle(i).clipPath;
  window.__S.push(r); requestAnimationFrame(loop);
})();
"""
def first_visible(S,key,thr=0.05):
    for r in S:
        if r.get(key,0)>thr: return r['t']
def maxjump(S,key,t_from=0):
    v=[(r['t'],r.get(key)) for r in S if r['t']>=t_from and r.get(key) is not None]
    return max((abs(b[1]-a[1]),b[0]) for a,b in zip(v,v[1:])) if len(v)>1 else None

def run(url, wait, action=None, label=""):
    with sync_playwright() as p:
        b=p.chromium.launch(); pg=b.new_page(viewport={"width":1280,"height":800})
        pg.add_init_script(SAMPLER)
        errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
        pg.goto("http://127.0.0.1:8799/index.html"+url); 
        if action: action(pg)
        pg.wait_for_timeout(wait)
        S=pg.evaluate("window.__S"); extra=pg.evaluate("({t0:document.documentElement.style.getPropertyValue('--hero-t0'),intro:document.documentElement.dataset.intro||null,hasIntro:!!document.querySelector('.intro')})")
        b.close()
    return S,extra,errs

print("=== A. Primeira visita completa (intro 5 s)")
S,ex,errs=run("",10000)
intro_end=next((r['t'] for r in S if not r['intro'] and r['t']>1000),None)
print("erros JS:",errs, "| extra:",ex)
for k in ["wm","h1","lead","btn","arc"]:
    print(f"  {k}: 1ª vez visível a {first_visible(S,k)} ms | maior salto/frame {maxjump(S,k)}")
print("  abertura removida do DOM a", intro_end,"ms")
cur=[(r['t'],r.get('ic')) for r in S if r.get('ic') and r['t']>4400][:1]
print("  1º frame da cortina (clip-path):", cur)

def timing(url, at_ms=900, action=None):
    with sync_playwright() as p:
        b=p.chromium.launch(); pg=b.new_page(viewport={"width":1280,"height":800})
        pg.goto("http://127.0.0.1:8799/index.html"+url); pg.wait_for_timeout(at_ms)
        if action: action(pg)
        r=pg.evaluate("""()=>{const A=document.getAnimations().filter(a=>a instanceof CSSAnimation);
          const life=A.find(a=>a.animationName==='i-life'); const out={};
          out.life = life? {start:life.startTime, dur:life.effect.getTiming().duration}:null;
          out.hero=A.filter(a=>/^ch-/.test(a.animationName)).map(a=>({n:a.animationName,eff:a.startTime+a.effect.getTiming().delay,dur:a.effect.getTiming().duration}));
          out.now=document.timeline.currentTime; return out}""")
        b.close(); return r
r=timing("")
ls=r['life']['start']; ef=sorted(h['eff']-ls for h in r['hero'])
print("\n=== A2. Desfasamento (ms, relativo ao início da abertura)")
print("  duração i-life:",r['life']['dur'],"| cortina começa a:",r['life']['dur']*0.91,"| 1º keyframe do Hero a:",round(ef[0]),"| último início de cascata a:",round(ef[-1]),"| nº animações do Hero:",len(ef))

def seq(S, key, t_from):
    v=[(r['t'],r[key]) for r in S if r['t']>=t_from and key in r]
    return v
print("\n=== B. «Saltar introdução» clicado ~1,5 s depois do início")
def clickskip(pg):
    pg.wait_for_timeout(600); pg.evaluate("window.__CLICK=performance.now()-window.__T0"); pg.click(".intro-skip")
S,ex,errs=run("",5000,clickskip)
ck=None
S2,ex2,_=S,ex,errs
# tempo do clique
with sync_playwright() as p:
    pass
print("  erros:",errs,"| intro no DOM no fim:",ex['hasIntro'],"| --hero-t0 inline:",repr(ex['t0']))
gone=next((r['t'] for r in S if not r['intro'] and r['t']>800),None)
print("  abertura removida a",gone,"ms")
for k in ["lead","btn"]:
    fv=first_visible(S,k); print(f"  {k}: 1ª vez visível a {fv} ms (=+{fv-gone if fv and gone else None} ms após remover) | maior salto/frame {maxjump(S,k)}")
full=[r for r in S if r['t']>gone]
print("  btn opacidade final:", full[-1].get('btn'), "| lead final:", full[-1].get('lead'))

print("\n=== C. Segunda visita (data-intro=skip)")
S,ex,errs=run("?skip",3500)
print("  erros:",errs,"| intro:",ex['intro'],"| abertura no DOM:",ex['hasIntro'])
for k in ["lead","btn"]: print(f"  {k}: 1ª vez visível a {first_visible(S,k)} ms | maior salto {maxjump(S,k)}")

print("\n=== D. Reprodução manual depois da entrada")
def replay(pg):
    pg.wait_for_timeout(9500)   # intro natural terminou, Hero assente
    pg.evaluate("window.__R=performance.now()-window.__T0"); pg.evaluate("window.dispatchEvent(new Event('asv:intro-replay'))")
S,ex,errs=run("",9500+2500,replay)
R=next(r['t'] for r in S if r['t']>9400 and r['intro'] is True) if any(r['intro'] and r['t']>9400 for r in S) else None
print("  erros:",errs,"| abertura voltou a aparecer a",R,"ms")
after=[r for r in S if R and r['t']>=R]
print("  Hero durante a reprodução: lead min/max",min(r['lead'] for r in after),max(r['lead'] for r in after),"| btn min/max",min(r['btn'] for r in after),max(r['btn'] for r in after),"(esperado 1/1: o Hero não volta a esconder-se)")

print("\n=== E. Versão lite (equipamento limitado)")
r=timing("?lite")
ls=r['life']['start']; ef=sorted(h['eff']-ls for h in r['hero'])
print("  duração i-life:",r['life']['dur'],"| cortina (91 %):",r['life']['dur']*0.91,"| 1º keyframe do Hero a:",round(ef[0]))
