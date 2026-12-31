import sys,json,time,torch,numpy as np,soundfile as sf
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
    t=time.time(); n=int((T[i]['time'][1]-T[i]['time'][0])/1000*24000)
    with torch.no_grad(): a=m.infer({'prompt':p,'target':d.process(T[i])},pitch_shift=shift,n_steps=steps,cfg=3,control='score').squeeze().numpy()
    a=np.pad(a,(0,max(0,n-len(a))))[:n]; w.append(a); print('line',i,round(time.time()-t,1),'s',flush=True)
sf.write(out,np.concatenate(w),24000)
