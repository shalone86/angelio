"""Records Articulate's sentences that came out wrong, again: articulate-again.json (Mom's) and articulate-again-dad.json hold { text: [how to say it ("" = as record-main.py says it), the words that must be heard] }. Twelve takes each at most.
WHO=mom|dad <~/catechism-voices/.venv python> record-again.py make <rec folder>: takes to <rec folder>/again/<id>-<seed>.wav with their likeness.
<~/voice/mlx/.venv python> record-again.py pick <rec folder>: Whisper hears each; the likest take with the right words goes to calm/; the rest are listed, and their old recording leaves calm/ (the live voice keeps them)."""
import glob, importlib, json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); job, d = sys.argv[1], sys.argv[2]; A = json.load(open(os.environ.get("AGAIN") or f"{HERE}/articulate-again{'-dad' if d.rstrip('/').endswith('dad') else ''}.json")); L = json.load(open(f"{HERE}/{os.environ.get('LIST', 'lines-articulate.json')}"))["sentences"]  # AGAIN and LIST: another app's
T = {i: (x, *A[x]) for i, x in L.items() if x in A and (not os.environ.get("ONLY") or re.search(os.environ["ONLY"], x))}; o = d + "/again"; os.makedirs(o, exist_ok=True); os.environ["PATH"] = "/opt/homebrew/bin:" + os.environ["PATH"]
missing = [x for x in A if x not in L.values()]; assert not missing, missing
if job == "make":
    M = importlib.import_module("record-main"); import mlx.core as mx, numpy as np
    from mlx_audio.audio_io import write
    from mlx_audio.tts import load
    from clip_check import chopped, ending, CUT
    who = os.environ["WHO"]; ref, real, _, _ = M.MOODS[who]["calm"]; words = open(f"{M.REFS}{ref}.txt").read().strip(); him = np.load(M.REFS + M.PRINTS[who]); q = load("mlx-community/Qwen3-TTS-12Hz-1.7B-Base-bf16")
    for n, (i, (x, say, _)) in enumerate(T.items(), 1):
        say = say or M.main_say(x)
        for seed in range(40, 40 + int(os.environ.get("TAKES", 8))):
            if os.path.exists(f"{o}/{i}-{seed}.json"): continue
            mx.random.seed(seed); r = list(q.generate(text=say, ref_audio=f"{M.REFS}{ref}.wav", ref_text=words))
            if not r: continue
            a = np.concatenate([np.array(p.audio).reshape(-1) for p in r]).astype(np.float32); sr = r[0].sample_rate
            if len(a) / sr > 2.5 + .14 * len(say) or chopped(a, sr, say) is not None or ending(a, sr, say) > CUT: continue
            v = np.array(q.extract_speaker_embedding(mx.array(a * (.1 / (np.sqrt((a ** 2).mean()) + 1e-9)))).astype(mx.float32)).reshape(-1); v = v / np.linalg.norm(v) - him["mean"]; near = float(v @ him["calm"] / np.linalg.norm(v))
            write(f"{o}/{i}-{seed}.wav", a, sr); json.dump(near - .02 * min(M.far(a, sr, real), 10), open(f"{o}/{i}-{seed}.json", "w"))
        if n % 10 == 0 or n == len(T): print(n, "of", len(T), flush=True)
else:
    os.environ["HF_HUB_OFFLINE"] = "1"; import mlx_whisper, shutil; good = 0
    flat = lambda t: " ".join(re.findall(r"[a-z0-9']+", re.sub(r"\b([a-z])\.(?=[a-z]\b)", r"\1 ", t.lower().replace("’", "'")).replace("-", " ")))
    for i, (x, _, want) in T.items():
        got, best = [], None
        for f in sorted(glob.glob(f"{o}/{i}-*.wav"), key=lambda f: -json.load(open(f[:-3] + "json"))):
            t = mlx_whisper.transcribe(f, path_or_hf_repo="mlx-community/whisper-large-v3-turbo", language="en", condition_on_previous_text=False)["text"].strip(); got.append(t)
            if re.fullmatch(want, flat(t)): best = f; break
        if best: shutil.copy(best, f"{d}/calm/{i}.wav"); good += 1; print("ok ", x, "|", t, flush=True)
        else:
            print("BAD", i, x, "|", got, flush=True)
            if os.path.exists(f"{d}/calm/{i}.wav"): os.makedirs(d + "/wrong", exist_ok=True); os.replace(f"{d}/calm/{i}.wav", f"{d}/wrong/{i}.wav")
    print(good, "of", len(T), "right")
