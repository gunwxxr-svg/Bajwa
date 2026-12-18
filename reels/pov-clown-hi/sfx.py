"""Procedural comedy & UI SFX mixed into public/<story_id>/bed_sfx.wav."""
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

rng = np.random.default_rng(88)
def tt(d): return np.arange(int(d * SR)) / SR
def pop_sfx(f0=520.0, f1=980.0, dur=0.14):
    t = tt(dur); f = np.linspace(f0, f1, len(t))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 20)
def chime_sfx():
    t = tt(0.32)
    return (0.55 * np.sin(2 * np.pi * 880 * t) + 0.45 * np.sin(2 * np.pi * 1320 * t)) * np.exp(-t * 10)
def whoosh_sfx(dur=0.22):
    t = tt(dur); n = rng.standard_normal(len(t))
    b, a = signal.butter(2, [400 / (SR / 2), 2600 / (SR / 2)], btype='band')
    return signal.lfilter(b, a, n) * (np.sin(np.linspace(0, np.pi, len(t))) ** 1.5)
def thud_sfx():
    t = tt(0.18)
    return np.sin(2 * np.pi * (95 * np.exp(-t * 16) + 38) * t) * np.exp(-t * 17)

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

for sh in ('backstab', 'app', 'cta'):
    if sh in SHOT: place(SHOT[sh] - 0.08, whoosh_sfx(), -13.5)

for w, snd, db in [
    ('शरीफ', pop_sfx(500, 920), -11.0), ('innocent', pop_sfx(500, 920), -11.0),
    ('अच्छा', pop_sfx(580, 1080), -11.0), ('best', pop_sfx(580, 1080), -11.0),
    ('बुराई', thud_sfx(), -9.0), ('clown', thud_sfx(), -9.0),
    ('पोल', chime_sfx(), -9.5), ('exposed', chime_sfx(), -9.5),
    ('लिंक', pop_sfx(640, 1240), -10.0), ('link', pop_sfx(640, 1240), -10.0),
    ('मैसेज', chime_sfx(), -9.0), ('messages', chime_sfx(), -9.0),
    ('किस्मत', thud_sfx(), -9.5), ('survives', thud_sfx(), -9.5),
    ('असली', chime_sfx(), -8.5), ('truth', chime_sfx(), -8.5),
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
