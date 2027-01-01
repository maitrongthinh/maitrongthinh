"""Cuts the black sky and the void out of the two landscape plates.

The plates are one landmass on pure black. With an alpha channel the type can sit
*behind* the ridge line instead of on top of a rectangle.

Usage (author-time only, needs Pillow and numpy):
  python scripts/bake-land.py
Reads assets/land-bare.webp and assets/land-grown.webp, writes public/images/.
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

masks = {}
for name in ('bare', 'grown'):
    img = Image.open(f'assets/land-{name}.webp').convert('RGB')
    rgb = np.asarray(img, np.uint8)
    lum = np.asarray(img.filter(ImageFilter.GaussianBlur(1.6)), np.float32).max(axis=2)
    h, w = lum.shape
    solid = lum > 20
    # A lone compression speck in the sky is not rock: require support around it.
    support = np.asarray(Image.fromarray((solid * 255).astype(np.uint8))
                         .filter(ImageFilter.BoxBlur(5)), np.float32) / 255
    solid &= support > 0.22

    mask = np.zeros((h, w), np.uint8)
    for x in range(w):
        ys = np.flatnonzero(solid[:, x])
        if ys.size:
            mask[ys[0]:ys[-1] + 1, x] = 255
    # Closing smooths column-to-column jumps without eating the silhouette.
    m = Image.fromarray(mask).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(7))
    m = m.filter(ImageFilter.GaussianBlur(1.1))
    masks[name] = np.asarray(m)
    path = Path(f'public/images/land-{name}.webp')
    Image.fromarray(np.dstack([rgb, masks[name]]), 'RGBA').save(path, quality=84, method=6)
    print(path, (w, h), path.stat().st_size // 1024, 'KB')
