/* ---------- elevators ----------
   66 cars from the 1930 plans, run the way the building runs them now: riders give their floor first and are grouped by
   destination (Otis CompassPlus on the 58 passenger cars). Trips follow a jerk-limited S-curve.
   Speeds by bank follow the 800, 1,000 and 1,200 ft/min groups reported in 1931; present speeds are not published. */
const VM={A:13.3,B:13.3,C:16.7,D:16.7,E:20,F:20,G:20,FR:11.7,SF:4,T:8.3},BC={A:'#d8b15a',B:'#4f9ed0',C:'#d9694f',D:'#6cb28e',E:'#a884cf',F:'#e08fb0',G:'#e9e4da',FR:'#8d8a86',SF:'#8d8a86',T:'#ffd98a'};
const CAP=13,ACC=4,JRK=6,DOOR=1.8,SHUT=2.6,XFER=.8;              // riders at 80% of a 3,500 lb car, ft/s2, ft/s3, seconds
const cnt={},CARS=D.cars.map(([b,x0,y0,x1,y1,a,z],i)=>{cnt[b]=(cnt[b]||0)+1;const h=b=='T'?80:1;return{i,b,id:b+cnt[b],x:(x0+x1)/2,y:(y0+y1)/2,x0,y0,x1,y1,a,top:z,home:h,z:Z(h),at:h,v:0,dir:0,dwell:hash(i)*6,riders:[],tgt:null,seg:null,held:0,trips:0,out:false,ft:0}});
CARS.find(c=>c.id=='C3').out=true;
const BK={};CARS.forEach(c=>{(BK[c.b]=BK[c.b]||{id:c.b,cars:[],wait:[],waits:[],rides:[],leave:[]}).cars.push(c)});
const serves=b=>b=='FR'?[-2,80]:b=='SF'?[-2,1]:b=='T'?[80,86]:D.served[b];
const LIFT={t:0,in:0,done:0,drop:0,kwh:0};                         // clock, riders called, delivered, cleared by a jump
const pick=(b,home)=>{const [a,z]=serves(b.id);if(b.id=='T')return 86;for(;;){const f=a+Math.floor(Math.random()*(z-a+1));if(f&&f!=home&&(f<2||f>85||Math.random()<FL[f].cap/220+.05))return f}};

/* S-curve: distance s after t seconds of a trip of length L at top speed v */
function curve(L,v){let ta=v>=ACC*ACC/JRK?v/ACC+ACC/JRK:2*Math.sqrt(v/JRK);if(L<v*ta){v=ACC/2*(-ACC/JRK+Math.sqrt((ACC/JRK)**2+4*L/ACC));if(v<ACC*ACC/JRK)v=Math.pow(L*Math.sqrt(JRK)/2,2/3);ta=v>=ACC*ACC/JRK?v/ACC+ACC/JRK:2*Math.sqrt(v/JRK)}return{L,v,ta,tj:Math.min(ACC/JRK,Math.sqrt(v/JRK)),T:2*ta+Math.max(0,L-v*ta)/v}}
const ramp=(c,t)=>{const a=JRK*c.tj;if(t<=c.tj)return[JRK*t**3/6,JRK*t*t/2];if(t<=c.ta-c.tj){const u=t-c.tj;return[JRK*c.tj**3/6+a*c.tj/2*u+a*u*u/2,a*c.tj/2+a*u]}const r=c.ta-t;return[c.v*c.ta/2-(c.v*r-JRK*r**3/6),c.v-JRK*r*r/2]};
const along=(c,t)=>{if(t>=c.T)return[c.L,0];if(t<c.ta)return ramp(c,t);if(t>c.T-c.ta){const [s,v]=ramp(c,c.T-t);return[c.L-s,v]}return[c.v*c.ta/2+c.v*(t-c.ta),c.v]};

/* destination dispatch: give the caller to the car that costs everyone the least time */
function assign(b,w){let best=null,bc=1e9;const zf=Z(w.from),dw=Math.sign(w.to-w.from);
  for(const c of b.cars){if(c.out)continue;const here=!c.seg&&Math.abs(Z(c.at)-zf)<.1,busy=c.riders.length+c.q.length,V=VM[c.b];let t,same=c.riders.filter(r=>r.from==w.from).length+c.q.filter(r=>r.from==w.from).length,rd=0;
    if(same>=CAP)t=70+same*3;else if(here&&(!busy||c.dir==dw))t=0;
    else{const dir=c.dir||Math.sign(zf-c.z),ah=(zf-c.z)*dir>0&&(dw==dir||!busy);const st=new Set([...c.riders.map(r=>r.to),...c.q.map(r=>r.from)]);let far=c.z;if(!ah)for(const f of st)if((Z(f)-far)*dir>0)far=Z(f);
      let n=0;for(const f of st)if(!ah||(Z(f)-c.z)*(zf-Z(f))>0)n++;t=(ah?Math.abs(zf-c.z):Math.abs(far-c.z)+Math.abs(zf-far))/V+n*10+5}
    const shares=c.riders.some(r=>r.to==w.to)||c.q.some(r=>r.to==w.to);rd=shares?0:4+1.6*busy;const k=t+rd+same*.3+(busy?0:14);if(k<bc){bc=k;best=c}}
  w.c=best?best.i:-1;if(best)best.q.push(w)}
CARS.forEach(c=>c.q=[]);
const call=(b,from,to)=>{if(b.wait.length>600)return;const w={from,to,t0:LIFT.t,c:-1};b.wait.push(w);LIFT.in++;assign(b,w)};
function spawn(b,dt,h){
  const home=b.id=='T'?80:1,dn=dayNum(),at=attend(dn);let up,out,mid=0;
  if(b.id=='T')up=out=visRate(Math.min(h,23.9),dn)/3600*.75;else if(b.id=='FR'||b.id=='SF')up=out=(h>7&&h<18&&!offDay(dn)?1/130:1/1500);
  else{if(b.pop==null){const [a,z]=serves(b.id);b.pop=0;for(let f=Math.max(a,2);f<=z;f++)b.pop+=FL[f].cap*(Object.values(D.served).filter(([p,q])=>p<=f&&f<=q).length>1?.5:1)}
    const n=b.pop*at*CROWD;up=n*inRate(h)/3600;out=n*outRate(h)/3600;mid=n*present(h)*.12/3600+.0004}
  const n=r=>{let k=Math.floor(r*dt);if(Math.random()<r*dt-k)k++;return k};
  for(let i=n(up);i--;)call(b,home,pick(b,home));for(let i=n(out);i--;)call(b,pick(b,home),home);
  for(let i=n(mid);i--;){const p=pick(b,home),q=pick(b,home);p!=q&&call(b,p,q)}
  if(b.id=='G'){const v=visRate(Math.min(h,23.9),dn)/3600;for(let i=n(v);i--;)call(b,1,80);for(let i=n(v*.98);i--;)call(b,80,1)}}
/* about a quarter of visitors take the stairs between 80 and 86 (assumed) */
/* where the car goes next: nearest stop ahead, then turn at the farthest call, then reverse */
function next(c){for(let k=0;k<2;k++){const d=c.dir||1,ah=f=>(Z(f)-c.z)*d>.05;let n=null;const near=f=>{if(ah(f)&&(n==null||(Z(f)-Z(n))*d<0))n=f};for(const r of c.riders)near(r.to);const full=c.riders.length>=CAP;if(!full)for(const w of c.q)if(Math.sign(w.to-w.from)==d)near(w.from);if(n!=null)return n;
    if(!c.riders.length){for(const w of c.q)if(ah(w.from)&&(n==null||(Z(w.from)-Z(n))*d>0))n=w.from;if(n!=null)return n}c.dir=-d}return null}
function depart(c,f){const D_=Z(f)-c.z;c.dir=Math.sign(D_);c.tgt=f;c.seg=Object.assign(curve(Math.abs(D_),VM[c.b]),{z0:c.z,d:c.dir,t:0});c.at=null;return c.seg}
/* shaft work: out-of-balance load, friction and acceleration losses, with regenerative drives */
function energy(c,s){const im=(c.riders.length*165-.45*3500)*s.d*s.L,m=14000+c.riders.length*165,ke=m*c.seg.v**2/64.4;LIFT.kwh+=((im>0?im/.78:im*.6)+m*.018*s.L/.78+ke*(1/.82-.7))/2.655e6;c.ft+=s.L}
function open(c,b){const f=c.at;let n=c.riders.length;c.riders=c.riders.filter(r=>r.to!=f||(b.rides.push(LIFT.t-r.t0),LIFT.done++,false));n-=c.riders.length;if(b.rides.length>200)b.rides.splice(0,50);
  n+=board(c,b);c.dwell=n?DOOR+SHUT+Math.max(1.6,n*XFER)+hold(c):0}
/* a part-full car waits a little at its lobby for more riders */
const hold=c=>c.at==c.home&&c.riders.length&&c.riders.length<8?6:0;
function board(c,b){if(c.out)return 0;const f=c.at;let n=0;const mine=c.q.filter(w=>w.from==f);if(!mine.length)return 0;
  const more=d=>c.riders.some(r=>(Z(r.to)-c.z)*d>0)||c.q.some(w=>w.from!=f&&(Z(w.from)-c.z)*d>0);
  if(!c.riders.length&&!mine.some(w=>Math.sign(w.to-w.from)==c.dir)&&!more(c.dir||1))c.dir=Math.sign(mine[0].to-f);if(!c.dir)c.dir=Math.sign(mine[0].to-f);
  for(const w of mine){if(Math.sign(w.to-f)!=c.dir)continue;c.q.splice(c.q.indexOf(w),1);if(c.riders.length>=CAP){assign(b,w);continue}
    c.riders.push(w);b.wait.splice(b.wait.indexOf(w),1);b.waits.push(LIFT.t-w.t0);if(b.waits.length>80)b.waits.shift();n++}return n}
function stepCar(c,b,dt){
  if(c.out&&c.q.length){const q=c.q;c.q=[];q.forEach(w=>assign(b,w))}
  if(c.seg){const s=c.seg;s.t+=dt;
    /* a new call on the way: stop there if the S-curve still allows it */
    if(c.q.length&&s.t<s.T-s.ta){const f=next(c);if(f!=null&&f!=c.tgt&&(Z(f)-c.z)*s.d>0&&(Z(c.tgt)-Z(f))*s.d>0){const k=curve(Math.abs(Z(f)-s.z0),VM[c.b]);if(Math.abs(k.v-s.v)<1e-6&&s.t<=k.T-k.ta){Object.assign(s,k);c.tgt=f}}c.dir=s.d}
    if(s.t<s.T){const [x,v]=along(s,s.t);c.z=s.z0+s.d*x;c.v=v;return}
    c.z=Z(c.tgt);c.at=c.tgt;c.v=0;energy(c,s);c.seg=null;c.tgt=null;c.trips++;if(c.at==c.home&&b.id!='FR')b.leave.push(LIFT.t);open(c,b);return}
  if(c.dwell>0){c.dwell-=dt;c.held+=dt;if(c.dwell>SHUT&&c.held<18&&c.q.length){const n=board(c,b);if(n)c.dwell=Math.max(c.dwell,n*XFER+SHUT)}return}   // doors close after 18 s even if more people come
  if(c.q.some(w=>w.from==c.at&&(!c.riders.length||Math.sign(w.to-w.from)==c.dir))&&c.riders.length<CAP&&!c.out){if(!c.riders.length)c.dir=0;const n=board(c,b);if(n){c.dwell=DOOR+SHUT+Math.max(1.6,n*XFER)+hold(c);c.held=0;return}}
  const f=next(c);if(f!=null){depart(c,f);return}
  c.dir=0;
  /* park: most idle cars wait in the lobby in the morning, about half otherwise */
  if(!c.out&&b.id!='FR'&&b.id!='SF'&&c.at!=c.home){const h=S.min/60,k=b.cars.filter(o=>o!=c&&!o.out&&(o.at==c.home||o.tgt==c.home)).length;if(k<b.cars.length*(h>6.5&&h<10.5?.9:.5))depart(c,c.home)}}
function liftSteps(left,step){const h=S.min/60;while(left>1e-9){const dt=Math.min(step,left);left-=dt;LIFT.t+=dt;for(const k in BK){const b=BK[k];spawn(b,dt,h);for(const c of b.cars)stepCar(c,b,dt)}}for(const k in BK){const l=BK[k].leave;if(l.length>400)l.splice(0,200)}}
const stepLifts=sec=>liftSteps(Math.min(sec,3),.1);
/* after a jump in time: clear old calls, then run five minutes so queues and cars match the hour */
function warmLifts(){for(const k in BK){const b=BK[k];LIFT.drop+=b.wait.length;b.wait=[];b.waits=[];b.rides=[];b.leave=[];b.pop=null;b.cars.forEach(c=>c.q=[])}liftSteps(300,.25)}
const avgWait=()=>{let s=0,n=0;for(const k of 'ABCDEFG')BK[k].waits.forEach(w=>{s+=w;n++});return n?s/n:null};
const floorAt=z=>{let r=-2;for(const f of Object.keys(D.levels).map(Number).sort((a,b)=>a-b))if(Z(f)<=z+3)r=f;return r};

