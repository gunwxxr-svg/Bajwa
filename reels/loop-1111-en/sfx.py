"""Procedural 11:11 thriller SFX: 7 finger chimes, tire screech, landslide crash, acoustic tremor, CCTV blip."""
import json, re, sys, wave
from pathlib import Path
import numpy as np
from scipy import signal

SR = 48000
P = Path(__file__).resolve().parents[3]
STORY = sys.argv[1] if len(sys.argv) > 1 else Path(__file__).resolve().parent.name
tl = (P / f'src/videos/{STORY}/timeline.ts').read_text(encoding='utf-8')
SHOT = json.loads(re.search(r'SHOT_REAL[^=]*= (\{.*?\});', tl).group(1))
WORDS = json.loads(re.search(r'WORDS_REAL[^=]*= (\[.*?\]);', tl, re.S).group(1))

def word_time(w: str, after: float = 0.0) -> float | None:
    wn = re.sub(r"[^a-z0-9\u0900-\u097f']", '', w.lower())
    for x, s, _e in WORDS:
        if s >= after - 0.02 and re.sub(r"[^a-z0-9\u0900-\u097f']", '', x.lower()) == wn:
            return float(s)
    return None

rng = np.random.default_rng(117)
def tt(d): return np.arange(int(d * SR)) / SR
def chime(f): t = tt(0.28); return np.sin(2 * np.pi * f * t) * np.exp(-t * 14)
def crash():
    t = tt(1.25); n = rng.standard_normal(len(t))
    low = np.sin(2 * np.pi * (75 * np.exp(-t * 6) + 28) * t) * np.exp(-t * 3.8)
    b, a = signal.butter(2, 950 / (SR / 2), btype='low')
    rumble = signal.lfilter(b, a, n) * np.exp(-t * 2.6)
    return low * 0.7 + rumble * 0.8
def screech():
    t = tt(0.45)
    return (np.sin(2 * np.pi * (1450 - 380 * t) * t) + 0.4 * np.sin(2 * np.pi * 2150 * t)) * np.exp(-t * 6.5)
def blip():
    t = tt(0.14); return np.sin(2 * np.pi * 1760 * t) * np.exp(-t * 24)
def whoosh(dur=0.22):
    t = tt(dur); n = rng.standard_normal(len(t))
    b, a = signal.butter(2, [400 / (SR / 2), 2600 / (SR / 2)], btype='band')
    return signal.lfilter(b, a, n) * (np.sin(np.linspace(0, np.pi, len(t))) ** 1.5)

bed_path = P / f'public/{STORY}/bed.wav'
with wave.open(str(bed_path), 'rb') as wf:
    raw = np.frombuffer(wf.readframes(wf.getnframes()), np.int16).astype(np.float32) / 32768.0
    bed = raw.reshape(-1, wf.getnchannels())

fx = np.zeros(len(bed), dtype=np.float32)
def place(t_s: float | None, snd: np.ndarray, db: float):
    if t_s is None or t_s < 0: return
    s = (snd / max(1e-6, float(np.abs(snd).max()))) * (10.0 ** (db / 20.0))
    i = int(t_s * SR); n = min(len(s), len(fx) - i)
    if n > 0 and i >= 0: fx[i:i + n] += s[:n].astype(np.float32)

for sh in ('confront', 'cameras', 'mayor', 'storm_bus', 'seven_fingers', 'collapse', 'watch_1111', 'crack_listen', 'cctv_reveal', 'ending_loop'):
    if sh in SHOT: place(SHOT[sh] - 0.08, whoosh(), -14.0)

# 7 ascending finger-count chimes
t_cnt = word_time('seven') or word_time('गिनता')
if t_cnt is not None:
    for i in range(7):
        place(max(0.1, t_cnt - 1.2 + i * 0.22), chime(523.25 * (1.06 ** i)), -13.5)

for w, snd, db in [
    ('brakes', screech(), -9.0), ('ब्रेक', screech(), -9.0),
    ('collapses', crash(), -7.0), ('पहाड़', crash(), -7.0),
    ('watch', chime(1318.5), -11.0), ('घड़ी', chime(1318.5), -11.0),
    ('crack', crash() * 0.6, -12.0), ('दरार', crash() * 0.6, -12.0),
    ('footage', blip(), -10.5), ('फुटेज', blip(), -10.5),
    ('moving', chime(392.0), -10.0), ('खिसक', chime(392.0), -10.0),
]:
    place(word_time(w), snd, db)

out = bed + fx[:, None]
peak = float(np.abs(out).max())
if peak > 0.94: out = out * (0.94 / peak)
out_path = P / f'public/{STORY}/bed_sfx.wav'
with wave.open(str(out_path), 'wb') as wf:
    wf.setnchannels(out.shape[1]); wf.setsampwidth(2); wf.setframerate(SR)
    wf.writeframes((out * 32767.0).astype(np.int16).tobytes())
print(f'SFX READY: {out_path} (peak={float(np.abs(out).max()):.3f})')
