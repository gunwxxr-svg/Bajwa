#!/usr/bin/env python3
"""Accelerating HEARTBEAT (dhak... dhak...) -> abrupt STOP on Ego -> calm PIANO on Solution -> 1s silence!"""
from __future__ import annotations
import json, re, subprocess, sys
from pathlib import Path
import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 48000
GAIN_DB = -12.0
ROOT = Path(__file__).resolve().parents[3]
STORY = sys.argv[1] if len(sys.argv) > 1 else 'mind-enemies-full-hi'

tl = (ROOT / f'src/videos/{STORY}/timeline.ts').read_text(encoding='utf-8')
SHOT = json.loads(re.search(r'SHOT_REAL[^=]*=\s*(\{.*?\});', tl).group(1))
WORDS = json.loads(re.search(r'WORDS_REAL[^=]*=\s*(\[.*?\]);', tl, re.S).group(1))
END = float(WORDS[-1][2]) + 1.05 if WORDS else 98.0
DUR = END + 0.55
N = int(DUR * SR)

T_TWIST = float(SHOT.get('twist') or 4.0)
T_GREED = float(SHOT.get('greed') or 16.0)
T_FEAR = float(SHOT.get('fear') or 34.0)
T_EGO = float(SHOT.get('ego') or 52.0)
T_SOL = float(SHOT.get('solution') or 68.0)
T_CTA = float(SHOT.get('cta') or 84.0)
T_SILENCE = float(WORDS[-1][2]) if WORDS else END - 1.05

lp = lambda x, f, o=2: signal.lfilter(*signal.butter(o, f / (SR / 2), 'low'), x)

def add(buf, x, t):
    i = int(t * SR); n = min(len(x), N - i)
    if n > 0 and i >= 0: buf[i : i + n] += x[:n]

def thump(f0: float, dur: float, amp: float) -> np.ndarray:
    t = np.arange(int(dur * SR)) / SR
    sig = np.sin(2 * np.pi * (f0 * np.exp(-t * 14) + 34) * t) * np.exp(-t * 18)
    na = max(1, int(0.008 * SR)); sig[:na] *= np.linspace(0, 1, na)
    return lp(sig, 220) * amp

def hb_pair(amp: float) -> np.ndarray:
    return np.concatenate([thump(64, 0.22, amp), np.zeros(int(0.17 * SR)), thump(52, 0.20, 0.68 * amp)])

def piano_note(midi: int, dur: float, amp: float) -> np.ndarray:
    t = np.arange(int(dur * SR)) / SR
    f = 440.0 * (2.0 ** ((midi - 69) / 12.0))
    sig = (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t) * np.exp(-t * 2.5) + 0.1 * np.sin(6 * np.pi * f * t) * np.exp(-t * 4.0))
    env = np.minimum(1.0, t / 0.015) * np.exp(-t * 1.45)
    return lp(sig * env, 2400) * amp

bed = np.zeros(N)
t = 0.05
# Accelerating heartbeat from Hook -> Twist -> Greed -> Fear -> Ego (STOPS abruptly at T_SOL!)
while t < T_SOL - 0.3:
    if t < T_TWIST: bpm, amp = 62.0, 0.72
    elif t < T_GREED: bpm, amp = 78.0, 0.82
    elif t < T_FEAR: bpm, amp = 92.0, 0.90
    elif t < T_EGO: bpm, amp = 108.0, 0.96
    else: bpm, amp = 128.0, 1.05
    add(bed, hb_pair(amp), t)
    t += 60.0 / bpm

# Deep atmospheric drone through tension acts
if T_SOL > 0.5:
    td = np.arange(int(T_SOL * SR)) / SR
    drone = (np.sin(2 * np.pi * 55 * td) + 0.35 * np.sin(2 * np.pi * 82.4 * td)) * 0.11
    denv = np.minimum(1.0, np.minimum(td, np.maximum(0.01, T_SOL - td)) / 0.7)
    add(bed, lp(drone * denv, 220), 0.0)

# Gentle calm PIANO progression starting at Solution -> fades smoothly BEFORE 1s silence!
PIANO_SEQ = [60, 64, 67, 72, 62, 65, 69, 74, 57, 60, 64, 69, 55, 59, 62, 67]
tp = T_SOL + 0.15
pi = 0
while tp < max(T_SOL + 1.0, T_SILENCE - 0.6):
    amp = 0.24 if tp < T_CTA else 0.15
    add(bed, piano_note(PIANO_SEQ[pi % len(PIANO_SEQ)], 2.1, amp), tp)
    if pi % 4 == 0:
        add(bed, piano_note(PIANO_SEQ[pi % len(PIANO_SEQ)] - 12, 3.0, amp * 0.55), tp)
    tp += 1.05
    pi += 1

# Enforce clean 1.0-second total silence right after last word (before final tick in sfx.py)
is0 = min(N, int(T_SILENCE * SR))
fade_n = min(is0, int(0.35 * SR))
bed[is0 - fade_n : is0] *= np.linspace(1.0, 0.0, fade_n)
bed[is0:] = 0.0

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
print(f'HEARTBEAT+PIANO READY: {out_wav} ({DUR:.2f}s)')
