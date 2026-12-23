"""Build the digital twin from model.py and the parts in twin/.

Usage: python source/build_twin.py [WEB_DIR] [--out FILE]
Writes Empire_State_Digital_Twin.html (works offline), or FILE. The page is
twin/page_head.html followed by every twin/*.js in name order; 20_ to 70_ share
one function. three.js r128 is taken from Empire_State_3D_Viewer.html. WEB_DIR,
if given, gets a copy for claude.ai: three.js from a CDN, no live weather button. City data and textures are embedded from
city_data.json and textures/. Only the standard library is needed.
"""
import base64
import json
import os
import re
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
args = sys.argv[1:]
target = os.path.join(OUT, 'Empire_State_Digital_Twin.html')
if '--out' in args:
    i = args.index('--out')
    target = args[i + 1]
    del args[i:i + 2]


def part(name):
    return open(os.path.join(TWIN, name), encoding='utf-8-sig').read()


page = part('page_head.html') + ''.join(part(n) for n in sorted(os.listdir(TWIN)) if n.endswith('.js')) + '}</script></body></html>\n'
page = page.replace('/*MODEL*/null', json.dumps(build_3d.data(), separators=(',', ':')))
tex = {f[:-4]: base64.b64encode(open(os.path.join(HERE, 'textures', f), 'rb').read()).decode()
       for f in sorted(os.listdir(os.path.join(HERE, 'textures'))) if f.endswith('.jpg')}
page = page.replace('/*TEX*/{}', json.dumps(tex))
page = page.replace('/*CITY*/null', open(os.path.join(HERE, 'city_data.json'), encoding='utf-8').read())
old = open(os.path.join(OUT, 'Empire_State_3D_Viewer.html'), encoding='utf-8').read()
three = re.search(r'<script>(/\*\*\s*\* @license.*?)</script>', old, re.S).group(1)
open(target, 'w', encoding='utf-8').write(page.replace('<!--THREE-->', '<script>' + three + '</script>'))
print(target, os.path.getsize(target), 'bytes')
if args:
    os.makedirs(args[0], exist_ok=True)
    cdn = '<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>'
    web = page.replace('<!--THREE-->', cdn)
    # claude.ai pages cannot reach the weather service, so the button is left out there
    for a, b in (('id="liver" style="margin-top:5px"', 'id="liver" style="display:none"'), ('id="livem" role="status"', 'id="livem" style="display:none"')):
        assert web.count(a) == 1, a
        web = web.replace(a, b)
    open(os.path.join(args[0], 'index.html'), 'w', encoding='utf-8').write(web)
