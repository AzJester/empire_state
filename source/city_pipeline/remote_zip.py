import urllib.request,io,zipfile,sys
class R(io.RawIOBase):
    def __init__(s,u):
        s.u=u;s.p=0;s.n=int(urllib.request.urlopen(urllib.request.Request(u,method='HEAD')).headers['Content-Length'])
    def seekable(s):return True
    def readable(s):return True
    def tell(s):return s.p
    def seek(s,o,w=0):s.p=o if w==0 else s.p+o if w==1 else s.n+o;return s.p
    def readinto(s,b):
        e=min(s.n,s.p+len(b))-1
        if e<s.p:return 0
        r=urllib.request.urlopen(urllib.request.Request(s.u,headers={'Range':f'bytes={s.p}-{e}'}),timeout=60)
        assert r.status==206
        d=r.read();b[:len(d)]=d;s.p+=len(d);return len(d)
def zf():return zipfile.ZipFile(io.BufferedReader(R('http://maps.nyc.gov/download/3dmodel/DA_WISE_GML.zip'),8<<20))
if __name__=='__main__':
    for i in zf().infolist():print(i.filename,i.compress_size,i.file_size)
