"""Blueprint sheet set (PDF, 36 x 24 in) from model.py.  Usage: python build_drawings.py out.pdf"""
import json
import math
import os
import sys

from reportlab.lib.colors import Color
from reportlab.pdfbase.pdfmetrics import stringWidth
from reportlab.pdfgen import canvas

import model as M

HERE = os.path.dirname(os.path.abspath(__file__))
TR = json.load(open(os.path.join(HERE, 'traced_1930_linework.json')))
IN = 72.0
PW, PH = 36 * IN, 24 * IN
AX0, AX1, AY0, AY1 = 0.6 * IN, 32.0 * IN, 0.6 * IN, 23.4 * IN      # drawing area
BLUE, WHITE = Color(.055, .19, .40), Color(1, 1, 1)
SOFT, DIM = Color(.62, .76, .93), Color(.80, .89, 1)
FILL, GLASS, WARM = Color(.10, .27, .52), Color(.50, .70, .93), Color(1, .84, .45)
F, FB = 'Helvetica', 'Helvetica-Bold'

INDEX = []
SHEETS = []


def sheet(no, title, scale):
    def deco(fn):
        SHEETS.append((no, title, scale, fn))
        return fn
    return deco


class Pen:
    """Feet-to-points drawing helper."""

    def __init__(s, c, ox, oy, k):
        s.c, s.ox, s.oy, s.k = c, ox, oy, k

    def p(s, x, y):
        return s.ox + x * s.k, s.oy + y * s.k

    def line(s, x0, y0, x1, y1, w=.6, col=WHITE, dash=None):
        s.c.setStrokeColor(col); s.c.setLineWidth(w); s.c.setDash(*(dash or ([], 0)))
        s.c.line(*s.p(x0, y0), *s.p(x1, y1))

    def poly(s, pts, w=1, col=WHITE, fill=None, dash=None):
        s.c.setLineWidth(w); s.c.setDash(*(dash or ([], 0)))
        if col: s.c.setStrokeColor(col)
        if fill: s.c.setFillColor(fill)
        q = s.c.beginPath(); q.moveTo(*s.p(*pts[0]))
        for a in pts[1:]:
            q.lineTo(*s.p(*a))
        q.close(); s.c.drawPath(q, stroke=1 if col else 0, fill=1 if fill else 0)

    def box(s, x0, y0, x1, y1, **k):
        s.poly([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], **k)

    def circ(s, x, y, r, w=1, col=WHITE, fill=None):
        s.c.setLineWidth(w); s.c.setDash(); s.c.setStrokeColor(col)
        if fill: s.c.setFillColor(fill)
        s.c.circle(*s.p(x, y), r * s.k, stroke=1, fill=1 if fill else 0)

    def text(s, x, y, t, size=10, col=WHITE, anchor='c', font=F, dx=0, dy=0, rot=0):
        put(s.c, s.p(x, y)[0] + dx, s.p(x, y)[1] + dy, t, size, col, anchor, font, rot)

    def dimh(s, x0, x1, y, label=None, off=0, size=11):
        a, b = s.p(x0, y), s.p(x1, y); yy = a[1] + off
        c = s.c; c.setStrokeColor(DIM); c.setLineWidth(.6); c.setDash()
        c.line(a[0], yy, b[0], yy)
        for q in (a[0], b[0]):
            c.line(q - 4, yy - 4, q + 4, yy + 4); c.line(q, yy - 7, q, yy + 7)
        put(c, (a[0] + b[0]) / 2, yy + 4, label or ft(abs(x1 - x0)), size, DIM, 'c')

    def dimv(s, x, y0, y1, label=None, off=0, size=11):
        a, b = s.p(x, y0), s.p(x, y1); xx = a[0] + off
        c = s.c; c.setStrokeColor(DIM); c.setLineWidth(.6); c.setDash()
        c.line(xx, a[1], xx, b[1])
        for q in (a[1], b[1]):
            c.line(xx - 4, q - 4, xx + 4, q + 4); c.line(xx - 7, q, xx + 7, q)
        put(c, xx - 4, (a[1] + b[1]) / 2, label or ft(abs(y1 - y0)), size, DIM, 'c', F, 90)


def put(c, x, y, t, size=10, col=WHITE, anchor='l', font=F, rot=0):
    c.setFillColor(col); c.setFont(font, size); c.saveState(); c.translate(x, y); c.rotate(rot)
    w = stringWidth(t, font, size)
    c.drawString({'l': 0, 'c': -w / 2, 'r': -w}[anchor], 0, t); c.restoreState()


def ft(v):
    n = round(v * 12); return "%d'-%d\"" % (n // 12, n % 12)


def para(c, x, y, t, width, size=11, lead=None, col=WHITE, font=F):
    lead = lead or size * 1.38
    for block in t.split('\n'):
        ln = ''
        for w in block.split():
            if stringWidth(ln + ' ' + w, font, size) > width and ln:
                put(c, x, y, ln, size, col, 'l', font); y -= lead; ln = w
            else:
                ln = (ln + ' ' + w).strip()
        put(c, x, y, ln, size, col, 'l', font); y -= lead
    return y


def frame(c, no, title, scale, i, n):
    c.setFillColor(BLUE); c.rect(0, 0, PW, PH, stroke=0, fill=1)
    c.setStrokeColor(WHITE); c.setDash(); c.setLineWidth(2.4); c.rect(.4 * IN, .4 * IN, PW - .8 * IN, PH - .8 * IN)
    x = 32.3 * IN; w = PW - .4 * IN - x
    c.setLineWidth(1.4); c.line(x, .4 * IN, x, PH - .4 * IN)
    m = x + 14; ww = w - 28
    y = para(c, m, PH - 1.0 * IN, 'EMPIRE STATE BUILDING', ww, 21, 25, WHITE, FB)
    y = para(c, m, y - 4, 'Fifth Avenue, West 33rd to West 34th Street, New York', ww, 11, col=DIM)
    y = para(c, m, y - 12, 'Architects: Shreve, Lamb & Harmon\nStructural engineer: H. G. Balcom\nBuilders: Starrett Brothers & Eken', ww, 11, col=DIM)
    y -= 10; c.setLineWidth(.8); c.line(x, y, PW - .4 * IN, y)
    y = para(c, m, y - 20, 'How each figure was obtained', ww, 12, font=FB)
    for k, t in (('P', 'Published by the architects or engineers, 1930-31'), ('S', 'Scaled from their published plans'),
                 ('I', 'Interpolated or assumed; no public source found')):
        put(c, m, y - 4, k, 12, WARM, 'l', FB); y = para(c, m + 18, y - 4, t, ww - 18, 10.5, col=DIM)
    y -= 8; c.line(x, y, PW - .4 * IN, y)
    para(c, m, y - 20, 'A modern reconstruction from public sources. These are not the original construction documents, and are '
         'not for construction, renovation, permitting or life-safety use.', ww, 10.5, col=DIM)
    c.setLineWidth(.8); c.line(x, 5.6 * IN, PW - .4 * IN, 5.6 * IN)
    para(c, m, 5.25 * IN, title, ww, 17, 21, WHITE, FB)
    put(c, m, 2.85 * IN, 'Scale', 10, SOFT); para(c, m, 2.62 * IN, scale, ww, 12)
    put(c, m, 2.05 * IN, 'Sheet %d of %d' % (i, n), 11, DIM)
    c.line(x, 1.85 * IN, PW - .4 * IN, 1.85 * IN)
    put(c, m, .85 * IN, no, 44, WHITE, 'l', FB)


def north(c, x, y):
    c.setStrokeColor(WHITE); c.setFillColor(WHITE); c.setLineWidth(1.2); c.setDash(); c.circle(x, y, 22)
    p = c.beginPath(); p.moveTo(x, y + 30); p.lineTo(x - 8, y - 10); p.lineTo(x, y - 3); p.lineTo(x + 8, y - 10); p.close()
    c.drawPath(p, fill=1, stroke=0); put(c, x, y + 36, 'N', 14, WHITE, 'c', FB)


def scalebar(c, x, y, k, step):
    c.setDash(); c.setStrokeColor(WHITE); c.setLineWidth(.8)
    for i in range(4):
        c.setFillColor(WHITE if i % 2 == 0 else BLUE); c.rect(x + i * step * k, y, step * k, 7, fill=1)
    for i in range(5):
        put(c, x + i * step * k, y + 12, '%d' % (i * step), 10, DIM, 'c')
    put(c, x + 4 * step * k + 14, y, 'feet', 10, DIM)


# ------------------------------------------------------------------ plans
FACE_AXIS = dict(N=0, S=0, E=1, W=1)


def draw_plan(c, f, k, trace, outline=None, below=None, cx=None, cy=None, notes=()):
    poly = outline or M.tier_of(f)['poly']
    xs, ys = [p[0] for p in poly], [p[1] for p in poly]
    cx = cx or (AX0 + AX1) / 2 + .2 * IN; cy = cy or (AY0 + AY1) / 2 + .1 * IN
    P = Pen(c, cx - (min(xs) + max(xs)) / 2 * k, cy - (min(ys) + max(ys)) / 2 * k, k)
    if below:
        P.poly(below, w=.6, col=SOFT, dash=([5, 4], 0))
    P.poly(poly, w=3.2, fill=FILL)
    for s in M.facades():                                   # window openings
        if s['f0'] <= f <= s['f1']:
            h = M.strip_width(s['kind']) / 2
            q = (s['u'] - h, s['off'], s['u'] + h, s['off']) if s['face'] in 'NS' else (s['off'], s['u'] - h, s['off'], s['u'] + h)
            P.line(*q, w=5, col=GLASS); P.line(*q, w=1, col=WHITE)
    for a in TR.get(trace, []):
        P.line(*a, w=1.0, col=WHITE)
    served = {b['id']: b for b in M.BANKS}
    groups = {}
    for lab, x0, y0, x1, y1, a, b in M.cars():
        if a <= f <= b:
            on = lab in ('FR', 'SF', 'T') or f == 1 or M.SERVED[lab][0] <= f <= M.SERVED[lab][1]
            P.box(x0, y0, x1, y1, w=.6, col=WARM)
            if on:
                P.line(x0, y0, x1, y1, w=.4, col=WARM); P.line(x0, y1, x1, y0, w=.4, col=WARM)
            if lab in served:
                g = groups.setdefault(lab, [x0, y0, x1, y1])
                g[0], g[1], g[2], g[3] = min(g[0], x0), min(g[1], y0), max(g[2], x1), max(g[3], y1)
    for lab, g in groups.items():
        P.text((g[0] + g[2]) / 2, (g[1] + g[3]) / 2, 'BANK ' + lab, 11, WARM, 'c', FB, dy=-4)
    for x, y in M.columns(f):
        P.box(x - 1.1, y - 1.1, x + 1.1, y + 1.1, w=.3, fill=WHITE)
    x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
    P.dimh(x0, x1, y1, off=48, size=13); P.dimv(x0, y0, y1, off=-48, size=13)
    put(c, cx, P.p(0, y1)[1] + 78, 'North: West 34th Street side', 13, DIM, 'c')
    put(c, cx, P.p(0, y0)[1] - 40, 'South: West 33rd Street side', 13, DIM, 'c')
    put(c, P.p(x1, 0)[0] + 38, cy, 'East: Fifth Avenue side', 13, DIM, 'c', F, 90)
    north(c, AX0 + 60, AY1 - 80); scalebar(c, AX0 + 30, AY0 + 24, k, 20 if k > 5 else 25)
    y = AY0 + 24
    put(c, AX1 - 10, y, 'Gross floor area %s sq ft (computed from the outline)' % format(round(M.area(poly), -1), ',.0f'), 12, WHITE, 'r')
    for t in reversed(notes):
        y += 17; put(c, AX1 - 10, y, t, 11.5, DIM, 'r')
    return P


CORE_NOTE = 'White core lines: traced from the 1930-31 plan. Gold: elevator hoistways, banks lettered per the 1931 riser diagram; bank positions assumed (I).'


# ------------------------------------------------------------------ elevations
def edges(poly, face):
    """Outline spans visible from a face: (u0, u1, depth)."""
    out = []
    for (x0, y0), (x1, y1) in zip(poly, poly[1:] + poly[:1]):
        cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
        if face in 'NS' and y0 == y1 and (cy > 0) == (face == 'N'):
            out.append((min(x0, x1), max(x0, x1), abs(cy)))
        if face in 'EW' and x0 == x1 and (cx > 0) == (face == 'E') and x0 != x1 + 1:
            out.append((min(y0, y1), max(y0, y1), abs(cx)))
    return sorted(out, key=lambda e: e[2])


def draw_mast(P, side):
    i = 0 if side in 'NS' else 1
    for name, sh, d, z0, z1, _ in M.MAST:
        if sh == 'box@':
            if side in 'NS':
                P.box(d[2] - d[0] / 2, z0, d[2] + d[0] / 2, z1, w=.6, fill=FILL)
            elif d[2] > 0:
                P.box(-d[1] / 2, z0, d[1] / 2, z1, w=.6, fill=FILL)
        elif sh == 'cone':
            P.poly([(-d[0] / 2, z0), (d[0] / 2, z0), (d[1] / 2, z1), (-d[1] / 2, z1)], w=.8, fill=FILL)
        else:
            h = d[i] / 2; P.box(-h, z0, h, z1, w=.8, fill=FILL)
            if name == 'Shaft':
                P.box(-6, z0 + 2, 6, z1 - 2, w=.4, fill=GLASS)                     # 12 ft light strip (P)
                for t in ((h, h + 7, 60), (h - 2, h + 4, 74)):
                    for s in (1, -1):
                        P.poly([(s * t[0], z0), (s * t[1], z0), (s * t[0], z0 + t[2])], w=.5)


def levels_rail(P, x, right=True, marks=None):
    for f in marks or (1, 6, 10, 15, 21, 25, 30, 35, 40, 45, 50, 55, 60, 65, 72, 76, 81, 86):
        zz = M.z(f); s = 1 if right else -1
        P.line(x, zz, x + 14 * s, zz, w=.5, col=SOFT)
        P.text(x + 17 * s, zz, 'Floor %d' % f, 9.5, WHITE, 'l' if right else 'r', dy=-3)
        P.text(x + 60 * s, zz, "+%.0f' %s" % (zz, M.LEVEL[f][1]), 9.5, DIM, 'l' if right else 'r', dy=-3)
    for zz, t in ((1092, 'Top of level DD'), (1212, '101st floor'), (1224, '102nd floor'), (1250, 'Top of mast')):
        P.line(x, zz, x + 14 * s, zz, w=.5, col=SOFT); dy = -7 if zz == 1212 else -1 if zz == 1224 else -3
        P.text(x + 17 * s, zz, t, 9.5, WHITE, 'l' if right else 'r', dy=dy)
        P.text(x + 84 * s, zz, "+%d' P" % zz, 9.5, DIM, 'l' if right else 'r', dy=dy)


def draw_elev(c, face, mirror):
    k = 1.2; P = Pen(c, (AX0 + AX1) / 2, AY0 + 70, k); g = -1 if mirror else 1
    allp = [p for t in M.TIERS for p in t['poly']]
    for t in M.TIERS:
        z0, z1 = M.tier_z(t)
        for u0, u1, d in edges(t['poly'], face):
            a, b = sorted((g * u0, g * u1)); P.box(a, z0, b, z1, w=1.1, fill=FILL)
    if face == 'W':
        P.box(-M.NS, 0, M.NS, 68, w=1.1, fill=FILL)
        P.text(0, 34, 'Base west wall: no public elevation found', 9, DIM)
    draw_mast(P, face)
    for s in M.facades():
        if s['face'] != face: continue
        n = M.NWIN[s['kind']]; w = M.strip_width(s['kind'])
        for f in range(s['f0'], s['f1'] + 1):
            for j in range(n):
                u = g * (s['u'] - w / 2 + j * (M.WIN + M.MUL) + M.WIN / 2)
                P.box(u - 2.5, M.z(f) + 2.6, u + 2.5, M.z(f + 1) - (M.SPANDREL - 2.6), w=0, col=None, fill=GLASS)
        u0 = g * s['u'] - w / 2
        P.box(u0, M.z(s['f0']) + 2, u0 + w, M.z(s['f1'] + 1) - 1, w=.35)
    lo, hi = (min(g * M.W, g * M.E), max(g * M.W, g * M.E)) if face in 'NS' else (-M.NS, M.NS)
    if face != 'W':                                                              # shopfront band
        P.box(lo, 1, hi, 13.5, w=.4, fill=GLASS); P.box(lo, 13.5, hi, 16.5, w=.4, fill=BLUE)
        doors = ((-85.3, 11), (76.3, 11)) if face in 'NS' else ((0, 13),)
        for x, h in doors:
            P.box(g * x - h, 0, g * x + h, 20 if face in 'NS' else 56, w=1.2)
    P.line(-330, 0, 330, 0, w=2)
    levels_rail(P, hi + 55)
    P.dimh(lo, hi, 0, off=-34, size=12)
    P.dimv(lo - 60, 0, 1050, "1,050' to main roof (P)", size=12); P.dimv(lo - 90, 0, 1250, "1,250' to top of mast (P)", size=12)
    w = 92.5 if face in 'NS' else 67.5
    P.dimh(-w, w, 600, "185' (P)" if face in 'NS' else "135' (P)", off=0, size=12)
    names = dict(N='West 34th Street front', S='West 33rd Street front', E='Fifth Avenue front', W='West (rear) front')
    y = AY1 - 40
    put(c, AX0 + 20, y, names[face], 22, WHITE, 'l', FB)
    tot = sum(M.NWIN[s['kind']] * (s['f1'] - s['f0'] + 1) for s in M.facades() if s['face'] == face)
    para(c, AX0 + 20, y - 30, 'Window strips follow the bay-by-bay facade description in the 1981 Landmarks report. '
         '%s windows on this front in the model.\nPiers are limestone. Window strips are framed in chrome-nickel steel with cast aluminum spandrels.' % format(tot, ','), 430, 12, col=DIM)


# ------------------------------------------------------------------ sheets
def axon(c, cx, cy, k, gap=0, az=-35, el=28, labels=False):
    ca, sa, ce, se = math.cos(math.radians(az)), math.sin(math.radians(az)), math.cos(math.radians(el)), math.sin(math.radians(el))
    # viewer stands to the northeast, looking southwest and down
    def pr(x, y, zz):
        u = x * sa + y * ca              # screen right: north side to the right, Fifth Avenue to the left
        d = x * ca - y * sa              # toward the viewer
        return cx + k * u, cy + k * (zz * ce - d * se)
    P = Pen(c, 0, 0, 1); vis = (ca, -sa)
    fac = M.facades()

    def prism(poly, z0, z1, dz, strips=()):
        fs = []
        for a, b in zip(poly, poly[1:] + poly[:1]):
            nx, ny = b[1] - a[1], a[0] - b[0]; mx, my = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
            L = math.hypot(nx, ny) or 1; nx /= L; ny /= L
            if M.inside(mx + nx * .1, my + ny * .1, poly): nx, ny = -nx, -ny
            if nx * vis[0] + ny * vis[1] > .02:
                fs.append((mx * vis[0] + my * vis[1], a, b, nx, ny))
        for _, a, b, nx, ny in sorted(fs, key=lambda q: q[0]):
            col = FILL if abs(nx) > abs(ny) else Color(.075, .225, .455)
            P.poly([pr(*a, z0 + dz), pr(*b, z0 + dz), pr(*b, z1 + dz), pr(*a, z1 + dz)], w=.7, fill=col)
            face = ('E' if nx > 0 else 'W') if abs(nx) > abs(ny) else ('N' if ny > 0 else 'S')
            for s in strips:
                if s['face'] != face: continue
                q = a[0] if face in 'EW' else a[1]
                if abs(s['off'] - q) > .6: continue
                r = sorted((a[1], b[1]) if face in 'EW' else (a[0], b[0]))
                if not r[0] - .5 <= s['u'] <= r[1] + .5: continue
                h = M.strip_width(s['kind']) / 2; za, zb = max(z0, M.z(s['f0']) + 2) + dz, min(z1, M.z(s['f1'] + 1) - 1) + dz
                pt = (lambda u: (q, u)) if face in 'EW' else (lambda u: (u, q))
                P.poly([pr(*pt(s['u'] - h), za), pr(*pt(s['u'] + h), za), pr(*pt(s['u'] + h), zb), pr(*pt(s['u'] - h), zb)], w=.25, fill=GLASS)
        P.poly([pr(*p, z1 + dz) for p in poly], w=.8, fill=Color(.16, .36, .62))

    for i, t in enumerate(M.TIERS):
        z0, z1 = M.tier_z(t); st = [s for s in fac if not (s['f1'] < t['f0'] or s['f0'] > t['f1'])]
        prism(t['poly'], z0, z1, i * gap, st)
        if labels:
            q = pr(M.W, M.NS, (z0 + z1) / 2 + i * gap)
            put(c, cx + k * 330, q[1] + 26 * k, t['name'], 13, WHITE, 'l', FB)
            put(c, cx + k * 330, q[1] + 26 * k - 15, '%s sq ft per floor (%s)' % (format(round(M.area(t['poly']), -1), ',.0f'), t['conf']), 11, DIM)
    dz = len(M.TIERS) * gap
    for name, sh, d, z0, z1, _ in M.MAST:
        if sh == 'box': prism(M.rect(-d[0] / 2, -d[1] / 2, d[0] / 2, d[1] / 2), z0, z1, dz)
        elif sh == 'box@': prism(M.rect(d[2] - d[0] / 2, -d[1] / 2, d[2] + d[0] / 2, d[1] / 2), z0, z1, dz)
        else:
            ring = lambda r, zz: [pr(r * math.cos(j * math.pi / 14), r * math.sin(j * math.pi / 14), zz + dz) for j in range(28)]
            r0, r1 = d[0] / 2, (d[1] if sh == 'cone' else d[0]) / 2
            a, b = ring(r0, z0), ring(r1, z1)
            P.poly(a, w=.6, fill=FILL)
            for j in range(28): P.poly([a[j], a[(j + 1) % 28], b[(j + 1) % 28], b[j]], w=.15, fill=FILL)
            P.poly(b, w=.6, fill=Color(.16, .36, .62))


@sheet('A-000', 'Cover, axonometric view and sheet index', 'Axonometric, not to scale')
def s_cover(c):
    axon(c, AX0 + 10.2 * IN, AY0 + 3.6 * IN, 1.12)
    x = AX0 + 19.4 * IN; y = AY1 - 90
    for t in ('Empire State', 'Building'):
        put(c, x, y, t, 74, WHITE, 'l', FB); y -= 78
    y = para(c, x, y + 14, 'Three-dimensional blueprint set, reconstructed from the plans and engineering data the architects published in '
             'The Architectural Forum between June 1930 and July 1931.', 780, 17, col=DIM) - 14
    for no, title, sc, _ in SHEETS:
        put(c, x, y, no, 14, WARM, 'l', FB); put(c, x + 80, y, title, 14); y -= 25.5
    put(c, AX0 + 20, AY1 - 40, 'View from the northeast: Fifth Avenue and 34th Street', 14, DIM)


@sheet('A-001', 'Sources, method and accuracy', 'None')
def s_notes(c):
    x = AX0 + 30; w = 1030; y = AY1 - 50
    def h(t): nonlocal y; y -= 10; put(c, x, y, t, 19, WHITE, 'l', FB); y -= 25
    def p(t, tag=None):
        nonlocal y
        if tag: put(c, x, y, tag, 13, WARM, 'l', FB)
        y = para(c, x + (24 if tag else 0), y, t, w - 24, 13, 18, DIM) - 4
    h('Primary sources: The Architectural Forum')
    for t in ('June 1930, p. 788: ground, 7th, 30th and 61st floor plans. Main basis for the column grid, outlines and core.',
              'July 1930, pp. 99-104, R. H. Shreve: window, spandrel and wall detail; shaft size; roof height.',
              'August 1930, pp. 241-246, J. L. Edwards: columns, foundations, floor slabs, wind bracing.',
              'January 1931, pp. 1-7, W. F. Lamb: final 6th-7th, 24th and 33rd-40th floor plans; 28 ft office depth.',
              'January 1931, pp. 95-99, Bassett Jones: elevator banks, floors served, hoist heights.',
              'February 1931, pp. 229-234, Irwin Clavan: main roof, 86th floor, mast levels and dimensions.',
              'July 1931, pp. 42-46, W. F. Lamb: lobby, corridors, shopfronts, entrances.'): p(t)
    h('Supporting sources')
    p('New York City Landmarks Preservation Commission reports LP-2000 (exterior) and LP-2001 (interior), 1981: bay and window arrangement of every facade. '
      'National Historic Landmark nomination: 197.8 ft Fifth Avenue frontage.')
    h('Method')
    p('Each plan scan was straightened and its column marks located by image analysis. One scale factor was set from the full-lot ground floor '
      'and applied to the other June 1930 plans. Core walls were traced as lines; they carry scan noise of about half a foot, '
      'and may include door swings, fixtures or lettering read as walls.')
    x = AX0 + 1150; w = 1050; y = AY1 - 50
    h('Checks against published figures')
    rows = [('Check', 'This model', 'Published'),
            ('Shaft, north to south', "134' scaled", "135'"), ('Shaft, east to west', "182' scaled", "about 185'"),
            ('Lot, north to south', "196.6' scaled", "197.5'"), ('Columns at the base', str(len(M.columns(1))), '210'),
            ('Windows', '%s in walls' % format(M.window_count(), ','), "over 6,400 (1930); 6,514 (current)"),
            ('Passenger elevators', '58', '58'), ('Setback from Fifth Avenue', "about 54'", "60'")]
    for i, r in enumerate(rows):
        for dx, t in zip((0, 330, 580), r): put(c, x + dx, y, t, 13, WHITE if i == 0 else DIM, 'l', FB if i == 0 else F)
        y -= 21
    y -= 4; p("The model uses the published 185' x 135' shaft, not the scaled size. The window count excludes the mast, for which 480 windows are reported.")
    h('What is not documented')
    for t in ('Story heights. Only the street, the tower base (about 350 ft), the bank G hoist (about 950 ft) and the levels from 1,045 ft up are published. '
              'All other floor levels are interpolated between those points.',
              'Basements. Two levels existed, but no public plan was found. Depths are assumed and the sheet shows only structure and shafts.',
              'Floors 81 to 84. The setback is documented, its depth is not.',
              'Which lettered elevator bank sits in which core position, and the exact place of each stair, toilet and pipe shaft.',
              'Floors 2 to 5. The outline and columns are sourced; interior partitions are not.',
              'West wall of the base, and member sizes for individual beams and columns.'): p(t, 'I')
    h('Conflicts between sources')
    for t in ('Several secondary sources say the building steps back 60 ft on every side above the fifth floor. The plans show about 60 ft at the east and west ends only, and about 17 ft on the side streets.',
              'Shreve gives 185 ft for the east and west faces of the shaft. His own plans, and the bay counts, show 185 ft is the north and south faces.',
              'The structural article gives the highest point excluding the mast as 1,092 ft; the mast article makes 1,092 ft the top of the rectangular housing. The mast article is followed.'): p(t)


@sheet('A-100', 'Site and roof plan', '1/16 in = 1 ft')
def s_site(c):
    k = 4.5; cx = (AX0 + AX1) / 2; cy = (AY0 + AY1) / 2; P = Pen(c, cx + 4.5 * k, cy, k)
    fills = [Color(.075 + .018 * i, .225 + .03 * i, .455 + .035 * i) for i in range(12)]
    for i, t in enumerate(M.TIERS): P.poly(t['poly'], w=1.6, fill=fills[i])
    for name, sh, d, *_ in M.MAST:
        if sh == 'box': P.box(-d[0] / 2, -d[1] / 2, d[0] / 2, d[1] / 2, w=.9, fill=fills[8])
        elif sh == 'box@': P.box(d[2] - d[0] / 2, -d[1] / 2, d[2] + d[0] / 2, d[1] / 2, w=.9, fill=fills[8])
        else: P.circ(0, 0, d[0] / 2, w=.9, fill=fills[10])
    P.dimh(M.W, M.E, M.NS, off=40, size=14); P.dimv(M.W, -M.NS, M.NS, "197'-6\" (P)", off=-30, size=14)
    P.dimh(154, M.E, -90, size=12); P.dimh(M.W, -154, -90, size=12); P.dimv(105, 82, M.NS, size=11)
    P.text(0, M.NS, 'West 34th Street', 24, WHITE, dy=130); P.text(0, -M.NS, 'West 33rd Street', 24, WHITE, dy=-110)
    P.text(M.E, 0, 'Fifth Avenue', 24, WHITE, dx=70, rot=90)
    for x, y, t in ((180, 60, 'Roof over floor 5, +68\''), (135.5, -30, "+244'"), (81, 75, "+291'"), (105, 30, "+350'"), (60, 62.5, "+854'"),
                    (60, 52.5, "+967'"), (0, 57, "+350'")):
        P.text(x, y, t, 12, WHITE, dy=-4)
    P.text(0, 37, "Main roof +1,050', 139' x 87' (P)", 11, WHITE, dy=-4)
    north(c, AX0 + 60, AY1 - 80); scalebar(c, AX0 + 30, AY0 + 24, k, 25)
    put(c, AX1 - 10, AY0 + 24, 'Roof heights are above the Fifth Avenue sidewalk. Only the main roof height is published; the rest are interpolated.', 12, DIM, 'r')


T1 = M.TIERS[0]['poly']


@sheet('A-101', 'Basement levels', '1/16 in = 1 ft')
def s_base(c):
    P = draw_plan(c, -1, 4.5, None, outline=T1, notes=('Partitions, vaults and plant rooms are not shown: no public plan was found.',
        'Columns stand on concrete piers carried to bed rock (P). Sidewalk vaults existed beyond the lot line (P).', 'Columns and shafts projected down from the ground floor (I). Levels assumed at -14 ft and -28 ft (I).'))


@sheet('A-102', 'Ground floor plan', '1/16 in = 1 ft')
def s_ground(c):
    P = draw_plan(c, 1, 4.5, 'f01', notes=('Shopfronts project 3 ft beyond the wall above (P). Shops average 60 ft deep (P).', CORE_NOTE))
    for x, y, t in ((160, 0, 'Fifth Avenue lobby'), (-160, 0, 'West interior shop'), (20, 40, 'North corridor, about 16 ft wide'), (20, -40, 'South corridor, about 16 ft wide')):
        w = stringWidth(t, FB, 13) / 4.5 / 2 + 2
        P.box(x - w, y - 2.4, x + w, y + 3, w=0, col=None, fill=BLUE); P.text(x, y, t, 13, WHITE, 'c', FB, dy=-4)
    for x in (-85.3, 76.3):
        P.text(x, M.NS, 'Entrance', 12, WARM, dy=14); P.text(x, -M.NS, 'Entrance', 12, WARM, dy=-20)
    P.text(M.E, 0, 'Main entrance', 12, WARM, dx=14, rot=90)


@sheet('A-103', 'Floors 2 to 5 plan', '1/16 in = 1 ft')
def s_2(c):
    draw_plan(c, 3, 4.5, 'f07', notes=('Core shown as on the 7th floor plan (I). Lobby is three stories high and side corridors two, so parts of floors 2 and 3 are open (P).', CORE_NOTE))


def typical(no, title, f, k, sc, trace, below, notes):
    @sheet(no, title, sc)
    def fn(c): draw_plan(c, f, k, trace, below=below, notes=notes + (CORE_NOTE,))


TP = [t['poly'] for t in M.TIERS]
typical('A-104', 'Floors 6 to 20 plan', 7, 6.4, '1 in = 11.25 ft', 'f07', None, ('Based on the 7th floor plan. Office space is at most 28 ft from window to corridor (P).',))
typical('A-105', 'Floors 21 to 24 plan', 24, 7.2, '1 in = 10 ft', 'f24', None, ('Based on the 24th floor plan, a small and faint scan: core lines are incomplete.',))
typical('A-106', 'Floors 25 to 29 plan', 27, 7.2, '1 in = 10 ft', 'f24', TP[2], ('Outline from the setback description; core as on the 24th floor (I). Dashed: floors 21 to 24 below.',))
typical('A-107', 'Tower floors 30 to 71 plan', 30, 7.8, '1 in = 9.23 ft', 'f30', TP[3], ('Based on the 30th floor plan. The 61st floor plan has the same outline. Dashed: floors 25 to 29 below.',))
typical('A-108', 'Tower floors 72 to 80 plan', 75, 9.0, '1/8 in = 1 ft', 'f61', TP[4], ('Half-bay step on the flanks assumed (I). Core as on the 61st floor (I). Dashed: shaft below.',))
typical('A-109', 'Floors 81 to 85 plan', 82, 9.0, '1/8 in = 1 ft', None, TP[5], ('Floors 81 to 84 shown; floor 85 steps to the 139 x 87 ft main roof line. Two shuttle cars run from floor 80 to 86 (P).',))


@sheet('A-110', '86th floor observatory and mast plans', '1/8 in = 1 ft and 3/16 in = 1 ft')
def s_86(c):
    k = 9; P = Pen(c, AX0 + 10.3 * IN, (AY0 + AY1) / 2 + .7 * IN, k)
    P.poly(TP[7], w=3, fill=FILL)
    P.box(-38.5, -31.5, 38.5, 31.5, w=1.2, fill=Color(.13, .32, .58)); P.box(-38.5, -27.5, 38.5, 27.5, w=.9, fill=FILL)
    for s in (1, -1): P.box(s * 38.5, -27.5, s * 62.5, 27.5, w=2, fill=Color(.13, .32, .58))
    P.box(-12.5, -12.5, 12.5, 12.5, w=2); P.box(-4.2, 0, 4.2, 9.3, w=1, col=WARM); P.box(-4.2, -9.3, 4.2, 0, w=1, col=WARM)
    for t in ((0, 15, 'Public lobby, 25 ft square'), (50.5, 0, "Observation room"), (-50.5, 0, 'Observation room'), (0, 28.6, "Observation gallery, 4' x 77'"),
              (0, -30.4, "Observation gallery, 4' x 77'"), (0, 37, 'Open roof terrace'), (0, -39, 'Open roof terrace')):
        P.text(t[0], t[1], t[2], 12, WHITE)
    for s in (1, -1): P.text(s * 50.5, -2, "24' x 55'", 12, DIM)
    P.dimh(-69.5, 69.5, 43.5, "139' (P)", off=40, size=13); P.dimv(-69.5, -43.5, 43.5, "87' (P)", off=-36, size=13)
    P.text(0, -43.5, '86th floor and main roof', 20, WHITE, 'c', FB, dy=-60)
    P.text(0, -43.5, 'Room sizes published February 1931 (P); their exact placement on the roof is inferred (I).', 12, DIM, dy=-80)
    for (yy, r, inner, t, n) in ((AY1 - 6.2 * IN, 16.5, 5, '101st floor, +1,212 ft', "Circular room, 33' diameter (P)"),
                                 (AY0 + 5.6 * IN, 16.5, 12.5, '102nd floor, +1,224 ft', "Room 25' diameter, open platform 4' wide (P)")):
        Q = Pen(c, AX0 + 26.2 * IN, yy, 13.5)
        Q.circ(0, 0, r, w=3, fill=FILL); Q.circ(0, 0, inner, w=1.2)
        if inner == 5:
            Q.box(-4, -4, 4, 4, w=1.2, col=WARM); Q.text(0, 0, 'Elevator', 11, WARM, dy=-4)
        Q.dimh(-r, r, r, off=26, size=12)
        Q.text(0, -r, t, 18, WHITE, 'c', FB, dy=-36); Q.text(0, -r, n, 12, DIM, dy=-54)
    north(c, AX0 + 60, AY1 - 80); scalebar(c, AX0 + 30, AY0 + 24, k, 10)


for no, face, mir, t in (('A-201', 'N', True, 'North elevation'), ('A-202', 'S', False, 'South elevation'), ('A-203', 'E', False, 'East elevation'), ('A-204', 'W', True, 'West elevation')):
    def mk(face, mir):
        return lambda c: draw_elev(c, face, mir)
    SHEETS.append((no, t, '1 in = 60 ft', mk(face, mir)))


def section(c, axis):
    k = 1.2; P = Pen(c, (AX0 + AX1) / 2, AY0 + 95, k)
    i = 0 if axis == 'x' else 1
    for t in M.TIERS:
        z0, z1 = M.tier_z(t); po = t['poly']
        # long section cut on the core center line; cross section cut through the flank
        ext = [p[i] for p in po]; a, b = min(ext), max(ext)
        if axis == 'y' and t['id'] in ('T2', 'T3'): a, b = -67.5, 67.5
        P.box(a, z0, b, z1, w=1.8, fill=FILL)
        for f in range(t['f0'], t['f1'] + 1): P.line(a, M.z(f), b, M.z(f), w=.45, col=SOFT)
        cl = sorted({x for x, y in M.columns(t['f0'])}) if axis == 'x' else [y for y in (M.COL_Y_BASE if t['id'] == 'T1' else M.COL_Y_MAIN)]
        for q in cl:
            if a < q < b: P.line(q, z0, q, z1, w=.3, col=SOFT)
        if axis == 'y' and t['id'] in ('T2', 'T3'):
            for s in (1, -1): P.box(s * 67.5, z0, s * 82, z1, w=.8, dash=([4, 3], 0))
        if axis == 'y' and t['id'] in ('T5', 'T6'):
            for s in (1, -1): P.line(s * 48.5, z0, s * 48.5, z1, w=1, dash=([4, 3], 0))
    lo, hi = (M.W, M.E) if axis == 'x' else (-M.NS, M.NS)
    for f in (-2, -1): P.box(lo, M.z(f), hi, M.z(f) + 14, w=1.4, fill=FILL)
    draw_mast(P, 'N' if axis == 'x' else 'E')
    for s in ((-2.5, 2.5),): P.box(s[0], 1050, s[1], 1217, w=.6, fill=WARM)
    seen = set()
    for lab, x0, y0, x1, y1, f0, f1 in M.cars():
        if axis == 'x' and (y0 + y1) / 2 < 0 and lab not in ('C', 'D', 'F'): continue
        a, b = (x0, x1) if axis == 'x' else (y0, y1)
        if axis == 'x' and lab in ('C', 'D', 'F') and (lab, round(a)) in seen: continue
        if axis == 'y' and not (lab in ('E', 'F', 'G', 'D')): continue
        seen.add((lab, round(a)))
        south = axis == 'x' and lab in ('C', 'D', 'F')
        P.box(a, M.z(f0), b, M.z(f1) + 14, w=.5, col=WARM, dash=([3, 2], 0) if south else None)
    levels_rail(P, hi + 55)
    P.line(-330 if axis == 'x' else -240, 0, 330 if axis == 'x' else 240, 0, w=2)
    P.dimh(lo, hi, -28, off=-30, size=12); P.dimv(lo - 60, 0, 1050, "1,050' (P)", size=12)
    y = AY1 - 40
    put(c, AX0 + 20, y, 'Section looking ' + ('north, along the length of the core' if axis == 'x' else 'west, across the shaft'), 20, WHITE, 'l', FB)
    para(c, AX0 + 20, y - 28, 'Gold outlines are elevator hoistways, drawn to the top floor each bank serves plus overhead. ' +
         ('Dashed hoistways lie in the south half of the core, in front of the cut. As banks drop off, the building steps in.' if axis == 'x' else
          'Dashed outlines are the flank projections (floors 6 to 24) and the recessed center bays (floors 30 to 80), which lie off this cut.') +
         ' The mast elevator and stair rise 167 ft from the 86th floor (P).', 430, 12, col=DIM)


@sheet('A-301', 'Longitudinal section', '1 in = 60 ft')
def s_long(c): section(c, 'x')


@sheet('A-302', 'Cross section', '1 in = 60 ft')
def s_cross(c): section(c, 'y')


@sheet('A-401', 'Mooring mast elevation', '3/32 in = 1 ft')
def s_mast(c):
    k = 6.75; P = Pen(c, AX0 + 14.5 * IN, AY0 + 1.5 * IN - 1045 * k, k)
    P.box(-69.5, 1045, 69.5, 1050, w=2, fill=FILL); draw_mast(P, 'N')
    for zz, t in ((1050, 'Main roof and 86th floor, 1,050 ft (P)'), (1062, 'Roof of observation rooms (I)'), (1092, 'Top of level DD, 1,092 ft (P)'),
                  (1212, '101st floor, 1,212 ft (P)'), (1224, '102nd floor, 1,224 ft (P)'), (1250, 'Top of mast, 1,250 ft (P)')):
        P.line(20, zz, 84, zz, w=.5, col=SOFT, dash=([4, 3], 0)); P.text(86, zz, t, 13, WHITE, 'l', dy=-4)
    for (n, sh, d, z0, z1, cf) in M.MAST[3:7]: P.text(-42, (z0 + z1) / 2, n, 12, WHITE, 'r', dy=-4)
    P.dimv(-80, 1050, 1250, "200' (P)", size=13); P.dimh(-17.5, 17.5, 1140, "35' (P)", size=13)
    P.dimh(-16.5, 16.5, 1218, "33' (P)", size=12); P.dimh(-12.5, 12.5, 1230, "25' (P)", size=12)
    y = AY0 + 9.5 * IN
    para(c, AX0 + 20, y, 'Center strips on each side of the shaft are glass, lit from inside, 12 ft wide (P).\nWinged buttresses are cast aluminum and rise to half the height of the shaft (P); their outline is simplified (I).\n'
         'Widths of levels AA to DD are scaled from the published elevation (S); their heights are divided equally (I).\nThe television antenna is omitted: it was added in the 1950s.', 330, 13, 18, DIM)
    scalebar(c, AX0 + 30, AY0 + 24, k, 10)


@sheet('A-501', 'Window, spandrel and wall detail', '1 in = 1.5 ft')
def s_detail(c):
    k = 48; P = Pen(c, AX0 + 2.0 * IN, AY0 + 3.4 * IN, k)       # wall section, one story
    P.text(3.8, 13.4, 'Section through wall, one typical story', 18, WHITE, 'c', FB)
    for b in (0, 12):
        P.box(1.6, b - .33, 7.5, b, w=1.4, fill=FILL); P.box(1.3, b - 1.9, 2.1, b - .33, w=1.4, fill=WHITE)
        P.text(4.9, b, 'Finished floor', 11, DIM, dy=6)
    P.box(.65, -.33, 1.3, 2.6, w=1.2, fill=Color(.2, .4, .65)); P.box(.65, 10.1, 1.3, 12, w=1.2, fill=Color(.2, .4, .65))
    P.box(.35, -1.9, .5, 2.6, w=1.4, fill=WARM); P.box(.35, 10.1, .5, 12, w=1.4, fill=WARM)
    P.box(.42, 2.6, .58, 10.1, w=1.4, fill=GLASS); P.box(1.45, .4, 1.95, 2.3, w=1.2, fill=BLUE)
    for x, y, t, tx, ty in ((.42, 1, 'Cast aluminum spandrel, 4\'-6" x 5\'-0" (P)', 2.7, 4.0), (.5, 6.6, 'Metal window; upper sash stands about 1 1/2 in outside the stone face (P)', 2.7, 6.6),
                            (1, 2.2, 'Brick panel wall supporting the window (P)', 2.7, 3.2), (1.7, 1.4, 'Copper radiator behind metal front (P)', 2.7, 2.4),
                            (3.4, 11.8, '4 in cinder concrete floor arch, spans to 8 ft (P)', 2.7, 9.6), (1.7, 11, 'Steel spandrel beam carries the wall; no shelf angles (P)', 2.7, 8.6)):
        P.line(x, y, tx - .08, ty + .06, w=.6, col=DIM); P.text(tx, ty, t, 11, WHITE, 'l')
    P.dimv(-.5, 0, 12, "12'-0\" (I)", size=13)
    Q = Pen(c, AX0 + 14.6 * IN, AY0 + 14.6 * IN, 60)            # plan of a paired bay
    Q.text(7.5, 4.4, 'Plan of a paired window strip', 18, WHITE, 'c', FB)
    x = 0
    Q.box(-1, 0, 1.6, .55, w=1.4, fill=Color(.2, .4, .65)); Q.box(-1, .55, 1.6, 1.3, w=1.2, fill=FILL)
    Q.box(13.4, 0, 16, .55, w=1.4, fill=Color(.2, .4, .65)); Q.box(13.4, .55, 16, 1.3, w=1.2, fill=FILL)
    Q.box(1.4, -.25, 2.08, .05, w=1.4, fill=WARM); Q.box(12.92, -.25, 13.6, .05, w=1.4, fill=WARM); Q.box(7.08, -.25, 7.92, .05, w=1.4, fill=WARM)
    for a in (2.08, 7.92): Q.box(a, -.13, a + 5, .03, w=1.4, fill=GLASS)
    Q.dimh(2.08, 7.08, -.8, "5'-0\" (P)", size=13); Q.dimh(7.08, 7.92, -.8, '10" (P)', size=11); Q.dimh(7.92, 12.92, -.8, "5'-0\" (P)", size=13)
    for x, y, t, tx, ty in ((.2, .3, 'Limestone ashlar, 4 to 8 in thick (P)', -.8, 2.4), (.3, 1, 'Brick backing', -.8, 1.9), (7.5, 0, 'Chrome-nickel steel trim, No. 18 gauge (P)', 5.2, 2.4)):
        Q.line(x, y, tx + .1, ty - .08, w=.6, col=DIM); Q.text(tx, ty, t, 12, WHITE, 'l')
    R = Pen(c, AX0 + 16.6 * IN, AY0 + 1.6 * IN, 17)             # elevation, three stories
    R.box(0, 0, 38, 36, w=1.4, fill=FILL)
    for u, n in ((7, 2), (19, 3), (31, 2)):
        w = n * 5 + (n - 1) * M.MUL; R.box(u - w / 2 - .7, 0, u + w / 2 + .7, 36, w=1, fill=WARM)
        for f in range(3):
            for j in range(n):
                a = u - w / 2 + j * 5.833; R.box(a, f * 12 + 2.6, a + 5, f * 12 + 10.1, w=.8, fill=GLASS); R.line(a, f * 12 + 6.3, a + 5, f * 12 + 6.3, w=.8)
                R.box(a, f * 12, a + 5, f * 12 + 2.6, w=.7, fill=FILL); R.box(a, f * 12 + 10.1, a + 5, f * 12 + 12, w=.7, fill=FILL)
    R.text(19, 36, 'Elevation: paired, triple and paired strips on a tower flank', 18, WHITE, 'c', FB, dy=18)
    for f in range(3): R.text(38, f * 12, 'Floor line', 11, DIM, 'l', dx=8, dy=-3)
    put(c, AX1 - 10, AY0 + 24, 'Material sizes published July and August 1930. Story height and sill height are assumed. Elevation at 1 in = 4.2 ft; plan at 1 in = 1.2 ft.', 12, DIM, 'r')


@sheet('S-101', 'Column grid', '1/16 in = 1 ft')
def s_cols(c):
    k = 4.5; P = Pen(c, (AX0 + AX1) / 2 + 4.5 * k, (AY0 + AY1) / 2 + .9 * IN, k)
    P.poly(T1, w=1.4, col=SOFT)
    top = [(t['f1'], set(M.columns(t['f0']))) for t in M.TIERS]
    cols = sorted(set(M.columns(1)), key=lambda q: (-q[0], -q[1])); cnt = {}
    for t in M.TIERS[1:]: P.poly(t['poly'], w=.5, col=SOFT, dash=([4, 3], 0))
    for i, x in enumerate(sorted(M.COL_X)):
        P.line(x, -104, x, 104, w=.25, col=SOFT); P.circ(x, 109, 3.6, w=.8); P.text(x, 109, str(i + 1), 11, dy=-4)
    for i, y in enumerate(M.COL_Y_BASE):
        P.line(-222, y, 212, y, w=.25, col=SOFT); P.circ(-228, y, 3.6, w=.8); P.text(-228, y, 'ABCDEFGHJK'[i], 11, dy=-4)
    for x, y in cols:
        h = max([f for f, s in top if (x, y) in s or any(abs(a - x) < .1 and abs(b - y) < .1 for a, b in s)] or [5]); cnt[h] = cnt.get(h, 0) + 1
        P.box(x - 1.7, y - 1.7, x + 1.7, y + 1.7, w=.4, fill=WHITE if h >= 80 else GLASS if h > 5 else SOFT); P.text(x, y, str(h), 9, DIM, 'l', dx=9, dy=6)
    xs = sorted(M.COL_X)
    for a, b in zip(xs, xs[1:]): P.dimh(a, b, -M.NS, '%.1f' % (b - a), off=-34, size=8.5)
    ys = sorted(M.COL_Y_BASE)
    for a, b in zip(ys, ys[1:]): P.dimv(M.E, a, b, '%.1f' % (b - a), off=44, size=9)
    y = AY0 + 128
    for t in ('Number beside each column: highest floor it reaches in this model. Spacings in feet, scaled from the June 1930 plans (S), good to about half a foot.',
              'Practically all main column lines are continuous and no tower column is offset (P). Tower lines run unbroken from the foundations to floor 80.',
              'Column types (P): rolled section with cover plates to 4,530,000 lb; rolled section with two 32 in plates to 5,700,000 lb; built-up box above that.',
              'Heaviest column (P): 693 sq in of steel, 10,340,000 lb load. Its lowest section is 26 ft 8 in long and weighs 44 tons. Which grid position it occupies is not published.',
              'Total structural steel (P): 58,000 tons. The published column count is 210; this grid gives %d.' % len(cols)):
        put(c, AX0 + 20, y, t, 12.5, DIM); y -= 19


@sheet('S-201', 'Tower wind bracing', '1 in = 40 ft')
def s_wind(c):
    k = 1.8; f0, f1 = 6, 80
    def bent(ox, lines, top, title, shaft):
        P = Pen(c, ox, AY0 + 60, k * .85); L = sorted(lines)
        for q in L: P.line(q, 0, q, M.z(81), w=1.6)
        for f in range(2, 82): P.line(L[0], M.z(f), L[-1], M.z(f), w=.5, col=SOFT)
        for a, b in zip(L, L[1:]):
            if not shaft(a, b): continue
            for f in range(6, top + 1):
                h = M.z(f + 1) - M.z(f)
                for q, s in ((a, 1), (b, -1)): P.line(q, M.z(f), q + s * 4.6, M.z(f + 1), w=.7, col=WARM)
        P.text(0, M.z(81), title, 16, WHITE, 'c', FB, dy=30)
        for f in (6, 21, 30, 50, top, 81): P.text(L[-1] + 6, M.z(f), 'Floor %d' % f, 10.5, DIM, 'l', dy=-3)
        P.line(L[0] - 25, 0, L[-1] + 25, 0, w=2)
    bent(AX0 + 7.2 * IN, M.COL_Y_MAIN, 68, 'North-south bent, knee braces to floor 68', lambda a, b: abs((a + b) / 2) < 30)
    bent(AX0 + 17.2 * IN, [x for x in M.COL_X if abs(x) < 91], 71, 'East-west bent, knee braces to floor 71', lambda a, b: abs((a + b) / 2) < 48 and abs((a + b) / 2) > 5)
    y = AY1 - 90; x = AX0 + 24.0 * IN
    put(c, x, y, 'Design basis', 18, WHITE, 'l', FB)
    para(c, x, y - 28, 'Wind pressure of 20 lb per sq ft on the full area above floor 6, plus a 50 ton airship pull at the mast (P).\n'
         'Total wind on the north or south face: 4,340,000 lb, of which 318,000 lb comes from the mast (P).\n'
         'Knee braces run from the top of one beam at the column to the bottom of the beam above. They stand behind the elevator shafts in the east-west direction up to floor 71, and beside the shafts in the north-south direction up to floor 68 (P).\n'
         'Everywhere else, beam stubs or angles riveted to the top and bottom flanges stiffen the connections (P).\n'
         'Which bays carry knee braces is inferred from the core position (I). Member sizes were not published.', 535, 13.5, 19, DIM)


@sheet('E-101', 'Elevator riser diagram', 'Vertical 1 in = 60 ft')
def s_riser(c):
    P = Pen(c, 0, AY0 + 110, 1.38); x = AX0 + 3.2 * IN
    for f in [-2, -1, 1] + list(range(5, 86, 5)) + [86]:
        c.setStrokeColor(SOFT); c.setLineWidth(.35); c.setDash(); yy = P.p(0, M.z(f))[1]; c.line(AX0 + 110, yy, AX0 + 23.6 * IN, yy)
        put(c, AX0 + 100, yy - 3, ('Floor %d' % f) if f > 0 else 'Basement %d' % -f, 11, WHITE, 'r')
    data = [(b['id'], b['cars'], b['f0'], M.SERVED[b['id']], b['use']) for b in M.BANKS]
    data = [(('Bank ' + a), n, lo, s, u) for a, n, lo, s, u in data] + [('Freight', 4, -2, (1, 80), 'SB to 80'), ('Slow freight', 2, -2, (-2, 1), 'SB to street'), ('Tower', 2, 80, (80, 86), '80 to 86')]
    for lab, n, lo, (a, b), use in data:
        w = 13 * n if n > 2 else 40
        y0, ya, yb = (P.p(0, M.z(q))[1] for q in (lo, a, b)); yb += 12
        c.setFillColor(FILL); c.setStrokeColor(WARM); c.setLineWidth(1); c.rect(x, y0, w, yb - y0, fill=1)
        c.setFillColor(WARM); c.rect(x, ya, w, yb - ya, fill=1)
        m = x + w / 2; base = AY0 + 48
        put(c, m, base, lab, 13, WHITE, 'c', FB); put(c, m, base - 15, '%d cars' % n, 11, DIM, 'c'); put(c, m, base - 29, use, 10.5, DIM, 'c'); x += w + 74
    x = AX0 + 24.2 * IN; y = AY1 - 60
    put(c, x, y, 'Elevator plant (P)', 18, WHITE, 'l', FB)
    para(c, x, y - 28, '58 passenger cars in seven banks, 4 high-speed freight cars and 2 slow freight cars from the basements to the street.\n'
         'Banks E, F and G hoist about 600, 770 and 950 ft and are rated for at least 1,000 ft per minute with 3,500 lb cars. The two lowest banks use 4,000 lb cars.\n'
         'Two shuttle cars connect floor 80 to the 86th floor observatory.\nTotal landing entrances: 1,239. Hoistways: nearly 7 miles.\n'
         'Solid gold marks floors served; outline marks express run. Bank letters and ranges are read from the January 1931 diagram. Ranges for bank D, and the lower limit of bank C, are partly illegible in the scan and were scaled from the bars (S).', 520, 13.5, 19, DIM)


@sheet('A-901', 'Exploded axonometric', 'Not to scale')
def s_exp(c):
    axon(c, AX0 + 12.5 * IN, AY0 + 3.2 * IN, .80, gap=68, labels=True)
    put(c, AX0 + 20, AY1 - 40, 'The eight setback tiers, separated', 22, WHITE, 'l', FB)
    para(c, AX0 + 20, AY1 - 70, 'Each step in the mass follows the end of an elevator bank, so the 28 ft deep ring of offices closes in around a shrinking core.', 460, 13.5, 19, DIM)


def main(out):
    SHEETS.sort(key=lambda s: ('ASE'.index(s[0][0]) if s[0] != 'A-901' else 0, s[0]))
    c = canvas.Canvas(out, pagesize=(PW, PH), pageCompression=1)
    c.setTitle('Empire State Building: 3D blueprint set'); c.setSubject('Reconstruction from public 1930-31 sources')
    for i, (no, t, sc, fn) in enumerate(SHEETS, 1):
        frame(c, no, t, sc, i, len(SHEETS)); fn(c)
        c.bookmarkPage(no); c.addOutlineEntry(no + '  ' + t, no); c.showPage()
    c.save(); print(len(SHEETS), 'sheets ->', out)


if __name__ == '__main__':
    main(sys.argv[1])
