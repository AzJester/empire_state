"""Far surroundings: mid-rise and distant towers as boxes, neighboring counties' shorelines, hills.

Reads from dl/: tall85.json and mid.json (NYC building footprints 5zhs-2jue), nj.json (OpenStreetMap
building heights west of the Hudson, optional), cb_2022_us_county_500k.zip (US Census), t_10_x_y.png
(AWS Terrain Tiles, terrarium). Adds keys far, land, el to ../city_data.json. Standard library only.
"""
import array, base64, json, os, struct, sys, zipfile, zlib
from math import *
DL = sys.argv[1]; CD = sys.argv[2]
a = 6378137.0; f = 1/298.257222101; e = sqrt(2*f-f*f); R = radians
m = lambda p: cos(p)/sqrt(1-(e*sin(p))**2)
t = lambda p: tan(pi/4-p/2)/((1-e*sin(p))/(1+e*sin(p)))**(e/2)
p1, p2, p0 = R(41+2/60), R(40+40/60), R(40+10/60)
n = (log(m(p1))-log(m(p2)))/(log(t(p1))-log(t(p2))); F = m(p1)/(n*t(p1)**n); r0 = a*F*t(p0)**n
def sp(lon, lat):
    r = a*F*t(R(lat))**n; th = n*(R(lon)+R(74)); k = 39.37/12
    return (300000+r*sin(th))*k, (r0-r*cos(th))*k
tall = json.load(open(DL+'/tall85.json', encoding='utf8')); mid = json.load(open(DL+'/mid.json', encoding='utf8'))
esb = next(x for x in tall if x['bin'] == '1015862')
cx, cy = 762375.5, 663547.0
er = [sp(*q) for q in esb['the_geom']['coordinates'][0][0]]
def G(q, b): return q[0]*cos(b)-q[1]*sin(b)-cx, q[0]*sin(b)+q[1]*cos(b)-cy
def miss(b):
    p = [G(q, b) for q in er]; x = [q[0] for q in p]; y = [q[1] for q in p]
    return hypot((min(x)+max(x))/2+4.5, (min(y)+max(y))/2)
lo, hi = R(28.5), R(29.5)
for _ in range(9):
    s = (hi-lo)/60; b = min((lo+i*s for i in range(61)), key=miss); lo, hi = b-2*s, b+2*s
print('grid angle', degrees(b), 'miss ft', round(miss(b), 2))
C, SN = cos(b), sin(b)
def P(lon, lat):
    X, Y = sp(lon, lat); return X*C-Y*SN-cx, X*SN+Y*C-cy
city = json.load(open(CD, encoding='utf8'))
# what is already modeled in detail: coarse occupancy of vertices
arr = array.array('h', base64.b64decode(city['b'])); i = 0; occ = set()
from collections import defaultdict
polys = defaultdict(list)
while i < len(arr):
    k = arr[i]; i += 2
    for _ in range(k):
        c = arr[i]; i += 2; p = [(arr[i+2*j]/2, arr[i+2*j+1]/2) for j in range(c)]; i += 2*c
        x0, x1, y0, y1 = min(q[0] for q in p), max(q[0] for q in p), min(q[1] for q in p), max(q[1] for q in p)
        for u in range(int(x0//400), int(x1//400)+1):
            for v in range(int(y0//400), int(y1//400)+1): polys[u, v].append((x0, x1, y0, y1))
have = lambda x, y: any(q[0]-4 < x < q[1]+4 and q[2]-4 < y < q[3]+4 for q in polys[int(x//400), int(y//400)])
def rect(p):
    best = None
    for (x0, y0), (x1, y1) in zip(p, p[1:]):
        L = hypot(x1-x0, y1-y0)
        if L < 8: continue
        ux, uy = (x1-x0)/L, (y1-y0)/L; s = [x*ux+y*uy for x, y in p]; w = [-x*uy+y*ux for x, y in p]
        A = (max(s)-min(s))*(max(w)-min(w))
        if best is None or A < best[0]:
            sc, wc = (max(s)+min(s))/2, (max(w)+min(w))/2
            best = A, sc*ux-wc*uy, sc*uy+wc*ux, max(s)-min(s), max(w)-min(w), atan2(uy, ux)
    return best
out = []
def add(p, h, yr):
    r = rect(p)
    if not r: return
    A, x, y, w, d, an = r; fp = abs(sum(q[0]*z[1]-z[0]*q[1] for q, z in zip(p, p[1:])))/2; k = sqrt(max(.35, min(1, fp/max(A, 1))))
    out.append((x, y, w*k, d*k, h, an % pi, yr))
seen = set()
for x in tall+mid:
    try: h = float(x['height_roof'])
    except Exception: continue
    if x['bin'] == '1015862' : continue
    for poly in x['the_geom']['coordinates']:
        p = [P(*q[:2]) for q in poly[0]]; mx = sum(q[0] for q in p)/len(p); my = sum(q[1] for q in p)/len(p); D = hypot(mx, my)
        if D > 66000 or D < 5500 or have(mx, my): continue
        if h < (42 if D < 11000 else 52 if D < 17500 else 88 if D < 40000 else 130): continue
        add(p, h, int(x.get('construction_year') or 0))
nyc = len(out)
nj = DL+'/nj.json'
if os.path.exists(nj) and os.path.getsize(nj) > 1e5:
    for x in json.load(open(nj, encoding='utf8'))['elements']:
        g = x.get('tags', {}); bb = x.get('bounds')
        try: h = float(g['height'].split()[0].replace('m', ''))*3.28084 if 'height' in g else float(g['building:levels'])*10.8+6
        except Exception: continue
        if h < 60 or not bb: continue
        lon, lat = (bb['minlon']+bb['maxlon'])/2, (bb['minlat']+bb['maxlat'])/2; x_, y_ = P(lon, lat)
        if x_ > -4500 or lon > -74.012 and lat < 40.76: continue            # Manhattan side comes from the city's own data
        w = (bb['maxlon']-bb['minlon'])*276500; d = (bb['maxlat']-bb['minlat'])*364300
        k = .8; out.append((x_, y_, max(30, w*k), max(30, d*k), min(h, 900), b, 1990))
print('boxes', nyc, 'New Jersey', len(out)-nyc)
o = array.array('h')
for x, y, w, d, h, an, yr in out: o.extend([round(x/3), round(y/3), max(1, min(32000, round(w*2))), max(1, min(32000, round(d*2))), round(h*2), round(an*5000), yr])
city['far'] = base64.b64encode(o.tobytes()).decode()
# shorelines of the neighboring counties
def dp(p, eps):
    if len(p) < 3: return p
    st = [(0, len(p)-1)]; keep = {0, len(p)-1}
    while st:
        i0, i1 = st.pop(); (x0, y0), (x1, y1) = p[i0], p[i1]; L = hypot(x1-x0, y1-y0); bi, bd = 0, -1
        for j in range(i0+1, i1):
            v = abs((p[j][0]-x0)*(y1-y0)-(p[j][1]-y0)*(x1-x0))/L if L > 1 else hypot(p[j][0]-x0, p[j][1]-y0)
            if v > bd: bi, bd = j, v
        if bd > eps: keep.add(bi); st += [(i0, bi), (bi, i1)]
    return [p[j] for j in sorted(keep)]
z = zipfile.ZipFile(DL+'/cb_2022_us_county_500k.zip'); shp = z.read('cb_2022_us_county_500k.shp'); dbf = z.read('cb_2022_us_county_500k.dbf')
nrec, hl, rl = struct.unpack('<IHH', dbf[4:12]); fl = {}; pos = 1; q = 32
while dbf[q] != 13: fl[dbf[q:q+11].split(b'\0')[0].decode()] = (pos, dbf[q+16]); pos += dbf[q+16]; q += 32
ge = lambda i: dbf[hl+i*rl+fl['GEOID'][0]:][:5].decode()
want = {'34003', '34013', '34017', '34023', '34027', '34031', '34035', '34039', '34025', '36087', '36119', '36059'}
land = [l for l in city['land'] if not l[0][0] in ()][:9]; off = 100; idx = 0
if len(city['land']) > 9 and city.get('land9'): land = city['land'][:9]
cap = lambda v: max(-90000, min(90000, v))
while off < len(shp):
    ln = struct.unpack('>I', shp[off+4:off+8])[0]*2; r = shp[off+8:off+8+ln]
    if ge(idx) in want:
        np_, npt = struct.unpack('<II', r[36:44]); parts = list(struct.unpack('<%dI' % np_, r[44:44+4*np_]))+[npt]; b0 = 44+4*np_
        for u, v in zip(parts, parts[1:]):
            p = [P(*struct.unpack('<dd', r[b0+16*j:b0+16*j+16])) for j in range(u, v)]
            sh = sum(q[0]*w[1]-w[0]*q[1] for q, w in zip(p, p[1:]))/2
            if sh > 0 or -sh < 3e6 or min(hypot(*q) for q in p) > 68000: continue      # holes run the other way
            j = max(range(len(p)), key=lambda i: hypot(p[i][0]-p[0][0], p[i][1]-p[0][1])); s = dp(p[:j+1], 70)[:-1]+dp(p[j:], 70)[:-1]
            s = [(cap(x), cap(y)) for x, y in s]; w = [q for i_, q in enumerate(s) if q != s[i_-1]]
            if len(w) > 2: land.append([[round(v_) for v_ in q] for q in w]); print(ge(idx), len(p), '->', len(w))
    off += 8+ln; idx += 1
city['land'] = land; city['land9'] = 1
# hills
def png(fn):
    d = open(fn, 'rb').read(); o_ = 8; raw = b''
    while o_ < len(d):
        L, T = struct.unpack('>I4s', d[o_:o_+8]); c = d[o_+8:o_+8+L]; o_ += 12+L
        if T == b'IHDR': W, H, bd, ct = struct.unpack('>IIBB', c[:10])
        if T == b'IDAT': raw += c
    raw = zlib.decompress(raw); bp = {2: 3, 6: 4}[ct]; st = W*bp; prev = bytearray(st); rows = []
    for y in range(H):
        ft = raw[y*(st+1)]; l = bytearray(raw[y*(st+1)+1:(y+1)*(st+1)])
        for i_ in range(st):
            A = l[i_-bp] if i_ >= bp else 0; B = prev[i_]; Cc = prev[i_-bp] if i_ >= bp else 0
            if ft == 1: l[i_] = (l[i_]+A) & 255
            elif ft == 2: l[i_] = (l[i_]+B) & 255
            elif ft == 3: l[i_] = (l[i_]+(A+B)//2) & 255
            elif ft == 4:
                pa, pb, pc = abs(B-Cc), abs(A-Cc), abs(A+B-2*Cc); l[i_] = (l[i_]+(A if pa <= pb and pa <= pc else B if pb <= pc else Cc)) & 255
        rows.append(l); prev = l
    return rows, bp
Ti = {}
def elev(lon, lat):
    X = (lon+180)/360*1024; Y = (1-asinh(tan(R(lat)))/pi)/2*1024; tx, ty = int(X), int(Y)
    if (tx, ty) not in Ti:
        fn = f'{DL}/t_{tx}_{ty}.png'; Ti[tx, ty] = png(fn) if os.path.exists(fn) else None
    T = Ti[tx, ty]
    if not T: return 0
    r, bp = T; x, y = int((X-tx)*256), int((Y-ty)*256); v = r[y][x*bp:x*bp+3]
    return (v[0]*256+v[1]+v[2]/256-32768)*3.28084
# invert P by Newton from the tower
def inv(x, y):
    lon, lat = -73.98566+(x*C+y*SN)/276900, 40.74844+(-x*SN+y*C)/364300
    for _ in range(3):
        px, py = P(lon, lat); dx, dy = x-px, y-py; lon += (dx*C+dy*SN)/276900; lat += (-dx*SN+dy*C)/364300
    return lon, lat
N = 161; H = 72000; el = bytearray()
for j in range(N):
    for i_ in range(N):
        h = elev(*inv(-H+2*H*i_/(N-1), -H+2*H*j/(N-1))); el.append(max(0, min(255, round(h/4))))
city['el'] = base64.b64encode(bytes(el)).decode(); print('hills max ft', max(el)*4)
json.dump(city, open(CD, 'w'), separators=(',', ':')); print(os.path.getsize(CD))
