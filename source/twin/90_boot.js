
let last=0,acc=0,tick=0;
/* a full-stage panel hides the model, so it need not be drawn */
const covered=()=>!$('bp').hidden||!$('svp').hidden||!$('php').hidden;
function loop(t){requestAnimationFrame(loop);const dt=Math.min(.1,(t-last)/1000||0);last=t;
  /* the clock follows New York until something moves it */
  if(S.follow&&(S.speed!=1||S.date!=held.d||S.min!=held.m)){S.follow=false;sync()}
  if(S.speed){S.min+=dt*S.speed/60;if(S.min>=1440){S.min-=1440;const d=new Date(+day()+864e5);S.date=`${d.getUTCFullYear()}-${String(d.getUTCMonth()+1).padStart(2,'0')}-${String(d.getUTCDate()).padStart(2,'0')}`;$('date').value=S.date;timeline();needPast()}stepLifts(dt*Math.min(10,S.speed));acc+=dt*S.speed}
  tick+=dt;if(tick>.4){tick=0;stepFloors(acc);acc=0;
    if(S.follow){const n=nyNow(),d=strDay(n.date)*1440+n.min-dayNum()*1440-S.min;if(d>1.5||d<-1.5){Object.assign(S,n);if(Math.abs(d)>5){sync();jump()}}}
    clock();live();panel();sndStep();if(G)G.paint()}
  held.m=S.min;held.d=S.date;
  links();if(G&&!covered()){G.frame(dt);names()}}
const boot=d=>{if(d&&d.S){Object.assign(S,d.S);(d.F||[]).forEach(([f,q])=>FL[f]&&Object.assign(FL[f],q))}hashState();held.m=S.min;held.d=S.date;tab(S.tab);sync();info();jump();live(true);requestAnimationFrame(loop);freshen(true)};
addEventListener('hashchange',fromHash);
const hot=self.claude?.hot;hot?.snapshot?.(()=>({S,F:FL.map((q,f)=>q&&[f,{ahu:q.ahu,set:q.set,lights:q.lights,log:q.log}]).filter(Boolean)}));hot?.ready?hot.ready(boot):boot(hot?.data);
