#!/usr/bin/env python3
"""Heavy thuds on hook + every sign, calm chime on solution, and final tick after 1s silence!"""
from __future__ import annotations
import json, re, sys, wave
from pathlib import Path
import numpy as np
from scipy import signal

SR = 48000; ROOT = Path(__file__).resolve().parents[3]
STORY = sys.argv[1] if len(sys.argv) > 1 else 'ego-3signs-en'
tl = (ROOT / f'src/videos/{STORY}/timeline.ts').read_text(encoding='utf-8')
SHOT = json.loads(re.search(r'SHOT_REAL[^=]*=\s*(\{.*?\});', tl).group(1))
WORDS = json.loads(re.search(r'WORDS_REAL[^=]*=\s*(\[.*?\]);', tl, re.S).group(1))

def read_wav(p):
    with wave.open(str(p), 'rb') as f:
        return (np.frombuffer(f.readframes(f.getnframes()), np.int16).astype(np.float64) / 32768.0).reshape(-1, f.getnchannels())

rng = np.random.default_rng(1212)
def thud():
    n = int(0.55 * SR); t = np.arange(n) / SR
    sub = np.sin(2 * np.pi * (36 + 135 * np.exp(-t * 22)) * t) * np.exp(-t * 8.0)
    nz = signal.lfilter(*signal.butter(2, 520 / (SR / 2), 'low'), rng.standard_normal(n)) * np.exp(-t * 10.0)
    s = sub * 0.85 + nz * 0.4; return s / max(1e-6, float(np.abs(s).max()))

def tick():
    n = int(0.055 * SR); t = np.arange(n) / SR
    s = (np.sin(2 * np.pi * 1760 * t) + 0.3 * np.sin(2 * np.pi * 3520 * t)) * np.exp(-t * 110)
    return s / max(1e-6, float(np.abs(s).max()))

def chime():
    n = int(0.8 * SR); s = np.zeros(n)
    for idx, f in enumerate((523.25, 659.25, 783.99)):
        off = int(idx * 0.11 * SR); m = n - off; t = np.arange(m) / SR
        s[off:] += np.sin(2 * np.pi * f * t) * np.exp(-t * 4.2) * np.minimum(1.0, t / 0.01)
    return s / max(1e-6, float(np.abs(s).max()))

bed = read_wav(ROOT / f'public/{STORY}/bed.wav'); N = len(bed); fx = np.zeros(N)
ev = [(float(SHOT['hook']), thud(), -9.0)] if 'hook' in SHOT else []
for sh in ('sign1', 'sign2', 'sign3'):
    if sh in SHOT: ev.append((float(SHOT[sh]), thud(), -9.5))
if 'solution' in SHOT: ev.append((float(SHOT['solution']), chime(), -14.0))
if WORDS: ev.append((min((N / SR) - 0.12, float(WORDS[-1][2]) + 0.95), tick(), -15.0))

for t_ev, samp, db in ev:
    i0 = int(t_ev * SR)
    if 0 <= i0 < N:
        n = min(len(samp), N - i0); fx[i0 : i0 + n] += samp[:n] * (10.0 ** (db / 20.0))

out = bed + fx[:, None]; pk = float(np.abs(out).max())
if pk > 0.94: out *= 0.94 / pk
op = ROOT / f'public/{STORY}/bed_sfx.wav'
with wave.open(str(op), 'wb') as f:
    f.setnchannels(out.shape[1]); f.setsampwidth(2); f.setframerate(SR)
    f.writeframes((out * 32767).astype(np.int16).tobytes())
print(f'SFX READY: {op} ({len(ev)} hits)')
