# Every verse of the approved hymns, timed exactly as the Songbook plays them.
#   python verses.py make [names]         writes v-<name>.json (only the lines not sung yet) and plan.json
#   python verses.py place <name>   puts approved and new lines (tuned) at their places: <hymn-id>.wav, 4 beats of count-in first
import sys,json,re,os,subprocess
D=os.path.dirname(os.path.abspath(__file__)); W='/tmp/claude-0/s/860197431913/scratchpad/soulx/'
exec(open(D+'/hymn.py').read().split("h=json.loads(")[0])
EXTRA.update(sleighing='S L EY1 IH0 NG',fa='F AA1',lasses='L AE1 S AH0 Z',heedless='HH IY1 D L AH0 S',ourselves='AW1 R S EH1 L V Z',e='IY1',i='AY1',bobtail='B AA1 B T EY2 L',chimney='CH IH1 M N IY0',hickory='HH IH1 K ER0 IY0',dickory='D IH1 K ER0 IY0',yuletide='Y UW1 L T AY2 D',troll='T R OW1 L',pilgrimage='P IH1 L G R AH0 M IH0 JH',moo='M UW1',quack='K W AE1 K',macdonald='M AH0 K D AA1 N AH0 L D',baa='B AA1',housetop='HH AW1 S T AA2 P',reindeer='R EY1 N D IH2 R',oh='OW1',wandring='W AA1 N D R IH0 NG',melodious='M AH0 L OW1 D Y AH0 S',simplicity='S IH0 M P L IH1 S AH0 T IY0',wayfaring='W EY1 F EH2 R IH0 NG',travling='T R AE1 V L IH0 NG',theotokos='TH IY0 AH0 T OW1 K OW0 S',honorable='AA1 N ER0 AH0 B AH0 L',treasury='T R EH1 ZH ER0 IY0',blessings='B L EH1 S IH0 NG Z',comforter='K AH1 M F ER0 T ER0',impurity='IH0 M P Y UH1 R AH0 T IY0',defilement='D IH0 F AY1 L M AH0 N T',abide='AH0 B AY1 D',every='EH1 V R IY0',resound='R IH0 Z AW1 N D',lead='L IY1 D',ardour='AA1 R D ER0',overpast='OW2 V ER0 P AE1 S T',entreat='EH0 N T R IY1 T',redeemer='R IH0 D IY1 M ER0',bereavd='B IH0 R IY1 V IH0 D',grievd='G R IY1 V IH0 D',didst='D IH1 D S T',fount='F AW1 N T',enthrond='EH0 N TH R OW1 N D',lovest='L AH1 V IH0 S T',fillest='F IH1 L IH0 S T',
 sabaoth='S AE1 B EY0 AO0 TH',cometh='K AH1 M IH0 TH',hosanna='HH OW0 Z AE1 N AH0',maria='M AH0 R IY1 AH0',salve='S AA1 L V EY0',regina='R EY0 JH IY1 N AA0',cherubim='CH EH1 R AH0 B IH0 M',seraphim='S EH1 R AH0 F IH0 M',clement='K L EH1 M AH0 N T',
 wast='W AH1 S T',amen='AA1 M EH1 N',beloved='B IH0 L AH1 V AH0 D',mystically='M IH1 S T IH0 K AH0 L IY0',invisibly='IH0 N V IH1 Z AH0 B L IY0',upborne='AH0 P B AO1 R N',enthrone='EH0 N TH R OW1 N',dreamless='D R IY1 M L AH0 S',shineth='SH AY1 N AH0 TH',powr='P AW1 R',rejoiced='R IH0 JH OY1 S AH0 D',afeeding='AH0 F IY1 D IH0 NG',bethlem='B EH1 TH L AH0 M',blessd='B L EH1 S AH0 D',evry='EH1 V R IY0',follwing='F AA1 L W IH0 NG',matchless='M AE1 CH L AH0 S',scepter='S EH1 P T ER0',pierced='P IH1 R S AH0 D',flowrs='F L AW1 R Z',tempests='T EH1 M P AH0 S T S',biddeth='B IH1 D AH0 TH',turneth='T ER1 N AH0 TH',whirlwinds='W ER1 L W IH2 N D Z',assuaging='AH0 S W EY1 JH IH0 NG',trembling='T R EH1 M B L IH0 NG',descendeth='D IH0 S EH1 N D AH0 TH',wingd='W IH1 NG AH0 D',seraph='S EH1 R AH0 F',nicholas='N IH1 K L AH0 S',theodora='TH IY2 AH0 D AO1 R AH0',trinity='T R IH1 N AH0 T IY0',baptized='B AE1 P T AY0 Z D',created='K R IY0 EY1 T AH0 D',creation='K R IY0 EY1 SH AH0 N',animals='AE1 N AH0 M AH0 L Z',
 honourable='AA1 N ER0 AH0 B AH0 L',undefiled='AH0 N D IH0 F AY1 L D',barest='B EH1 R AH0 S T',magnify='M AE1 G N AH0 F AY2',corruption='K ER0 AH1 P SH AH0 N',
 henceforth='HH EH1 N S F AO1 R TH',thereby='DH EH1 R B AY1',alleluia='AE2 L EH0 L UW1 Y AH0',israel='IH1 Z R IY0 EH0 L',emmanuel='IH0 M AE1 N Y UW0 EH0 L',exile='EH1 G Z AY2 L',laud='L AO1 D',evermore='EH2 V ER0 M AO1 R',eternal='IH0 T ER1 N AH0 L',eternally='IH0 T ER1 N AH0 L IY0',suffering='S AH1 F R IH0 NG',thou='DH AW1',thine='DH AY1 N',anointing='AH0 N OY1 N T IH0 NG',bestow='B IH0 S T OW1',piercing='P IH1 R S IH0 NG',compassion='K AH0 M P AE1 SH AH0 N',
 virtuous='V ER1 CH W AH0 S',mystery='M IH1 S T ER0 IY0',heavnly='HH EH1 V N L IY0',jesu='JH IY1 Z UW0',gloria='G L AO1 R IY0 AH0',excelsis='EH0 K S CH EH1 L S IY0 S',deo='D EY1 OW0',thangelic='DH AE0 N JH EH1 L IH0 K',everywhere='EH1 V ER0 IY0 W EH2 R',risn='R IH1 Z AH0 N',saviours='S EY1 V Y ER0 Z',ye='Y IY1',o='OW1',oer='AO1 R',bethlehem='B EH1 TH L AH0 HH EH2 M',reconciled='R EH1 K AH0 N S AY2 L D',righteousness='R AY1 CH AH0 S N AH0 S',undivided='AH2 N D IH0 V AY1 D IH0 D',essence='EH1 S AH0 N S')
# name: hymn, do, sample, approved notes (None: sing it all), approved tuned sound
H=dict(holy=('holy-full',44,'ps','e-holy','dt1-holy'),grace=('amazing-grace',48,'prompt3','grace-48','dt1-grace-48'),spir=('were-you-there',48,'ps','spir','dt1-spir'),
 chant=('our-father-tone',45,'ps',None,None),lord=('lord-i-want',45,'ps','e-lord','dt1-lord'),jacob=('jacobs-ladder',44,'ps','e-jacob','dt1-jacob'),
 faith=('faith-of-our-fathers',50,'ps','e-faith','dt1-faith'),holygod=('holy-god',46,'ps','e-holygod','dt1-holygod'),joyful=('joyful',46,'ps','e-joyful','dt1-joyful'),
 # Christmas (his ask, Dec 29): no approved clips, every line new
 silent=('silent-night',43,'ps',None,None),adeste=('adeste',50,'ps',None,None),angels=('angels-heard',48,'ps',None,None),hark=('hark-herald',48,'ps',None,None),
 joy=('joy-world',46,'ps',None,None),gotell=('go-tell-it',48,'ps',None,None),gloria=('gloria-in-excelsis',48,'ps',None,None),
 # the other English hymns with syllables (his plan, Dec 29: "I would like a lot of hymns up here for them to learn")
 emmanuel=('emmanuel',48,'ps',None,None),stars=('creator-stars',48,'ps',None,None),expected=('long-expected',48,'ps',None,None),
 sacred=('sacred-head',44,'ps',None,None),stabat=('stabat-mater',48,'ps',None,None),forty=('forty-days',50,'ps',None,None),
 ghost=('come-holy-ghost',48,'ps',None,None),queen=('hail-holy-queen',44,'ps',None,None),old=('old-hundredth',50,'ps',None,None),
 blessed=('blessed-are-you',48,'ps',None,None),king=('heavenly-king',42,'ps',None,None),worship=('come-let-us-worship',44,'ps',None,None),
 sabaoth=('holy-lord-of-sabaoth',50,'ps',None,None),praise=('we-praise-thee',50,'ps',None,None),name=('blessed-be-the-name',48,'ps',None,None),
 proper=('truly-proper',46,'ps',None,None),
 noel=('first-noel',50,'ps',None,None),manger=('away-manger',53,'ps',None,None),child=('what-child',50,'ps',None,None),town=('little-town',53,'ps',None,None),godrest=('god-rest-ye',53,'ps',None,None),joyfull=('joy-world-full',50,'ps',None,None),kings=('three-kings',55,'ps',None,None),risen=('risen-today',46,'ps',None,None),llan=('christ-lord-risen',53,'ps',None,None),crown=('crown-him',50,'ps',None,None),bright=('all-things-bright',44,'ps',None,None),lobe=('praise-to-the-lord',53,'ps',None,None),allsaints=('all-the-saints',53,'ps',None,None),mortal=('mortal-flesh',53,'ps',None,None),
 theo=('theophany-troparion',55,'ps',None,None),cheru=('cherubic-hymn',50,'ps',None,None),onlyb=('only-begotten',50,'ps',None,None),pascha=('christ-risen-1906',55,'ps',None,None),tris=('trisagion',50,'ps',None,None),mercy=('lord-have-mercy',55,'ps',None,None),
 # songs for fun and folk hymns (Jan 1, 2027)
 twelve=('twelve-days',50,'ps',None,None),jingle=('jingle-bells',50,'ps',None,None),deck=('deck-the-halls',46,'ps',None,None),wishyou=('merry-christmas',51,'ps',None,None),housetop=('up-on-the-housetop',48,'ps',None,None),jolly=('jolly-old-st-nicholas',53,'ps',None,None),twinkle=('twinkle',49,'ps',None,None),rowboat=('row-your-boat',48,'ps',None,None),macdonald=('old-macdonald',53,'ps',None,None),baabaa=('baa-black-sheep',48,'ps',None,None),bridge=('london-bridge',49,'ps',None,None),hickory=('hickory-dickory',48,'ps',None,None),comefount=('come-thou-fount',48,'ps',None,None),gifts=('simple-gifts',50,'ps',None,None),wayfar=('wayfaring-stranger',50,'ps',None,None),river=('gather-at-the-river',48,'ps',None,None),swinglow=('swing-low',50,'ps',None,None),whensaints=('when-the-saints',51,'ps',None,None),
 # his own songs, his words exactly (Dec 31: "let's try the clone and see"); the echo uses the leader's take
 saints=('who-are-the-saints',41,'ps',None,None),sign=('sign-of-the-cross',48,'ps',None,None),created=('god-created-it-all',48,'ps',None,None))
SAME=dict(gloria='angels')   # sung once: this hymn's lines are all in that one
JS='''import {HYMNS,versesOf} from "/home/user/angelio/apps/belltower/public/js/hymns.js";import {buildTrack} from "/home/user/angelio/apps/belltower/public/js/songbook.js";import {PACE} from "/home/user/angelio/apps/belltower/public/js/chant-pace.js";
const h=HYMNS.find(x=>x.id==="%s"),t=buildTrack(h,1,"en");const at=[];for(const e of t.events)at[e.line]??=e.t0;console.log(JSON.stringify({lines:versesOf(h,"en").flat(),at,beat:t.beatSec,total:t.totalSec,pace:PACE[h.id]?.en??null}))'''
def hymn(id): return json.loads(subprocess.run(['node','--input-type=module','-e',JS%id],capture_output=True,text=True,check=True).stdout)
def last(out):   # a syllable held over several notes: its closing consonants only on the last one (lo-o-ord), heard clearer
    for a,b in zip(out,out[1:]):
        if b[4]==3 and a[2]!='<SP>': a[2]=re.sub(r'(\d).*$',r'\1',a[2])
    return out
def line(l,do,beat,pace=None):   # pace: seconds per note, then the quiet after (a free chant, tools/chant-pace.mjs)
    toks=l['w'].split(); words=[];new=True
    for k in toks:
        if k=='_': continue
        s=re.sub('-+$','',k); words.append([s]) if new else words[-1].append(s); new=not(k.endswith('-') and not k.endswith('--'))
    wi=-1;si=0;new=True;cur=None;out=[]
    for n,k in zip(l['n'].split(),toks):
        p,b=(n.split(':')+['1'])[:2]; ty=2
        if p=='-': out.append([float(b)*beat,'<SP>','<SP>',0,1]); continue
        if k=='_': ty=3
        else:
            if new: wi+=1;si=0
            else: si+=1
            full=''.join(words[wi]); S=syl(phones(full))
            if full.lower()=='heavenly' and len(words[wi])==2: S=['HH-EH1-V-N','L-IY0']
            if len(S)!=len(words[wi]):
                if len(words[wi])==1: S=['-'.join(phones(full))]
                else: raise SystemExit(f'{full}: {S} for {words[wi]}')
            cur=(re.sub('[^a-z]','',full.lower()),'en_'+S[si]); new=not(k.endswith('-') and not k.endswith('--'))
        q=p.rstrip("',#"); out.append([float(b)*beat,cur[0],cur[1],do+SC[q]+12*(p.count("'")-p.count(','))+p.count('#'),ty])
    if pace:
        for x,d in zip(out,pace): x[0]=d
        return [[.2,'<SP>','<SP>',0,1]]+last(out)+[[max(.1,pace[-1]-.2),'<SP>','<SP>',0,1]]
    if out[-1][3]==0: return [[.2,'<SP>','<SP>',0,1]]+last(out)             # ends on a written rest: that is the breath
    r=min(.3,max(0,out[-1][0]-.45)); out[-1][0]-=r                    # a breath at the end, inside the last note's own time
    return [[.2,'<SP>','<SP>',0,1]]+last(out)+[[max(r,.1),'<SP>','<SP>',0,1]]
def meta(it,t):
    j=lambda c:' '.join(('%.4f'%x[c] if c==0 else str(x[c])) for x in it); d=sum(x[0] for x in it)
    return dict(index='l',language='English',time=[round(t*1000),round((t+d)*1000)],duration=j(0),text=j(1),phoneme=j(2),note_pitch=j(3),note_type=j(4),f0='')
if sys.argv[1]=='make':
    plan=json.load(open(W+'plan.json')) if os.path.exists(W+'plan.json') else {}; seen={}
    for name,(id,do,smp,ap,_) in H.items():
        if sys.argv[2:] and name not in sys.argv[2:]: continue
        EXTRA['close']='K L OW1 Z' if name=='emmanuel' else 'K L OW1 S'   # close the path; close by Thee
        if name=='proper': EXTRA['glorious']='G L AO1 R IY0 AH0 S'   # three syllables here, two in Long-Expected
        else: EXTRA['glorious']='G L AO1 R Y AH0 S'
        EXTRA['nicholas']='N IH1 K OW0 L AH0 S' if name=='jolly' else 'N IH1 K L AH0 S'
        if name=='macdonald': EXTRA['evrywhere']='EH1 V R IY0 W EH2 R'
        if name=='king': EXTRA['everywhere']='EH1 V R IY0 W EH2 R'   # ev-ery-where
        h=hymn(id); have=seen[name]=dict(seen.get(SAME.get(name),{})); new=[]; t=0; rows=[]
        A=json.load(open(W+ap+'.json')) if ap else []
        for i,l in enumerate(h['lines']):
            pc=h['pace'] and h['pace'][i]; k=(l['n'],str(pc),re.sub(r"[^a-z_ -]",'',l['w'].lower()))
            if i<len(A): have.setdefault(k,('old',i)); rows.append(('old',i)); continue
            if k not in have:
                new.append(meta(line(l,do,h['beat'],pc),t)); t=new[-1]['time'][1]/1000; have[k]=('new',len(new)-1)
            rows.append(have[k])
        plan[name]=dict(id=id,sample=smp,at=h['at'],beat=h['beat'],total=h['total'],rows=rows,new=len(new),src=SAME.get(name,name))
        if new: json.dump(new,open(W+f'v-{name}.json','w'))
        print(name,rows); [print('    ',m['phoneme'].replace('en_','').replace('<SP>','')) for m in new]
    json.dump(plan,open(W+'plan.json','w'))
else:
    import numpy as np,soundfile as sf
    name=sys.argv[2]; p=json.load(open(W+'plan.json'))[name]; ap=H[name]; SR=24000; lead=4*p['beat']; out=np.zeros(int((lead+p['total']+1.2)*SR))
    src={}
    if ap[3]: src['old']=(sf.read(W+ap[4]+'.wav')[0],json.load(open(W+ap[3]+'.json')))
    f=p.get('src',name)
    if p['new'] or f!=name: src['new']=(sf.read(W+f'dv-{f}.wav')[0],json.load(open(W+f'v-{f}.json')))
    loud=lambda x:np.sqrt(np.mean(x[abs(x)>.05*abs(x).max()]**2)); ref=loud(next(iter(src.values()))[0])
    for (k,i),at in zip(p['rows'],p['at']):
        y,M=src[k]; a,b=[int(x*SR/1000) for x in M[i]['time']]; s=y[a:b].copy()*ref/loud(y); f=int(.02*SR); s[:f]*=np.linspace(0,1,f); s[-f:]*=np.linspace(1,0,f)
        o=int((lead+at-.2)*SR); s=s[:len(out)-o]; out[o:o+len(s)]+=s
    sf.write(W+f"done-{p['id']}.wav",out/abs(out).max()*.9,SR); print(p['id'],round(len(out)/SR,1),'s, first note at',round(lead,3))
