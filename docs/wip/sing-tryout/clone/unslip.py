# Moves only the slipped notes (slips.py) of a finished hymn onto their written pitch; everything else stays sample for sample.
#   python unslip.py <hymn-id> ...     rewrites done-<hymn-id>.wav, the one before kept as done-<hymn-id>.slip.wav.bak
import sys,os,shutil,soundfile as sf
from parselmouth.praat import call
D=os.path.dirname(os.path.abspath(__file__)); exec(open(D+'/slips.py').read().split('for id in sys.argv')[0])
for id in sys.argv[1:]:
    F=W+f'done-{id}.wav'; shutil.copy(F,F.replace('.wav','.slip.wav.bak')); y,sr=sf.read(F)
    j=json.loads(subprocess.run(['node','--input-type=module','-e',JS%id],capture_output=True,text=True,check=True).stdout); L=4*j['b']; E=j['e']
    S=parselmouth.Sound(y,sr); p=S.to_pitch_ac(.01,60,pitch_ceiling=600); f=p.selected_array['frequency']; T=p.xs()
    for i,(a,b,k,w,l) in enumerate(E):
        a+=L;b+=L; m=(T>a+.15*(b-a)+.03)&(T<b-.2*(b-a))&(f>0)
        if m.sum()<4: continue
        note=DO[id]+k; c=np.median(12*np.log2(f[m]/440)+69-note)
        if abs(c)<=.6: continue
        # the whole voiced run the slip sits in, from the note's start (the glide in from the note before is left alone)
        idx=np.where(m)[0]; lo=hi=idx[len(idx)//2]
        while lo>0 and f[lo-1]>0 and T[lo-1]>a-.03: lo-=1
        while hi<len(f)-1 and f[hi+1]>0 and T[hi+1]<b: hi+=1
        t0,t1=T[lo],T[hi]; A,B=max(0,t0-.25),min(len(y)/sr,t1+.25); part=S.extract_part(A,B); man=call(part,'To Manipulation',.005,60,600); tier=call(man,'Extract pitch tier'); new=call('Create PitchTier','p',0,part.duration)
        for q in range(1,int(call(tier,'Get number of points'))+1):
            t=call(tier,'Get time from index',q); h=call(tier,'Get value at index',q); g=A+t; r=max(0,min(1,(g-t0+.02)/.04))*max(0,min(1,(t1+.02-g)/.04)); st=12*np.log2(h/440)+69-note
            call(new,'Add point',t,h*2**(-(c+.6*(np.clip(st-c,-1.5,1.5)))*r/12))
        call([new,man],'Replace pitch tier'); z=call(man,'Get resynthesis (overlap-add)').values[0]; s0=int(A*sr); z=z[:len(y)-s0]
        g=s0/sr+np.arange(len(z))/sr; x=np.clip((g-t0+.03)/.03,0,1)*np.clip((t1+.03-g)/.03,0,1); o=y[s0:s0+len(z)]; k2=(g>=t0)&(g<=t1); gain=np.sqrt(np.mean(o[k2]**2)/max(1e-12,np.mean(z[k2]**2)))
        y[s0:s0+len(z)]=o*(1-x)+z*gain*x; print(id,f'line {l+1} "{w}" was {c:+.1f}')
    sf.write(F,y,sr)
