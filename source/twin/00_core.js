const D=/*MODEL*/null,$=i=>document.getElementById(i),T=self.THREE,Z=f=>D.levels[f][0];
const V=(x,y,z)=>[x,z,-y],clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),PI=Math.PI;
const hash=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};
const tierOf=f=>D.tiers.find(t=>t.f0<=f&&f<=t.f1);
const inside=(x,y,p)=>{let r=false;p.forEach(([a,b],i)=>{const [c,d]=p[(i+1)%p.length];if((b>y)!=(d>y)&&x<(c-a)*(y-b)/(d-b)+a)r=!r});return r};
const nf=(v,d=0)=>v.toLocaleString('en-US',{maximumFractionDigits:d,minimumFractionDigits:d});
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const S={mode:'stone',metric:'temp',sel:null,open:false,sect:0,expl:0,min:920,date:'',speed:1,follow:true,tab:'weather',marks:{deck:1,out:0,sat:1},wx:'Partly cloudy',q:'auto',keep:1440,lights:'Auto',on:{steel:1,elev:1,core:1,fit:1,city:1,ant:1,photo:1}};
const LAY={steel:'Steel frame',elev:'Elevators',core:'Core walls',fit:'Desks and people',city:'City around it',ant:'Antenna (today)',photo:'Real aerial photo'};
/* tower lights: lower tier, middle tier, mast. Auto picks a usual color for the date; the building's own calendar changes often */
const LIGHTS={'White':['#fff1d8','#fff1d8','#ffffff'],'Holiday red and green':['#ff2418','#12c944','#ff2418'],'Red, white and blue':['#ff2418','#ffffff','#2b52ff'],'Red':['#ff2418','#ff2418','#ff4a3a'],'Green':['#12c944','#12c944','#5be07f'],'Orange':['#ff7a14','#ff7a14','#ffa04a'],'Red, orange and yellow':['#ff2418','#ff7a14','#ffc62e'],'Gold':['#ffb52e','#ffb52e','#ffd27a'],'Blue':['#2b62ff','#2b62ff','#5f8cff'],'Off':['#000','#000','#000']};
/* what each kind of weather looks like: cloud cover, gray, wet streets, rain, snow, lightning, forest-fire smoke; vis is how far the picture reaches in feet,
   mi the visibility in words, ceil the height of the cloud base in feet where it is low enough to reach the tower */
const WX={'Clear':{cov:.16,grey:0,wet:0,rain:0,vis:42000,mi:25},'Partly cloudy':{cov:.46,grey:0,wet:0,rain:0,vis:32000,mi:16},'Overcast':{cov:.9,grey:.85,wet:0,rain:0,vis:15000,mi:9},'Low cloud':{cov:1,grey:1,wet:0,rain:0,vis:11000,mi:4,ceil:820},'Fog':{cov:1,grey:.9,wet:0,rain:0,vis:1800,mi:.3,ceil:240},'Rain':{cov:1,grey:1,wet:1,rain:1,vis:7000,mi:3},'Thunderstorm':{cov:1,grey:1,wet:1,rain:1,vis:6500,mi:2.5,storm:1},'After rain':{cov:.55,grey:.12,wet:1,rain:0,vis:19000,mi:14},'Snow':{cov:1,grey:.95,wet:0,rain:0,snow:1,vis:5000,mi:.9},'Smoke':{cov:.12,grey:0,wet:0,rain:0,vis:6200,mi:1.2,smoke:1}};
const QL={auto:'Auto',2:'High',1:'Medium',0:'Low'};
let walking=false;
/* Satellite is the real look too, in the light of a satellite photo; X-ray and Readings are the drawn ones */
const real=()=>S.mode=='stone'||S.mode=='sat',satOn=()=>S.mode=='sat'&&!walking&&!S.open,toSky=()=>{if(S.mode=='sat')S.mode='stone'},markK=()=>walking?'deck':S.mode=='sat'?'sat':'out';

/* ---------- clock and sun, New York ---------- */
function nyNow(d=new Date()){const p={};new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(d).forEach(q=>p[q.type]=q.value);return{date:`${p.year}-${p.month}-${p.day}`,min:+p.hour*60+ +p.minute}}
Object.assign(S,nyNow());
const day=()=>{const [y,m,d]=S.date.split('-').map(Number);return new Date(Date.UTC(y,m-1,d))};
const weekend=()=>[0,6].includes(day().getUTCDay());
function dst(){const d=day(),y=d.getUTCFullYear(),sun=(m,n)=>{const a=new Date(Date.UTC(y,m,1));return Date.UTC(y,m,1+(7-a.getUTCDay())%7+7*(n-1))};return d>=sun(2,2)&&d<sun(10,1)}
const doy=()=>{const d=day();return(d-Date.UTC(d.getUTCFullYear(),0,1))/864e5+1};
function sunAt(min){
  const g=2*PI/365*(doy()-1+(min/60-12)/24),eq=229.18*(.000075+.001868*Math.cos(g)-.032077*Math.sin(g)-.014615*Math.cos(2*g)-.040849*Math.sin(2*g));
  const dec=.006918-.399912*Math.cos(g)+.070257*Math.sin(g)-.006758*Math.cos(2*g)+.000907*Math.sin(2*g)-.002697*Math.cos(3*g)+.00148*Math.sin(3*g);
  const lat=40.7484*PI/180,ha=((min+eq+4*-73.9857+60*(dst()?4:5))/4-180)*PI/180;
  const el=Math.asin(Math.sin(lat)*Math.sin(dec)+Math.cos(lat)*Math.cos(dec)*Math.cos(ha));
  const az=Math.atan2(-Math.sin(ha),Math.tan(dec)*Math.cos(lat)-Math.sin(lat)*Math.cos(ha));   // clockwise from true north
  return{el,az:(az+2*PI)%(2*PI)}}
const GRID=29*PI/180;                                       // Manhattan's grid is turned about 29 degrees

