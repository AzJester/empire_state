import re,json,sys,zipfile,os,urllib.request,struct,zlib
import remote_zip as rz
z=rz.zf();i=z.getinfo('DA_WISE_GMLs/DA12_3D_Buildings_Merged.gml')
if not os.path.exists('dl/da12.bin'):
    h=urllib.request.urlopen(urllib.request.Request(rz.zf().fp.raw.u,headers={'Range':f'bytes={i.header_offset}-{i.header_offset+i.compress_size+400}'}),timeout=100).read()
    n,m=struct.unpack('<HH',h[26:30]);open('dl/da12.bin','wb').write(h[30+n+m:30+n+m+i.compress_size])
d=zlib.decompressobj(-15);raw=open('dl/da12.bin','rb').read()
out={};cur=None;kind=None;ring=None;buf=b'';gz=None
def line(l):
    global cur,kind,ring
    if l.startswith(b'<gml:posList'):
        if kind=='W' or ring=='i' or cur is None:return
        v=l[l.index(b'>')+1:l.rindex(b'<')].split();p=[(float(v[k]),float(v[k+1]),float(v[k+2])) for k in range(0,len(v)-3,3)]
        if kind=='G':cur['g'].append(min(q[2] for q in p));cur['gp'].append(p)
        else:cur['r'].append(p)
    elif l.startswith(b'<bldg:Building '):cur=dict(bin=None,g=[],gp=[],r=[])
    elif l.startswith(b'</bldg:Building>'):
        out.setdefault(cur['bin'],[]).append(cur);cur=None
    elif l.startswith(b'<bldg:RoofS'):kind='R'
    elif l.startswith(b'<bldg:GroundS'):kind='G'
    elif l.startswith(b'<bldg:WallS'):kind='W'
    elif l.startswith(b'<gml:exterior'):ring='e'
    elif l.startswith(b'<gml:interior'):ring='i'
    elif cur is not None and cur['bin'] is None and l.startswith(b'<gen:value>'):cur['bin']=l[11:l.index(b'</')].decode()
for a in range(0,len(raw),1<<20):
    buf+=d.decompress(raw[a:a+(1<<20)]);L=buf.split(b'\n');buf=L.pop()
    for l in L:line(l.strip())
json.dump(out,open('dl/da12.json','w'))
print(len(out),'bins',sum(len(c['r']) for v in out.values() for c in v),'roofs')
e=out.get('1015862');print(e and [(len(c['r']),c['g'][:2]) for c in e])
if e:
    for p in sorted(e[0]['r'],key=lambda p:p[0][2])[:60]:
        A=abs(sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(p,p[1:]+p[:1])))/2
        if A>300:print(round(A),len(p),round(p[0][2]))
