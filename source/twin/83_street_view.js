/* ---------- Street View ----------
   Google's own embed, one panorama at a time, opened over the model and never beside it. The addresses come from Google Maps'
   Share, Embed a map; they need no account or key. From any of them the arrows walk along the street.
   [name, panorama, latitude, longitude, heading, pitch]. All seven were taken in April 2026. */
const PANO=[['Fifth Avenue entrance','8xOPpYYfucj8q0SV-MCaUg',40.7480941,-73.9848045,299,35],['34th Street and Fifth','Y73UmHwSqP7Pk9RhQzGJEw',40.7484221,-73.9845594,273,45],['33rd Street and Fifth','lPbt7-bH_PwaVqiU0Ua-Qg',40.7477478,-73.9850292,325,45],['34th Street side','mzfbE_nVgyqIh_t_A76nYg',40.7487949,-73.9854004,209,30],['33rd Street side','AgYk6WI6Lhk2j5czSd87SA',40.7481437,-73.9859283,29,40],['34th Street from the west','4uPkA6H3rCdTJOHrFH9lqg',40.7495207,-73.9871279,130,28],['Fifth Avenue and 37th','Dg7QfG4LAfen48V7Wg_nmw',40.7501413,-73.9833379,226,33]].map(([n,id,la,lo,h,p])=>{const [x,y]=fromLL(la,lo);return{n,id,la,lo,h,p,x,y}});
const EMBED=/*EMBED*/true;                                       // false in the claude.ai copy, where pages cannot hold other sites
const SV=(()=>{
  let cur=null;const turn=(a,b)=>Math.abs((a-b+540)%360-180);
  /* the place on a real street that best matches the view: the camera's own spot when it is down at street level, else a street on the camera's side of the tower, looking up at it */
  function spot(p){const at=(x,y,h,e,own)=>({x,y,h,p:clamp(e,-30,60),own}),out=!inside(p.x,p.y,D.tiers[0].poly);
    if(p.walking&&p.f>1){const e=Math.abs(p.dx)*.5>Math.abs(p.dy)*.9;return e&&p.dx<0?at(-420,p.dy>=0?142:-128,compass(p.dx,p.dy),0):at(...(e?[257,0]:p.dy>=0?[0,142]:[0,-128]),compass(p.dx,p.dy),0)}
    if(p.walking)return at(257,3,compass(-1,0),12);
    if(p.z<60&&out)return at(p.x,p.y,compass(p.dx,p.dy),p.pitch,true);
    const r=Math.min(p.x>0?257/p.x:1e9,p.y>0?142/p.y:p.y<0?-128/p.y:1e9);let x=p.x*r,y=p.y*r;if(x<-520||r>1e8){x=-520;y=p.y>=0?142:-128}
    return at(x,y,compass(-x,-y),Math.min(50,Math.atan2(560,Math.hypot(x,y))*180/PI))}
  const mapsURL=s=>{const [la,lo]=toLL(s.x,s.y);return`https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${la.toFixed(6)},${lo.toFixed(6)}&heading=${Math.round(s.h)}&pitch=${Math.round(s.p)}&fov=${Math.round(s.fov||90)}`};
  /* Earth wants the point looked at, its height and distance in meters, and the tilt from straight down */
  function earthURL(p){const w=p.walking,k=w?600:0,x=w?p.x+p.dx*k:p.tx,y=w?p.y+p.dy*k:p.ty,z=w?p.z+Math.tan(p.pitch*PI/180)*k:p.tz,d=w?600:p.d,[la,lo]=toLL(x,y);return`https://earth.google.com/web/@${la.toFixed(6)},${lo.toFixed(6)},${Math.round(Math.max(0,z)*.3048+15)}a,${Math.round(d*.3048)}d,${Math.round(clamp(p.fov,10,60))}y,${compass(p.dx,p.dy).toFixed(1)}h,${clamp(90+p.pitch,0,89).toFixed(1)}t,0r`}
  const here=()=>{const p=G&&G.pose();if(!p)return null;const s=spot(p);s.fov=clamp(s.own?p.wide:90,30,100);return s};
  function links(){const p=G&&G.pose();if(!p)return;const a=mapsURL(here()),b=earthURL(p);if($('sv').getAttribute('href')!=a)$('sv').href=a;if($('ge').getAttribute('href')!=b)$('ge').href=b}
  /* saved panorama nearest to a spot; a wrong heading counts like distance */
  const nearest=s=>PANO.reduce((b,q)=>{const d=Math.hypot(q.x-s.x,q.y-s.y)+turn(q.h,s.h)*1.2;return!b||d<b.d?{q,d}:b},null).q;
  const embedURL=q=>`https://www.google.com/maps/embed?pb=!4v1798054179977!6m8!1m7!1s${q.id}!2m2!1d${q.la}!2d${q.lo}!3f${q.h}!4f${q.p}!5f0.4000000000000002`;
  const ui=()=>$('svl').innerHTML=PANO.map((q,i)=>`<button data-i="${i}" aria-pressed="${q==cur}">${q.n}</button>`).join('');
  function show(q){cur=q;ui();$('svf').src=embedURL(q);$('svf').title='Google Street View: '+q.n}
  function open(){const s=here()||{x:257,y:3,h:299,p:35};links();const q=nearest(s),far=Math.hypot(q.x-s.x,q.y-s.y);$('svo').href=mapsURL(s);$('svo').textContent=s.own?'This exact spot in Google Maps':'Open in Google Maps';
    set('svm',(far>250&&s.own?`The nearest saved view is ${nf(Math.round(far/50)*50)} ft from where you are. The button opens your exact spot. `:'')+'Drag to look around; click the arrows on the street to walk. Pictures by Google, April 2026.');$('svp').hidden=false;show(q);$('svx').focus()}
  const close=()=>{$('svp').hidden=true;$('svf').removeAttribute('src');$('svf').src='about:blank';$('sv').focus()};
  $('sv').addEventListener('pointerdown',links);$('ge').addEventListener('pointerdown',links);$('sv').addEventListener('focus',links);$('ge').addEventListener('focus',links);
  $('sv').onclick=e=>{links();if(!EMBED||e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();open()};
  $('svl').onclick=e=>{const b=e.target.closest('button');if(b){show(PANO[+b.dataset.i]);$('svl').children[+b.dataset.i].focus()}};$('svx').onclick=close;$('svp').onkeydown=e=>{e.stopPropagation();if(e.key=='Escape')close()};
  return{open,close,links,spot,here,nearest,mapsURL,earthURL,embedURL,list:PANO,current:()=>cur}})();
self.twin.sv=SV;const links=()=>{if(tick==0)SV.links()};
