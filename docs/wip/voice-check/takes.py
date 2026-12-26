"""takes.py <lines.json: [[host, id, text], …]> <out dir>: eight takes of each short line, <out>/<host>/<id>-<seed>.wav
(run with the Qwen Python). A child's one-word line needs more than one try."""
import json, os, sys
HOME = os.path.expanduser("~/catechism-voices"); os.environ["HF_HOME"] = HOME + "/hf"
import mlx.core as mx, numpy as np
from mlx_audio.audio_io import write
from mlx_audio.tts import load
sys.path.insert(0, "workshop/three")
from clip_check import CUT, ending
m = load("mlx-community/Qwen3-TTS-12Hz-1.7B-Base-bf16")
for h, i, text in json.load(open(sys.argv[1])):
    ref = f"tools/host-voices/refs/{h}.wav"; rt = open(ref[:-3] + "txt").read().strip(); os.makedirs(f"{sys.argv[2]}/{h}", exist_ok=True)
    for seed in range(31, 39):
        mx.random.seed(seed); r = list(m.generate(text=text, ref_audio=ref, ref_text=rt)); a = np.concatenate([np.array(x.audio).reshape(-1) for x in r]).astype(np.float32)
        if len(a) / r[0].sample_rate > 4 + len(text) / 7 or ending(a, r[0].sample_rate, text) > CUT: continue
        write(f"{sys.argv[2]}/{h}/{i}-{seed}.wav", a, r[0].sample_rate)
    print(h, i, text, len([f for f in os.listdir(f"{sys.argv[2]}/{h}") if f.startswith(i + "-")]), "takes", flush=True)
