# The Milky Way photo with its individual stars taken out (for Stars off + Milky Way on): sky/mw8k.jpg -> sky/mwglow4k.jpg, sky/mwglow2k.jpg
# usage: python3 tools/sky/starless.py   (needs numpy, opencv-python-headless)
# A star is a small spot brighter than what surrounds it: find those at several sizes, mask them, and fill from the unmasked
# glow around them. Clouds and dust lanes are wider than the spots, so they stay as photographed.
import os, numpy as np, cv2
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'sky')
im = cv2.imread(os.path.join(D, 'mw8k.jpg'))
im = cv2.resize(im, (4096, 2048), interpolation=cv2.INTER_AREA).astype(np.float32); H, W = im.shape[:2]; P = 256
im = np.concatenate([im[:, -P:], im, im[:, :P]], 1)            # wrap round, so there is no seam at the edge
def band(y0, y1):                                              # one strip of latitude: spots are stretched sideways by 1/cos b
    pad = 70; a, b = max(0, y0 - pad), min(H, y1 + pad); s = im[a:b].copy()
    k = min(6, 1 / max(0.05, np.cos(((y0 + y1) / 2 / H - 0.5) * np.pi)))
    el = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * int(r * k) + 1, 2 * r + 1))
    for r, rel, ab in ((5, .9, 26), (3, .45, 9), (2, .22, 4), (1, .08, 2.5)):   # big bright stars first, then finer
        L = cv2.GaussianBlur(s.max(2), (0, 0), 0.8)
        base = cv2.GaussianBlur(cv2.morphologyEx(L, cv2.MORPH_OPEN, el(r)), (0, 0), r * k * .6, sigmaY=r * .6)
        m = ((L - base) > ab + rel * base).astype(np.uint8)
        m = cv2.dilate(m, el(max(1, r // 3)))
        w = (1 - m).astype(np.float32); num = np.zeros_like(s); den = np.zeros_like(w)
        for q, g in ((.5, 1), (1.2, 1e-2), (3, 1e-4), (8, 1e-7)):        # nearest clean glow counts most; wider only where there is none
            f = lambda x: cv2.GaussianBlur(x, (0, 0), max(1, r * q) * k, sigmaY=max(1, r * q))
            num += g * f(s * w[..., None]); den += g * f(w)
        t = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 1)[..., None]; t = np.maximum(t, m[..., None])
        s = s * (1 - t) + t * num / np.maximum(den, 1e-12)[..., None]
    return s[y0 - a:y1 - a]
from concurrent.futures import ThreadPoolExecutor
cv2.setNumThreads(1); N = 32
with ThreadPoolExecutor(4) as ex: out = np.concatenate(list(ex.map(lambda i: band(i * H // N, (i + 1) * H // N), range(N))), 0)
out = cv2.GaussianBlur(out, (0, 0), 0.6)[:, P:-P]
for w, n, q in ((4096, 'mwglow4k', 90), (2048, 'mwglow2k', 88)):
    o = cv2.resize(out, (w, w // 2), interpolation=cv2.INTER_AREA); o += np.random.default_rng(1).uniform(-.5, .5, o.shape[:2])[..., None]   # dither: no banding in the smooth parts
    cv2.imwrite(os.path.join(D, n + '.jpg'), np.clip(o, 0, 255).round().astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, q])
