# Takes cloned recordings off the Songbook (only ones golive.py put up). The sound files stay in R2; the old list is kept in content/hymns/history/.
#   python takedown.py <hymn-id> ...
import sys,os,json,time
ids=sys.argv[1:]; sys.argv=['x']; D=os.path.dirname(os.path.abspath(__file__)); __file__=D+'/golive.py'
exec(open(D+'/golive.py').read().split('done=[]')[0])
raw=call(B+'sung.json'); L=json.loads(raw); call(B+f"history/sung-{now().replace(':','-')}.json",raw,'application/json')
for i in ids:
    e=L.get(i,{}).get('en')
    if not e: print(i,'has none'); continue
    if mine.get(i)!=e['saved'] or not e.get('synthetic'): print(i,'not a clone of ours: left alone'); continue
    del L[i]['en']; mine.pop(i); L[i] or L.pop(i); print(i,'off')
call(B+'sung.json',json.dumps(L,separators=(',',':')).encode(),'application/json'); json.dump(mine,open(M,'w'))
time.sleep(22); S=json.loads(pub('https://angelio.org/api/hymns/sung')); print('still listed:',[i for i in ids if 'en' in S.get(i,{})]); print(len(S),'hymns with a voice:',', '.join(S))
