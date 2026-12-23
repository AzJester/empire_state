import json,math,base64,array,sys,collections
from math import *
ld=lambda f:json.load(open('dl/'+f,encoding='utf8'))
# lon/lat -> EPSG:2263 feet
a=6378137.0;f=1/298.257222101;e=sqrt(2*f-f*f);R=radians
m=lambda p:cos(p)/sqrt(1-(e*sin(p))**2)
t=lambda p:tan(pi/4-p/2)/((1-e*sin(p))/(1+e*sin(p)))**(e/2)
p1,p2,p0=R(41+2/60),R(40+40/60),R(40+10/60)
n=(log(m(p1))-log(m(p2)))/(log(t(p1))-log(t(p2)));F=m(p1)/(n*t(p1)**n);r0=a*F*t(p0)**n
def sp(lon,lat):
    r=a*F*t(R(lat))**n;th=n*(R(lon)+R(74));k=39.37/12
    return (300000+r*sin(th))*k,(r0-r*cos(th))*k
D=ld('da12.json')
area=lambda p:sum(q[0]*w[1]-w[0]*q[1] for q,w in zip(p,p[1:]+p[:1]))/2
esb=D['1015862'][0];ang=R(29)
best=None
gp=[q for p in esb['r'] for q in p]
for k in range(-200,201):
    b=ang+R(k*.01);u=[q[0]*cos(b)-q[1]*sin(b) for q in gp];v=[q[0]*sin(b)+q[1]*cos(b) for q in gp]
    A=(max(u)-min(u))*(max(v)-min(v))
    if best is None or A<best[0]:best=(A,b,min(u),max(u),min(v),max(v))
A,b,u0,u1,v0,v1=best;print('angle',degrees(b),'size',u1-u0,v1-v0)
# model lot: x -216.5..207.5, y +-98.75
# tower shaft of the surveyed building, +-92.5 by +-67.5 in the measured model
cx,cy=762375.5,663547.0
SH=(-.34,-6.23)   # planimetric layers sit this far from the 3D model layer
G=lambda q:(q[0]*cos(b)-q[1]*sin(b)-cx,q[0]*sin(b)+q[1]*cos(b)-cy)
def dp(p,eps):
    if len(p)<3:return p
    (x0,y0),(x1,y1)=p[0],p[-1];L=hypot(x1-x0,y1-y0);bi,bd=0,-1
    for i in range(1,len(p)-1):
        d=abs((p[i][0]-x0)*(y1-y0)-(p[i][1]-y0)*(x1-x0))/L if L>1e-6 else hypot(p[i][0]-x0,p[i][1]-y0)
        if d>bd:bi,bd=i,d
    return dp(p[:bi+1],eps)[:-1]+dp(p[bi:],eps) if bd>eps else [p[0],p[-1]]
def simp(p,eps):
    if len(p)>1 and hypot(p[0][0]-p[-1][0],p[0][1]-p[-1][1])<.1:p=p[:-1]
    if len(p)<3:return []
    j=max(range(len(p)),key=lambda i:hypot(p[i][0]-p[0][0],p[i][1]-p[0][1]))
    q=dp(p[:j+1],eps)[:-1]+dp(p[j:]+[p[0]],eps)[:-1]
    if len(q)<3:return []
    return q if area(q)>0 else q[::-1]
yr={}
for x in ld('b0.json')+ld('b5000.json')+ld('tall.json'):
    try:yr[x['bin']]=int(x['construction_year'])
    except Exception:pass
# record: seed-ish group id is implied by order. [npoly,year-1800] then per poly [npts,z,pts...]
out=array.array('h');nb=npoly=npt=0;far=0
def emit(polys,year):
    global nb,npoly,npt
    out.extend([len(polys),year-1800 if year else 0]);nb+=1
    for z,p in polys:
        out.extend([len(p),round(z*2)]);npoly+=1;npt+=len(p)
        for x,y in p:out.extend([round(x*2),round(y*2)])
seen={'1015862'}
B=[]
for bin_,cs in D.items():
    if bin_=='1015862':continue
    seen.add(bin_)
    for c in cs:
        if not c['g'] or not c['r']:continue
        g=min(c['g']);q=G(c['r'][0][0]);B.append((hypot(*q),bin_,g,c))
B.sort(key=lambda b:b[0])
emit([(53,[(-277,-85),(-216.6,-85),(-216.6,-5),(-277,-5)])],1930)
for d,bin_,g,c in B:
    if d>15500:continue
    P=[]
    for p in c['r']:
        z=sum(q[2] for q in p)/len(p)-g;A=abs(area(p))
        lim=25 if d<1500 else 70 if d<3500 else 260 if d<7000 else 900
        if A<lim or z<6 or d>7000 and z<60 or d>10000 and z<110:continue
        s=simp([G(q) for q in p],.6 if d<2000 else 1.5 if d<4500 else 4)
        if s and max(abs(v) for q in s for v in q)<16000:P.append((z,s))
    if P:emit(P,yr.get(bin_,0))
nd=nb
for x in ld('tall.json'):
    if x.get('bin') in seen:continue
    for poly in x['the_geom']['coordinates']:
        s=simp([G(sp(*q)) for q in poly[0]],3)
        if s and min(hypot(*q) for q in s)>120 and not(-230<sum(q[0] for q in s)/len(s)<215 and abs(sum(q[1] for q in s)/len(s))<100) and max(abs(v) for q in s for v in q)<16000:emit([(float(x['height_roof']),s)],yr.get(x['bin'],0))
print('detailed',nd,'buildings',nb,'polys',npoly,'pts',npt,'bytes',len(out)*2)
# check alignment of lon/lat layer with the state plane layer
b0={x['bin']:x for x in ld('b0.json')};er=[]
for k in list(b0)[:400]:
    if k in D and D[k][0]['gp']:
        g=[G(q) for q in D[k][0]['gp'][0]];h=[G(sp(*q)) for q in b0[k]['the_geom']['coordinates'][0][0]]
        er.append((sum(q[0] for q in g)/len(g)-sum(q[0] for q in h)/len(h),sum(q[1] for q in g)/len(g)-sum(q[1] for q in h)/len(h)))
er.sort(key=lambda e:hypot(*e));print('offset median',er[len(er)//2],len(er))
GP=lambda lon,lat:(lambda q:(q[0]+SH[0],q[1]+SH[1]))(G(sp(lon,lat)))
def planar(fn,rad,eps,mina=60):
    o=array.array('h');c=0;holes=0
    for x in ld(fn):
        g=x.get('the_geom')
        if not g:continue
        for poly in g['coordinates']:
            rs=[simp([GP(*q) for q in r],eps) for r in poly[:1]];rs=[r for r in rs if r]
            if not rs or abs(area(rs[0]))<mina or min(hypot(*q) for q in rs[0])>rad:continue
            hs=[r for r in rs[1:] if abs(area(r))>mina];holes+=len(hs)
            if max(abs(v) for q in rs[0] for v in q)>16000:continue
            o.append(1+len(hs));c+=1
            for r in[rs[0]]+hs:
                o.append(len(r))
                for q in r:o.extend([round(q[0]*2),round(q[1]*2)])
    print(fn,c,'holes',holes,'bytes',len(o)*2);return o
walk=planar('walk.json',4900,.7);
cl=[]
for x in ld('cl_inkn-q76z.json'):
    if x.get('rw_type')!='1' or 'the_geom' not in x:continue
    for l in x['the_geom']['coordinates']:
        p=[GP(*q) for q in l];p=dp(p,1.5)
        if x.get('trafdir')=='TF':p=p[::-1]
        cl.append([x.get('stname_label') or x.get('street_name'),2 if x.get('trafdir')=='TW' else 0 if x.get('trafdir')=='NV' else 1,int(float(x.get('streetwidth') or 30)),int(x.get('number_travel_lanes') or 1),[round(v,1) for q in p for v in q]])
print('streets',len(cl))
for c in cl:
    if min(hypot(c[4][i]-0,c[4][i+1]) for i in range(0,len(c[4]),2))<330:print(c)
land=[]
for x in ld('boro.json'):
    for poly in x['the_geom']['coordinates']:
        r=simp([G(sp(*q)) for q in poly[0]],60)
        if r and abs(area(r))>2e6 and min(hypot(*q) for q in r)<45000:land.append([[round(v) for v in q] for q in r])
print('land',len(land),sum(map(len,land)))
tr=[[round(v) for v in GP(float(x['longitude']),float(x['latitude']))]+[int(x['tree_dbh'])] for x in ld('trees.json')]
b64=lambda o:base64.b64encode(o.tobytes()).decode()
json.dump(dict(b=b64(out),walk=b64(walk),streets=cl,land=land,trees=tr),open('dl/city.json','w'),separators=(',',':'))
import os;print('city.json',os.path.getsize('dl/city.json'))

near=[p for p in B[:60]]
for d,bn,g,c in B[:14]:
    q=[G(v) for p in c['r'] for v in p];print(bn,[round(v) for v in(min(a[0] for a in q),max(a[0] for a in q),min(a[1] for a in q),max(a[1] for a in q))],yr.get(bn),round(max(v[2] for p in c['r'] for v in p)-g))
