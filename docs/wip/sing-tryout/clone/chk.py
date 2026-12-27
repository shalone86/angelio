import sys,json,numpy as np,librosa
k=sys.argv[1]; y,sr=librosa.load(f'verse{k}.wav',sr=16000)
f,_,_=librosa.pyin(y,fmin=70,fmax=500,sr=sr); m=librosa.hz_to_midi(f); hop=512/sr; ok=n=0; bad=[]
for L in json.load(open(f'holy{k}.json')):
    t=L['time'][0]/1000
    for d,w,p in zip(map(float,L['duration'].split()),L['text'].split(),map(int,L['note_pitch'].split())):
        if p:
            s=m[int((t+.25*d)/hop):int((t+.9*d)/hop)+1]; s=s[~np.isnan(s)]; n+=1; e=np.median(s)-p if len(s) else 99
            if abs(e)<=.5: ok+=1
            else: bad.append((w,p,round(float(e),1)))
        t+=d
print('take',k,'notes',ok,'/',n,bad,'peak',round(float(abs(y).max()),2),'len',round(len(y)/sr,1))
from faster_whisper import WhisperModel
W=WhisperModel('small.en',device='cpu',compute_type='int8',cpu_threads=2)
for s in W.transcribe(y,beam_size=5)[0]: print(' ',k,s.text)
