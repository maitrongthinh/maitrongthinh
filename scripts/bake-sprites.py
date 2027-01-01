"""Bakes `assets/hero.mp4` into the head-track sprite sheet, offline.

The clip is one continuous head turn, left profile to right profile, in a single
keyframe at 4K, so the browser cannot seek it per cursor position. This cuts it
into tiles once; the client only blits. Three things are fixed at bake time so
the browser does not have to:

  - the bust is cropped and centred per frame, so the head turns in place;
  - the studio backdrop is divided out to the page's exact paper colour, so the
    canvas has no visible edge at any width;
  - frames are sampled by how much the head moved, not by time. The last third of
    the clip barely turns, and even sampling left a third of the screen dead.

Usage (author-time only, needs ffmpeg, Pillow and numpy):
  python scripts/bake-sprites.py
"""
import subprocess
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image

SRC = Path('assets/hero.mp4')
OUT = Path('public/images/hero-sprites.webp')
FRAMES, COLS = 24, 6            # keep in step with `heroVideo` in content.ts
TILE_W, TILE_H = 620, 640
CROP_W, CROP_H = 1046, 1080     # in 1920-wide source pixels
PAPER = np.array([0xF2, 0xF0, 0xEB], np.float32)

with tempfile.TemporaryDirectory() as tmp:
    subprocess.run(
        ['ffmpeg', '-v', 'error', '-i', str(SRC), '-vf', 'scale=1920:-1', f'{tmp}/%03d.png'],
        check=True,
    )
    frames = [np.asarray(Image.open(p).convert('RGB'), np.float32)
              for p in sorted(Path(tmp).glob('*.png'))]

# Equal steps of head movement rather than equal steps of time.
heads = [f[60:560, 1000:1750].mean(axis=2)[::4, ::4] for f in frames]
motion = np.array([0.0] + [np.abs(b - a).mean() for a, b in zip(heads, heads[1:])])
motion = np.clip(motion - np.percentile(motion, 5) * 0.8, 0, None)
travel = np.cumsum(motion)
picks = [int(np.argmin(np.abs(travel - t))) for t in np.linspace(0, travel[-1], FRAMES)]
print('frames', picks)


def centre(frame):
    """Horizontal centre of the shoulders — steadier than the head while it turns."""
    dark = np.clip(150 - frame[820:1060].mean(axis=2), 0, None).sum(axis=0)
    return float((dark * np.arange(dark.size)).sum() / dark.sum())


centres = np.array([centre(f) for f in frames])
centres = np.convolve(np.pad(centres, 4, 'edge'), np.ones(9) / 9, 'valid')

rows = -(-FRAMES // COLS)
sheet = Image.new('RGB', (TILE_W * COLS, TILE_H * rows), tuple(int(v) for v in PAPER))
for n, i in enumerate(picks):
    frame = frames[i]
    left = int(min(max(round(centres[i] - CROP_W / 2), 0), frame.shape[1] - CROP_W))
    tile = frame[:CROP_H, left:left + CROP_W]
    backdrop = np.median(frame[40:700, 40:600].reshape(-1, 3), axis=0)
    ratio = np.minimum(tile / backdrop, 1.0)
    # Anything within a few percent of the backdrop becomes exactly paper.
    k = np.clip((ratio.min(axis=2, keepdims=True) - 0.86) / 0.09, 0, 1)
    ratio = ratio * (1 - k) + k
    img = Image.fromarray((ratio * PAPER + 0.5).astype(np.uint8))
    sheet.paste(img.resize((TILE_W, TILE_H), Image.LANCZOS),
                ((n % COLS) * TILE_W, (n // COLS) * TILE_H))

sheet.save(OUT, quality=80, method=6)
print(OUT, sheet.size, OUT.stat().st_size // 1024, 'KB')
