"""Procedural WWII cinematic SFX mixed into public/<story_id>/bed_sfx.wav."""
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

rng = np.random.default_rng(1944)
def tt(d): return np.arange(int(d * SR)) / SR
def thud_sfx():
    t = tt(0.24)
    return np.sin(2 * np.pi * (88 * np.exp(-t * 15) + 34) * t) * np.exp(-t * 14)
def whoosh_sfx(dur=0.25):
    t = tt(dur); n = rng.standard_normal(len(t))
    b, a = signal.butter(2, [340 / (SR / 2), 2400 / (SR / 2)], btype='band')
    return signal.lfilter(b, a, n) * (np.sin(np.linspace(0, np.pi, len(t))) ** 1.5)
def marker_sfx():
    t = tt(0.14); f = np.linspace(500, 960, len(t))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 20)
def sonar_sfx():
    t = tt(0.45)
    return np.sin(2 * np.pi * 780 * t) * np.exp(-t * 6.5)
def chord_sfx():
    t = tt(0.5)
    return (0.5 * np.sin(2 * np.pi * 440 * t) + 0.35 * np.sin(2 * np.pi * 554 * t) + 0.3 * np.sin(2 * np.pi * 659 * t)) * np.exp(-t * 6)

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

for sh in ('warroom', 'chalk', 'ocean', 'finale'):
    if sh in SHOT:
        place(SHOT[sh] - 0.08, whoosh_sfx(), -13.0)

for w, snd, db in [
    ('bullet', thud_sfx(), -11.0), ('गोलियों', thud_sfx(), -11.0),
    ('laughing', thud_sfx(), -9.5), ('हँस', thud_sfx(), -9.5),
    ('engine', marker_sfx(), -10.0), ('इंजन', marker_sfx(), -10.0),
    ('cockpit', marker_sfx(), -10.0), ('कॉकपिट', marker_sfx(), -10.0),
    ('spy', thud_sfx(), -9.0), ('जासूस', thud_sfx(), -9.0),
    ('ocean', sonar_sfx(), -9.0), ('गहराई', sonar_sfx(), -9.0),
    ('home', chord_sfx(), -9.5), ('लौट', chord_sfx(), -9.5),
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
