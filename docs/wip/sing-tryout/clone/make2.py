# his clean sample (prompt) + any Songbook hymn's verse 1 (target).  python make2.py <hymn-id> <do midi> <out.json>
import sys,json,re,subprocess,os,numpy as np,librosa,soundfile as sf
W='/tmp/claude-0/s/860197431913/scratchpad/'; sys.argv,ARGS=['x'],sys.argv
src=open(os.path.dirname(os.path.abspath(__file__))+'/make.py').read().split('# prompt:')[0]; exec(src)
# "Early in the morning our song shall rise to Thee", from smp/holy.wav: start, end, word, phonemes, note, type
R=[(10.98,11.1),(11.1,12.2,'early','ER1-L-IY0',51,2),(12.2,12.62,'in','IH0-N',51,2),(12.62,13.1,'the','DH-AH0',51,2),(13.1,14.4,'morning','M-AO1-R-N-IH0-NG',56,2),(14.4,14.88,'morning','M-AO1-R-N-IH0-NG',55,3),(14.88,15.18),
 (15.18,15.75,'our','AW1-ER0',51,2),(15.75,16.38,'song','S-AO1-NG',46,2),(16.38,17.0,'shall','SH-AE1-L',51,2),(17.0,17.95,'rise','R-AY1-Z',53,2),(17.95,18.3,'to','T-UW1',51,2),(18.3,19.5,'thee','DH-IY1',51,2),(19.5,19.6)]
y,sr=librosa.load(W+'smp/holy.wav',sr=24000,offset=10.98,duration=8.62); y*=.8/abs(y).max(); sf.write(W+'soulx/prompt2.wav',y,sr)
json.dump([meta([[r[1]-r[0],'<SP>','<SP>',0,1] if len(r)==2 else [r[1]-r[0],r[2],'en_'+r[3],r[4],r[5]] for r in R],'prompt')],open(W+'soulx/prompt2.json','w'))
P.update(json.load(open(W+'soulx/dict.json')) if os.path.exists(W+'soulx/dict.json') else {})
if os.path.exists(W+'soulx/syl.json'): SYL.update(json.load(open(W+'soulx/syl.json')))
h=json.loads(subprocess.run(['node','-e','import("/home/user/angelio/apps/belltower/public/js/hymns.js").then(m=>console.log(JSON.stringify(m.HYMNS.find(x=>x.id==="%s"))))'%ARGS[1]],capture_output=True,text=True).stdout)
t=0;M=[]
for i,l in enumerate(h['lines']):
    it=[[.2,'<SP>','<SP>',0,1]]+line(l['n'],l['w'],int(ARGS[2]),60/h['bpm'],True,rest=.35); it[-1][0]=.15
    M.append(meta(it,f'l{i}',t)); t=M[-1]['time'][1]/1000
json.dump(M,open(ARGS[3],'w')); print(ARGS[1],len(M),'lines',round(t,1),'s')
