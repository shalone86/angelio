# Recorder page's saved parts -> WAV.  python unpack.py <json with {doc id: {b64}} or lines of {id,data}> out.wav
import sys,json,base64,wave
t=open(sys.argv[1]).read()
try: d=json.loads(t); rows=[(d['id'],d['data'])] if 'data' in d else d.items() if isinstance(d,dict) else [(r['id'],r['data']) for r in d]
except json.JSONDecodeError: rows=[(r['id'],r['data']) for r in map(json.loads,filter(str.strip,t.splitlines())) if 'id' in r]
b=b''.join(base64.b64decode(v['b64']) for _,v in sorted(rows,key=lambda r:r[0]) if 'b64' in v)
w=wave.open(sys.argv[2],'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(44100); w.writeframes(b); print(len(b)/88200,'s')
