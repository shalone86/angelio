# Puts re-sung lines in place of unclear ones, only where a listener hears more of the words than before.
#   python splice.py <fix>      fix.json + fix-map.json ([[name, line], ...]) + ffix.wav (sung) → dv-<name>.wav, keeping the better take
import sys,json,subprocess,numpy as np,soundfile as sf,librosa,os,re
sys.argv,F=[sys.argv[0]],sys.argv[1]
D=os.path.dirname(os.path.abspath(__file__)); W='/tmp/claude-0/s/860197431913/scratchpad/soulx/'
exec(open(D+'/words.py').read().split('for id in sys.argv')[0])                                   # hear, close, norm
subprocess.run([sys.executable,D+'/tune.py',W+f'f{F}.wav',W+F+'.json',W+f'd{F}.wav'],check=True,capture_output=True)
q=sf.read(W+f'd{F}.wav')[0]; R=json.load(open(W+F+'.json')); rms=lambda x:np.sqrt(np.mean(x[abs(x)>.05*abs(x).max()]**2)); touched=set(); best={}
def score(s,m):
    t=[x for x,k in zip(m['text'].split(),m['note_type'].split()) if x!='<SP>']; want=norm(' '.join(w for i,w in enumerate(t) if i==0 or w!=t[i-1])); got=hear(librosa.resample(np.pad(s,6000),orig_sr=24000,target_sr=16000)); miss=set(range(len(want)))
    for g in got:
        j=0
        for i,x in enumerate(want):
            k=next((k for k in range(j,min(len(g),j+4)) if close(g[k],x)),None)
            if k is not None: miss.discard(i); j=k+1
    return [want[i] for i in sorted(miss)],' | '.join(' '.join(g) for g in got)
for (n,i),r in zip(json.load(open(W+F+'-map.json')),R):
    y=sf.read(W+f'dv-{n}.wav')[0]; m=json.load(open(W+f'v-{n}.json'))[i]; a,b=[int(x*24) for x in m['time']]; c,d=[int(x*24) for x in r['time']]; b=min(b,len(y)); s=q[c:c+b-a]
    if (n,i) not in best: best[n,i]=score(y[a:b],m)
    o,(w,h)=best[n,i],score(s,m); use=len(w)<len(o[0]); print(n,i,'new take' if use else 'old kept','| missing now:',w if use else o[0],'| heard:',h if use else o[1],flush=True)
    if use: y[a:a+len(s)]=s*rms(y[a:b])/rms(s); sf.write(W+f'dv-{n}.wav',y,24000); best[n,i]=(w,h); touched.add(n)
print('changed:',*touched)
