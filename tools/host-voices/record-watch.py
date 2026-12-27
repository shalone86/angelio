"""Records Watch & Sing's page and quiz lines (lines-watch.json from collect-watch.mjs) on the Mac in the owner's own voice. Safe to run again: only missing lines.
His readings are NOT in this repo: they stay on his Mac, in ~/catechism-voices/refs-own (own-f: calm, for pages and quizzes; own-h: happy, for praise; the owner's picks, Dec 26, 2026: no fan in the background).
Run: ~/catechism-voices/.venv/bin/python tools/host-voices/record-watch.py <out folder> [only the first N lines of each mood]
Files: <out>/main/<line id>.wav, then node tools/host-voice.mjs <out> watch. Praise: Qwen overdoes the happy reading, so of 6 takes the one nearest his real pitch (measured from own-h) is kept."""
import json, os, re, sys, time
HERE, HOME = os.path.dirname(os.path.abspath(__file__)), os.path.expanduser("~/catechism-voices"); sys.path[:0] = [HERE, os.path.join(HERE, "../../workshop/three")]
from spoken import spoken, num
def year(n):
    a, b = divmod(n, 100); return num(n) if n < 100 or 2000 <= n < 2010 else (f"{num(a)} hundred" if not b else f"{num(a)} {'oh ' if b < 10 else ''}{num(b)}")
# The owner's picks, Dec 27, 2026. A dash in a respelling makes the voice stop between the syllables, so none here except by ear.
SAY = {"Byzantine": "Bizunteen", "Assisi": "Assisi", "Raphael": "Rah-fah-el", "Byzantion": "Bizanteeon", "Byzantium": "Bizanteeum", "Byzas": "Bizus", "Pascha": "Paska", "Paschal": "Paskal", "Paschaltide": "Paskaltide", "Kyiv": "Keev", "Peru": "Perroo", "Stepinac": "Steppinahts",
       "Laetare": "Laytahray", "Gaudete": "Gowdaytay", "Advenire": "Advehneeray", "catechumens": "catechumens", "Coindre": "Kwahndruh", "iconostasis": "iconostasis", "orans": "orahns", "Bergoglio": "Bergohlio",
       "Prevost": "Preevost", "LoFi": "Low Fye", "bow": "bough", "Bow": "Bough", "CCC": "Catechism", "XII": "the Twelfth", "XIII": "the Thirteenth", "XIV": "the Fourteenth"}
def watch(t):
    t = re.sub(r"(\d+)–(\d+)", lambda m: f"{year(int(m[1]))} to {year(int(m[2]))}", t).replace("Christ – Our Pascha", "Christ Our Pascha")
    t = re.sub(r"\b(\d+):(\d)\b", r"\1, verse \2", t); t = re.sub(r"(?<![\d:,])\b(\d{3,4})\b(?!:\d| days)", lambda m: year(int(m[1])), t)   # years, and numbers in the Catechism
    t = re.sub(r"…\s+(?=\S)", ", ", t); t = re.sub(r"[!?](?=, )", "", t); t = re.sub(r"([!?])[.?]+$", r"\1", t); t = re.sub(r"\b[A-Za-z]+\b", lambda m: SAY.get(m[0], m[0]), t)
    if re.match(r"read\b(?=,|\.?$)", t): t = "reed" + t[4:]
    t = spoken(t); return re.sub(r"([.!?])(”)\.$", r"\1\2", t)
if __name__ == "__main__":
    os.environ.setdefault("HF_HOME", os.path.join(HOME, "hf"))
    import mlx.core as mx, numpy as np
    from mlx_audio.audio_io import write as audio_write
    from mlx_audio.tts import load
    from clip_check import CUT, chopped, ending
    OUT = f"{sys.argv[1]}/main"; os.makedirs(OUT, exist_ok=True); N = int(sys.argv[2]) if len(sys.argv) > 2 else None
    L = json.load(open(f"{HERE}/lines-watch.json")); json.dump({**L["calm"], **L["excited"]}, open(f"{OUT}/lines.json", "w"), indent=0)
    m, t0, left = load("mlx-community/Qwen3-TTS-12Hz-1.7B-Base-bf16"), time.time(), []
    def pitch(a, sr):
        """The middle and the 90th percentile of his pitch (Hz), from each 40 ms that is loud and has a clear tone."""
        w, f0 = int(sr * 0.04), []; loud = max(np.sqrt(np.mean(a[i:i + w] ** 2)) for i in range(0, max(1, len(a) - w), w // 2)) * 0.15
        for i in range(0, len(a) - w, w // 2):
            x = a[i:i + w] - a[i:i + w].mean()
            if np.sqrt(np.mean(x ** 2)) < loud: continue
            r = np.fft.irfft(np.abs(np.fft.rfft(x, 2 * w)) ** 2)[:w] / (1 - np.arange(w) / w * 0.98); lo, hi = sr // 400, sr // 75; k = lo + int(np.argmax(r[lo:hi]))
            if r[k] > 0.5 * r[0]: f0.append(sr / k)
        return (float(np.median(f0)), float(np.percentile(f0, 90))) if f0 else (999.0, 999.0)
    import wave; w = wave.open(f"{HOME}/refs-own/own-h.wav"); assert w.getsampwidth() == 2, "own-h.wav is not 16-bit"
    P = pitch(np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).reshape(-1, w.getnchannels()).mean(1) / 32768, w.getframerate()); print("his happy pitch", P, flush=True)
    for mood, ref, seeds, kw in (("calm", "own-f", [13, 12, 14, 11, 15, 16, 17, 18, 19, 20], {}), ("excited", "own-h", range(11, 17), {"temperature": 0.6})):
        wav = f"{HOME}/refs-own/{ref}.wav"; words = open(wav[:-3] + "txt", encoding="utf-8").read().strip()
        todo = [(i, x) for i, x in list(L[mood].items())[:N] if not os.path.exists(f"{OUT}/{i}.wav")]
        for n, (i, x) in enumerate(todo):
            text, best = watch(x), None
            for seed in seeds:
                mx.random.seed(seed); res = list(m.generate(text=text, ref_audio=wav, ref_text=words, **kw))
                if not res: continue
                a, sr = np.concatenate([np.array(r.audio).reshape(-1) for r in res]).astype(np.float32), res[0].sample_rate
                stop = chopped(a, sr, text); e = max(ending(a, sr, text), -99.0 if stop is None else -10 + stop / 10)
                if mood == "excited": p = pitch(a, sr); score = abs(p[0] - P[0]) + abs(p[1] - P[1]) + (1000 + e if e > CUT else 0)
                else: score = e
                if best is None or score < best[0]: best = (score, a, stop)
                if mood == "calm" and e <= CUT: break
            if best is None: left.append(x); continue
            a = best[1]
            if best[2] is not None: a = a.copy(); end, k = np.nonzero(np.abs(a) > 0.002)[0][-1] + 1, int(sr * 0.06); a[end - k:end] *= np.cos(np.linspace(0, np.pi / 2, k)) ** 2
            audio_write(f"{OUT}/{i}.wav", a, sr)
            if n % 60 == 59: print(mood, n + 1, "of", len(todo), round(time.time() - t0), "s", flush=True); time.sleep(8)   # a gap, so another chat's lines get a turn
    print("ALL DONE" if not left else f"NOT DONE: {left[:20]}", round(time.time() - t0), "s", flush=True)
