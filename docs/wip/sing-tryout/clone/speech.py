# Chant in the rhythm of careful speech (his note, Dec 31: "many of the Eastern chants just don't sound right"): strong syllables
# get more time, small words and weak syllables less, half notes at the ends of phrases stay long, a pause after a sentence.
#   python speech.py <in v-x.json> <out json> <seconds a strong syllable lasts> "<end marks of each line, like ,,.,.>"
import json,sys
SMALL=set('a an the of to and in is it with for from by on at as o who that our us his him thy thee we be or but'.split())
src,out,S,ends=sys.argv[1],sys.argv[2],float(sys.argv[3]),sys.argv[4]; M=json.load(open(src)); t=0
assert len(ends)==len(M),(len(ends),len(M))
for m,e in zip(M,ends):
    D=[float(x) for x in m['duration'].split()]; W=m['text'].split(); P=m['phoneme'].split(); T=m['note_type'].split()
    q=min(d for d,w in zip(D,W) if w!='<SP>'); q=sorted(d for d,w in zip(D,W) if w!='<SP>')[len(D)//3]       # a quarter note
    last=max(i for i,w in enumerate(W) if w!='<SP>'); N=[]
    for i,(d,w,p,ty) in enumerate(zip(D,W,P,T)):
        if w=='<SP>': N.append(.2 if i==0 else {',':.22,'.':.62,'-':.12}[e]); continue
        long=d>q*1.5; strong='1' in p or '2' in p; weak=w in SMALL
        if i==last: v=2.0
        elif ty=='3': v=1.35 if long else .8                                                               # a syllable carried over more notes
        elif long: v=1.75 if strong and not weak else 1.35
        else: v=1.12 if strong and not weak else .72
        N.append(v*S)
    m['duration']=' '.join('%.4f'%x for x in N); d=sum(N); m['time']=[int(t*1000),int((t+d)*1000)]; t+=d
json.dump(M,open(out,'w')); print(len(M),'lines',round(t,1),'s')
for m in M[:3]: print(' '.join(f'{w}:{float(d):.2f}' for w,d in zip(m['text'].split(),m['duration'].split())))
