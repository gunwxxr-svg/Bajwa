#!/usr/bin/env python3
"""Procedural SFX mixer for Same Chart +5K vs -5K."""
from __future__ import annotations
import json, re, sys, wave
from pathlib import Path
import numpy as np
from scipy import signal

SR = 48000
ROOT = Path(__file__).resolve().parents[3]
STORY = sys.argv[1] if len(sys.argv) > 1 else 'same-chart-en'

tl = (ROOT / f'src/videos/{STORY}/timeline.ts').read_text(encoding='utf-8')
SHOT = json.loads(re.search(r'SHOT_REAL[^=]*=\s*(\{.*?\});', tl).group(1))
keys_path = ROOT / f'data/{STORY}/keys.json'
KEYS_DOC = json.loads(keys_path.read_text(encoding='utf-8')) if keys_path.is_file() else {'keys': [], 'kicks': []}

def read_wav(p: Path) -> np.ndarray:
    with wave.open(str(p), 'rb') as f:
        x = np.frombuffer(f.readframes(f.getnframes()), np.int16).astype(np.float64) / 32768.0
        return x.reshape(-1, f.getnchannels())

rng = np.random.default_rng(5000)
def make_swish(dur=0.22, bright=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    f = signal.lfilter(*signal.butter(2, [420 * bright / (SR / 2), 2900 * bright / (SR / 2)], 'band'), rng.standard_normal(n))
    return (f * (np.sin(np.pi * t / dur) ** 1.6)) / max(1e-6, float(np.abs(f * (np.sin(np.pi * t / dur) ** 1.6)).max()))

def make_chime(notes=(784.0, 988.0, 1175.0)):
    n = int(0.66 * SR); s = np.zeros(n)
    for idx, f in enumerate(notes):
        off = int(idx * 0.1 * SR); m = n - off; t = np.arange(m) / SR
        s[off:] += (np.sin(2 * np.pi * f * t) + 0.2 * np.sin(2 * np.pi * f * 2 * t)) * np.exp(-t * 5.6) * np.minimum(1.0, t / 0.008)
    return s / max(1e-6, float(np.abs(s).max()))

def make_alert():
    n = int(0.28 * SR); t = np.arange(n) / SR
    s = (np.sin(2 * np.pi * 510 * t) + 0.42 * np.sin(2 * np.pi * 765 * t)) * np.exp(-t * 12)
    return s / max(1e-6, float(np.abs(s).max()))

def make_punch():
    n = int(0.24 * SR); t = np.arange(n) / SR
    sub = np.sin(2 * np.pi * (46 + 115 * np.exp(-t * 36)) * t) * np.exp(-t * 14)
    snap = signal.lfilter(*signal.butter(2, 1600 / (SR / 2), 'low'), rng.standard_normal(n)) * np.exp(-t * 55)
    s = sub * 0.8 + snap * 0.35
    return s / max(1e-6, float(np.abs(s).max()))

bed = read_wav(ROOT / f'public/{STORY}/bed.wav')
N = len(bed); fx = np.zeros(N, dtype=np.float64)
amb = signal.lfilter(*signal.butter(2, 650 / (SR / 2), 'low'), rng.standard_normal(N))
fx += (amb / max(1e-6, float(np.sqrt(np.mean(amb ** 2))))) * (10.0 ** (-43.0 / 20.0))

ev = []
for tk in KEYS_DOC.get('keys', [])[1:]:
    ev.append((max(0.0, float(tk['keys'][0]['t']) - 0.1), make_swish(0.22, 1.1), -19.5))
for q in KEYS_DOC.get('kicks', []):
    ev.append((float(q['t']), make_punch(), -11.5))

if 'reversal' in SHOT: ev.append((float(SHOT['reversal']), make_alert(), -13.5))
if 'truth' in SHOT: ev.append((float(SHOT['truth']), make_chime((659.0, 880.0)), -15.0))
if 'task' in SHOT: ev.append((float(SHOT['task']), make_chime((659.0, 880.0, 1047.0)), -14.5))
if 'cta' in SHOT: ev.append((float(SHOT['cta']), make_chime((784.0, 988.0, 1175.0)), -14.0))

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
