"""Build the digital twin from model.py and the parts in twin/.

Usage: python source/build_twin.py [WEB_DIR] [--out FILE] [--site DIR]
Writes three things:
  Empire_State_Digital_Twin.html (or FILE): one file, works offline.
  docs/ (or DIR): the same page split into small files for a web host. GitHub Pages serves this folder.
  WEB_DIR/index.html, only if WEB_DIR is given: a copy for claude.ai, with three.js from a CDN and without the things those
  pages cannot do (live weather and forecasts, Street View inside the page, the aerial photo).
The page is twin/page_head.html followed by every twin/*.js in name order; 20_ to 70_ share one function. three.js r128 is taken
from Empire_State_3D_Viewer.html. City data, surfaces, the aerial photo and photographs come from city_data.json, textures/,
aerial/ and photos/. Only the standard library is needed.
"""
import base64
import json
import os
import re
import shutil
import sys
import types

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.dirname(HERE)
sys.dont_write_bytecode = True
sys.path.insert(0, HERE)
try:
    import ezdxf  # noqa: F401
except ImportError:                         # build_3d needs it only for DXF export
    sys.modules['ezdxf'] = types.ModuleType('ezdxf')
import build_3d

TWIN = os.path.join(HERE, 'twin')
MIME = {'.jpg': 'image/jpeg', '.webp': 'image/webp', '.png': 'image/png'}
args = sys.argv[1:]


def option(name, default):
    if name not in args:
        return default
    i = args.index(name)
    v = args[i + 1]
    del args[i:i + 2]
    return v


target = option('--out', os.path.join(OUT, 'Empire_State_Digital_Twin.html'))
site = option('--site', os.path.join(OUT, 'docs'))


def part(name):
    return open(os.path.join(TWIN, name), encoding='utf-8-sig').read()


def src(*p):
    return os.path.join(HERE, *p)


def write(path, text):
    with open(path, 'w', encoding='utf-8', newline='\n') as f:
        f.write(text)
    print(path, os.path.getsize(path), 'bytes')


def swap(text, a, b, n=1):
    assert text.count(a) == n, (a, text.count(a))
    return text.replace(a, b)


page = part('page_head.html') + ''.join(part(n) for n in sorted(os.listdir(TWIN)) if n.endswith('.js')) + '}</script></body></html>\n'
page = swap(page, '/*MODEL*/null', json.dumps(build_3d.data(), separators=(',', ':')))
city = open(src('city_data.json'), encoding='utf-8').read()
old = open(os.path.join(OUT, 'Empire_State_3D_Viewer.html'), encoding='utf-8').read()
three = re.search(r'<script>(/\*\*\s*\* @license.*?)</script>', old, re.S).group(1)
textures = [f for f in sorted(os.listdir(src('textures'))) if f.endswith('.jpg')]
photos = json.load(open(src('photos', 'photos.json'), encoding='utf-8'))


def webp_size(path):
    """width and height from the file's own header"""
    b = open(path, 'rb').read(64)
    if b[12:16] == b'VP8 ':
        return int.from_bytes(b[26:28], 'little') & 0x3fff, int.from_bytes(b[28:30], 'little') & 0x3fff
    if b[12:16] == b'VP8L':
        n = int.from_bytes(b[21:25], 'little')
        return (n & 0x3fff) + 1, (n >> 14 & 0x3fff) + 1
    return int.from_bytes(b[24:27], 'little') + 1, int.from_bytes(b[27:30], 'little') + 1


def fill(text, url, aerial, city_js):
    """put in the pictures, with url(folder, file) giving the address of each"""
    text = swap(text, '/*TEX*/{}', json.dumps({f[:-4]: url('textures', f) for f in textures}))
    text = swap(text, '/*AERIAL*/{}', json.dumps({k: [url('aerial', f) for f in v] for k, v in aerial.items()}))
    text = swap(text, '/*CITY*/null', city_js)
    out = []
    for p in photos:
        q = {k: v for k, v in p.items() if k not in ('file', 'from') and v not in ('', None)}
        q['src'] = url('photos', p['file'])
        t = 'thumb_' + p['file']
        q['thumb'] = url('photos', t) if os.path.exists(src('photos', t)) else q['src']
        if 'w' not in q:
            q['w'], q['h'] = webp_size(src('photos', p['file']))
        out.append(q)
    return swap(text, '/*PHOTOS*/[]', json.dumps(out).replace('</', '<\\/'))


def embed(folder, f):
    return f'data:{MIME[os.path.splitext(f)[1]]};base64,' + base64.b64encode(open(src(folder, f), 'rb').read()).decode()


small = {'near': ['near_2k.webp'], 'mid': ['mid_2k.webp'], 'far': ['far_2k.webp'], 'wide': ['wide_2k.webp'], 'edge': ['edge_2k.webp']}
large = {'near': ['near_2k.webp', 'near_4k.webp'], 'mid': ['mid_2k.webp', 'mid_4k.webp'], 'far': ['far_2k.webp'], 'wide': ['wide_2k.webp', 'wide_4k.webp'], 'edge': ['edge_2k.webp']}

# one file for offline use
write(target, swap(fill(page, embed, small, city), '<!--THREE-->', '<script>' + three + '</script>'))

# a folder for a web host
if site:
    for d in ('textures', 'aerial', 'photos', 'data'):
        shutil.rmtree(os.path.join(site, d), ignore_errors=True)
        os.makedirs(os.path.join(site, d))
    for f in textures:
        shutil.copyfile(src('textures', f), os.path.join(site, 'textures', f))
    for f in sorted({f for v in large.values() for f in v}):
        shutil.copyfile(src('aerial', f), os.path.join(site, 'aerial', f))
    for p in photos:
        for f in (p['file'], 'thumb_' + p['file']):
            if os.path.exists(src('photos', f)):
                shutil.copyfile(src('photos', f), os.path.join(site, 'photos', f))
    open(os.path.join(site, '.nojekyll'), 'w').close()          # serve the files as they are
    write(os.path.join(site, 'data', 'city.json'), city)
    write(os.path.join(site, 'data', 'three.min.js'), three)
    get = "fetch('data/city.json').then(r=>{if(!r.ok)throw 0;return r.json()}).catch(()=>{throw Object.assign(Error('city data'),{city:1})})"
    web = fill(page, lambda d, f: f'{d}/{f}', large, get)
    write(os.path.join(site, 'index.html'), swap(web, '<!--THREE-->', '<script src="data/three.min.js"></script>'))

# a copy for claude.ai
if args:
    os.makedirs(args[0], exist_ok=True)
    web = swap(fill(page, embed, {}, city), '<!--THREE-->', '<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>')
    for a, b in (('id="liver" style="margin-top:7px"', 'id="liver" style="display:none"'), ('id="livem" role="status"', 'id="livem" style="display:none"'), ('/*EMBED*/true', '/*EMBED*/false'),
                 ('/*NET*/true', '/*NET*/false')):
        web = swap(web, a, b)
    write(os.path.join(args[0], 'index.html'), web)
