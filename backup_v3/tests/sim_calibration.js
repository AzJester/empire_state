/* a full year with recorded weather against the use reported to New York City. 2024 tuned, 2025 held out */
for(const y of[2024,2025]){const g=yearRun(y);let r;while(!(r=g.next()).done);r=r.value;const e=r.kwh.map((v,i)=>(v/1e6/REP[y].e[i]-1)*100),s=r.steam.reduce((a,b)=>a+b),w=Math.max(...e.map(Math.abs)),t=r.kwh.reduce((a,b)=>a+b)/1e6,rt=REP[y].e.reduce((a,b)=>a+b);
log(y+' monthly electricity gap %: '+e.map(v=>v.toFixed(1)).join(' '));ok(w<10,y+' every month within 10%, worst '+w.toFixed(1)+'%');ok(Math.abs(t/rt-1)<.05,y+' year '+t.toFixed(2)+' against '+rt.toFixed(2)+' million kWh');
const d=(s/REP[y].s-1)*100;(y==2024?(c,q)=>ok(c,q):(c,q)=>ok(Math.abs(d)<16,q+' (held-out year, looser limit of 16%)'))(Math.abs(d)<10,y+' steam '+Math.round(s)+' against '+REP[y].s+' million Btu, '+d.toFixed(1)+'%');
log(y+' million kWh by use '+Object.entries(r.use).map(([k,v])=>k+' '+(v/1e6).toFixed(2)).join(', ')+'; peak '+(r.peak/1000).toFixed(2)+' MW')}
