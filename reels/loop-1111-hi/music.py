"""Seamless-looping midnight mountain mystery pulse -> public/<story_id>/bed.wav."""
import json, re, sys
from pathlib import Path
import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 48000
GAIN_DB = -13.6
P = Path(__file__).resolve().parents[3]
STORY = sys.argv[1] if len(sys.argv) > 1 else Path(__file__).resolve().parent.name
tl = (P / f'src/videos/{STORY}/timeline.ts').read_text(encoding='utf-8')
SHOT = json.loads(re.search(r'SHOT_REAL[^=]*= (\{.*?\});', tl).group(1))
WORDS = json.loads(re.search(r'WORDS_REAL[^=]*= (\[.*?\]);', tl, re.S).group(1))
END = (WORDS[-1][2] if WORDS else 102.0) + 0.14
DUR = END + 0.12
N = int(DUR * SR)

rng = np.random.default_rng(1111)
def tt(d): return np.arange(int(d * SR)) / SR
def lp(x, f, o=2): return signal.lfilter(*signal.butter(o, f / (SR / 2), 'low'), x)
def hp(x, f, o=2): return signal.lfilter(*signal.butter(o, f / (SR / 2), 'high'), x)
def env(n, a, r): e = np.exp(-np.linspace(0, r, n)); na = max(1, int(a * SR)); e[:na] *= np.linspace(0, 1, na); return e
def add(buf, x, t):
    i = int(t * SR); n = min(len(x), N - i)
    if n > 0 and i >= 0: buf[i:i + n] += x[:n]
def hz(m): return 440.0 * 2.0 ** ((m - 69) / 12.0)

def tick(): return lp(hp(rng.standard_normal(int(0.025 * SR)), 2800), 7000) * env(int(0.025 * SR), 0.002, 13)
def sub(m, d=0.42): t = tt(d); f = hz(m); return lp(np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t), 650) * env(len(t), 0.006, 4.2)
def piano(m, d=0.85):
    t = tt(d); f = hz(m)
    return lp((np.sin(2 * np.pi * f * t) + 0.2 * np.sin(2 * np.pi * f * 2 * t)) * env(len(t), 0.004, 4.8), 2600)
def pad(ms, d=1.8):
    t = tt(d); x = sum(np.sin(2 * np.pi * hz(m) * t) for m in ms)
    return lp(x * env(len(t), 0.14, 2.2), 1600)
def taiko(): t = tt(0.32); return np.sin(2 * np.pi * (46 + 58 * np.exp(-t * 22)) * t) * env(len(t), 0.004, 6)

bpm = 110.0; beat = 60.0 / bpm
PROG = [(45, [57, 60, 64]), (41, [57, 60, 65]), (40, [52, 56, 59]), (45, [57, 60, 64])]
t_storm = float(SHOT.get('storm_bus', 36.0))
t_after = float(SHOT.get('watch_1111', 64.0))

drums, low, keys, lead = np.zeros(N), np.zeros(N), np.zeros(N), np.zeros(N)
t = 0.0; b = 0
while t < DUR:
    root, ch = PROG[(b // 4) % 4]
    if b % 4 == 0:
        add(keys, pad(ch, 4 * beat) * 0.2, t)
    add(drums, tick() * 0.14, t)
    if t_storm <= t < t_after and b % 2 == 0:
        add(drums, taiko() * 0.42, t)
    add(low, sub(root) * 0.34, t)
    if b % 2 == 0:
        add(lead, piano(ch[b % 3] + 12) * 0.16, t)
    t += beat; b += 1

mix = drums + low + keys + lead
# Tiny 0.04s seamless boundary fade for clean endless loop!
xf = int(0.04 * SR)
if 0 < xf < N // 2:
    mix[:xf] *= np.linspace(0.25, 1.0, xf)
    mix[-xf:] *= np.linspace(1.0, 0.25, xf)

peak = float(np.abs(mix).max()) or 1.0
mix = (mix / peak) * (10.0 ** (GAIN_DB / 20.0))
stereo = np.stack([mix, mix], axis=-1)
out_wav = P / f'public/{STORY}/bed.wav'
out_wav.parent.mkdir(parents=True, exist_ok=True)
wavfile.write(out_wav, SR, (np.clip(stereo, -0.95, 0.95) * 32767).astype(np.int16))
print(f'BED READY: {out_wav} ({DUR:.2f}s seamless loop)')
