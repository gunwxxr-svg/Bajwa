#!/usr/bin/env python3
"""Custom procedural wind, saw-spark, cable groan, and bridge-snap SFX mixer (zero external samples)."""
from __future__ import annotations

import json
import re
import sys
import wave
from pathlib import Path

import numpy as np
from scipy import signal

SR = 48000
STORY = sys.argv[1] if len(sys.argv) > 1 else 'why-perfect-bridges-hi'

_cands = [Path(__file__).resolve().parents[3], Path(__file__).resolve().parents[1], Path.cwd()]
ROOT = next((c for c in _cands if (c / f'src/videos/{STORY}/timeline.ts').is_file()), Path(__file__).resolve().parents[3])

tl = (ROOT / f'src/videos/{STORY}/timeline.ts').read_text(encoding='utf-8')
SHOT = json.loads(re.search(r'SHOT_REAL[^=]*=\s*(\{.*?\});', tl).group(1))
WORDS = json.loads(re.search(r'WORDS_REAL[^=]*=\s*(\[.*?\]);', tl, re.S).group(1))
keys_path = ROOT / f'data/{STORY}/keys.json'
KEYS_DOC = json.loads(keys_path.read_text(encoding='utf-8')) if keys_path.is_file() else {'keys': [], 'kicks': []}


def read_wav(p: Path) -> np.ndarray:
    with wave.open(str(p), 'rb') as f:
        x = np.frombuffer(f.readframes(f.getnframes()), np.int16).astype(np.float64) / 32768.0
        return x.reshape(-1, f.getnchannels())


rng = np.random.default_rng(42)


def make_swish(dur: float = 0.24, bright: float = 1.0) -> np.ndarray:
    n = int(dur * SR)
    t = np.arange(n) / SR
    b, a = signal.butter(2, [380 * bright / (SR / 2), min(0.92, 2800 * bright / (SR / 2))], 'band')
    f = signal.lfilter(b, a, rng.standard_normal(n))
    s = f * (np.sin(np.pi * t / dur) ** 1.6)
    return s / max(1e-6, float(np.abs(s).max()))


def make_saw_buzz(dur: float = 1.1) -> np.ndarray:
    n = int(dur * SR)
    t = np.arange(n) / SR
    whine = np.sin(2 * np.pi * (420 + 18 * np.sin(2 * np.pi * 11 * t)) * t)
    grit = signal.lfilter(*signal.butter(2, [1400 / (SR / 2), 4800 / (SR / 2)], 'band'), rng.standard_normal(n))
    e = np.minimum(1.0, t / 0.08) * np.minimum(1.0, (dur - t) / 0.22)
    s = (whine * 0.28 + grit * 0.72) * e
    return s / max(1e-6, float(np.abs(s).max()))


def make_whistle(dur: float = 1.8) -> np.ndarray:
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = 680 + 160 * np.sin(2 * np.pi * 0.55 * t)
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR)
    air = signal.lfilter(*signal.butter(2, [550 / (SR / 2), 1450 / (SR / 2)], 'band'), rng.standard_normal(n))
    e = np.sin(np.pi * t / dur) ** 1.2
    s = (tone * 0.35 + air * 0.65) * e
    return s / max(1e-6, float(np.abs(s).max()))


def make_groan(dur: float = 2.0) -> np.ndarray:
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = 78 + 14 * np.sin(2 * np.pi * 1.1 * t)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.5 * np.sin(2 * np.pi * np.cumsum(f * 2.03) / SR)
    s = signal.lfilter(*signal.butter(2, 420 / (SR / 2), 'low'), s) * np.sin(np.pi * t / dur)
    return s / max(1e-6, float(np.abs(s).max()))


def make_snap_boom() -> np.ndarray:
    dur = 1.4
    n = int(dur * SR)
    t = np.arange(n) / SR
    crack = signal.lfilter(*signal.butter(2, 1900 / (SR / 2), 'high'), rng.standard_normal(n)) * np.exp(-t * 28)
    rumble = np.sin(2 * np.pi * (38 + 85 * np.exp(-t * 14)) * t) * np.exp(-t * 2.6)
    s = crack * 0.72 + rumble * 0.85
    return s / max(1e-6, float(np.abs(s).max()))


def make_punch() -> np.ndarray:
    n = int(0.28 * SR)
    t = np.arange(n) / SR
    sub = np.sin(2 * np.pi * (46 + 115 * np.exp(-t * 36)) * t) * np.exp(-t * 14)
    snap = signal.lfilter(*signal.butter(2, 1600 / (SR / 2), 'low'), rng.standard_normal(n)) * np.exp(-t * 55)
    s = sub * 0.8 + snap * 0.35
    return s / max(1e-6, float(np.abs(s).max()))


bed_path = ROOT / f'public/{STORY}/bed.wav'
bed = read_wav(bed_path)
N = len(bed)
fx = np.zeros(N, dtype=np.float64)

# Gentle canyon wind ambience floor swelling in autumn/storm
t_all = np.arange(N) / SR
t_aut = float(SHOT.get('autumn', 30.0))
t_storm = float(SHOT.get('sail', 40.0))
t_snap = float(SHOT.get('snap', 50.0))
wind_gain = np.where(t_all < t_aut, 0.008, np.where(t_all < t_storm, 0.022, np.where(t_all < t_snap + 3.0, 0.048, 0.01)))
wind_noise = signal.lfilter(*signal.butter(2, [180 / (SR / 2), 920 / (SR / 2)], 'band'), rng.standard_normal(N))
wind_noise /= max(1e-6, float(np.sqrt(np.mean(wind_noise ** 2))))
fx += wind_noise * wind_gain

ev: list[tuple[float, np.ndarray, float]] = []

# Camera cut & move swishes
takes = KEYS_DOC.get('keys', [])
for tk in takes[1:]:
    t_cut = float(tk['keys'][0]['t'])
    ev.append((max(0.0, t_cut - 0.1), make_swish(0.22, 1.1), -19.0))
for tk in takes:
    for kk in tk.get('keys', [])[1:]:
        if kk.get('move'):
            t_mv = float(kk['t']) - 0.1
            ev.append((max(0.0, t_mv), make_swish(0.26, 0.9), -27.0))

# Story-specific physics SFX
ev.append((0.15, make_saw_buzz(1.1), -18.0))
if 'rival' in SHOT:
    ev.append((float(SHOT['rival']) + 2.4, make_whistle(1.9), -20.5))
if 'autumn' in SHOT:
    ev.append((float(SHOT['autumn']) + 0.6, make_whistle(2.1), -19.0))
if 'sail' in SHOT:
    ev.append((float(SHOT['sail']) + 0.8, make_groan(2.2), -15.5))
if 'snap' in SHOT:
    ev.append((float(SHOT['snap']) + 0.6, make_snap_boom(), -8.5))

for q in KEYS_DOC.get('kicks', []):
    ev.append((float(q['t']), make_punch(), -10.5))

for t_ev, samp, db in ev:
    i0 = int(t_ev * SR)
    if i0 < 0 or i0 >= N:
        continue
    n = min(len(samp), N - i0)
    fx[i0 : i0 + n] += samp[:n] * (10.0 ** (db / 20.0))

out = bed + fx[:, None]
peak = float(np.abs(out).max())
if peak > 0.94:
    out *= 0.94 / peak

out_wav = ROOT / f'public/{STORY}/bed_sfx.wav'
with wave.open(str(out_wav), 'wb') as f:
    f.setnchannels(out.shape[1])
    f.setsampwidth(2)
    f.setframerate(SR)
    f.writeframes((out * 32767).astype(np.int16).tobytes())

print(f'SFX READY: {out_wav} ({len(ev)} hits, peak={float(np.abs(out).max()):.3f})')
