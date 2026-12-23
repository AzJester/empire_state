  const mix=(o,a,b,t)=>o.copy(C3(a)).lerp(C3(b),clamp(t,0,1));
  /* weather in view. It eases from one state to the next; dragging the clock or picking from the menu changes it at once */
  const now={cov:.4,grey:0,wet:0,rain:0,snow:0,vis:32000,lie:0,fall:.05};let wxK='',wxM=-1,solved='',P=null,last5=0;
  function weather(dt){const W=WX[S.wx],E=ENV,auto=S.wxAuto,K=auto+S.date+(auto?'':S.wx),jumped=K!=wxK||Math.abs(S.min-wxM)>25&&Math.abs(S.min-wxM)<1415;wxK=K;wxM=S.min;
    const g={cov:auto?clamp(.06+.86*E.cloud,.08,1):W.cov,grey:auto?Math.max(W.grey*(W.rain||W.snow?1:0),.92*clamp((E.cloud-.62)/.34,0,1)):W.grey,wet:W.wet,rain:W.rain||0,snow:W.snow||0,vis:W.vis,fall:clamp((E.precip||.05)/.12,.18,1)};let ch=0;
    for(const k in g){const d=g[k]-now[k],e=jumped?1:1-Math.exp(-dt/(k=='wet'?5:2.2));now[k]=Math.abs(d)<(k=='vis'?60:.004)?g[k]:now[k]+d*e;ch+=Math.abs(now[k]-last5[k]||0)/(k=='vis'?20000:1)}
    now.lie=jumped?g.snow*.9:clamp(now.lie+(g.snow?dt/40:E.To>34?-dt/60:-dt/400),0,.95);
    const a=(E.windDir+180)*PI/180-GRID,s=E.wind*1.47,wx=Math.sin(a)*s,wz=-Math.cos(a)*s;rainM.uniforms.w.value.set(wx*.8,0,wz*.8);snowM.uniforms.w.value.set(wx*.7,0,wz*.7);snowM.uniforms.h.value=PH/Math.tan(cam.fov*PI/360)*.5;
    if(S.speed&&!still){ATM[16]+=wx*dt*Math.min(S.speed,10)*2.4/5600;ATM[18]+=wz*dt*Math.min(S.speed,10)*2.4/5600}ATM[19]=U.dark.value?0:now.lie;
    rain.geometry.setDrawRange(0,2*Math.round(RN*now.fall*now.rain));snow.geometry.setDrawRange(0,Math.round(RN*(.35+.65*now.fall)*now.snow));return jumped||ch>.012}
  /* with the clock stopped, still refresh vehicle detail and count when the view or hour changes */
  const seenAt=new T.Vector3(1e9,0,0);let seenH=-1;function parked(){if(S.speed&&!still||!city.visible||cam.position.distanceTo(seenAt)<60&&Math.abs(S.min-seenH)<15)return;seenAt.copy(cam.position);seenH=S.min;moveAutos(0);if(street())R.shadowMap.needsUpdate=true}
  let tw_=0;function light(force){parked();if(folkO)folkO.visible=walking||cam.position.y<1600&&Math.hypot(cam.position.x,cam.position.z)<3200;const moved=weather(clamp(U.t.value-tw_,0,.2));tw_=U.t.value;if(moved)last5=Object.assign({},now);force=force||moved;
    const a=sunAt(S.min),e=a.el*180/PI,az=a.az-GRID,d=new T.Vector3(Math.sin(az)*Math.cos(a.el),Math.sin(a.el),-Math.cos(az)*Math.cos(a.el)),xr=S.mode=='xray'&&!walking&&!S.open,n=xr?0:clamp((3-e)/6,0,1),dk=xr?0:clamp((-e-3)/8,0,1),W=now,h=S.min/60;
    U.deep.value=dk;m.car.depthTest=!xr;m.line.opacity=m.core.opacity=xr?.011:.05;if(xr){m.steel.opacity=.05;m.ghost.opacity=.028}
    U.night.value=n;U.lit.value=clamp(.1+.36*Math.exp(-((h-15.5)**2)/24)+.12*Math.exp(-((h-8)**2)/6),.1,.5)*(offDay(dayNum())?.7:1);const L=LIGHTS[S.lights];U.c0.value.copy(C3(L[0]));U.c1.value.copy(C3(L[1]));m.mast.emissive.copy(C3(L[2])).multiplyScalar(n*.26);m.mglass.emissive.copy(C3(L[2])).lerp(C3('#fff0d0'),.35);m.mglass.emissiveIntensity=n*.95;m.bulb.emissiveIntensity=n*14;
    if(!force&&Math.abs(a.el-lastEl)<(a.el<.07&&a.el>-.21?.003:.006)&&Math.abs(a.az-lastAz)<.01)return;lastEl=a.el;lastAz=a.az;
    const low=clamp((14-e)/16,0,1),x=S.mode=='xray'&&!walking&&!S.open;U.dark.value=x?1:0;U.cloud.value=x?0:W.cov;U.grey.value=x?0:W.grey;U.wet.value=x?0:W.wet;U.rain.value=W.rain;rain.visible=W.rain>.02&&!x&&!walking;snow.visible=W.snow>.02&&!x&&!walking;rainM.uniforms.a.value=.75*(1-n)+.12;
    U.sund.value.copy(d);const gy=x?0:W.grey,bM=x?.004:clamp(.003*42000/W.vis,.0028,.02),sk=a.el.toFixed(3)+'|'+bM.toFixed(4),dl=Math.max(0,Math.sin(a.el+.06)),gv=Math.max(.75*dl,.2*Math.exp(.42*Math.min(e,0)))*(x?0:1),lum=c=>c[0]*.3+c[1]*.6+c[2]*.1;if(sk!=solved){solved=sk;P=AIR.solve(a.el,bM)}
    /* air color at the horizon in three directions, gray under cloud, warm from the city's own light at night */
    P.h.forEach((c,i)=>{const cl=1-.25*W.cov,l=lum(c),g=gv*[.975,1,1.03][0];for(let k=0;k<3;k++){const w=c[k]*cl+l*(1-cl);ATM[i*4+k]=x?[.012,.016,.022][k]:w*(1-gy)+gv*[.975,1,1.03][k]*gy+dk*[.021,.0175,.018][k]*(1+.8*W.cov)}});
    ATM[3]=x?0:W.cov;ATM[12]=d.x;ATM[13]=d.y;ATM[14]=d.z;ATM[17]=x||n>.9||gy>.5?0:.68*Math.min(1,W.cov*3)*clamp((e-1)/6,0,1);
    const cw=W.cov*.35;U.top.value.setRGB(...P.top.map((v,k)=>(v*(1-cw)+lum(P.mean)*1.1*cw)*(1-gy)+gv*1.5*gy+dk*[.0045,.0055,.009][k]));U.hor.value.setRGB(...P.mean.map((v,k)=>(v*(1-cw)+lum(P.mean)*1.15*cw)*(1-gy)+gv*gy+dk*[.024,.017,.013][k]));sc.fog.color.setRGB(ATM[4],ATM[5],ATM[6]);
    sun.color.setRGB(...P.sun);skyM.uniforms.sunc.value.copy(sun.color).multiplyScalar(I0);sun.intensity=I0*clamp((e+.8)/1.6,0,1)*(1-.97*gy)*(x?.6:1);U.day.value=(1-dk)*(1-.35*gy);
    if(e<-.7||sun.intensity<.02){d.set(.4,.8,.45).normalize();sun.color.copy(C3('#8fa6d8'));sun.intensity=.002+.02*dk*(1-.7*gy)}if(x){d.set(-.45,.7,.55).normalize();sun.color.setRGB(1,.96,.92);sun.intensity=.9}
    {const l=c=>c.map(v=>v/Math.max(1e-4,lum(c))),a=l(P.sun),b=l(P.mean),k=(1-gy)*(1-n)*.42*clamp((e+2)/12,0,1),z=(1-gy)*(1-n),w=a.map((v,i)=>Math.pow(Math.max(.2,v*.85+b[i]*.15),-k));PX.out.uniforms.wb.value.set(w[0]*(1+.01*z),Math.min(w[1],Math.sqrt(w[0]*w[2]))*(1-.035*z),w[2]*(1+.015*z))}
    hemi.intensity=.22+.13*(1-dk);hemi.color.copy(U.top.value).lerp(U.hor.value,.6);{const c=hemi.color,l=c.r*.3+c.g*.6+c.b*.1;c.lerp(col.setRGB(l*1.04,l,l*.95),.62*clamp((e+1)/8,0,1))}if(x){hemi.intensity=.5;hemi.color.setRGB(.5,.56,.66)}m.city.envMapIntensity=1;
    indoor();sun.userData.d=d;aim();season();job=x?0:job||12;if(!env&&!x)cubeStep(12);if(x)sc.environment=env?env.texture:null;
    m.walk.color.copy(C3(x?'#2b2e33':'#c9c0b0'));m.ground.color.copy(C3(x?'#17191c':'#dddddd'));water.visible=!x;names.visible=S.mode!='stone'&&!walking}
  /* indoors the ceiling lamps, not the sky, set the level */
  function indoor(){const w=walking;if(w){hemi.color.copy(C3('#fff1dc'));hemi.groundColor.copy(C3('#e6dccd'));hemi.intensity=.62}else{const b=.5*Math.max(0,ATM[13])*(1-U.night.value)*(1-U.grey.value);hemi.groundColor.copy(U.hor.value).multiplyScalar(.45);hemi.groundColor.r+=b*1.12;hemi.groundColor.g+=b*.97;hemi.groundColor.b+=b*.76}for(const k of['slab','wall','stone','steel','desk','person'])m[k].envMapIntensity=w?.12:1}
  function aim(){const d=sun.userData.d;if(!d)return;const near=walking||cutF.constant<9e4,f=S.sel&&S.sel.f,r=near?270:street()?560:1050,y=near?Z(Math.min(f||1,86)):street()?300:560;
    for(const [s,r1,y1] of[[sun,r,y],[sun2,6500,300]]){s.target.position.set(0,y1,0);s.position.copy(d).multiplyScalar(r1>3000?14000:3000).add(s.target.position);s.target.updateMatrixWorld();const c=s.shadow.camera;c.left=c.bottom=-r1;c.right=c.top=r1;c.near=100;c.far=r1>3000?28000:6500;c.updateProjectionMatrix()}aimed=street();sun2.shadow.needsUpdate=true;R.shadowMap.needsUpdate=true}
  sun2.shadow.autoUpdate=false;let aimed=false;const street=()=>C.d<700&&C.y<420;

