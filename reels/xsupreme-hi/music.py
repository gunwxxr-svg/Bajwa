"""Energetic synthwave / arcade gaming groove -> public/<story_id>/bed.wav."""
import json, re, sys
from pathlib import Path
import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 48000
GAIN_DB = -13.0
P = Path(__file__).resolve().parents[3]
STORY = sys.argv[1] if len(sys.argv) > 1 else Path(__file__).resolve().parent.name
tl = (P / f'src/videos/{STORY}/timeline.ts').read_text(encoding='utf-8')
SHOT = json.loads(re.search(r'SHOT_REAL[^=]*= (\{.*?\});', tl).group(1))
WORDS = json.loads(re.search(r'WORDS_REAL[^=]*= (\[.*?\]);', tl, re.S).group(1))
END = (WORDS[-1][2] if WORDS else 45.0) + 0.35
DUR = END + 0.5
N = int(DUR * SR)

rng = np.random.default_rng(42)
def tt(d): return np.arange(int(d * SR)) / SR
def lp(x, f, o=2): return signal.lfilter(*signal.butter(o, f / (SR / 2), 'low'), x)
def hp(x, f, o=2): return signal.lfilter(*signal.butter(o, f / (SR / 2), 'high'), x)
def env(n, a, r): e = np.exp(-np.linspace(0, r, n)); na = max(1, int(a * SR)); e[:na] *= np.linspace(0, 1, na); return e
def add(buf, x, t):
    i = int(t * SR); n = min(len(x), N - i)
    if n > 0 and i >= 0: buf[i:i + n] += x[:n]
def hz(m): return 440.0 * 2.0 ** ((m - 69) / 12.0)

def kick(): t = tt(0.22); return np.sin(2 * np.pi * (50 + 78 * np.exp(-t * 28)) * t) * env(len(t), 0.002, 7)
def snare(): return lp(hp(rng.standard_normal(int(0.09 * SR)), 900), 5400) * env(int(0.09 * SR), 0.002, 9)
def hat(): return lp(hp(rng.standard_normal(int(0.04 * SR)), 3800), 7200) * env(int(0.04 * SR), 0.004, 10)
def synth_bass(m, d=0.22): t = tt(d); f = hz(m); return lp(np.sin(2 * np.pi * f * t) + 0.4 * np.sin(4 * np.pi * f * t), 1100) * env(len(t), 0.003, 5)
def pad_stab(ms, d=0.42):
    t = tt(d); x = sum(np.sin(2 * np.pi * hz(m) * t) + 0.18 * np.sin(2 * np.pi * hz(m) * 2.0 * t) for m in ms)
    return lp(x * env(len(t), 0.005, 4), 3200)
def arp(m, d=0.2):
    t = tt(d); f = hz(m)
    return lp((np.sin(2 * np.pi * f * t) + 0.28 * np.sin(6 * np.pi * f * t)) * env(len(t), 0.002, 8), 4600)

bpm = 116.0; beat = 60.0 / bpm
CH_DARK = [(45, [57, 60, 64]), (43, [55, 59, 62]), (41, [53, 57, 60]), (40, [52, 56, 59])]
CH_EPIC = [(48, [60, 64, 67]), (43, [59, 62, 67]), (45, [57, 60, 64]), (41, [57, 60, 65])]
ARP = [72, 76, 79, 84, 79, 76, 74, 79]
t_search = float(SHOT.get('search', 9.0))
t_xsup = float(SHOT.get('xsupreme', 16.0))

drums, low, keys, lead = np.zeros(N), np.zeros(N), np.zeros(N), np.zeros(N)
t = 0.0; b = 0
while t < DUR - 0.1:
    epic = t >= t_xsup
    prog = CH_EPIC if epic else CH_DARK
    root, ch = prog[(b // 4) % 4]
    if not (t_search <= t < t_xsup and b % 4 == 3):
        if b % 2 == 0: add(drums, kick() * 0.5, t)
        else: add(drums, snare() * 0.22, t)
    add(drums, hat() * 0.14, t)
    add(drums, hat() * 0.18, t + beat / 2)
    add(low, synth_bass(root) * 0.36, t)
    add(low, synth_bass(root + 12, 0.15) * 0.22, t + beat / 2)
    add(keys, pad_stab(ch) * (0.20 if epic else 0.14), t)
    if epic:
        add(lead, arp(ARP[b % len(ARP)]) * 0.19, t + beat / 2)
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
