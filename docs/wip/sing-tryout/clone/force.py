# Puts one re-sung take in place, whatever splice.py thought (then judge the whole hymn with words.py).
#   python force.py <fix> <take number in fix.json> ...     keeps dv-<name>.before.wav to go back to
import sys,json,shutil,numpy as np,soundfile as sf
W='/tmp/claude-0/s/860197431913/scratchpad/soulx/'; F=sys.argv[1]; M,R=[json.load(open(W+F+x)) for x in('-map.json','.json')]; q=sf.read(W+f'd{F}.wav')[0]; rms=lambda x:np.sqrt(np.mean(x[abs(x)>.05*abs(x).max()]**2))
for k in map(int,sys.argv[2:]):
    n,i=M[k]; f=W+f'dv-{n}.wav'; shutil.copy(f,W+f'dv-{n}.before.wav'); y=sf.read(f)[0]; m=json.load(open(W+f'v-{n}.json'))[i]; a,b=[int(x*24) for x in m['time']]; b=min(b,len(y)); c=int(R[k]['time'][0]*24); s=q[c:c+b-a]
    y[a:a+len(s)]=s*rms(y[a:b])/rms(s); sf.write(f,y,24000); print(n,i)
