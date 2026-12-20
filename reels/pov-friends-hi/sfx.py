#!/usr/bin/env python3
"""Procedural word-synced SFX mixer for POV Friends Hindi Reel (zero external packs)."""
from __future__ import annotations
import json, re, sys, wave
from pathlib import Path
import numpy as np
from scipy import signal

SR = 48000
ROOT = Path(__file__).resolve().parents[3]
STORY = sys.argv[1] if len(sys.argv) > 1 else 'pov-friends-hi'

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

rng = np.random.default_rng(7711)

def make_swish(dur=0.20, bright=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    b, a = signal.butter(2, [min(0.9, 440 * bright / (SR / 2)), min(0.95, 3100 * bright / (SR / 2))], 'band')
    f = signal.lfilter(b, a, rng.standard_normal(n))
    env = np.sin(np.pi * t / dur) ** 1.6
    out = f * env
    return out / max(1e-6, float(np.abs(out).max()))

def make_punch():
    n = int(0.24 * SR); t = np.arange(n) / SR
    sub = np.sin(2 * np.pi * (46 + 120 * np.exp(-t * 36)) * t) * np.exp(-t * 13)
    snap = signal.lfilter(*signal.butter(2, 1700 / (SR / 2), 'low'), rng.standard_normal(n)) * np.exp(-t * 52)
    s = sub * 0.85 + snap * 0.35
    return s / max(1e-6, float(np.abs(s).max()))

def make_pop(freq=580.0):
    n = int(0.11 * SR); t = np.arange(n) / SR
    s = np.sin(2 * np.pi * (freq + 420 * np.exp(-t * 45)) * t) * np.exp(-t * 28)
    return s / max(1e-6, float(np.abs(s).max()))

def make_chime(notes=(784.0, 988.0, 1175.0)):
    n = int(0.62 * SR); s = np.zeros(n)
    for idx, f in enumerate(notes):
        off = int(idx * 0.08 * SR); m = n - off; t = np.arange(m) / SR
        s[off:] += (np.sin(2 * np.pi * f * t) + 0.2 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 5.8) * np.minimum(1.0, t / 0.008)
    return s / max(1e-6, float(np.abs(s).max()))

def make_ping():
    n = int(0.32 * SR); t = np.arange(n) / SR
    s = (np.sin(2 * np.pi * 1046 * t) + 0.45 * np.sin(2 * np.pi * 1568 * t)) * np.exp(-t * 11)
    return s / max(1e-6, float(np.abs(s).max()))

def make_boom():
    n = int(0.42 * SR); t = np.arange(n) / SR
    s = np.sin(2 * np.pi * (38 + 90 * np.exp(-t * 18)) * t) * np.exp(-t * 7.5)
    return s / max(1e-6, float(np.abs(s).max()))

bed = read_wav(ROOT / f'public/{STORY}/bed.wav')
N = len(bed)
fx = np.zeros(N, dtype=np.float64)
amb = signal.lfilter(*signal.butter(2, 620 / (SR / 2), 'low'), rng.standard_normal(N))
fx += (amb / max(1e-6, float(np.sqrt(np.mean(amb ** 2))))) * (10.0 ** (-44.0 / 20.0))

ev: list[tuple[float, np.ndarray, float]] = []
for tk in KEYS_DOC.get('keys', [])[1:]:
    ev.append((max(0.0, float(tk['keys'][0]['t']) - 0.08), make_swish(0.20, 1.15), -19.0))
for q in KEYS_DOC.get('kicks', []):
    ev.append((float(q['t']), make_punch(), -11.5))

# Word-synced story hits (Devanagari + English)
for shot_n, w, fn, db in [
    ('hook', 'दोस्त', make_boom, -12.0),
    ('imagine', 'असली', make_ping, -13.5),
    ('three_faces', 'पसंद', lambda: make_pop(540), -14.0),
    ('three_faces', 'बुराई', lambda: make_pop(420), -13.0),
    ('three_faces', 'सामने', make_punch, -12.0),
    ('how', 'कैसे', make_boom, -10.5),
    ('app_share', 'WhatsApp', make_ping, -13.5),
    ('app_share', 'Instagram', lambda: make_pop(720), -13.5),
    ('anon_inbox', 'मैसेज', lambda: make_chime((880.0, 1175.0)), -13.0),
    ('twist', 'शक', lambda: make_pop(480), -13.0),
    ('twist', 'उसी', make_boom, -10.5),
    ('cta_loop', 'डाउनलोड', lambda: make_chime((659.0, 880.0, 1047.0)), -13.5),
    ('cta_loop', 'भरोसा', make_boom, -12.5),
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
