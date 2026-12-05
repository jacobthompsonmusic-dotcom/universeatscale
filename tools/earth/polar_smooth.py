# Smooths the polar caps of the cloud channel (blue) of solar-system/earth/relief-clouds*.jpg.
# The satellite cloud composite has no real data near the poles: its top and bottom rows are stretched-out smears that differ
# row to row, which on the globe show as concentric rings round each pole. Within ~14° of a pole the rows are blended toward a
# version smoothed across latitude (sigma growing toward the pole), and the last ~2° toward the ring average, so the caps read
# as soft cloud. Red (elevation) and green (land) are kept; saved 4:4:4 so the channels don't bleed into each other.
# usage: python3 tools/earth/polar_smooth.py solar-system/earth/relief-clouds.jpg [more files]
import sys, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter1d
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
for f in sys.argv[1:]:
    im = np.asarray(Image.open(f).convert('RGB')).astype(np.float32); H, W = im.shape[:2]; B = im[:, :, 2]
    lat = 90 - (np.arange(H) + 0.5) / H * 180; k = H / 2048
    out = B.copy()
    for sgn in (1, -1):
        rows = np.where(sgn * lat > 74)[0]
        cap = B[rows] if sgn > 0 else B[rows][::-1]          # row 0 = nearest the pole
        la = np.abs(lat[rows]) if sgn > 0 else np.abs(lat[rows])[::-1]
        sm = cap.copy()
        for s in (4, 10, 22):                                 # stronger smoothing the nearer the pole
            g = gaussian_filter1d(cap, s * k, axis=0, mode='nearest'); g = gaussian_filter1d(g, s * k * 2, axis=1, mode='wrap')
            w = ss(74 + s * 0.35, 80 + s * 0.4, la)[:, None]; sm = sm * (1 - w) + g * w
        mean = gaussian_filter1d(cap.mean(axis=1), 6 * k, mode='nearest')[:, None]
        w = ss(86, 89.5, la)[:, None]; sm = sm * (1 - w) + mean * w
        out[rows] = sm if sgn > 0 else sm[::-1]
    im[:, :, 2] = out
    Image.fromarray(np.clip(im + 0.5, 0, 255).astype(np.uint8)).save(f, quality=88, subsampling=0, optimize=True)
    print(f, 'done')
