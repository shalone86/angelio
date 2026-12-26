# listen.py <rec dir> <host>: transcribes every clip, reports those whose words or length look wrong
import os,sys,json,re,difflib,wave,subprocess,numpy as np
os.environ["HF_HOME"]="/Users/shalone/.cache/huggingface"; os.environ["PATH"]="/opt/homebrew/bin:"+os.environ["PATH"]
sys.path.insert(0,'tools/host-voices')
from spoken import spoken
from faster_whisper import WhisperModel
d=f"{sys.argv[1]}/{sys.argv[2]}"; L={k:v for k,v in json.load(open(d+"/lines.json")).items() if os.path.exists(f"{d}/{k}.wav") and os.path.getmtime(f"{d}/{k}.wav")>1798293000}; m=WhisperModel("base.en",device="cpu",compute_type="int8",cpu_threads=2); bad=[]
O="zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(); T="x x twenty thirty forty fifty sixty seventy eighty ninety".split()
def W(n):
    if n<20: return O[n]
    if n<100: return T[n//10]+(O[n%10] if n%10 else "")
    if n<1000: return O[n//100]+"hundred"+(W(n%100) if n%100 else "")
    return W(n//1000)+"thousand"+(W(n%1000) if n%1000 else "") if n<10**6 else str(n)
FR={"1/2":"one half","1/4":"one fourth","3/4":"three fourths","1/3":"one third","2/3":"two thirds"}
def norm(t):
    t=t.lower().replace("quarter","fourth")
    for a,b in FR.items(): t=re.sub(r"(?<!\d)"+a+r"(?!\d)"," "+b+" ",t)
    for a,b in (("%"," percent "),("°"," degrees "),("+"," plus "),("="," equals "),("×"," times "),("/"," over ")): t=t.replace(a,b)
    t=re.sub(r"(\d),(\d{3})",r"\1\2",t); t=re.sub(r"(\d)\.(\d)",r"\1 point \2",t)
    return re.sub(r"[^a-z]","",re.sub(r"\d+",lambda m:W(int(m[0])),t))
n=0; LIM=int(sys.argv[3]) if len(sys.argv)>3 else 10**9
for i,x in list(L.items())[:LIM]:
    p=f"{d}/{i}.wav"
    if not os.path.exists(p): bad.append([0,i,x,"MISSING",0]); continue
    w=wave.open(p); sec=w.getnframes()/w.getframerate(); say=spoken(x); t=" ".join(s.text.strip() for s in m.transcribe(np.frombuffer(subprocess.run(['ffmpeg','-v','0','-i',p,'-f','f32le','-ac','1','-ar','16000','-'],capture_output=True).stdout,np.float32),beam_size=1)[0]); n+=1
    r=difflib.SequenceMatcher(None,norm(say),norm(t),autojunk=False).ratio(); rate=len(say)/max(sec,.1)
    if r<.8 or (len(say)>25 and (rate<7 or rate>26)) or sec>4+len(say)/7: bad.append([round(r,2),i,say,t,round(sec,1)])
json.dump(sorted(bad,key=lambda b:b[0]),open(f"{sys.argv[1]}/check-{sys.argv[2]}.json","w"),indent=0); print(sys.argv[2],n,"heard,",len(bad),"to look at",flush=True)
