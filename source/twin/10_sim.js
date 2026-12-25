/* ---------- building simulation: calendar, people, floor state ----------
   Physics is in 13_building.js, weather in 12_weather.js, elevators in 14_elevators.js.
   Engineering units throughout: deg F, Btu/h, cfm, ft, W/sq ft. */
const cdf=(h,m,s)=>1/(1+Math.exp(-1.702*(h-m)/s)),bell=(h,m,s)=>Math.exp(-((h-m)**2)/(2*s*s))/(s*Math.sqrt(2*PI));
const dayNum=()=>Math.round(+day()/864e5),dateOf=dn=>new Date(dn*864e5),dowOf=dn=>((dn+4)%7+7)%7;      // 0 is Sunday
const yearDay=dn=>{const y=dateOf(dn).getUTCFullYear();return[y,dn-Date.UTC(y,0,1)/864e5]};
/* US federal holidays, on the day observed */
const HOL={};function holidays(y){if(HOL[y])return HOL[y];const s=new Set(),at=(m,d)=>Date.UTC(y,m,d)/864e5,nth=(m,w,n)=>{const a=at(m,1);s.add(a+(w-dowOf(a)+7)%7+7*(n-1))};
  for(const [m,d] of[[0,1],[5,19],[6,4],[10,11],[11,25]]){const a=at(m,d),w=dowOf(a);s.add(w==6?a-1:w==0?a+1:a)}
  nth(0,1,3);nth(1,1,3);nth(8,1,1);nth(9,1,2);nth(10,4,4);const e=at(4,31);s.add(e-(dowOf(e)+6)%7);return HOL[y]=s}
const holiday=dn=>holidays(dateOf(dn).getUTCFullYear()).has(dn),offDay=dn=>[0,6].includes(dowOf(dn))||holiday(dn);
/* share of assigned staff who come in: hybrid weeks, thinner in late December and August (assumed, from published badge-swipe surveys) */
const ATT=[.05,.50,.64,.66,.62,.40,.08];
function attend(dn){if(holiday(dn))return .05;const [,n]=yearDay(dn);return ATT[dowOf(dn)]*(n>355||n<3?.55:n>212&&n<243?.92:1)*(.97+.06*hash(dn*.37))}
/* share of today's staff in the building at hour h. sh moves a tenant's day, late stretches its evening */
const present=(h,sh=0,late=0)=>clamp(cdf(h-sh,8.8,.75)-.30*(cdf(h,12.2,.35)-cdf(h,13.1,.4))-cdf(h-sh,17.6+late,.95+late*.4),0,1);
const occ=h=>present(h)*attend(dayNum())+.004;                 // share of assigned staff inside
const inRate=h=>bell(h,8.8,.75)+.30*bell(h,13.1,.4),outRate=h=>bell(h,17.6,.95)+.30*bell(h,12.2,.35);
/* observatory: 2.6 million visits in 2024 (ESRT annual report), spread by quarter; opening hours vary by season */
const VISM=[4800,5000,6300,7000,7100,7300,8200,8300,7200,7500,7000,8900],VC={};
function visDay(dn){if(VC[dn])return VC[dn];const d=dateOf(dn),m=d.getUTCMonth(),[,n]=yearDay(dn),xmas=n>357||n<2,o=xmas?8:m<3?10:9,c=xmas?25:m<3?22:24;
  const N=VISM[m]*(offDay(dn)?1.22:.91)*(xmas?1.25:1)*(.9+.2*hash(dn*1.7)),set=12.9+3.2*Math.cos(2*PI*(n-172)/365)*.55+4.6,r=[];let s=0;
  for(let i=0;i<120;i++){const h=i/4+.125;r[i]=h>o&&h<c-.75?.55+.6*Math.exp(-((h-14)**2)/10)+.8*Math.exp(-((h-set+.6)**2)/2.4):0;s+=r[i]/4}
  return VC[dn]={open:o,close:c,N,rate:r.map(v=>v*N/s)}}
const visRate=(h,dn=dayNum())=>visDay(dn).rate[Math.floor(clamp(h,0,29.9)*4)]||0;     // arrivals per hour
const visitors=(h,dn=dayNum())=>{let n=0;for(let i=1;i<=6;i++){const t=h-i/4;n+=(t<0?visDay(dn-1).rate[Math.floor((t+24)*4)]:visRate(t,dn))/4*[1,1,1,1,.8,.4][i-1]}return n};

/* people: 2.6 million sq ft gross, 82% rentable, 93% leased (ESRT filings), about 185 sq ft a desk (assumed) */
const FL=[];for(let f=1;f<=85;f++){const a=tierOf(f).area;FL[f]={f,area:a,cap:f==1?60:Math.round(a*.82*.93/185*(.55+.9*hash(f*1.31))),ahu:true,set:71+Math.floor(hash(f*7.7)*4),lights:'auto',real:{},T:72,co2:500,kw:0,ppl:0,lit:0,
  sh:(hash(f*2.9)-.5)*1.1,late:hash(f*4.1)**2*1.9}}
FL[47].ahu=false;                                           // one seeded fault to work with
const MET={temp:{n:'Temperature',g:q=>q.T,u:'°F',lo:64,hi:80,c:['#2f6fb5','#e9e2d2','#c0392b']},people:{n:'People',g:q=>q.ppl,u:'people',lo:0,hi:120,c:['#ece7dc','#c08aa6','#5b1a4a']},power:{n:'Power',g:q=>q.kw,u:'kW',lo:0,hi:100,c:['#ece7dc','#e0a03a','#7a2b08']},air:{n:'Air quality',g:q=>q.co2,u:'ppm CO₂',lo:400,hi:1200,c:['#ece7dc','#6aa7a2','#123f4a']}};
const rgb=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255);
const mcol=(m,q)=>{const k=MET[m],t=clamp((k.g(q)-k.lo)/(k.hi-k.lo),0,1)*2,i=Math.min(1,Math.floor(t)),a=rgb(k.c[i]),b=rgb(k.c[i+1]);return a.map((v,j)=>v+(b[j]-v)*(t-i))};
function alerts(){const a=[],on=airHours(dayNum(),S.min/60);for(let f=1;f<=85;f++){const q=FL[f];const m=k=>q.real[k]!=null?' measured':'';if(!q.ahu)a.push([`Floor ${f}: air handling is off, ${nf(q.T)} °F${m('temp')}`,{f}]);else if((on||m('temp'))&&(q.T<67.5||q.T>78))a.push([`Floor ${f}: ${nf(q.T,1)} °F${m('temp')}, outside 68 to 78`,{f}]);if(q.co2>1000)a.push([`Floor ${f}: CO₂ at ${nf(q.co2)} ppm${m('co2')}`,{f}])}
  CARS.forEach(c=>c.out&&a.push([`Elevator ${c.id}: out of service`,{c:c.i}]));for(const k of 'ABCDEFG'){const n=BK[k].wait.length;if(n>40)a.push([`Bank ${k}: ${n} people waiting`,{c:BK[k].cars[0].i}])}return a}

