#!/usr/bin/env python3
"""Procedural accelerating HEARTBEAT (dhak... dhak...) bed with calm fade + 1s final silence!"""
from __future__ import annotations
import json, re, subprocess, sys
from pathlib import Path
import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 48000
GAIN_DB = -12.0
ROOT = Path(__file__).resolve().parents[3]
STORY = sys.argv[1] if len(sys.argv) > 1 else 'three-enemies-en'

tl = (ROOT / f'src/videos/{STORY}/timeline.ts').read_text(encoding='utf-8')
SHOT = json.loads(re.search(r'SHOT_REAL[^=]*=\s*(\{.*?\});', tl).group(1))
WORDS = json.loads(re.search(r'WORDS_REAL[^=]*=\s*(\[.*?\]);', tl, re.S).group(1))
END = float(WORDS[-1][2]) + 0.90 if WORDS else 42.0
DUR = END + 0.55
N = int(DUR * SR)

T_TWIST = float(SHOT.get('twist') or 3.5)
T_GREED = float(SHOT.get('greed') or 10.0)
T_SOL = float(SHOT.get('solution') or END * 0.58)
T_CTA = float(SHOT.get('cta') or END * 0.80)

def lp(x, f, o=2):
    return signal.lfilter(*signal.butter(o, f / (SR / 2), 'low'), x)

def add(buf, x, t):
    i = int(t * SR); n = min(len(x), N - i)
    if n > 0 and i >= 0: buf[i : i + n] += x[:n]

def thump(f0: float, dur: float, amp: float) -> np.ndarray:
    t = np.arange(int(dur * SR)) / SR
    sig = np.sin(2 * np.pi * (f0 * np.exp(-t * 14) + 34) * t) * np.exp(-t * 18)
    na = max(1, int(0.008 * SR)); sig[:na] *= np.linspace(0, 1, na)
    return lp(sig, 220) * amp

def heartbeat_pair(amp: float = 1.0) -> np.ndarray:
    lub = thump(64, 0.22, 1.0 * amp)
    dub = thump(52, 0.20, 0.68 * amp)
    gap = np.zeros(int(0.18 * SR))
    return np.concatenate([lub, gap, dub])

bed = np.zeros(N)
t = 0.05
# Heartbeat accelerates through hook -> twist -> greed/fear/ego, softens on solution, SILENT for CTA end!
while t < T_CTA:
    if t < T_TWIST:
        bpm, amp = 64.0, 0.72
    elif t < T_GREED:
        bpm, amp = 82.0, 0.84
    elif t < T_SOL:
        bpm, amp = 114.0, 1.0
    else:
        bpm, amp = 62.0, 0.38
    add(bed, heartbeat_pair(amp), t)
    t += 60.0 / bpm

# Subtle calm warm pad ONLY during solution
if T_CTA > T_SOL:
    tp = np.arange(int((T_CTA - T_SOL) * SR)) / SR
    pad = (np.sin(2 * np.pi * 196 * tp) + 0.6 * np.sin(2 * np.pi * 246.9 * tp) + 0.5 * np.sin(2 * np.pi * 293.7 * tp))
    env = np.minimum(1.0, np.minimum(tp, np.maximum(0.01, (T_CTA - T_SOL) - tp)) / 0.8)
    add(bed, lp(pad * env, 900) * 0.14, T_SOL)

# Deep dark atmospheric drone under tension acts
drone_len = max(0.2, T_SOL)
td = np.arange(int(drone_len * SR)) / SR
drone = (np.sin(2 * np.pi * 55 * td) + 0.4 * np.sin(2 * np.pi * 82.4 * td)) * 0.12
denv = np.minimum(1.0, np.minimum(td, np.maximum(0.01, drone_len - td)) / 0.7)
add(bed, lp(drone * denv, 220), 0.0)

# Complete 1-second silence right before the end (tick added in sfx.py)
bed /= np.abs(bed).max() + 1e-9

voice_wav = ROOT / f'public/{STORY}/voice.wav'
if voice_wav.is_file():
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(voice_wav), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    v = np.frombuffer(raw, dtype=np.float32).astype(np.float64)
    lev = np.zeros(N); lev[: min(N, len(v))] = np.abs(v[:N])
    lev = signal.lfilter([1 - 0.9993], [1, -0.9993], lev)
    lev /= np.percentile(lev, 95) + 1e-9
    bed *= 1.0 - (1.0 - 10.0 ** (-6.5 / 20.0)) * np.clip(lev * 1.4, 0.0, 1.0)

st = np.stack([bed * 0.96, bed], 1)
st *= 10.0 ** (GAIN_DB / 20.0) / (np.abs(st).max() + 1e-12)
out_wav = ROOT / f'public/{STORY}/bed.wav'
out_wav.parent.mkdir(parents=True, exist_ok=True)
wavfile.write(out_wav, SR, (st * 32767).astype(np.int16))
print(f'HEARTBEAT MUSIC READY: {out_wav} ({DUR:.2f}s)')
