#!/usr/bin/env python3
"""Build a warm, velvety CC0 arcade fusion sample pack from sgossner/VCSL + sgossner/VSCO-2-CE.
Uses Soft Mallets Vibraphone, Soft Marimba, Ocarina, Soft TX81Z FM Piano (vl1), Kalimba, Folk Harp,
6-zone Solo Contrabass Pizzicato, and warm acoustic kit. Trims silence, verifies pitched MIDI
fundamentals cleanly, high-passes cymbals/shaker/hats cleanly, encodes mono 24kHz AAC (.m4a),
and writes workshop/three/vcsl-arcade-pack.js.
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

# (out_id, repo_base, repo_path, max_dur_sec, kind, lo_hz, hi_hz)
SPECS = [
    # Vibraphone — Soft Mallets (v1, 5 zones: dreamy Mario Kart / Casiopea velvet)
    ("vibes_c3",   VCSL, "Idiophones/Struck Idiophones/Vibraphone/Soft Mallets/Vibes_soft_C3_v1_rr2_Main.wav", 1.35, "pitched", 110.0, 290.0),
    ("vibes_e3",   VCSL, "Idiophones/Struck Idiophones/Vibraphone/Soft Mallets/Vibes_soft_E3_v1_rr2_Main.wav", 1.30, "pitched", 140.0, 360.0),
    ("vibes_b3",   VCSL, "Idiophones/Struck Idiophones/Vibraphone/Soft Mallets/Vibes_soft_B3_v1_rr1_Main.wav", 1.25, "pitched", 210.0, 540.0),
    ("vibes_f4",   VCSL, "Idiophones/Struck Idiophones/Vibraphone/Soft Mallets/Vibes_soft_F4_v1_rr1_Main.wav", 1.20, "pitched", 310.0, 780.0),
    ("vibes_c5",   VCSL, "Idiophones/Struck Idiophones/Vibraphone/Soft Mallets/Vibes_soft_C5_v1_rr1_Main.wav", 1.15, "pitched", 460.0, 1150.0),

    # Marimba — Soft Mallets (soft_01, 4 zones: warm woody Animal Crossing / Yoshi bounce)
    ("marimba_g2", VCSL, "Idiophones/Struck Idiophones/Marimba/Marimba_hit_Outrigger_G2_soft_01.wav", 0.90, "pitched", 140.0, 260.0),
    ("marimba_f3", VCSL, "Idiophones/Struck Idiophones/Marimba/Marimba_hit_Outrigger_F3_soft_01.wav", 0.85, "pitched", 260.0, 440.0),
    ("marimba_c4", VCSL, "Idiophones/Struck Idiophones/Marimba/Marimba_hit_Outrigger_C4_soft_01.wav", 0.80, "pitched", 400.0, 660.0),
    ("marimba_g4", VCSL, "Idiophones/Struck Idiophones/Marimba/Marimba_hit_Outrigger_G4_soft_01.wav", 0.75, "pitched", 600.0, 960.0),

    # TX81Z FM Piano — Soft vl1 layer (4 zones covering MIDI 48..72: warm 90s Rhodes electric piano cushion)
    ("fmp_c3",     VCSL, "Electrophones/TX81Z/FM Piano/FMPiano_C3_vl1.wav",  1.30, "pitched", 100.0, 170.0),
    ("fmp_gs3",    VCSL, "Electrophones/TX81Z/FM Piano/FMPiano_G#3_vl1.wav", 1.25, "pitched", 160.0, 260.0),
    ("fmp_e4",     VCSL, "Electrophones/TX81Z/FM Piano/FMPiano_E4_vl1.wav",  1.20, "pitched", 250.0, 420.0),
    ("fmp_c5",     VCSL, "Electrophones/TX81Z/FM Piano/FMPiano_C5_vl1.wav",  1.10, "pitched", 400.0, 680.0),

    # Ocarina, Typical — Sustains (3 zones: warm breathy Zelda / Pilotwings lead)
    ("ocarina_a3",  VCSL, "Aerophones/Edge-blown Aerophones/Ocarina, Typical/Sustains/Sus/StdOcarina_Sus_A3.wav",  1.25, "pitched", 360.0, 520.0),
    ("ocarina_d4",  VCSL, "Aerophones/Edge-blown Aerophones/Ocarina, Typical/Sustains/Sus/StdOcarina_Sus_D4.wav",  1.20, "pitched", 480.0, 720.0),
    ("ocarina_gs4", VCSL, "Aerophones/Edge-blown Aerophones/Ocarina, Typical/Sustains/Sus/StdOcarina_Sus_G#4.wav", 1.15, "pitched", 680.0, 1020.0),

    # Kenyan Kalimba (3 zones: warm organic pluck)
    ("kalimba_fs3", VCSL, "Idiophones/Plucked Idiophones/Kalimba, Kenya/Mbira6_Normal_MainSpirit_F#3_k10_vl3_rr2.wav", 1.05, "pitched", 300.0, 440.0),
    ("kalimba_cs4", VCSL, "Idiophones/Plucked Idiophones/Kalimba, Kenya/Mbira6_Normal_MainSpirit_C#4_k2_vl3_rr2.wav",  1.00, "pitched", 460.0, 660.0),
    ("kalimba_a4",  VCSL, "Idiophones/Plucked Idiophones/Kalimba, Kenya/Mbira6_Normal_MainSpirit_A4_k1_vl3_rr2.wav",   0.95, "pitched", 700.0, 1020.0),

    # Folk Harp (2 zones: gentle breakdown sparkle)
    ("harp_c4",  VCSL, "Chordophones/Composite Chordophones/Folk Harp/EWHarp_Normal_C4_v2_RR1.wav",  1.20, "pitched", 450.0, 600.0),
    ("harp_as4", VCSL, "Chordophones/Composite Chordophones/Folk Harp/EWHarp_Normal_A#4_v2_RR1.wav", 1.15, "pitched", 800.0, 1080.0),

    # VSCO-2-CE Solo Contrabass Pizzicato (6 zones: smooth & buttery low end)
    ("bass_fs1", VSCO, "Strings/Solo Contrabass/Pizz/BKCtbss_Pizz_F#0_v1_rr1.wav", 1.15, "pitched", 38.0,  62.0),
    ("bass_c2",  VSCO, "Strings/Solo Contrabass/Pizz/BKCtbss_Pizz_C1_v1_rr1.wav",  1.10, "pitched", 52.0,  82.0),
    ("bass_e2",  VSCO, "Strings/Solo Contrabass/Pizz/BKCtbss_Pizz_E1_v1_rr1.wav",  1.05, "pitched", 68.0, 105.0),
    ("bass_a2",  VSCO, "Strings/Solo Contrabass/Pizz/BKCtbss_Pizz_A1_v1_rr1.wav",  1.00, "pitched", 92.0, 145.0),
    ("bass_e3",  VSCO, "Strings/Solo Contrabass/Pizz/BKCtbss_Pizz_E2_v1_rr1.wav",  0.95, "pitched", 135.0, 210.0),
    ("bass_b3",  VSCO, "Strings/Solo Contrabass/Pizz/BKCtbss_Pizz_B2_v1_rr1.wav",  0.90, "pitched", 200.0, 310.0),

    # Warm Velvet 11-piece Kit (VCSL) — zero harsh clap/cowbell/crack-snare
    ("kick",    VCSL, "Membranophones/Struck Membranophones/Bass Drum 1/BDrumNew_hit_v2_rr1_Sum.wav",        0.36, "drum", 0, 0),
    ("snare",   VCSL, "Membranophones/Struck Membranophones/Snare Drum, Modern 2/Snare3M_HitSN_v2_rr1_Mid.wav", 0.30, "drum", 0, 0),
    ("rim",     VCSL, "Membranophones/Struck Membranophones/Snare Drum, Modern 2/Snare3M_Xstick_v2_rr1_Mid.wav", 0.20, "drum", 0, 0),
    ("shaker",  VCSL, "Idiophones/Struck Idiophones/Shaker, Small/Mid_ShakerDouble_Down_rr1.wav",            0.22, "drum", 0, 0),
    ("hat",     VCSL, "Idiophones/Struck Idiophones/Hi-Hat Cymbal/HiHat_HitC_v1_rr1_Mid.wav",                0.20, "drum", 0, 0),
    ("hatOpen", VCSL, "Idiophones/Struck Idiophones/Hi-Hat Cymbal/HiHat_HitO_rr1_Mid.wav",                   0.38, "drum", 0, 0),
    ("ride",    VCSL, "Idiophones/Struck Idiophones/Suspended Cymbal 1/susCymb1_hit_stick_pp1.wav",          0.48, "drum", 0, 0),
    ("tomHi",   VCSL, "Membranophones/Struck Membranophones/Bongos/BongoH_Hit1_v2_rr1_Mid.wav",              0.24, "drum", 0, 0),
    ("tomLo",   VCSL, "Membranophones/Struck Membranophones/Bongos/BongoL_Hit1_v2_rr1_Mid.wav",              0.26, "drum", 0, 0),
    ("floor",   VCSL, "Membranophones/Struck Membranophones/Frame Drum/HDrumL_Hit_v2_rr1_Sum.wav",           0.34, "drum", 0, 0),
    ("wood",    VCSL, "Idiophones/Struck Idiophones/Woodblock/wood_click_mp.wav",                            0.16, "drum", 0, 0),
]


def download(base, rel, dest):
    if os.path.exists(dest) and os.path.getsize(dest) > 500:
        return dest
    url = base + urllib.parse.quote(rel)
    req = urllib.request.Request(url, headers={"User-Agent": "angelio-vcsl-warm-arcade/1.0"})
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
        fc = 1800.0 if sid == "ride" else 1200.0
        freqs = np.fft.rfftfreq(len(x), 1.0 / sr)
        hp = np.where(freqs < fc, (freqs / fc) ** 3, 1.0).astype(np.float32)
        x = np.fft.irfft(np.fft.rfft(x) * hp, n=len(x)).astype(np.float32)
    elif sid in ("snare", "rim", "wood"):
        fc = 300.0 if sid == "wood" else 160.0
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
    for sid, base, rel, max_dur, kind, lo_hz, hi_hz in SPECS:
        # Reuse already-cached vcsl-raw/{sid}.wav when exact basename matches, else arc2_{sid}.wav
        reuse_p = os.path.join(RAW_DIR, f"{sid}.wav")
        arc_p = os.path.join(RAW_DIR, f"arc2_{sid}.wav")
        raw_path = reuse_p if os.path.exists(reuse_p) and os.path.getsize(reuse_p) > 500 else arc_p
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
        print(f"  {sid:12s}  dur={len(y)/sr:.2f}s  {sz:5d} B  {pitch_str}  <- {rel.split('/')[-1]}")

    pack = {
        "license": "CC0 1.0 Universal (Versilian Studios VCSL & VSCO-2-CE)",
        "totalBytes": total_bytes,
        "samples": samples,
    }
    js = (
        "// Warm velvety CC0 arcade sample pack built from Versilian Studios VCSL & VSCO-2-CE.\n"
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
