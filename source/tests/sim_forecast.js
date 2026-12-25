/* downloaded weather: a real two-day sample from Open-Meteo is read, drives the building, and is turned into words, views and the best hour */
const d0=strDay('2026-12-24'),r=readHours(SAMPLE,3);ok(r[0]==d0*24&&r[1]==d0*24+47,'48 hours read');
let e=wxAt(d0,9*60);ok(e.To==60.9&&e.src==3&&Math.abs(e.precip-18/25.4)<1e-6&&Math.abs(e.vis-8800*3.2808)<1&&e.hi==63.7&&e.code==65,'units: 18 mm is '+e.precip.toFixed(2)+' in, 8,800 m is '+(e.vis/5280).toFixed(1)+' miles');
ok(wxAt(d0,9*60+30).To<60.9&&wxAt(d0,9*60+30).To>60.8,'between the hours');
/* the storm: low cloud covers the top, and the deck is far windier than the street */
S.date='2026-12-24';S.min=9*60;S.wxAuto=true;S.speed=0;LIVE=null;weatherNow(false);ok(S.wx=='Rain'&&skyOf(ENV).text=='Heavy rain','rain: '+skyOf(ENV).text);const v=viewOf(ENV);ok(v.k==0&&v.c<600,'cloud base about '+Math.round(v.c)+' ft hides the deck: '+v.name);ok(deckWind(ENV)>63&&deckWind(ENV)<85,'wind at the deck about '+Math.round(deckWind(ENV))+' mph with '+ENV.wind+' in the street');
S.date='2026-12-25';S.min=13*60;weatherNow(false);const v2=viewOf(ENV);ok(v2.k==5&&Math.round(v2.mi)==17,'next afternoon: '+v2.name+', '+sayMi(v2.mi)+', cloud base '+Math.round(v2.c)+' ft');
/* order of sources: recorded years, then downloads, then made up */
ok(hourWx(strDay('2025-06-01'),12).src==1&&hourWx(d0,5).src==3&&hourWx(strDay('2029-01-01'),5).src==0,'recorded, then downloaded, then made up');
/* a day when the clocks change has 23 hours; the missing one is filled */
const q=JSON.parse(JSON.stringify(SAMPLE));q.hourly.time=q.hourly.time.map((t,i)=>{const h=i<2?i:i+1;return new Date(Date.UTC(2026,2,8,h)).toISOString().slice(0,16)});readHours(q,3);ok(WEB.has(strDay('2026-03-08')*24+2),'the hour skipped in spring is filled');
/* nulls at the end of a recorded range are left out */
const n=JSON.parse(JSON.stringify(SAMPLE));n.hourly.time=n.hourly.time.map(t=>t.replace('2026-12','1950-01'));n.hourly.temperature_2m[47]=null;delete n.hourly.visibility;delete n.hourly.precipitation_probability;const p=readHours(n,1);ok(p[1]==strDay('1950-01-25')*24+22,'empty hours are left out');e=wxAt(strDay('1950-01-24'),600);ok(e.src==1&&e.vis==null&&milesOf(e)>0&&milesOf(e)<4,'without a visibility figure heavy rain still cuts the view: '+milesOf(e).toFixed(1)+' miles');
let bad=0;try{readHours({error:true,reason:'x'},3)}catch(x){bad=1}ok(bad,'an error page is refused');
/* feels like: National Weather Service examples */
ok(Math.abs(feels(0,15,50)+19)<1&&Math.abs(feels(30,10,50)-21)<1,'wind chill 0 F at 15 mph: '+feels(0,15,50).toFixed(0)+', 30 F at 10 mph: '+feels(30,10,50).toFixed(0));ok(Math.abs(feels(90,5,70)-106)<1.5&&feels(65,20,50)==65,'heat index 90 F at 70%: '+feels(90,5,70).toFixed(0));
/* alerts */
const A=readAlerts({features:[{properties:{event:'Flood Watch',status:'Actual',ends:'2026-12-25T07:00:00-05:00',headline:'Flood Watch issued',description:'* WHAT...Flooding',severity:'Severe'}},{properties:{event:'Test Message',status:'Test'}}]});ok(A.length==1&&A[0].event=='Flood Watch','one real alert, tests skipped');
/* best hour: dry and clear beats the storm, and sunset is worth waiting for */
readHours(sampleDays(SAMPLE,'2026-12-24',10),3);const B=bestHours(d0*24,5);ok(B.length==5&&B.every((b,i)=>b.dn==d0+i&&b.h>=9&&b.h<=22),'one hour a day: '+B.map(b=>b.h+':00 '+b.v.name).join(', '));ok(B[1].s>B[0].s+20,'the clear day scores higher: '+B.map(b=>b.s.toFixed(0)).join(' '));ok(bestHours(d0*24+20,1)[0].h>=20,'hours already gone are not offered');
const D=dayOf(d0);ok(D.icon=='rain'&&D.pop==1&&Math.round(D.hi)==63&&Math.round(D.lo)==59,'day line: '+JSON.stringify(D));
/* recorded years cannot be asked for again, and the future cannot be asked for */
ok(!canLoad(strDay('2025-03-03'))&&!canLoad(today()+3)&&!canLoad(strDay('1939-12-31'))&&canLoad(strDay('1945-07-28')),'only real gaps since 1940 are fetched');
let asked=0;self.fetch=async u=>{asked++;self.u=u;return{ok:true,json:async()=>sampleDays(SAMPLE,/start_date=([\d-]+)/.exec(u)[1],12)}};
const got=await Promise.all([loadPast(strDay('1945-07-28')),loadPast(strDay('1945-07-28'))]);ok(asked==1&&got[0]&&hourWx(strDay('1945-07-28'),9).src==1,'one request for the same days: '+self.u);ok(!(await loadPast(strDay('1945-07-28')))&&asked==1,'and none once they are here');
self.fetch=async()=>{throw Error('Failed to fetch')};ok(!(await loadPast(strDay('1960-05-05')))&&/Failed/.test(pastState(strDay('1960-05-05')).fail),'a failed download is reported, not thrown');ok(!(await loadForecast())&&FC.fail,'same for the forecast: '+FC.fail);
