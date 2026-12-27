"""Echo for a voice in a lesson (his picks, Dec 26, 2026): `voice: { cast: { angel: { speaker: ..., fx: soft } } }`.
  soft  angels: a little room around the voice
  sky   God the Father (voice qwen:saint-john-old): the words repeat far away as they fade, in a big room
The room is made here from fading noise, always the same one, so a line sounds the same each time it is recorded."""
import numpy as np

TAIL = {"soft": 0.7, "sky": 1.7}      # seconds a line runs on when it ends with this voice


def low(x, hz, sr):
    f = np.fft.rfftfreq(len(x), 1 / sr)
    return np.fft.irfft(np.fft.rfft(x) / (1 + (f / hz) ** 2), len(x))


def room(sec, pre, hz, sr):
    n = int(sec * sr)
    r = np.random.default_rng(7).standard_normal(n) * 10 ** (-3 * np.arange(n) / sr / sec)
    r = low(r, hz, sr); r -= low(r, 180, sr); k = int(0.01 * sr); r[:k] *= np.linspace(0, 1, k)
    return np.concatenate([np.zeros(int(pre * sr)), r / np.sqrt((r ** 2).sum())])


def conv(a, b):
    n = len(a) + len(b) - 1; m = 1 << (n - 1).bit_length()
    return np.fft.irfft(np.fft.rfft(a, m) * np.fft.rfft(b, m), m)[:n]


def wet(x, sr, kind):
    """Only the echo of x (longer than x); the voice itself is added by the caller."""
    x = np.asarray(x, float)
    if kind == "soft":
        return 0.32 * conv(x, room(1.3, 0.015, 5500, sr))
    if kind != "sky":
        raise SystemExit(f"No voice fx called {kind}: soft or sky")
    out = np.zeros(len(x) + int(0.9 * sr))
    for i in (1, 2, 3):
        at = int(0.3 * sr * i); out[at:at + len(x)] += low(x, 5000 - i * 1000, sr) * 0.42 ** i
    d = out.copy(); d[:len(x)] += x
    r = 0.35 * conv(d, room(2.4, 0.03, 4000, sr)); r[:len(out)] += out
    return r


def mix(audio, sr, spots):
    """audio: the whole line; spots: [(first sample, the voice's samples, kind)]. Returns the line with its echoes, as loud as before."""
    end = len(audio)
    for at, x, kind in spots:
        end = max(end, at + len(x) + int(TAIL[kind] * sr))
    y = np.zeros(end); y[:len(audio)] = audio
    for at, x, kind in spots:
        w = wet(x, sr, kind)[:end - at]; k = min(len(w), int(0.25 * sr)); w[len(w) - k:] *= np.linspace(1, 0, k); y[at:at + len(w)] += w
    top = np.abs(y).max()
    return (y * min(1, 0.6 / max(top, 1e-9))).astype(np.float32)
