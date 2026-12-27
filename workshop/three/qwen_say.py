"""Qwen3-TTS for three/voice.py: speaks each sentence in a voice copied from one clip he picked (three/voices/<name>.wav,
whose words are in <name>.txt beside it). Runs with the Python of the Qwen setup on his Mac (~/catechism-voices/.venv,
made for the adult catechism; it has mlx-audio and the 1.7B model), so voice.py calls it as its own program:

  <qwen>/.venv/bin/python three/qwen_say.py <qwen dir> <voice.wav> <out dir> [speed]   (stdin: JSON list of sentences)

Writes <out dir>/<n>.wav (24 kHz mono) for sentence n. A fixed seed keeps the voice steady from line to line. The model
sometimes stops before the last word is finished ("He prayed to his Fath-"), so each take's ending is checked
(three/clip_check.py) and a cut one is made again with the next seed, up to TRIES times; the best ending is kept. Qwen has
no speed setting of its own, so speed < 1 slows the sound afterwards without changing the pitch (ffmpeg atempo)."""
import json, os, subprocess, sys

os.environ.setdefault("HF_HOME", os.path.join(sys.argv[1], "hf"))   # before mlx_audio loads: the model lives there
import mlx.core as mx
import numpy as np
from mlx_audio.audio_io import write as audio_write
from mlx_audio.tts import load
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))   # voice.py runs this with -I, which leaves it out
from clip_check import CUT, chopped, ending

SEED, TRIES = 11, 10

home, ref, out = sys.argv[1:4]
speed = float(sys.argv[4]) if len(sys.argv) > 4 else 1.0
if not os.path.exists(ref):
    sys.exit(f"No Qwen voice clip at {ref}.")
ref_text = open(os.path.splitext(ref)[0] + ".txt", encoding="utf-8").read().strip()
m = load("mlx-community/Qwen3-TTS-12Hz-1.7B-Base-bf16")
for n, text in enumerate(json.load(sys.stdin)):
    best = None
    for seed in range(SEED, SEED + TRIES):
        mx.random.seed(seed)
        res = list(m.generate(text=text.replace(" – ", ", ").replace("–", ","), ref_audio=ref, ref_text=ref_text))
        if not res:                                     # nothing at all came out (it happens with one letter): the next seed
            continue
        a = np.concatenate([np.array(r.audio).reshape(-1) for r in res]).astype(np.float32)
        sr = res[0].sample_rate
        stop = chopped(a, sr, text)                     # a new take must fade out; of ten that don't, the gentlest is kept
        e = max(ending(a, sr, text), -99.0 if stop is None else -10 + stop / 10)
        if best is None or e < best[0]:
            best = (e, a)
        if e <= CUT:
            break
        print(f"  sentence {n + 1}: the ending of take {seed - SEED + 1} is cut off ({e:.0f} dB): {text}", flush=True)
    if best is None:                                    # never a sound: say so, and go on with the other sentences
        print(f"  sentence {n + 1}: NO SOUND in {TRIES} takes: {text}", flush=True)
        continue
    a = best[1]
    if chopped(a, sr, text) is not None:                # and its last 60 ms are faded, so it doesn't stop dead
        end, k = np.nonzero(np.abs(a) > 0.002)[0][-1] + 1, int(sr * 0.06)
        a = a.copy()
        a[end - k: end] *= np.cos(np.linspace(0, np.pi / 2, k)) ** 2
    wav = os.path.join(out, f"{n}.wav")
    audio_write(wav, a, sr)
    if abs(speed - 1) > 0.01:
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav, "-af", f"atempo={speed}", "-ar", "24000", wav + ".s.wav"], check=True)
        os.replace(wav + ".s.wav", wav)
    print(f"  sentence {n + 1}", flush=True)
