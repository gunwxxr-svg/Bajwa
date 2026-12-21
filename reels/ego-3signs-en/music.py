#!/usr/bin/env python3
"""Heavy bass drone -> heartbeat solo on Sign 3 -> calm Piano on Solution -> 1s silence!"""
from __future__ import annotations
import json, re, subprocess, sys
from pathlib import Path
import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 48000; GAIN_DB = -12.0
ROOT = Path(__file__).resolve().parents[3]
STORY = sys.argv[1] if len(sys.argv) > 1 else 'ego-3signs-en'

tl = (ROOT / f'src/videos/{STORY}/timeline.ts').read_text(encoding='utf-8')
SHOT = json.loads(re.search(r'SHOT_REAL[^=]*=\s*(\{.*?\});', tl).group(1))
WORDS = json.loads(re.search(r'WORDS_REAL[^=]*=\s*(\[.*?\]);', tl, re.S).group(1))
END = float(WORDS[-1][2]) + 1.05 if WORDS else 96.0
DUR = END + 0.55; N = int(DUR * SR)

T_S2 = float(SHOT.get('sign2') or 38.0)
T_S3 = float(SHOT.get('sign3') or 56.0)
T_SOL = float(SHOT.get('solution') or 72.0)
T_CTA = float(SHOT.get('cta') or 86.0)
T_SIL = float(WORDS[-1][2]) if WORDS else END - 1.05

lp = lambda x, f, o=2: signal.lfilter(*signal.butter(o, f / (SR / 2), 'low'), x)
def add(buf, x, t):
    i = int(t * SR); n = min(len(x), N - i)
    if n > 0 and i >= 0: buf[i : i + n] += x[:n]

def thump(f0, dur, amp):
    t = np.arange(int(dur * SR)) / SR
    s = np.sin(2 * np.pi * (f0 * np.exp(-t * 14) + 32) * t) * np.exp(-t * 18)
    na = max(1, int(0.008 * SR)); s[:na] *= np.linspace(0, 1, na)
    return lp(s, 200) * amp

def piano(midi, dur, amp):
    t = np.arange(int(dur * SR)) / SR; f = 440.0 * (2.0 ** ((midi - 69) / 12.0))
    s = (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t) * np.exp(-t * 2.5)) * np.minimum(1.0, t / 0.015) * np.exp(-t * 1.45)
    return lp(s, 2400) * amp

bed = np.zeros(N)
# Heavy bass drone through Hook -> Setup -> Sign 1 -> Sign 2 (cuts abruptly at Sign 3!)
if T_S3 > 0.5:
    td = np.arange(int(T_S3 * SR)) / SR
    dr = (np.sin(2 * np.pi * 46 * td) + 0.45 * np.sin(2 * np.pi * 69 * td) + 0.25 * np.sin(2 * np.pi * 92 * td)) * 0.22
    denv = np.minimum(1.0, np.minimum(td, np.maximum(0.01, T_S3 - td)) / 0.6)
    add(bed, lp(dr * denv, 190), 0.0)

# Faster pulse beat during Sign 2 (Revenge Entry)
t = T_S2
while t < T_S3 - 0.1:
    add(bed, thump(62, 0.2, 0.58), t); t += 0.55

# Sign 3: Everything stops EXCEPT bare slow heartbeat!
t = T_S3 + 0.1
while t < T_SOL - 0.2:
    add(bed, np.concatenate([thump(64, 0.22, 0.85), np.zeros(int(0.17 * SR)), thump(52, 0.2, 0.58)]), t)
    t += 0.86

# Solution -> CTA: Soft calm piano fading out before 1s silence!
SEQ = [60, 64, 67, 72, 57, 60, 64, 69, 62, 65, 69, 74, 55, 59, 62, 67]
tp = T_SOL + 0.15; pi = 0
while tp < max(T_SOL + 1.0, T_SIL - 0.6):
    amp = 0.24 if tp < T_CTA else 0.15
    add(bed, piano(SEQ[pi % len(SEQ)], 2.1, amp), tp)
    tp += 1.05; pi += 1

is0 = min(N, int(T_SIL * SR)); fn = min(is0, int(0.35 * SR))
bed[is0 - fn : is0] *= np.linspace(1.0, 0.0, fn); bed[is0:] = 0.0
bed /= np.abs(bed).max() + 1e-9

vw = ROOT / f'public/{STORY}/voice.wav'
if vw.is_file():
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(vw), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    v = np.frombuffer(raw, dtype=np.float32).astype(np.float64)
    lev = np.zeros(N); lev[: min(N, len(v))] = np.abs(v[:N])
    lev = signal.lfilter([1 - 0.9993], [1, -0.9993], lev)
    lev /= np.percentile(lev, 95) + 1e-9
    bed *= 1.0 - (1.0 - 10.0 ** (-6.5 / 20.0)) * np.clip(lev * 1.4, 0.0, 1.0)

st = np.stack([bed * 0.96, bed], 1)
st *= 10.0 ** (GAIN_DB / 20.0) / (np.abs(st).max() + 1e-12)
out = ROOT / f'public/{STORY}/bed.wav'
out.parent.mkdir(parents=True, exist_ok=True)
wavfile.write(out, SR, (st * 32767).astype(np.int16))
print(f'MUSIC READY: {out} ({DUR:.2f}s)')
