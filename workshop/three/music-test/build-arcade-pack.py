#!/usr/bin/env python3
"""Build a tiny CC0 retro arcade sample pack from sgossner/VCSL + sgossner/VSCO-2-CE.
Downloads only selected WAVs to scratch, trims leading silence and length, normalizes,
verifies pitched MIDI fundamentals via windowed autocorrelation, high-passes bright
percussion cleanly, encodes mono 24kHz AAC (.m4a), and writes workshop/three/vcsl-arcade-pack.js.
"""
import base64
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

# (out_id, repo_base, repo_path, max_dur_sec, kind, search_min_hz, search_max_hz)
SPECS = [
    # TX81Z Clavisynth (1987 FM synth bass & snappy arcade lead) — 6 zones
    ("clavi_c1",  VCSL, "Electrophones/TX81Z/Clavisynth/Clavisynth_C1_vl2.wav",  1.10, "pitched",  28.0,   95.0),
    ("clavi_gs1", VCSL, "Electrophones/TX81Z/Clavisynth/Clavisynth_G#1_vl2.wav", 1.10, "pitched",  40.0,  130.0),
    ("clavi_e2",  VCSL, "Electrophones/TX81Z/Clavisynth/Clavisynth_E2_vl2.wav",  1.10, "pitched",  65.0,  210.0),
    ("clavi_c3",  VCSL, "Electrophones/TX81Z/Clavisynth/Clavisynth_C3_vl2.wav",  1.10, "pitched", 105.0,  330.0),
    ("clavi_gs3", VCSL, "Electrophones/TX81Z/Clavisynth/Clavisynth_G#3_vl2.wav", 1.00, "pitched", 165.0,  520.0),
    ("clavi_e4",  VCSL, "Electrophones/TX81Z/Clavisynth/Clavisynth_E4_vl2.wav",  1.00, "pitched", 260.0,  840.0),

    # TX81Z FM Piano (glassy 90s J-Fusion Rhodes/FM stabs & shimmer chords) — 5 zones
    ("fmp_c2",    VCSL, "Electrophones/TX81Z/FM Piano/FMPiano_C2_vl2.wav",       1.50, "pitched",  52.0,  170.0),
    ("fmp_gs2",   VCSL, "Electrophones/TX81Z/FM Piano/FMPiano_G#2_vl2.wav",      1.50, "pitched",  82.0,  260.0),
    ("fmp_e3",    VCSL, "Electrophones/TX81Z/FM Piano/FMPiano_E3_vl2.wav",       1.40, "pitched", 130.0,  415.0),
    ("fmp_c4",    VCSL, "Electrophones/TX81Z/FM Piano/FMPiano_C4_vl2.wav",       1.30, "pitched", 210.0,  660.0),
    ("fmp_gs4",   VCSL, "Electrophones/TX81Z/FM Piano/FMPiano_G#4_vl2.wav",      1.20, "pitched", 330.0, 1050.0),

    # VCSL Marimba (SNES / Nintendo voxel lead & bounce) — 4 zones
    ("marimba_g2", VCSL, "Idiophones/Struck Idiophones/Marimba/Marimba_hit_Outrigger_G2_med_01.wav", 0.90, "pitched",  75.0, 245.0),
    ("marimba_f3", VCSL, "Idiophones/Struck Idiophones/Marimba/Marimba_hit_Outrigger_F3_med_01.wav", 0.85, "pitched", 135.0, 440.0),
    ("marimba_c4", VCSL, "Idiophones/Struck Idiophones/Marimba/Marimba_hit_Outrigger_C4_med_01.wav", 0.80, "pitched", 205.0, 660.0),
    ("marimba_g4", VCSL, "Idiophones/Struck Idiophones/Marimba/Marimba_hit_Outrigger_G4_med_01.wav", 0.75, "pitched", 310.0, 990.0),

    # VCSL Glockenspiel (arcade chime & breakdown sparkle) — 3 zones
    ("glock_g4",  VCSL, "Idiophones/Struck Idiophones/Glockenspiel/glock_medium_G4_01.wav", 1.20, "pitched",  730.0,  840.0),
    ("glock_c5",  VCSL, "Idiophones/Struck Idiophones/Glockenspiel/glock_medium_C5_01.wav", 1.10, "pitched",  980.0, 1120.0),
    ("glock_g5",  VCSL, "Idiophones/Struck Idiophones/Glockenspiel/glock_medium_G5_01.wav", 1.00, "pitched", 1450.0, 1680.0),

    # VCSL Flemish Harpsichord (SNES voxel comping) — 3 zones
    ("harpsi_cs3", VCSL, "Chordophones/Zithers/Harpsichord, Flemish/Sustains/High/HarpsiRH_High_Far_C#3_rr1.wav", 1.20, "pitched", 110.0, 350.0),
    ("harpsi_a3",  VCSL, "Chordophones/Zithers/Harpsichord, Flemish/Sustains/High/HarpsiRH_High_Far_A3_rr2.wav",  1.10, "pitched", 175.0, 560.0),
    ("harpsi_e4",  VCSL, "Chordophones/Zithers/Harpsichord, Flemish/Sustains/High/HarpsiRH_High_Far_E4_rr1.wav",  1.00, "pitched", 260.0, 840.0),

    # VCSL Saxello Non-Vibrato (90s Japanese Jazz Fusion soprano-sax lead solo!) — 3 zones
    ("sax_d3",    VCSL, "Aerophones/Reed Aerophones/Saxello/Non-Vibrato/BrettSaxello_SusNV_MainSpirit_D3_vl2_rr2.wav",  1.40, "pitched", 115.0, 370.0),
    ("sax_as3",   VCSL, "Aerophones/Reed Aerophones/Saxello/Non-Vibrato/BrettSaxello_SusNV_MainSpirit_A#3_vl2_rr2.wav", 1.30, "pitched", 185.0, 590.0),
    ("sax_fs4",   VCSL, "Aerophones/Reed Aerophones/Saxello/Non-Vibrato/BrettSaxello_SusNV_MainSpirit_F#4_vl2_rr2.wav", 1.20, "pitched", 295.0, 940.0),

    # VSCO-2-CE Solo Contrabass Pizzicato (reuses cached WAVs) — 4 zones
    ("bass_c2",   VSCO, "Strings/Solo Contrabass/Pizz/BKCtbss_Pizz_C1_v1_rr1.wav", 1.20, "pitched",  52.0,  90.0),
    ("bass_e2",   VSCO, "Strings/Solo Contrabass/Pizz/BKCtbss_Pizz_E1_v1_rr1.wav", 1.10, "pitched",  66.0, 110.0),
    ("bass_a2",   VSCO, "Strings/Solo Contrabass/Pizz/BKCtbss_Pizz_A1_v1_rr1.wav", 1.05, "pitched",  88.0, 150.0),
    ("bass_e3",   VSCO, "Strings/Solo Contrabass/Pizz/BKCtbss_Pizz_E2_v1_rr1.wav", 1.00, "pitched", 130.0, 220.0),

    # 10-piece Punchy Arcade Fusion Drum Kit (VCSL)
    ("kick",    VCSL, "Membranophones/Struck Membranophones/Bass Drum 1/BDrumNew_hit_v2_rr1_Sum.wav",        0.36, "drum", 0, 0),
    ("snare",   VCSL, "Membranophones/Struck Membranophones/Snare Drum, Modern 1/Snare2_HitSN_v5_rr1_Mid.wav", 0.30, "drum", 0, 0),
    ("clap",    VCSL, "Idiophones/Struck Idiophones/Claps/Clap_rr1.wav",                                     0.24, "drum", 0, 0),
    ("hat",     VCSL, "Idiophones/Struck Idiophones/Hi-Hat Cymbal/HiHat_HitC_v1_rr1_Mid.wav",                0.20, "drum", 0, 0),
    ("hatOpen", VCSL, "Idiophones/Struck Idiophones/Hi-Hat Cymbal/HiHat_HitO_rr1_Mid.wav",                   0.38, "drum", 0, 0),
    ("ride",    VCSL, "Idiophones/Struck Idiophones/Suspended Cymbal 1/susCymb1_hit_stick_pp1.wav",          0.48, "drum", 0, 0),
    ("tomHi",   VCSL, "Membranophones/Struck Membranophones/Tom 1/Stick/TomH_HitS_v3_rr1_Mid.wav",           0.28, "drum", 0, 0),
    ("tomLo",   VCSL, "Membranophones/Struck Membranophones/Tom 2/Stick/TomL_HitS_v3_rr1_Mid.wav",           0.32, "drum", 0, 0),
    ("cowbell", VCSL, "Idiophones/Struck Idiophones/Cowbells/Cowbell1_Normal_v2_rr1_Mid.wav",               0.24, "drum", 0, 0),
    ("shaker",  VCSL, "Idiophones/Struck Idiophones/Shaker, Small/Mid_ShakerDouble_Down_rr1.wav",            0.22, "drum", 0, 0),
]


def download(base, rel, dest):
    if os.path.exists(dest) and os.path.getsize(dest) > 500:
        return dest
    url = base + urllib.parse.quote(rel)
    req = urllib.request.Request(url, headers={"User-Agent": "angelio-vcsl-arcade-pack/1.0"})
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
    seg = x[int(sr * 0.10): int(sr * 0.68)]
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
    elif sid in ("clap", "cowbell", "snare"):
        fc = 500.0 if sid in ("clap", "cowbell") else 160.0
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
    samples = {}
    total_bytes = 0
    for sid, base, rel, max_dur, kind, lo_hz, hi_hz in SPECS:
        raw_path = os.path.join(RAW_DIR, f"arc_{sid}.wav")
        download(base, rel, raw_path)
        x, sr = load_mono_24k(raw_path)
        y = process_sample(x, sr, max_dur, kind, sid)
        hz, midi = (None, None)
        if kind == "pitched":
            if sid.startswith("glock_"):
                seg = y[int(sr * 0.12): int(sr * 0.72)]
                sp = np.abs(np.fft.rfft(seg * np.hanning(len(seg)), n=65536))
                fr = np.fft.rfftfreq(65536, 1.0 / sr)
                mask = (fr >= lo_hz) & (fr <= hi_hz)
                hz = float(fr[mask][int(np.argmax(sp[mask]))])
                midi = 69.0 + 12.0 * math.log2(hz / 440.0)
            else:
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
        "// Tiny CC0 retro arcade sample pack built from Versilian Studios VCSL & VSCO-2-CE.\n"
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
