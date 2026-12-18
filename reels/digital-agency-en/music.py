#!/usr/bin/env python3
"""Procedural upbeat tech-agency stereo music bed for Digital Agency."""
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
ROOT = Path(__file__).resolve().parents[3]
STORY = sys.argv[1] if len(sys.argv) > 1 else 'digital-agency-en'

tl = (ROOT / f'src/videos/{STORY}/timeline.ts').read_text(encoding='utf-8')
SHOT = json.loads(re.search(r'SHOT_REAL[^=]*=\s*(\{.*?\});', tl).group(1))
WORDS = json.loads(re.search(r'WORDS_REAL[^=]*=\s*(\[.*?\]);', tl, re.S).group(1))

END = float(WORDS[-1][2]) + 0.40 if WORDS else 40.0
DUR = END + 0.55
N = int(DUR * SR)

shot_times = sorted(float(v) for v in SHOT.values())
T_MOTIF = float(SHOT.get('services') or (shot_times[1] if len(shot_times) > 1 else END * 0.18))
T_SHIFT = float(SHOT.get('paid') or (shot_times[-2] if len(shot_times) > 2 else END * 0.65))
T_WALK = float(SHOT.get('cta') or (shot_times[-1] if len(shot_times) > 1 else min(END - 2.0, T_SHIFT + 2.5)))

rng = np.random.default_rng(42)


def tt(d: float) -> np.ndarray:
    return np.arange(int(d * SR)) / SR


def lp(x: np.ndarray, f: float, o: int = 2) -> np.ndarray:
    return signal.lfilter(*signal.butter(o, f / (SR / 2), 'low'), x)


def hp(x: np.ndarray, f: float, o: int = 2) -> np.ndarray:
    return signal.lfilter(*signal.butter(o, f / (SR / 2), 'high'), x)


def env(n: int, a: float, r: float) -> np.ndarray:
    e = np.exp(-np.linspace(0, r, n))
    na = max(1, int(a * SR))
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
    t = tt(0.22)
    return np.sin(2 * np.pi * (52 + 74 * np.exp(-t * 32)) * t) * env(len(t), 0.002, 7.5)


def shaker() -> np.ndarray:
    n = int(0.06 * SR)
    return lp(hp(rng.standard_normal(n), 2600), 6200) * env(n, 0.006, 8)


def bass(m: int, d: float = 0.24) -> np.ndarray:
    t = tt(d)
    f = hz(m)
    return lp(np.sin(2 * np.pi * f * t) + 0.28 * np.sin(4 * np.pi * f * t), 900) * env(len(t), 0.005, 5)


def marimba(m: int, d: float = 0.28) -> np.ndarray:
    t = tt(d)
    f = hz(m)
    return lp((np.sin(2 * np.pi * f * t) + 0.32 * np.sin(4 * np.pi * f * t)) * env(len(t), 0.002, 10), 4600)


def keys_stab(ms: list[int], d: float = 0.44) -> np.ndarray:
    t = tt(d)
    x = sum(np.sin(2 * np.pi * hz(m) * t) + 0.16 * np.sin(2 * np.pi * hz(m) * 3.0 * t) * np.exp(-t * 11) for m in ms)
    return lp(x * env(len(t), 0.006, 4.4), 3200)


def pad(ms: list[int], d: float) -> np.ndarray:
    t = tt(d)
    if len(t) == 0:
        return t
    x = sum(np.sin(2 * np.pi * hz(m) * t + 0.35 * np.sin(2 * np.pi * 0.25 * t)) for m in ms)
    e = np.minimum(1.0, np.minimum(t, np.maximum(0.01, d - t)) / 0.45)
    return lp(x * e, 1350)


bpm = 108.0
beat = 60.0 / bpm
bar = 4 * beat
UPBEAT = [(48, [60, 64, 67]), (45, [57, 60, 64]), (41, [53, 57, 60]), (43, [55, 59, 62])]
FINALE = [(48, [60, 64, 67]), (43, [55, 59, 62]), (45, [57, 60, 64]), (41, [53, 57, 60])]
BASS_STEP = [0, None, 12, 0, None, 7, None, 10]
MOTIF = [72, None, 76, 79, None, 76, 74, None]
BRIGHT = [72, None, 76, 79, None, 84, 79, None]

drums, low, keys, lead = (np.zeros(N) for _ in range(4))


def groove(t0: float, t1: float, prog: list[tuple[int, list[int]]], motif: list[int | None], motif_from: float) -> None:
    k = 0
    while t0 + k * bar < t1 - 0.05:
        tb = t0 + k * bar
        root, ch = prog[k % 4]
        add(keys, pad(ch, min(bar, t1 - tb)) * 0.075, tb)
        for b in range(4):
            tq = tb + b * beat
            if tq >= t1:
                break
            if b in (0, 2):
                add(drums, kick() * 0.48, tq)
            add(drums, shaker() * 0.11, tq)
            add(drums, shaker() * 0.20, tq + beat / 2)
            add(keys, keys_stab(ch) * (0.18 if b % 2 else 0.12), tq + beat / 2)
        for e, s in enumerate(BASS_STEP):
            te = tb + e * beat / 2
            if s is not None and te < t1:
                add(low, bass(root + s) * 0.35, te)
        if tb >= motif_from and k % 2 == 1:
            for e, m in enumerate(motif):
                te = tb + e * beat / 2
                if m is not None and te < t1:
                    add(lead, marimba(m) * 0.18, te)
        k += 1


groove(0.0, T_SHIFT, UPBEAT, MOTIF, T_MOTIF)

t_tense = min(T_WALK - 0.15, T_SHIFT + 0.55)
if T_WALK > t_tense + 0.2:
    add(keys, pad([48, 55, 60], T_WALK - t_tense) * 0.085, t_tense)
    kb = 0
    while t_tense + kb * beat < T_WALK - 0.15:
        add(low, bass(36, 0.26) * 0.44, t_tense + kb * beat)
        kb += 1

groove(T_WALK, END, FINALE, BRIGHT, T_WALK)

m = 1.0 * drums + 1.0 * low + 1.0 * keys + 0.9 * lead
m = lp(m - 0.45 * lp(m, 120), 6200)

i0 = max(int(0.03 * SR), int(T_SHIFT * SR))
i1 = min(N, int(t_tense * SR))
fc = int(0.03 * SR)
if i0 < i1:
    m[i0 - fc : i0] *= np.linspace(1, 0, fc)
    m[i0:i1] = 0.0

fade = np.ones(N)
iend = min(N, int(END * SR))
fo = min(iend, int(1.3 * SR))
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
    m *= 1.0 - (1.0 - 10.0 ** (-7.0 / 20.0)) * np.clip(lev * 1.5, 0.0, 1.0)

st = np.stack([m * 0.96, m], 1)
st *= 10.0 ** (GAIN_DB / 20.0) / (np.abs(st).max() + 1e-12)
assert np.abs(st).max() < 1.0, 'bed clips'
out_wav = ROOT / f'public/{STORY}/bed.wav'
out_wav.parent.mkdir(parents=True, exist_ok=True)
wavfile.write(out_wav, SR, (st * 32767).astype(np.int16))
print(f'MUSIC READY: {out_wav} ({DUR:.2f}s)')

