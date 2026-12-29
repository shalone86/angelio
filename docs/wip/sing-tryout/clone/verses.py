# Every verse of the approved hymns, timed exactly as the Songbook plays them.
#   python verses.py make           writes v-<name>.json (only the lines not sung yet) and plan.json
#   python verses.py place <name>   puts approved and new lines (tuned) at their places: <hymn-id>.wav, 4 beats of count-in first
import sys,json,re,os,subprocess
D=os.path.dirname(os.path.abspath(__file__)); W='/tmp/claude-0/s/860197431913/scratchpad/soulx/'
exec(open(D+'/hymn.py').read().split("h=json.loads(")[0])
EXTRA.update(lead='L IY1 D',virtuous='V ER1 CH W AH0 S',mystery='M IH1 S T ER0 IY0',undivided='AH2 N D IH0 V AY1 D IH0 D',essence='EH1 S AH0 N S')
# name: hymn, do, sample, approved notes (None: sing it all), approved tuned sound
H=dict(holy=('holy-full',44,'ps','e-holy','dt1-holy'),grace=('amazing-grace',48,'prompt3','grace-48','dt1-grace-48'),spir=('were-you-there',48,'ps','spir','dt1-spir'),
 chant=('our-father-tone',45,'ps',None,None),lord=('lord-i-want',45,'ps','e-lord','dt1-lord'),jacob=('jacobs-ladder',44,'ps','e-jacob','dt1-jacob'),
 faith=('faith-of-our-fathers',50,'ps','e-faith','dt1-faith'),holygod=('holy-god',46,'ps','e-holygod','dt1-holygod'),joyful=('joyful',46,'ps','e-joyful','dt1-joyful'))
JS='''import {HYMNS,versesOf} from "/home/user/angelio/apps/belltower/public/js/hymns.js";import {buildTrack} from "/home/user/angelio/apps/belltower/public/js/songbook.js";
const h=HYMNS.find(x=>x.id==="%s"),t=buildTrack(h,1,"en");const at=[];for(const e of t.events)at[e.line]??=e.t0;console.log(JSON.stringify({lines:versesOf(h,"en").flat(),at,beat:t.beatSec,total:t.totalSec}))'''
def hymn(id): return json.loads(subprocess.run(['node','--input-type=module','-e',JS%id],capture_output=True,text=True,check=True).stdout)
def line(l,do,beat):
    toks=l['w'].split(); words=[];new=True
    for k in toks:
        if k=='_': continue
        s=re.sub('-+$','',k); words.append([s]) if new else words[-1].append(s); new=not(k.endswith('-') and not k.endswith('--'))
    wi=-1;si=0;new=True;cur=None;out=[]
    for n,k in zip(l['n'].split(),toks):
        p,b=(n.split(':')+['1'])[:2]; ty=2
        if k=='_': ty=3
        else:
            if new: wi+=1;si=0
            else: si+=1
            full=''.join(words[wi]); S=syl(phones(full))
            if len(S)!=len(words[wi]):
                if len(words[wi])==1: S=['-'.join(phones(full))]
                else: raise SystemExit(f'{full}: {S} for {words[wi]}')
            cur=(re.sub('[^a-z]','',full.lower()),'en_'+S[si]); new=not(k.endswith('-') and not k.endswith('--'))
        q=p.rstrip("',"); out.append([float(b)*beat,cur[0],cur[1],do+SC[q]+12*(p.count("'")-p.count(',')),ty])
    r=min(.3,max(0,out[-1][0]-.45)); out[-1][0]-=r                    # a breath at the end, inside the last note's own time
    return [[.2,'<SP>','<SP>',0,1]]+out+[[max(r,.1),'<SP>','<SP>',0,1]]
def meta(it,t):
    j=lambda c:' '.join(('%.4f'%x[c] if c==0 else str(x[c])) for x in it); d=sum(x[0] for x in it)
    return dict(index='l',language='English',time=[round(t*1000),round((t+d)*1000)],duration=j(0),text=j(1),phoneme=j(2),note_pitch=j(3),note_type=j(4),f0='')
if sys.argv[1]=='make':
    plan={}
    for name,(id,do,smp,ap,_) in H.items():
        h=hymn(id); have={}; new=[]; t=0; rows=[]
        A=json.load(open(W+ap+'.json')) if ap else []
        for i,l in enumerate(h['lines']):
            k=(l['n'],re.sub(r"[^a-z_ -]",'',l['w'].lower()))
            if i<len(A): have.setdefault(k,('old',i)); rows.append(('old',i)); continue
            if k not in have:
                new.append(meta(line(l,do,h['beat']),t)); t=new[-1]['time'][1]/1000; have[k]=('new',len(new)-1)
            rows.append(have[k])
        plan[name]=dict(id=id,sample=smp,at=h['at'],beat=h['beat'],total=h['total'],rows=rows,new=len(new))
        if new: json.dump(new,open(W+f'v-{name}.json','w'))
        print(name,rows); [print('    ',m['phoneme'].replace('en_','').replace('<SP>','')) for m in new]
    json.dump(plan,open(W+'plan.json','w'))
else:
    import numpy as np,soundfile as sf
    name=sys.argv[2]; p=json.load(open(W+'plan.json'))[name]; ap=H[name]; SR=24000; lead=4*p['beat']; out=np.zeros(int((lead+p['total']+1.2)*SR))
    src={}
    if ap[3]: src['old']=(sf.read(W+ap[4]+'.wav')[0],json.load(open(W+ap[3]+'.json')))
    if p['new']: src['new']=(sf.read(W+f'dv-{name}.wav')[0],json.load(open(W+f'v-{name}.json')))
    loud=lambda x:np.sqrt(np.mean(x[abs(x)>.05*abs(x).max()]**2)); ref=loud(next(iter(src.values()))[0])
    for (k,i),at in zip(p['rows'],p['at']):
        y,M=src[k]; a,b=[int(x*SR/1000) for x in M[i]['time']]; s=y[a:b].copy()*ref/loud(y); f=int(.02*SR); s[:f]*=np.linspace(0,1,f); s[-f:]*=np.linspace(1,0,f)
        o=int((lead+at-.2)*SR); s=s[:len(out)-o]; out[o:o+len(s)]+=s
    sf.write(W+f"done-{p['id']}.wav",out/abs(out).max()*.9,SR); print(p['id'],round(len(out)/SR,1),'s, first note at',round(lead,3))
