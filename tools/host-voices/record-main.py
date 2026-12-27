"""Records the main Angelio voice (lines-main.json from say-main.mjs): the owner's own voice, copied from two readings that stay on his Mac
(~/catechism-voices/refs-own: own-b calm, own-d excited), never in the repo. Calm for home pages and directions, excited for praise and the games.
Qwen overdoes the excited one, so each excited line is made seven times and the take nearest his real reading is kept.
Run: ~/catechism-voices/.venv/bin/python tools/host-voices/record-main.py <out folder> [calm|excited] [how many]. Safe to run again: only missing lines."""
import json, os, re, shutil, subprocess, sys, time
HERE, HOME = os.path.dirname(os.path.abspath(__file__)), os.path.expanduser("~/catechism-voices"); SHOP = os.path.join(HERE, "../../workshop/three"); REFS = HOME + "/refs-own/"; sys.path[:0] = [HERE, SHOP]
os.environ["HF_HOME"] = HOME + "/hf"; os.environ["PATH"] = "/opt/homebrew/bin:" + os.environ["PATH"]
from spoken import spoken, key, lid
GAMES = ("kit", "belltower", "candles", "garden", "kitchen", "match", "porter", "procession", "usher")
DIRECT = re.compile(r"^(Tap|Find|Get|Pick|Write|Play|Finish|Choose|Look|Drag|Hold|Press|Wait|Move|Put|Turn|Use|Start|Say|Fill|Open|Reset|Scratchpad|Keep)\b")
def mood(app, x): return "excited" if app in GAMES and x.rstrip('"”').endswith("!") and not DIRECT.match(x) else "calm"
REAL = (178, 229)  # the middle and the high of his real excited reading, in Hz
def far(a, sr):
    import numpy as np
    n, o = sr // 25, []; top = max((float(np.sqrt((a[i:i + n] ** 2).mean())) for i in range(0, max(1, len(a) - n), n)), default=0)
    for i in range(0, len(a) - 2 * n, n // 2):
        w = a[i:i + 2 * n] - a[i:i + 2 * n].mean()
        if np.sqrt((w ** 2).mean()) < .15 * top: continue
        c = np.correlate(w, w, "full")[len(w) - 1:]; lo, hi = sr // 400, sr // 70; k = lo + int(np.argmax(c[lo:hi]))
        if c[k] > .5 * c[0]: o.append(sr / k)
    if len(o) < 4: return 99
    q = np.percentile(o, [50, 90]); return float(abs(12 * np.log2(q[0] / REAL[0])) + abs(12 * np.log2(q[1] / REAL[1])))
def main():
    out, only, most = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None, int(sys.argv[3]) if len(sys.argv) > 3 else 10 ** 6
    want = {"calm": {}, "excited": {}}
    for app, L in json.load(open(f"{HERE}/lines-main.json")).items():
        for x in L: want[mood(app, x)][lid(key(x))] = x
    t0 = time.time(); left = 0
    for m in ("excited", "calm"):
        if only and m != only: continue
        d = f"{out}/{m}"; os.makedirs(d, exist_ok=True); json.dump(want[m], open(d + "/lines.json", "w"), indent=0)
        todo = [(i, x) for i, x in want[m].items() if not os.path.exists(f"{d}/{i}.wav")][:most]; print(m, len(want[m]), "lines,", len(todo), "to make", flush=True)
        if m == "calm":
            for i in range(0, len(todo), 60):
                part, tmp = todo[i:i + 60], f"{out}/_new"; shutil.rmtree(tmp, ignore_errors=True); os.makedirs(tmp)
                r = subprocess.run([sys.executable, "-I", f"{SHOP}/qwen_say.py", HOME, REFS + "own-b.wav", tmp], input=json.dumps([spoken(x) for _, x in part]), text=True, capture_output=True)
                for n, (k, _) in enumerate(part):
                    if os.path.exists(f"{tmp}/{n}.wav"): shutil.move(f"{tmp}/{n}.wav", f"{d}/{k}.wav")
                if r.returncode: print("BROKE", i, r.stderr[-300:], flush=True)
                shutil.rmtree(tmp); print(m, min(i + 60, len(todo)), "of", len(todo), round(time.time() - t0), "s", flush=True); time.sleep(10)
        elif todo:
            import mlx.core as mx, numpy as np
            from mlx_audio.audio_io import write
            from mlx_audio.tts import load
            from clip_check import chopped, ending, CUT
            q = load("mlx-community/Qwen3-TTS-12Hz-1.7B-Base-bf16"); words = open(REFS + "own-d.txt").read().strip()
            for i, (k, x) in enumerate(todo, 1):
                say, best = spoken(x), None
                for seed in range(11, 18):
                    mx.random.seed(seed); r = list(q.generate(text=say, ref_audio=REFS + "own-d.wav", ref_text=words, temperature=.6))
                    if not r: continue
                    a = np.concatenate([np.array(p.audio).reshape(-1) for p in r]).astype(np.float32); sr = r[0].sample_rate
                    long = len(a) / sr > 2.5 + .14 * len(say); cut = chopped(a, sr, say) is not None or ending(a, sr, say) > CUT
                    s = far(a, sr) + 20 * cut + 20 * long
                    if best is None or s < best[0]: best = (s, a, sr)
                if best: write(f"{d}/_{k}.wav", best[1], best[2]); os.replace(f"{d}/_{k}.wav", f"{d}/{k}.wav")
                if i % 20 == 0 or i == len(todo): print(m, i, "of", len(todo), round(time.time() - t0), "s", flush=True); time.sleep(4)
            del q
        left += sum(not os.path.exists(f"{d}/{i}.wav") for i in want[m])
    print("ALL DONE" if not left else f"{left} still to make", flush=True)
main()
