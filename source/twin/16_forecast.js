/* ---------- weather from the web, and what it means at the top ----------
   Open-Meteo gives hour-by-hour weather for the last 7 days and the next 8, and recorded weather (ERA5) for any date since 1940.
   The National Weather Service gives the latest station report (12_weather.js) and active alerts. All are free, need no key, and
   get nothing but the building's own position. Without them the twin falls back on its built-in weather. */
const NET=/*NET*/true;                                           // false in the claude.ai copy, where pages cannot reach other sites
const SPOT='latitude=40.7484&longitude=-73.9857&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=America%2FNew_York',
  BASIC='temperature_2m,dew_point_2m,cloud_cover,cloud_cover_low,wind_speed_10m,wind_direction_10m,wind_gusts_10m,precipitation,snow_depth,weather_code';
const FC_URL=`https://api.open-meteo.com/v1/forecast?${SPOT}&hourly=${BASIC},wind_speed_180m,precipitation_probability,visibility&past_days=7&forecast_days=8`;
const dayStr=dn=>dateOf(dn).toISOString().slice(0,10),strDay=s=>Date.UTC(+s.slice(0,4),+s.slice(5,7)-1,+s.slice(8,10))/864e5;
const PAST_URL=(a,b)=>`https://archive-api.open-meteo.com/v1/archive?${SPOT}&hourly=${BASIC},wind_speed_100m&start_date=${dayStr(a)}&end_date=${dayStr(b)}`;
const FC={at:0,from:0,to:0,fail:'',alerts:null,alertsAt:0};      // forecast on hand: when it was fetched, first and last hour, and why it is missing
/* one response into WEB. Hours with no temperature are left out. Returns [first, last] hour, or null */
function readHours(j,src){const h=j&&j.hourly,u=j&&j.hourly_units||{};if(!h||!h.time||!h.temperature_2m)throw Error('the weather service sent something unexpected');
  const ft=k=>u[k]=='ft'?1:3.2808,inch=k=>u[k]=='inch'?1:1/25.4,g=(k,i)=>h[k]&&typeof h[k][i]=='number'?h[k][i]:null,x=(v,k)=>v==null?null:v*k,hi=h.wind_speed_180m?'wind_speed_180m':h.wind_speed_100m?'wind_speed_100m':null,hiFt=hi=='wind_speed_180m'?591:328;let a=null,b=null,last=null;
  h.time.forEach((t,i)=>{const To=g('temperature_2m',i),k=strDay(t)*24+ +t.slice(11,13);if(To==null)return;const dew=g('dew_point_2m',i)??To-14,
    r={To,dew:Math.min(dew,To),cloud:(g('cloud_cover',i)??50)/100,wind:g('wind_speed_10m',i)??8,windDir:g('wind_direction_10m',i)??270,precip:x(g('precipitation',i),inch('precipitation'))||0,src,
      low:x(g('cloud_cover_low',i),.01),gust:g('wind_gusts_10m',i),hi:hi&&g(hi,i),hiFt,pop:x(g('precipitation_probability',i),.01),vis:x(g('visibility',i),ft('visibility')),depth:x(g('snow_depth',i),ft('snow_depth')*12),code:g('weather_code',i)};
    WEB.set(k,r);if(last!=null&&k-last==2)WEB.set(k-1,r);last=k;a=a==null?k:Math.min(a,k);b=b==null?k:Math.max(b,k)});    // the hour skipped in spring copies its neighbor
  return a==null?null:[a,b]}
async function getJSON(u,ms=12000){const ct=new AbortController(),to=setTimeout(()=>ct.abort(),ms);try{const r=await fetch(u,{signal:ct.signal,credentials:'omit',referrerPolicy:'no-referrer'});if(!r.ok)throw Error('the weather service answered '+r.status);return await r.json()}finally{clearTimeout(to)}}
async function loadForecast(){try{const r=readHours(await getJSON(FC_URL),3);if(!r)throw Error('the forecast was empty');Object.assign(FC,{at:Date.now(),from:r[0],to:r[1],fail:''});return true}catch(e){FC.fail=e.name=='AbortError'?'no answer in 12 seconds':e.message;return false}}
async function loadAlerts(){try{const j=await getJSON('https://api.weather.gov/alerts/active?point=40.7484,-73.9857');FC.alerts=readAlerts(j);FC.alertsAt=Date.now();return true}catch(e){return false}}
const readAlerts=j=>(j.features||[]).map(f=>f.properties||{}).filter(p=>p.event&&p.status!='Test').map(p=>({event:String(p.event),until:p.ends||p.expires||null,head:String(p.headline||p.event),text:String(p.description||'').trim(),todo:String(p.instruction||'').trim(),sev:String(p.severity||'')}));
const liveAlerts=()=>(FC.alerts||[]).filter(a=>!a.until||Date.parse(a.until)>Date.now());
/* recorded weather for the days around one date, fetched the first time the clock goes there. Resolves true when something new arrived */
const ASKED=new Map(),FIRST_DAY=strDay('1940-01-01'),today=()=>strDay(nyNow().date);
const known=dn=>{const [y,n]=yearDay(dn),r=WX_Y[y];return !!r&&n*24+23<r.n||WEB.has(dn*24+12)};
const canLoad=dn=>NET&&dn>=FIRST_DAY&&dn<=today()-6&&!known(dn);
async function loadPast(dn){if(!canLoad(dn))return false;const k=Math.floor(dn/8),old=ASKED.get(k);if(old&&(old.busy||Date.now()-old.t<6e4))return old.busy?old.p:false;const e={busy:true,t:Date.now(),fail:''};ASKED.set(k,e);
  return e.p=(async()=>{try{const a=Math.max(FIRST_DAY,k*8-2),b=Math.min(today()-3,k*8+9);return !!readHours(await getJSON(PAST_URL(a,b),20000),1)}catch(x){e.fail=x.name=='AbortError'?'no answer in 20 seconds':x.message;return false}finally{e.busy=false;e.t=Date.now()}})()}
const pastState=dn=>ASKED.get(Math.floor(dn/8))||null;

/* ----- what the numbers mean ----- */
/* wind chill and heat index, National Weather Service formulas, deg F and mph */
function feels(T,v,rh){if(T<=50&&v>3){const p=Math.pow(v,.16);return Math.min(T,35.74+.6215*T-35.75*p+.4275*T*p)}if(T>=80){const h=-42.379+2.04901523*T+10.14333127*rh-.22475541*T*rh-.00683783*T*T-.05481717*rh*rh+.00122874*T*T*rh+.00085282*T*rh*rh-.00000199*T*T*rh*rh;return Math.max(T,h)}return T}
/* cloud base in feet: measured by the station if there is one, else from the gap between temperature and dew point (227 ft a degree) when low cloud covers the sky. 90,000 means none that matters */
function ceilOf(e){if(e.base!=null)return e.base;const lcl=Math.max(120,227*(e.To-e.dew));if(e.low!=null)return e.low>=.6&&e.cloud>=.6?lcl:9e4;return e.cloud>.85&&(e.precip>0||relH(e.To,e.dew)>90)?lcl:9e4}
/* how far you can see, in miles. Where no service says, a rule of thumb from rain, snow and humidity */
function milesOf(e){if(e.vis!=null)return Math.max(.05,e.vis/5280);const rh=relH(e.To,e.dew),dry=rh<60?20:rh<80?20-(rh-60)*.5:rh<95?10-(rh-80)*.45:3;return e.precip>.002?Math.min(dry,e.To<33?2/(1+e.precip*45):8/(1+e.precip*25)):e.fog?.4:dry}
/* the picture's haze reaches about this far, in feet. Eased above a mile and a half, because real air at 20 miles would show no depth on a screen */
const reach=mi=>{const f=mi*5280;return clamp(f<8000?f:8000*Math.pow(f/8000,.72),500,56000)};
const DECK=1050;
/* open air at the 86th floor: wind grows with height as the .2 power from a level aloft, or the .25 power from the street; air cools 3.6 F per 1,000 ft */
const deckWind=e=>e.hi!=null?e.hi*Math.pow(DECK/(e.hiFt||591),.2):e.wind*Math.pow(DECK/33,.25),deckTemp=e=>e.To-3.6*DECK/1000;
/* rating of the view from the 86th floor */
function viewOf(e){const c=ceilOf(e),mi=milesOf(e);if(c<DECK+60)return{k:0,name:'No view',why:'The deck is inside the cloud',mi:Math.min(mi,.1),c};const i=mi<1?1:mi<4?2:mi<9?3:mi<15?4:5;return{k:i,name:['','Poor','Limited','Fair','Good','Excellent'][i],why:'',mi,c}}
const sayMi=m=>m<.2?'under a quarter mile':m<.75?'half a mile':m<1.5?'1 mile':nf(Math.round(m))+' miles';
/* words and a picture for any hour. up: is the sun up */
const WMO={0:'Clear',1:'Mostly clear',2:'Partly cloudy',3:'Cloudy',45:'Fog',48:'Freezing fog',51:'Light drizzle',53:'Drizzle',55:'Heavy drizzle',56:'Freezing drizzle',57:'Freezing drizzle',61:'Light rain',63:'Rain',65:'Heavy rain',66:'Freezing rain',67:'Freezing rain',71:'Light snow',73:'Snow',75:'Heavy snow',77:'Snow grains',80:'Light showers',81:'Showers',82:'Heavy showers',85:'Snow showers',86:'Heavy snow showers',95:'Thunderstorm',96:'Thunderstorm, hail',99:'Thunderstorm, hail'};
function skyOf(e,up=true){let t=e.text||e.code!=null&&WMO[e.code]||'';if(!t)t=e.fog?'Fog':e.precip>.002?(e.To<33?(e.precip>.05?'Heavy snow':'Snow'):e.precip>.15?'Heavy rain':e.precip>.03?'Rain':'Light rain'):e.cloud>.82?'Cloudy':e.cloud>.55?'Mostly cloudy':e.cloud>.25?'Partly cloudy':'Clear';if(up&&t=='Clear')t='Sunny';if(up&&t=='Mostly clear')t='Mostly sunny';
  const i=/thunder/i.test(t)?'storm':/snow|sleet|flurr|ice/i.test(t)?'snow':/rain|drizzle|shower/i.test(t)?'rain':/fog|mist|haze|smoke|low cloud/i.test(t)?'fog':/overcast|^cloudy|mostly cloudy/i.test(t)?'cloud':/part|few|scattered|mostly (clear|sunny)|after/i.test(t)?(up?'partday':'partnight'):e.cloud>.82?'cloud':up?'sun':'moon';return{text:t,icon:i}}
const sunUp=(dn,min)=>sunDay(dn,min).el>-.0145;
/* one line for a whole day: temperatures from all 24 hours, the rest from 6 AM on, or from a later hour for a day already under way */
function dayOf(dn,from=6){const H=[];for(let h=0;h<24;h++)H.push(hourWx(dn,h));const T=H.map(q=>q.To),day=H.slice(Math.min(from,23)),pops=day.map(q=>q.pop).filter(v=>v!=null),wet=day.reduce((s,q)=>s+q.precip,0),snow=day.reduce((s,q)=>s+(q.To<33.5||q.code>=71&&q.code<=77||q.code==85||q.code==86?q.precip:0),0),rank=q=>{const c=skyOf(q).icon;return{storm:6,snow:5,rain:4,fog:3}[c]||0},n={};
  day.forEach(q=>{const r=rank(q);if(r)n[r]=(n[r]||0)+1});const worst=[6,5,4,3].find(r=>n[r]>=(r==6?1:Math.min(3,Math.ceil(day.length/3)))),cl=day.reduce((s,q)=>s+q.cloud,0)/day.length;
  return{dn,lo:Math.min(...T),hi:Math.max(...T),wet,snowWater:snow,pop:pops.length?Math.max(...pops):null,src:H[12].src,icon:worst?{6:'storm',5:'snow',4:'rain',3:'fog'}[worst]:cl>.75?'cloud':cl>.3?'partday':'sun',depth:H.reduce((m,q)=>q.depth==null?m:Math.max(m,q.depth),0)}}
/* ----- best time to go up: every hour from 9 AM to 10 PM is scored on the view, rain, wind, cold or heat, and light. Opening hours are not known here ----- */
function sunTimes(dn){let r=null,s=null,p=sunUp(dn,0);for(let m=1;m<1440;m++){const u=sunUp(dn,m);if(u&&!p&&r==null)r=m;if(!u&&p)s=m;p=u}return{rise:r??360,set:s??1080}}
function upScore(dn,h,st){const e=hourWx(dn,h),v=viewOf(e),m=h*60,w=deckWind(e),f=feels(deckTemp(e),w,relH(e.To,e.dew));let s=[0,8,18,32,45,55][v.k]+Math.min(10,v.mi/2.5)*(v.k?1:0);const c=e.cloud;s+=12*(1-c)+(c>.2&&c<.7?3:0);s-=(e.pop??clamp(e.precip*12,0,1))*22+(e.precip>.004?8:0);s-=clamp(w-22,0,30)*.7;s-=clamp(25-f,0,40)*.35+clamp(f-90,0,25)*.6;
  const d=m-st.set,light=d>=-75&&d<=15?(d>=-60&&d<=0?14:10):d>15&&d<=60?7:d>60?2:4;return{dn,h,s:s+light*(v.k>2?1:.3),v,e,w,f,sunset:d>=-60&&d<=0,dusk:d>0&&d<=60,night:d>60}}
/* the best hour of each day, from hour index a on, only where there is a forecast */
function bestHours(a,days=5){const o=[],d0=Math.floor(a/24);for(let dn=d0;dn<d0+days+1&&o.length<days;dn++){const st=sunTimes(dn);let b=null;for(let h=9;h<=22;h++){if(dn*24+h<a||!WEB.has(dn*24+h)||WEB.get(dn*24+h).src!=3)continue;const q=upScore(dn,h,st);if(!b||q.s>b.s)b=q}if(b)o.push(b)}return o}
