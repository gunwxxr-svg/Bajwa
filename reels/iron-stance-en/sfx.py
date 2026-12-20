#!/usr/bin/env python3
"""Procedural punch/whoosh/chime SFX mixer for Iron Stance (EN + HI cues)."""
from __future__ import annotations
import json, re, sys, wave
from pathlib import Path
import numpy as np
from scipy import signal

SR = 48000
ROOT = Path(__file__).resolve().parents[3]
STORY = sys.argv[1] if len(sys.argv) > 1 else 'iron-stance-en'

tl = (ROOT / f'src/videos/{STORY}/timeline.ts').read_text(encoding='utf-8')
SHOT = json.loads(re.search(r'SHOT_REAL[^=]*=\s*(\{.*?\});', tl).group(1))
WORDS = json.loads(re.search(r'WORDS_REAL[^=]*=\s*(\[.*?\]);', tl, re.S).group(1))
keys_path = ROOT / f'data/{STORY}/keys.json'
KEYS_DOC = json.loads(keys_path.read_text(encoding='utf-8')) if keys_path.is_file() else {'keys': [], 'kicks': []}

def norm(s: str) -> str:
    return re.sub(r'[^\w\u0900-\u097f]', '', s.lower())

def find_word(shot_name: str, word: str) -> float | None:
    if shot_name not in SHOT:
        return None
    t0 = float(SHOT[shot_name])
    tgt = norm(word)
    for w, s, _ in WORDS:
        if float(s) >= t0 - 0.02 and norm(w) == tgt:
            return float(s)
    return None

def read_wav(p: Path) -> np.ndarray:
    with wave.open(str(p), 'rb') as f:
        x = np.frombuffer(f.readframes(f.getnframes()), np.int16).astype(np.float64) / 32768.0
        return x.reshape(-1, f.getnchannels())

rng = np.random.default_rng(9102)

def make_swish(dur=0.22, bright=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    b, a = signal.butter(2, [min(0.9, 420 * bright / (SR / 2)), min(0.95, 3100 * bright / (SR / 2))], 'band')
    f = signal.lfilter(b, a, rng.standard_normal(n))
    out = f * (np.sin(np.pi * t / dur) ** 1.6)
    return out / max(1e-6, float(np.abs(out).max()))

def make_punch():
    n = int(0.28 * SR); t = np.arange(n) / SR
    sub = np.sin(2 * np.pi * (42 + 135 * np.exp(-t * 32)) * t) * np.exp(-t * 11)
    snap = signal.lfilter(*signal.butter(2, 1800 / (SR / 2), 'low'), rng.standard_normal(n)) * np.exp(-t * 48)
    s = sub * 0.85 + snap * 0.40
    return s / max(1e-6, float(np.abs(s).max()))

def make_boom():
    n = int(0.46 * SR); t = np.arange(n) / SR
    s = np.sin(2 * np.pi * (34 + 95 * np.exp(-t * 16)) * t) * np.exp(-t * 6.8)
    return s / max(1e-6, float(np.abs(s).max()))

def make_pop(freq=580.0):
    n = int(0.11 * SR); t = np.arange(n) / SR
    s = np.sin(2 * np.pi * (freq + 420 * np.exp(-t * 45)) * t) * np.exp(-t * 28)
    return s / max(1e-6, float(np.abs(s).max()))

def make_chime(notes=(659.0, 880.0, 1047.0)):
    n = int(0.66 * SR); s = np.zeros(n)
    for idx, f in enumerate(notes):
        off = int(idx * 0.08 * SR); m = n - off; t = np.arange(m) / SR
        s[off:] += (np.sin(2 * np.pi * f * t) + 0.22 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 5.6) * np.minimum(1.0, t / 0.008)
    return s / max(1e-6, float(np.abs(s).max()))

bed = read_wav(ROOT / f'public/{STORY}/bed.wav')
N = len(bed)
fx = np.zeros(N, dtype=np.float64)
amb = signal.lfilter(*signal.butter(2, 600 / (SR / 2), 'low'), rng.standard_normal(N))
fx += (amb / max(1e-6, float(np.sqrt(np.mean(amb ** 2))))) * (10.0 ** (-44.0 / 20.0))

ev: list[tuple[float, np.ndarray, float]] = []
for tk in KEYS_DOC.get('keys', [])[1:]:
    ev.append((max(0.0, float(tk['keys'][0]['t']) - 0.08), make_swish(0.21, 1.1), -19.0))
for q in KEYS_DOC.get('kicks', []):
    ev.append((float(q['t']), make_punch(), -11.0))

for shot_n, w, fn, db in [
    ('hook', 'hit', make_punch, -11.5),
    ('hook', 'मारे', make_punch, -11.5),
    ('wrestler', 'lift', make_boom, -12.0),
    ('wrestler', 'घोड़ा', make_boom, -12.0),
    ('punch1', 'punched', make_punch, -10.5),
    ('punch1', 'घूंसा', make_punch, -10.5),
    ('punch2', 'immortal', lambda: make_chime((659.0, 988.0, 1318.0)), -13.0),
    ('punch2', 'अमर', lambda: make_chime((659.0, 988.0, 1318.0)), -13.0),
    ('trainer', 'feet', lambda: make_pop(620.0), -13.5),
    ('trainer', 'पैरों', lambda: make_pop(620.0), -13.5),
    ('together', 'together', lambda: make_pop(460.0), -13.5),
    ('together', 'जोड़कर', lambda: make_pop(460.0), -13.5),
    ('knockdown', 'fell', make_boom, -9.8),
    ('knockdown', 'गिर', make_boom, -9.8),
    ('diagram_wide', 'balance', lambda: make_chime((587.0, 880.0)), -13.5),
    ('diagram_wide', 'संतुलन', lambda: make_chime((587.0, 880.0)), -13.5),
    ('diagram_narrow', 'force', make_punch, -12.0),
    ('diagram_narrow', 'धक्का', make_punch, -12.0),
    ('sting', 'changed', lambda: make_chime((784.0, 988.0, 1175.0)), -12.5),
    ('sting', 'बदल', lambda: make_chime((784.0, 988.0, 1175.0)), -12.5),
]:
    wt = find_word(shot_n, w)
    if wt is not None:
        ev.append((wt, fn(), db))

for t_ev, samp, db in ev:
    i0 = int(t_ev * SR)
    if 0 <= i0 < N:
        n = min(len(samp), N - i0)
        fx[i0 : i0 + n] += samp[:n] * (10.0 ** (db / 20.0))

out = bed + fx[:, None]
peak = float(np.abs(out).max())
if peak > 0.94:
    out *= 0.94 / peak

out_wav = ROOT / f'public/{STORY}/bed_sfx.wav'
with wave.open(str(out_wav), 'wb') as f:
    f.setnchannels(out.shape[1])
    f.setsampwidth(2)
    f.setframerate(SR)
    f.writeframes((out * 32767).astype(np.int16).tobytes())
print(f'SFX READY: {out_wav} ({len(ev)} hits, peak={float(np.abs(out).max()):.3f})')
