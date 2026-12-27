# Gives the sharp NASA star map (sky/mw16_*.jpg, built by make.py + colour.py) the colours of the old ESO/S. Brunier photo
# (commons/6/60/ESO_-_Milky_Way.jpg) while keeping its own sharpness: in Lab, the map's local average colour (a, b blurred over
# ~0.7°) is swapped for the ESO photo's, and the fine colour detail and all the brightness (L) stay the map's own. The ESO photo
# sits ~3.1° west and ~1.2° south of the map in the band (measured by correlation), so it is shifted onto the map first.
# usage: python3 tools/sky/palette.py prev   → /tmp/pal_prev.jpg (before / after / ESO)
#        python3 tools/sky/palette.py all    → rewrites sky/mw16_0.jpg, mw16_1.jpg, mw8k.jpg, mw2k.jpg (bump ?c= in the pages)
# Run it on the colour.py output only once (keep a copy: it is not idempotent). Originals of this step: git history before Dec 5 2026.
import sys, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates
from skimage.color import rgb2lab, lab2rgb
Image.MAX_IMAGE_PIXELS = None
R = 'sky/'; LW, LH = 4096, 2048; SIG = 8; STRENGTH = float(sys.argv[2]) if len(sys.argv) > 2 else 1.0
eso = np.asarray(Image.open('commons/6/60/ESO_-_Milky_Way.jpg').convert('RGB').resize((LW, LH), Image.LANCZOS), np.float32) / 255
eso = np.roll(np.roll(eso, round(-26 * LW / 3000), 1), round(10 * LH / 1500), 0)
nas = np.asarray(Image.open(R + 'mw8k.jpg').convert('RGB').resize((LW, LH), Image.LANCZOS), np.float32) / 255
def blur_ab(img):
    lab = rgb2lab(img); return [gaussian_filter(lab[..., c], SIG, mode=('nearest', 'wrap')) for c in (1, 2)]
Ea, Eb = blur_ab(eso); Na, Nb = blur_ab(nas)
Da, Db = (Ea - Na) * STRENGTH, (Eb - Nb) * STRENGTH       # how far the map's local colour is from the photo's
def fix(rgb, x0, y0, W, H):   # rgb: uint8 block of a full map W×H wide/high, placed at (x0, y0)
    h, w = rgb.shape[:2]; lab = rgb2lab(rgb.astype(np.float32) / 255)
    ys = (np.arange(h) + y0 + 0.5) * LH / H - 0.5; xs = (np.arange(w) + x0 + 0.5) * LW / W - 0.5
    Y, X = np.meshgrid(ys, xs, indexing='ij'); co = [Y, X]
    lab[..., 1] += map_coordinates(Da, co, order=1, mode='grid-wrap'); lab[..., 2] += map_coordinates(Db, co, order=1, mode='grid-wrap')
    return np.clip(lab2rgb(lab) * 255 + 0.5, 0, 255).astype(np.uint8)
if sys.argv[1] == 'prev':
    small = (nas * 255).astype(np.uint8)
    out = fix(small, 0, 0, LW, LH)
    crop = lambda a: Image.fromarray(a).crop((1300, 700, 2800, 1350))
    c = Image.new('RGB', (1500, 1950)); c.paste(crop(small), (0, 0)); c.paste(crop(out), (0, 650)); c.paste(crop((eso * 255).astype(np.uint8)), (0, 1300))
    c.resize((1000, 1300), Image.LANCZOS).save('/tmp/pal_prev.jpg', quality=90)
else:
    full = Image.new('RGB', (16384, 8192))
    for i in (0, 1):
        A = np.asarray(Image.open(f'{R}mw16_{i}.jpg').convert('RGB')); out = np.empty_like(A)
        for y in range(0, 8192, 512): out[y:y + 512] = fix(A[y:y + 512], 8192 * i, y, 16384, 8192); print(i, y, flush=True)
        im = Image.fromarray(out); im.save(f'{R}mw16_{i}.jpg', quality=84, optimize=True, progressive=True); full.paste(im, (8192 * i, 0))
    full.resize((8192, 4096), Image.LANCZOS).save(R + 'mw8k.jpg', quality=86, optimize=True, progressive=True)
    full.resize((2048, 1024), Image.LANCZOS).save(R + 'mw2k.jpg', quality=88, optimize=True, progressive=True)
    full.resize((4096, 2048), Image.LANCZOS).save(R + 'mw4k.jpg', quality=74, optimize=True, progressive=True)   # phones
