import sys,os,json,time,hashlib,torch,numpy as np,soundfile as sf
sys.path.insert(0,'.')
from soulxsinger.utils.file_utils import load_config
from soulxsinger.models.soulxsinger import SoulXSinger
from soulxsinger.utils.data_processor import DataProcessor
tgt,out,steps,shift,lines=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),[int(x) for x in sys.argv[5].split(',')]
torch.manual_seed(int(sys.argv[6]) if len(sys.argv)>6 else 1)
c=load_config('soulxsinger/config/soulxsinger.yaml'); m=SoulXSinger(c)
m.load_state_dict(torch.load('pretrained_models/SoulX-Singer/model.pt',weights_only=True,map_location='cpu',mmap=True)['state_dict']); m.eval()
d=DataProcessor(c.audio.hop_size,c.audio.sample_rate,'soulxsinger/utils/phoneme/phone_set.json','cpu')
p=d.process(json.load(open('../'+(sys.argv[7] if len(sys.argv)>7 else 'prompt')+'.json'))[0],'../'+(sys.argv[7] if len(sys.argv)>7 else 'prompt')+'.wav'); T=json.load(open(tgt)); w=[]
for i in lines:
    # each line is kept as soon as it is sung, so a stopped job picks up at the next line
    seed=int(sys.argv[6]) if len(sys.argv)>6 else 1
    L={k:v for k,v in T[i].items() if k!='time'}; L['len']=T[i]['time'][1]-T[i]['time'][0]
    k='../lines/'+hashlib.sha1(json.dumps([L,i,seed,steps,shift,sys.argv[7:]],sort_keys=True).encode()).hexdigest()+'.npy'
    if os.path.exists(k): w.append(np.load(k)); print('line',i,'kept',flush=True); continue
    torch.manual_seed(seed*1000+i)
    t=time.time(); n=int((T[i]['time'][1]-T[i]['time'][0])/1000*24000)
    with torch.no_grad(): a=m.infer({'prompt':p,'target':d.process(T[i])},pitch_shift=shift,n_steps=steps,cfg=3,control='score').squeeze().numpy()
    a=np.pad(a,(0,max(0,n-len(a))))[:n]; np.save(k[:-4]+'.part.npy',a); os.replace(k[:-4]+'.part.npy',k); w.append(a); print('line',i,round(time.time()-t,1),'s',flush=True)
sf.write(out,np.concatenate(w),24000)
