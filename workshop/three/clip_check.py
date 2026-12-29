"""Does a sentence of the computer voice stop before its last word is finished? ("He prayed to his Fath-", his note,
Dec 21.) The Qwen voice sometimes ends its take early, so the voice falls off a cliff instead of dying away.

  python3 three/clip_check.py courses/believe-3d/06-why-did-god-become-man [more lessons]   lists the cut sentences

three/qwen_say.py uses the same check on every new sentence and takes another try when one is cut."""
import json, os, re, subprocess, sys

import numpy as np

CUT = -24        # dB under the sentence's loud parts: a voice this loud that stops all at once was cut off (over -15: plainly; under: only its fade)


SHORT = r"([tdkpbgcxszf]|[tdkpbgcszv]e|[tcs]h)$"      # last words whose final sound may stop fast


def chopped(x, sr, text):
    """The voice is still going and 20 ms later there is nothing. Only for new takes (qwen_say.py):
    a finished lesson's sentence may do it a little and still sound whole. Gives how loud it still was, or None."""
    word, n = re.sub(r"[^a-z]", "", (text.split() or [""])[-1].lower()), sr // 100
    if len(x) < 20 * n or not word or re.search(SHORT, word):
        return None
    db = 20 * np.log10(np.sqrt((x[: len(x) // n * n].reshape(-1, n) ** 2).mean(1)) + 1e-6)
    db = np.concatenate([db - np.sort(db)[-max(1, len(db) // 5):].mean(), [-99, -99]])
    last, loud = np.nonzero(db > -30)[0][-1], np.nonzero(db > -25)[0][-1]
    if db[last + 2] < -70 or db[loud + 2] < -52:                  # nothing at all, or nearly nothing right after a strong sound
        return float(db[max(0, last - 1): last + 1].max())
    return None


def stub(x, sr, text):
    """The last syllable is only a crumb: "birthday" that says its d and stops (his note, Dec 21). After the d's tiny silence
    comes less than 70 ms of real voice (over -30 dB), though the word ends in a vowel, n, m, l or r. (A final t, k or s may be that short.)"""
    word = re.sub(r"[^a-z]", "", (text.split() or [""])[-1].lower())
    n = sr // 100
    if len(x) < 20 * n or not word or re.search(SHORT, word):
        return False
    db = 20 * np.log10(np.sqrt((x[: len(x) // n * n].reshape(-1, n) ** 2).mean(1)) + 1e-6)
    db -= np.sort(db)[-max(1, len(db) // 5):].mean()
    last = np.nonzero(db > -45)[0][-1]
    quiet = [i for i in range(max(0, last - 20), last) if db[i] < -40 and (db[i + 1: last + 1] > -30).any()]
    return bool(quiet) and int((db[quiet[-1] + 1: last + 1] > -30).sum()) < 7


def hiss(x, sr, text):
    """How long (ms) the last ch, sh or ss hisses. "Church!" that ended in a 20 ms tick sounded cut off (his note, Dec 26);
    a finished one hisses 100 ms or more. None when the last word ends in another sound."""
    word, n = re.sub(r"[^a-z]", "", (text.split() or [""])[-1].lower()), sr // 100
    if len(x) < 20 * n or not re.search(r"(ch|sh|ss)$", word):
        return None
    y = x[: len(x) // n * n].reshape(-1, n)
    f, p = np.fft.rfftfreq(n, 1 / sr), np.abs(np.fft.rfft(y * np.hanning(n), axis=1)) ** 2
    low, high = 10 * np.log10(p[:, f < 900].sum(1) + 1e-9), 10 * np.log10(p[:, f > 2000].sum(1) + 1e-9)
    loud = np.sort(np.maximum(low, high))[-max(1, len(y) // 5):].mean()
    return int(((high > low) & (high > loud - 32))[-35:].sum()) * 10


def fade(x, sr, text):
    """How long (ms) the last sound takes to die away, from 16 to 40 dB under the loud parts. "Together" and "another" that went
    from full voice to nothing in 40 ms sounded cut off (his notes, Dec 22); a finished one takes 60 or more. None after a t, k, s…"""
    word, n = re.sub(r"[^a-z]", "", (text.split() or [""])[-1].lower()), sr // 100
    if len(x) < 20 * n or not word or re.search(SHORT, word):
        return None
    db = 20 * np.log10(np.sqrt((x[: len(x) // n * n].reshape(-1, n) ** 2).mean(1)) + 1e-6)
    db -= np.sort(db)[-max(1, len(db) // 5):].mean()
    return int(np.nonzero(db > -40)[0][-1] - np.nonzero(db > -16)[0][-1]) * 10


def ending(x, sr, text=""):
    """How loud the voice still is (its last 50 ms, in dB under the sentence's loud parts) when it stops all at once,
    18 dB or more in 20 ms; -99 when it dies away as a finished word does. Only 70-1200 Hz counts: a final s or f may
    stop fast, a vowel or an m may not. It can suspect a lively, finished word too: that only costs another take."""
    n = sr // 100
    if len(x) < 10 * n:
        return -99.0
    if stub(x, sr, text):
        return 0.0
    h = hiss(x, sr, text)
    if h is not None and h < 80:
        return -5.0 - h / 10
    f = fade(x, sr, text)
    if f is not None and f < 60:
        return -10.0 - f / 10
    pad = np.zeros(sr // 5)
    spec = np.fft.rfft(np.concatenate([x, pad]))
    f = np.fft.rfftfreq(len(x) + len(pad), 1 / sr)
    spec[(f < 70) | (f > 1200)] = 0
    y = np.fft.irfft(spec, len(x) + len(pad))[: len(x) // n * n].reshape(-1, n)
    db = 20 * np.log10(np.sqrt((y ** 2).mean(1)) + 1e-6)
    db -= np.sort(db)[-max(1, len(db) // 5):].mean()
    last = np.nonzero(db > -35)[0][-1]
    after = np.maximum(np.concatenate([db, [-70, -70]]), -70)
    falls = any(after[i] > -23 and after[i] - after[i + 2] >= 18 for i in range(max(0, last - 4), last + 1))
    return float(db[max(0, last - 4): last + 1].max()) if falls else -99.0


def first_silence(x, sr):
    """Where the silence between two sentences starts: the longest quiet stretch in this piece of sound."""
    n = sr // 100
    quiet = np.sqrt((x[: len(x) // n * n].reshape(-1, n) ** 2).mean(1)) < 0.0006
    best, start = (0, len(quiet)), None
    for i, q in enumerate([*quiet, False]):
        if q and start is None:
            start = i
        if not q and start is not None:
            best, start = max(best, (i - start, start), key=lambda r: r[0]), None
    return best[1] * n


def main():
    sr, total, bad = 24000, 0, 0
    for here in sys.argv[1:]:
        tts = os.path.join(here, "tts")
        book = json.load(open(os.path.join(tts, "voice.json"), encoding="utf-8"))
        for name, line in book["lines"].items():
            raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", os.path.join(tts, name + ".m4a"), "-f", "s16le", "-ar", str(sr), "-ac", "1", "-"],
                                 capture_output=True, check=True).stdout
            x, words, i = np.frombuffer(raw, np.int16) / 32768, line["words"], 0
            for sent in [s for s in re.split(r"(?<=[.!?])(?<!\.\.\.)\s+", line["text"].strip()) if s]:
                j = i + len(sent.split())
                piece = x[int(words[i][0] * sr): int((words[j][0] + 0.1) * sr) if j < len(words) else len(x)]
                if j < len(words):
                    tail = int((words[j - 1][0] - words[i][0]) * sr)         # the last word on, up to the next sentence
                    piece = piece[: tail + first_silence(piece[tail:], sr)]
                e = ending(piece, sr, sent)
                total += 1
                if e > CUT:
                    bad += 1
                    print(f"{os.path.basename(here.rstrip('/'))}  {name}  {words[j - 1][1]:.1f}s  {e:.0f} dB  {sent}")
                i = j
    print(f"{bad} of {total} sentences may be cut off")


if __name__ == "__main__":
    main()
