"""pick.py <lines.json> <takes dir>: what the stronger model hears in each take"""
import json, os, subprocess, sys, numpy as np
os.environ["HF_HOME"] = "/Users/shalone/.cache/huggingface"; os.environ["PATH"] = "/opt/homebrew/bin:" + os.environ["PATH"]
from faster_whisper import WhisperModel
m = WhisperModel("medium.en", device="cpu", compute_type="int8", cpu_threads=4)
for h, i, text in json.load(open(sys.argv[1])):
    o = []
    for f in sorted(x for x in os.listdir(f"{sys.argv[2]}/{h}") if x.startswith(i + "-")):
        a = np.frombuffer(subprocess.run(["ffmpeg", "-v", "0", "-i", f"{sys.argv[2]}/{h}/{f}", "-f", "f32le", "-ac", "1", "-ar", "16000", "-"], capture_output=True).stdout, np.float32); n = len(a) / 16000
        s = list(m.transcribe(np.concatenate([np.zeros(8000, np.float32), a, np.zeros(16000, np.float32)]), condition_on_previous_text=False)[0])
        o.append(f"{f[len(i) + 1:-4]}: {' '.join(x.text.strip() for x in s)} ({n:.1f}s {np.mean([x.avg_logprob for x in s]) if s else -9:.2f})")
    print(h, i, repr(text), "→", " | ".join(o), flush=True)
