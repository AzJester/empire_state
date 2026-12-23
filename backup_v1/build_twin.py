"""Build the digital twin from model.py and twin_template.html.

Usage: python source/build_twin.py [WEB_DIR]
Writes Empire_State_Digital_Twin.html (works offline). three.js r128 is taken
from Empire_State_3D_Viewer.html. WEB_DIR, if given, gets a copy that loads
three.js from a CDN. Only the standard library is needed.
"""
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

page = open(os.path.join(HERE, 'twin_template.html'), encoding='utf-8-sig').read()
page = page.replace('/*MODEL*/null', json.dumps(build_3d.data(), separators=(',', ':')))
old = open(os.path.join(OUT, 'Empire_State_3D_Viewer.html'), encoding='utf-8').read()
three = re.search(r'<script>(/\*\*\s*\* @license.*?)</script>', old, re.S).group(1)
target = os.path.join(OUT, 'Empire_State_Digital_Twin.html')
open(target, 'w', encoding='utf-8').write(page.replace('<!--THREE-->', '<script>' + three + '</script>'))
print(target, os.path.getsize(target), 'bytes')
if len(sys.argv) > 1:
    os.makedirs(sys.argv[1], exist_ok=True)
    cdn = '<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>'
    open(os.path.join(sys.argv[1], 'index.html'), 'w', encoding='utf-8').write(page.replace('<!--THREE-->', cdn))
