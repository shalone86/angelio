#!/usr/bin/env python3
"""Build a Pop / Jazz / Hip-Hop Studio Band sample pack (~37 tiny mono 24kHz AAC files):
- Drums: FreePats MuldjordKit (dry studio kick, snare, ghost snare, cross-stick, hats, ride, 3 toms) [CC-BY 4.0]
- Band: FreePats Jazz Electric Guitar, Spanish Nylon Guitar, Yamaha RBX Electric Bass [CC0 1.0]
- Keys/Horns/Perc: VCSL Knight Upright Piano, Contrabass Pizz, Harmon Trumpet, Jazz Flute, Shakers/Wood/Bongos [CC0 1.0]
Writes workshop/three/samples-arcade/*.m4a and workshop/three/vcsl-arcade-pack.js.
"""
import base64
import glob
import io
import json
import math
import os
import subprocess
import urllib.parse
import urllib.request
import wave
import numpy as np

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
RAW_DIR = "/Users/shalone/.gemini/antigravity/brain/03311b7c-95ef-43bf-9774-84bf1b4657a1/scratch/vcsl-raw"
OUT_M4A = os.path.join(ROOT, "workshop", "three", "samples-arcade")
OUT_JS = os.path.join(ROOT, "workshop", "three", "vcsl-arcade-pack.js")

os.makedirs(RAW_DIR, exist_ok=True)
os.makedirs(OUT_M4A, exist_ok=True)

VCSL = "https://raw.githubusercontent.com/sgossner/VCSL/master/"
VSCO = "https://raw.githubusercontent.com/sgossner/VSCO-2-CE/master/"
MULD = "https://raw.githubusercontent.com/freepats/muldjordkit/main/"
JGTR = "https://raw.githubusercontent.com/freepats/electric-guitar-FSBS-jazz/main/"
NGTR = "https://raw.githubusercontent.com/freepats/spanish-classical-guitar/main/"
EBAS = "https://raw.githubusercontent.com/freepats/electric-bass-YR/main/"

# (out_id, repo_base, repo_path, max_dur_sec, kind, lo_hz, hi_hz, cache_alias)
SPECS = [
    # FreePats MuldjordKit (Real Dry Studio Drum Kit) — 10 pieces
    ("kick",      MULD, "samples/KdrumL/23-KdrumL.flac",        0.36, "drum", 0, 0, None),
    ("snare",     MULD, "samples/Snare1/53-Snare.flac",         0.32, "drum", 0, 0, None),
    ("snareSoft", MULD, "samples/Snare1/39-Snare.flac",         0.26, "drum", 0, 0, None),
    ("rim",       MULD, "samples/SnareRest1/10-SnareRest.flac", 0.22, "drum", 0, 0, None),
    ("hat",       MULD, "samples/HihatClosed/18-HihatClosed.flac", 0.20, "drum", 0, 0, None),
    ("hatOpen",   MULD, "samples/HihatOpen/18-HihatOpen.flac",  0.40, "drum", 0, 0, None),
    ("ride",      MULD, "samples/RideR/5-RideR.flac",           0.50, "drum", 0, 0, None),
    ("tomHi",     MULD, "samples/Tom1/6-Tom1.flac",             0.30, "drum", 0, 0, None),
    ("tomMid",    MULD, "samples/Tom2/8-Tom2.flac",             0.32, "drum", 0, 0, None),
    ("tomFloor",  MULD, "samples/Tom4/13-Tom4.flac",            0.38, "drum", 0, 0, None),

    # VCSL Hand Percussion (for Percussion Break, cached)
    ("shaker",  VCSL, "Idiophones/Struck Idiophones/Shaker, Small/Mid_ShakerDouble_Down_rr1.wav", 0.22, "drum", 0, 0, "shaker.wav"),
    ("wood",    VCSL, "Idiophones/Struck Idiophones/Woodblock/wood_click_mp.wav",                0.16, "drum", 0, 0, "wood.wav"),
    ("bongoHi", VCSL, "Membranophones/Struck Membranophones/Bongos/BongoH_Hit1_v2_rr1_Mid.wav",  0.22, "drum", 0, 0, "tomHi.wav"),
    ("bongoLo", VCSL, "Membranophones/Struck Membranophones/Bongos/BongoL_Hit1_v2_rr1_Mid.wav",  0.25, "drum", 0, 0, "tomLo.wav"),

    # FreePats Clean Jazz Electric Guitar (4 zones)
    ("jguitar_c3", JGTR, "samples/bridge/C3_s2_soft_01.flac", 1.15, "pitched", 105.0,  290.0, None),
    ("jguitar_g3", JGTR, "samples/bridge/G3_s4_soft_01.flac", 1.10, "pitched", 160.0,  430.0, None),
    ("jguitar_e4", JGTR, "samples/bridge/E4_s6_01.flac",      1.05, "pitched", 260.0,  700.0, None),
    ("jguitar_b4", JGTR, "samples/bridge/B4_s6_01.flac",      1.00, "pitched", 390.0, 1020.0, None),

    # FreePats Spanish Classical Nylon Guitar (4 zones)
    ("nguitar_c3", NGTR, "samples/C3.flac", 1.15, "pitched", 105.0, 290.0, None),
    ("nguitar_g3", NGTR, "samples/G3.flac", 1.10, "pitched", 160.0, 430.0, None),
    ("nguitar_d4", NGTR, "samples/D4.flac", 1.05, "pitched", 230.0, 620.0, None),
    ("nguitar_a4", NGTR, "samples/A4.flac", 1.00, "pitched", 350.0, 920.0, None),

    # FreePats Yamaha RBX Fingered Electric Bass (4 zones)
    ("ebass_e", EBAS, "samples/finger/E.flac", 1.10, "pitched", 34.0,  90.0, None),
    ("ebass_a", EBAS, "samples/finger/A.flac", 1.05, "pitched", 46.0, 125.0, None),
    ("ebass_d", EBAS, "samples/finger/D.flac", 1.00, "pitched", 62.0, 165.0, None),
    ("ebass_g", EBAS, "samples/finger/G.flac", 0.95, "pitched", 82.0, 220.0, None),

    # VCSL Knight Upright Piano (vl1, 5 zones, cached — MIDI 49..73)
    ("piano_cs2", VCSL, "Chordophones/Zithers/Upright Piano, Knight/Sustains/Player_vl1_rr1_C#2.wav", 1.35, "pitched", 110.0, 280.0, "piano_cs2.wav"),
    ("piano_g2",  VCSL, "Chordophones/Zithers/Upright Piano, Knight/Sustains/Player_vl1_rr1_G2.wav",  1.35, "pitched", 160.0, 400.0, "piano_g2.wav"),
    ("piano_cs3", VCSL, "Chordophones/Zithers/Upright Piano, Knight/Sustains/Player_vl1_rr1_C#3.wav", 1.30, "pitched", 220.0, 560.0, "piano_cs3.wav"),
    ("piano_g3",  VCSL, "Chordophones/Zithers/Upright Piano, Knight/Sustains/Player_vl1_rr1_G3.wav",  1.25, "pitched", 320.0, 800.0, "piano_g3.wav"),
    ("piano_cs4", VCSL, "Chordophones/Zithers/Upright Piano, Knight/Sustains/Player_vl1_rr1_C#4.wav", 1.20, "pitched", 440.0, 1120.0, "piano_cs4.wav"),

    # VSCO-2-CE Solo Contrabass Pizzicato (4 zones, cached)
    ("ubass_c2", VSCO, "Strings/Solo Contrabass/Pizz/BKCtbss_Pizz_C1_v1_rr1.wav", 1.10, "pitched",  52.0,  82.0, "bass_c2.wav"),
    ("ubass_e2", VSCO, "Strings/Solo Contrabass/Pizz/BKCtbss_Pizz_E1_v1_rr1.wav", 1.05, "pitched",  68.0, 105.0, "bass_e2.wav"),
    ("ubass_a2", VSCO, "Strings/Solo Contrabass/Pizz/BKCtbss_Pizz_A1_v1_rr1.wav", 1.00, "pitched",  92.0, 145.0, "bass_a2.wav"),
    ("ubass_e3", VSCO, "Strings/Solo Contrabass/Pizz/BKCtbss_Pizz_E2_v1_rr1.wav", 0.95, "pitched", 135.0, 210.0, "bass_e3.wav"),

    # VSCO-2-CE Harmon-Muted Jazz Trumpet (3 zones)
    ("trumpet_ds3", VSCO, "Brass/Trumpet/harmonM-sus/Sum_SHTrumpet_harmonM-sus_D#3_v1_rr1.wav", 1.20, "pitched", 250.0,  640.0, None),
    ("trumpet_as3", VSCO, "Brass/Trumpet/harmonM-sus/Sum_SHTrumpet_harmonM-sus_A#3_v1_rr1.wav", 1.15, "pitched", 380.0,  960.0, None),
    ("trumpet_f4",  VSCO, "Brass/Trumpet/harmonM-sus/Sum_SHTrumpet_harmonM-sus_F4_v1_rr1.wav",  1.10, "pitched", 560.0, 1420.0, None),

    # VSCO-2-CE Warm Jazz Flute (3 zones)
    ("flute_c4", VSCO, "Woodwinds/Flute/susvib/LDFlute_susvib_C4_v1_1.wav", 1.20, "pitched", 220.0,  560.0, None),
    ("flute_a4", VSCO, "Woodwinds/Flute/susvib/LDFlute_susvib_A4_v1_1.wav", 1.15, "pitched", 360.0,  920.0, None),
    ("flute_e5", VSCO, "Woodwinds/Flute/susvib/LDFlute_susvib_E5_v1_1.wav", 1.10, "pitched", 540.0, 1380.0, None),
]


def download(base, rel, dest):
    if os.path.exists(dest) and os.path.getsize(dest) > 500:
        return dest
    url = base + urllib.parse.quote(rel)
    req = urllib.request.Request(url, headers={"User-Agent": "angelio-studio-band-pack/1.0"})
    with urllib.request.urlopen(req, timeout=45) as r:
        data = r.read()
    with open(dest, "wb") as f:
        f.write(data)
    return dest


def load_mono_24k(audio_path):
    raw = subprocess.check_output([
        "ffmpeg", "-v", "error", "-i", audio_path,
        "-ac", "1", "-ar", "24000", "-f", "wav", "-acodec", "pcm_s16le", "pipe:1"
    ])
    with wave.open(io.BytesIO(raw)) as w:
        x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768.0
    return x, 24000


def detect_pitch_midi(x, sr, min_hz, max_hz):
    seg = x[int(sr * 0.08): int(sr * 0.65)]
    if len(seg) < 1024:
        seg = x
    seg = seg - np.mean(seg)
    s = seg * np.hanning(len(seg))
    nfft = 1 << (len(s) * 2 - 1).bit_length()
    spec = np.fft.rfft(s, n=nfft)
    ac = np.fft.irfft(spec * np.conj(spec))[:len(s)]
    if ac[0] <= 1e-9:
        return None, None
    ac = ac / ac[0]
    min_lag = max(2, int(sr / max_hz))
    max_lag = min(len(ac) - 2, int(sr / min_hz))
    sub = ac[min_lag:max_lag]
    gmax = float(np.max(sub))
    best_lag = min_lag + int(np.argmax(sub))
    for i in range(1, len(sub) - 1):
        if sub[i] > sub[i - 1] and sub[i] >= sub[i + 1] and sub[i] >= 0.80 * gmax:
            best_lag = min_lag + i
            break
    if 0 < best_lag < len(ac) - 1:
        y0, y1, y2 = ac[best_lag - 1], ac[best_lag], ac[best_lag + 1]
        denom = (y0 - 2 * y1 + y2)
        delta = 0.5 * (y0 - y2) / denom if abs(denom) > 1e-12 else 0.0
        best_lag = best_lag + max(-0.5, min(0.5, delta))
    hz = sr / best_lag
    midi = 69.0 + 12.0 * math.log2(hz / 440.0)
    return hz, midi


def process_sample(x, sr, max_dur, kind, sid=""):
    if sid in ("ride", "hat", "hatOpen", "shaker"):
        fc = 1400.0 if sid == "ride" else 1100.0
        freqs = np.fft.rfftfreq(len(x), 1.0 / sr)
        hp = np.where(freqs < fc, (freqs / fc) ** 3, 1.0).astype(np.float32)
        x = np.fft.irfft(np.fft.rfft(x) * hp, n=len(x)).astype(np.float32)
    elif sid in ("snare", "snareSoft", "rim", "wood"):
        fc = 280.0 if sid == "wood" else 120.0
        freqs = np.fft.rfftfreq(len(x), 1.0 / sr)
        hp = np.where(freqs < fc, (freqs / fc) ** 2, 1.0).astype(np.float32)
        x = np.fft.irfft(np.fft.rfft(x) * hp, n=len(x)).astype(np.float32)

    peak = float(np.max(np.abs(x)))
    if peak < 1e-6:
        return x
    thr = peak * (0.006 if kind == "pitched" else 0.008)
    idx = np.nonzero(np.abs(x) > thr)[0]
    start = max(0, int(idx[0]) - int(0.002 * sr)) if len(idx) else 0
    end = min(len(x), start + int(max_dur * sr))
    y = x[start:end].copy()
    fin = min(len(y), int(0.0015 * sr))
    if fin > 1 and start > 0:
        y[:fin] *= np.linspace(0.0, 1.0, fin, dtype=np.float32)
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
    for old_f in glob.glob(os.path.join(OUT_M4A, "*.m4a")):
        os.remove(old_f)

    samples = {}
    total_bytes = 0
    for sid, base, rel, max_dur, kind, lo_hz, hi_hz, alias in SPECS:
        ext = rel.rsplit(".", 1)[-1]
        raw_name = alias if alias else f"band_{sid}.{ext}"
        raw_path = os.path.join(RAW_DIR, raw_name)
        download(base, rel, raw_path)
        x, sr = load_mono_24k(raw_path)
        y = process_sample(x, sr, max_dur, kind, sid)
        hz, midi = (None, None)
        if kind == "pitched":
            hz, midi = detect_pitch_midi(y, sr, lo_hz, hi_hz)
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
        print(f"  {sid:14s}  dur={len(y)/sr:.2f}s  {sz:5d} B  {pitch_str}  <- {rel.split('/')[-1]}")

    pack = {
        "license": "CC0 1.0 Universal (VCSL, VSCO-2-CE, FreePats Guitars/Bass); Drums: MuldjordKit (CC-BY 4.0, Lars Muldjord / FreePats)",
        "totalBytes": total_bytes,
        "samples": samples,
    }
    js = (
        "// Pop / Jazz / Hip-Hop Studio Band sample pack (FreePats Guitars/Bass/MuldjordKit + VSCO-2-CE/VCSL).\n"
        "// Generated by workshop/three/music-test/build-arcade-pack.py\n"
        "(function (root) {\n"
        f"  root.VcslArcadePack = {json.dumps(pack)};\n"
        '})(typeof window !== "undefined" ? window : globalThis);\n'
    )
    with open(OUT_JS, "w", encoding="utf-8") as f:
        f.write(js)
    print(f"\nTotal M4A pack size: {total_bytes / 1024:.1f} KB ({total_bytes} bytes)")
    print(f"Wrote: {OUT_JS}")


if __name__ == "__main__":
    main()
