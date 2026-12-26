"""Records an app's hosts (lines-<app>.json from collect-app.cjs) on the Mac, 60 lines at a time so other voicing gets a turn. Safe to run again: only missing lines.
Run: ~/catechism-voices/.venv/bin/python tools/host-voices/record-app.py <app> <out folder> [host,host]. Files: <out>/<host>/<line id>.wav, then node tools/host-voice.mjs <out> <app>."""
import json, os, re, shutil, subprocess, sys, time
HERE, HOME = os.path.dirname(os.path.abspath(__file__)), os.path.expanduser("~/catechism-voices"); SHOP = os.path.join(HERE, "../../workshop/three"); sys.path.insert(0, HERE)
os.environ["PATH"] = "/opt/homebrew/bin:" + os.environ["PATH"]
from spoken import spoken, key, lid
APP, OUT = sys.argv[1:3]; ONLY = sys.argv[3].split(",") if len(sys.argv) > 3 else None
t0 = time.time(); left = []; print("start", APP, flush=True)
for host, L in json.load(open(f"{HERE}/lines-{APP}.json")).items():
    if ONLY and host not in ONLY: continue
    d, tmp = f"{OUT}/{host}", f"{OUT}/_new-{host}"; os.makedirs(d, exist_ok=True); want = {lid(key(x)): x for x in L}
    json.dump(want, open(f"{d}/lines.json", "w"), indent=0); todo = [(i, x) for i, x in want.items() if not os.path.exists(f"{d}/{i}.wav")]
    for i in range(0, len(todo), 60):
        part = todo[i:i + 60]; shutil.rmtree(tmp, ignore_errors=True); os.makedirs(tmp)
        r = subprocess.run([sys.executable, "-I", f"{SHOP}/qwen_say.py", HOME, f"{HERE}/refs/{host}.wav", tmp], input=json.dumps([spoken(x) for _, x in part]), text=True, capture_output=True)
        for n, (k, _) in enumerate(part):  # keep what was made, even if the run broke
            if os.path.exists(f"{tmp}/{n}.wav"): shutil.move(f"{tmp}/{n}.wav", f"{d}/{k}.wav")
        if r.returncode: print("BROKE", host, i, r.stderr[-300:], flush=True)
        shutil.rmtree(tmp); print(host, min(i + 60, len(todo)), "of", len(todo), round(time.time() - t0), "s", flush=True)
        time.sleep(10)  # a gap, so a lesson chat waiting to re-record a line gets the voices
    left += [(host, x) for i, x in want.items() if not os.path.exists(f"{d}/{i}.wav")]
print("ALL DONE" if not left else f"NOT DONE: {len(left)} lines have no recording: {left[:20]}", flush=True); sys.exit(1 if left else 0)
