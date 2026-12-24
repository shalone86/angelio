"""One-page private copy of PreK Math from $rel: python3 copybuild.py"""
import re,os,json,base64,subprocess,shutil
shutil.rmtree('new',ignore_errors=True); shutil.copytree('../rel/apps/snap/public','new/copy',ignore=shutil.ignore_patterns('.DS_Store','said'))
shutil.copytree('copy/ext','new/copy/ext'); shutil.copy('copy/index.html','new/copy/index.html')
for f in('kit/front.js','kit/front-look.js'): shutil.copy('copy/js/'+f,'new/copy/js/'+f)
p='new/copy/js/kit/ui.js'; u=open(p).read()
for a,c in (('src="https://angelio.org/stickers/art/${esc(s.slice(4))}.svg"','src="${A(`ext/art/${s.slice(4)}.svg`)}"'),('src="https://angelio.org/stickers/pics/${esc(pic)}.webp"','src="${A(`ext/pics/${pic}.webp`)}"'),('src="https://angelio.org/icon.svg"','src="${A("ext/hub.svg")}"')): assert a in u,a; u=u.replace(a,c)
open(p,'w').write(u); shutil.rmtree('new/copy/ext/vox',ignore_errors=True); shutil.copytree('../rel/hub/public/stickers/pics','new/copy/ext/pics')
p='new/copy/js/host-voice.js'; u=open(p).read(); a='new URL(`../said/${who}/${id}.m4a?v=${HOST_VERSION}`, import.meta.url).href'; assert a in u; u=u.replace(a,'SAID[who][id]'); open(p,'w').write(u)
p='new/copy/js/things.js'; s=open(p).read()
for a,b in(('src="things/${THING_PICS[emoji]}.webp"','src="${A(`things/${THING_PICS[emoji]}.webp`)}"'),('src="things/${file}.webp"','src="${A(`things/${file}.webp`)}"'),('new Image().src = `things/${n}.webp`','new Image().src = A(`things/${n}.webp`)')): assert a in s,a; s=s.replace(a,b)
open(p,'w').write(s); C='new/copy/'
r=subprocess.run(['/Users/shalone/quickstart/node_modules/.bin/esbuild',C+'js/app.js','--bundle','--format=esm','--charset=utf8'],capture_output=True,text=True); assert r.returncode==0,r.stderr; js=r.stdout.replace('</script','<\\/script')
mt={'.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2'}
b=lambda p:'data:%s;base64,'%mt[os.path.splitext(p)[1]]+base64.b64encode(open(p,'rb').read()).decode()
F={os.path.relpath(os.path.join(d,x),C):b(os.path.join(d,x)) for t in('things','pics','ext') for d,_,fs in os.walk(C+t) for x in fs if x.endswith(('.webp','.svg'))}
h=open(C+'index.html').read()
fc=re.sub(r'url\(([\w-]+\.woff2)\)',lambda m:'url(%s)'%b(C+'ext/'+m[1]),open(C+'ext/fonts.css').read())
css=lambda n:re.sub(r'url\("\.\./([\w/.-]+)"\)',lambda m:'url("%s")'%b(C+m[1]),open(C+'css/'+n).read())
h=h.replace('<link rel="stylesheet" href="ext/fonts.css">','<style>'+fc+'</style>').replace('<link rel="stylesheet" href="css/base.css">','<style>'+css('base.css')+'</style>').replace('<link rel="stylesheet" href="css/app.css">','<style>'+css('app.css')+'</style>')
h=h.replace('src="ext/hub.svg"','src="%s"'%F['ext/hub.svg']).replace('src="ext/math.svg"','src="%s"'%F['ext/math.svg']); h=re.sub(r'  <link rel="icon"[^\n]*\n','',h)
h=h.replace('<script type="module" src="js/app.js"></script>','<script>window.FILES='+json.dumps(F)+';window.A=(p)=>FILES[p]||"";</script>\n  <script type="module">'+js+'</script>')
os.makedirs('one',exist_ok=True); SD='../rel/apps/snap/public/said/'; tags=''
for who in sorted(os.listdir(SD)):
    if who[0]=='.': continue
    open(f'one/said-{who}.js','w').write('(window.SAID=window.SAID||{})['+json.dumps(who)+']='+json.dumps({f[:-4]:'data:audio/mp4;base64,'+base64.b64encode(open(SD+who+'/'+f,'rb').read()).decode() for f in sorted(os.listdir(SD+who)) if f.endswith('.m4a')})+';'); tags+=f'<script src="said-{who}.js"></script>'
h=h.replace('<script>window.FILES=',tags+'<script>window.FILES=',1); open('one/index.html','w').write(h); print(len(h)//1024,'KB')
