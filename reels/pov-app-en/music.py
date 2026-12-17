"""Upbeat creator-style pop/lo-fi groove bed for POV App Promo -> public/<story_id>/bed.wav."""
import json, re, sys
from pathlib import Path
import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 48000
GAIN_DB = -13.2
P = Path(__file__).resolve().parents[3]
STORY = sys.argv[1] if len(sys.argv) > 1 else Path(__file__).resolve().parent.name
tl = (P / f'src/videos/{STORY}/timeline.ts').read_text(encoding='utf-8')
SHOT = json.loads(re.search(r'SHOT_REAL[^=]*= (\{.*?\});', tl).group(1))
WORDS = json.loads(re.search(r'WORDS_REAL[^=]*= (\[.*?\]);', tl, re.S).group(1))
END = (WORDS[-1][2] if WORDS else 36.0) + 0.35
DUR = END + 0.5
N = int(DUR * SR)

rng = np.random.default_rng(23)
def tt(d): return np.arange(int(d * SR)) / SR
def lp(x, f, o=2): return signal.lfilter(*signal.butter(o, f / (SR / 2), 'low'), x)
def hp(x, f, o=2): return signal.lfilter(*signal.butter(o, f / (SR / 2), 'high'), x)
def env(n, a, r): e = np.exp(-np.linspace(0, r, n)); na = max(1, int(a * SR)); e[:na] *= np.linspace(0, 1, na); return e
def add(buf, x, t):
    i = int(t * SR); n = min(len(x), N - i)
    if n > 0 and i >= 0: buf[i:i + n] += x[:n]
def hz(m): return 440.0 * 2.0 ** ((m - 69) / 12.0)

def kick(): t = tt(0.22); return np.sin(2 * np.pi * (50 + 70 * np.exp(-t * 28)) * t) * env(len(t), 0.002, 7)
def clap(): return lp(hp(rng.standard_normal(int(0.08 * SR)), 1200), 5200) * env(int(0.08 * SR), 0.003, 9)
def shaker(): return lp(hp(rng.standard_normal(int(0.05 * SR)), 2800), 6200) * env(int(0.05 * SR), 0.006, 9)
def bass(m, d=0.24): t = tt(d); f = hz(m); return lp(np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t), 900) * env(len(t), 0.004, 5)
def epiano(ms, d=0.48):
    t = tt(d); x = sum(np.sin(2 * np.pi * hz(m) * t) + 0.14 * np.sin(2 * np.pi * hz(m) * 3.0 * t) * np.exp(-t * 10) for m in ms)
    return lp(x * env(len(t), 0.006, 4), 3100)
def pluck(m, d=0.32):
    t = tt(d); f = hz(m)
    return lp((np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t)) * env(len(t), 0.002, 8), 4400)

bpm = 108.0; beat = 60.0 / bpm
GROOVE = [(45, [57, 60, 64]), (41, [57, 60, 65]), (48, [60, 64, 67]), (43, [59, 62, 67])]  # Am F C G
MOTIF = [72, None, 76, 79, None, 76, 74, None]
drums, low, keys, lead = np.zeros(N), np.zeros(N), np.zeros(N), np.zeros(N)
t_phone = float(SHOT.get('phone', 18.0))
t = 0.0; b = 0
while t < DUR - 0.1:
    root, ch = GROOVE[(b // 4) % 4]
    if b % 2 == 0:
        add(drums, kick() * 0.48, t)
    else:
        add(drums, clap() * 0.2, t)
    add(drums, shaker() * 0.12, t)
    add(drums, shaker() * 0.18, t + beat / 2)
    add(low, bass(root) * 0.36, t)
    add(low, bass(root + 12, 0.16) * 0.22, t + beat / 2)
    add(keys, epiano(ch) * 0.18, t)
    if t >= t_phone:
        m = MOTIF[b % len(MOTIF)]
        if m is not None:
            add(lead, pluck(m) * 0.18, t + beat / 2)
    t += beat; b += 1

mix = drums + low + keys + lead
fade = int(0.45 * SR)
if 0 < fade < N:
    mix[-fade:] *= np.linspace(1.0, 0.0, fade)
peak = float(np.abs(mix).max()) or 1.0
mix = (mix / peak) * (10.0 ** (GAIN_DB / 20.0))
stereo = np.stack([mix, mix], axis=-1)
out_wav = P / f'public/{STORY}/bed.wav'
out_wav.parent.mkdir(parents=True, exist_ok=True)
wavfile.write(out_wav, SR, (np.clip(stereo, -0.95, 0.95) * 32767).astype(np.int16))
print(f'BED READY: {out_wav} ({DUR:.2f}s)')
