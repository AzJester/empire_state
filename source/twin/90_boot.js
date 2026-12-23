let last=0,acc=0,tick=0;
/* a full-stage panel hides the model, so it need not be drawn */
const covered=()=>!$('bp').hidden||!$('svp').hidden||!$('php').hidden;
function loop(t){requestAnimationFrame(loop);const dt=Math.min(.1,(t-last)/1000||0);last=t;
  if(S.speed){S.min+=dt*S.speed/60;if(S.min>=1440){S.min-=1440;const d=new Date(+day()+864e5);S.date=`${d.getUTCFullYear()}-${String(d.getUTCMonth()+1).padStart(2,'0')}-${String(d.getUTCDate()).padStart(2,'0')}`;$('date').value=S.date;timeline()}stepLifts(dt*Math.min(10,S.speed));acc+=dt*S.speed}
  tick+=dt;if(tick>.4){tick=0;stepFloors(acc);acc=0;clock();live();if(G)G.paint()}
  links();G&&!covered()&&G.frame(dt)}
const boot=d=>{if(d&&d.S){Object.assign(S,d.S);(d.F||[]).forEach(([f,q])=>FL[f]&&Object.assign(FL[f],q))}sync();info();jump();live(true);requestAnimationFrame(loop)};
addEventListener('hashchange',fromHash);
const hot=self.claude?.hot;hot?.snapshot?.(()=>({S,F:FL.map((q,f)=>q&&[f,{ahu:q.ahu,set:q.set,lights:q.lights,log:q.log}]).filter(Boolean)}));hot?.ready?hot.ready(boot):boot(hot?.data);
