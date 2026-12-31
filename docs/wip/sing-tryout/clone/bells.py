# Rings Bell Tower's bell (its recipe in apps/belltower/public/js/audio.js) on every written note, an octave above the voice.
#   python bells.py sung.wav notes.json out.wav [bell loudness, .5]
import sys,json,numpy as np,librosa,soundfile as sf
SR=44100; y,_=librosa.load(sys.argv[1],sr=SR); V=float(sys.argv[4]) if len(sys.argv)>4 else .5
BELL=[(.25,.22,1.6),(.5,.3,1.25),(.6,.16,.9),(.75,.1,.7),(1,.55,.8),(1.25,.1,.4),(1.5,.08,.3),(2,.06,.22)]
N=[]
for L in json.load(open(sys.argv[2])):
    t=L['time'][0]/1000; prev=None
    for d,p,k in zip(map(float,L['duration'].split()),map(int,L['note_pitch'].split()),map(int,L['note_type'].split())):
        if p and not (k==3 and p==prev): N.append((t,p+12))      # a syllable carried over on the same note isn't rung again
        prev=p; t+=d
b=np.zeros(len(y)+SR*3); rng=np.random.default_rng(1)
for t,p in N:
    f=440*2**((p-69)/12); T=min(5,max(1.3,3.2*(440/f)**.5)); i=int(t*SR)
    for k,a,l in BELL:
        D=T*l; x=np.arange(int(D*SR))/SR; e=np.minimum(x/.004,1)*a*(1e-4/a)**(np.maximum(x-.004,0)/(D-.004))
        s=e*np.sin(2*np.pi*f*k*(1.002 if k==.25 else 1)*x)[:len(x)]; s=s[:len(b)-i]; b[i:i+len(s)]+=s
r=rng.uniform(-1,1,int(1.6*SR))*(1-np.arange(int(1.6*SR))/(1.6*SR))**3; r/=np.sqrt((r**2).sum())   # the tower's echo
from scipy.signal import fftconvolve
b=b+.25*fftconvolve(b,r)[:len(b)]; rms=lambda x:np.sqrt(np.mean(x[abs(x)>.02*abs(x).max()]**2))
y=np.pad(y,(0,len(b)-len(y))); z=y/rms(y)+b/rms(b)*V; sf.write(sys.argv[3],z/abs(z).max()*.9,SR); print(len(N),'bells')
