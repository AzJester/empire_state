/* ---------- heat, air and power ----------
   Each floor has a perimeter zone, a core zone and the building mass, solved implicitly every step.
   P holds every number that is not geometry. [T] was tuned on the building's 2024 filing; the rest is published or typical. */
const P={uWin:.38,uWall:.21,uRoof:.12,shgc:[.36,.27,.27,.27],shade:.62,          // rebuilt windows: SHGC north .36, others .27; U is an assumed whole-window value
  leak:.30,reset:1.2,resetT:60,                                                   // [T] cfm per sq ft of face at 0.3 in. of water. Radiators follow outdoor temperature: share of the design loss they give off whatever the room needs, and the outdoor temperature where steam stops
  hMass:1.6,cMass:13,cAir:.62,mixPC:.9,                                           // Btu/h sf F, Btu/sf F, Btu/sf F incl. furniture, zone-to-zone Btu/h F per sf
  lpd:.56,plugOn:.36,plugOff:.36,                                                 // [T] W per sq ft: lights, equipment in use, equipment always on
  oaP:17,oaA:.05,oaMax:.70,sup:19,design:.95,fanW:.72,                            // outdoor air per person and per sq ft, economizer limit, supply air F below room, cfm/sf, W/cfm
  chil:.70,aux:.24,tons:2500,crac:200,capQ:13,heatQ:60,steamEff:.52,                                 // [T] steamEff. kW per ton at 65 F wet bulb, pumps and towers, plant output available in tons, and cooling for server rooms that never stops (both assumed; the retrofit removed 1,600 tons of peak load), limits in Btu/h sf
  base:745,cast:260,retail:3.4,deck:55,lamp:35};                                  // [T] base kW: basements, pumps, hot water, common areas. Broadcast, shops W/sf, observatory, tower lights
const AX={N:0,E:1,S:2,W:3},GEO=[];
D.tiers.forEach((t,ti)=>{const nx=D.tiers[ti+1],L=[0,0,0,0];t.poly.forEach((p,j)=>{const q=t.poly[(j+1)%t.poly.length],ns=Math.abs(p[1]-q[1])<.01,l=Math.hypot(q[0]-p[0],q[1]-p[1]),mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2,o=ns?(inside(mx,my-.5,t.poly)?0:2):(inside(mx-.5,my,t.poly)?1:3);L[o]+=l});
  for(let f=t.f0;f<=t.f1;f++){const H=Z(f+1)-Z(f),win=[0,0,0,0];for(const s of D.strips)if(s.f0<=f&&f<=s.f1)win[AX[s.face]]+={S:1,P:2,T:3}[s.kind]*5*Math.max(0,H-4.5);if(f==1){win[0]+=21*150;win[2]+=21*150;win[1]+=1500}
    const fa=L.map(l=>l*H),per=L.reduce((a,b)=>a+b),z=Z(f)+H/2;GEO[f]={A:t.area,V:t.area*(H-1.5),H,z,face:fa.reduce((a,b)=>a+b),win:win.map((w,i)=>Math.min(w,fa[i]*.8)),wall:fa.map((a,i)=>a-Math.min(win[i],a*.8)),roof:f==t.f1?t.area-(nx?nx.area:0):0,
      ps:clamp(per*15/t.area,.15,.75),sky:clamp(.28+z/520,.28,1)}}});
/* fans run on working days; floors start one after another so the plant is not hit all at once. About one floor in five runs long hours (assumed) */
const airHours=(dn,h,k=.5)=>k>.8?h>=5.5||h<1:holiday(dn)||dowOf(dn)==0?false:dowOf(dn)==6?h>=8&&h<14:h>=5.2+1.8*k&&h<18.4+1.2*k;
FL.forEach(q=>{if(q){q.Tp=q.Tc=q.Tm=71;q.k=hash(q.f*5.9)}});
/* one step of dt hours for floor q. Returns tons, steam and power through o; e is the heat ledger in Btu.
   q.real holds what is measured on this floor right now (15_readings.js). A reading takes the place of the simulated value
   before the balance is worked out, so everything that depends on it follows. */
function stepFloor(q,dt,dn,h,w,sol,o){
  const g=GEO[q.f],A=g.A,ps=g.ps,run=airHours(dn,h,q.k),on=q.ahu&&run,wk=!offDay(dn),r=q.real,att=attend(dn),pf0=present(h,q.sh,q.late),sim=q.cap*(pf0*att+.004);
  const cnt_=r.ppl!=null,pp=cnt_?r.ppl:sim,pf=cnt_?clamp(r.ppl/(q.cap*Math.max(att,.3)),0,1.2):pf0,desk=cnt_?Math.min(1.5,r.ppl/q.cap):pf0*att;
  /* a thermometer sets the air temperature; the jump to it is booked as an adjustment, not as heat from the plant */
  const old=P.cAir*A*(ps*q.Tp+(1-ps)*q.Tc)+P.cMass*A*q.Tm;let adj=0;if(r.temp!=null){adj=P.cAir*A*(r.temp-ps*q.Tp-(1-ps)*q.Tc);q.T=q.Tp=q.Tc=r.temp}
  const clean=wk&&h>18&&h<23?.32*Math.exp(-((h-(18.8+3.4*hash(q.f*9.3)))**2)/.5):0;
  const lf=q.lights=='on'?1:q.lights=='off'?0:clamp(pf*(wk||cnt_?.92:.12)+clean+.07,0,1);let lW=P.lpd*A*lf,eW=A*(P.plugOff+P.plugOn*desk*(q.cap/(A*.0041)))+(q.f<3?P.retail*A*.5*clamp(cdf(h,9,.6)-cdf(h,21,.6),.12,1):0);
  /* a meter sets the electricity: what fans and cooling do not explain is lights and equipment, and warms the floor */
  if(r.kw!=null){const k=clamp((r.kw-(q.fk||0))*1000/(lW+eW),0,25);lW*=k;eW*=k}
  let ua=P.uRoof*g.roof,sun=0;for(let i=0;i<4;i++){ua+=P.uWin*g.win[i]+P.uWall*g.wall[i];const s=sol.f[i];sun+=(g.win[i]*P.shgc[i]*P.shade+g.wall[i]*.6*P.uWall/3)*(s[0]*g.sky*g.sky+s[1]*g.sky)}sun+=g.roof*.65*P.uRoof/3*sol.h;
  /* air leaks in low in winter and high in summer; the neutral height sits near mid-tower */
  const dp=7.64*(1/(w.To+459.7)-1/(q.T+459.7))*(520-g.z)*.45,pw=.000482*w.wind*w.wind*(.35+g.z/1300),inf=P.leak*g.face*(Math.pow(Math.max(0,dp+.5*pw)/.3,.65)*.8+Math.pow(.25*pw/.3,.65)*.5)
    +(!on&&q.T>q.set+2.5&&w.To<q.T-4?.12*A*Math.min(1.5,(q.T-q.set-2.5)*.5):0);        // people open windows when it is stuffy and the fans are off
  const dcv=clamp((q.co2-420)/430,.25,1.6),oa=on?P.oaA*A+P.oaP*pp*dcv:0;
  const Ti=q.T,gain=3.412*(lW*.95+eW)+245*pp,Cp=P.cAir*A*ps/dt,Cc=P.cAir*A*(1-ps)/dt,K=P.mixPC*Math.min(ps,1-ps)*A,hp=P.hMass*A*ps,hc=P.hMass*A*(1-ps),vp=1.08*(inf+oa*ps),vc=1.08*oa*(1-ps);
  const rad=w.To<P.resetT?P.reset*(ua+1.08*inf)*(P.resetT-w.To)*(on||h>5&&h<19?1:.85):0;
  const a11=Cp+ua+vp+K+hp,a22=Cc+vc+K+hc,b1=Cp*q.Tp+(ua+vp)*w.To+hp*q.Tm+gain*ps+sun*.55+rad,b2=Cc*q.Tc+vc*w.To+hc*q.Tm+gain*(1-ps);
  const occd=run,ht=occd?q.set-1.6:Math.min(q.set-1.6,63),cl=occd?q.set+1.4:200;
  /* free-floating, then hold whichever zone leaves its band, within plant limits */
  const slv=(q1,q2)=>{const d=a11*a22-K*K;return[((b1+q1)*a22+K*(b2+q2))/d,((b2+q2)*a11+K*(b1+q1))/d]};
  let Q1=0,Q2=0,[t1,t2]=slv(0,0);const lim=(t,s,c)=>t<ht?ht:t>cl&&c?cl:null,cap1=(P.capQ*A*ps*1.3+16*g.face)*o.lf,cap2=P.capQ*A*(1-ps)*o.lf;
  /* measured temperature: find the heating or cooling that holds it, as far as the plant could supply it; the rest is an adjustment */
  if(r.temp!=null){t1=t2=r.temp;const n1=(a11-K)*t1-b1,n2=(a22-K)*t2-b2,ht_=w.To<P.resetT?P.heatQ*A:0;Q1=clamp(n1,on?-cap1:0,ht_*ps);Q2=clamp(n2,on?-cap2:0,ht_*(1-ps)*.3);adj+=dt*(n1-Q1+n2-Q2)}
  else for(let k=0;k<3;k++){const w1=lim(t1,0,on),w2=lim(t2,0,on);if(w1==null&&w2==null&&!k)break;
    const s1=Q1?(Q1>0?ht:cl):w1,s2=Q2?(Q2>0?ht:cl):w2;
    if(s1!=null&&s2!=null){Q1=a11*s1-K*s2-b1;Q2=a22*s2-K*s1-b2}else if(s1!=null){const x2=(b2+K*s1)/a22;Q1=a11*s1-K*x2-b1;Q2=0}else if(s2!=null){const x1=(b1+K*s2)/a11;Q2=a22*s2-K*x1-b2;Q1=0}
    if(s1!=null&&(s1==ht?Q1<0:Q1>0))Q1=0;if(s2!=null&&(s2==ht?Q2<0:Q2>0))Q2=0;
    Q1=clamp(Q1,-cap1,P.heatQ*A*ps);Q2=clamp(Q2,-cap2,P.heatQ*A*(1-ps)*.3);[t1,t2]=slv(Q1,Q2)}
  const cool=-Math.min(0,Q1)-Math.min(0,Q2),heat=rad+Math.max(0,Q1)+Math.max(0,Q2),cfm=on?Math.max(cool/(1.08*P.sup),.30*P.design*A):0;
  const Tav=ps*t1+(1-ps)*t2,eco=on&&w.To<66?Math.max(0,P.oaMax*cfm-oa):0,free=Math.min(cool,1.08*eco*Math.max(0,Tav-w.To));
  const lat=cool>free?Math.max(0,4840*(oa+eco)*(humR(w.dew)-.0093))+Math.max(0,4840*inf*(humR(w.dew)-.0105))*.6+155*pp:0,tons=(cool-free+lat*o.lf)/12000,fan=cfm*P.fanW*Math.pow(clamp(cfm/(P.design*A),.3,1.3),.8)/1000;
  const mp=hp*(t1-q.Tm),mc=hc*(t2-q.Tm);q.Tm+=dt*(mp+mc+sun*.45)/(P.cMass*A);
  const loss=(ua+vp)*(t1-w.To)+vc*(t2-w.To);o.eIn+=dt*(gain+sun+heat);o.eOut+=dt*(loss+cool);q.Tp=t1;q.Tc=t2;q.T=Tav;o.dE+=P.cAir*A*Tav+P.cMass*A*q.Tm-old;o.adj+=adj;
  const Qo=(inf+oa+eco)*60,V=g.V;q.co2=r.co2??(V*q.co2+dt*(.0106e6*60*pp+Qo*420))/(V+dt*Qo);
  q.pp=pp;q.ppl=Math.round(pp);q.lit=clamp(lf+.03*hash(q.f),0,1);q.tons=tons;q.steam=heat/P.steamEff;q.lk=lW/1000;q.ek=eW/1000;q.fan=fan;
  o.light+=lW/1000;o.plug+=eW/1000;o.fan+=fan;o.tons+=tons;o.steam+=q.steam;o.ppl+=pp;o.sim+=sim}
/* the whole building for one step: end uses in kW, steam in Btu/h */
/* elevators: standby plus energy per call, fitted to the car-by-car simulation in 14_elevators.js */
const elevKW=(dn,h,c=1)=>{const s=STAFF*attend(dn)*c;return 26+.065*s*(inRate(h)+outRate(h)+present(h)*.12)+visRate(Math.min(h,23.9),dn)*.14};
const STAFF=FL.reduce((s,q)=>s+(q?q.cap:0),0);
const LED={eIn:0,eOut:0,dE:0,adj:0};
function plant(dn,h,w,o){o.tons+=P.crac;const wb=w.To-(w.To-w.dew)*.36,kt=P.chil*clamp(1+.013*(wb-65),.62,1.4);o.chil=kt;o.cool=o.tons>1?o.tons*(kt+P.aux)+30:0;o.elev=elevKW(dn,h,o.ppl/o.sim);
  o.base=P.base*(.86+.14*clamp(cdf(h,7,.8)-cdf(h,20,1),0,1))+P.cast+(visRate(Math.min(h,23.9),dn)>0?P.deck:12)+(sunDay(dn,h*60).el<-.05&&(h>16||h<2)?P.lamp:0);o.kw=o.light+o.plug+o.fan+o.cool+o.elev+o.base}
const blank_=()=>({light:0,plug:0,fan:0,cool:0,elev:0,base:0,tons:0,steam:0,ppl:0,sim:0,eIn:0,eOut:0,dE:0,adj:0,kw:0});
function stepAll(list,dt,dn,h,w){const o=blank_();o.lf=list.lf??1;const sol=solar(dn,h*60,w.cloud);for(let f=1;f<=85;f++)stepFloor(list[f],dt,dn,h,w,sol,o);list.lf=clamp(o.lf*Math.min(1.25,P.tons/Math.max(1,o.tons)),.35,1);plant(dn,h,w,o);meter(list,o);return o}
/* each floor's electricity with its share of the cooling plant. Where a floor has a meter, its uses are scaled to the meter,
   so the headline, the breakdown and the chart all count the same thing */
function meter(list,o){const k=o.cool/o.tons;let d=0;for(let f=1;f<=85;f++){const q=list[f],c=q.tons*k,s=q.lk+q.ek+q.fan+c,r=q.real.kw;q.fk=q.fan+c;q.kw=s;if(r==null)continue;const m=s>0?r/s-1:0;o.light+=q.lk*m;o.plug+=q.ek*m+(s>0?0:r);o.fan+=q.fan*m;o.cool+=c*m;d+=r-s;q.kw=r}o.kw+=d}

/* the building right now, and the last 24 hours of it */
let NOW=blank_(),HIST=[],CROWD=1;                                  // CROWD: people measured against people simulated, for elevator riders
const note=(t,o,w)=>{if(HIST.length&&t<HIST[HIST.length-1].t)HIST=[];const d=HIST.length?t-HIST[HIST.length-1].t:99;if(d==0)HIST.pop();else if(d<9.9)return;HIST.push({t,kw:o.kw,ppl:o.ppl,steam:o.steam/1194,To:w.To});while(HIST.length&&HIST[0].t<t-1440)HIST.shift()};
/* jump: work through the 48 hours before this moment, so walls and air start where they should */
function stepFloors(dt,jump){
  const t1=dayNum()*1440+S.min,run=(t,m)=>{const dn=Math.floor(t/1440),mi=t-dn*1440,w=wxAt(dn,mi);useReadings(t);const o=stepAll(FL,m/60,dn,mi/60,w);return[o,w]};
  weatherNow();
  if(jump){HIST=[];FL.forEach(q=>{if(q){q.Tp=q.Tc=q.T=70.5;q.Tm=70;q.co2=520}});for(let t=t1-2880;t<t1-1440;t+=60)run(t+60,60);for(let t=t1-1440;t<t1;t+=30){const [o,w]=run(t+30,30);if(t+30<t1)note(t+30,o,w)}}
  /* real clock steps of at most 10 minutes, ending now with the weather actually shown */
  let left=jump?6:dt/60;const n=Math.max(1,Math.ceil(left/10));for(let i=n;i--;){const m=left/n,t=t1-i*m,dn=Math.floor(t/1440),mi=t-dn*1440;if(m<=0&&!jump)break;useReadings(t);NOW=stepAll(FL,Math.max(m,1e-3)/60,dn,mi/60,i?wxAt(dn,mi):ENV);LED.eIn+=NOW.eIn;LED.eOut+=NOW.eOut;LED.dE+=NOW.dE;LED.adj+=NOW.adj}
  CROWD=NOW.sim?NOW.ppl/NOW.sim:1;note(t1,NOW,ENV)}
/* a full year at one-hour steps on a separate copy of the building. onDay lets a page spread the work out */
function* yearRun(y,P2){const keep=P2&&Object.assign({},P);if(P2)Object.assign(P,P2);const L=FL.map(q=>q&&Object.assign({},q,{ahu:true,lights:'auto',real:{},set:71+Math.floor(hash(q.f*7.7)*4),Tp:70,Tc:71,Tm:70,T:70.5,co2:500})),a=Date.UTC(y,0,1)/864e5,b=Date.UTC(y+1,0,1)/864e5,R={kwh:Array(12).fill(0),steam:Array(12).fill(0),use:{light:0,plug:0,fan:0,cool:0,elev:0,base:0},peak:0,peakSteam:0,peakTons:0,eIn:0,eOut:0,dE:0};
  try{for(let dn=a-2;dn<b;dn++){const m=dateOf(dn).getUTCMonth();for(let h=0;h<24;h++){const w=hourWx(dn,h),o=stepAll(L,1,dn,h+.5,w);if(dn<a)continue;R.kwh[m]+=o.kw;R.steam[m]+=o.steam/1e6;for(const k in R.use)R.use[k]+=o[k];R.peak=Math.max(R.peak,o.kw);R.peakSteam=Math.max(R.peakSteam,o.steam);R.peakTons=Math.max(R.peakTons,o.tons);R.eIn+=o.eIn;R.eOut+=o.eOut;R.dE+=o.dE}if(dn%4==0)yield (dn-a)/(b-a)}}finally{if(keep)Object.assign(P,keep)}return R}
/* reported to New York City under Local Law 84: million kWh by month, steam in million Btu by year */
const REP={2024:{e:[2.2511,2.1434,2.3150,2.2768,2.4990,2.9467,3.2597,3.1132,2.7153,2.6328,2.3255,2.3701],s:64363},2025:{e:[2.3679,2.1435,2.3835,2.3698,2.5440,2.8943,3.2981,3.1378,2.6836,2.4812,2.3287,2.3208],s:60891}};

