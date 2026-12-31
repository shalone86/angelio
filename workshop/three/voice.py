"""The computer voice for a 3D lesson (three/README.md): tts/<line>.m4a and tts/voice.json, for every spoken line he
hasn't recorded. Run by scripts/three-voice.mjs (the studio's "Make the computer voice"):

  python3 three/voice.py courses/celebrate-3d/02-philips-fast three/models

A line with his recording (audio/<line>.wav) is skipped: his voice wins. A line whose words haven't changed since its
computer voice was made is kept as it is. Word timings are estimated: each sentence is made on its own (so its start and
end are exact), pauses for commas are found in the sound, and the words in between share the time by their sounds.
`voice: {speaker, speed, say_as}` in lesson.yml picks the voice and fixes words it says wrong (say_as: word -> IPA).
A speaker with no underscore (apollo, helena: his picks, Dec 16) is Cloudflare's Aura-2 voice, the one the website uses,
fetched from Watch & Sing's own /api/tts; `respell: {Catechism: Kat-uh-kiz-um}` changes only what it is sent, the
lesson's words stay as written. (Kokoro voices look like am_michael, af_bella.)
A speaker qwen:<name> (his picks, Dec 18: qwen:storyteller at speed 0.9 for a man; storyteller-lively was too much, qwen:presenter-woman for a woman) is
Qwen3-TTS on his Mac, copied from the clip three/voices/<name>.wav: free and local. three/qwen_say.py makes it, with the
Python of the Qwen setup in ~/catechism-voices (or $QWEN_TTS_DIR); respell works for it as for Aura.
More than one person can talk (his wish, Dec 22: the Saints lessons): `voice: { cast: { thomas: { speaker: "qwen:saint-thomas" } } }`
names the voices, and a section's `voices: { "Unless I see": thomas }` gives those words, to the end of the
sentence, to Thomas. Everything else is the narrator's. Only for qwen voices.
Ported from the Advent sample's make_data.py."""
import io, json, os, re, subprocess, sys, tempfile, urllib.parse, urllib.request, wave

import numpy as np
import yaml

GAP, LEAD, RATE = 0.32, 0.15, 24000       # silence between sentences, before the first one; Kokoro's (and Aura's) sample rate
AURA = os.environ.get("AURA_TTS", "https://angelio.org/watch/api/tts")
QWEN = os.environ.get("QWEN_TTS_DIR", os.path.expanduser("~/catechism-voices"))
HERE = os.path.dirname(os.path.abspath(__file__))


def clean(t):
    return " ".join(str(t or "").split())


def lines_of(lesson):
    """(name, text, speed factor) for each spoken line, as the studio counts them (scripts/three-lines.mjs)."""
    out = []
    for s in lesson["sections"]:
        if clean(s.get("say")):
            out.append((str(s["id"]), clean(s["say"]), 0.9 if s.get("quote") else 1.0))
        r = (s.get("ask") or {}).get("recap")
        if r and clean(r.get("say")):
            out.append((f"{s['id']}-recap", clean(r["say"]), 1.0))
    return out


def own(who):
    """`qwen:own-…` (him), `qwen:wife-…` (his wife): a family host's own voice. The readings stay on the Mac, never in the repo."""
    return who and who.startswith(("qwen:own-", "qwen:wife-")) and os.path.join(QWEN, "refs-own", who[5:] + ".wav") or None


# His copy beside his real reading was boxy, nasal and sharp: this brings it back, the "s" sounds a little softer (his pick "C", Dec 27, 2026)
HIS_TONE = ("highpass=f=70,equalizer=f=90:t=q:w=1.2:g=-1.6,equalizer=f=250:t=q:w=1.5:g=-3.0,equalizer=f=880:t=q:w=1.0:g=1.8,equalizer=f=2020:t=q:w=2.4:g=-2.6,"
            "highshelf=f=2900:t=q:w=0.7:g=-2.7,equalizer=f=3200:t=q:w=0.9:g=-1.2,highshelf=f=4200:t=q:w=0.7:g=-2.2")
SOFT_TOP = "alimiter=limit=0.84:level=false:attack=3:release=40:latency=1"      # catches the peaks of a line without bending the voice


def his_tone(x, sr):
    y = np.frombuffer(subprocess.run(["ffmpeg", "-loglevel", "error", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", "-", "-af", HIS_TONE, "-f", "f32le", "-"],
                                     input=x.astype(np.float32).tobytes(), capture_output=True, check=True).stdout, np.float32)
    return np.pad(y, (0, max(0, len(x) - len(y))))[:len(x)]


def even(x):
    """As loud as the other voices, nothing rounded off: `level` bent the top of every loud sound, and he heard it as too much treble (his note, Dec 27)."""
    live = np.abs(x) > 0.02 * max(np.abs(x).max(), 1e-6)
    return x * (0.115 / max(float(np.sqrt(np.mean(x[live] ** 2))), 1e-6)) if live.any() else x


def parts_of(lesson, name, text):
    """[(words, speaker, speed)] for a line, in order: its sentences, cut where somebody starts to talk ("Jesus said, |
    Come, and you will see."). The narrator says what `voices:` gives to nobody; whoever talks, talks to the sentence's end."""
    v = lesson.get("voice") or {}
    host, cast = (v.get("speaker", "am_michael"), float(v.get("speed", 1.0))), v.get("cast") or {}
    said = {clean(k): who for k, who in next((s.get("voices") or {} for s in lesson["sections"] if str(s["id"]) == name), {}).items()}
    out, left = [], set(said)
    for who in said.values():
        if who not in cast:
            sys.exit(f"{name}: no voice called {who} in voice.cast")
    for x in sentences(text):
        hit = next(((m.start(), k) for k in said for m in [re.search(rf"(?<!\w){re.escape(k)}", x)] if m), None)
        if hit is None:
            out.append((x, *host))
            continue
        at, k = hit
        left.discard(k)
        if x[:at].strip():
            out.append((x[:at].strip(), *host))
        c = cast[said[k]]
        out.append((x[at:], c["speaker"], float(c.get("speed", 1.0)), *([c["fx"]] if c.get("fx") else [])))   # fx: his echo for angels and God (voice_fx.py)
    if left:
        sys.exit(f"{name}: these words aren't in the line: {sorted(left)}")
    return out


ORDINAL = ("first second third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth thirteenth fourteenth fifteenth "
           "sixteenth seventeenth eighteenth nineteenth twentieth").split()
ORDINAL += [f"twenty-{x}" for x in ORDINAL[:9]] + ["thirtieth", "thirty-first"]
DATE = r"\b(January|February|March|April|May|June|July|August|September|October|November|December) ([1-9]|[12]\d|3[01])\b"


def dates(text):
    """"December 25" is said "December twenty-fifth" (his note, Dec 21; Qwen says "twenty-five"). The lesson's words stay."""
    return {m[0]: f"{m[1]} {ORDINAL[int(m[2]) - 1]}" for m in re.finditer(DATE, text)}


def sentences(text):
    return [s for s in re.split(r"(?<=[.!?])(?<!\.\.\.)\s+", text.strip()) if s]      # ("This Jesus ... will come" is one sentence: cut there, it sounded off)


def envelope(x, sr):
    n = int(sr * 0.01)
    return np.convolve(np.abs(x), np.ones(n) / n, mode="same")


def speech_span(x, sr, thr=0.012, min_run=0.04):
    loud = envelope(x, sr) > thr
    runs, i, n = [], 0, len(loud)
    while i < n:
        if loud[i]:
            j = i
            while j < n and loud[j]:
                j += 1
            if j - i >= min_run * sr:
                runs.append((i, j - 1))
            i = j
        else:
            i += 1
    if runs:
        return (runs[0][0], runs[-1][1])
    idx = np.nonzero(loud)[0]
    return (idx[0], idx[-1]) if len(idx) else (0, len(x) - 1)


def pauses(x, sr, a, b, thr=0.01, min_len=0.09):
    """Quiet stretches inside the speech, as (start, end) samples, longest first."""
    quiet, out, i = envelope(x, sr) < thr, [], a
    while i < b:
        if quiet[i]:
            j = i
            while j < b and quiet[j]:
                j += 1
            if j - i >= min_len * sr:
                out.append((i, j))
            i = j
        else:
            i += 1
    return sorted(out, key=lambda p: p[0] - p[1])


def time_words(words, x, sr, weight):
    """[start, end, word] in seconds within one sentence's sound."""
    a, b = speech_span(x, sr)
    breaks = [i for i, w in enumerate(words[:-1]) if w.endswith((",", ";", ":"))]
    gaps = sorted(pauses(x, sr, a, b)[: len(breaks)]) if breaks else []
    if len(gaps) != len(breaks):
        breaks, gaps = [], []
    if breaks:
        starts_chk = [0] + [i + 1 for i in breaks]
        edges_chk = [a] + [p for g in gaps for p in g] + [b]
        for k, s in enumerate(starts_chk):
            e = starts_chk[k + 1] if k + 1 < len(starts_chk) else len(words)
            if (edges_chk[2 * k + 1] - edges_chk[2 * k]) / sr < max(0.18, 0.07 * (e - s)):
                breaks, gaps = [], []
                break
    starts = [0] + [i + 1 for i in breaks]
    edges = [a] + [p for g in gaps for p in g] + [b]
    out = []
    for k, s in enumerate(starts):
        e = starts[k + 1] if k + 1 < len(starts) else len(words)
        s0, s1 = edges[2 * k], edges[2 * k + 1]
        ws = [weight(words[i]) for i in range(s, e)]
        total, t = sum(ws), s0
        for i, wt in zip(range(s, e), ws):
            d = (s1 - s0) * wt / total
            out.append([t / sr, (t + d * 0.94) / sr, words[i]])
            t += d
    return out


def main():
    here, models = sys.argv[1], sys.argv[2]
    lesson = yaml.safe_load(open(os.path.join(here, "lesson.yml"), encoding="utf-8"))
    v = lesson.get("voice") or {}
    speaker, speed = v.get("speaker", "am_michael"), float(v.get("speed", 1.0))
    say_as = {w.lower(): ipa for w, ipa in (v.get("say_as") or {}).items()}
    qwen = speaker.startswith("qwen:")
    aura = "_" not in speaker and not qwen
    respell = v.get("respell") or {}
    tts = os.path.join(here, "tts")
    os.makedirs(tts, exist_ok=True)
    book_path = os.path.join(tts, "voice.json")
    book = json.load(open(book_path, encoding="utf-8")) if os.path.exists(book_path) else {}
    old = book.get("lines") or {}

    def used(text):
        if aura or qwen:
            return {**(dates(text) if qwen else {}), **{w: r for w, r in respell.items() if re.search(rf"\b{re.escape(w)}\b", text, re.I)}}
        return {w: ipa for w, ipa in say_as.items() if re.search(rf"\b{re.escape(w)}\b", text, re.I)}

    def key(text, rate, name=None):
        who = parts_of(lesson, name, text) if name else []
        return f"{speaker}|{speed * rate}|{text}" + (f"|{json.dumps(used(text), sort_keys=True)}" if used(text) else "") + (f"|{json.dumps(who)}" if any(w[1:] != (speaker, speed) for w in who) else "")

    lines = lines_of(lesson)
    mine = lambda name: any(os.path.exists(os.path.join(here, "audio", f"{name}.{ext}")) for ext in ("wav", "m4a", "webm", "mp4"))
    todo = [(n, t, r) for n, t, r in lines if not mine(n)
            and not ((old.get(n) or {}).get("key") == key(t, r, n) and os.path.exists(os.path.join(tts, f"{n}.m4a")))]
    keep = {n: old[n] for n, t, r in lines if n in old and (n, t, r) not in todo}   # his recording still wins over these
    print(f"{len(lines)} lines: {sum(1 for n, _, _ in lines if mine(n))} in your voice, {len(keep)} already made, {len(todo)} to make")

    k = None
    if todo and (not (aura or qwen) or os.path.exists(os.path.join(models, "kokoro-v1.0.int8.onnx"))):   # Aura: Kokoro only to weigh words
        from kokoro_onnx import Kokoro
        k = Kokoro(os.path.join(models, "kokoro-v1.0.int8.onnx"), os.path.join(models, "voices-v1.0.bin"))

    def respelled(sent):
        for w, r in used(sent).items():
            sent = re.sub(rf"\b{re.escape(w)}\b", r, sent, flags=re.I)
        return re.sub(r"\s*(?:\.\.\.|…)\s*", " ", sent).strip() if qwen else sent       # words left out of a quote are shown, not said

    made = {}
    if qwen and todo:   # every sentence in one run, so the model loads once
        py = os.path.join(QWEN, ".venv", "bin", "python")
        if not os.path.exists(py):
            sys.exit(f"The Qwen voice isn't set up on this Mac: {py} is missing.")
        apart = tuple(v.get("apart") or ())                        # `apart: ["He said, Jesus"]`: this sentence starts a new breath (in every take it ran into the one before, his note Dec 27)
        by, flow = {}, {}                                         # who says what: one run for each voice
        for n, t, _ in todo:
            run = []                                              # a host's own voice: a few of his sentences in one breath (qwen_flow.py)
            for x, who, *_ in [*parts_of(lesson, n, t), ("", None)]:
                if run and (who != run[0] or sum(map(len, run[1])) + len(x) > 230 or (apart and x.startswith(apart))):
                    flow.setdefault(run[0], []).append(run[1]); run = []
                if who and own(who):
                    run = run or [who, []]; run[1].append(respelled(x))
                elif who:
                    by.setdefault(who, set()).add(respelled(x))
        for who, want in sorted(flow.items()):
            print(f"Qwen: {len(want)} passages in the host's own voice", flush=True)
            with tempfile.TemporaryDirectory() as d:
                subprocess.run([py, "-I", os.path.join(HERE, "qwen_flow.py"), QWEN, own(who), d], input=json.dumps(want), text=True, check=True)
                for n, s in enumerate(want):
                    for i, x in enumerate(s):
                        with wave.open(os.path.join(d, f"{n}-{i}.wav")) as w:
                            made[(who, x)] = (w.getframerate(), w.readframes(w.getnframes()), w.getsampwidth())
        for who, want in sorted(by.items()):
            want = sorted(want)
            print(f"Qwen: {len(want)} sentences in {who[5:]}'s voice", flush=True)
            with tempfile.TemporaryDirectory() as d:
                subprocess.run([py, "-I", os.path.join(HERE, "qwen_say.py"), QWEN, os.path.join(HERE, "voices", who[5:] + ".wav"), d], input=json.dumps(want), text=True, check=True)
                for n, x in enumerate(want):
                    with wave.open(os.path.join(d, f"{n}.wav")) as w:
                        made[(who, x)] = (w.getframerate(), w.readframes(w.getnframes()), w.getsampwidth())

    def level(x):
        x = x / max(np.abs(x).max(), 1e-6) * 0.55                 # a steady level (×1.6 below)…
        r = float(np.sqrt(np.mean(x ** 2)))
        if r < 0.099:                                             # …and as loud as Helena on average (Arcas is peaky):
            x = np.tanh(x * min(0.099 / max(r, 1e-6), 2.0) * 1.6 / 0.95) * 0.95 / 1.6   # lift it, rounding off the peaks
        return x

    def speak(sent, sp, who=None):
        if qwen:                                                  # Qwen has no speed: slow it after, pitch kept (atempo)
            sr, raw, width = made[(who or speaker, respelled(sent))]
            if abs(sp - 1) > 0.01:
                long = (round(len(raw) // width / sp) + int(sr * 0.06)) * width   # atempo comes out a little late: feed it silence, and keep 60 ms of it, or the last sound loses its end (his notes, Dec 22)
                raw += bytes(int(sr * 0.2) * width)
                raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-f", f"s{8 * width}le", "-ar", str(sr), "-ac", "1", "-i", "-",
                                      "-af", f"atempo={sp}", "-f", f"s{8 * width}le", "-"], input=raw, capture_output=True, check=True).stdout[:long]
            x = np.frombuffer(raw, np.int16 if width == 2 else np.int32).astype(np.float32) / (32768 if width == 2 else 2 ** 31)
            if sr != RATE:
                x = np.interp(np.arange(0, len(x), sr / RATE), np.arange(len(x)), x).astype(np.float32)
            if own(who or speaker):
                return even(his_tone(x, RATE) if "own-" in (who or speaker) else x), RATE
            return level(x), RATE
        if aura:
            said = sent
            for w, r in used(sent).items():
                said = re.sub(rf"\b{re.escape(w)}\b", r, said, flags=re.I)
            q = urllib.parse.urlencode({"text": said, "voice": speaker, "v": "4"})
            req = urllib.request.Request(f"{AURA}?{q}", headers={"User-Agent": "angelio-lesson-studio/1.0"})
            with urllib.request.urlopen(req, timeout=60) as r, wave.open(io.BytesIO(r.read())) as w:
                sr, ch, x = w.getframerate(), w.getnchannels(), np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
            x = x[::ch] if ch > 1 else x
            return level(x), sr
        if not used(sent):
            return k.create(sent, voice=speaker, speed=sp, lang="en-us")
        ph = k.tokenizer.phonemize(sent, "en-us")
        for w, ipa in used(sent).items():
            ph = ph.replace(k.tokenizer.phonemize(w, "en-us"), ipa)
        return k.create(ph, voice=speaker, speed=sp, lang="en-us", is_phonemes=True)

    def weight(w):
        core = re.sub(r"[^\w']", "", w)
        if k is None:                                                   # no Kokoro here: count letters' sounds roughly
            return max(len(re.findall(r"[aeiouy]+", core.lower())) * 3, 1) + 0.6
        ph = say_as.get(core.lower()) or (k.tokenizer.phonemize(core, "en-us") if core else "")
        return max(len(re.sub(r"[ˈˌː\s]", "", ph)), 1) + 0.6

    for i, (name, text, rate) in enumerate(todo, 1):
        print(f"STEP {i}/{len(todo)} Computer voice: {name}", flush=True)
        parts, words, t = [np.zeros(int(RATE * LEAD), np.float32)], [], LEAD
        spots = []
        for sent, who, sp, *fx in parts_of(lesson, name, text):
            x, sr = speak(sent, sp * rate, who)
            wait = next((float(s) for w, s in (v.get("wait") or {}).items() if sent.startswith(w)), 0)   # `wait: { "Mary!": 0.5 }`: this much more silence before that sentence
            if wait and len(parts) > 1:
                parts.append(np.zeros(int(sr * wait), np.float32)); t += int(sr * wait) / sr
            if fx:
                spots.append((round(t * RATE), x, fx[0]))
            gap = 0.05 if own(who) else GAP                        # (his own sentences keep the pause they were said with)
            for a, b, w in time_words(sent.split(), x, sr, weight):
                words.append([round(t + a, 3), round(t + b, 3), w])
            parts += [x.astype(np.float32), np.zeros(int(sr * gap), np.float32)]
            t += len(x) / sr + gap
        audio = np.concatenate(parts[:-1])
        if spots:
            from voice_fx import mix
            audio = mix(audio, RATE, spots)
        if own(speaker):                                           # one clean step: his voice, its peaks held, into the clip
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(RATE), "-ac", "1", "-i", "-", "-af", SOFT_TOP, "-c:a", "aac", "-b:a", "96k", os.path.join(tts, f"{name}.m4a")],
                           input=(audio * 1.6).astype(np.float32).tobytes(), check=True)
        else:
            fd, wav = tempfile.mkstemp(suffix=".wav")
            os.close(fd)
            with wave.open(wav, "wb") as w:
                w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE)
                w.writeframes((np.clip(audio * 1.6, -1, 1) * 32767).astype(np.int16).tobytes())
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, "-c:a", "aac", "-b:a", "48k", os.path.join(tts, f"{name}.m4a")], check=True)
            os.unlink(wav)
        keep[name] = {"text": text, "key": key(text, rate, name), "words": words, "dur": round(len(audio) / RATE, 3)}
        # saved after each line, so a stop halfway keeps what was made
        json.dump({"speaker": speaker, "lines": {**old, **keep}}, open(book_path, "w", encoding="utf-8"), indent=1)

    # lines that are gone from the lesson lose their computer voice
    for f in os.listdir(tts):
        n, ext = os.path.splitext(f)
        if ext == ".m4a" and n not in keep:
            os.remove(os.path.join(tts, f))
    json.dump({"speaker": speaker, "lines": keep}, open(book_path, "w", encoding="utf-8"), indent=1)
    print("Computer voice ready.")


if __name__ == "__main__":
    main()
