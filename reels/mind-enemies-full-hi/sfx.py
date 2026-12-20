#!/usr/bin/env python3
"""Dhamaka booms, dhak pulse, SL alert, calm chime, and final tick after 1s silence!"""
from __future__ import annotations
import json, re, sys, wave
from pathlib import Path
import numpy as np
from scipy import signal

SR = 48000
ROOT = Path(__file__).resolve().parents[3]
STORY = sys.argv[1] if len(sys.argv) > 1 else 'mind-enemies-full-hi'

tl = (ROOT / f'src/videos/{STORY}/timeline.ts').read_text(encoding='utf-8')
SHOT = json.loads(re.search(r'SHOT_REAL[^=]*=\s*(\{.*?\});', tl).group(1))
WORDS = json.loads(re.search(r'WORDS_REAL[^=]*=\s*(\[.*?\]);', tl, re.S).group(1))

def read_wav(p: Path) -> np.ndarray:
    with wave.open(str(p), 'rb') as f:
        x = np.frombuffer(f.readframes(f.getnframes()), np.int16).astype(np.float64) / 32768.0
        return x.reshape(-1, f.getnchannels())

rng = np.random.default_rng(909)
def make_dhamaka():
    n = int(0.6 * SR); t = np.arange(n) / SR
    sub = np.sin(2 * np.pi * (38 + 145 * np.exp(-t * 20)) * t) * np.exp(-t * 7.0)
    boom = signal.lfilter(*signal.butter(2, 620 / (SR / 2), 'low'), rng.standard_normal(n)) * np.exp(-t * 8.5)
    s = sub * 0.85 + boom * 0.45
    return s / max(1e-6, float(np.abs(s).max()))

def make_dhak():
    n = int(0.3 * SR); t = np.arange(n) / SR
    s = np.sin(2 * np.pi * (55 + 90 * np.exp(-t * 28)) * t) * np.exp(-t * 14)
    return s / max(1e-6, float(np.abs(s).max()))

def make_alert():
    n = int(0.34 * SR); t = np.arange(n) / SR
    s = (np.sin(2 * np.pi * 520 * t) + 0.45 * np.sin(2 * np.pi * 780 * t)) * np.exp(-t * 12)
    return s / max(1e-6, float(np.abs(s).max()))

def make_chime():
    n = int(0.8 * SR); s = np.zeros(n)
    for idx, f in enumerate((523.25, 659.25, 783.99)):
        off = int(idx * 0.11 * SR); m = n - off; t = np.arange(m) / SR
        s[off:] += np.sin(2 * np.pi * f * t) * np.exp(-t * 4.2) * np.minimum(1.0, t / 0.01)
    return s / max(1e-6, float(np.abs(s).max()))

def make_tick():
    n = int(0.055 * SR); t = np.arange(n) / SR
    s = (np.sin(2 * np.pi * 1760 * t) + 0.3 * np.sin(2 * np.pi * 3520 * t)) * np.exp(-t * 110)
    return s / max(1e-6, float(np.abs(s).max()))

bed = read_wav(ROOT / f'public/{STORY}/bed.wav')
N = len(bed); fx = np.zeros(N, dtype=np.float64)

ev = []
if 'greed' in SHOT: ev.append((float(SHOT['greed']), make_dhamaka(), -9.0))
if 'fear' in SHOT: ev.append((float(SHOT['fear']), make_dhak(), -9.5))
if 'ego' in SHOT:
    ev.append((float(SHOT['ego']), make_dhamaka(), -8.5))
    ev.append((float(SHOT['ego']) + 0.12, make_alert(), -12.5))
if 'solution' in SHOT: ev.append((float(SHOT['solution']), make_chime(), -13.5))
if WORDS:
    t_tick = min((N / SR) - 0.12, float(WORDS[-1][2]) + 0.95)
    ev.append((t_tick, make_tick(), -15.0))

for t_ev, samp, db in ev:
    i0 = int(t_ev * SR)
    if 0 <= i0 < N:
        n = min(len(samp), N - i0)
        fx[i0 : i0 + n] += samp[:n] * (10.0 ** (db / 20.0))

out = bed + fx[:, None]
peak = float(np.abs(out).max())
if peak > 0.94: out *= 0.94 / peak

out_wav = ROOT / f'public/{STORY}/bed_sfx.wav'
with wave.open(str(out_wav), 'wb') as f:
    f.setnchannels(out.shape[1]); f.setsampwidth(2); f.setframerate(SR)
    f.writeframes((out * 32767).astype(np.int16).tobytes())
print(f'SFX READY: {out_wav} ({len(ev)} hits, peak={float(np.abs(out).max()):.3f})')
