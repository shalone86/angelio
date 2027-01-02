# Which words of a finished hymn does a listener not hear? Compares speech-to-text (two models) with the Songbook's words.
#   python words.py <hymn-id> ...     reads done-<hymn-id>.wav; a word counts as heard when either model hears it (whole take or line by line)
import sys,json,re,subprocess,difflib,librosa
from faster_whisper import WhisperModel
W='/tmp/claude-0/s/860197431913/scratchpad/soulx/'
JS='''import {HYMNS,versesOf} from "/home/user/angelio/apps/belltower/public/js/hymns.js";import {buildTrack,} from "/home/user/angelio/apps/belltower/public/js/songbook.js";import {wordsOf} from "/home/user/angelio/apps/belltower/public/js/hymns.js";
const h=HYMNS.find(x=>x.id==="%s"),t=buildTrack(h,1,"en"),L=versesOf(h,"en").flat(),at=[],to=[];for(const e of t.events){at[e.line]??=e.t0;to[e.line]=e.t1}console.log(JSON.stringify({lead:4*t.beatSec,at,to,w:L.map(l=>wordsOf(l).map(w=>w.text).join(" "))}))'''
SAME={"tied":"tide","bah":"baa","paws":"pause","st":"saint","heavn":"heaven","heavnly":"heavenly","risn":"risen","oer":"over","whens":"when","thangelic":"the angelic","opning":"opening","enthrond":"enthroned","saviour":"savior","saviours":"saviors","honour":"honor","honourable":"honorable","ardour":"ardor","sceptre":"scepter","o":"oh","ye":"you","ere":"air","reigns":"rains","son":"sun","sons":"suns","holy":"holy","till":"til","blest":"blessed","two":"to","too":"to","be":"be","bee":"be","would":"would","wood":"would","neer":"near","u":"you","jesu":"jesus","yee":"you","hale":"hail","rite":"right","mourning":"morning","peace":"peace","piece":"peace","hart":"heart","sole":"soul","praise":"praise","prays":"praise","reign":"rain","through":"through","won":"one","four":"for","hymn":"him","hosanna":"hosanna","dye":"die","king":"king","an":"and","n":"and","evry":"every","echoe":"echo","excelsius":"excelsis","mornin":"morning","reviled":"reviled","knight":"night","deo":"deo","day-o":"deo",
      "laud":"lord","ruling":"rule in","overpast":"over past","salve":"solve","hallelujah":"alleluia","eleluia":"alleluia","alleluya":"alleluia","straightaway":"straight away","theatocos":"theotokos"}   # the same sound, or the right Latin sound, spelled another way
def norm(t):
    o=[]; t=re.sub(r'\bbirth[- ]+giver','birthgiver',t.lower()); t=re.sub(r'\bfor ever(more)?\b',r'forever\1',t.lower()); t=re.sub(r'\bjeez,? you\b','jesus',t.lower())   # Jesu, sung JEE-zoo
    for w in re.sub(r"[-–—]",' ',t.lower().replace('’',"'")).split():
        w=re.sub(r"[^a-z]",'',w.replace('è','e'))
        if w: o+=SAME.get(w,w).split()
    return o
M=[WhisperModel(n,device='cpu',compute_type='int8',cpu_threads=2) for n in ('small.en','base.en')]
def hear(y): return [norm(' '.join(s.text for s in m.transcribe(y,beam_size=5,condition_on_previous_text=False)[0])) for m in M]
def close(a,b): return a==b or (len(a)>3 and difflib.SequenceMatcher(None,a,b).ratio()>=.84)
for id in sys.argv[1:]:
    p=json.loads(subprocess.run(['node','--input-type=module','-e',JS%id],capture_output=True,text=True,check=True).stdout); y,sr=librosa.load(W+f'done-{id}.wav',sr=16000); bad=[];seen=set();n=0
    for a,b,w in zip(p['at'],p['to'],p['w']):
        if w in seen: continue
        seen.add(w); want=norm(w); n+=len(want); s=y[int((p['lead']+a-.25)*sr):int((p['lead']+b+.15)*sr)]; miss=set(range(len(want))); got=hear(s)
        for g in got:
            j=0
            for i,x in enumerate(want):
                k=next((k for k in range(j,min(len(g),j+4)) if close(g[k],x)),None)
                if k is not None: miss.discard(i); j=k+1
        if miss: bad.append((w,[want[i] for i in sorted(miss)],[' '.join(g) for g in got]))
    print(f"\n{id}: {n-sum(len(b[1]) for b in bad)} of {n} words heard",flush=True)
    for w,m,g in bad: print('   ',w,'\n        not heard:',', '.join(m),'\n        heard as:',' | '.join(g),flush=True)
