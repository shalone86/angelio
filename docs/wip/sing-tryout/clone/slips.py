# Notes sung off pitch in a finished hymn (a glitch the word check can't hear: "us" in Hail, Holy Queen slid 2.5 half steps flat).
#   python slips.py <hymn-id> ...     reads done-<hymn-id>.wav; lists notes more than 0.6 of a half step off
import sys,json,subprocess,os,re,numpy as np,parselmouth
W='/tmp/claude-0/s/860197431913/scratchpad/soulx/'; DO={m[0]:int(m[1]) for m in re.findall(r"=\('([a-z0-9-]+)',(\d+),",open(os.path.dirname(os.path.abspath(__file__))+'/verses.py').read())}
JS='''const A="/home/user/angelio/apps/belltower/public/js/";const {HYMNS}=await import(A+"hymns.js"),{buildTrack}=await import(A+"songbook.js"),{semisOfNote}=await import(A+"notes.js");
const t=buildTrack(HYMNS.find(x=>x.id==="%s"),1,"en");console.log(JSON.stringify({b:t.beatSec,e:t.events.filter(e=>e.d!=null).map(e=>[e.t0,e.t1,semisOfNote(e),e.syl,e.line])}))'''
for id in sys.argv[1:]:
    j=json.loads(subprocess.run(['node','--input-type=module','-e',JS%id],capture_output=True,text=True,check=True).stdout)
    p=parselmouth.Sound(W+f'done-{id}.wav').to_pitch_ac(.01,60,pitch_ceiling=600); f=p.selected_array['frequency']; T=p.xs()-4*j['b']; bad=[]; n=0
    for a,b,k,w,l in j['e']:
        m=(T>a+.15*(b-a)+.03)&(T<b-.2*(b-a))&(f>0)
        if m.sum()<4: continue
        n+=1; c=np.median(12*np.log2(f[m]/440)+69-DO[id]-k)
        if abs(c)>.6: bad.append(f'line {l+1} "{w}" {c:+.1f}')
    print(id,f'{n} of',len(j['e']),'notes measured;','slips: '+', '.join(bad) if bad else 'no slips',flush=True)
