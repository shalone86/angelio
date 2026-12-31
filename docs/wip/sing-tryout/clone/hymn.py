# Any English Songbook hymn's verse 1 as notes and sounds for SoulX-Singer, with dictionary pronunciations.
#   python hymn.py <hymn-id> <do midi> <out.json> [chant]
import sys,json,re,subprocess,cmudict
C=cmudict.dict(); EXTRA={'trespasses':'T R EH1 S P AE2 S IH0 Z','trespass':'T R EH1 S P AE2 S','temptation':'T EH0 M T EY1 SH AH0 N','deliver':'D IH0 L IH1 V ER0','evil':'IY1 V AH0 L','gladness':'G L AE1 D N AH0 S','heavn':'HH EH1 V AH0 N','heavnly':'HH EH1 V AH0 N L IY0','glorious':'G L AO1 R Y AH0 S','hallowed':'HH AE1 L OW0 AH0 D','immortal':'IH0 M AO1 R T AH0 L','thee':'DH IY1','thy':'DH AY1','almighty':'AO0 L M AY1 T IY0','everlasting':'EH2 V ER0 L AE1 S T IH0 NG','unfold':'AH0 N F OW1 L D','thou':'DH AW1','a':'AH0','the':'DH AH0','to':'T UW1','our':'AW1 ER0','adore':'AH0 D AO1 R',"opning":'OW1 P N IH0 NG','flowers':'F L AW1 ER0 Z','wheneer':'W EH0 N EH1 R','lords':'L AO1 R D Z','jacobs':'JH EY1 K AH0 B Z','blessed':'B L EH1 S IH0 D','that':'DH AE1 T','and':'AH0 N D','for':'F AO1 R','of':'AH1 V','with':'W IH1 DH','in':'IH0 N','us':'AH1 S','every':'EH1 V ER0 IY0'}
ON=set('B CH D DH F G HH JH K L M N P R S SH T TH V W Y Z ZH,B L,B R,D R,F L,F R,G L,G R,K L,K R,K W,R Y,P L,P R,S K,S L,S M,S N,S P,S T,S W,T R,TH R,S T R,S P R'.replace(',','|').split('|')); ON|=set('B CH D DH F G HH JH K L M N P R S SH T TH V W Y Z ZH'.split())
def phones(w):
    k=re.sub(r"[^a-z]",'',w.lower())
    if k in EXTRA: return EXTRA[k].split()
    c=C.get(w.lower().strip(",.;:!?\"")) or C.get(k)
    if not c: raise SystemExit('no pronunciation: '+w)
    return c[0]
def syl(ph):
    v=[i for i,p in enumerate(ph) if p[-1].isdigit()]; cut=[0]
    for a,b in zip(v,v[1:]):
        j=b
        while j-1>a and ' '.join(ph[j-1:b]) in ON: j-=1
        cut.append(j)
    return ['-'.join(ph[a:b]) for a,b in zip(cut,cut[1:]+[len(ph)])]
SC=dict(do=0,re=2,mi=4,fa=5,sol=7,la=9,ti=11)
h=json.loads(subprocess.run(['node','-e','import("/home/user/angelio/apps/belltower/public/js/hymns.js").then(m=>console.log(JSON.stringify(m.HYMNS.find(x=>x.id==="%s"))))'%sys.argv[1]],capture_output=True,text=True).stdout)
do=int(sys.argv[2]); chant='chant' in sys.argv; beat=.45 if chant else 60/h['bpm']; t=0; M=[]
for i,l in enumerate(h['lines']):
    toks=l['w'].split(); words=[];new=True
    for k in toks:                                  # join syllables into words; "in--" stands for its own word
        if k=='_': continue
        s=re.sub('-+$','',k)
        if new: words.append([s])
        else: words[-1].append(s)
        new=not(k.endswith('-') and not k.endswith('--'))
    wi=-1;si=0;new=True;cur=None;out=[]
    for n,k in zip(l['n'].split(),toks):
        p,b=(n.split(':')+['1'])[:2]; d=float(b)*beat
        if chant and float(b)>=2: d=beat*2.3
        ty=2
        if k=='_': ty=3
        else:
            if new: wi+=1;si=0
            else: si+=1
            full=''.join(words[wi]); S=syl(phones(full))
            if len(S)!=len(words[wi]):
                if len(words[wi])==1: S=['-'.join(phones(full))]
                else: raise SystemExit(f'{full}: {S} for {words[wi]}')
            cur=(re.sub('[^a-z]','',full.lower()),'en_'+S[si]); new=not(k.endswith('-') and not k.endswith('--'))
        q=p.rstrip("',"); out.append([d,cur[0],cur[1],do+SC[q]+12*(p.count("'")-p.count(',')),ty])
    r=.5 if chant else .3
    if chant: out[-1][0]*=1.35
    else: out[-1][0]=max(out[-1][0]-r,.45)
    out=[[.2,'<SP>','<SP>',0,1]]+out+[[r,'<SP>','<SP>',0,1]]; dur=sum(x[0] for x in out); j=lambda c:' '.join(('%.4f'%x[c] if c==0 else str(x[c])) for x in out)
    M.append(dict(index=f'l{i}',language='English',time=[int(t*1000),int((t+dur)*1000)],duration=j(0),text=j(1),phoneme=j(2),note_pitch=j(3),note_type=j(4),f0='')); t+=dur
if chant: M=M[6:]; z=M[0]['time'][0]; [m.__setitem__('time',[x-z for x in m['time']]) for m in M]
json.dump(M,open(sys.argv[3],'w')); P=[int(x) for m in M for x in m['note_pitch'].split() if x!='0']
print(sys.argv[1],len(M),'lines',M[-1]['time'][1]/1000,'s range',min(P),max(P)); print('  ',' | '.join(m['phoneme'].replace('en_','').replace('<SP>','') for m in M))
