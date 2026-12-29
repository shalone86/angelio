# The spiritual and the chant, each from its own sample of him.  python make3.py  (writes spir.json, chant.json and their samples)
import sys,os
D=os.path.dirname(os.path.abspath(__file__)); W='/tmp/claude-0/s/860197431913/scratchpad/'
exec(open(D+'/make.py').read().split('# prompt:')[0]); import scipy.signal as ss
P.update(json.load(open(D+'/dict.json')))
P.update(were='W-ER1',you='Y-UW1',there='DH-EH1-R',when='W-EH1-N',they='DH-EY1',crucified='K-R-UW1-S-AH0-F-AY2-D',my='M-AY1',oh='OW1',sometimes='S-AH1-M-T-AY2-M-Z',it='IH1-T',causes='K-AO1-Z-IH0-Z',tremble='T-R-EH1-M-B-AH0-L',
 give='G-IH1-V',us='AH1-S',this='DH-IH1-S',day='D-EY1',daily='D-EY1-L-IY0',bread='B-R-EH1-D',forgive='F-ER0-G-IH1-V',trespasses='T-R-EH1-S-P-AE2-S-IH0-Z',trespass='T-R-EH1-S-P-AE2-S',**{'as':'AE1-Z'},those='DH-OW1-Z',against='AH0-G-EH1-N-S-T',lead='L-IY1-D',**{'not':'N-AA1-T'},into='IH1-N-T-UW0',temptation='T-EH0-M-T-EY1-SH-AH0-N',deliver='D-IH0-L-IH1-V-ER0',**{'from':'F-R-AH1-M'},evil='IY1-V-AH0-L',
 asked='AE1-S-K-T',help='HH-EH1-L-P',he='HH-IY1',showed='SH-OW1-D',way='W-EY1',hallowed='HH-AE1-L-OW0-D',name='N-EY1-M',thy='DH-AY1',kingdom='K-IH1-NG-D-AH0-M',come='K-AH1-M',will='W-IH1-L',done='D-AH1-N',on='AA1-N',earth='ER1-TH',**{'is':'IH1-Z'},heaven='HH-EH1-V-AH0-N')
SYL.update(crucified=['K-R-UW1','S-AH0','F-AY2-D'],sometimes=['S-AH1-M','T-AY2-M-Z'],causes=['K-AO1','Z-IH0-Z'],tremble=['T-R-EH1-M','B-AH0-L'],daily=['D-EY1','L-IY0'],forgive=['F-ER0','G-IH1-V'],trespasses=['T-R-EH1-S','P-AE2-S','IH0-Z'],trespass=['T-R-EH1-S','P-AE2-S'],against=['AH0','G-EH1-N-S-T'],into=['IH1-N','T-UW0'],temptation=['T-EH0-M','T-EY1','SH-AH0-N'],deliver=['D-IH0','L-IH1','V-ER0'],evil=['IY1','V-AH0-L'])
def sample(name,wav,marks):                     # marks: end time, word, note, type (word '-' = quiet), first one is the start
    t0=t=marks[0]; it=[]
    for m in marks[1:]:
        e=m[0]; it.append([e-t,'<SP>','<SP>',0,1] if m[1]=='-' else [e-t,m[1],'en_'+P[m[1]],m[2],m[3] if len(m)>3 else 2]); t=e
    y,sr=librosa.load(W+wav,sr=24000,offset=t0,duration=t-t0); y=ss.sosfiltfilt(ss.butter(4,70,'hp',fs=sr,output='sos'),y); y*=.8/abs(y).max(); sf.write(W+f'soulx/{name}.wav',y,sr); json.dump([meta(it,'prompt')],open(W+f'soulx/{name}.json','w'))
sample('ps','smp/mountain.wav',[7.3,(7.4,'-'),(7.78,'i',48),(8.0,'asked',50),(8.28,'asked',52,3),(8.65,'the',55),(9.1,'lord',55),(9.55,'to',57),(9.9,'help',55),(10.55,'me',52),(10.9,'-'),(11.08,'and',50),(11.3,'and',52,3),(11.68,'he',50),(12.15,'showed',48),(12.6,'me',48),(12.95,'the',45),(14.05,'way',43),(14.1,'-')])
sample('pc','smp/chant.wav',[2.7,(2.81,'-'),(2.97,'hallowed',46),(3.23,'hallowed',49,3),(3.37,'be',49),(3.62,'thy',49),(4.2,'name',49),(4.42,'-'),(4.7,'thy',48),(5.17,'kingdom',49),(5.6,'come',49),(5.83,'-'),(6.1,'thy',49),(6.37,'will',49),(6.55,'be',49),(7.1,'done',49),(7.42,'-'),(7.62,'on',49),(8.0,'earth',49),(8.2,'as',49),(8.42,'it',49),(8.64,'is',49),(8.82,'in',49),(9.1,'heaven',49),(10.35,'heaven',46,3),(10.45,'-')])
def song(id,do,beat,pick,out,rest):
    L=json.loads(subprocess.run(['node','-e','import("/home/user/angelio/apps/belltower/public/js/hymns.js").then(m=>console.log(JSON.stringify(m.HYMNS.find(x=>x.id==="%s").lines)))'%id],capture_output=True,text=True).stdout)[pick]
    t=0;M=[]
    for i,l in enumerate(L):
        it=[[.2,'<SP>','<SP>',0,1]]+line(l['n'],l['w'],do,beat,True,rest=0)
        if rest: it.append([rest,'<SP>','<SP>',0,1])
        M.append(meta(it,f'l{i}',t)); t=M[-1]['time'][1]/1000
    json.dump(M,open(W+'soulx/'+out,'w')); print(out,len(M),round(t,1),'s',M[0]['text'],M[0]['note_pitch'])
song('were-you-there',48,60/76,slice(None),'spir.json',.15)
song('our-father-tone',45,.27,slice(6,None),'chant.json',.3)     # speech pace, like his own chanting; the Songbook's beat is slower
