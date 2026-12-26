import base64,re,subprocess,os,html
R=os.getcwd(); OLD='origin/main'; out='/private/tmp/claude-501/s/985838834389/scratchpad/pg-icons'; os.makedirs(out,exist_ok=True)
P=lambda d:'hub/public/'+(d+'/' if d else '')+'icon.svg' if d in('math','reading','games','stickers') else f'apps/{d}/public/icon.svg'
def u(d,old): 
    b=subprocess.run(['git','show',OLD+':'+P(d)],capture_output=True).stdout if old else open(P(d),'rb').read(); return 'data:image/svg+xml;base64,'+base64.b64encode(b).decode()
def pic(d,w): return f'<span class="p" style="width:{w}px;height:{w}px"><img class="n" src="{u(d,0)}" alt="" width="{w}" height="{w}"><img class="o" src="{u(d,1)}" alt="" width="{w}" height="{w}"></span>'
S=[('Math','#c9670a','#fff0dc',[('snap','PreK Math'),('regroup','Regroup!'),('doubles','Doubles'),('fractions','Fraction Feast'),('maps','Maps & Grids'),('measure','Measure, Time & Money')]),
('Reading & Writing','#0c7a62','#e0f3ed',[('grammar','Grammar!'),('articulate','Articulate'),('letters','Letter Lane'),('read','Read Aloud'),('spell','Spelling'),('write','Writing Skills')]),
('Watch & Sing','#b5472c','#ffece6',[('watch','Watch & Sing')]),
('Games','#5d38ad','#eee7fc',[('games','Games'),('candles','Candle Rack'),('usher','Mass Usher'),('porter','Monastery Porter'),('match','Saints Match'),('garden','Garden Givers'),('procession','Procession!'),('belltower','Bell Tower'),('kitchen','Convent Kitchen')])]
E_=html.escape
p=open('docs/wip/prek-voice-page/copy/index.html').read(); notes=p[p.index('<style>#nb{'):p.index('</body>')].replace('bottom:calc(190px + env(safe-area-inset-bottom,0px))','bottom:16px').replace('Back to the app','Back to the icons')
nav=''.join(f'<li>{pic(d,58)}<b>{n}</b></li>' for d,n in(('math','Math'),('reading','Reading'),('watch','Watch'),('games','Games'),('stickers','Stickers')))
body=''.join(f'<section style="--c:{c};--g:{g}"><h2>{E_(t)}</h2><ul>'+''.join(f'<li>{pic(d,96)}<b>{E_(n)}</b></li>' for d,n in l)+'</ul></section>' for t,c,g,l in S)
open(out+'/index.html','w').write(f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Angelio: the new icons</title>
<meta name="claude:search" content="A review page of new voxel icons for the Angelio homepage and its learning apps and games, with a switch between the old and new icons and a Notes button.">
<style>:root{{color-scheme:light}}*{{box-sizing:border-box}}body{{margin:0;background:linear-gradient(#7cc0ff,#f2f9ff 620px);color:#183153;font:600 16px/1.4 Nunito,ui-rounded,system-ui,sans-serif;padding:20px 14px 90px}}main{{max-width:860px;margin:auto}}h1{{margin:0;text-align:center;font-size:32px;line-height:1.1}}h2{{margin:0 0 12px;color:var(--c);font-size:22px}}
ul{{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:12px}}nav ul{{grid-template-columns:repeat(5,minmax(0,1fr));gap:4px;max-width:420px;margin:18px auto}}li{{text-align:center;min-width:0}}li b{{display:block;margin-top:6px;overflow-wrap:break-word}}nav b{{font-size:14px}}section{{background:var(--g);border-radius:24px;padding:16px;margin-top:18px}}section li{{background:#fff;border-radius:18px;padding:14px 8px 12px}}
.p{{display:inline-block;position:relative}}.p img{{position:absolute;inset:0;border-radius:25%}}.o,.old .n{{visibility:hidden}}.old .o{{visibility:visible}}nav .p img{{box-shadow:0 0 0 3px #fff}}
.sw{{display:flex;justify-content:center;gap:8px;position:sticky;top:8px;z-index:5;margin-top:14px}}.sw button{{min-height:46px;padding:0 22px;border:0;border-radius:23px;font:800 16px Nunito,ui-rounded,system-ui,sans-serif;background:#fff;color:#183153;box-shadow:0 2px 6px #0003}}.sw [aria-pressed=true]{{background:#183153;color:#fff}}</style></head><body><main>
<h1>Your new icons</h1><div class="sw"><button id="bn" aria-pressed="true">New</button><button id="bo" aria-pressed="false">Old</button></div><nav aria-label="Homepage buttons"><ul>{nav}</ul></nav>{body}</main>
<script>{{const n=document.getElementById("bn"),o=document.getElementById("bo"),f=(x)=>{{document.body.classList.toggle("old",x);o.setAttribute("aria-pressed",x);n.setAttribute("aria-pressed",!x)}};n.onclick=()=>f(false);o.onclick=()=>f(true)}}</script>{notes}</body></html>''')
print(os.path.getsize(out+'/index.html')//1024,'KB')
