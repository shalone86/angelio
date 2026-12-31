"""A host's own voice, a few sentences in one breath (his note, Dec 26, 2026: "it needs better prosody"): alone, each sentence came out flat.
  <qwen>/.venv/bin/python three/qwen_flow.py <qwen dir> <voice.wav> <out dir>   (stdin: JSON list of passages, each a list of sentences)
Each passage is made a few times; the take whose pitch is nearest the real reading's (its middle and how far it moves) is kept, then cut at the
pauses between the sentences: <passage>-<sentence>.wav, each with the pause after it."""
import json, os, re, sys
os.environ.setdefault("HF_HOME", os.path.join(sys.argv[1], "hf"))
import numpy as np, mlx.core as mx
from mlx_audio.audio_io import read as audio_read, write as audio_write
from mlx_audio.tts.utils import load
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from clip_check import CUT, chopped, ending
home, ref, out = sys.argv[1:4]; TAKES, GOOD = int(os.environ.get("TAKES", 9)), 2.2      # a take this near his pick ends the search


KEEP, PICK, USE = os.environ.get("KEEP_TAKES"), int(os.environ.get("PICK_TAKE", 0)), os.environ.get("USE_TAKES")           # KEEP_TAKES=<folder> saves every take; PICK_TAKE=n then uses that one
MINE = os.path.basename(sys.argv[2]).rsplit(".", 1)[0] if len(sys.argv) > 2 else ""                       # two voices in one line: a folder inside for each (own-f, own-h), so their takes don't overwrite each other
if KEEP and os.path.isdir(os.path.join(KEEP, MINE)): KEEP = os.path.join(KEEP, MINE)


def loud(a, sr, ms=20):
    n = sr * ms // 1000; return np.array([np.sqrt((a[i:i + n] ** 2).mean()) for i in range(0, len(a) - n + 1, n)])


def pitch(a, sr):
    n, o = sr // 25, []; top = loud(a, sr, 40).max()
    for i in range(0, len(a) - 2 * n, n // 2):
        w = a[i:i + 2 * n] - a[i:i + 2 * n].mean()
        if np.sqrt((w ** 2).mean()) < 0.15 * top: continue
        c = np.correlate(w, w, "full")[len(w) - 1:]; lo, hi = sr // 400, sr // 70; k = lo + int(np.argmax(c[lo:hi]))
        if c[k] > 0.5 * c[0]: o.append(sr / k)
    if len(o) < 8: return None
    lo, mid, hi = np.percentile(o, [10, 50, 90]); return mid, 12 * np.log2(hi / lo)


def cuts(a, sr, sents):
    """Where each sentence but the last ends: the pause nearest where its share of the letters runs out; long pauses win."""
    if len(sents) == 1: return []
    e, ms = loud(a, sr), 0.02; q = e < 0.05 * np.percentile(e, 98); gaps, i = [], 0
    while i < len(q):
        j = i
        while j < len(q) and q[j]: j += 1
        if j - i >= 5 and i > 0 and j < len(q): gaps.append((i * ms, j * ms))
        i = max(j, i + 1)
    if len(gaps) < len(sents) - 1: return None
    w = np.cumsum([len(re.sub(r"[^a-z]", "", s.lower())) + 3 for s in sents]); want = [len(a) / sr * x / w[-1] for x in w[:-1]]
    cost = lambda g, t: abs((g[0] + g[1]) / 2 - t) - 2.5 * min(g[1] - g[0], 0.6); n, m = len(want), len(gaps); D = np.full((n + 1, m + 1), np.inf); D[0] = 0; B = {}
    for x in range(1, n + 1):
        for y in range(x, m + 1):
            take = D[x - 1, y - 1] + cost(gaps[y - 1], want[x - 1]); D[x, y] = min(D[x, y - 1], take); B[x, y] = take <= D[x, y - 1]
    r, x, y = [], n, m
    while x:
        if B[x, y]: r.append(gaps[y - 1][1] - 0.03); x -= 1
        y -= 1
    return r[::-1]


def flaws(a, sr, at, sents):
    """What a listener would stop at (his notes, Dec 27, 2026): a sentence cut short ("You are here because God loves you" lasted 0.6 s), a pause where
    there is no comma ("or ... God only made the stars")."""
    bad = []; top = np.percentile(loud(a, sr), 98)
    for s, b, e in zip(sents, at, at[1:]):
        q = loud(a[b:e], sr) < 0.05 * top; on = np.nonzero(~q)[0]
        if not len(on): bad.append(f"silent: {s}"); continue
        q = q[on[0]:on[-1] + 1]; long = len(q) * 0.02
        if long < 0.042 * len(re.sub(r"[^A-Za-z]", "", s)): bad.append(f"cut short: {s}")
        gaps, i = 0, 0
        while i < len(q):
            j = i
            while j < len(q) and q[j]: j += 1
            gaps += j - i >= 14; i = max(j, i + 1)
        if gaps > len(re.findall(r"[,;:\u2014\u2013\u2026.!?](?=\W*\s)", s)): bad.append(f"odd pause: {s}")
    # the last word stops dead ("Or holy, holy, ho-", his note, Dec 27): in every line he called good the sound goes on 0.13 s or more past its last strong moment
    live = np.nonzero(np.abs(a) > 0.002)[0]; e = live[-1] + 1 if len(live) else 0; k = sr // 100
    fall = np.array([np.sqrt((a[i:i + k] ** 2).mean()) for i in range(0, e - k, k)]); strong = np.nonzero(fall > 0.2 * np.percentile(fall, 95))[0] if len(fall) else []
    if len(strong) and (len(fall) - strong[-1]) * 0.01 < 0.1: bad.append(f"stops dead: {sents[-1]}")
    return bad


def stop(x, sr, least=0.5):
    """A real stop after a sentence ("no pause after not far away", his note, Dec 27): at least half a second to the next one, 0.05 of it added later."""
    live = np.nonzero(np.abs(x) > 0.02 * max(np.abs(x).max(), 1e-6))[0]; tail = (len(x) - 1 - live[-1]) / sr if len(live) else least; more = int(max(0, least - 0.05 - tail) * sr)
    if not more: return x
    k = min(int(sr * 0.03), len(x)); x = x.copy(); x[-k:] *= np.linspace(1, 0, k); return np.concatenate([x, np.zeros(more, x.dtype)])


text0 = open(os.path.splitext(ref)[0] + ".txt", encoding="utf-8").read().strip(); m = load("mlx-community/Qwen3-TTS-12Hz-1.7B-Base-bf16")
raw, rsr = audio_read(ref); raw = np.asarray(raw, np.float32); raw = raw.mean(axis=1) if raw.ndim > 1 else raw; REAL, SEED = pitch(raw, rsr), 11
pick = os.path.splitext(ref)[0] + ".json"                     # the take he liked best: its pitch, how far it moves, its seed
if os.path.exists(pick):
    pick = json.load(open(pick)); REAL, SEED = (pick.get("pitch", REAL[0]), pick.get("moves", REAL[1])), pick["seed"]
else: pick = {}
# how much a take sounds like him: Qwen's own voice print of it, less what all voices share, beside his real readings' (1 is him, another man about 0.5; the main voice does the same)
prints = os.path.join(os.path.dirname(ref), MINE.split("-")[0] + "-likeness.npz"); him = np.load(prints) if pick.get("mood") and os.path.exists(prints) else None; AT_LEAST = 5 if him is not None else 1


def like(a):
    e = np.array(m.extract_speaker_embedding(mx.array(a * (0.1 / (np.sqrt((a ** 2).mean()) + 1e-9)))).astype(mx.float32)).reshape(-1)
    e = e / np.linalg.norm(e) - him["mean"]; return float(e @ him[pick["mood"]] / np.linalg.norm(e))


for n, sents in enumerate(json.load(sys.stdin)):              # (his Take 1 goes first)
    if USE:                                                    # USE_TAKES=<folder>:1,1,6/2 (a slash between passages): the clearest take of each sentence, all as loud as their middle
        from_, ks = USE.rsplit(":", 1); from_ = os.path.join(from_, MINE) if os.path.isdir(os.path.join(from_, MINE)) else from_; W = [audio_read(os.path.join(from_, f"{n}-{k}-{i}.wav")) for i, k in enumerate(ks.split("/")[n].split(","))]; assert len(W) == len(sents)
        W = [(np.asarray(w, np.float32).reshape(-1), r) for w, r in W]; db = [20 * np.log10(np.sqrt((w[np.abs(w) > 0.01] ** 2).mean())) for w, _ in W]; mid = float(np.median(db))
        for i, (w, r) in enumerate(W): audio_write(os.path.join(out, f"{n}-{i}.wav"), stop(w * 10 ** (np.clip(mid - db[i], -4, 4) / 20), r), r)
        print(f"  passage {n + 1}: sentences from takes {ks}", flush=True); continue
    best = None
    for s in range(TAKES + 4):
        if best and (PICK or s >= TAKES or (s >= AT_LEAST and best[0] <= GOOD and not KEEP)): break
        # the model likes to stop on the last word: every other take says one sentence more, which is cut off again
        say = [*sents, "That is good to know."] if s % 2 else sents
        mx.random.seed(SEED + s // 2); res = list(m.generate(text=" ".join(say), ref_audio=ref, ref_text=text0))
        if not res: continue
        a = np.concatenate([np.array(r.audio).reshape(-1) for r in res]).astype(np.float32); sr = res[0].sample_rate; p = pitch(a, sr); c = cuts(a, sr, say)
        if c is None: continue
        if len(say) > len(sents):                              # cut off again, whole: a short rest means the cut fell inside it ("in the beginning ... that is")
            end = int(c.pop() * sr); rest = a[end:]; heard = np.nonzero(np.abs(rest) > 0.02)[0]; a = a[:end]
            if not len(heard) or not 0.85 < (heard[-1] - heard[0]) / sr < 1.9: continue      # (longer: some of his own words went with it, "... because | God loves you.")
        # (under 0.056 s a letter it had skipped words: "God made the and the earth")
        last = a[int(c[-1] * sr) if c else 0:]; cut = max(ending(last, sr, sents[-1]), -99 if chopped(last, sr, sents[-1]) is None else -10); pace = len(a) / sr / max(1, len(" ".join(sents)))
        far = (abs(12 * np.log2(p[0] / REAL[0])) + 0.4 * abs(p[1] - REAL[1]) if p else 9) + (4 + max(0, cut - CUT) * 0.2 if cut > CUT else 0) + (6 if not 0.056 < pace < 0.11 else 0)
        near = like(a) if him is not None else None
        if near is not None: far = far * 0.5 + 30 * max(0, 0.95 - near)
        wrong = flaws(a, sr, [0, *[int(x * sr) for x in c], len(a)], sents); far += 12 * len(wrong)
        if KEEP:                                               # every take, to be compared for mumbled words
            for i, (b, e) in enumerate(zip([0, *c], [*c, len(a) / sr])): audio_write(os.path.join(KEEP, f"{n}-{s + 1}-{i}.wav"), a[int(b * sr):int(e * sr)], sr)
            print(f"  take {n}-{s + 1}: off by {far:.1f} {wrong}", flush=True)
        if PICK and s + 1 != PICK: continue
        if best is None or far < best[0]: best = (far, a, c, sr, p, near, s + 1, wrong)
    if best is None: print(f"  passage {n + 1}: NO GOOD TAKE: {sents}", flush=True); continue
    far, a, c, sr, p, near, took, wrong = best; end, k = np.nonzero(np.abs(a) > 0.002)[0][-1] + 1, int(sr * 0.05); a = a.copy(); a[end - k:end] *= np.cos(np.linspace(0, np.pi / 2, k)) ** 2
    at = [0, *[int(x * sr) for x in c], len(a)]
    for i in range(len(sents)): audio_write(os.path.join(out, f"{n}-{i}.wav"), stop(a[at[i]:at[i + 1]], sr), sr)
    for x in wrong: print(f"  FLAW {x}", flush=True)
    print(f"  passage {n + 1}: pitch {p[0]:.0f} moves {p[1]:.0f}, off by {far:.1f}, take {took} of {s}" + (f", like him {near:.2f}" if near is not None else ""), flush=True)
