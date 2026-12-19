"""Cinematic typhoon-tension orchestral bed that drops cleanly into silence at morning -> public/<story_id>/bed.wav."""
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
END = (WORDS[-1][2] if WORDS else 60.0) + 0.5
DUR = END + 0.6
N = int(DUR * SR)

rng = np.random.default_rng(730)
def tt(d): return np.arange(int(d * SR)) / SR
def lp(x, f, o=2): return signal.lfilter(*signal.butter(o, f / (SR / 2), 'low'), x)
def hp(x, f, o=2): return signal.lfilter(*signal.butter(o, f / (SR / 2), 'high'), x)
def env(n, a, r): e = np.exp(-np.linspace(0, r, n)); na = max(1, int(a * SR)); e[:na] *= np.linspace(0, 1, na); return e
def add(buf, x, t):
    i = int(t * SR); n = min(len(x), N - i)
    if n > 0 and i >= 0: buf[i:i + n] += x[:n]
def hz(m): return 440.0 * 2.0 ** ((m - 69) / 12.0)

def taiko(): t = tt(0.36); return np.sin(2 * np.pi * (48 + 68 * np.exp(-t * 24)) * t) * env(len(t), 0.004, 5.5)
def tick(): return lp(hp(rng.standard_normal(int(0.03 * SR)), 2600), 6800) * env(int(0.03 * SR), 0.002, 12)
def sub(m, d=0.38): t = tt(d); f = hz(m); return lp(np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t), 780) * env(len(t), 0.006, 4.5)
def strings(ms, d=1.4):
    t = tt(d); x = sum(np.sin(2 * np.pi * hz(m) * t + 0.25 * np.sin(2 * np.pi * 0.45 * t)) for m in ms)
    return lp(x * env(len(t), 0.14, 2.2), 1850)
def brass_stab(m, d=0.45):
    t = tt(d); f = hz(m)
    return lp((np.sin(2 * np.pi * f * t) + 0.45 * np.sin(4 * np.pi * f * t) + 0.2 * np.sin(6 * np.pi * f * t)) * env(len(t), 0.01, 4.0), 2200)

bpm = 112.0; beat = 60.0 / bpm
TENSE = [(45, [57, 60, 64]), (41, [57, 60, 65]), (43, [55, 59, 62]), (40, [52, 56, 59])]
HERO = [(48, [60, 64, 67]), (43, [59, 62, 67]), (45, [57, 60, 64]), (41, [57, 60, 65])]
t_storm = float(SHOT.get('storm80', 23.0))
t_phys = float(SHOT.get('physics', 41.0))
t_morn = float(SHOT.get('morning', 51.0))

drums, low, keys, lead = np.zeros(N), np.zeros(N), np.zeros(N), np.zeros(N)
t = 0.0; b = 0
while t < t_morn + 0.3:
    prog = HERO if t >= t_phys else TENSE
    root, ch = prog[(b // 4) % 4]
    if b % 4 == 0:
        add(keys, strings(ch, 4 * beat) * (0.25 if t >= t_storm else 0.16), t)
    if b % 2 == 0 or t >= t_storm:
        add(drums, taiko() * (0.5 if t >= t_storm else 0.32), t)
    add(drums, tick() * 0.18, t + beat / 2)
    add(low, sub(root) * 0.36, t)
    if t >= t_storm and b % 2 == 0:
        add(lead, brass_stab(ch[b % 3]) * 0.18, t)
    t += beat; b += 1

mix = drums + low + keys + lead
# Complete fade out at morning shot per director's breakdown
i_morn = int(t_morn * SR)
fade_len = int(0.85 * SR)
if 0 <= i_morn < N:
    end_f = min(N, i_morn + fade_len)
    mix[i_morn:end_f] *= np.linspace(1.0, 0.0, end_f - i_morn)
    mix[end_f:] = 0.0

peak = float(np.abs(mix).max()) or 1.0
mix = (mix / peak) * (10.0 ** (GAIN_DB / 20.0))
stereo = np.stack([mix, mix], axis=-1)
out_wav = P / f'public/{STORY}/bed.wav'
out_wav.parent.mkdir(parents=True, exist_ok=True)
wavfile.write(out_wav, SR, (np.clip(stereo, -0.95, 0.95) * 32767).astype(np.int16))
print(f'BED READY: {out_wav} ({DUR:.2f}s, music ends @ {t_morn:.2f}s)')
