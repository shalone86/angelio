#!/usr/bin/env python3
"""Build a tiny CC0 acoustic sample pack from sgossner/VCSL + sgossner/VSCO-2-CE.
Downloads only the selected WAVs to scratch, trims leading silence and length,
normalizes, verifies pitched MIDI fundamentals via autocorrelation, encodes
mono 24kHz AAC (.m4a), and writes workshop/three/vcsl-pack.js.
"""
import base64
import io
import json
import math
import os
import subprocess
import sys
import urllib.parse
import urllib.request
import wave
import numpy as np

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
RAW_DIR = "/Users/shalone/.gemini/antigravity/brain/03311b7c-95ef-43bf-9774-84bf1b4657a1/scratch/vcsl-raw"
OUT_M4A = os.path.join(ROOT, "workshop", "three", "samples")
OUT_JS = os.path.join(ROOT, "workshop", "three", "vcsl-pack.js")

os.makedirs(RAW_DIR, exist_ok=True)
os.makedirs(OUT_M4A, exist_ok=True)

VCSL = "https://raw.githubusercontent.com/sgossner/VCSL/master/"
VSCO = "https://raw.githubusercontent.com/sgossner/VSCO-2-CE/master/"

# (out_id, repo_base, repo_path, max_dur_sec, kind)
# For pitched instruments, we will verify actual fundamental MIDI with pitch detection!
SPECS = [
    # Warm Upright Piano (Knight Upright, soft vl1 layer, spaced 6 semitones -> covers MIDI 49..79 at max ±3st shift)
    ("piano_cs2", VCSL, "Chordophones/Zithers/Upright Piano, Knight/Sustains/Player_vl1_rr1_C#2.wav", 2.2, "pitched"),
    ("piano_g2",  VCSL, "Chordophones/Zithers/Upright Piano, Knight/Sustains/Player_vl1_rr1_G2.wav",  2.2, "pitched"),
    ("piano_cs3", VCSL, "Chordophones/Zithers/Upright Piano, Knight/Sustains/Player_vl1_rr1_C#3.wav", 2.1, "pitched"),
    ("piano_g3",  VCSL, "Chordophones/Zithers/Upright Piano, Knight/Sustains/Player_vl1_rr1_G3.wav",  2.0, "pitched"),
    ("piano_cs4", VCSL, "Chordophones/Zithers/Upright Piano, Knight/Sustains/Player_vl1_rr1_C#4.wav", 1.9, "pitched"),
    ("piano_g4",  VCSL, "Chordophones/Zithers/Upright Piano, Knight/Sustains/Player_vl1_rr1_G4.wav",  1.8, "pitched"),

    # Solo Upright Contrabass Pizzicato (VSCO-2-CE, 6 zones covering MIDI 30..59 at max ±3st shift)
    ("bass_fs1", VSCO, "Strings/Solo Contrabass/Pizz/BKCtbss_Pizz_F#0_v1_rr1.wav", 1.4,  "pitched"),
    ("bass_c2",  VSCO, "Strings/Solo Contrabass/Pizz/BKCtbss_Pizz_C1_v1_rr1.wav",  1.35, "pitched"),
    ("bass_e2",  VSCO, "Strings/Solo Contrabass/Pizz/BKCtbss_Pizz_E1_v1_rr1.wav",  1.25, "pitched"),
    ("bass_a2",  VSCO, "Strings/Solo Contrabass/Pizz/BKCtbss_Pizz_A1_v1_rr1.wav",  1.2,  "pitched"),
    ("bass_e3",  VSCO, "Strings/Solo Contrabass/Pizz/BKCtbss_Pizz_E2_v1_rr1.wav",  1.15, "pitched"),
    ("bass_b3",  VSCO, "Strings/Solo Contrabass/Pizz/BKCtbss_Pizz_B2_v1_rr1.wav",  1.05, "pitched"),

    # Kenyan Kalimba (VCSL)
    ("kalimba_fs3", VCSL, "Idiophones/Plucked Idiophones/Kalimba, Kenya/Mbira6_Normal_MainSpirit_F#3_k10_vl3_rr2.wav", 1.4, "pitched"),
    ("kalimba_cs4", VCSL, "Idiophones/Plucked Idiophones/Kalimba, Kenya/Mbira6_Normal_MainSpirit_C#4_k2_vl3_rr2.wav",  1.3, "pitched"),
    ("kalimba_a4",  VCSL, "Idiophones/Plucked Idiophones/Kalimba, Kenya/Mbira6_Normal_MainSpirit_A4_k1_vl3_rr2.wav",   1.2, "pitched"),

    # Folk Harp (VCSL, sparkle accents)
    ("harp_c3",  VCSL, "Chordophones/Composite Chordophones/Folk Harp/EWHarp_Normal_C3_v2_RR1.wav",  1.8, "pitched"),
    ("harp_c4",  VCSL, "Chordophones/Composite Chordophones/Folk Harp/EWHarp_Normal_C4_v2_RR1.wav",  1.7, "pitched"),
    ("harp_as4", VCSL, "Chordophones/Composite Chordophones/Folk Harp/EWHarp_Normal_A#4_v2_RR1.wav", 1.6, "pitched"),

    # Acoustic Percussion One-Shots (VCSL, 12-piece kit for rich drum solos)
    ("kick",    VCSL, "Membranophones/Struck Membranophones/Bass Drum 1/BDrumNew_hit_v2_rr1_Sum.wav",       0.42, "drum"),
    ("snare",   VCSL, "Membranophones/Struck Membranophones/Snare Drum, Modern 2/Snare3M_HitSN_v2_rr1_Mid.wav", 0.36, "drum"),
    ("rim",     VCSL, "Membranophones/Struck Membranophones/Snare Drum, Modern 2/Snare3M_Xstick_v2_rr1_Mid.wav", 0.22, "drum"),
    ("shaker",  VCSL, "Idiophones/Struck Idiophones/Shaker, Small/Mid_ShakerDouble_Down_rr1.wav",           0.26, "drum"),
    ("hat",     VCSL, "Idiophones/Struck Idiophones/Hi-Hat Cymbal/HiHat_HitC_v1_rr1_Mid.wav",               0.24, "drum"),
    ("hatOpen", VCSL, "Idiophones/Struck Idiophones/Hi-Hat Cymbal/HiHat_HitO_rr1_Mid.wav",                  0.42, "drum"),
    ("ride",    VCSL, "Idiophones/Struck Idiophones/Suspended Cymbal 1/susCymb1_hit_stick_pp1.wav",         0.55, "drum"),
    ("bell",    VCSL, "Idiophones/Struck Idiophones/Suspended Cymbal 1/susCymb1_hit_bell_pp1.wav",          0.50, "drum"),
    ("tomHi",   VCSL, "Membranophones/Struck Membranophones/Bongos/BongoH_Hit1_v2_rr1_Mid.wav",             0.25, "drum"),
    ("tomLo",   VCSL, "Membranophones/Struck Membranophones/Bongos/BongoL_Hit1_v2_rr1_Mid.wav",             0.28, "drum"),
    ("floor",   VCSL, "Membranophones/Struck Membranophones/Frame Drum/HDrumL_Hit_v2_rr1_Sum.wav",          0.36, "drum"),
    ("wood",    VCSL, "Idiophones/Struck Idiophones/Woodblock/wood_click_mp.wav",                           0.18, "drum"),
]


def download(base, rel, dest):
    if os.path.exists(dest) and os.path.getsize(dest) > 500:
        return dest
    url = base + urllib.parse.quote(rel)
    req = urllib.request.Request(url, headers={"User-Agent": "angelio-vcsl-pack/1.0"})
    with urllib.request.urlopen(req, timeout=45) as r:
        data = r.read()
    with open(dest, "wb") as f:
        f.write(data)
    return dest


def load_mono_24k(wav_path):
    raw = subprocess.check_output([
        "ffmpeg", "-v", "error", "-i", wav_path,
        "-ac", "1", "-ar", "24000", "-f", "wav", "-acodec", "pcm_s16le", "pipe:1"
    ])
    with wave.open(io.BytesIO(raw)) as w:
        x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768.0
    return x, 24000


def detect_pitch_midi(x, sr, min_hz=38.0, max_hz=1200.0):
    # Skip initial 60ms attack transient and analyze up to 0.5s
    seg = x[int(sr * 0.06): int(sr * 0.65)]
    if len(seg) < 1024:
        seg = x
    seg = seg - np.mean(seg)
    win = np.hanning(len(seg))
    s = seg * win
    nfft = 1 << (len(s) * 2 - 1).bit_length()
    spec = np.fft.rfft(s, n=nfft)
    ac = np.fft.irfft(spec * np.conj(spec))[:len(s)]
    if ac[0] <= 1e-9:
        return None, None
    ac = ac / ac[0]
    min_lag = max(2, int(sr / max_hz))
    max_lag = min(len(ac) - 2, int(sr / min_hz))
    # First strong local maximum >= 0.72 of global max (avoids octave/subharmonic confusion)
    sub = ac[min_lag:max_lag]
    gmax = float(np.max(sub))
    best_lag = min_lag + int(np.argmax(sub))
    for i in range(1, len(sub) - 1):
        if sub[i] > sub[i - 1] and sub[i] >= sub[i + 1] and sub[i] >= 0.80 * gmax:
            best_lag = min_lag + i
            break
    # Parabolic interpolation around best_lag
    if 0 < best_lag < len(ac) - 1:
        y0, y1, y2 = ac[best_lag - 1], ac[best_lag], ac[best_lag + 1]
        denom = (y0 - 2 * y1 + y2)
        delta = 0.5 * (y0 - y2) / denom if abs(denom) > 1e-12 else 0.0
        best_lag = best_lag + max(-0.5, min(0.5, delta))
    hz = sr / best_lag
    midi = 69.0 + 12.0 * math.log2(hz / 440.0)
    return hz, midi


def process_sample(x, sr, max_dur, kind, sid=""):
    if sid in ("ride", "bell", "hat", "hatOpen", "shaker"):
        # Clean sub-bass / handling thumps so cymbals sparkle with 0 rumble
        fc = 1800.0 if sid in ("ride", "bell") else 1200.0
        freqs = np.fft.rfftfreq(len(x), 1.0 / sr)
        spec = np.fft.rfft(x)
        hp = np.where(freqs < fc, (freqs / fc) ** 3, 1.0).astype(np.float32)
        x = np.fft.irfft(spec * hp, n=len(x)).astype(np.float32)
    elif sid in ("snare", "rim", "wood"):
        fc = 300.0 if sid == "wood" else 160.0
        freqs = np.fft.rfftfreq(len(x), 1.0 / sr)
        spec = np.fft.rfft(x)
        hp = np.where(freqs < fc, (freqs / fc) ** 2, 1.0).astype(np.float32)
        x = np.fft.irfft(spec * hp, n=len(x)).astype(np.float32)

    peak = float(np.max(np.abs(x)))
    if peak < 1e-6:
        return x
    thr = peak * (0.006 if kind == "pitched" else 0.008)
    idx = np.nonzero(np.abs(x) > thr)[0]
    start = max(0, int(idx[0]) - int(0.002 * sr)) if len(idx) else 0
    end = min(len(x), start + int(max_dur * sr))
    y = x[start:end].copy()
    # Gentle 1.5ms fade-in if needed
    fin = min(len(y), int(0.0015 * sr))
    if fin > 1 and start > 0:
        y[:fin] *= np.linspace(0.0, 1.0, fin, dtype=np.float32)
    # Trim trailing dead air on sustained sounds then apply cosine fadeout
    fade_n = min(len(y) // 3, int((0.08 if kind == "pitched" else 0.035) * sr))
    if fade_n > 2:
        t = np.linspace(0.0, math.pi, fade_n, dtype=np.float32)
        y[-fade_n:] *= 0.5 * (1.0 + np.cos(t))
    p2 = float(np.max(np.abs(y)))
    if p2 > 1e-6:
        y = y * (0.84 / p2)
    return y


def encode_m4a(y, sr, dest_m4a):
    pcm = (np.clip(y, -1.0, 1.0) * 32767.0).astype(np.int16)
    tmp_wav = dest_m4a + ".wav"
    with wave.open(tmp_wav, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(pcm.tobytes())
    subprocess.run([
        "ffmpeg", "-y", "-v", "error", "-i", tmp_wav,
        "-c:a", "aac", "-b:a", "48k", "-ar", str(sr), "-movflags", "+faststart", dest_m4a
    ], check=True)
    os.remove(tmp_wav)


def main():
    samples = {}
    total_bytes = 0
    for sid, base, rel, max_dur, kind in SPECS:
        raw_path = os.path.join(RAW_DIR, f"{sid}.wav")
        download(base, rel, raw_path)
        x, sr = load_mono_24k(raw_path)
        y = process_sample(x, sr, max_dur, kind, sid)
        hz, midi = (None, None)
        if kind == "pitched":
            hz, midi = detect_pitch_midi(y, sr)
        m4a_path = os.path.join(OUT_M4A, f"{sid}.m4a")
        encode_m4a(y, sr, m4a_path)
        sz = os.path.getsize(m4a_path)
        total_bytes += sz
        b64 = base64.b64encode(open(m4a_path, "rb").read()).decode("ascii")
        entry = {"b64": b64, "bytes": sz}
        if midi is not None:
            entry["midi"] = round(midi, 3)
            entry["hz"] = round(hz, 2)
        samples[sid] = entry
        pitch_str = f"midi={midi:.2f} ({hz:.1f} Hz)" if midi else "unpitched"
        print(f"  {sid:12s}  dur={len(y)/sr:.2f}s  {sz:5d} B  {pitch_str}  <- {rel.split('/')[-1]}")

    pack = {
        "license": "CC0 1.0 Universal (Versilian Studios VCSL & VSCO-2-CE)",
        "totalBytes": total_bytes,
        "samples": samples,
    }
    js = (
        "// Tiny CC0 acoustic sample pack built from Versilian Studios VCSL & VSCO-2-CE.\n"
        "// Generated by workshop/three/music-test/build-vcsl-pack.py\n"
        "(function (root) {\n"
        f"  root.VcslPack = {json.dumps(pack)};\n"
        '})(typeof window !== "undefined" ? window : globalThis);\n'
    )
    with open(OUT_JS, "w", encoding="utf-8") as f:
        f.write(js)
    print(f"\nTotal M4A pack size: {total_bytes / 1024:.1f} KB ({total_bytes} bytes)")
    print(f"Wrote: {OUT_JS}")


if __name__ == "__main__":
    main()
