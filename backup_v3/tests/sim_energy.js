/* heat in = heat out + heat stored, for the running building and for a year */
S.date='2026-01-14';S.min=600;stepFloors(0,true);LED.eIn=LED.eOut=LED.dE=0;for(let i=0;i<200;i++){S.min+=1;stepFloors(60)}
ok(Math.abs(LED.eIn-LED.eOut-LED.dE)<1e-6*LED.eIn,'live heat ledger closes, relative gap '+((LED.eIn-LED.eOut-LED.dE)/LED.eIn).toExponential(1));
const use=['light','plug','fan','cool','elev','base'].reduce((s,k)=>s+NOW[k],0);ok(Math.abs(use-NOW.kw)<1e-6,'end uses add up to the meter');
const fl=FL.reduce((s,q)=>s+(q?q.kw:0),0);ok(fl<NOW.kw&&fl>.3*NOW.kw,'floor meters are part of the total, '+nf(fl)+' of '+nf(NOW.kw)+' kW');
const g=yearRun(2021);let r;while(!(r=g.next()).done);r=r.value;ok(Math.abs(r.eIn-r.eOut-r.dE)<1e-9*r.eIn,'year heat ledger closes');
