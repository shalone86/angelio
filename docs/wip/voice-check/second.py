# second.py <rec dir> <host …>: the lines listen.py flagged, heard again by a stronger model with silence put after them
import json, os, re, subprocess, sys, difflib, numpy as np
os.environ["HF_HOME"] = "/Users/shalone/.cache/huggingface"; os.environ["PATH"] = "/opt/homebrew/bin:" + os.environ["PATH"]
sys.path.insert(0, "tools/host-voices")
from spoken import spoken
from faster_whisper import WhisperModel
m = WhisperModel("medium.en", device="cpu", compute_type="int8", cpu_threads=4)
c = lambda t: re.sub(r"[^a-z0-9]", "", t.lower())
for h in sys.argv[2:]:
    B = json.load(open(f"{sys.argv[1]}/check-{h}.json")); left = 0
    for r in B:
        p = f"{sys.argv[1]}/{h}/{r[1]}.wav"
        a = np.frombuffer(subprocess.run(["ffmpeg", "-v", "0", "-i", p, "-f", "f32le", "-ac", "1", "-ar", "16000", "-"], capture_output=True).stdout, np.float32)
        a = np.concatenate([np.zeros(8000, np.float32), a, np.zeros(16000, np.float32)])
        t = " ".join(s.text.strip() for s in m.transcribe(a, condition_on_previous_text=False)[0]); say = spoken(r[2])
        if difflib.SequenceMatcher(None, c(say), c(t), autojunk=False).ratio() < .85: left += 1; print(h, r[1], "|", say, "|", t, "|", r[4], "s", flush=True)
    print("==", h, len(B), "flagged,", left, "still unclear", flush=True)
