"""Several takes each of short things (single words, the parts of a number), so pick-takes.py can hear them all and keep the clearest: one short
word goes wrong far more often than a sentence. In Mom's (WHO=mom) or Dad's voice, calm, as record-main.py does it.
Run: WHO=mom ~/catechism-voices/.venv/bin/python tools/host-voices/record-takes.py <counts|words> <out folder> [takes]. Safe to run again."""
import json, os, re, sys, time
HERE = os.path.dirname(os.path.abspath(__file__)); SRC = open(HERE + "/record-main.py").read().rsplit("\nmain()", 1)[0]
R = {"__file__": HERE + "/record-main.py", "__name__": "rec"}; exec(compile(SRC, "record-main.py", "exec"), R)
import numpy as np, mlx.core as mx
from mlx_audio.audio_io import write
from mlx_audio.tts import load
from clip_check import chopped, ending, CUT
AS = {"read": "reed", "lead": "leed", "sew": "so", "lessen": "lesson", "wed": "wedd", "shore": "shor", "buoy": "booey", "gull": "gul", "cot": "kot", "than": "thann", "thank": "thangk"}  # spelled the way the card means them
def items(kind):
    if kind == "counts": return {i: (x["key"], x["say"] + ("," if x["more"] else ".")) for i, x in json.load(open(HERE + "/lines-counts.json")).items()}
    return {i: (x, R["main_say"](AS.get(x, x)[0].upper() + AS.get(x, x)[1:] + ".")) for i, x in json.load(open(HERE + "/lines-articulate.json"))["words"].items()}
if __name__ == "__main__":
    kind, out, most = sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 3; who = os.environ.get("WHO", "mom"); L = items(kind)
    todo = set(json.load(open(out + "/bad.json"))) if os.environ.get("ONLY") == "bad" else {i for i, (k, _) in L.items() if re.search(os.environ.get("ONLY", ""), k)}  # ONLY=bad: more takes of what pick-takes.py wasn't sure of; else a pattern
    os.makedirs(out, exist_ok=True); json.dump({i: k for i, (k, _) in L.items()}, open(out + "/lines.json", "w"), indent=0); json.dump({i: s for i, (_, s) in L.items()}, open(out + "/say.json", "w"), indent=0)
    ref, real, _, _ = R["MOODS"][who]["calm"]; words = open(f"{R['REFS']}{ref}.txt").read().strip(); them = np.load(R["REFS"] + R["PRINTS"][who]); q = load("mlx-community/Qwen3-TTS-12Hz-1.7B-Base-bf16"); t0 = time.time()
    for n, (i, (_, say)) in enumerate([(i, x) for i, x in L.items() if i in todo], 1):
        d = f"{out}/{i}"; os.makedirs(d, exist_ok=True); have = len([f for f in os.listdir(d) if f.endswith(".wav")])
        for seed in range(40, 40 + most * 2):
            if have >= most: break
            if os.path.exists(f"{d}/{seed}.wav"): continue
            mx.random.seed(seed); r = list(q.generate(text=say, ref_audio=f"{R['REFS']}{ref}.wav", ref_text=words))
            if not r: continue
            a = np.concatenate([np.array(p.audio).reshape(-1) for p in r]).astype(np.float32); sr = r[0].sample_rate
            if len(a) / sr > 2 + .14 * len(say) or chopped(a, sr, say) is not None or ending(a, sr, say) > CUT: continue
            v = np.sqrt((a ** 2).mean()) + 1e-9; e = np.array(q.extract_speaker_embedding(mx.array(a * (.1 / v))).astype(mx.float32)).reshape(-1); e = e / np.linalg.norm(e) - them["mean"]
            write(f"{d}/{seed}.wav", a, sr); open(out + "/likes.tsv", "a").write(f"{i}/{seed}\t{float(e @ them['calm'] / np.linalg.norm(e)):.3f}\n"); have += 1
        if n % 50 == 0 or n == len(todo): print(kind, who, n, "of", len(todo), round(time.time() - t0), "s", flush=True); time.sleep(1)
    print("ALL DONE", flush=True)
