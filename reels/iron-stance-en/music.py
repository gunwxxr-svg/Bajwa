#!/usr/bin/env python3
"""Procedural cinematic drum-to-eureka stereo music bed for Iron Stance."""
from __future__ import annotations
import json, re, subprocess, sys
from pathlib import Path
import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 48000
GAIN_DB = -12.5
ROOT = Path(__file__).resolve().parents[3]
STORY = sys.argv[1] if len(sys.argv) > 1 else 'iron-stance-en'

tl = (ROOT / f'src/videos/{STORY}/timeline.ts').read_text(encoding='utf-8')
SHOT = json.loads(re.search(r'SHOT_REAL[^=]*=\s*(\{.*?\});', tl).group(1))
WORDS = json.loads(re.search(r'WORDS_REAL[^=]*=\s*(\[.*?\]);', tl, re.S).group(1))
END = float(WORDS[-1][2]) + 0.40 if WORDS else 55.0
DUR = END + 0.50
N = int(DUR * SR)

T_TRAINER = float(SHOT.get('trainer') or END * 0.44)
T_DIAG = float(SHOT.get('diagram_wide') or END * 0.72)
T_STING = float(SHOT.get('sting') or END * 0.90)

rng = np.random.default_rng(9102)
tt = lambda d: np.arange(max(1, int(d * SR))) / SR
lp = lambda x, f, o=2: signal.lfilter(*signal.butter(o, min(0.95, f / (SR / 2)), 'low'), x)
hp = lambda x, f, o=2: signal.lfilter(*signal.butter(o, max(0.001, f / (SR / 2)), 'high'), x)

def env(n: int, a: float, r: float) -> np.ndarray:
    e = np.exp(-np.linspace(0, r, n))
    na = max(1, min(n, int(a * SR)))
    e[:na] *= np.linspace(0, 1, na)
    return e

def add(buf, x, t):
    i = int(t * SR)
    n = min(len(x), N - i)
    if n > 0 and i >= 0:
        buf[i : i + n] += x[:n]

hz = lambda m: 440.0 * 2.0 ** ((m - 69) / 12.0)

def kick():
    t = tt(0.22)
    return np.sin(2 * np.pi * (45 + 88 * np.exp(-t * 32)) * t) * env(len(t), 0.002, 7.0)

def shaker():
    t = tt(0.055)
    return lp(hp(rng.standard_normal(len(t)), 2800), 6800) * env(len(t), 0.006, 9.5)

def bass(m, d=0.25):
    t = tt(d)
    x = np.sin(2 * np.pi * hz(m) * t) + 0.30 * np.sin(4 * np.pi * hz(m) * t)
    return lp(x, 760) * env(len(t), 0.005, 4.8)

def marimba(m, d=0.26):
    t = tt(d)
    x = np.sin(2 * np.pi * hz(m) * t) + 0.32 * np.sin(4 * np.pi * hz(m) * t) * np.exp(-t * 12)
    return lp(x, 4200) * env(len(t), 0.002, 10.5)

def pad(ms, d):
    t = tt(d)
    x = sum(np.sin(2 * np.pi * hz(m) * t + 0.25 * np.sin(2 * np.pi * 0.25 * t)) for m in ms)
    fade = np.minimum(1.0, np.minimum(t, np.maximum(0.01, d - t)) / 0.40)
    return lp(x * fade, 1150)

bpm = 108.0
beat = 60.0 / bpm
bar = 4 * beat

EPIC = [(45, [57, 60, 64]), (41, [53, 57, 60]), (48, [60, 64, 67]), (43, [55, 59, 62])]
MYSTERY = [(45, [57, 60, 64]), (40, [52, 56, 59]), (41, [53, 57, 60]), (43, [55, 59, 62])]
BRIGHT = [(48, [60, 64, 67]), (43, [55, 59, 62]), (45, [57, 60, 64]), (41, [53, 57, 60])]

B_EPIC = [0, None, 0, 7, None, 12, None, 7]
B_MYS = [0, None, None, 0, None, 6, None, 7]
B_BRT = [0, None, 12, 0, None, 7, None, 10]
M_EPIC = [69, None, 72, None, 76, None, 74, None]
M_MYS = [76, None, 75, None, 72, None, 71, None]
M_BRT = [72, None, 76, 79, None, 81, 79, None]

drums, low, keys, lead = (np.zeros(N) for _ in range(4))

def groove(t0, t1, prog, b_pat, motif, energy=1.0):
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
                add(drums, kick() * (0.50 * energy), tq)
            add(drums, shaker() * (0.14 * energy), tq + beat / 2)
        for e, s_off in enumerate(b_pat):
            te = tb + e * beat / 2
            if s_off is not None and te < t1:
                add(low, bass(root + s_off) * (0.35 * energy), te)
        if k % 2 == 1:
            for e, m in enumerate(motif):
                te = tb + e * beat / 2
                if m is not None and te < t1:
                    add(lead, marimba(m) * (0.17 * energy), te)
        k += 1

groove(0.0, max(0.5, T_TRAINER), EPIC, B_EPIC, M_EPIC, energy=1.0)
groove(T_TRAINER, max(T_TRAINER + 0.5, T_DIAG), MYSTERY, B_MYS, M_MYS, energy=0.86)
groove(T_DIAG, max(T_DIAG + 0.5, T_STING), BRIGHT, B_BRT, M_BRT, energy=0.96)
groove(T_STING, END, EPIC, B_EPIC, M_BRT, energy=0.90)

raw_mix = drums + low + keys + 0.88 * lead
m = lp(raw_mix - 0.42 * lp(raw_mix, 120), 6400)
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
    m *= 1.0 - (1.0 - 10.0 ** (-7.0 / 20.0)) * np.clip(lev * 1.5, 0.0, 1.0)

st = np.stack([m * 0.96, m], 1)
st *= 10.0 ** (GAIN_DB / 20.0) / (np.abs(st).max() + 1e-12)
out_wav = ROOT / f'public/{STORY}/bed.wav'
out_wav.parent.mkdir(parents=True, exist_ok=True)
wavfile.write(out_wav, SR, (st * 32767).astype(np.int16))
print(f'MUSIC READY: {out_wav} ({DUR:.2f}s)')
