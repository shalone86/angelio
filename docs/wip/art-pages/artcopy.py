"""A private, playable copy of a learning app with a Notes button: python3 docs/wip/art-pages/artcopy.py <app> <out folder>  (from the repo's top)
Two files: index.html (the app, fonts and all) and pictures.js (every picture; the page can't reach angelio.org)."""
import base64, json, os, re, shutil, subprocess, sys
app, out = sys.argv[1], sys.argv[2]; SRC = f'apps/{app}/public/'; PRE = 'docs/wip/prek-voice-page/copy/'; W = out + '-work/'
shutil.rmtree(out, ignore_errors=True); shutil.rmtree(W, ignore_errors=True); shutil.copytree(SRC, W); os.makedirs(out)
b = lambda p, t: f'data:{t};base64,' + base64.b64encode(open(p, 'rb').read()).decode()
u = open(W + 'js/kit/ui.js').read()
for a, c in (('src="https://angelio.org/stickers/art/${esc(s.slice(4))}.svg"', 'src="${A(`art/${s.slice(4)}`)}"'), ('src="https://angelio.org/stickers/pics/${esc(pic)}.webp"', 'src="${A(`pics/${pic}`)}"'), ('src="https://angelio.org/icon.svg"', 'src="${A("hub")}"')):
    assert a in u, a; u = u.replace(a, c)
open(W + 'js/kit/ui.js', 'w').write(u)
def swap(f, pairs):
    t = open(W + f).read()
    for a, c in pairs: assert a in t, a; t = t.replace(a, c)
    open(W + f, 'w').write(t)
swap('js/kit/front.js', [('t.pic ?? `pics/topic-${t.id}.webp`', 't.pic ?? A(`pics/topic-${t.id}.webp`)'), ('src="pics/hero.webp"', 'src="${A("pics/hero.webp")}"'), ('x?.pic ?? `pics/${id}.webp`', 'x?.pic ?? A(`pics/${id}.webp`)')])
swap('js/kit/front-look.js', [('x.pic ?? `pics/${x.id}.webp`', 'x.pic ?? A(`pics/${x.id}.webp`)')])
swap('js/things.js', [('src="things/${file}.webp"', 'src="${A(`things/${file}.webp`)}"'), ('new Image().src = `things/${n}.webp`', 'new Image().src = A(`things/${n}.webp`)')])
if app in ('doubles', 'grammar'): swap('js/app.js', [(f'"pics/tool-{t}.webp"', f'A("pics/tool-{t}.webp")') for t in ('sense', 'mat', 'copy')])
if app == 'regroup': swap('js/app.js', [(f'"pics/tool-{t}.webp"', f'A("pics/tool-{t}.webp")') for t in ('mat', 'show')])
if app == 'spell': swap('js/app.js', [('"pics/tool-words.webp"', 'A("pics/tool-words.webp")')])
if app == 'fractions': swap('js/app.js', [('"pics/tool-sense.webp"', 'A("pics/tool-sense.webp")')])
SAID = SRC + 'said/'  # the hosts' recordings: one said-<host>.js a host, fetched as its lines come up
if os.path.isdir(SAID):
    swap('js/host-voice.js', [('new URL(`../said/${who}/${id}.m4a?v=${HOST_VERSION}`, import.meta.url).href', 'saidPack(who, id).then((f) => f[id])'), ('/** Who reads from now on', """const packs = {};
const saidPack = (who, id) => (packs[`${who}-${id.charCodeAt(id.length - 1) % 8}`] ??= new Promise((ok, no) => { const s = document.createElement("script"); const k = `${who}-${id.charCodeAt(id.length - 1) % 8}`; s.src = `said-${k}.js`; s.onload = () => ok(window.SAID[k]); s.onerror = no; document.head.append(s); }));
/** Who reads from now on""")])
    swap('js/host-bob.js', [('await (await fetch(url)).arrayBuffer()', '(url.startsWith("data:") ? Uint8Array.from(atob(url.slice(url.indexOf(",") + 1)), (c) => c.charCodeAt(0)).buffer : await (await fetch(url)).arrayBuffer())')])  # the page may not fetch a data: address, so without this the host never hopped
    swap('js/kit/tts.js', [('await playThrough(p.clip, rate, p.host)', 'await playThrough((window.ownClip ?? ((u) => u))(await p.clip), rate, p.host)')])
    for who in sorted(os.listdir(SAID)):
        parts = {}  # eight small files a host, by the id's last letter, so a phone fetches only what it plays
        for f in sorted(os.listdir(SAID + who)) if os.path.isdir(SAID + who) else []:
            if f.endswith('.m4a'): parts.setdefault(ord(f[-5]) % 8, {})[f[:-4]] = b(f'{SAID}{who}/{f}', 'audio/mp4')
        for n, d in parts.items(): open(f'{out}/said-{who}-{n}.js', 'w').write('(window.SAID=window.SAID||{})[' + json.dumps(f'{who}-{n}') + ']=' + json.dumps(d) + ';')
r = subprocess.run(['/Users/shalone/quickstart/node_modules/.bin/esbuild', W + 'js/app.js', '--bundle', '--format=esm', '--charset=utf8', f'--outfile={out}/app.js'], capture_output=True, text=True); assert r.returncode == 0, r.stderr
js = open(f'{out}/app.js').read(); os.remove(f'{out}/app.js')
P = 'hub/public/stickers/pics/'; F = {'hub': b(PRE + 'ext/hub.svg', 'image/svg+xml')}
F.update({f'pics/{f[:-5]}': b(P + f, 'image/webp') for f in os.listdir(P) if f.endswith('.webp')}); F.update({f'art/{f[:-4]}': b(PRE + 'ext/art/' + f, 'image/svg+xml') for f in os.listdir(PRE + 'ext/art')})
F.update({f'{d}/{f}': b(f'{SRC}{d}/{f}', 'image/webp') for d in ('pics', 'things') for f in os.listdir(SRC + d) if f.endswith('.webp')})
open(f'{out}/pictures.js', 'w').write('window.FILES=' + json.dumps(F) + ';window.A=(p)=>FILES[p]||"";')
OWN = app in ('letters', 'read', 'spell', 'write')  # the family's own letter sounds and names, packed in: the page can't fetch them
if OWN:
    import urllib.request
    from concurrent.futures import ThreadPoolExecutor
    get = lambda u: urllib.request.urlopen(urllib.request.Request('https://angelio.org' + u, headers={'User-Agent': 'Mozilla/5.0'}), timeout=30)
    ix = {s: {k: v for k, v in d.items() if not k.startswith('line-')} for s, d in json.load(get('/api/clips'))['clips'].items() if s in 'fm'}
    def one(x):
        with get(f'/api/clip?set={x[0]}&id={x[1]}&v={x[2]}') as r: return f'{x[0]}/{x[1]}', f"data:{r.headers['content-type']};base64," + base64.b64encode(r.read()).decode()
    with ThreadPoolExecutor(6) as ex: C = dict(ex.map(one, [(s, k, v) for s, d in ix.items() for k, v in d.items()]))
    open(f'{out}/own-sounds.js', 'w').write('window.OWN=' + json.dumps(C) + ';window.ownClip=(u)=>{const m=/^\\/api\\/clip\\?set=(\\w)&id=([^&]+)/.exec(u);return (m&&OWN[m[1]+"/"+decodeURIComponent(m[2])])||u;};{const f=window.fetch;window.fetch=(u,...a)=>u==="/api/clips"?Promise.resolve(new Response(' + json.dumps(json.dumps({'clips': ix, 'voices': []})) + ')):f(u,...a);}'); print(len(C), 'of the family\'s own sounds')
fonts = re.sub(r'url\(([\w-]+\.woff2)\)', lambda m: f"url({b(PRE + 'ext/' + m[1], 'font/woff2')})", open(PRE + 'ext/fonts.css').read())
h = open(SRC + 'index.html').read(); new = 'voices' if os.path.isdir(SAID) else 'pictures'; title = {'fractions': 'Fraction Feast: try the new pictures', 'maps': 'Maps & Grids: try the new pictures', 'measure': 'Measure: try the new pictures', 'doubles': 'Doubles: try the new pictures', 'grammar': 'Grammar: try the new pictures', 'regroup': 'Regroup: try the new pictures', 'letters': 'Letter Lane: try the new pictures', 'read': 'Read Aloud: try the new pictures', 'spell': 'Spelling: try the new pictures', 'write': 'Writing: try the new pictures'}[app].replace('pictures', new).replace('&', '&amp;')
h = re.sub(r'<title>.*?</title>', lambda m: f'<title>{title}</title>\n  <meta name="claude:search" content="A playable test copy of a kids\' {app} learning app with voxel pictures in its lessons instead of emoji, and a Notes button.">', h, count=1)
h = re.sub(r'\n  <link rel="(?:icon|apple-touch-icon|manifest|preload)"[^\n]*', '', h)
h = h.replace('<link rel="stylesheet" href="https://angelio.org/fonts/fonts.css">', f'<style>{fonts}</style>')
for f in ('base', 'app') if os.path.exists(SRC + 'css/base.css') else ('app',): h = h.replace(f'<link rel="stylesheet" href="css/{f}.css">', '<style>' + open(f'{SRC}css/{f}.css').read().replace('url("../', 'url("') + '</style>')
h = h.replace('src="https://angelio.org/icon.svg"', f'src="{F["hub"]}"').replace('src="https://angelio.org/reading/icon.svg"', f'src="{b("hub/public/reading/icon.svg", "image/svg+xml")}"').replace('src="https://angelio.org/math/icon.svg"', f'src="{b(PRE + "ext/math.svg", "image/svg+xml")}"')
i = h.index('<script type="module" src="js/app.js"></script>'); h = h.replace('<script type="module" src="js/app.js"></script>', '<script src="pictures.js"></script>\n  ' + ('<script src="own-sounds.js"></script>\n  ' if OWN else '') + '<script type="module">' + js.replace('</script', '<\\/script') + '</script>')
p = open(PRE + 'index.html').read(); notes = p[p.index('<style>#nb{'):p.index('</body>')]; h = h[:h.rindex('</body>')] + notes + h[h.rindex('</body>'):]
assert 'rel="stylesheet"' not in h and 'src="https://' not in h.split('<script')[0]
open(f'{out}/index.html', 'w').write(h)
shutil.rmtree(W); print(app, sum(len(f) for _, _, f in os.walk(out)), 'files', len(h) // 1024, 'KB page')
