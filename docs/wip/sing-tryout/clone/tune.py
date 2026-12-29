# Puts each sung note on its written pitch, keeping slides and vibrato (Praat PSOLA), then a light polish.
#   python tune.py sung.wav notes.json out.wav
import sys,json,numpy as np,parselmouth,soundfile as sf,scipy.signal as ss
from parselmouth.praat import call
y,sr=sf.read(sys.argv[1]); M=json.load(open(sys.argv[2])); N=[]
for L in M:
    t=L['time'][0]/1000
    for d,w,p in zip(map(float,L['duration'].split()),L['text'].split(),map(int,L['note_pitch'].split())):
        if p: N.append([t,t+d,w,p])
        t+=d
lo=440*2**((min(n[3] for n in N)-5-69)/12); hi=440*2**((max(n[3] for n in N)+5-69)/12)   # only this hymn's own range: no octave slips
snd=parselmouth.Sound(y,sr); man=call(snd,'To Manipulation',.01,lo,hi); P=snd.to_pitch_ac(.01,lo,voicing_threshold=.35,pitch_ceiling=hi)
T=P.xs(); f=P.selected_array['frequency']; m=np.where(f>0,69+12*np.log2(np.maximum(f,1)/440),np.nan)
def report(m,tag):
    e=[]
    for a,b,w,p in N:
        s=m[(T>=a+.25*(b-a))&(T<=a+.92*(b-a))]; s=s[~np.isnan(s)]; e.append(np.median(s)-p if len(s)>3 else np.nan)
    e=np.array(e); k=~np.isnan(e); print(tag,'notes heard',k.sum(),'/',len(e),'within 1/4 step',(abs(e[k])<=.25).sum(),'within 1/10',(abs(e[k])<=.1).sum(),'worst',[(N[i][2],round(float(e[i]),2)) for i in np.argsort(-np.nan_to_num(abs(e)))[:4]]); return e
e=report(m,'before'); off=np.zeros(len(T)); 
for (a,b,w,p),x in zip(N,e):
    if np.isnan(x): continue
    k=(T>=a)&(T<b); off[k]=-np.clip(x,-3,3)
    s=m[k]; mid=(T[k]>a+.2*(b-a))                              # hold the note: slow drift goes, vibrato stays
    if (~np.isnan(s)).sum()>25:
        g=np.interp(T[k],T[k][~np.isnan(s)],s[~np.isnan(s)]); W=min(35,len(g)|1); W-=1-W%2
        slow=ss.savgol_filter(np.convolve(np.pad(g,W//2,'edge'),np.ones(W)/W,'valid'),min(11,len(g)|1-0 if len(g)%2 else len(g)-1),2)-p-x
        off[k]-=np.where(mid,np.clip(slow,-.6,.6)*.8,0)
off=np.convolve(np.pad(off,4,'edge'),np.hanning(11)[1:-1]/np.hanning(11).sum(),'valid')   # 80 ms glide between corrections
tier=call('Create PitchTier','p',0,snd.duration)
for t,q,o in zip(T,m,off):
    if not np.isnan(q): call(tier,'Add point',t,440*2**((q+o-69)/12))
call([tier,man],'Replace pitch tier'); z=call(man,'Get resynthesis (overlap-add)').values[0][:len(y)]
P2=parselmouth.Sound(z,sr).to_pitch_ac(.01,lo,voicing_threshold=.35,pitch_ceiling=hi); f2=P2.selected_array['frequency'][:len(T)]; report(np.where(f2>0,69+12*np.log2(np.maximum(f2,1)/440),np.nan),'after ')
z=ss.sosfilt(ss.butter(2,75,'hp',fs=sr,output='sos'),z)
def shelf(x,f0,g):                                               # RBJ high shelf: a little more clarity in the consonants
    A=10**(g/40);w=2*np.pi*f0/sr;c=np.cos(w);al=np.sin(w)/2*2**.5;r=2*A**.5*al
    return ss.lfilter([A*((A+1)+(A-1)*c+r),-2*A*((A-1)+(A+1)*c),A*((A+1)+(A-1)*c-r)],[(A+1)-(A-1)*c+r,2*((A-1)-(A+1)*c),(A+1)-(A-1)*c-r],x)
z=shelf(z,2800,4); sf.write(sys.argv[3],z/abs(z).max()*.9,sr)
