#!/usr/bin/env python3
"""Custom procedural stereo music bed for Why Perfect Bridges Collapse (zero external samples).
Curiosity minor groove -> tension pulse in autumn/storm -> triumphant payoff + seamless loop fade.
"""
from __future__ import annotations

import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 48000
GAIN_DB = -13.0
STORY = sys.argv[1] if len(sys.argv) > 1 else 'why-perfect-bridges-en'

_cands = [Path(__file__).resolve().parents[3], Path(__file__).resolve().parents[1], Path.cwd()]
ROOT = next((c for c in _cands if (c / f'src/videos/{STORY}/timeline.ts').is_file()), Path(__file__).resolve().parents[3])

tl = (ROOT / f'src/videos/{STORY}/timeline.ts').read_text(encoding='utf-8')
SHOT = json.loads(re.search(r'SHOT_REAL[^=]*=\s*(\{.*?\});', tl).group(1))
WORDS = json.loads(re.search(r'WORDS_REAL[^=]*=\s*(\[.*?\]);', tl, re.S).group(1))

END = float(WORDS[-1][2]) + 0.35 if WORDS else 58.0
DUR = END + 0.55
N = int(DUR * SR)

shot_times = sorted(float(v) for v in SHOT.values())
T_MOTIF = float(SHOT.get('race', shot_times[1] if len(shot_times) > 1 else 4.0))
T_SHIFT = float(SHOT.get('autumn', END * 0.52))
T_STORM = float(SHOT.get('sail', END * 0.72))
T_SNAP = float(SHOT.get('snap', END * 0.88))

rng = np.random.default_rng(19)


def tt(d: float) -> np.ndarray:
    return np.arange(max(0, int(d * SR))) / SR


def lp(x: np.ndarray, f: float, o: int = 2) -> np.ndarray:
    return signal.lfilter(*signal.butter(o, min(0.95, f / (SR / 2)), 'low'), x)


def hp(x: np.ndarray, f: float, o: int = 2) -> np.ndarray:
    return signal.lfilter(*signal.butter(o, max(0.001, f / (SR / 2)), 'high'), x)


def env(n: int, a: float, r: float) -> np.ndarray:
    if n <= 0:
        return np.zeros(0)
    e = np.exp(-np.linspace(0, r, n))
    na = max(1, min(n, int(a * SR)))
    e[:na] *= np.linspace(0, 1, na)
    return e


def add(buf: np.ndarray, x: np.ndarray, t: float) -> None:
    i = int(t * SR)
    n = min(len(x), N - i)
    if n > 0 and i >= 0:
        buf[i : i + n] += x[:n]


def hz(m: int) -> float:
    return 440.0 * 2.0 ** ((m - 69) / 12.0)


def kick() -> np.ndarray:
    t = tt(0.24)
    return np.sin(2 * np.pi * (48 + 72 * np.exp(-t * 28)) * t) * env(len(t), 0.002, 7.2)


def shaker() -> np.ndarray:
    n = int(0.06 * SR)
    return lp(hp(rng.standard_normal(n), 2500), 6000) * env(n, 0.006, 8.5)


def bass(m: int, d: float = 0.28) -> np.ndarray:
    t = tt(d)
    f = hz(m)
    return lp(np.sin(2 * np.pi * f * t) + 0.30 * np.sin(4 * np.pi * f * t), 820) * env(len(t), 0.005, 4.6)


def marimba(m: int, d: float = 0.28) -> np.ndarray:
    t = tt(d)
    f = hz(m)
    return lp((np.sin(2 * np.pi * f * t) + 0.28 * np.sin(4 * np.pi * f * t)) * env(len(t), 0.002, 10), 4200)


def pad(ms: list[int], d: float) -> np.ndarray:
    t = tt(d)
    if len(t) == 0:
        return t
    x = sum(np.sin(2 * np.pi * hz(m) * t + 0.32 * np.sin(2 * np.pi * 0.28 * t)) for m in ms)
    e = np.minimum(1.0, np.minimum(t, np.maximum(0.01, d - t)) / 0.45)
    return lp(x * e, 1250)


bpm = 102.0
beat = 60.0 / bpm
bar = 4 * beat
MINOR = [(45, [57, 60, 64]), (43, [55, 59, 62]), (41, [53, 57, 60]), (40, [52, 56, 59])]
TENSE = [(40, [52, 55, 59]), (38, [50, 53, 57]), (36, [48, 52, 55]), (35, [47, 50, 54])]
MAJOR = [(48, [60, 64, 67]), (43, [55, 59, 62]), (45, [57, 60, 64]), (41, [53, 57, 60])]
BASS_STEP = [0, None, 12, 0, None, 7, None, 10]
MOTIF = [76, None, 74, 72, None, 69, 72, None]
BRIGHT = [72, None, 76, 79, None, 81, 79, None]

drums, low, keys, lead = (np.zeros(N) for _ in range(4))


def groove(t0: float, t1: float, prog, motif, motif_from: float, energy: float = 1.0) -> None:
    k = 0
    while t0 + k * bar < t1 - 0.05:
        tb = t0 + k * bar
        root, ch = prog[k % 4]
        add(keys, pad(ch, min(bar, t1 - tb)) * (0.08 * energy), tb)
        for b in range(4):
            tq = tb + b * beat
            if tq >= t1:
                break
            if b in (0, 2):
                add(drums, kick() * (0.48 * energy), tq)
            add(drums, shaker() * (0.12 * energy), tq)
            add(drums, shaker() * (0.20 * energy), tq + beat / 2)
        for e, s in enumerate(BASS_STEP):
            te = tb + e * beat / 2
            if s is not None and te < t1:
                add(low, bass(root + s) * (0.36 * energy), te)
        if tb >= motif_from and k % 2 == 1:
            for e, m in enumerate(motif):
                te = tb + e * beat / 2
                if m is not None and te < t1:
                    add(lead, marimba(m) * (0.16 * energy), te)
        k += 1


groove(0.0, T_SHIFT, MINOR, MOTIF, T_MOTIF, 0.95)
groove(T_SHIFT, T_STORM, TENSE, MOTIF, T_SHIFT, 0.85)
# Rising storm pulse up to snap
if T_SNAP > T_STORM + 0.3:
    add(keys, pad([40, 47, 52], T_SNAP - T_STORM) * 0.12, T_STORM)
    kb = 0
    while T_STORM + kb * (beat * 0.75) < T_SNAP - 0.1:
        add(low, bass(33, 0.28) * 0.56, T_STORM + kb * (beat * 0.75))
        add(drums, kick() * 0.44, T_STORM + kb * (beat * 0.75))
        kb += 1
groove(T_SNAP, END, MAJOR, BRIGHT, T_SNAP, 0.9)

m = 1.0 * drums + 1.05 * low + 0.95 * keys + 0.9 * lead
m = lp(m - 0.45 * lp(m, 120), 6200)

fade = np.ones(N)
iend = min(N, int(END * SR))
fo = min(iend, int(1.1 * SR))
fade[iend - fo : iend] = np.linspace(1, 0, fo)
fade[iend:] = 0.0
m *= fade
m /= np.abs(m).max() + 1e-9

voice_wav = ROOT / f'public/{STORY}/voice.wav'
if voice_wav.is_file():
    raw = subprocess.run(
        ['ffmpeg', '-v', 'error', '-i', str(voice_wav), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'],
        capture_output=True, check=True,
    ).stdout
    v = np.frombuffer(raw, dtype=np.float32).astype(np.float64)
    lev = np.zeros(N)
    lev[: min(N, len(v))] = np.abs(v[:N])
    lev = signal.lfilter([1 - 0.9993], [1, -0.9993], lev)
    lev /= np.percentile(lev, 95) + 1e-9
    m *= 1.0 - (1.0 - 10.0 ** (-7.5 / 20.0)) * np.clip(lev * 1.5, 0.0, 1.0)

st = np.stack([m * 0.96, m], 1)
st *= 10.0 ** (GAIN_DB / 20.0) / (np.abs(st).max() + 1e-12)
out_wav = ROOT / f'public/{STORY}/bed.wav'
out_wav.parent.mkdir(parents=True, exist_ok=True)
wavfile.write(out_wav, SR, (st * 32767).astype(np.int16))
print(f'MUSIC READY: {out_wav} ({DUR:.2f}s, autumn={T_SHIFT:.2f}s, storm={T_STORM:.2f}s, snap={T_SNAP:.2f}s)')
