"""Fetch New York State's 2018 aerial photo of Midtown and turn it to the model's axes.

Usage: python source/city_pipeline/make_aerial.py [CACHE_DIR]
Writes source/aerial/{near,mid,far}_{4k,2k}.webp: squares 2,000, 8,000 and 32,000 ft across, centered on the
tower, with 34th Street's side (+y) at the top. The photo was taken in spring 2018 with the sun in the southeast;
its shadows are brightened here so they do not fight the model's own sun. New Jersey is not covered.
Source: NYS ITS Geospatial Services, https://orthos.its.ny.gov. Needs numpy and Pillow.
"""
import io
import math
import os
import sys
import urllib.request

import numpy as np
from PIL import Image, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(os.path.dirname(HERE), 'aerial')
CACHE = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, 'aerial_cache')
URL = ('https://orthos.its.ny.gov/arcgis/rest/services/wms/2018/MapServer/export?bbox={:.2f},{:.2f},{:.2f},{:.2f}'
       '&bboxSR=2263&imageSR=2263&size={},{}&format=jpg&f=image')
# state plane feet (EPSG:2263) from model feet: X = u cos b + v sin b, Y = -u sin b + v cos b, with u = x + CX, v = y + CY
CX, CY, B = 762375.5, 663547.0, math.radians(28.93)
Image.MAX_IMAGE_PIXELS = None


def state(x, y):
    u, v = x + CX, y + CY
    return u * math.cos(B) + v * math.sin(B), -u * math.sin(B) + v * math.cos(B)


def tile(x0, y0, x1, y1, n):
    f = os.path.join(CACHE, f'{x0:.0f}_{y0:.0f}_{x1 - x0:.0f}_{n}.jpg')
    if not os.path.exists(f):
        q = urllib.request.Request(URL.format(x0, y0, x1, y1, n, n), headers={'User-Agent': 'EmpireStateTwin/1.0 (github.com/AzJester/empire_state)'})
        data = urllib.request.urlopen(q, timeout=180).read()
        Image.open(io.BytesIO(data)).verify()
        open(f, 'wb').write(data)
    return Image.open(f).convert('RGB')


def square(H, size):
    """the photo for |x|, |y| < H feet, size pixels a side, top row at +y"""
    c, half = state(0, 0), H * (math.cos(B) + math.sin(B)) + 4
    ft = 2 * H / size                                   # feet a pixel wanted
    n = int(math.ceil(half / ft / 2) * 2)               # pixels in each of four tiles
    im = Image.new('RGB', (2 * n, 2 * n))
    for i in (0, 1):
        for j in (0, 1):
            x0, y0 = c[0] - half + i * half, c[1] - half + j * half
            im.paste(tile(x0, y0, x0 + half, y0 + half, n), (i * n, (1 - j) * n))
    k = 2 * n / (2 * half)                              # source pixels a foot
    cs, sn = math.cos(B), math.sin(B)
    # output pixel (p, q) -> model (x, y) -> state plane offset -> source pixel
    a, b = 2 * H / size * cs * k, -2 * H / size * sn * k
    d, e = 2 * H / size * sn * k, 2 * H / size * cs * k
    x0, y0 = -H + H / size, H - H / size
    X, Y = x0 * cs + y0 * sn, -x0 * sn + y0 * cs
    return im.transform((size, size), Image.AFFINE, (a, b, (X + half) * k, d, e, (half - Y) * k), Image.BICUBIC)


def lift(im):
    """brighten the photo's own shadows: they are dark and blue, since only the sky lights them"""
    s = np.asarray(im, np.float32) / 255
    lin = s ** 2.2
    lum = lin @ np.array([.3, .6, .1], np.float32)
    blue = (lin[..., 2] + .004) / (lin[..., 0] + .004)
    m = np.clip((blue - 1.05) / .55, 0, 1) * np.clip((.15 - lum) / .11, 0, 1)
    m = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.GaussianBlur(1.6)), np.float32) / 255
    g = 1 + m[..., None] * np.array([5.2, 3.9, 2.3], np.float32)
    out = np.clip(lin * g, 0, 1) ** (1 / 2.2)
    return Image.fromarray((out * 255 + .5).astype(np.uint8))


if __name__ == '__main__':
    os.makedirs(CACHE, exist_ok=True)
    os.makedirs(OUT, exist_ok=True)
    for name, H in (('near', 1000), ('mid', 4000), ('far', 16000)):
        im = lift(square(H, 4096))
        for tag, n, q in (('4k', 4096, 72), ('2k', 2048, 74)):
            if name == 'far' and tag == '4k':
                continue
            f = os.path.join(OUT, f'{name}_{tag}.webp')
            (im if n == 4096 else im.resize((n, n), Image.LANCZOS)).save(f, quality=q, method=6)
            print(f, os.path.getsize(f))
