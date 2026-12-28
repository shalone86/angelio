"""Articulate's tips with a single sound in them (lines-tips.json from say-tips.py): the copied voice says "blank" where a sound goes, and Mom's or Dad's own recording of the sound replaces it.
make: ~/catechism-voices/.venv/bin/python record-tips.py make mom|dad <folder> [seeds, 2]     join: ~/voice/mlx/.venv/bin/python record-tips.py join mom|dad <folder> [n of]
<folder>/<who>/takes/<id>-<seed>.wav → <folder>/<who>/ready/<id>.wav + lines.json, for tools/main-voice.mjs ("ready": already sounds right, only made small). Safe to run again: finished tips are skipped. <folder>/clips holds the real sounds (f-puh, m-puh …)."""
import glob, importlib, json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); job, who, d = sys.argv[1:4]; T = json.load(open(HERE + "/lines-tips.json")); s = "f" if who == "mom" else "m"; C, W = f"{d}/clips", f"{d}/{who}"; os.makedirs(W + "/takes", exist_ok=True); os.makedirs(W + "/ready", exist_ok=True)
os.environ["PATH"] = "/opt/homebrew/bin:" + os.environ["PATH"]; clips = lambda t: re.findall(r"\{(\w+)\}", t["say"])
T = {i: t for i, t in T.items() if all(os.path.exists(f"{C}/{s}-{c}") for c in clips(t))}; todo = {i: t for i, t in T.items() if not os.path.exists(f"{W}/ready/{i}.wav")}
def blank(x):
    x = re.sub(r"\s*\{\w+\}\s*", " , blank, ", x); x = re.sub(r"\s+,", ",", x); x = re.sub(r",(\s*,)+", ",", x); x = re.sub(r",\s*([.!?])", r"\1", x); x = re.sub(r"([.!?])\s*,", r"\1", x).strip(" ,"); return x[0].upper() + x[1:]
if job == "make":
    M = importlib.import_module("record-main"); import mlx.core as mx, numpy as np
    from mlx_audio.audio_io import write
    from mlx_audio.tts import load
    ref, real, _, _ = M.MOODS[who]["calm"]; words = open(f"{M.REFS}{ref}.txt").read().strip(); him = np.load(M.REFS + M.PRINTS[who]); q = load("mlx-community/Qwen3-TTS-12Hz-1.7B-Base-bf16")
    for n, (i, t) in enumerate(todo.items(), 1):
        have = len(glob.glob(f"{W}/takes/{i}-*.json")); say = blank(t["say"]) if clips(t) else t["say"]
        for seed in range(have, have + int(sys.argv[4] if len(sys.argv) > 4 else 2)):
            mx.random.seed(100 + seed); r = list(q.generate(text=say, ref_audio=f"{M.REFS}{ref}.wav", ref_text=words)); near = -1
            if r:
                a = np.concatenate([np.array(p.audio).reshape(-1) for p in r]).astype(np.float32); v = np.array(q.extract_speaker_embedding(mx.array(a * (.1 / (np.sqrt((a ** 2).mean()) + 1e-9)))).astype(mx.float32)).reshape(-1); v = v / np.linalg.norm(v) - him["mean"]
                near = float(v @ him["calm"] / np.linalg.norm(v)); write(f"{W}/takes/{i}-{seed}.wav", a, r[0].sample_rate)
            json.dump(near, open(f"{W}/takes/{i}-{seed}.json", "w"))
        if n % 20 == 0 or n == len(todo): print(who, n, "of", len(todo), flush=True)
    sys.exit()
os.environ["HF_HUB_OFFLINE"] = "1"; import mlx_whisper, numpy as np, subprocess
SR, H = 24000, 240; TONE = re.search(r'm: "(highpass.*?),"', open(HERE + "/../main-voice.mjs").read())[1]; n, of = map(int, sys.argv[4:6]) if len(sys.argv) > 5 else (0, 1)
def rd(f, af="anull"): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-af", af, "-ar", str(SR), "-ac", "1", "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).copy()
def env(a): return np.array([np.sqrt((a[i:i + H] ** 2).mean()) for i in range(0, len(a) - H, H)])
def loud(a): e = env(a); e = e[e > .25 * e.max()]; return np.sqrt((e ** 2).mean())
def trim(a, k): e = env(a); on = np.where(e > k * e.max())[0]; return a[max(0, on[0] * H - 240):(on[-1] + 2) * H]
def fade(a, m=120): a = a.copy(); m = min(m, len(a) // 2); a[:m] *= np.linspace(0, 1, m); a[len(a) - m:] *= np.linspace(1, 0, m); return a
def hear(f, **k): return mlx_whisper.transcribe(f, path_or_hf_repo="mlx-community/whisper-large-v3-turbo", language="en", condition_on_previous_text=False, **k)
toks = lambda x: re.findall(r"[a-z0-9']+", x.lower().replace("’", "'").replace("over-correct", "overcorrect"))
# How the listening program may spell a word that sounds the same. Every other word must be heard, each time it is said: "best for vest" heard as "best for best" is a wrong take.
SAME = {"two": "2 to too", "five": "5", "for": "4 four", "four": "for", "to": "2 two", "dock": "doc", "soo": "sue su", "bu": "buh", "bery": "berry bury", "wery": "wary weary", "berry": "barry", "eschool": "school", "ischool": "is", "kah": "ca cah ka", "kaa": "ca cah ka", "are": "r", "tejure": "tedger tej", "ca": "ka calf",
        "damma": "dhamma", "thai": "ty", "cue": "q", "flew": "flu", "vein": "vain", "wice": "weiss", "sheese": "she's", "coppee": "copy", "but": "butt", "yawn": "yon", "jew": "ju", "sitreet": "citreet", "jellow": "jello jell", "brasiw": "brasiu brassu brasou", "espeak": "speak", "there's": "there", "tea": "t", "doo": "do dua", "singen": "zinn", "vowel's": "vowel", "our": "hour", "hour": "our", "cheap": "cheep", "than": "then", "doo": "do dua", "uh": "", "zis": "ziz zizz z's zs", "eh": "a", "dis": "diss", "bus": "buss", "sun": "son", "whole": "hole", "whose": "who's", "un": "on", "reet": "treat read", "sit": "sitreet", "street": "estreet", "wan": "wann juan", "bah": "ba", "nah": "na", "kalb": "calb", "sipoon": "poon"}
def missing(say, h):
    have = toks(h); out = []
    for x in toks(re.sub(r"\{\w+\}", " ", say)):
        k = next((y for y in [x] + SAME.get(x, "").split() if y in have), None)
        if k: have.remove(k)
        else: out.append(x)
    return out
def join(f, t):
    """The tip with the real sounds in it, or what is wrong with this take."""
    ids = clips(t); V = [w for g in hear(f, word_timestamps=True)["segments"] for w in g["words"]]; B = [w for w in V if re.fullmatch(r"\W*blanks?\W*", w["word"].lower())]; a = rd(f, TONE if s == "m" else "anull")
    if len(B) != len(ids): return None, f"{len(B)} blanks for {len(ids)}"
    if not ids: return a, ""
    e = env(a); q = .06 * e.max(); pos, out, base = 0, [], loud(a)
    for w, c in zip(B, ids):
        p = max(0, int((w["start"] + .04) * SR / H)); z = e[p:int((w["end"] + .12) * SR / H)]
        if not len(z): return None, "no word"
        lo = hi = p + int(np.argmax(z))
        while lo > 4 and not (e[lo - 4:lo] < q).all(): lo -= 1
        while hi < len(e) - 9 and not (e[hi:hi + 9] < q).all(): hi += 1
        if lo <= 4: lo = 0
        if not .2 < (hi - lo) * H / SR < .8: return None, f"{c} runs into its neighbors"
        z = hi  # on to just before the next word, past the faint "k" of "blank"
        while z < len(e) and not (len(e[z:z + 5]) == 5 and (e[z:z + 5] > q).all()): z += 1
        hi = max(hi, z - 5); r = trim(rd(f"{C}/{s}-{c}"), .05)[:int(.8 * SR)]; r = fade(r * (base * .9 / loud(r)), 360); r = r * min(1, .85 / abs(r).max())
        out += [fade(a[pos:lo * H]) if lo * H - pos > 300 else np.zeros(0), np.zeros(int(.03 * SR)), r, np.zeros(int(.09 * SR))]; pos = hi * H
    return np.concatenate(out + [fade(a[pos:]) if len(a) - pos > 2400 else np.zeros(0)]), ""
good = 0; mine = list(todo.items())[n::of]
for i, t in mine:
    why = []
    for j in sorted(glob.glob(f"{W}/takes/{i}-*.json"), key=lambda j: -json.load(open(j))):
        f = j[:-4] + "wav"
        if not os.path.exists(f) or json.load(open(j)) < .6 or os.path.exists(f + ".no"): continue
        a, bad = join(f, t); o = f"{W}/ready/_{i}.wav"
        if a is not None:
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "pcm_s16le", o], input=np.clip(a, -1, 1).astype(np.float32).tobytes(), check=True)
            h = hear(o)["text"]; miss = missing(t["say"], h)
            if not miss and "blank" not in h.lower(): # and again as small as the app plays it
                subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", o, "-c:a", "aac", "-b:a", "40k", o[:-3] + "m4a"], check=True); h = hear(o[:-3] + "m4a", temperature=0)["text"]; miss = missing(t["say"], h); os.remove(o[:-3] + "m4a")
            if "blank" in h.lower() or miss: bad = f"heard {h.strip()} missing {miss}"
            else: os.replace(o, f"{W}/ready/{i}.wav"); json.dump([h.strip(), miss], open(f"{W}/ready/{i}.heard", "w")); good += 1; break
        open(f + ".no", "w").write(bad); why.append(bad)
    else: print("REDO", t["n"], t["say"], why, flush=True)
json.dump({i: t["text"] for i, t in T.items()}, open(W + "/ready/lines.json", "w")); print(who, good, "of", len(mine), "joined", flush=True)
