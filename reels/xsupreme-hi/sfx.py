"""Procedural gaming & UI SFX mixed cleanly into public/<story_id>/bed_sfx.wav."""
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

rng = np.random.default_rng(77)
def tt(d): return np.arange(int(d * SR)) / SR
def pop_sfx(f0=540.0, f1=1120.0, dur=0.14):
    t = tt(dur); f = np.linspace(f0, f1, len(t))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 20)
def powerup_sfx():
    t = tt(0.36)
    return (0.5 * np.sin(2 * np.pi * 660 * t) + 0.35 * np.sin(2 * np.pi * 990 * t) + 0.25 * np.sin(2 * np.pi * 1320 * t)) * np.exp(-t * 9)
def whoosh_sfx(dur=0.22):
    t = tt(dur); n = rng.standard_normal(len(t))
    b, a = signal.butter(2, [420 / (SR / 2), 2800 / (SR / 2)], btype='band')
    return signal.lfilter(b, a, n) * (np.sin(np.linspace(0, np.pi, len(t))) ** 1.5)
def thud_sfx():
    t = tt(0.2)
    return np.sin(2 * np.pi * (95 * np.exp(-t * 16) + 38) * t) * np.exp(-t * 17)

bed_path = P / f'public/{STORY}/bed.wav'
with wave.open(str(bed_path), 'rb') as wf:
    raw = np.frombuffer(wf.readframes(wf.getnframes()), np.int16).astype(np.float32) / 32768.0
    bed = raw.reshape(-1, wf.getnchannels())

fx = np.zeros(len(bed), dtype=np.float32)
def place(t_s: float | None, snd: np.ndarray, db: float):
    if t_s is None or t_s < 0:
        return
    s = (snd / max(1e-6, float(np.abs(snd).max()))) * (10.0 ** (db / 20.0))
    i = int(t_s * SR)
    n = min(len(s), len(fx) - i)
    if n > 0 and i >= 0:
        fx[i:i + n] += s[:n].astype(np.float32)

for sh in ('search', 'xsupreme', 'cta'):
    if sh in SHOT:
        place(SHOT[sh] - 0.08, whoosh_sfx(), -13.5)

for w, snd, db in [
    ('PUBG', pop_sfx(480, 920), -11.0),
    ('GTA', thud_sfx(), -8.5),
    ('नहीं', thud_sfx(), -10.0),
    ('XSUPREME', powerup_sfx(), -8.5),
    ('2D', pop_sfx(520, 1020), -10.5),
    ('Horror', pop_sfx(380, 760), -10.5),
    ('Adventure', pop_sfx(620, 1200), -10.5),
    ('Racing', pop_sfx(740, 1440), -10.0),
    ('विजिट', powerup_sfx(), -8.5),
    ('World', powerup_sfx(), -8.5),
]:
    place(word_time(w), snd, db)

out = bed + fx[:, None]
peak = float(np.abs(out).max())
if peak > 0.94:
    out = out * (0.94 / peak)
out_path = P / f'public/{STORY}/bed_sfx.wav'
with wave.open(str(out_path), 'wb') as wf:
    wf.setnchannels(out.shape[1])
    wf.setsampwidth(2)
    wf.setframerate(SR)
    wf.writeframes((out * 32767.0).astype(np.int16).tobytes())
print(f'SFX READY: {out_path} (peak={float(np.abs(out).max()):.3f})')
