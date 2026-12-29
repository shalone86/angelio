import sys,numpy as np,librosa,torch,torchaudio
n,a,b,text=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]),sys.argv[4]
y,_=librosa.load(f'smp/{n}.wav',sr=16000,offset=a,duration=b-a)
B=torchaudio.pipelines.WAV2VEC2_ASR_BASE_960H; M=B.get_model().eval(); L=B.get_labels()
with torch.no_grad(): e=torch.log_softmax(M(torch.tensor(y)[None])[0],-1)[0].numpy()
tok=[L.index(c) for c in '|'.join(text.upper().split())]; T,K=len(e),len(tok)
D=np.full((T+1,K+1),-1e9); D[0,0]=0; bk=np.zeros((T+1,K+1),int)
for t in range(T):
    for k in range(K+1):
        st=D[t,k]+(max(e[t,0],e[t,tok[k-1]]) if k else e[t,0]); mv=D[t,k-1]+e[t,tok[k-1]] if k else -1e9
        D[t+1,k],bk[t+1,k]=(mv,1) if mv>st else (st,0)
k=K;on=[0]*K
for t in range(T,0,-1):
    if bk[t,k]: on[k-1]=t-1; k-=1
hop=len(y)/T/16000; f,_,_=librosa.pyin(y,fmin=65,fmax=500,sr=16000,hop_length=160); m=librosa.hz_to_midi(f)
i=0
for w in text.split():
    print(w,' '.join(f'{c}@{a+on[i+j]*hop:.2f}' for j,c in enumerate(w))); i+=len(w)+1
print('pitch/.1s',' '.join(f'{a+i/100:.1f}:'+('-' if np.isnan(m[i:i+10]).mean()>.5 else f'{np.nanmedian(m[i:i+10]):.1f}') for i in range(0,len(m),10)))
