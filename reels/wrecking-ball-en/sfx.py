"""Custom procedural SFX per shot breakdown: metal creak, bass boom, pen drop, paper slam, storm wind, glass shatter, tire screech, and single ripple piano note."""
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

rng = np.random.default_rng(909)
def tt(d): return np.arange(int(d * SR)) / SR
def boom_sfx():
    t = tt(0.55)
    return np.sin(2 * np.pi * (88 * np.exp(-t * 10) + 32) * t) * np.exp(-t * 6.5)
def clack_sfx():
    t = tt(0.09)
    return (np.sin(2 * np.pi * 1650 * t) + 0.5 * np.sin(2 * np.pi * 2400 * t)) * np.exp(-t * 36)
def thud_sfx():
    t = tt(0.22)
    return np.sin(2 * np.pi * (110 * np.exp(-t * 15) + 42) * t) * np.exp(-t * 14)
def wind_gust(dur=1.1):
    t = tt(dur); n = rng.standard_normal(len(t))
    b, a = signal.butter(2, [220 / (SR / 2), 1400 / (SR / 2)], btype='band')
    return signal.lfilter(b, a, n) * (np.sin(np.linspace(0, np.pi, len(t))) ** 1.3)
def glass_shatter():
    t = tt(0.42); n = rng.standard_normal(len(t))
    b, a = signal.butter(2, 2400 / (SR / 2), btype='high')
    burst = signal.lfilter(b, a, n) * np.exp(-t * 11)
    shimmer = np.sin(2 * np.pi * 4200 * t) * np.exp(-t * 16) * 0.3
    return burst + shimmer
def whale_groan():
    t = tt(0.95)
    f = 135 - 32 * np.sin(np.pi * t / 0.95)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.35 * np.sin(2 * np.pi * np.cumsum(f * 2) / SR)) * np.sin(np.linspace(0, np.pi, len(t)))
def screech_sfx():
    t = tt(0.38)
    return (np.sin(2 * np.pi * (1480 - 380 * t) * t) + 0.4 * np.sin(2 * np.pi * 2200 * t)) * np.exp(-t * 7.5)
def piano_note(f=880.0):
    t = tt(1.25)
    return (0.65 * np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * f * 2 * t) + 0.1 * np.sin(2 * np.pi * f * 3 * t)) * np.exp(-t * 3.8)
def whoosh_sfx(dur=0.22):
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

for sh in ('inspector', 'nickname', 'rivals', 'storm80', 'storm100', 'storm130', 'physics', 'car', 'morning'):
    if sh in SHOT: place(SHOT[sh] - 0.08, whoosh_sfx(), -13.5)

place(0.15, boom_sfx(), -8.0)

for w, snd, db in [
    ('pen', clack_sfx(), -9.5), ('पेन', clack_sfx(), -9.5),
    ('newspapers', thud_sfx(), -8.0), ('अखबारों', thud_sfx(), -8.0),
    ('rip', wind_gust(0.85), -10.0), ('बोर्ड', wind_gust(0.85), -10.0),
    ('groaning', whale_groan(), -10.5), ('व्हेल', whale_groan(), -10.5),
    ('popping', glass_shatter(), -8.5), ('बाहर', glass_shatter(), -8.5),
    ('wakes', boom_sfx(), -8.5), ('जाग', boom_sfx(), -8.5),
    ('brakes', screech_sfx(), -9.5), ('ब्रेक', screech_sfx(), -9.5),
    ('ripple', piano_note(880.0), -8.0), ('लहर', piano_note(880.0), -8.0),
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
