"""Keeps the clearest of each short thing's takes (record-takes.py). Whisper hears every take and is asked how well it fits the word meant, and how
well it fits every word that sounds one sound away (ship: sheep, chip, shop), so a take that could be heard as its look-alike never wins.
Run: ~/voice/mlx/.venv/bin/python -B tools/host-voices/pick-takes.py <counts|words> <takes folder> <n> <of>   (several at once), then
     ... pick-takes.py choose <takes folder> <folder for main-voice.mjs>. Heard scores are kept in <takes folder>/heard<n>.tsv; safe to run again."""
import collections, glob, json, os, re, shutil, sys
HERE, HOME = os.path.dirname(os.path.abspath(__file__)), os.path.expanduser("~")
os.environ["PATH"] = "/opt/homebrew/bin:" + os.environ["PATH"]; os.environ["HF_HUB_OFFLINE"] = "1"
D = glob.glob(HOME + "/catechism-voices/.venv/lib/python*/site-packages/misaki/data")[0]; PRON = {}
for f in ("us_silver", "us_gold"):
    for w, p in json.load(open(f"{D}/{f}.json")).items():
        p = p.get("DEFAULT") if isinstance(p, dict) else p
        if p: PRON.setdefault(w.lower(), set()).add(re.sub("[ˈˌː]", "", p).replace("ɾ", "t"))
plain = lambda t: re.sub(r"[^a-z' ]", "", t.lower().replace("-", " ")).strip()
def pron(w): return set().union(*(PRON.get(x, set()) for x in ({"read": ["reed"], "lead": ["lead"]}.get(w, [w]))))
def same(a, b): return plain(a).replace(" ", "") == plain(b).replace(" ", "") or bool(pron(plain(a)) & pron(plain(b)))
def near(p):  # every pronunciation one sound away, as patterns
    return {p[:i] + "." + p[i + 1:] for i in range(len(p))} | {p[:i] + p[i + 1:] for i in range(len(p))}
def rivals(words, many):
    """word → common words one sound away."""
    by = collections.defaultdict(set)
    for w in many:
        for p in PRON.get(w, ()):
            for k in near(p) | {p}: by[k].add(w)
    out = {}
    for w in words:
        r = set()
        for p in pron(plain(w)): 
            for k in near(p) | {p}: r |= by[k]
        out[w] = sorted(x for x in r if not same(x, w))[:40]
    return out
def hear(kind, d, n, of):
    import mlx.core as mx, mlx.nn as nn, numpy as np
    from mlx_whisper import audio
    from mlx_whisper.load_models import load_model
    from mlx_whisper.tokenizer import get_tokenizer
    model = load_model("mlx-community/whisper-large-v3-turbo", dtype=mx.float16); tok = get_tokenizer(True, num_languages=model.num_languages, language="en", task="transcribe")
    L, S = json.load(open(d + "/lines.json")), json.load(open(d + "/say.json")); A = json.load(open(HERE + "/lines-articulate.json"))
    word = lambda i: plain(S[i]) if kind == "counts" else L[i]
    many = {plain(w) for w in A["words"].values()} | {w for s in A["sentences"].values() for w in re.findall(r"[a-z]+", s.lower())}
    if kind == "counts": NUM = sorted({plain(x) for x in S.values() if re.match("^[a-z-]+[.,]$", x)}); R = {plain(x): [y for y in NUM if y != plain(x)] if plain(x) in NUM else [] for x in S.values()}
    else: R = rivals(set(L.values()), many)
    out = f"{d}/heard{n}.tsv"; done = {l.split("\t")[0] for f in glob.glob(d + "/heard*.tsv") for l in open(f)}; lead = [*tok.sot_sequence, tok.no_timestamps]
    for f in sorted(glob.glob(d + "/line-*/*.wav"))[n::of]:
        i, take = f.split("/")[-2], f.split("/")[-1][:-4]; k = f"{i}/{take}"
        if k in done or i not in L: continue
        a = audio.load_audio(f); mel = audio.log_mel_spectrogram(audio.pad_or_trim(mx.concatenate([mx.zeros(3200), a])), n_mels=model.dims.n_mels)[None].astype(mx.float16); enc = model.encoder(mel)
        w = word(i); C = [w] + R.get(w, [])
        toks = [tok.encode(" " + c[0].upper() + c[1:]) + tok.encode(".") + [tok.eot] for c in C]; m = max(map(len, toks))
        x = mx.array([lead + t + [tok.eot] * (m - len(t)) for t in toks]); p = nn.log_softmax(model.decoder(x, mx.broadcast_to(enc, (len(C), *enc.shape[1:])))[0].astype(mx.float32), axis=-1); p = np.array(mx.take_along_axis(p[:, len(lead) - 1:-1], x[:, len(lead):, None], axis=-1))[..., 0]
        fit = [float(p[j, :len(t) - 2].sum()) for j, t in enumerate(toks)]  # the words only, not the full stop
        ids = []; q = mx.array([lead])  # and what it hears when nobody asks
        for _ in range(12):
            z = int(mx.argmax(model.decoder(q, enc)[0][0, -1]).item())
            if z == tok.eot: break
            ids.append(z); q = mx.concatenate([q, mx.array([[z]])], axis=1)
        o = sorted(zip(fit[1:], C[1:]), reverse=True)[:1] or [(-99, "")]
        open(out, "a").write(f"{k}\t{fit[0]:.2f}\t{o[0][0]:.2f}\t{o[0][1]}\t{tok.decode(ids).strip()}\t{len(a) / 16000:.2f}\n")
def choose(d, to):
    L, S = json.load(open(d + "/lines.json")), json.load(open(d + "/say.json")); H = {}; like = dict(l.split() for l in open(d + "/likes.tsv")); best = {}; counts = any(k.startswith("#") for k in L.values())
    for f in glob.glob(d + "/heard*.tsv"):
        for l in open(f):
            k, fit, riv, who, free, sec = l.rstrip("\n").split("\t"); H.setdefault(k.split("/")[0], []).append((k, float(fit), float(riv), who, free, float(sec)))
    os.makedirs(to + "/calm", exist_ok=True); bad = {}; mid = sorted(float(x) for x in like.values())[len(like) // 2]
    for i, w in L.items():
        want = plain(S[i]) if counts else w; ok = []
        for k, fit, riv, who, free, sec in H.get(i, []):
            sure = fit - riv
            if sure > 1.5 and fit > -4 and (same(free, want) or (counts and plain(free).replace(" ", "") in (want.replace(" ", ""),)) or fit > -.7): ok.append((min(sure, 6) / 6 + max(fit, -4) / 4 + 1.5 * min(float(like.get(k, 0)) - mid, .05), k))
        if ok: best[i] = max(ok)[1]; shutil.copy(f"{d}/{best[i]}.wav", f"{to}/calm/{i}.wav")
        else: bad[i] = [want, [(h[0].split("/")[1], round(h[1], 1), round(h[2], 1), h[3], h[4]) for h in H.get(i, [])]]
    json.dump({i: L[i] for i in best}, open(to + "/calm/lines.json", "w"), indent=0); json.dump(bad, open(d + "/bad.json", "w"), indent=0, ensure_ascii=False); print(len(best), "chosen,", len(bad), "with no sure take")
if __name__ == "__main__":
    if sys.argv[1] == "choose": choose(*sys.argv[2:4])
    else: hear(sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]))
