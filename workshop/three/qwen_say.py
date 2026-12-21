"""Qwen3-TTS for three/voice.py: speaks each sentence in a voice copied from one clip he picked (three/voices/<name>.wav,
whose words are in <name>.txt beside it). Runs with the Python of the Qwen setup on his Mac (~/catechism-voices/.venv,
made for the adult catechism; it has mlx-audio and the 1.7B model), so voice.py calls it as its own program:

  <qwen>/.venv/bin/python three/qwen_say.py <qwen dir> <voice.wav> <out dir> [speed]   (stdin: JSON list of sentences)

Writes <out dir>/<n>.wav (24 kHz mono) for sentence n. A fixed seed keeps the voice steady from line to line. Qwen has
no speed setting of its own, so speed < 1 slows the sound afterwards without changing the pitch (ffmpeg atempo)."""
import json, os, subprocess, sys

os.environ.setdefault("HF_HOME", os.path.join(sys.argv[1], "hf"))   # before mlx_audio loads: the model lives there
import mlx.core as mx
import numpy as np
from mlx_audio.audio_io import write as audio_write
from mlx_audio.tts import load

home, ref, out = sys.argv[1:4]
speed = float(sys.argv[4]) if len(sys.argv) > 4 else 1.0
if not os.path.exists(ref):
    sys.exit(f"No Qwen voice clip at {ref}.")
ref_text = open(os.path.splitext(ref)[0] + ".txt", encoding="utf-8").read().strip()


def cut_off(x, sr):
    """How loud the voice still is where it stops, next to its loudest (0.05 fades out; 0.3 and more stops mid-word)."""
    n = int(sr * 0.01)
    r = np.sqrt(np.array([np.mean(x[i:i + n] ** 2) for i in range(0, len(x) - n, n)]))
    on = np.nonzero(r > r.max() * 0.02)[0]
    return float(r[max(0, on[-1] - 4):on[-1] + 1].max() / r.max()) if len(on) else 0.0


m = load("mlx-community/Qwen3-TTS-12Hz-1.7B-Base-bf16")
for n, text in enumerate(json.load(sys.stdin)):
    best = None
    for seed in (11, 12, 13, 14):                 # another try only when the last word is cut off ("told", his note, Dec 21)
        mx.random.seed(seed)
        res = list(m.generate(text=text.replace(" – ", ", ").replace("–", ","), ref_audio=ref, ref_text=ref_text))
        x = np.concatenate([np.array(r.audio).reshape(-1) for r in res]).astype(np.float32)
        cut = cut_off(x, res[0].sample_rate)
        if best is None or cut < best[0]:
            best = (cut, x)
        if cut < 0.2:
            break
    cut, a = best
    if cut >= 0.2:
        print(f"  sentence {n + 1} may still end too soon: listen to it", flush=True)
    wav = os.path.join(out, f"{n}.wav")
    audio_write(wav, a, res[0].sample_rate)
    if abs(speed - 1) > 0.01:
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav, "-af", f"atempo={speed}", "-ar", "24000", wav + ".s.wav"], check=True)
        os.replace(wav + ".s.wav", wav)
    print(f"  sentence {n + 1}", flush=True)
