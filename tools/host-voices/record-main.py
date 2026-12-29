"""Records the main Angelio voice (lines-main.json from say-main.mjs): the owner's own voice, copied from two readings that stay on his Mac
(~/catechism-voices/refs-own: own-f calm, own-h excited: his picks on Dec 26, read again without the fan), never in the repo. Calm for home pages and directions, excited for praise and the games.
Qwen's takes of one line differ a lot in pitch, so each line is made a few times (excited 6, calm 5) and the take that sounds most like him is kept: Qwen's own voice print of it, less what all voices share, beside his real readings'
(~/catechism-voices/refs-own/own-likeness.npz: mean, calm, excited), with a little taken off for a pitch far from his.
WHO=mom records his wife's voice (wife-e calm, wife-x excited) the same way. WATCH=1 records Watch & Sing's lines (lines-watch.json) instead, with record-watch.py's way of saying names and years. LIST=lines-articulate.json records Articulate's sentences, LIST=lines-which-way.json Which Way, Lord?. PART=0/2 and PART=1/2 share the work between two runs.
Run: ~/catechism-voices/.venv/bin/python tools/host-voices/record-main.py <out folder> [calm|excited] [how many]. Safe to run again: only missing lines."""
import json, os, re, sys, time
HERE, HOME = os.path.dirname(os.path.abspath(__file__)), os.path.expanduser("~/catechism-voices"); SHOP = os.path.join(HERE, "../../workshop/three"); REFS = HOME + "/refs-own/"; sys.path[:0] = [HERE, SHOP]
os.environ["HF_HOME"] = HOME + "/hf"; os.environ["PATH"] = "/opt/homebrew/bin:" + os.environ["PATH"]
from spoken import spoken, key, lid
GAMES = ("kit", "belltower", "candles", "garden", "kitchen", "match", "porter", "procession", "usher")
DIRECT = re.compile(r"^(Tap|Find|Get|Pick|Write|Play|Finish|Choose|Look|Drag|Hold|Press|Wait|Move|Put|Turn|Use|Start|Say|Fill|Open|Reset|Scratchpad|Keep)\b")
# names and words Qwen says wrong, spelled the way they sound (Assisi and Byzantine stay as they are: he picked the plain spelling of both on Dec 27)
SAY = {"Euphrosynos": "Yoofrosseenos", "Pascha": "Paska", "Paschal": "Paskal", "Laetare": "Laytahray", "Gaudete": "Gowdaytay", "Lourdes": "Loord", "Marian": "Mairian", "Nonna": "Nohna", "Phew": "Fyoo", "Shoo": "Shoooh", "shoo": "shoooh", "AABB": "A, A, B, B", "vs": "versus", "Pax tecum": "Pahks taykoom", "Trikirion": "Trikeereeon", "MB": "megabytes", "Re-light": "Reelight",
       "ray me fah sol la": "ray, mee, fah, sole, lah", "Ut": "Oot", "Boh Hospoď i javisja nam": "Boh Hospod ee yahveesya nahm", "Boh Hospoď": "Boh Hospod", "Boh predvičny narodilsja": "Boh predveechnee narodeelsya", "Boh predvičnyj": "Boh predveechnee",
       "Mnohaja Lita": "Mnohaya Leeta", "mnohaja lita": "mnohaya leeta", "Trisagion": "Trisahgeeon", "Sabaoth": "Sabbayoth", "in-a my": "in my"}
def main_say(x): return re.sub(r"[,;]$", ".", re.sub(r"([?!])[?!]+", r"\1", re.sub(r"\b(?:" + "|".join(SAY) + r")\b", lambda m: SAY[m[0]], spoken(x))))
def mood(app, x): return "excited" if app in GAMES and x.rstrip('"”').endswith("!") and not DIRECT.match(x) else "calm"
# the reading each mood copies, the middle and the high (Hz) to aim for, the takes to make, and how freely Qwen speaks (None: its own setting).
# The middle and the high are each reading's own.
MOODS = {"dad": {"excited": ("own-h", (220, 273), range(11, 18), (.6,)), "calm": ("own-f", (108, 192), (13, 12, 14, 11, 15), (None,))},
         "mom": {"excited": ("wife-x", (229, 333), range(11, 19), (.6, None)), "calm": ("wife-e", (163, 200), (13, 12, 14, 11, 15), (None,))}}  # both read again and picked on Dec 26
PRINTS = {"dad": "own-likeness.npz", "mom": "wife-likeness.npz"}
ENOUGH = {"calm": .82, "excited": .78}  # likeness that needs no more takes
MORE = range(20, 32)  # every take was cut off or ran on: more tries, until one is whole
def far(a, sr, REAL):
    import numpy as np
    n, o = sr // 25, []; top = max((float(np.sqrt((a[i:i + n] ** 2).mean())) for i in range(0, max(1, len(a) - n), n)), default=0)
    for i in range(0, len(a) - 2 * n, n // 2):
        w = a[i:i + 2 * n] - a[i:i + 2 * n].mean()
        if np.sqrt((w ** 2).mean()) < .15 * top: continue
        c = np.correlate(w, w, "full")[len(w) - 1:]; lo, hi = sr // 500, sr // 75; k = lo + int(np.argmax(c[lo:hi]))
        if c[k] > .5 * c[0]: o.append(sr / k)
    if len(o) < 4: return 99
    q = np.percentile(o, [50, 90]); return float(abs(12 * np.log2(q[0] / REAL[0])) + abs(12 * np.log2(q[1] / REAL[1])))
def main():
    out, only, most = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None, int(sys.argv[3]) if len(sys.argv) > 3 else 10 ** 6
    who = os.environ.get("WHO", "dad"); want = {"calm": {}, "excited": {}}
    if os.environ.get("WATCH"):
        import importlib; spell = importlib.import_module("record-watch").watch; want = json.load(open(f"{HERE}/lines-watch.json"))
    else: spell = main_say
    if os.environ.get("LIST"): want["calm"] = json.load(open(f"{HERE}/{os.environ['LIST']}"))["sentences"]
    for app, L in (json.load(open(f"{HERE}/lines-main.json")) if spell is main_say and not os.environ.get("LIST") else {}).items():
        for x in L: want[mood(app, x)][lid(key(x))] = x
    t0 = time.time(); left = 0
    for m in ("calm", "excited"):
        if only and m != only: continue
        d = f"{out}/{m}"; os.makedirs(d, exist_ok=True); json.dump(want[m], open(d + "/lines.json", "w"), indent=0)
        todo = [(i, x) for i, x in want[m].items() if not os.path.exists(f"{d}/{i}.wav")][:most]; part = [int(n) for n in os.environ.get("PART", "0/1").split("/")]; todo = todo[part[0]::part[1]]; print(m, len(want[m]), "lines,", len(todo), "to make", flush=True)
        if todo:
            import mlx.core as mx, numpy as np
            from mlx_audio.audio_io import write
            from mlx_audio.tts import load
            from clip_check import chopped, ending, CUT
            q = load("mlx-community/Qwen3-TTS-12Hz-1.7B-Base-bf16"); ref, real, seeds, free = MOODS[who][m]; words = open(f"{REFS}{ref}.txt").read().strip()
            him = np.load(REFS + PRINTS[who])
            def like(a):  # 1 is him; another man is about 0.5
                n = np.sqrt((a ** 2).mean()) + 1e-9; e = np.array(q.extract_speaker_embedding(mx.array(a * (.1 / n))).astype(mx.float32)).reshape(-1); e = e / np.linalg.norm(e) - him["mean"]
                return float(e @ him[m] / np.linalg.norm(e))
            scores = []
            for i, (k, x) in enumerate(todo, 1):
                say, best = re.sub(r"([?!])[?!]+", r"\1", spell(x)), None
                for seed in (*seeds, *MORE):
                    if seed in MORE and best and best[0] < 5: break
                    warm = free[seed % len(free)]
                    mx.random.seed(seed); r = list(q.generate(text=say, ref_audio=f"{REFS}{ref}.wav", ref_text=words, **({"temperature": warm} if warm else {})))
                    if not r: continue
                    a = np.concatenate([np.array(p.audio).reshape(-1) for p in r]).astype(np.float32); sr = r[0].sample_rate
                    long = len(a) / sr > 2.5 + .14 * len(say); cut = chopped(a, sr, say) is not None or ending(a, sr, say) > CUT
                    near = like(a); s = -near + .02 * min(far(a, sr, real), 10) + 20 * cut + 20 * long
                    if best is None or s < best[0]: best = (s, a, sr, near)
                    if best[3] >= ENOUGH[m] and best[0] < .1 - best[3]: break  # clean, clearly that person, near their own pitch
                if best: write(f"{d}/_{k}.wav", best[1], best[2]); os.replace(f"{d}/_{k}.wav", f"{d}/{k}.wav"); scores.append(best[3]); open(f"{d}/scores.txt", "a").write(f"{k} {best[3]:.2f} {best[0]:.2f}\n")
                if i % 20 == 0 or i == len(todo): print(m, i, "of", len(todo), round(time.time() - t0), "s, like him", round(float(np.median(scores or [0])), 2), "lowest", round(min(scores or [0]), 2), flush=True); time.sleep(2)
            del q
        left += sum(not os.path.exists(f"{d}/{i}.wav") for i in want[m])
    print("ALL DONE" if not left else f"{left} still to make", flush=True)
if __name__ == "__main__": main()
