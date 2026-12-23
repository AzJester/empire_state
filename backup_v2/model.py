"""Empire State Building, 1930-31 design: one geometric model used by every output.

Units: feet. Origin: center of the tower shaft at Fifth Avenue sidewalk level.
+x = east (Fifth Avenue), +y = north (34th Street), +z = up.

Confidence tags: P = published figure, S = scaled from the 1930-31 plan scans,
I = interpolated or assumed because no public source was found.
"""

# ---------------------------------------------------------------- column grid (S)
COL_X = [205.5, 189.3, 171.0, 152.3, 133.9, 115.0, 90.4, 71.8, 47.4, 28.4, 9.3,
         -9.4, -28.3, -47.0, -71.7, -90.4, -113.5, -133.3, -151.7, -170.2, -188.7, -208.0]
COL_Y_MAIN = [66.1, 47.0, 27.6, 9.3, -9.3, -27.6, -47.0, -66.1]
COL_Y_BASE = [96.4] + COL_Y_MAIN + [-96.4]
COL_Y_FLANK = 81.0
LOBBY_X = (133.9, 152.3, 171.0, 189.3)      # columns pushed out to the lobby walls
LOBBY_Y = 13.3

# ---------------------------------------------------------------- outlines
E, W, NS = 207.5, -216.5, 98.75             # 424 x 197.5 ft (P)


def rect(x0, y0, x1, y1):
    return [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]


def flanked(xo, yo, xf, yf, xc, yc):
    """Symmetric plan: ends to (xo, yo), flanks |x| in xc..xf to yf, center to yc."""
    half = []
    if xo > xf:
        half += [(xo, yo), (xf, yo)]
    half += [(xf, yf), (xc, yf), (xc, yc)]
    ne = half
    nw = [(-x, y) for x, y in reversed(half)]
    n = ne + nw
    s = [(x, -y) for x, y in reversed(n)]
    return (n + s)[::-1][::-1]


TIERS = [
    # id, first, last, outline, confidence, note
    dict(id='T1', f0=1, f1=5, poly=rect(W, -NS, E, NS), conf='P', name='Base',
         note='Full lot, 424 x 197.5 ft'),
    dict(id='T2', f0=6, f1=20, poly=flanked(154, 67.5, 117, 82, 45.8, 67.5), conf='S', name='Floors 6-20',
         note='Set back about 60 ft from Fifth Avenue and the west line, 17 ft from the side streets'),
    dict(id='T3', f0=21, f1=24, poly=flanked(117, 82, 117, 82, 45.8, 67.5), conf='S', name='Floors 21-24',
         note='Two end bays drop off at each end'),
    dict(id='T4', f0=25, f1=29, poly=rect(-117, -67.5, 117, 67.5), conf='S', name='Floors 25-29',
         note='Flank projections end'),
    dict(id='T5', f0=30, f1=71, poly=flanked(92.5, 67.5, 92.5, 67.5, 28, 48.5), conf='P', name='Tower shaft 30-71',
         note='185 x 135 ft shaft, center bays recessed 19 ft'),
    dict(id='T6', f0=72, f1=80, poly=flanked(92.5, 58, 92.5, 58, 28, 48.5), conf='I', name='Floors 72-80',
         note='Flanks step in half a bay'),
    dict(id='T7', f0=81, f1=84, poly=rect(-81, -48.5, 81, 48.5), conf='I', name='Floors 81-84',
         note='Flanks end flush with the center bays'),
    dict(id='T8', f0=85, f1=85, poly=rect(-69.5, -43.5, 69.5, 43.5), conf='P', name='Floor 85',
         note='Carries the 139 x 87 ft main roof'),
]

# ---------------------------------------------------------------- levels
LEVEL = {-2: (-28.0, 'I'), -1: (-14.0, 'I'), 1: (0.0, 'P')}
for f, z in ((2, 18.0), (3, 31.0), (4, 43.5), (5, 55.75)):
    LEVEL[f] = (z, 'I')
for f in range(6, 30):                      # floor 6 to the tower base at 350 ft
    LEVEL[f] = (68.0 + (f - 6) * (350.0 - 68.0) / 24, 'I')
for f in range(30, 81):                     # 12 ft stories: 350 ft base, 950 ft bank G hoist
    LEVEL[f] = (350.0 + (f - 30) * 12.0, 'P' if f in (30, 80) else 'I')
for f in range(81, 86):
    LEVEL[f] = (950.0 + (f - 80) * 100.0 / 6, 'I')
LEVEL[86] = (1050.0, 'P')
ROOF_Z = 1050.0


def z(f):
    return LEVEL[f][0]


def tier_of(f):
    return next(t for t in TIERS if t['f0'] <= f <= t['f1'])


def tier_z(t):
    return z(t['f0']), z(t['f1'] + 1)


# ---------------------------------------------------------------- 86th floor and mast
MAST = [
    # name, shape, size (x, y) or diameter, z0, z1, confidence
    ('86th floor lobby and galleries', 'box', (77, 63), 1050, 1062, 'P'),
    ('East observation room', 'box@', (24, 55, 50.5), 1050, 1062, 'P'),
    ('West observation room', 'box@', (24, 55, -50.5), 1050, 1062, 'P'),
    ('Level AA', 'box', (74, 58), 1062, 1069.5, 'I'),
    ('Level BB', 'box', (66, 52), 1069.5, 1077, 'I'),
    ('Level CC (plenum)', 'box', (58, 47), 1077, 1084.5, 'I'),
    ('Level DD', 'box', (48, 42), 1084.5, 1092, 'P'),
    ('Shaft', 'box', (35, 35), 1092, 1212, 'P'),
    ('101st floor room', 'cyl', (33, 33), 1212, 1224, 'P'),
    ('102nd floor', 'cyl', (25, 25), 1224, 1236, 'P'),
    ('Mooring head', 'cone', (25, 7), 1236, 1250, 'P'),
]

# ---------------------------------------------------------------- elevators
# Riser data (cars, floors served): Bassett Jones, January 1931.
# Position of each lettered bank within the eight core slots is assumed (I).
PITCH = 7.54                                # five cars fill the two bays between column lines (S)
BANKS = [
    # id, cars, first, last, x sign, y sign, inner edge |x|, confidence of floors
    dict(id='A', cars=4, f0=-2, f1=7, sx=-1, sy=1, x=57, use='SB to 7'),
    dict(id='B', cars=10, f0=1, f1=20, sx=1, sy=1, x=57, use='6 to 20'),
    dict(id='C', cars=8, f0=1, f1=28, sx=-1, sy=-1, x=57, use='16 to 28'),
    dict(id='D', cars=10, f0=1, f1=43, sx=-1, sy=-1, x=9.3, use='27 to 43 (scaled)'),
    dict(id='E', cars=8, f0=1, f1=57, sx=-1, sy=1, x=9.3, use='41 to 57'),
    dict(id='F', cars=8, f0=1, f1=67, sx=1, sy=-1, x=9.3, use='55 to 67'),
    dict(id='G', cars=10, f0=1, f1=80, sx=1, sy=1, x=9.3, use='66 to 80'),
]
SERVED = dict(A=(1, 7), B=(6, 20), C=(16, 28), D=(27, 43), E=(41, 57), F=(55, 67), G=(66, 80))
ROWS = ((0.0, 9.3), (18.7, 28.0))           # car rows either side of a 9.4 ft lobby


def cars():
    """Every hoistway: (label, x0, y0, x1, y1, first floor, last floor)."""
    out = []
    for b in BANKS:
        n = b['cars'] // 2
        for r0, r1 in ROWS:
            for i in range(n):
                xa = b['x'] + i * PITCH
                xs = sorted((b['sx'] * xa, b['sx'] * (xa + PITCH)))
                ys = sorted((b['sy'] * r0, b['sy'] * r1))
                out.append((b['id'], xs[0], ys[0], xs[1], ys[1], b['f0'], b['f1']))
    for sx, sy in ((-1, 1), (1, -1)):       # four high-speed freight cars beside the 8-car banks
        for r0, r1 in ROWS:
            xa = 9.3 + 4 * PITCH
            xs = sorted((sx * xa, sx * (xa + PITCH)))
            ys = sorted((sy * r0, sy * r1))
            out.append(('FR', xs[0], ys[0], xs[1], ys[1], -2, 80))
    for i in range(2):                      # slow freight, basements to street
        xa = 57 + i * PITCH
        out.append(('SF', xa, -28.0, xa + PITCH, -18.7, -2, 1))
    out.append(('T', -4.2, 0.0, 4.2, 9.3, 80, 86))
    out.append(('T', -4.2, -9.3, 4.2, 0.0, 80, 86))
    return out


# ---------------------------------------------------------------- windows
WIN, MUL = 5.0, 10 / 12                     # 5 ft spandrel, 10 in trim (P)
SPANDREL = 4.5                              # 4 ft 6 in (P)
NWIN = dict(S=1, P=2, T=3)


def strip_width(k):
    n = NWIN[k]
    return n * WIN + (n - 1) * MUL


def mids(cols):
    return [(a + b) / 2 for a, b in zip(cols, cols[1:])]


def _even(a, b, kinds):
    w = (b - a) / len(kinds)
    return [(a + w * (i + .5), k) for i, k in enumerate(kinds)]


def facades():
    """Window strips: dict(face, u (position along face), off (face plane), kind, f0, f1)."""
    out = []

    def ns(items, off, f0, f1):
        for u, k in items:
            for s, face in ((1, 'N'), (-1, 'S')):
                out.append(dict(face=face, u=u, off=s * off, kind=k, f0=f0, f1=f1))

    def ew(items, off, f0, f1, east=None):
        for u, k in items:
            for s, face in ((1, 'E'), (-1, 'W')):
                out.append(dict(face=face, u=u, off=s * off, kind=k, f0=f0, f1=f1))

    m = mids(sorted(COL_X))                 # 21 intervals, west to east
    ends = [(m[i], 'P') for i in (3, 4, 16, 17)]
    center5 = [(m[i], 'P') for i in range(8, 13)]
    center3 = [(m[i], 'P') for i in range(9, 12)]
    fl5 = _even(-117, -45.8, 'SSPSS') + _even(45.8, 117, 'SSPSS')
    ns(ends, 67.5, 6, 20)
    ns(fl5, 82, 6, 24)
    ns(center5, 67.5, 6, 24)
    ns([(m[5], 'P'), (m[6], 'T'), (m[7], 'P'), (m[13], 'P'), (m[14], 'T'), (m[15], 'P')], 67.5, 25, 29)
    ns(center5, 67.5, 25, 29)
    fl3 = [(m[6], 'P'), (m[7], 'T'), (m[8], 'P'), (m[12], 'P'), (m[13], 'T'), (m[14], 'P')]
    ns(fl3, 67.5, 30, 71)
    ns(fl3, 58, 72, 80)
    ns(center3, 48.5, 30, 84)
    ns([(x * 78 / 92.5, k) for x, k in fl3], 48.5, 81, 84)
    ns(_even(-65, 65, 'PPPPP'), 43.5, 85, 85)

    my = mids(sorted(COL_Y_MAIN))
    ew([(u, 'P') for u in my], 154, 6, 20)
    ew([(-74.7, 'S'), (74.7, 'S')], 117, 6, 20)
    ew(_even(-82, 82, 'SSSSPSSSS'), 117, 21, 24)
    ew([(u, 'P') for u in my], 117, 25, 29)
    ew([(u, 'P') for u in my], 92.5, 30, 71)
    ew(_even(-58, 58, 'SPPPPPS'), 92.5, 72, 80)
    ew(_even(-48.5, 48.5, 'SPPPS'), 81, 81, 84)
    ew(_even(-43.5, 43.5, 'PPPP'), 69.5, 85, 85)

    # five-story base. Side streets: 6 + 7 + 6 bays of two strips, two entrances of three.
    bays = 'BBBBBB' + 'X' + 'BBBBBBB' + 'X' + 'BBBBBB'
    w = (E - W) / len(bays)
    for i, b in enumerate(bays):
        c = W + w * (i + .5)
        for d in ((-4.4, 4.4) if b == 'B' else (-6.2, 0, 6.2)):
            for s, face in ((1, 'N'), (-1, 'S')):
                out.append(dict(face=face, u=c + d, off=s * NS, kind='S', f0=2, f1=5))
    # Fifth Avenue: half bay, 3 bays, half bay, entrance, mirrored.
    u = [0, -6.2, 6.2]
    for s in (1, -1):
        u += [s * 21] + [s * (c + d) for c in (36, 56, 76) for d in (-4.4, 4.4)] + [s * 92]
    for c in u:
        out.append(dict(face='E', u=c, off=E, kind='S', f0=2, f1=5))
    return out


def window_count():
    walls = sum(NWIN[s['kind']] * (s['f1'] - s['f0'] + 1) for s in facades())
    return walls


# ---------------------------------------------------------------- helpers
def inside(x, y, poly):
    r = False
    for (x0, y0), (x1, y1) in zip(poly, poly[1:] + poly[:1]):
        if (y0 > y) != (y1 > y) and x < (x1 - x0) * (y - y0) / (y1 - y0) + x0:
            r = not r
    return r


def area(poly):
    return abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(poly, poly[1:] + poly[:1]))) / 2


def columns(f):
    """Column centers on a floor."""
    if f <= 5:
        pts = []
        for x in COL_X:
            for y in COL_Y_BASE:
                if x in LOBBY_X and abs(y) < 10:
                    y = LOBBY_Y if y > 0 else -LOBBY_Y
                pts.append((x, y))
        return pts
    if f > 85:
        return []
    p = tier_of(f)['poly']
    ys = COL_Y_MAIN + ([COL_Y_FLANK, -COL_Y_FLANK] if f <= 24 else [])
    return [(x, y) for x in COL_X for y in ys if inside(x, y, p)]


def gross_area():
    return sum(area(t['poly']) * (t['f1'] - t['f0'] + 1) for t in TIERS)


if __name__ == '__main__':
    print('windows, walls only', window_count())
    print('base columns', len(columns(1)), ' tower columns', len(columns(40)))
    print('gross area floors 1-85: %.0f sq ft' % gross_area())
    for t in TIERS:
        print(t['id'], t['f0'], t['f1'], '%.0f sq ft' % area(t['poly']), 'z %.1f-%.1f' % tier_z(t))
    print('passenger cars', sum(b['cars'] for b in BANKS))
