  await say('Finding a place to stand',.91);
  /* ----- aerial photo: fetched after the first picture is up; the larger one only for High detail on a computer ----- */
  $('l-photo').closest('label').hidden=!AER.near;let aerOk=0,aerK=-1;function aerial(){const k=q==2&&!small&&AER.near&&AER.near[1]?1:0;if(!AER.near||k<=aerK)return;aerK=k;const l=['near','mid','far','wide','edge'].map(n=>new Promise((r,x)=>{const i=new Image();i.onload=()=>r(i);i.onerror=x;i.src=AER[n][k]||AER[n][0]}));
    Promise.all(l).then(a=>{if(k<aerK)return;a.forEach((i,j)=>{const t=new T.Texture(i),u=U['p'+j],old=u.value;t.anisotropy=8;t.needsUpdate=true;u.value=t;if(old!=blank)old.dispose()});aerOk=1;apply()},()=>{aerK=-1;console.warn('The aerial photo did not download')})}

  /* ----- selection ----- */
  let ring=null;
  function mark(){if(ring){sc.remove(ring);ring.geometry.dispose();ring=null}const f=S.sel&&S.sel.f;if(!f||f>85||S.open||walking)return;const t=tierOf(f);ring=new T.Mesh(prism(t.poly),m.sel);ring.scale.set(1.012,Z(f+1)-Z(f),1.02);ring.position.y=Z(f)+shift(Z(f)+1);sc.add(ring)}
  function apply(){
    const f=S.sel&&S.sel.f,cut=S.open&&f&&!S.expl&&!walking,x=S.mode=='xray',v=S.mode=='data',st=!x&&!v||walking||cut;
    cutF.constant=cut?Z(f)+8.7:1e5;cutS.constant=S.sect&&!walking?98.75-S.sect:1e5;const peek=cut||walking||S.sect>0;
    B.stone.forEach(o=>o.visible=st);B.ghost.forEach(o=>o.visible=x&&!st);B.inner.forEach(o=>o.visible=st&&!(walking&&f==1));B.vol.forEach(o=>o.visible=v&&!st);
    B.steel.forEach(o=>o.visible=!!S.on.steel&&(x||S.sect>0&&!walking||S.expl>0)&&!(v&&!st)&&!walking&&!cut);B.elev.forEach(o=>o.visible=!!S.on.elev&&x&&!st);B.core.forEach(o=>o.visible=!!S.on.core&&x&&!st);
    lifts.visible=!!S.on.elev&&(x||S.sect>0||S.expl>0)&&!walking&&!cut;mg.visible=!cut&&!S.sect||f==86&&!S.sect;ant.visible=!!S.on.ant;U.ph.value=(S.on.photo||satOn())&&aerOk?1:0;if(rows)rows.visible=!U.ph.value;city.visible=!!S.on.city&&(st&&!S.sect&&!cut||walking);
    U.alpha.value=walking?.07:peek?.22:1;m.glass.transparent=!!peek;m.glass.needsUpdate=true;
    const thin=x&&!st;m.steel.transparent=thin;m.steel.opacity=thin?.2:1;m.steel.depthWrite=!thin;m.steel.color.copy(C3(walking?'#ddd6ca':'#a04a35'));m.steel.metalness=walking?0:.3;m.steel.needsUpdate=true;m.car.transparent=thin;m.car.needsUpdate=true;
    tiers.forEach((g,i)=>g.position.y=i*S.expl*1.1);mg.position.y=8*S.expl*1.1;
    U.inn.value=walking&&f<86?1:0;U.lob.value=0;m.slab.color.copy(C3(walking?'#8d8a84':'#b9b1a5'));furnish((cut||walking)&&f);light(true);mark();colorCars();aim();paint()}
  function paint(){B.vol.forEach(o=>tint(o,i=>{const c=mcol(S.metric,FL[o.userData.t.f0+i]);return col.setRGB(...c).convertSRGBToLinear()}));
    winList.forEach(({o,wins,lit,sd})=>{for(let i=0;i<wins.length;i++)lit[i]=sd[i]*.97<FL[wins[i].f].lit?.55+.45*hash(i*3.7):0;o.geometry.attributes.lit.needsUpdate=true});people()}

  /* ----- camera ----- */
  const C={a:-.45,e:.2,d:3300,x:0,y:590,z:0,fov:32},W={x:0,y:0,f:1,a:0,e:0,fov:68},keys={};let fly=null,F0=32,zq=0,zh=0;
  const half=()=>Math.tan(cam.fov/2*PI/180),fit=h=>h/(2*Math.tan(16*PI/180))*Math.max(1,.62/cam.aspect),X=()=>S.expl*8.8;
  /* city roof heights, so the camera never sits inside a neighbor */
  const roofs=(()=>{const a=i16(CITY.b),m=new Map();let i=0;while(i<a.length){const np=a[i++];i++;for(let k=0;k<np;k++){const n=a[i++],z=a[i++]/2,p=[];let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(let j=0;j<n;j++){const x=a[i++]/2,y=a[i++]/2;p.push([x,y]);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}const r={z,p,x0,x1,y0,y1};for(let u=Math.floor(x0/300);u<=Math.floor(x1/300);u++)for(let w=Math.floor(y0/300);w<=Math.floor(y1/300);w++){const q=u+','+w;(m.get(q)||m.set(q,[]).get(q)).push(r)}}}return m})();
  const roofAt=(x,y)=>{let h=0;for(const r of roofs.get(Math.floor(x/300)+','+Math.floor(y/300))||[])if(r.z>h&&x>=r.x0&&x<=r.x1&&y>=r.y0&&y<=r.y1&&inside(x,y,r.p))h=r.z;if(real())for(const t of D.tiers)if(t.z1>h&&inside(x,y,t.poly))h=t.z1;return h};
  /* eye at (px,py,pz) looking at (x,y,z), model feet */
  const eye=(px,py,pz,x,y,z,fov)=>{const h=Math.hypot(px-x,py-y);return{a:Math.atan2(py-y,px-x),e:Math.atan2(pz-z,h),d:Math.hypot(h,pz-z),x,y:z,z:-y,fov}};
  /* clear sky with the sun three degrees above the horizon before sunset */
  const golden=()=>{let m=1439;while(m>720&&sunAt(m).el<.06)m--;S.min=m;S.wx='Clear';S.wxAuto=false;S.mode='stone';sync();jump()};
  const VW={'Corner':()=>({a:-.45,e:.2,d:fit(1560+X()),x:0,y:730+X()/2,z:0}),'Fifth Avenue':()=>({a:0,e:.05,d:fit(1650+X()),x:0,y:690+X()/2,z:0}),'34th Street':()=>({a:PI/2+.1,e:.05,d:fit(1650+X()),x:0,y:690+X()/2,z:0}),'Street':()=>eye(306,-196,6,40,0,300,82),'Entrance':()=>eye(296,-26,6,206,0,34,58),'Crown':()=>({a:-.7,e:.16,d:fit(520),x:0,y:1130+X(),z:0}),'Above':()=>({a:-PI/2,e:1.5,d:fit(1400),x:0,y:600,z:0}),
    'Skyline':()=>eye(650,4530,1405,0,0,860,Math.max(24,Math.min(34,2*Math.atan(.42/cam.aspect)*180/PI))),'Golden hour':()=>({a:-2.25,e:.13,d:fit(1800+X()),x:0,y:690+X()/2,z:0,pre:golden}),'Lobby':()=>({walk:1}),'Observation deck':()=>({walk:86})};
  const to=v=>{v=Object.assign({},C,{fov:32},v);F0=v.fov;zq=0;v.a=C.a+Math.atan2(Math.sin(v.a-C.a),Math.cos(v.a-C.a));if(still||!first)fly={s:Object.assign({},C),v,t:still?1:0};else Object.assign(C,v)};
  let first=true,lift=0;
  /* zoom by exp(z): move closer until just outside the walls, then narrow the lens; out is the reverse. Indoors only the lens changes */
  function zoomBy(z){if(walking){W.fov=clamp(W.fov*Math.exp(-z),14,80);return}const near=S.open?110:330;fly=null;if(z>0){const d=Math.max(Math.min(C.d,near),C.d*Math.exp(-z)),r=z-Math.log(C.d/d);C.d=d;if(r>1e-6)C.fov=clamp(C.fov*Math.exp(-r),2.5,F0)}else{const v=Math.min(F0,C.fov*Math.exp(-z)),r=-z-Math.log(v/C.fov);C.fov=v;if(r>1e-6)C.d=Math.min(U.sat.value?45000:14000,C.d*Math.exp(r))}}
  function place(){
    if(walking){cam.fov=W.fov;cam.near=.4;cam.position.set(W.x,Z(W.f)+5.6,-W.y);cam.lookAt(W.x+Math.cos(W.a)*Math.cos(W.e),Z(W.f)+5.6+Math.sin(W.e),-W.y-Math.sin(W.a)*Math.cos(W.e));sc.fog.near=W.f==86?0:210;sc.fog.far=WX[S.wx].vis}
    else{const c=Math.cos(C.e);cam.fov=C.fov;cam.near=clamp(C.d*.02,1,40);const px=C.x+C.d*c*Math.cos(C.a),pz=C.z-C.d*c*Math.sin(C.a),py=Math.max(5,C.y+C.d*Math.sin(C.e));let h=0;const m_=py<60?2:18;if(city.visible)for(const [u,w] of[[0,0],[m_,0],[-m_,0],[0,m_],[0,-m_]]){const z=roofAt(px+u,-pz+w);if(z&&z+14>py)h=Math.max(h,z+14-py)}lift+=(h-lift)*(still||!first&&!fly&&lift==0&&h>200?1:.14);if(h==0&&lift<.05)lift=0;cam.position.set(px,py+lift,pz);cam.lookAt(C.x,C.y,C.z);sc.fog.near=C.d*.8;sc.fog.far=WX[S.wx].vis;if(U.dark.value){sc.fog.near=C.d+500;sc.fog.far=2500}}
    cam.far=U.sat.value?3.4e5:7e4;cam.updateProjectionMatrix();sky.position.copy(cam.position)}
  /* a fixed eye that matches a photograph: x, y, z in feet, compass heading, pitch, roll and height of view in degrees.
     rise is how far the lens was shifted to keep upright lines upright, in half picture heights */
  let fixed=null;const fix=p=>{fixed=p;fly=null;if(p){lift=0;C.fov=32}};
  function placeFixed(){const p=fixed,h=p.head*PI/180-EARTH.turn,e=p.pitch*PI/180;cam.fov=p.fov;cam.near=walking?.4:p.near||2;cam.position.set(p.x,p.z,-p.y);cam.lookAt(p.x+Math.sin(h)*Math.cos(e),p.z+Math.sin(e),-p.y-Math.cos(h)*Math.cos(e));if(p.roll)cam.rotateZ(p.roll*PI/180);sc.fog.near=walking?0:2500;sc.fog.far=WX[S.wx].vis;cam.updateProjectionMatrix();if(p.rise){cam.projectionMatrix.elements[9]+=p.rise;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()}sky.position.copy(cam.position)}
  /* where the eye is and what it faces, in model feet; for the Street View and Google Earth links */
  const pose=()=>{const w=walking,a=w?W.a:C.a+PI;return{walking:w,f:w?W.f:null,x:cam.position.x,y:-cam.position.z,z:cam.position.y,dx:Math.cos(a),dy:Math.sin(a),pitch:(w?W.e:-C.e)*180/PI,fov:cam.fov,wide:2*Math.atan(half()*cam.aspect)*180/PI,tx:C.x,ty:-C.z,tz:C.y,d:C.d}};
  /* lowest camera angle, from the current side, with a clear line over the city to height z */
  const clearE=(z,d)=>{for(let e=.16;e<1.2;e+=.06){let ok=1;for(let k=.04;k<=1&&ok;k+=.02){const h=k*d*Math.cos(e),x=h*Math.cos(C.a),y=h*Math.sin(C.a);if((Math.abs(x)>225||Math.abs(y)>110)&&roofAt(x,y)+15>z+k*d*Math.sin(e))ok=0}if(ok)return e}return 1.2};
  function focus(){const s=S.sel;if(!s)return to(VW.Corner());if(s.c!=null){const c=CARS[s.c];return to({x:c.x,z:-c.y,y:c.z,d:900,e:.15})}
    const f=s.f;if(f==1&&!S.open)return to(VW.Entrance());to(S.open&&!S.expl?{x:0,z:0,y:Z(f),e:.95,d:fit(Math.max(210,tierOf(Math.min(f,85)).poly.reduce((a,p)=>Math.max(a,p[0]),0)*2/Math.max(.7,cam.aspect))*1.12),a:-1.15}:{x:0,z:0,y:Z(f)+shift(Z(f)+1),d:Math.min(Math.max(C.d,900),1500),e:clearE(Z(f),Math.min(Math.max(C.d,900),1500))})}
  function walk(f){fly=null;walking=true;W.f=f;Object.assign(W,{x:0,y:0,a:0,e:0,b:0,fov:68});zq=0;apply();const s=room&&room.userData.start;if(s){Object.assign(W,{e:0},s);unstick()}}
  const leave=()=>{walking=false;apply();focus()};
  const blocked=(x,y)=>{const u=room&&room.userData;if(!u)return true;if(u.poly&&[[2.9,0],[-2.9,0],[0,2.9],[0,-2.9]].some(([a,b])=>!inside(x+a,y+b,u.poly)))return true;if(u.walk&&!u.walk.some(r=>x>r[0]&&x<r[2]&&y>r[1]&&y<r[3]))return true;return u.solid.some(r=>x>r[0]-1&&x<r[2]+1&&y>r[1]-1&&y<r[3]+1)};
  /* start in clear space: spiral out from the wished-for spot */
  const unstick=()=>{const x=W.x,y=W.y;for(let i=0;i<900&&blocked(W.x,W.y);i++){const a=i*2.4,r=Math.sqrt(i)*1.1;W.x=x+Math.cos(a)*r;W.y=y+Math.sin(a)*r}};
  /* on the deck, step to a clear spot at the parapet on the side that faces a point, and look at it */
  function deckLook(tx,ty,tz=700,fov=60){const l=Math.hypot(tx,ty)||1,dx=tx/l,dy=ty/l,r=Math.min(64.9/Math.max(1e-6,Math.abs(dx)),39/Math.max(1e-6,Math.abs(dy))),x0=clamp(dx*r,-64.9,64.9),y0=clamp(dy*r,-39,39),side=Math.abs(Math.abs(x0)-64.9)<.01,u=room&&room.userData||{};let best=null;
    const near=[...(u.ppl||[]).map(p=>[p.x,p.y]),...(u.solid||[]).map(q=>[(q[0]+q[2])/2,(q[1]+q[3])/2])];
    for(let i=-15;i<=15;i++){const x=side?x0:clamp(x0+i*2,-62,62),y=side?clamp(y0+i*2,-36,36):y0;if(blocked(x,y))continue;const d=near.reduce((m,[a,b])=>Math.min(m,Math.hypot(a-x,b-y)),9),s=Math.min(d,5)-Math.abs(i)*.09;if(!best||s>best.s)best={s,x,y}}
    if(best){W.x=best.x;W.y=best.y}else{W.x=x0;W.y=y0;unstick()}W.a=Math.atan2(ty-W.y,tx-W.x);W.e=clamp(Math.atan2(tz-Z(86)-5.6,Math.hypot(tx-W.x,ty-W.y)),-1,.4);W.fov=fov;W.vf=W.vr=0}
  /* a point in model feet on the stage, in page pixels; null when it is behind the eye */
  const pj=new T.Vector3();const project=(x,y,z)=>{pj.set(x,z,-y).applyMatrix4(cam.matrixWorldInverse);if(pj.z>-2)return null;pj.applyMatrix4(cam.projectionMatrix);return[(pj.x+1)/2*cv.clientWidth,(1-pj.y)/2*cv.clientHeight]};
  /* is there a clear line from the eye to a point? Roofs and the tower itself get in the way */
  function clearLine(x,y,z){const p=cam.position,x0=p.x,y0=-p.z,z0=p.y,l=Math.hypot(x-x0,y-y0),deck=walking&&W.f==86;
    if(deck){const t=[];for(const [a,b,h] of[[x0,x-x0,43],[y0,y-y0,31]]){const u=(-h-a)/(b||1e-6),v=(h-a)/(b||1e-6);t.push([Math.min(u,v),Math.max(u,v)])}const a=Math.max(t[0][0],t[1][0],0),b=Math.min(t[0][1],t[1][1]);if(a<b)return false}
    for(let d=deck?150:40;d<l-170;d+=clamp(d*.02,45,140)){const k=d/l,h=roofAt(x0+(x-x0)*k,y0+(y-y0)*k);if(h&&h>z0+(z-z0)*k+4)return false}return true}
  const go=(f,r)=>{const nx=W.x+Math.cos(W.a)*f+Math.sin(W.a)*r,ny=W.y+Math.sin(W.a)*f-Math.cos(W.a)*r;if(!blocked(nx,W.y))W.x=nx;if(!blocked(W.x,ny))W.y=ny};
  const goView=k=>{const w=VW[k]();if(!w.walk&&walking){walking=false;S.sel=null;sync();info()}if(w.walk){S.open=false;S.expl=S.sect=0;if(!real())S.mode='stone';S.sel={f:w.walk};walk(w.walk);if(w.walk==86)deckLook(-60,-9000,1450,68);sync();info()}else{if(w.pre)w.pre();delete w.pre;if(S.mode=='sat'&&/^(Street|Entrance)$/.test(k)){toSky();sync();light(true)}to(w)}};      // pictures from the air have nothing to show at eye level
  const ptr=new Map();let gap=0,moved=0;
  cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY]);gap=0;moved=0;fly=null});
  cv.addEventListener('pointermove',e=>{const p=ptr.get(e.pointerId);if(!p){hover(e);return}const dx=e.clientX-p[0],dy=e.clientY-p[1];moved+=Math.abs(dx)+Math.abs(dy);ptr.set(e.pointerId,[e.clientX,e.clientY]);$('tag').style.display='none';
    if(walking){if(ptr.size==2){go(-dy*.05,dx*.03);return}const l=.004*Math.min(1,W.fov/68);W.a+=dx*l;W.e=clamp(W.e+dy*l,-1.3,1.3);return}
    const pan=(dx,dy)=>{const k=C.d*2*half()/cv.clientHeight,s=Math.sin(C.e);C.x+=k*dx*-Math.sin(C.a)*-1;C.z+=k*dx*Math.cos(C.a);C.y+=k*dy*Math.cos(C.e);C.x-=k*dy*s*Math.cos(C.a);C.z+=k*dy*s*Math.sin(C.a)};
    if(ptr.size==2){const [a,b]=[...ptr.values()],g=Math.hypot(a[0]-b[0],a[1]-b[1]);if(gap)C.d*=gap/g;gap=g;pan(dx/2,dy/2)}else if(e.buttons&2||e.shiftKey)pan(dx,dy);else{const l=.005*Math.min(1,C.fov/F0);C.a-=dx*l;C.e=clamp(C.e+dy*l,-1.2,1.54)}
    C.d=clamp(C.d,40,14000)});
  const ray=new T.Raycaster(),mp=new T.Vector2();
  function hit(e){const r=cv.getBoundingClientRect();mp.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);ray.setFromCamera(mp,cam);
    const ok=h=>h.point.y<=cutF.constant+.1&&h.point.z>=-cutS.constant;
    if(lifts.visible){const h=ray.intersectObject(lifts).find(ok);if(h)return{c:h.instanceId}}
    const h=ray.intersectObjects(B.vol).filter(ok)[0],k=mg.visible?ray.intersectObjects(mastM)[0]:null;
    if(k&&(!h||k.distance<h.distance))return{f:86};return h?{f:h.object.userData.t.f0+h.instanceId}:null}
  let hv=0;function hover(e){if(walking||e.pointerType=='touch'||performance.now()-hv<60)return;hv=performance.now();const h=hit(e),t=$('tag');if(!h){t.style.display='none';return}const r=cv.getBoundingClientRect();t.textContent=h.c!=null?'Elevator '+CARS[h.c].id:h.f==86?'86th floor deck and mast':`Floor ${h.f}: ${nf(MET[S.metric].g(FL[h.f]))} ${MET[S.metric].u}`;t.style.display='block';t.style.left=Math.min(e.clientX-r.left+14,r.width-190)+'px';t.style.top=e.clientY-r.top+14+'px'}
  cv.addEventListener('pointerleave',()=>$('tag').style.display='none');
  cv.addEventListener('pointerup',e=>{ptr.delete(e.pointerId);gap=0;if(moved<6&&!walking&&e.button==0){const h=hit(e);if(h)select(h,false)}});cv.addEventListener('pointercancel',e=>ptr.delete(e.pointerId));
  cv.addEventListener('wheel',e=>{e.preventDefault();fly=null;if(walking)go(clamp(-e.deltaY*.02,-3,3),0);else zoomBy(clamp(-e.deltaY*.001,-.5,.5))},{passive:false});cv.addEventListener('contextmenu',e=>e.preventDefault());
  addEventListener('keydown',e=>{if(e.target.matches('input,select'))return;keys[e.key.toLowerCase()]=1;if(walking&&e.key.startsWith('Arrow'))e.preventDefault();if(e.key=='Escape'&&walking)leaveUI()});addEventListener('keyup',e=>delete keys[e.key.toLowerCase()]);addEventListener('blur',()=>{for(const k in keys)delete keys[k]});
  const ro=new ResizeObserver(()=>{const w=$('stage').clientWidth;size();if(first&&w){to(VW.Corner());first=false}});ro.observe($('stage'));
  let sf=0,sunB=0,sunL=null;
  function frame(dt){
    if(zh)zq+=zh*dt*1.1;if(Math.abs(zq)>1e-4){const z=still?zq:zq*(1-Math.exp(-dt*11));zq-=z;zoomBy(z)}
    if(fly){fly.t=Math.min(1,fly.t+dt/1.1);const k=fly.t*fly.t*(3-2*fly.t);for(const q in C)C[q]=fly.s[q]+(fly.v[q]-fly.s[q])*k;if(fly.t==1)fly=null}
    if(walking){const f=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0),r=(keys.d?1:0)-(keys.a?1:0);W.a+=((keys.arrowleft?1:0)-(keys.arrowright?1:0))*dt*1.6;const v=(keys.shift?16:7)*dt,k=1-Math.exp(-dt*9);W.vf=(W.vf||0)+(f*v-(W.vf||0))*k;W.vr=(W.vr||0)+(r*v-(W.vr||0))*k;if(Math.abs(W.vf)+Math.abs(W.vr)>1e-4)go(W.vf,W.vr);stepWalkers(S.speed?dt:0)}
    if(lifts.visible)moveCars();if(city.visible&&S.speed&&!still)moveAutos(dt);beacon.visible=U.night.value>.3&&(still||performance.now()%1600<800);
    U.t.value+=dt;light();if(street()!=aimed&&!walking)aim();const mv=street()&&q>0&&city.visible&&!walking;if(autos[0].castShadow!=mv){for(const o of[...autos,folkO])o.castShadow=mv;R.shadowMap.needsUpdate=true}if(mv&&S.speed&&++sf%[9,5,2][q]==0)R.shadowMap.needsUpdate=true;
    const cf=S.open&&!walking&&S.sel&&S.sel.f&&!S.expl;if(cf){m.walk.color.set(0x4d4a46);m.ground.color.set(0x57585a);m.slab.color.set(0x77726a);if(sun.intensity!=sunL)sunB=sun.intensity;sun.intensity=sunL=sunB*.62}else if(sunL!=null){if(sun.intensity==sunL)sun.intensity=sunB;sunL=null;light(true)}
    place();if(fixed)placeFixed();pp_lod();inTone();if(walking){const o=W.f==86,n=U.night.value;IU.uHm.value=o?1:.1;IU.uSn.value=o?now.lie:0;hemi.intensity=.16*(1-n)+.03;hemi.color.copy(U.top.value).lerp(new T.Color(1,1,1),.45);hemi.groundColor.set(0x8a8278);m.stone.envMapIntensity=.8;mP.envMapIntensity=o?.9:.04;mI.envMapIntensity=o?.8:0;floorMirror()}else IU.uHm.value=1;rainM.uniforms.c.value.copy(cam.position);R.info.reset();
    /* the tower above cannot be seen from the lobby */
    if(walking&&W.f==1&&!R.shadowMap.needsUpdate)hidden([...tiers.filter((g,i)=>D.tiers[i]!=tierOf(1)),mg],()=>draw(dt));else draw(dt);pace(dt)}
  moveCars();moveAutos(0);
  return{air:()=>now,project,clearLine,deckLook,settle:()=>{if(blocked(W.x,W.y))unstick()},fly:v=>to(v),where:()=>cam.position,zoom:z=>{zq+=z},hold:v=>{zh=v},lens:()=>walking?W.fov:C.fov,apply,paint,light,frame,focus,walk,leave,view:goView,room:()=>room,roofAt,views:Object.keys(VW),sees:()=>!!AER.near,setQ:()=>{q=S.q=='auto'?q:+S.q;size();aerial()},quality:()=>q,aerial,aerialReady:()=>aerOk,fix,fixed:()=>fixed,pose,gpu,buildings:nB,traffic:()=>veh.map(c=>({x:c.p[0],y:c.p[1],v:c.v,seg:c.s.i*8+c.ln,t:c.t,len:LEN[c.k],w:c.s.w,name:c.s.name})),keys,cam:C,walker:W,info:()=>R.info.render}
}

