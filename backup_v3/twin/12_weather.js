/* ---------- weather ----------
   2021, 2024 and 2025: recorded hours (ERA5). Any other date: made up from 1991-2020 Central Park monthly means plus
   seeded day-to-day swings, the same every time for the same date. A live observation can override the current hour. */
const NORM=[33.7,35.9,42.8,53.7,63.2,72,77.5,76.1,69.2,57.9,48,39.1],WSD=[9.5,9,9,8,7.2,6,4.8,4.8,6.2,7.4,8.2,8.8],WX_Y={};
for(const y in WXD){const b=atob(WXD[y]),n=b.length/6,u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);WX_Y[y]={n,u}}
const moMix=(a,dn)=>{const d=dateOf(dn),m=d.getUTCMonth()+(d.getUTCDate()-15)/30,i=Math.floor(m),t=m-i;return a[(i+12)%12]*(1-t)+a[(i+13)%12]*t};
const gN=(i,k)=>(hash(i*1.37+k*17.9)+hash(i*2.11+k*5.3)+hash(i*3.77+k*9.1)-1.5)*2;             // about unit variance
const vN=(x,k)=>{const i=Math.floor(x),t=x-i,s=t*t*(3-2*t);return(gN(i,k)*(1-s)+gN(i+1,k)*s)*1.17};
const satP=T=>{const c=(T-32)/1.8;return .08873*Math.exp(17.62*c/(243.12+c))},relH=(T,d)=>clamp(satP(d)/satP(T)*100,3,100);   // psia
const humR=d=>{const p=satP(d);return .622*p/(14.696-p)};                                          // lb water per lb dry air
function synth(dn,h){const x=(dn%100000)+h/24,fr=.72*vN(x/3.1,1)+.52*vN(x/8.7,2)+.46*vN(x/1.2,3),wet=.75*vN(x/1.5,5)+.5*vN(x/.4,6)+.42*vN(x/5,7);
  const cloud=clamp(.52+.40*wet,0,1),precip=wet>.8?.054*Math.pow(wet-.8,1.6):0,base=moMix(NORM,dn)+moMix(WSD,dn)*fr;
  const To=base-(8.2-4.6*cloud)*Math.cos((h-3.2)/24*2*PI)-1.5*(precip>0),dew=Math.min(To-1,base-15+6*(cloud-.4)+(precip>0?6:0)+3*vN(x/2.3,8));
  return{To,dew,cloud,wind:Math.max(1,8.2+3.6*vN(x/.9,9)+1.6*wet+1.2*Math.sin((h-9)/24*2*PI)),windDir:(255+75*vN(x/2,10)+360)%360,precip,src:0}}
function hourWx(dn,h){const [y,n]=yearDay(dn),r=WX_Y[y],i=n*24+h;if(!r||i>=r.n)return synth(dn,h);const u=r.u,N=r.n;return{To:u[i]-60,dew:u[i+N]-60,cloud:u[i+2*N]/100,wind:u[i+3*N]/3,windDir:u[i+4*N]*2,precip:u[i+5*N]/254,src:1}}
/* weather at any minute, between the hours */
function wxAt(dn,min){let h=Math.floor(min/60);const t=min/60-h,a=hourWx(dn,h),b=h<23?hourWx(dn,h+1):hourWx(dn+1,0),o={src:a.src};for(const k of['To','dew','cloud','wind','precip'])o[k]=a[k]+(b[k]-a[k])*t;
  const da=((b.windDir-a.windDir+540)%360)-180;o.windDir=(a.windDir+da*t+360)%360;o.rh=relH(o.To,o.dew);return o}
/* sun for any day number: altitude, and azimuth from model north (34th Street side) */
const DSTC={};function dstOn(dn){const y=dateOf(dn).getUTCFullYear(),c=DSTC[y]||(DSTC[y]=[[2,2],[10,1]].map(([m,k])=>{const a=Date.UTC(y,m,1)/864e5;return a+(7-dowOf(a))%7+7*(k-1)}));return dn>=c[0]&&dn<c[1]}
function sunDay(dn,min){const [,n]=yearDay(dn),g=2*PI/365*(n+(min/60-12)/24),eq=229.18*(.000075+.001868*Math.cos(g)-.032077*Math.sin(g)-.014615*Math.cos(2*g)-.040849*Math.sin(2*g)),
  dec=.006918-.399912*Math.cos(g)+.070257*Math.sin(g)-.006758*Math.cos(2*g)+.000907*Math.sin(2*g),lat=.711194,ha=((min+eq-295.9428+60*(dstOn(dn)?4:5))/4-180)*PI/180,
  el=Math.asin(Math.sin(lat)*Math.sin(dec)+Math.cos(lat)*Math.cos(dec)*Math.cos(ha));return{el,az:Math.atan2(-Math.sin(ha),Math.tan(dec)*Math.cos(lat)-Math.sin(lat)*Math.cos(ha))-GRID}}
/* sunlight on each face of the tower and on a flat roof, Btu/h per sq ft: N, E, S, W, roof */
function solar(dn,min,cloud){const s=sunDay(dn,min);if(s.el<.01)return{f:[[0,0],[0,0],[0,0],[0,0]],h:0};const m=1/(Math.sin(s.el)+.05*Math.pow(s.el*180/PI+6.08,-1.6)),B=433*Math.pow(.7,Math.pow(m,.678))*(1-.92*Math.pow(cloud,1.6)),
  dh=433*Math.sin(s.el)*(.10+.20*cloud*(1-.45*cloud)),gh=B*Math.sin(s.el)+dh;return{f:[0,PI/2,PI,-PI/2].map(a=>[B*Math.max(0,Math.cos(s.el)*Math.cos(s.az-a)),.5*dh+.1*gh]),h:gh}}

const ENV={To:40,dew:28,rh:60,wind:8,windDir:270,cloud:.4,precip:0,src:0};let LIVE=null;S.wxAuto=true;
const PRE={'Clear':[.05,0],'Partly cloudy':[.45,0],'Overcast':[.95,0],'After rain':[.55,0],'Rain':[1,.08],'Snow':[1,.05],'Fog':[1,0]};
/* the picture follows the weather unless someone picks another one */
let wxLast=null;
function wxName(dn,min){const e=ENV;if(e.precip>.008)return e.To<33&&WX.Snow?'Snow':'Rain';if(e.src==2&&e.fog)return'Fog';if(!LIVE)for(let i=1;i<=3;i++){const m=min-60*i;if(wxAt(m<0?dn-1:dn,(m+1440)%1440).precip>.015&&e.To>33)return'After rain'}return e.cloud>.82?'Overcast':e.cloud>.25?'Partly cloudy':'Clear'}
function weatherNow(redraw=true){const dn=dayNum();if(LIVE&&(S.speed>1||S.date!=LIVE.date||Math.abs(S.min-LIVE.min)>120))LIVE=null;Object.assign(ENV,wxAt(dn,S.min));if(LIVE)Object.assign(ENV,LIVE.o,{src:2});
  if(wxLast!=null&&S.wx!=wxLast)S.wxAuto=false;                            // set from outside
  if(S.wxAuto){const n=wxName(dn,S.min);if(n!=S.wx){S.wx=n;const e=$('wx');if(e)e.title=n;if(redraw&&G)G.light(true)}wxLast=S.wx}
  else{wxLast=null;const p=PRE[S.wx];if(p){ENV.cloud=p[0];ENV.precip=p[1]}}}
/* one public weather station reading, fetched only when asked. Nothing about the viewer is sent beyond a normal web request */
const LIVE_URL='https://api.weather.gov/stations/KNYC/observations/latest';
function readObs(j){const p=j&&j.properties||{},v=k=>p[k]&&typeof p[k].value=='number'?p[k].value:null,F=c=>c*1.8+32,t=v('temperature');if(t==null||!p.timestamp)throw Error('no temperature in the report');
  const age=(Date.now()-Date.parse(p.timestamp))/6e4,C={CLR:0,SKC:0,FEW:.18,SCT:.42,BKN:.75,OVC:1,VV:1},L=(p.cloudLayers||[]).map(l=>C[l.amount]).filter(x=>x!=null),tx=String(p.textDescription||''),To=F(t),dp=v('dewpoint'),
    wetNow=/rain|drizzle|snow|sleet|thunder/i.test(tx),pr=v('precipitationLastHour');const dew=dp==null?To-14:F(dp);
  return{o:{To,dew,fog:!wetNow&&/fog/i.test(tx),rh:v('relativeHumidity')??relH(To,dew),wind:(v('windSpeed')??0)*.6214,windDir:v('windDirection')??ENV.windDir,cloud:L.length?Math.max(...L):wetNow||/overcast/i.test(tx)?1:/partly/i.test(tx)?.45:/cloud/i.test(tx)?.8:.1,precip:wetNow?Math.max(.02,(pr||0)/25.4):0},text:tx,age,at:new Date(p.timestamp),name:p.stationName||'KNYC'}}
async function goLive(url=LIVE_URL){const ct=new AbortController(),to=setTimeout(()=>ct.abort(),9000);try{const r=await fetch(url,{signal:ct.signal,credentials:'omit',referrerPolicy:'no-referrer'});if(!r.ok)throw Error('the weather service answered '+r.status);const q=readObs(await r.json());if(q.age>240)throw Error('the latest report is more than 4 hours old');
    Object.assign(S,nyNow(),{speed:1,wxAuto:true});LIVE=Object.assign(q,{date:S.date,min:S.min});wxLast=null;return q}finally{clearTimeout(to)}}

