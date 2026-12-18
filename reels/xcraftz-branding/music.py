"""Minimal clean audio bed for branding still reel -> public/<story_id>/bed.wav."""
import sys
from pathlib import Path
import numpy as np
from scipy.io import wavfile

SR = 48000
P = Path(__file__).resolve().parents[3]
STORY = sys.argv[1] if len(sys.argv) > 1 else Path(__file__).resolve().parent.name
out_wav = P / f'public/{STORY}/bed.wav'
out_wav.parent.mkdir(parents=True, exist_ok=True)
wavfile.write(out_wav, SR, np.zeros((SR * 5, 2), dtype=np.int16))
print(f'BED READY: {out_wav}')
