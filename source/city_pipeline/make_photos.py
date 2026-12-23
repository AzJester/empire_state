"""Turn downloaded Library of Congress files into source/photos/*.webp and small thumbnails.

Usage: python source/city_pipeline/make_photos.py DOWNLOADS_DIR
DOWNLOADS_DIR holds the files named in source/photos/photos.json under "from". Card borders and color bars are cropped.
To add a photo of your own: put the picture in source/photos, add an entry to photos.json, and run build_twin.py.
Needs Pillow.
"""
import json
import os
import sys

from PIL import Image

P = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'photos')
CROP = {'esb-1953-upper.webp': (201, 45, 640, 979), 'esb-1953-night.webp': (107, 45, 732, 979), 'esb-1931-fifth-avenue.webp': (124, 122, 716, 850)}

for p in json.load(open(os.path.join(P, 'photos.json'), encoding='utf-8')):
    f = os.path.join(sys.argv[1], os.path.basename(p.get('from', '')))
    if not p.get('from') or not os.path.exists(f):
        continue
    im = Image.open(f).convert('RGB')
    if p['file'] in CROP:
        im = im.crop(CROP[p['file']])
    im.save(os.path.join(P, p['file']), quality=80, method=6)
    im.thumbnail((180, 180), Image.LANCZOS)
    im.save(os.path.join(P, 'thumb_' + p['file']), quality=72, method=6)
    print(p['file'], os.path.getsize(os.path.join(P, p['file'])))
