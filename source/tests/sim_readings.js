/* measured readings: they drive the model, everything agrees, they expire, times are read correctly */
const use=o=>['light','plug','fan','cool','elev','base'].reduce((s,k)=>s+o[k],0),chart=()=>HIST[HIST.length-1];
S.speed=0;S.date='2026-07-15';S.min=840;stepFloors(0,true);const b={kw:NOW.kw,ppl:NOW.ppl,cool:NOW.cool,plug:NOW.plug,light:NOW.light,T:FL[40].T,steam:NOW.steam};
const all=o=>{clearReadings();for(let f=1;f<=85;f++)addReading(f,o,nowT());for(let i=0;i<30;i++){S.min+=2;stepFloors(120)}},back=()=>{clearReadings();S.min=840;stepFloors(0,true)};
/* empty building */
all({ppl:0});ok(NOW.ppl==0&&chart().ppl==0&&FL.every(q=>!q||q.ppl==0),'no one measured: headline, floors and chart all say 0');ok(NOW.plug<b.plug*.75&&NOW.light<b.light*.4,'lights and equipment follow the head count: '+nf(b.light+b.plug)+' to '+nf(NOW.light+NOW.plug)+' kW');ok(CROWD==0&&elevKW(dayNum(),14,CROWD)<elevKW(dayNum(),14),'elevators carry no staff, only visitors');back();
/* full building */
all({ppl:150});ok(NOW.ppl==150*85&&NOW.plug>b.plug,'150 people on every floor: '+nf(NOW.ppl)+', equipment up to '+nf(NOW.plug)+' kW');back();
/* meters */
all({kw:0});ok(FL.every(q=>!q||q.kw==0)&&Math.abs(use(NOW)-NOW.kw)<1e-6&&NOW.kw<b.kw&&chart().kw==NOW.kw,'floor meters at 0: '+nf(NOW.kw)+' kW left for the base building, equal to the end uses and the chart');ok(['light','plug','fan','cool'].every(k=>NOW[k]>-1e-6),'no end use goes negative');
all({kw:60});ok(Math.abs(FL.reduce((s,q)=>s+(q?q.kw:0),0)-5100)<1e-6&&Math.abs(use(NOW)-NOW.kw)<1e-6&&chart().kw==NOW.kw,'floor meters at 60: floors add to 5,100 kW, total '+nf(NOW.kw)+' kW equals the end uses and the chart');back();
{S.min=840;stepFloors(0,true);const T0=FL[30].tons;addReading(30,{kw:FL[30].kw+80},nowT());for(let i=0;i<60;i++){S.min+=2;stepFloors(120)}ok(FL[30].tons>T0+5,'80 kW more on floor 30 needs more cooling: '+T0.toFixed(1)+' to '+FL[30].tons.toFixed(1)+' tons');back()}
/* temperature */
all({temp:85});ok(FL.every(q=>!q||q.T==85)&&NOW.cool<b.cool*.8,'85 F measured everywhere means the plant is cooling less: '+nf(b.cool)+' to '+nf(NOW.cool)+' kW');ok(alerts().filter(a=>/measured, outside/.test(a[0])).length>80,'measured heat raises alerts: '+alerts()[3][0]);back();
all({temp:68});ok(NOW.cool>b.cool,'68 F everywhere in July takes more cooling: '+nf(NOW.cool)+' kW');back();
S.date='2026-01-14';S.min=600;stepFloors(0,true);const st=NOW.steam;for(let f=1;f<=85;f++)addReading(f,{temp:78},nowT());for(let i=0;i<30;i++){S.min+=2;stepFloors(120)}ok(NOW.steam>st*1.05,'78 F everywhere in January takes more steam: '+nf(st/1.194e6,1)+' to '+nf(NOW.steam/1.194e6,1)+' thousand lb an hour');
/* energy still balances, with the unexplained part counted */
LED.eIn=LED.eOut=LED.dE=LED.adj=0;for(let i=0;i<100;i++){S.min+=1;if(i%20==0)addReading(20+i/20,{temp:66+i/10,co2:900,kw:90,ppl:44},nowT());stepFloors(60)}ok(Math.abs(LED.eIn+LED.adj-LED.eOut-LED.dE)<1e-6*LED.eIn,'heat ledger closes with readings, unexplained share '+(LED.adj/LED.eIn*100).toFixed(1)+'%');
/* CO2 */
clearReadings();stepFloors(0,true);addReading(30,{co2:1400},nowT());stepFloors(1);ok(FL[30].co2==1400&&FL[31].co2!=1400,'CO2 holds at the reading');
/* expiry */
clearReadings();S.keep=1440;S.date='2026-10-05';S.min=600;addReading(30,{temp:75},nowT());S.min=601;stepFloors(1);ok(FL[30].T==75,'reading in use a minute later');S.date='2026-10-06';S.min=599;stepFloors(0,true);ok(FL[30].T==75,'still in use after 23 h 59 min');S.min=601;stepFloors(0,true);ok(FL[30].real.temp==null&&FL[30].T!=75,'dropped after one day');S.date='2026-11-20';stepFloors(0,true);ok(!measured(),'an October reading is not used in November');S.date='2026-10-05';S.min=500;stepFloors(0,true);ok(!measured(),'and not before it was taken');S.min=700;S.keep=0;S.date='2026-11-20';stepFloors(0,true);ok(FL[30].T==75,'"until replaced" keeps it');S.keep=60;S.date='2026-10-05';S.min=661;stepFloors(0,true);ok(!measured(),'one-hour limit');S.keep=1440;
/* history */
clearReadings();S.date='2026-10-05';S.min=1200;for(let h=8;h<=20;h++)addReading(30,{temp:70+h/4,kw:20+h},stampT({date:S.date,min:h*60}));stepFloors(0,true);ok(FL[30].T==75&&FL[30].kw==40,'latest of several readings wins');S.min=870;stepFloors(0,true);ok(FL[30].T==73.5&&FL[30].kw==34,'moving the clock back shows the reading for that time');
/* times */
S.date='2026-12-23';const T=(s,d,m)=>{const t=readTime(s),w=d==null?null:stampT({date:d,min:m});ok(t===w,'time "'+s+'" is '+(t==null?'refused':sayT(t)))};
T('2026-12-23 14:15','2026-12-23',855);T('2026-12-23T14:15:30','2026-12-23',855);T('12/3/2026 2:15 PM','2026-12-03',855);T('12/03/2026 12:05 am','2026-12-03',5);T('09:30','2026-12-23',570);T('2026-12-23T19:15:00Z','2026-12-23',855);T('2026-07-01T00:30:00Z','2026-06-30',1230);T('2026-12-23T14:15:00-05:00','2026-12-23',855);T('2026-12-23','2026-12-23',0);T('2026-02-30 10:00');T('25:10');T('noon');T('13:00 PM');
/* files */
clearReadings();S.min=660;let r=loadReadings('\uFEFFfloor,temp_f,co2_ppm,power_kw,people\n30,71.5,640,52,88\n31,,900,,\n200,70,1,1,1\n32,abc,,,\n');ok(r.n==2&&r.badRow==2&&!r.timed&&r.first==nowT(),'plain file: 2 of 4 rows, dated from the clock');
r=loadReadings('time;floor;temp_f;people\r\n"2026-12-23 09:00";12;70.5;40\r\n2026-12-23 10:00;12;71.5;44\r\nlater;12;60;1\r\n');ok(r.n==2&&r.badTime==1&&r.timed&&sayT(r.last)=='10:00 AM, Dec 23, 2026','semicolons, quotes and times: '+sayT(r.first)+' to '+sayT(r.last));stepFloors(0,true);ok(FL[12].T==71.5&&FL[12].ppl==44,'newest row in use');
ok(/No "floor" column/.test(loadReadings('a,b\n1,2').error),'a file with no floor column is refused');
const csv=floorsCSV();clearReadings();stepFloors(0,true);r=loadReadings(csv);stepFloors(1);ok(r.n==85&&measured()==85&&Math.abs(FL[12].T-71.5)<.06,'saved file loads back, all 85 floors');
/* a floor with no readings is untouched by the change to the model */
clearReadings();S.date='2026-07-15';S.min=840;stepFloors(0,true);ok(Math.abs(NOW.kw-b.kw)<1e-9&&CROWD==1,'with nothing loaded the model gives the same answer as before: '+nf(NOW.kw,1)+' kW');
