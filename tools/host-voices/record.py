"""Records every PreK Math line in its topic's host voice, 60 at a time so other voicing gets a turn. Run: ~/catechism-voices/.venv/bin/python tools/host-voices/record.py <folder>. Files: <folder>/<host>/<line id>.wav, then node tools/host-voice.mjs <folder>. Safe to run again: only missing lines."""
import json, os, re, subprocess, sys, time, shutil
HERE, HOME, SHOP = os.path.dirname(os.path.abspath(__file__)), os.path.expanduser("~/catechism-voices"), os.path.join(HERE, "../../workshop/three")
os.environ["PATH"] = "/opt/homebrew/bin:" + os.environ["PATH"]
OUT = sys.argv[1]
HOST = {"numbers": "bear", "shapes": "cat", "colors": "rabbit", "patterns": "songbird", "compare": "elephant", "twenty": "sheep", "estimate": "squirrel"}
REF = {"rabbit": "rabbit-b", "squirrel": "squirrel-a"}
ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "x x twenty thirty forty fifty sixty seventy eighty ninety".split()
num = lambda n: ONES[n] if n < 20 else TENS[n // 10] + ("-" + ONES[n % 10] if n % 10 else "") if n < 100 else str(n)
def lid(t):
    h = 0x811c9dc5
    for ch in re.sub(r"\s+", " ", t).strip(): h = ((h ^ ord(ch)) * 0x01000193) & 0xffffffff
    d, s = "0123456789abcdefghijklmnopqrstuvwxyz", ""
    while h: s, h = d[h % 36] + s, h // 36
    return "line-" + (s or "0")
def spoken(t):
    t = re.sub(r"\d+", lambda m: num(int(m[0])), t.replace("…", "."))
    t = t[0].upper() + t[1:]
    return t if re.search(r"[.!?]$", t) else t + "."
W = "red|blue|green|yellow|orange|purple|circle|square|triangle|star|heart|diamond|oval|rectangle|hexagon"
PAT = re.compile(rf"^(Say it out loud: )?((big|small|{W})s?[ ,]*)+(…|[.!]) ?(What comes next\?)?$", re.I)
def lines():
    said = json.load(open(HERE + "/lines.json")); out = {}
    for t, L in said.items():
        keep, words = [], set()
        for x in L:
            if PAT.match(x): words |= {w.lower() for w in re.findall(rf"\b(?:{W}|big|small)\b", x, re.I)}
            else: keep.append(x)
        if words: keep += sorted(words) + ["Say it out loud:", "What comes next?"]
        out[HOST[t]] = list(dict.fromkeys(keep))
    out["songbird"] += [w for w in ("circle", "big", "small", "diamond", "oval") if w not in out["songbird"]]
    seen = {}
    for L in out.values():
        for x in L: seen[x] = seen.get(x, 0) + 1
    shared = [x for x, n in seen.items() if n >= 3 and not re.search(r"\d", x)]
    for L in out.values(): L += [x for x in shared if x not in L]
    return out
def turn():
    quiet = 0
    for _ in range(10):
        quiet = 0 if subprocess.run(["pgrep", "-f", "qwen_say.py"], capture_output=True).returncode == 0 else quiet + 1
        if quiet >= 2: return
        time.sleep(3)
    return  # it voices in short runs with no gap: the two run side by side
if __name__ == "__main__":
    all_ = lines(); print({k: len(v) for k, v in all_.items()}, sum(map(len, all_.values())), flush=True)
    if "--list" in sys.argv: sys.exit()
    t0 = time.time()
    for host, L in all_.items():
        d = f"{OUT}/{host}"; os.makedirs(d, exist_ok=True)
        todo = [x for x in L if not os.path.exists(f"{d}/{lid(x)}.wav")]
        for i in range(0, len(todo), 60):
            part = todo[i:i + 60]; turn(); tmp = f"{OUT}/_new-{host}"; os.makedirs(tmp, exist_ok=True)
            r = subprocess.run([sys.executable, "-I", f"{SHOP}/qwen_say.py", HOME, f"{HERE}/refs/{REF.get(host, host)}.wav", tmp], input=json.dumps([spoken(x) for x in part]), text=True, capture_output=True)
            if r.returncode: print("FAILED", host, i, r.stderr[-400:], flush=True); sys.exit(1)
            for n, x in enumerate(part): shutil.move(f"{tmp}/{n}.wav", f"{d}/{lid(x)}.wav")
            print(host, min(i + 60, len(todo)), "of", len(todo), round(time.time() - t0), "s", flush=True)
        json.dump({lid(x): x for x in L}, open(f"{d}/lines.json", "w"), indent=0)
    print("ALL DONE", flush=True)
