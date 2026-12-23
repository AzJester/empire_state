"""3D exports from model.py: DXF solids, DXF plans, OBJ/MTL and the browser viewer.

Usage: python build_3d.py OUT_DIR THREE_MIN_JS WEB_DIR
"""
import json
import math
import os
import sys

import ezdxf

import model as M

HERE = os.path.dirname(os.path.abspath(__file__))
TR = json.load(open(os.path.join(HERE, 'traced_1930_linework.json')))
TRACE = dict(T1='f07', T2='f07', T3='f24', T4='f24', T5='f30', T6='f61')


def trace_for(f):
    if f == 1: return 'f01'
    if 61 <= f <= 80: return 'f61'
    return TRACE.get(M.tier_of(f)['id']) if 1 <= f <= 85 else None


def triangulate(poly):
    """Ear clipping for a simple polygon."""
    p = list(poly)
    if sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(p, p[1:] + p[:1])) < 0: p.reverse()
    out = []
    cr = lambda a, b, c: (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
    guard = 0
    while len(p) > 3 and guard < 999:
        guard += 1
        for i in range(len(p)):
            a, b, c = p[i - 1], p[i], p[(i + 1) % len(p)]
            k = cr(a, b, c)
            if abs(k) < 1e-9: p.pop(i); break
            if k > 0 and not any(cr(a, b, q) >= 0 and cr(b, c, q) >= 0 and cr(c, a, q) >= 0 for q in p if q not in (a, b, c)):
                out.append((a, b, c)); p.pop(i); break
    out.append(tuple(p))
    return out


def faces():
    """Every face in the 3D model: (layer, [xyz...])."""
    out = []

    def add(l, *v): out.append((l, [tuple(round(q, 3) for q in a) for a in v]))

    def cap(l, poly, z):
        for t in triangulate(poly): add(l, *[(x, y, z) for x, y in t])

    def prism(l, poly, z0, z1, caps=True):
        for a, b in zip(poly, poly[1:] + poly[:1]):
            add(l, (*a, z0), (*b, z0), (*b, z1), (*a, z1))
        if caps: cap(l, poly, z1)

    def box(l, x0, y0, z0, x1, y1, z1, caps=False): prism(l, M.rect(x0, y0, x1, y1), z0, z1, caps)

    for t in M.TIERS:
        z0, z1 = M.tier_z(t)
        prism('WALLS', t['poly'], z0, z1, False); cap('ROOFS', t['poly'], z1)
        for f in range(t['f0'], t['f1'] + 1): cap('FLOORS', t['poly'], M.z(f))
        for x, y in M.columns(t['f0']): box('COLUMNS', x - 1, y - 1, z0, x + 1, y + 1, z1)
    for f in (-2, -1): cap('FLOORS', M.TIERS[0]['poly'], M.z(f))
    prism('BASEMENT_WALLS', M.TIERS[0]['poly'], M.z(-2), 0, False)
    for x, y in M.columns(1): box('COLUMNS', x - 1, y - 1, M.z(-2), x + 1, y + 1, 0)
    for lab, x0, y0, x1, y1, a, b in M.cars(): box('ELEVATOR_SHAFTS', x0, y0, M.z(a), x1, y1, M.z(b) + 14)
    for f in range(1, 86):
        n = trace_for(f)
        for x0, y0, x1, y1 in TR.get(n, []) if n else []:
            add('CORE_WALLS_TRACED', (x0, y0, M.z(f)), (x1, y1, M.z(f)), (x1, y1, M.z(f + 1) - 1), (x0, y0, M.z(f + 1) - 1))
    for s in M.facades():
        sg = 1 if s['off'] > 0 else -1; w = M.strip_width(s['kind'])
        pt = (lambda u, d, z: (u, s['off'] + sg * d, z)) if s['face'] in 'NS' else (lambda u, d, z: (s['off'] + sg * d, u, z))
        a, b = s['u'] - w / 2, s['u'] + w / 2
        za, zb = M.z(s['f0']) + 2, M.z(s['f1'] + 1) - 1
        add('METAL_STRIPS', pt(a - .5, .12, za), pt(b + .5, .12, za), pt(b + .5, .12, zb), pt(a - .5, .12, zb))
        for f in range(s['f0'], s['f1'] + 1):
            for j in range(M.NWIN[s['kind']]):
                u = a + j * (M.WIN + M.MUL); z0, z1 = M.z(f) + 2.6, M.z(f + 1) - 1.9
                add('WINDOWS', pt(u, .25, z0), pt(u + M.WIN, .25, z0), pt(u + M.WIN, .25, z1), pt(u, .25, z1))
    for name, sh, d, z0, z1, _ in M.MAST:
        if sh == 'box': prism('MAST', M.rect(-d[0] / 2, -d[1] / 2, d[0] / 2, d[1] / 2), z0, z1)
        elif sh == 'box@': prism('MAST', M.rect(d[2] - d[0] / 2, -d[1] / 2, d[2] + d[0] / 2, d[1] / 2), z0, z1)
        else:
            r0, r1 = d[0] / 2, (d[1] if sh == 'cone' else d[0]) / 2; n = 32
            c = lambda r, i, z: (r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n), z)
            for i in range(n): add('MAST', c(r0, i, z0), c(r0, i + 1, z0), c(r1, i + 1, z1), c(r1, i, z1))
            cap('MAST', [c(r1, i, z1)[:2] for i in range(n)], z1)
    for sx in (1, -1):                       # winged buttresses
        for sy in (1, -1):
            for w, h in ((7, 60), (4, 74)):
                add('MAST', (sx * 17.5, sy * 17.5, 1092), (sx * (17.5 + w), sy * (17.5 + w), 1092), (sx * 17.5, sy * 17.5, 1092 + h))
    return out


COLORS = dict(WALLS=9, ROOFS=8, FLOORS=253, COLUMNS=5, BASEMENT_WALLS=8, ELEVATOR_SHAFTS=2, CORE_WALLS_TRACED=4, METAL_STRIPS=254, WINDOWS=150, MAST=7)
RGB = dict(WALLS=(.82, .79, .72), ROOFS=(.55, .54, .52), FLOORS=(.7, .7, .7), COLUMNS=(.25, .35, .55), BASEMENT_WALLS=(.5, .5, .5),
           ELEVATOR_SHAFTS=(.95, .75, .3), CORE_WALLS_TRACED=(.6, .75, .85), METAL_STRIPS=(.75, .77, .8), WINDOWS=(.25, .38, .52), MAST=(.8, .82, .85))


def dxf_3d(fs, path):
    d = ezdxf.new('R2010'); d.units = ezdxf.units.FT; ms = d.modelspace()
    for l, c in COLORS.items(): d.layers.add(l, color=c)
    for l in ('FLOORS', 'CORE_WALLS_TRACED'): d.layers.get(l).off()   # start light; switch on in CAD
    for l, v in fs: ms.add_3dface(v if len(v) == 4 else v + [v[-1]], dxfattribs={'layer': l})
    d.saveas(path)


def dxf_plans(path):
    d = ezdxf.new('R2010'); d.units = ezdxf.units.FT; ms = d.modelspace()
    for l, c in dict(OUTLINE=7, WINDOWS=150, COLUMNS=5, ELEVATORS=2, CORE_TRACED_1930=4, TEXT=3).items(): d.layers.add(l, color=c)
    for i, f in enumerate((-1, 1, 3, 7, 24, 27, 30, 61, 75, 82, 85)):
        ox, oy = (i % 4) * 500, -(i // 4) * 300; t = M.TIERS[0] if f < 1 else M.tier_of(f)
        sh = lambda pts: [(x + ox, y + oy) for x, y in pts]
        ms.add_lwpolyline(sh(t['poly']), close=True, dxfattribs={'layer': 'OUTLINE'})
        for x, y in M.columns(f): ms.add_lwpolyline(sh(M.rect(x - 1, y - 1, x + 1, y + 1)), close=True, dxfattribs={'layer': 'COLUMNS'})
        for lab, x0, y0, x1, y1, a, b in M.cars():
            if a <= f <= b: ms.add_lwpolyline(sh(M.rect(x0, y0, x1, y1)), close=True, dxfattribs={'layer': 'ELEVATORS'})
        n = trace_for(f) if f > 0 else None
        for x0, y0, x1, y1 in TR.get(n, []) if n else []: ms.add_line((x0 + ox, y0 + oy), (x1 + ox, y1 + oy), dxfattribs={'layer': 'CORE_TRACED_1930'})
        for s in M.facades():
            if s['f0'] <= f <= s['f1']:
                h = M.strip_width(s['kind']) / 2
                q = [(s['u'] - h, s['off']), (s['u'] + h, s['off'])] if s['face'] in 'NS' else [(s['off'], s['u'] - h), (s['off'], s['u'] + h)]
                ms.add_line(*sh(q), dxfattribs={'layer': 'WINDOWS'})
        lab = 'Basement 1' if f < 1 else 'Floor %d (typical of %d to %d)' % (f, t['f0'], t['f1']) if f != 1 else 'Ground floor'
        ms.add_text(lab, height=7, dxfattribs={'layer': 'TEXT'}).set_placement((ox - 200, oy - 125))
    d.saveas(path)


def obj(fs, path):
    base = os.path.splitext(os.path.basename(path))[0]
    with open(os.path.splitext(path)[0] + '.mtl', 'w') as h:
        for l, c in RGB.items(): h.write('newmtl %s\nKd %.2f %.2f %.2f\nd %s\n\n' % (l, *c, '1.0'))
    idx = {}; vs = []; by = {}
    for l, v in fs:
        q = []
        for a in v:
            a = (a[0], a[2], -a[1])                   # OBJ is y-up
            if a not in idx: idx[a] = len(idx) + 1; vs.append(a)
            q.append(idx[a])
        by.setdefault(l, []).append(q)
    with open(path, 'w') as h:
        h.write('# Empire State Building, 1930-31 design. Units: feet, y up, x east, z south.\nmtllib %s.mtl\n' % base)
        h.writelines('v %g %g %g\n' % v for v in vs)
        for l, q in by.items():
            h.write('g %s\nusemtl %s\n' % (l, l)); h.writelines('f %s\n' % ' '.join(map(str, a)) for a in q)
    return len(vs)


def data():
    ti = []
    for t in M.TIERS:
        z0, z1 = M.tier_z(t)
        ti.append(dict(t, z0=z0, z1=z1, area=round(M.area(t['poly'])), cols=M.columns(t['f0']), tris=triangulate(t['poly'])))
    served = {k: list(v) for k, v in M.SERVED.items()}
    return dict(tiers=ti, levels={str(k): v for k, v in M.LEVEL.items()}, strips=M.facades(), cars=M.cars(), mast=M.MAST, traced=TR,
                trace={str(f): trace_for(f) for f in range(1, 86)}, served=served, ncars={b['id']: b['cars'] for b in M.BANKS}, windows=M.window_count())


if __name__ == '__main__':
    out, three, web = sys.argv[1:4]
    fs = faces()
    dxf_3d(fs, os.path.join(out, 'Empire_State_3D_Model.dxf')); dxf_plans(os.path.join(out, 'Empire_State_Floor_Plans.dxf'))
    n = obj(fs, os.path.join(out, 'Empire_State_3D_Model.obj'))
    cnt = {}
    for l, _ in fs: cnt[l] = cnt.get(l, 0) + 1
    print(len(fs), 'faces', n, 'vertices', cnt)
    h = open(os.path.join(HERE, 'viewer_template.html'), encoding='utf-8-sig').read()
    h = h.replace('/*MODEL*/null', json.dumps(data(), separators=(',', ':')))
    cdn = '<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>'
    os.makedirs(web, exist_ok=True)
    open(os.path.join(web, 'index.html'), 'w', encoding='utf-8').write(h.replace('<!--THREE-->', cdn))
    js = open(three, encoding='utf-8').read().replace('</script', '<\\/script')
    open(os.path.join(out, 'Empire_State_3D_Viewer.html'), 'w', encoding='utf-8').write(h.replace('<!--THREE-->', '<script>' + js + '</script>'))
    print('viewer', len(h), 'chars')
