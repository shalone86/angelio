"""The page to choose hosts' voices from: python3 docs/wip/art-pages/hostpage.py <voices folder from design.py> <out folder> [fractions-maps or measure-doubles]
<voices>/wav/<host>-<a|b>/<n>.wav and <voices>/pics/<host>.webp. Picks and notes are saved in the page's database (picks, notes)."""
import ast, base64, json, os, re, subprocess, sys
V, out = sys.argv[1:3]; os.makedirs(out, exist_ok=True)
SETS = {'fractions-maps': ('Fractions and Maps', [('Fraction Feast', [('chick', 'Chick', 'Grade 1'), ('fox', 'Fox', 'Grade 2'), ('owl', 'Owl', 'Grade 3'), ('eagle', 'Eagle', 'Grade 4'), ('lion', 'Lion', 'Grade 5')]),
          ('Maps & Grids', [('duck', 'Duck', 'Grades K–1'), ('horse', 'Horse', '2nd Grade'), ('giraffe', 'Giraffe', '3rd Grade'), ('beaver', 'Beaver', 'Grades 4–5')])]),
        'measure-doubles': ('Measure and Doubles', [('Measure & Time', [('mouse', 'Mouse', 'Grades K–1'), ('donkey', 'Donkey', '2nd Grade'), ('goose', 'Goose', '3rd Grade'), ('pig', 'Pig', 'Grades 4–5')]),
          ('Doubles!', [('frog', 'Frog', 'Grade 1'), ('dog', 'Dog', 'Grade 2'), ('cow', 'Cow', 'Grade 3'), ('goat', 'Goat', 'Grade 4'), ('octopus', 'Octopus', 'Grade 5')])]),
        'grammar-regroup': ('Grammar and Regroup', [('Grammar', [('penguin', 'Penguin', 'Grade 1'), ('parrot', 'Parrot', 'Grade 2'), ('deer', 'Deer', 'Grade 3'), ('wolf', 'Wolf', 'Grade 4'), ('swan', 'Swan', 'Grade 5')]),
          ('Regroup!', [('monkey', 'Monkey', 'Grade 1'), ('otter', 'Otter', 'Grade 2'), ('panda', 'Panda', 'Grade 3'), ('zebra', 'Zebra', 'Grade 4'), ('dolphin', 'Dolphin', 'Grade 5')])]),
        'letters-read-spell-write': ('Letters, Read, Spell and Write', [('Letter Lane', [('alligator', 'Alligator', 'PreK'), ('koala', 'Koala', 'Kindergarten')]),
          ('Read Aloud', [('turtle', 'Turtle', 'Grade 1'), ('unicorn', 'Unicorn', 'Grade 2'), ('dragon', 'Dragon', 'Grade 3'), ('flamingo', 'Flamingo', 'Grade 4'), ('whale', 'Whale', 'Grade 5')]),
          ('Spelling', [('clown-fish', 'Clownfish', 'Grade 1'), ('seal', 'Seal', 'Grade 2'), ('raccoon', 'Raccoon', 'Grade 3'), ('tiger', 'Tiger', 'Grade 4'), ('gorilla', 'Gorilla', 'Grade 5')]),
          ('Writing Skills', [('ladybug', 'Ladybug', 'Grade 1'), ('crab', 'Crab', 'Grade 2'), ('peacock', 'Peacock', 'Grade 3'), ('polar-bear', 'Polar bear', 'Grade 4'), ('crow', 'Crow', 'Grade 5')])])}
NAMES, HOSTS = SETS[sys.argv[3] if len(sys.argv) > 3 else 'fractions-maps']; ALL = [h[0] for _, L in HOSTS for h in L]
b = lambda data, t: f'data:{t};base64,' + base64.b64encode(data).decode()
def mp3(p): return subprocess.run(['/opt/homebrew/bin/ffmpeg', '-v', 'error', '-i', p, '-af', 'loudnorm=I=-17:TP=-1.5:LRA=11', '-ar', '24000', '-ac', '1', '-b:a', '64k', '-f', 'mp3', '-'], capture_output=True, check=True).stdout
audio = {f'{k}-{t}-{n}': b(mp3(f'{V}/wav/{k}-{t}/{n}.wav'), 'audio/mpeg') for k in ALL for t in 'ab' for n in range(3)}
open(f'{out}/voices.js', 'w').write('window.VOICES=' + json.dumps(audio) + ';')
pic = lambda k: b(open(f'{V}/pics/{k}.webp', 'rb').read(), 'image/webp')
card = lambda k, name, grade: f'''<article data-host="{k}"><img src="{pic(k)}" alt=""><div><h3>{name}</h3><p>{grade}</p></div>
<div class="v"><button class="play" data-play="{k}-a">Play voice A</button><button class="pick" data-pick="a" aria-pressed="false">Choose A</button></div>
<div class="v"><button class="play" data-play="{k}-b">Play voice B</button><button class="pick" data-pick="b" aria-pressed="false">Choose B</button></div>
<button class="pick no" data-pick="neither" aria-pressed="false">Neither, try again</button></article>'''
body = ''.join(f'<h2>{t.replace("&", "&amp;")}</h2><section>{"".join(card(*h) for h in L)}</section>' for t, L in HOSTS)
P = 'docs/wip/prek-voice-page/copy/ext/'; fonts = re.sub(r'url\(([\w-]+\.woff2)\)', lambda m: f"url({b(open(P + m[1], 'rb').read(), 'font/woff2')})", open(P + 'fonts.css').read())
open(f'{out}/index.html', 'w').write(f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Choose the hosts: {NAMES}</title><meta name="claude:search" content="A page to hear two sample voices for each voxel animal host of two learning apps, choose one for each, and leave a note.">
<style>{fonts}
*{{box-sizing:border-box}}body{{margin:0;background:#8fcbff;color:#183153;font:600 17px/1.4 Nunito,sans-serif;color-scheme:light}}main{{max-width:1080px;margin:auto;padding:24px 16px 60px}}
h1,h2,h3{{font-family:"Baloo 2",Nunito,sans-serif;line-height:1.1;margin:0}}h1{{font-size:34px}}h2{{font-size:26px;margin:28px 0 12px}}h3{{font-size:24px}}p{{margin:4px 0}}
section{{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:14px}}article{{background:#fff;border-radius:22px;padding:16px;display:grid;grid-template-columns:96px 1fr;gap:12px;align-items:center}}
article img{{width:96px;height:96px;object-fit:contain}}.v,.no{{grid-column:1/-1}}.v{{display:grid;grid-template-columns:1fr 1fr;gap:8px}}
button{{min-height:48px;border:0;border-radius:24px;padding:0 14px;font:800 16px Nunito,sans-serif;color:#183153;background:#e3eef9;cursor:pointer}}.play{{background:#ff8a00;color:#2b1600}}.play.on{{background:#ffc93c}}.pick[aria-pressed=true]{{background:#2f8146;color:#fff}}
button:focus-visible,textarea:focus-visible{{outline:3px solid #183153;outline-offset:2px}}#n{{background:#fff;border-radius:22px;padding:16px;margin-top:28px}}textarea{{width:100%;min-height:110px;font:inherit;color:inherit;background:#fff;border:2px solid #6aa9de;border-radius:16px;padding:12px;margin:8px 0}}li{{overflow-wrap:anywhere;margin:6px 0}}#c{{font-weight:800}}</style></head><body><main>
<h1>Choose the hosts</h1><p>Each animal teaches one grade. Play A and B, then choose one. Your choices save as you tap.</p><p id="c" role="status">0 of {len(ALL)} chosen</p>
{body}<div id="n"><h2 style="margin:0">Notes</h2><textarea id="txt" aria-label="Your note" placeholder="Another animal? A different voice?"></textarea><button class="play" id="save">Save note</button><p id="msg" role="status"></p><ul id="list"></ul></div></main>
<script src="voices.js"></script><script>{{
const $=i=>document.getElementById(i),A=new Audio(),picks={{}};let db=null,run=0;
const show=()=>{{document.querySelectorAll("article").forEach(a=>a.querySelectorAll("[data-pick]").forEach(b=>b.setAttribute("aria-pressed",picks[a.dataset.host]===b.dataset.pick)));$("c").textContent=Object.keys(picks).length+" of {len(ALL)} chosen"}};
document.querySelectorAll("[data-play]").forEach(b=>b.onclick=async()=>{{const me=++run,on=b.classList.contains("on");A.pause();document.querySelectorAll(".on").forEach(x=>x.classList.remove("on"));if(on)return;b.classList.add("on");
for(let i=0;i<3&&me===run;i++){{A.src=VOICES[b.dataset.play+"-"+i];try{{await A.play();await new Promise(r=>{{A.onended=A.onpause=r}})}}catch(e){{break}}await new Promise(r=>setTimeout(r,250))}}if(me===run)b.classList.remove("on")}});
document.querySelectorAll("[data-pick]").forEach(b=>b.onclick=()=>{{const h=b.closest("article").dataset.host,was=picks[h];picks[h]=b.dataset.pick;show();if(!db){{$("c").textContent="Choices can't be saved in this view. Open the page signed in.";return}}db.doc("picks/"+h).set({{voice:b.dataset.pick,at:Date.now()}}).catch(()=>{{if(was)picks[h]=was;else delete picks[h];show();$("c").textContent="That choice didn't save. Try again."}})}});
$("save").onclick=()=>{{const t=$("txt").value.trim(),m=$("msg");if(!t){{m.textContent="Type a note first.";return}}if(!db){{m.textContent="Notes can't be saved in this view. Open the page signed in.";return}}db.doc("notes/n"+Date.now()).set({{text:t,at:Date.now()}}).then(()=>{{$("txt").value="";m.textContent="Saved."}},()=>{{m.textContent="Could not save. Try again."}})}};
if(window.claude&&claude.use)claude.use("db").then(d=>{{db=d;if(!d)return;d.collection("picks").onSnapshot(s=>{{for(const k in picks)delete picks[k];s.docs.forEach(x=>{{picks[x.id]=(x.data()||{{}}).voice}});show()}},()=>{{}});d.collection("notes").onSnapshot(s=>{{$("list").replaceChildren(...s.docs.map(x=>x.data()||{{}}).sort((a,b)=>b.at-a.at).map(r=>Object.assign(document.createElement("li"),{{textContent:r.text||""}})))}},()=>{{}})}}).catch(()=>{{}});
}}</script></body></html>'''); print('page', os.path.getsize(f'{out}/index.html') // 1024, 'KB; voices', os.path.getsize(f'{out}/voices.js') // 1024, 'KB')
