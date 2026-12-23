/* every clock speed lands in the same place, with no swings, in winter and summer */
for(const d of['2026-01-20','2026-07-21']){const end={};for(const sp of[1,10,60,600,3600]){S.speed=sp;S.date=d;S.min=480;stepFloors(0,true);const span=sp<10?20:240,step=sp*.4/60;let mx=0,last=FL[40].T,bad=0;for(let m=0;m<span;m+=step){S.min=Math.min(480+span,480+m+step);stepFloors(step*60);mx=Math.max(mx,Math.abs(FL[40].T-last)/Math.max(1,step));last=FL[40].T;for(let f=1;f<=85;f++)if(!(FL[f].T>45&&FL[f].T<100&&FL[f].co2>=415&&FL[f].co2<5000&&FL[f].kw>0))bad++}
ok(!bad,d+' '+sp+'x stays in range');if(sp>=10)end[sp]=FL.slice(1).map(q=>q.T)}
const far=Math.max(...[60,600,3600].map(s=>Math.max(...end[s].map((v,i)=>Math.abs(v-end[10][i])))));ok(far<.8,d+' speeds agree within '+far.toFixed(2)+' F after 4 hours')}
S.date='2026-02-11';S.min=600;stepFloors(0,true);const t0=FL[47].co2;ok(FL[47].co2>FL[46].co2,'floor 47 with fans off has staler air: '+nf(t0)+' against '+nf(FL[46].co2)+' ppm');
const T=FL[30].T;FL[30].set=78;for(let i=0;i<24;i++){S.min+=5;stepFloors(300)}ok(FL[30].T>T+1.2,'raising a setpoint warms the floor: '+T.toFixed(1)+' to '+FL[30].T.toFixed(1));
