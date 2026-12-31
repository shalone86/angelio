# Puts finished hymns in the Songbook as 🎤 Voice (only ones whose words all checked out, or that he said yes to).
#   python golive.py <hymn-id> ...     done-<hymn-id>.wav → the Studio page's own cut (take.js cutTake) → R2, then the list, then checks the site
# Never replaces a recording that isn't in MINE (he may have sung it himself); an older take is kept in content/hymns/history/.
import sys,json,os,io,time,urllib.request,datetime,subprocess,numpy as np,soundfile as sf,librosa
W='/tmp/claude-0/s/860197431913/scratchpad/soulx/'; T=os.environ['CLOUDFLARE_API_TOKEN']; API='https://api.cloudflare.com/client/v4/accounts'
def call(url,data=None,ct=None,m=None):
    r=urllib.request.Request(url,data=data,method=m or ('PUT' if data is not None else 'GET'),headers={'Authorization':'Bearer '+T,'User-Agent':'curl/8',**({'Content-Type':ct} if ct else {})})
    return urllib.request.urlopen(r,timeout=120).read()
B=f"{API}/{json.loads(call(API))['result'][0]['id']}/r2/buckets/watch-media/objects/content/hymns/"
M=W+'live.json'; mine=json.load(open(M)) if os.path.exists(M) else {}       # what this script put up: { id: saved }
DO={m[0]:int(m[1]) for m in __import__('re').findall(r"=\('([a-z0-9-]+)',(\d+),",open(os.path.dirname(os.path.abspath(__file__))+'/verses.py').read())}   # the note do is sung on
now=lambda:datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%S.000Z')
beat=lambda i:float(subprocess.run(['node','-e',f'import("/home/user/angelio/apps/belltower/public/js/hymns.js").then(m=>console.log(60/m.HYMNS.find(h=>h.id==="{i}").bpm))'],capture_output=True,text=True).stdout)
pub=lambda u:urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'curl/8'}),timeout=60).read()   # the site itself: no token sent
done=[]
for i in sys.argv[1:]:
    old=json.loads(call(B+'sung.json')).get(i,{}).get('en')
    if old and mine.get(i)!=old['saved']: print(i,'has a recording this script did not make: left alone'); continue
    y,sr=sf.read(W+f'done-{i}.wav'); lead=4*beat(i); y=y[max(0,round((lead-.6)*sr)):]; f=int(.02*sr); y=y*.93/abs(y).max(); y[:f]*=np.linspace(0,1,f); y[-f:]*=np.linspace(1,0,f)
    b=io.BytesIO(); sf.write(b,librosa.resample(y,orig_sr=sr,target_sr=32000).clip(-1,1),32000,format='WAV',subtype='PCM_16'); b=b.getvalue()
    if old: call(B+f"history/{i}-en-{old['saved'].replace(':','-')}.wav",call(B+f'audio/{i}-en.wav'),'audio/wav')
    call(B+f'audio/{i}-en.wav',b,'audio/wav'); s=now()
    L=json.loads(call(B+'sung.json')); L.setdefault(i,{})['en']=dict(lead=.6,saved=s,bytes=len(b),synthetic=True,do=DO[i]); call(B+'sung.json',json.dumps(L,separators=(',',':')).encode(),'application/json')
    mine[i]=s; json.dump(mine,open(M,'w')); done.append((i,s,b))
time.sleep(22); L=json.loads(pub('https://angelio.org/api/hymns/sung'))
for i,s,b in done: print(i,'listed' if L.get(i,{}).get('en',{}).get('saved')==s else 'NOT LISTED','same sound' if pub(f'https://angelio.org/api/hymns/audio?id={i}&lang=en&v={s}')==b else 'DIFFERENT')
print(len(L),'hymns with a voice:',', '.join(L))
