/* ---------- measured readings ----------
   Every reading has a time (New York, in minutes since 1970) and counts from then until a newer one arrives or S.keep minutes
   pass, whichever is first. S.keep 0 means until replaced. Outside that span the floor is simulated again. */
const RNG={temp:[-40,150],co2:[0,20000],kw:[0,20000],ppl:[0,5000]},RKEY=Object.keys(RNG),RNAME={temp:'temperature',co2:'CO₂',kw:'power',ppl:'people'};
const nowT=()=>dayNum()*1440+S.min;
const stampT=n=>{const [y,m,d]=n.date.split('-').map(Number);return Date.UTC(y,m-1,d)/6e4+n.min};
/* 2026-12-23 14:15, 2026-12-23T19:15:00Z, 12/23/2026 2:15 PM, or 14:15 for the clock's date. No zone means New York time */
function readTime(s){s=String(s??'').trim();let y,mo,d,m=/^(\d{4})-(\d\d?)-(\d\d?)(?:[T ]+|$)(.*)$/i.exec(s),rest;
  if(m)[,y,mo,d,rest]=m;else if(m=/^(\d\d?)\/(\d\d?)\/(\d{4})(?:[ ,]+|$)(.*)$/.exec(s))[,mo,d,y,rest]=m;else{[y,mo,d]=S.date.split('-');rest=s;if(!rest)return null}
  const c=/^(\d\d?):(\d\d)(?::(\d\d)(?:\.\d+)?)?\s*([AP]M)?\s*(Z|[+-]\d\d:?\d\d)?$/i.exec(rest);if(!c&&rest)return null;let h=c?+c[1]:0;const mi=c?+c[2]:0,ap=c&&c[4]&&c[4].toUpperCase();
  if(ap){if(h<1||h>12)return null;h=h%12+(ap=='PM'?12:0)}if(h>23||mi>59||mo<1||mo>12||d<1||new Date(Date.UTC(y,mo-1,d)).getUTCDate()!=d)return null;
  let t=Date.UTC(y,mo-1,d,h,mi)/6e4;const z=c&&c[5];if(z){const o=/z/i.test(z)?0:(z[0]=='-'?-1:1)*(+z.slice(1,3)*60+ +z.slice(-2));t=stampT(nyNow(new Date((t-o)*6e4)))}return t}
const sayT=t=>{const d=new Date(t*6e4),m=((Math.floor(t)%1440)+1440)%1440,h=Math.floor(m/60);return`${h%12||12}:${String(m%60).padStart(2,'0')} ${h<12?'AM':'PM'}, ${d.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'})}`};
const saySpan=m=>m==0?'until replaced':m<60?m+' minutes':m<1440?(m==60?'1 hour':m/60+' hours'):m==1440?'1 day':m/1440+' days';
/* store one floor's readings at time t. Returns false when nothing in o is usable */
function addReading(f,o,t){const q=FL[f];if(!q)return false;const e={t};let ok=false;for(const k of RKEY){const v=o[k];if(v==null||v===''||!isFinite(v)||+v<RNG[k][0]||+v>RNG[k][1])continue;e[k]=+v;ok=true}if(!ok)return false;
  const l=q.log=q.log||[];let i=l.length;while(i&&l[i-1].t>t)i--;if(i&&l[i-1].t==t)Object.assign(l[i-1],e);else l.splice(i,0,e);if(l.length>5000)l.shift();return true}
/* what is measured on each floor at time t */
function useReadings(t){for(const q of FL){if(!q)continue;const r={},at={},l=q.log;if(l){let a=0,b=l.length;while(a<b){const m=(a+b)>>1;l[m].t<=t+1e-6?a=m+1:b=m}for(let i=a-1,n=0;i>=0&&n<4;i--){const e=l[i];if(S.keep&&t-e.t>=S.keep)break;for(const k of RKEY)if(e[k]!=null&&r[k]==null){r[k]=e[k];at[k]=e.t;n++}}}q.real=r;q.asof=at}}
const measured=()=>FL.filter(q=>q&&RKEY.some(k=>q.real[k]!=null)).length;
const clearReadings=()=>FL.forEach(q=>{if(q){q.log=null;q.real={};q.asof={}}});
/* first and last time on file, or null */
function readingSpan(){let a=1e15,b=-1e15;for(const q of FL)if(q&&q.log&&q.log.length){a=Math.min(a,q.log[0].t);b=Math.max(b,q.log[q.log.length-1].t)}return b<0?null:[a,b]}
const cells=(l,s)=>{const o=[];let c='',q=false;for(let i=0;i<l.length;i++){const h=l[i];if(q){if(h=='"'){if(l[i+1]=='"'){c+='"';i++}else q=false}else c+=h}else if(h=='"')q=true;else if(h==s){o.push(c.trim());c=''}else c+=h}o.push(c.trim());return o};
const COLS={floor:['floor','level'],time:['time','timestamp','datetime','date_time'],temp:['temp_f','temperature_f','temp'],co2:['co2_ppm','co2'],kw:['power_kw','kw'],ppl:['people','occupancy']};
/* read a CSV into the floors. Rows without a time count from the clock's time */
function loadReadings(text){const L=text.replace(/^\uFEFF/,'').split(/\r?\n/).filter(l=>l.trim()),head=L.shift()||'',sep=[',',';','\t'].sort((a,b)=>head.split(b).length-head.split(a).length)[0],hd=cells(head.toLowerCase(),sep),ix={};for(const k in COLS)ix[k]=hd.findIndex(h=>COLS[k].includes(h));
  const R={rows:L.length,n:0,badTime:0,badRow:0,timed:ix.time>=0,first:null,last:null};if(ix.floor<0){R.error='No "floor" column found in the first row, so nothing was loaded.';return R}
  for(const l of L){const c=cells(l,sep),g=k=>ix[k]<0?null:c[ix[k]];let t=nowT();if(R.timed&&g('time')){t=readTime(g('time'));if(t==null){R.badTime++;continue}}const f=g('floor');if(f!==''&&addReading(+f,{temp:g('temp'),co2:g('co2'),kw:g('kw'),ppl:g('ppl')},t)){R.n++;R.first=R.first==null?t:Math.min(R.first,t);R.last=R.last==null?t:Math.max(R.last,t)}else R.badRow++}return R}
/* the floors as they stand now, in the format above */
function floorsCSV(){const m=Math.floor(S.min),t=`${S.date} ${String(Math.floor(m/60)).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`;return'time,floor,temp_f,co2_ppm,power_kw,people\r\n'+FL.filter(q=>q).map(q=>[t,q.f,q.T.toFixed(1),Math.round(q.co2),q.kw.toFixed(1),q.ppl].join()).join('\r\n')+'\r\n'}
