"""Make the ground pictures that reach past Manhattan: far_2k, wide_2k, wide_4k and edge_2k in source/aerial/.

Usage: python source/make_ground.py WORK_FOLDER
Needs the internet, git, about 4 GB of memory, and: pip install numpy pillow scipy pyproj rasterio
The twin does not need this script. It is here so the pictures can be made again, or made from newer ones.

  far   32,000 ft across (16,000 each way from the tower). New York State's 2018 aerial photo, which stops at the Hudson,
        with New Jersey's 2020 aerial photo filling the empty corner.
  wide  192,000 ft across. Sentinel-2 satellite, 10 m a pixel at best.
  edge  560,000 ft across. The same satellite, coarser, for the haze line.

All are turned to the model's axes (up in the picture is uptown), their colors are matched to the New York photo, and water
is painted one steady color so that glare, wakes and different days do not show as seams.
Sources, all open: Copernicus Sentinel-2 L2A (registry.opendata.aws/sentinel-2-l2a-cogs) and
New Jersey Office of GIS (registry.opendata.aws/nj-imagery). Terms are in DATA_AND_CREDITS.md.
"""
import io
import math
import os
import re
import subprocess
import sys
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor

os.environ.update(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR', GDAL_HTTP_MAX_RETRY='4', GDAL_HTTP_RETRY_DELAY='1', GDAL_HTTP_MULTIPLEX='YES')
import numpy as np
import rasterio
from PIL import Image, ImageFilter
from pyproj import Transformer
from rasterio.enums import Resampling
from rasterio.windows import from_bounds
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
LAT, LON, TURN, FT_LAT, FT_LON = 40.748434, -73.985656, math.radians(28.93), 364323, 277013     # the same numbers as source/twin/05_earth.js
UTM, NJ_GRID = 32618, 6527                                                                      # map grids: Sentinel-2 in meters, New Jersey in feet
WATER = np.array([46, 96, 120], np.float32)
NY_PHOTO = 'a19bb17:source/aerial/far_2k.webp'                                                  # as first downloaded, before this script filled it in
SENTINEL = 'https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/18/T/'
NEW_JERSEY = 'https://njogis-imagery.s3.us-west-2.amazonaws.com/'
# clear days, best first: 3 September 2024, then later passes for the parts that day leaves empty
SCENES = [('WL', '2024/9/S2A_18TWL_20240903_0_L2A'), ('WK', '2024/9/S2A_18TWK_20240903_0_L2A'), ('XL', '2024/9/S2A_18TXL_20240903_0_L2A'),
          ('XK', '2024/9/S2A_18TXK_20240903_0_L2A'), ('WL', '2025/8/S2C_18TWL_20250822_0_L2A'), ('WK', '2025/8/S2C_18TWK_20250822_0_L2A'),
          ('WM', '2024/9/S2A_18TWM_20240903_0_L2A'), ('WM', '2025/8/S2C_18TWM_20250812_0_L2A'), ('VM', '2025/8/S2C_18TVM_20250812_0_L2A'),
          ('VL', '2024/9/S2B_18TVL_20240911_0_L2A'), ('VK', '2024/9/S2B_18TVK_20240911_0_L2A')]


def lat_lon(x, y):
    c, s = math.cos(TURN), math.sin(TURN)
    return LAT + (y * c - x * s) / FT_LAT, LON + (x * c + y * s) / FT_LON


def bounds(half, epsg, pad):
    """Map rectangle around a square of the model"""
    a = np.linspace(-half, half, 41)
    e = np.concatenate([np.stack([a, 0 * a - half]), np.stack([a, 0 * a + half]), np.stack([0 * a - half, a]), np.stack([0 * a + half, a])], 1)
    la, lo = lat_lon(e[0], e[1])
    x, y = Transformer.from_crs(4326, epsg, always_xy=True).transform(lo, la)
    return min(x) - pad, min(y) - pad, max(x) + pad, max(y) + pad


# ---------- reading: each picture is (pixels, left, top, pixel size, map grid) ----------
def sentinel(half, res):
    """Red, green, blue, and the two bands that tell water from land"""
    left, bottom, right, top = [round(v / res) * res for v in bounds(half, UTM, 200)]
    out = np.zeros((int((top - bottom) / res), int((right - left) / res), 5), np.uint16)
    jobs = []
    for i, (tile, path) in enumerate(SCENES):
        for name, bands, at in [('TCI', (1, 2, 3), 0), ('B03', (1,), 3), ('B08', (1,), 4)]:
            url = f'{SENTINEL}{tile}/{path}/{name}.tif'
            with rasterio.open(url) as d:
                b = d.bounds
            x0, y0, x1, y1 = max(left, b.left), max(bottom, b.bottom), min(right, b.right), min(top, b.top)
            if x1 - x0 < res or y1 - y0 < res:
                continue
            x0, x1 = [round((v - left) / res) * res + left for v in (x0, x1)]
            cut = [round((y1 - (y1 - y0) * k / 4 - bottom) / res) * res + bottom for k in range(5)]
            jobs += [(i, url, bands, at, x0, lo, x1, hi) for hi, lo in zip(cut, cut[1:]) if hi > lo]

    def read(j):
        i, url, bands, at, x0, y0, x1, y1 = j
        with rasterio.open(url) as d:
            return j, d.read(bands, window=from_bounds(x0, y0, x1, y1, d.transform), out_shape=(len(bands), round((y1 - y0) / res), round((x1 - x0) / res)),
                             boundless=True, fill_value=0, resampling=Resampling.average)
    parts = {}
    with ThreadPoolExecutor(20) as ex:
        for j, a in ex.map(read, jobs):
            parts.setdefault((j[0],) + j[4:], {})[j[3]] = a
    for (i, x0, y0, x1, y1), v in sorted(parts.items(), reverse=True):                          # the best day goes on last
        if len(v) == 3:
            a = np.concatenate([v[0], v[3], v[4]]).transpose(1, 2, 0)
            r, c = round((top - y1) / res), round((x0 - left) / res)
            s = out[r:r + a.shape[0], c:c + a.shape[1]]
            a = a[:s.shape[0], :s.shape[1]]
            ok = (a[..., :3].max(-1) > 0) & (a[..., 3] > 0)
            s[ok] = a[ok]
    return out, left, top, res, UTM


def new_jersey(half, res):
    """The state's sheets are 5,000 ft squares named by row, column and quarter"""
    keys, more = {}, ''
    while True:
        x = urllib.request.urlopen(f'{NEW_JERSEY}?list-type=2&max-keys=1000&prefix=2020/cog/{more}', timeout=40).read().decode()
        keys.update({k[9:-4]: k for k in re.findall(r'<Key>([^<]*\.tif)</Key>', x)})
        m = re.search('<NextContinuationToken>([^<]*)<', x)
        if not m:
            break
        more = '&continuation-token=' + urllib.parse.quote(m.group(1))
    left, bottom, right, top = bounds(half, NJ_GRID, 100)
    left, bottom, right, top = math.floor(left / 5000), math.floor(bottom / 5000), math.ceil(right / 5000), math.ceil(top / 5000)
    n = 5000 // res
    out = np.zeros(((top - bottom) * n, (right - left) * n, 3), np.uint8)

    def read(t):
        i, j = t
        q, c = divmod(i - 38, 8)
        m = -(-(185 - j) // 8)
        r = 7 - (j - (185 - 8 * m))
        k = f'{chr(65 + q)}{m}{"ABCD"[(r >= 4) * 2 + (c >= 4)]}{r % 4 * 4 + c % 4 + 1}'
        if k not in keys:
            return t, None
        with rasterio.open(NEW_JERSEY + keys[k]) as d:
            if (round(d.bounds.left / 5000), round(d.bounds.bottom / 5000)) != (i, j):
                return t, None
            return t, d.read((1, 2, 3), out_shape=(3, n, n), resampling=Resampling.average).astype(np.float32)
    with ThreadPoolExecutor(24) as ex:
        for (i, j), a in ex.map(read, [(i, j) for i in range(left, right) for j in range(bottom, top)]):
            if a is not None:
                a = a / 257 if a.max() > 300 else a                                             # some sheets are 16 bit
                r, c = (top - 1 - j) * n, (i - left) * n
                out[r:r + n, c:c + n] = np.clip(a, 0, 255).transpose(1, 2, 0)
    return out, left * 5000., top * 5000., res, NJ_GRID


# ---------- turning, matching, water ----------
def sample(pic, la, lo):
    a, left, top, res, epsg = pic
    x, y = Transformer.from_crs(4326, epsg, always_xy=True).transform(lo, la)
    u = np.clip((x - left) / res - .5, 0, a.shape[1] - 1.001)
    v = np.clip((top - y) / res - .5, 0, a.shape[0] - 1.001)
    i, j = u.astype(np.int32), v.astype(np.int32)
    f, g = (u - i)[..., None].astype(np.float32), (v - j)[..., None].astype(np.float32)
    return (a[j, i] * (1 - f) + a[j, i + 1] * f) * (1 - g) + (a[j + 1, i] * (1 - f) + a[j + 1, i + 1] * f) * g


def grid(half, n, r0=0, r1=None):
    x = (np.arange(n) + .5) / n * 2 * half - half
    y = half - (np.arange(r0, n if r1 is None else r1) + .5) / n * 2 * half
    return lat_lon(*np.meshgrid(x, y))


def tone(a, m):
    p = np.log(a[m].astype(np.float32) + 4)
    return p.mean(0), p.std(0)


def match(a, src, dst, k):
    """Give a picture the average color and, by k, the contrast of another"""
    return np.clip(np.exp((np.log(a + 4) - src[0]) * ((dst[1] / src[1]) * k + 1 - k) + dst[0]) - 4, 0, 255)


def wetness(s):
    return (s[..., 3] - s[..., 4]) / (s[..., 3] + s[..., 4] + 1)


def water(w, ft):
    """Keep water only where it is in one piece of about four acres: the shade between towers looks like water to the satellite"""
    m = w > .35
    lab, k = ndimage.label(m, np.ones((3, 3)))
    size = ndimage.sum_labels(np.ones_like(lab), lab, np.arange(k + 1))
    keep = (size[lab] * ft ** 2 >= 170000) & m
    return w * ndimage.gaussian_filter(ndimage.binary_dilation(keep, iterations=2).astype(np.float32), .7)


def far_picture(ny, nj, sat):
    n = ny.shape[0]
    # the empty corner is one big white area touching the left edge; white roofs elsewhere are left alone
    b = np.asarray(Image.fromarray(((ny.min(-1) > 246) * 255).astype(np.uint8)).resize((512, 512), Image.BOX)) > 200
    lab, _ = ndimage.label(b)
    edge = np.isin(lab, np.unique(lab[:, 0][b[:, 0]])) & b
    hole = np.asarray(Image.fromarray((edge * 255).astype(np.uint8)).resize((n, n), Image.NEAREST).filter(ImageFilter.MaxFilter(13))) > 0
    la, lo = grid(16000, n)
    q = sample(nj, la, lo)
    x = np.broadcast_to((np.arange(n) + .5) / n * 32000 - 16000, (n, n))
    both = (x < -9500) & ~hole & (q.max(-1) > 8)                                                # New Jersey ground that both states photographed
    land = np.where(hole[..., None], 1, ndimage.gaussian_filter(hole.astype(np.float32), 5)[..., None])
    dry = ny * (1 - land) + match(q, tone(q, both), tone(ny, both), 1.) * land
    w = np.clip((wetness(sample(sat, la, lo)) - .02) / .10, 0, 1)
    w = water(ndimage.gaussian_filter(ndimage.minimum_filter(w, 3), 1.2), 32000 / n)
    # the photo is sharper than the satellite: green-gray pixels beside the water are water too, and specks adrift in it are boats and wakes
    wet = w > .5
    lab, k = ndimage.label(~wet)
    wet |= (ndimage.sum_labels(np.ones_like(lab), lab, np.arange(k + 1))[lab] < 500) & ~wet
    s = np.stack([ndimage.uniform_filter(dry[..., i], 3) for i in range(3)], -1)
    river = (s[..., 1] - s[..., 0] > 7) & (s[..., 1] - s[..., 2] < 22) & (s[..., 1] >= s[..., 2] - 4) & (s.mean(-1) < 150)
    wet |= ndimage.binary_opening(river & ndimage.binary_dilation(wet, iterations=9), iterations=1)
    w = np.maximum(w, ndimage.gaussian_filter(wet.astype(np.float32), .8))[..., None]
    g = dry.mean(-1)
    return dry * (1 - w) + (WATER + ((g - ndimage.gaussian_filter(g, 24)) * .55)[..., None]) * w


def wide_picture(half, n, sat, far):
    s = sample(sat, *grid(16000, 512))
    small = np.asarray(Image.fromarray(np.clip(far, 0, 255).astype(np.uint8)).resize((512, 512), Image.BOX)).astype(np.float32)
    dry = wetness(s) < -.02
    src, dst = tone(s[..., :3], dry), tone(small, dry)
    out, w, empty = np.zeros((n, n, 3), np.float32), np.zeros((n, n), np.float32), np.zeros((n, n), bool)
    for r in range(0, n, 256):
        s = sample(sat, *grid(half, n, r, min(n, r + 256)))
        out[r:r + 256], w[r:r + 256], empty[r:r + 256] = match(s[..., :3], src, dst, .8), np.clip((wetness(s) - .02) / .10, 0, 1), s[..., 3] < 20
    w = water(w, 2 * half / n)
    if empty.any():
        print(f'  {empty.mean():.1%} has no picture; filled with the average land color')
        out[empty] = out[~empty & (w < .1)].mean(0)
    w = w[..., None]
    return out * (1 - w) + (WATER + (out.mean(-1, keepdims=True) - 55) * .12) * w


def save(a, name, size, quality):
    im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
    im = im if im.size[0] == size else im.resize((size, size), Image.LANCZOS)
    p = os.path.join(HERE, 'aerial', name + '.webp')
    im.save(p, 'WEBP', quality=quality, method=6)
    print(f'  {name}.webp {os.path.getsize(p) / 1e6:.2f} MB')


def kept(work, name, make):
    """Downloads are kept in the work folder, so a second run only redoes the picture work"""
    p = os.path.join(work, name + '.npz')
    if not os.path.exists(p):
        print('Reading', name)
        a, left, top, res, epsg = make()
        np.savez(p, a=a, m=[left, top, res, epsg])
    z = np.load(p)
    return (z['a'], *z['m'][:3], int(z['m'][3]))


if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    work = sys.argv[1]
    os.makedirs(work, exist_ok=True)
    ny = subprocess.run(['git', 'show', NY_PHOTO], cwd=HERE, capture_output=True, check=True).stdout
    ny = np.asarray(Image.open(io.BytesIO(ny)).convert('RGB')).astype(np.float32)
    near = kept(work, 'sentinel_10m', lambda: sentinel(98000, 10))
    far = far_picture(ny, kept(work, 'new_jersey_10ft', lambda: new_jersey(16200, 10)), near)
    save(far, 'far_2k', 2048, 80)
    wide = wide_picture(96000, 4096, near, far)
    save(wide, 'wide_4k', 4096, 62)
    save(wide, 'wide_2k', 2048, 74)
    save(wide_picture(280000, 3072, kept(work, 'sentinel_50m', lambda: sentinel(285000, 50)), far), 'edge_2k', 2048, 72)
