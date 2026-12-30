# his sample (prompt) and the hymn (target) in SoulX-Singer's format
import json,numpy as np,librosa,soundfile as sf,re,subprocess
S='/tmp/claude-0/s/860197431913/scratchpad/'
P=dict(who='HH-UW1',are='AA1-R',the='DH-AH0',saints='S-EY1-N-T-S',baptized='B-AE1-P-T-AY2-Z-D',people='P-IY1-P-AH0-L',love='L-AH1-V',jesus='JH-IY1-Z-AH0-S',christ='K-R-AY1-S-T',we='W-IY1',should='SH-UH1-D',be='B-IY1',like='L-AY1-K',
 holy='HH-OW1-L-IY0',lord='L-AO1-R-D',god='G-AA1-D',almighty='AO0-L-M-AY1-T-IY0',early='ER1-L-IY0',**{'in':'IH0-N'},morning='M-AO1-R-N-IH0-NG',our='AW1-ER0',song='S-AO1-NG',shall='SH-AE1-L',rise='R-AY1-Z',to='T-UW1',thee='DH-IY1',
 merciful='M-ER1-S-IH0-F-AH0-L',**{'and':'AE1-N-D'},mighty='M-AY1-T-IY0',three='TH-R-IY1',persons='P-ER1-S-AH0-N-Z',blessed='B-L-EH1-S-IH0-D',trinity='T-R-IH1-N-IH0-T-IY0')
SYL={'holy':['HH-OW1','L-IY0'],'almighty':['AO0-L','M-AY1','T-IY0'],'early':['ER1','L-IY0'],'morning':['M-AO1-R','N-IH0-NG'],'merciful':['M-ER1','S-IH0','F-AH0-L'],'mighty':['M-AY1','T-IY0'],'persons':['P-ER1','S-AH0-N-Z'],'blessed':['B-L-EH1','S-IH0-D'],'trinity':['T-R-IH1','N-IH0','T-IY0']}
SC=[0,2,4,5,7,9,11]
def deg(n):
    b=['do','re','mi','fa','sol','la','ti']; k=n.rstrip("',"); d=b.index(k); return 12*(n.count("'")-n.count(','))+SC[d]
def line(n,w,do,beat,split,rest=.28,lead=.0):
    notes=[(x.split(':')+['1'])[:2] for x in n.split()]; toks=w.split(); out=[]; word='';words=[];cont=False
    for t in toks:                                   # which word each note is in, and which syllable
        if t=='_': words.append([len(set(x[0] for x in words))-1,None]); continue
        if not cont: words.append([ (words[-1][0]+1) if words else 0, 0]); 
        else: words.append([words[-1][0], max((x[1] for x in words if x[0]==words[-1][0] and x[1] is not None))+1])
        cont=t.endswith('-')
    names=re.sub(r'- ','',re.sub(r' _','',w)).split()
    for i,((p,b),(wi,si)) in enumerate(zip(notes,words)):
        nm=re.sub(r'[^a-z]','',names[wi].lower()); d=float(b)*beat
        first=(i==0 or words[i-1][0]!=wi)
        if split and nm in SYL:
            last=max(x[1] for x in words[:i+1] if x[0]==wi and x[1] is not None); ph=SYL[nm][last]; ty=2 if si is not None else 3
        else: ph=P[nm]; ty=2 if first else 3
        out.append([d,nm,'en_'+ph,do+deg(p),ty])
    if rest: out[-1][0]-=rest; out.append([rest,'<SP>','<SP>',0,1])
    return out
def meta(items,name,t0=0):
    dur=sum(x[0] for x in items); j=lambda k,f=str:' '.join(f(x[k]) for x in items)
    return dict(index=name,language='English',time=[int(t0*1000),int((t0+dur)*1000)],duration=j(0,lambda v:'%.4f'%v),text=j(1),phoneme=j(2),note_pitch=j(3),note_type=j(4),f0='')
# prompt: the four leader lines of his chorus, off the separated voice; do is C3 (he sings do' = C4)
bar=2.694;b=bar/4;T0=10.38;lag=.1
y,sr=librosa.load(S+'sep/htdemucs/clip/vocals.wav',sr=24000)
L=[(2,"do':.5 do':.5 do':.5 la:.5 sol:.5 mi:.5 mi:1","Saints are bap- tized peo- _ ple"),(4,"do':.5 do':.5 do':.5 re':.5 mi':2","Saints love Je- sus Christ"),(6,"do':.5 do':.5 do':.5 la:.5 mi:.5 mi:1.5","We should be like the saints")]
wav=[];items=[]
for k,n,w in L:
    a=int((T0+k*bar+lag-8-.12)*sr); seg=y[a:a+int((bar)*sr)].copy(); f=int(.03*sr); seg[:f]*=np.linspace(0,1,f); seg[-f:]*=np.linspace(1,0,f); wav.append(seg)
    it=line(n,w,48,b,False,rest=.22); it[-1][0]=.10; items+= [[.12,'<SP>','<SP>',0,1]]+it
wav=np.concatenate(wav); wav/=np.abs(wav).max()/.8; sf.write('../prompt.wav',wav,sr)
json.dump([meta(items,'prompt')],open('../prompt.json','w'))
print('prompt',len(wav)/sr,sum(x[0] for x in items))
H=json.loads(subprocess.run(['node','-e','import("/home/user/angelio/apps/belltower/public/js/hymns.js").then(m=>console.log(JSON.stringify(m.HYMNS.find(x=>x.id==="holy-full").lines)))'],capture_output=True,text=True).stdout)
for split in (0,1):
    t=0;M=[]
    for i,l in enumerate(H):
        it=[[.2,'<SP>','<SP>',0,1]]+line(l['n'],l['w'],50,60/84,bool(split),rest=.35); it[-1][0]=.15
        M.append(meta(it,f'l{i}',t)); t=M[-1]['time'][1]/1000
    json.dump(M,open(f'../holy{split}.json','w')); print(M[0]['text'],M[0]['phoneme'],M[0]['note_pitch'],M[0]['note_type'],t)
