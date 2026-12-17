"""Lightweight procedural upbeat market groove bed -> public/<story_id>/bed.wav."""
import json, re, sys
from pathlib import Path
import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 48000
GAIN_DB = -13.5
P = Path(__file__).resolve().parent.parent.parent.parent
STORY = sys.argv[1] if len(sys.argv) > 1 else Path(__file__).resolve().parent.name
tl = (P / f'src/videos/{STORY}/timeline.ts').read_text(encoding='utf-8')
WORDS = json.loads(re.search(r'WORDS_REAL[^=]*= (\[.*?\]);', tl, re.S).group(1))
END = (WORDS[-1][2] if WORDS else 2.8) + 0.3
DUR = END + 0.4
N = int(DUR * SR)

rng = np.random.default_rng(11)
def tt(d): return np.arange(int(d * SR)) / SR
def lp(x, f, o=2): return signal.lfilter(*signal.butter(o, f / (SR / 2), 'low'), x)
def hp(x, f, o=2): return signal.lfilter(*signal.butter(o, f / (SR / 2), 'high'), x)
def env(n, a, r): e = np.exp(-np.linspace(0, r, n)); na = max(1, int(a * SR)); e[:na] *= np.linspace(0, 1, na); return e
def add(buf, x, t):
    i = int(t * SR); n = min(len(x), N - i)
    if n > 0 and i >= 0: buf[i:i + n] += x[:n]
def hz(m): return 440.0 * 2.0 ** ((m - 69) / 12.0)

def kick(): t = tt(0.22); return np.sin(2 * np.pi * (52 + 65 * np.exp(-t * 28)) * t) * env(len(t), 0.002, 7)
def shaker(): return lp(hp(rng.standard_normal(int(0.06 * SR)), 2500), 6000) * env(int(0.06 * SR), 0.008, 8)
def bass(m, d=0.22): t = tt(d); f = hz(m); return lp(np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t), 900) * env(len(t), 0.004, 5)
def epiano(ms, d=0.45):
    t = tt(d); x = sum(np.sin(2 * np.pi * hz(m) * t) for m in ms)
    return lp(x * env(len(t), 0.006, 4), 2800)

bpm = 112.0; beat = 60.0 / bpm
CH = [(48, [60, 64, 67]), (43, [59, 62, 67]), (45, [57, 60, 64]), (41, [57, 60, 65])]
drums, low, keys = np.zeros(N), np.zeros(N), np.zeros(N)
t = 0.0; b = 0
while t < DUR - 0.1:
    root, ch = CH[(b // 4) % 4]
    if b % 2 == 0: add(drums, kick() * 0.45, t)
    add(drums, shaker() * 0.14, t)
    add(drums, shaker() * 0.20, t + beat / 2)
    add(low, bass(root) * 0.35, t)
    add(keys, epiano(ch) * 0.16, t + beat / 2)
    t += beat; b += 1

mix = drums + low + keys
fade = int(0.35 * SR)
if fade > 0 and fade < N:
    mix[-fade:] *= np.linspace(1.0, 0.0, fade)
peak = float(np.abs(mix).max()) or 1.0
mix = (mix / peak) * (10.0 ** (GAIN_DB / 20.0))
stereo = np.stack([mix, mix], axis=-1)
out_wav = P / f'public/{STORY}/bed.wav'
out_wav.parent.mkdir(parents=True, exist_ok=True)
wavfile.write(out_wav, SR, (np.clip(stereo, -0.95, 0.95) * 32767).astype(np.int16))
print(f'BED READY: {out_wav} ({DUR:.2f}s)')
