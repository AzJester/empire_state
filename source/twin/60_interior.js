  await say('Lobby, offices and deck',.86);
  /* ----- one furnished floor: the pieces live in 61_kit, 62_lobby, 63_office and 64_deck ----- */
  let room=null;
  function furnish(f){
    if(room){sc.remove(room);room.traverse(o=>{if(o.geometry&&o.geometry!=unit&&!o.geometry.userData.keep)o.geometry.dispose()})}room=null;IU.uMK.value=0;
    if(!f||f>86||f==86&&!walking)return;const g=new T.Group();g.userData={f,solid:[],crowd:[],walkers:[],gloss:false};IU.uFz.value=Z(f);IU.uOut.value=f==86?1:0;
    f==86?deckFloor(g):f==1?lobbyFloor(g):officeFloor(g,f);sc.add(g);room=g;people();inTone()}
  /* how many of the figures are present: the floor's own head count */
  function people(){if(!room)return;const f=room.userData.f,n=f==86?Math.round(visitors(S.min/60)*.12*(ENV.precip>0?.4:1)*(ENV.To<25||ENV.wind>25?.6:1)):f==1?Math.round(18+(FL[1].ppl||0)*.9+70*occ(S.min/60)):FL[f].ppl||0;
    for(const o of room.userData.crowd){const L=o.userData.L;let k=0;while(k<L.length&&L[k].ord<n)k++;o.count=S.on.fit?k:0}}
  /* lamp level follows the floor's lighting; daylight follows the sky */
  function inTone(){if(!room)return;const f=room.userData.f,l=f>85?0:f==1?1:FL[f].lit;IU.uEl.value=(f==1?1:l<.01?.03:Math.min(1,.2+l))*(walking?(f==1?1:.78):.55);
    /* daylight: the sky's own tint, eased toward neutral, at a level set by sun height */
    const c=IU.uDc.value.copy(U.hor.value).lerp(U.top.value,.3),l_=Math.max(1e-4,c.r*.3+c.g*.6+c.b*.1),k=.5/l_;c.setRGB(c.r*k*.6+.2,c.g*k*.6+.2,c.b*k*.6+.2).multiplyScalar(U.day.value*(f==86?1:1.7)*clamp(.45+1.1*U.sund.value.y,.3,1.15));mPane.uniforms.uG.value=walking?U.day.value*2.3:0;c.r+=.012*U.night.value;c.g+=.009*U.night.value;c.b+=.008*U.night.value;if(!walking)c.multiplyScalar(.6)}
  /* walkers follow closed or back-and-forth paths */
  function stepWalkers(dt){if(!room||still)return;for(const o of room.userData.crowd){let ch=false;const L=o.userData.L;for(let i=0;i<o.count;i++){const p=L[i];if(!p.path)continue;ch=true;p.t+=p.v*dt;let d=((p.t%p.len)+p.len)%p.len,P=p.path;for(let j=0;j<P.length;j++){const a=P[j],b=P[(j+1)%P.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(d<=l||j==P.length-1){const k=l?d/l:0;p.x=a[0]+(b[0]-a[0])*k;p.y=a[1]+(b[1]-a[1])*k;const w=yaw(b[0]-a[0],b[1]-a[1]);p.r+=Math.atan2(Math.sin(w-p.r),Math.cos(w-p.r))*Math.min(1,dt*5);break}d-=l}setFig(o,i,p)}if(ch)o.instanceMatrix.needsUpdate=true}}
  const walker=(path,sd,ord,z)=>{let len=0;path.forEach((a,i)=>{const b=path[(i+1)%path.length];len+=Math.hypot(b[0]-a[0],b[1]-a[1])});return{path,len,t:hash(sd*9.1)*len,v:3.4+hash(sd)*1.4,sd,ord,x:path[0][0],y:path[0][1],z,r:0,pose:'walk'}};
