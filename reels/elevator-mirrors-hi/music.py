"""Curious-to-revelation psychology documentary groove -> public/<story_id>/bed.wav."""
import json, re, sys
from pathlib import Path
import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 48000
GAIN_DB = -13.4
P = Path(__file__).resolve().parents[3]
STORY = sys.argv[1] if len(sys.argv) > 1 else Path(__file__).resolve().parent.name
tl = (P / f'src/videos/{STORY}/timeline.ts').read_text(encoding='utf-8')
SHOT = json.loads(re.search(r'SHOT_REAL[^=]*= (\{.*?\});', tl).group(1))
WORDS = json.loads(re.search(r'WORDS_REAL[^=]*= (\[.*?\]);', tl, re.S).group(1))
END = (WORDS[-1][2] if WORDS else 56.0) + 0.4
DUR = END + 0.6
N = int(DUR * SR)

rng = np.random.default_rng(303)
def tt(d): return np.arange(int(d * SR)) / SR
def lp(x, f, o=2): return signal.lfilter(*signal.butter(o, f / (SR / 2), 'low'), x)
def hp(x, f, o=2): return signal.lfilter(*signal.butter(o, f / (SR / 2), 'high'), x)
def env(n, a, r): e = np.exp(-np.linspace(0, r, n)); na = max(1, int(a * SR)); e[:na] *= np.linspace(0, 1, na); return e
def add(buf, x, t):
    i = int(t * SR); n = min(len(x), N - i)
    if n > 0 and i >= 0: buf[i:i + n] += x[:n]
def hz(m): return 440.0 * 2.0 ** ((m - 69) / 12.0)

def soft_kick(): t = tt(0.24); return np.sin(2 * np.pi * (50 + 62 * np.exp(-t * 24)) * t) * env(len(t), 0.004, 7)
def tick(): return lp(hp(rng.standard_normal(int(0.03 * SR)), 2600), 6800) * env(int(0.03 * SR), 0.002, 12)
def sub(m, d=0.30): t = tt(d); f = hz(m); return lp(np.sin(2 * np.pi * f * t) + 0.28 * np.sin(4 * np.pi * f * t), 800) * env(len(t), 0.005, 5)
def marimba(m, d=0.34):
    t = tt(d); f = hz(m)
    return lp((np.sin(2 * np.pi * f * t) + 0.22 * np.sin(2 * np.pi * f * 2 * t)) * env(len(t), 0.002, 8.5), 3400)
def pad(ms, d=1.4):
    t = tt(d); x = sum(np.sin(2 * np.pi * hz(m) * t) for m in ms)
    return lp(x * env(len(t), 0.12, 2.5), 1900)

bpm = 104.0; beat = 60.0 / bpm
CURIOUS = [(45, [57, 60, 64]), (43, [55, 59, 62]), (41, [57, 60, 65]), (40, [52, 56, 59])]
AHA = [(48, [60, 64, 67]), (43, [59, 62, 67]), (45, [57, 60, 64]), (41, [57, 60, 65])]
t_mir = float(SHOT.get('mirrors_install', 24.0))
t_psy = float(SHOT.get('psychology', 36.0))

drums, low, keys, lead = np.zeros(N), np.zeros(N), np.zeros(N), np.zeros(N)
t = 0.0; b = 0
while t < DUR - 0.1:
    prog = AHA if t >= t_mir else CURIOUS
    root, ch = prog[(b // 4) % 4]
    if b % 4 == 0:
        add(keys, pad(ch, 4 * beat) * (0.24 if t >= t_psy else 0.16), t)
    if b % 2 == 0:
        add(drums, soft_kick() * 0.42, t)
    add(drums, tick() * 0.16, t + beat / 2)
    add(low, sub(root) * 0.34, t)
    add(lead, marimba(ch[b % 3] + 12) * (0.20 if t >= t_mir else 0.14), t)
    t += beat; b += 1

mix = drums + low + keys + lead
fade = int(0.55 * SR)
if 0 < fade < N: mix[-fade:] *= np.linspace(1.0, 0.0, fade)
peak = float(np.abs(mix).max()) or 1.0
mix = (mix / peak) * (10.0 ** (GAIN_DB / 20.0))
stereo = np.stack([mix, mix], axis=-1)
out_wav = P / f'public/{STORY}/bed.wav'
out_wav.parent.mkdir(parents=True, exist_ok=True)
wavfile.write(out_wav, SR, (np.clip(stereo, -0.95, 0.95) * 32767).astype(np.int16))
print(f'BED READY: {out_wav} ({DUR:.2f}s)')
