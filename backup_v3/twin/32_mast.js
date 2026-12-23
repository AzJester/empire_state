  /* ----- mast: heights from the 1931 article (D.mast); form, wings and antenna from photographs ----- */
  const mg=new T.Group();sc.add(mg);const mastM=[];const addM=o=>{o.castShadow=o.receiveShadow=true;mg.add(o);mastM.push(o);return o};
  /* thin round bars between two points, three.js axes */
  const rods=(l,mt,sides=5,sh=false)=>{const o=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,sides,1),mt,Math.max(1,l.length)),a=new T.Vector3(),b=new T.Vector3(),d=new T.Vector3(),qq=new T.Quaternion();o.count=l.length;
    l.forEach(([p,q,r],i)=>{a.set(...p);b.set(...q);d.subVectors(b,a);const L=d.length()||1e-3;d.divideScalar(L);qq.setFromUnitVectors(Y,d);o.setMatrixAt(i,M4.compose(a.add(b).multiplyScalar(.5),qq,S3.set(r,L,r)))});o.frustumCulled=false;o.castShadow=sh;o.receiveShadow=true;return o};
  const tri=(p,mt,uv)=>{const g=geo(p,uv||Array(p.length/3*2).fill(0));g.computeVertexNormals();return new T.Mesh(g,mt)};
  const box3=(w,h,d,x,y,z,mt)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),mt);o.position.set(x,y,z);return o};
  /* glass wall in feet: panes w wide, h high; kind 0 lights from inside, 1 stays dark, 2 is an occupied room */
  const curtain=(p,q,y0,y1,w,h,kind,l)=>{const L=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.max(1,Math.round(L/w)),k=kind*10,r=Math.max(1,Math.round((y1-y0)/h)),A=[p[0],y0,p[1]],E=[q[0],y0,q[1]],C_=[q[0],y1,q[1]],G_=[p[0],y1,p[1]];l.p.push(...A,...E,...C_,...A,...C_,...G_);l.u.push(k,0,k+n,0,k+n,r,k,0,k+n,r,k,r)};
  const gl={p:[],u:[]};
  for(const [n,k,d,z0,z1] of D.mast)if(k[0]=='b'&&n!='Shaft'){const x=d[2]||0,H=z1-z0,low=z0<1062;
    addM(box3(d[0]-.8,H,d[1]-.8,x,(z0+z1)/2,0,low?m.slab:m.span));const a=d[0]/2,b=d[1]/2,g0=z0+(low?2.2:.3),g1=z1-(low?2.6:2.7),c=[[x-a,-b],[x+a,-b],[x+a,b],[x-a,b]];
    c.forEach((p,i)=>{const q=c[(i+1)%4];curtain(q,p,g0,g1,low?4.2:3,low?7.2:5,low?2:1,gl)});
    mg.add(box3(d[0]+.5,z1-g1,d[1]+.5,x,(z1+g1)/2,0,m.mast),box3(d[0]+1.1,.5,d[1]+1.1,x,z1-.25,0,m.mast));if(low)mg.add(box3(d[0]+.3,2.2,d[1]+.3,x,z0+1.1,0,m.mast))}
  /* shaft, 1092 to 1212 ft: round, four pleated glass bays of 6 by 20 panes (480 windows in all), silver corners between them */
  const SR=17.3,half_=Math.asin(6.9/SR),Z0=1092,Z1=1212.4;
  addM(new T.Mesh(new T.CylinderGeometry(14.6,14.6,Z1-Z0,16),m.span)).position.y=(Z0+Z1)/2;
  {const p=[],wl=[];for(let i=0;i<4;i++){const c=i*PI/2,rot=([u,r])=>[Math.cos(c)*r-Math.sin(c)*u,Math.sin(c)*r+Math.cos(c)*u];
      for(let k=0;k<3;k++){const u0=-6.6+k*4.4,A=rot([u0,15.2]),E=rot([u0+2.2,16.9]),C_=rot([u0+4.4,15.2]);for(const [a,b] of[[A,E],[E,C_]]){const j=gl.p.length;curtain(b,a,Z0,Z1,9,6.02,0,gl);const v=k*2+(a==A?0:1)+i*7;for(let t=j/3*2;t<gl.u.length;t+=2)gl.u[t]=gl.u[t]?.999:.001}wl.push([[...[A[0],Z0,A[1]]],[A[0],Z1,A[1]],.22])}
      for(const s of[-1,1]){const a=rot([s*6.75,15]),b=rot([s*6.75,17.1]);wl.push([[a[0],Z0,a[1]],[a[0],Z1,a[1]],.4],[[b[0],Z0,b[1]],[b[0],Z1,b[1]],.42])}
      const a0=c+half_,a1=c+PI/2-half_,n=6;for(let k=0;k<n;k++){const f=t=>{const a=a0+(a1-a0)*t,r=SR+(Math.abs(t-.5)<.34?.7:0);return[Math.cos(a)*r,Math.sin(a)*r]},q0=f(k/n),q1=f((k+1)/n);p.push(q0[0],Z0,q0[1],q0[0],Z1,q0[1],q1[0],Z1,q1[1],q0[0],Z0,q0[1],q1[0],Z1,q1[1],q1[0],Z0,q1[1])}}
    addM(tri(p,m.mast)).material.side=2;mg.add(rods(wl,m.metal,6))}
  /* three overlapping stepped wings at each corner */
  {const p=[],T3=(a,b,c)=>p.push(...a,...b,...c),Q4=(a,b,c,d)=>{T3(a,b,c);T3(a,c,d)};
    for(let i=0;i<4;i++){const c=PI/4+i*PI/2,ca=Math.cos(c),sa=Math.sin(c),at_=(r,w,y)=>[ca*r-sa*w,y,sa*r+ca*w];
      for(const [ro,w,top] of[[24.6,5.4,1153],[28.4,4.4,1131],[32,3.5,1110]]){const ri=15.5,pl=[[ri,w],[ro-2.4,w*.8],[ro-.5,w*.34],[ro,0],[ro-.5,-w*.34],[ro-2.4,-w*.8],[ri,-w]],hy=[top-1,top-3.4,top-.8,top,top-.8,top-3.4,top-1],taper=(r,y)=>r-(y-Z0)*.028*(r-ri)/8;
        const lo=pl.map(([r,u])=>at_(r+.9,u*1.06,Z0-.2)),hi=pl.map(([r,u],j)=>at_(taper(r,hy[j]),u*.9,hy[j]));for(let j=0;j+1<pl.length;j++)Q4(lo[j],lo[j+1],hi[j+1],hi[j]);const cc=at_(ri,0,top+1.5);for(let j=0;j+1<pl.length;j++)T3(hi[j],hi[j+1],cc)}}
    addM(tri(p,m.mast))}
  /* enclosed observation level, bands above it, and the drum with the outside gallery */
  const lathe=(pts,mt,seg=64)=>new T.Mesh(new T.LatheGeometry(pts.map(q=>new T.Vector2(...q)),seg),mt);
  addM(lathe([[15,1210.6],[18.3,1211],[18.5,1212.2],[18.5,1213.2],[17.7,1213.6],[17.7,1214.2]],m.mast));
  for(let i=0;i<28;i++){const a=i/28*2*PI,b=(i+1)/28*2*PI,r=17.3;curtain([Math.cos(b)*r,Math.sin(b)*r],[Math.cos(a)*r,Math.sin(a)*r],1214,1221.4,9,9,2,gl)}
  addM(new T.Mesh(new T.CylinderGeometry(16.4,16.4,12,32),m.span)).position.y=1217;
  addM(lathe([[17.4,1221.2],[18.4,1221.6],[18.4,1223],[17.8,1223.2],[17.3,1223.4],[17.3,1223.9],[17.9,1224.1],[17.9,1225.5],[17.2,1225.7],[16.6,1225.9],[16.6,1226.4],[17,1226.6],[17,1228],[16.2,1228.2],[12.8,1228.4],[12.6,1236]],m.mast));
  addM(lathe([[12.6,1234],[12.9,1235.4],[12.9,1236.6],[12.2,1237],[11.9,1239.4],[10.6,1242],[8,1245.6],[5.4,1248],[3.5,1250],[0,1250]],m.mast));
  addM(tri(gl.p,m.mglass,gl.u)).castShadow=false;
  /* 86th floor deck: safety fence with inward-curved tines, rails (viewers are in 64_deck) */
  {const l=[],p=notch(D.tiers[7].poly,4).map(([x,y])=>[x-Math.sign(x)*1.3,y-Math.sign(y)*1.3]);const zt=1054.1;p.forEach((a,i)=>{const b=p[(i+1)%p.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/L,(b[1]-a[1])/L];let n=[-u[1],u[0]];if(!inside((a[0]+b[0])/2+n[0]*3,(a[1]+b[1])/2+n[1]*3,p))n=[-n[0],-n[1]];
      const P=(d,o,z)=>V(a[0]+u[0]*d+n[0]*o,a[1]+u[1]*d+n[1]*o,z);for(let k=0,m_=Math.max(1,Math.round(L/1.05));k<m_;k++){const d=L*k/m_,big=k%8==0;l.push([P(d,0,zt),P(d,0,zt+5.6),big?.075:.03],[P(d,0,zt+5.6),P(d,.9,zt+7.4),big?.065:.03],[P(d,.9,zt+7.4),P(d,2.4,zt+8.2),.028])}for(const [o,z] of[[0,.4],[0,2.8],[0,5.6],[.9,7.4]])l.push([P(0,o,zt+z),P(L,o,zt+z),.045]);});mg.add(rods(l,m.metal,4))}
  /* today's antenna, dark green steel, 1,250 to 1,454 ft */
  const ant=new T.Group();mg.add(ant);
  {const l=[],pn=[],led=[],Rg=(n,r,y,ph=0)=>Array.from({length:n},(_,i)=>[Math.cos(i/n*2*PI+ph)*r,y,Math.sin(i/n*2*PI+ph)*r]),ring=(q,r)=>q.forEach((a,i)=>l.push([a,q[(i+1)%q.length],r]));
    /* round gallery around the dome */
    {const a=Rg(32,13.6,1239.6),b=Rg(32,17.2,1245.6),c=Rg(32,17.2,1247.8),d=Rg(32,9,1247.2);ring(a,.2);ring(b,.32);ring(c,.3);ring(d,.2);a.forEach((p,i)=>{if(i%2==0)l.push([p,b[i],.26],[b[i],d[i],.22]);l.push([b[i],c[i],.12])});
      ant.add(lathe([[9,1247],[17.2,1247.2],[17.2,1247.5],[9,1247.3]],m.ant,32),lathe([[16.9,1245.4],[17.4,1245.4],[17.4,1247.9],[16.9,1247.9]],m.ant,32));Rg(44,13.9,1238.6).forEach(p=>led.push([p[0],p[1],p[2],.5,.5,.5]))}
    /* master FM and TV panel section */
    ant.add(box3(8.4,30,8.4,0,1264,0,m.ant));{const o=box3(8.4,30,8.4,0,1264,0,m.ant);o.rotation.y=PI/4;ant.add(o)}
    for(let i=0;i<8;i++){const c=i*PI/4,ca=Math.cos(c),sa=Math.sin(c),A=(r,u,y)=>[ca*r-sa*u,y,sa*r+ca*u];for(let k=0;k<4;k++){const y=1252.5+k*6.6;for(const s of[1,-1])l.push([A(6.6,-1.5*s,y),A(6.6,1.5*s,y+4.6),.17]);l.push([A(4.5,0,y+2.3),A(6.6,0,y+2.3),.13]);for(const h of[0,1.5,3,4.5])l.push([A(6.1,-1.9,y+h),A(6.1,1.9,y+h),.06]);if(i%2==0)led.push([...A(5.6,0,y+5.4),i%4==0?.3:1.7,.45,i%4==0?1.7:.3])}for(const u of[-1.9,1.9])l.push([A(6.1,u,1251),A(6.1,u,1278),.1])}
    /* octagonal platforms */
    for(const [y0,y1,r0,r1,n] of[[1272,1281,7,11.4,8],[1366.5,1376,3.6,6.9,8]]){const a=Rg(n,r0,y0,PI/8),b=Rg(n,r1,y0+(y1-y0)*.62,PI/8),c=Rg(n,r1*.93,y1,PI/8),d=Rg(n,r0*.5,y1-.4,PI/8);for(const q of[a,b,c])ring(q,.24);a.forEach((p,i)=>{l.push([p,b[i],.24],[b[i],c[i],.2],[c[i],d[i],.17],[p,b[(i+1)%n],.12],[b[i],c[(i+1)%n],.12])});if(n==8&&r1>8){const t=[];b.forEach((p,i)=>{const q=b[(i+1)%n],e=c[i],f=c[(i+1)%n];t.push(...p,...q,...f,...p,...f,...e)});const o=tri(t,m.ant);o.material.side=2;ant.add(o)}}
    /* lattice masts */
    const lattice=(y0,y1,w0,w1,st,r)=>{const n=Math.round((y1-y0)/st);for(let k=0;k<n;k++){const f=t=>w0+(w1-w0)*t,a=k/n,b=(k+1)/n,ya=y0+(y1-y0)*a,yb=y0+(y1-y0)*b,q=(w,y)=>[[w,y,w],[-w,y,w],[-w,y,-w],[w,y,-w]],A=q(f(a),ya),E=q(f(b),yb);for(let i=0;i<4;i++){const j=(i+1)%4;l.push([A[i],E[i],r],[A[i],A[j],r*.55],[A[i],E[j],r*.55],[A[j],E[i],r*.55])}
        if(k%2==0)led.push([0,ya+st*.5,0,.9*f(a),.5,.9*f(a)])}};
    lattice(1281,1368,3.7,2.5,5.8,.34);lattice(1376,1424,1.35,1,4,.2);
    /* feed line core and the ringed dipoles outside the lattice */
    l.push([[0,1281,0],[0,1424,0],.75]);for(let y=1322;y<1364;y+=9.5)for(let i=0;i<4;i++){const c=i*PI/2+PI/4,P=(r,a,h=0)=>[Math.cos(c+a)*r,y+h,Math.sin(c+a)*r];l.push([P(3.6,0),P(6.2,0),.2]);for(const s of[1,-1])l.push([P(6.2,0),P(6.6,s*.28,s*1.1),.26],[P(6.6,s*.28,s*1.1),P(6,s*.5,s*2.2),.2])}
    for(let i=0;i<4;i++){const c=i*PI/2,P=(r,u,y)=>[Math.cos(c)*r-Math.sin(c)*u,y,Math.sin(c)*r+Math.cos(c)*u];for(const u of[-1.6,1.6])l.push([P(5.6,u,1330),P(5.6,u,1364),.07]);for(let y=1330;y<1365;y+=1.9)l.push([P(5.6,-1.6,y),P(5.6,1.6,y),.05]);for(let y=1286;y<1320;y+=8.5)l.push([P(3.4,0,y),P(5.6,0,y),.13],[P(5.6,0,y-2.2),P(5.6,0,y+2.2),.16])}
    /* top pole with bat-wing elements */
    l.push([[0,1424,0],[0,1452,0],.42]);for(let k=0;k<4;k++){const y=1427+k*5.6;for(let i=0;i<4;i++){const c=i*PI/2,x=Math.cos(c),z=Math.sin(c);l.push([[0,y,0],[x*2.3,y-.3,z*2.3],.08],[[0,y+2.1,0],[x*1.2,y+2.1,z*1.2],.08],[[0,y+4.2,0],[x*2.3,y+4.5,z*2.3],.08],[[x*2.3,y-.3,z*2.3],[x*1.2,y+2.1,z*1.2],.08],[[x*1.2,y+2.1,z*1.2],[x*2.3,y+4.5,z*2.3],.08])}led.push([0,y+3,0,.7,.4,.7])}
    ant.add(rods(l,m.ant,5));
    /* pale radome standing beside the lattice */
    {const o=new T.Mesh(new T.CylinderGeometry(1.05,1.05,38,14),m.dish);o.position.set(-6.6,1300,6.6);o.castShadow=true;ant.add(o)}
    const o=new T.InstancedMesh(unit,m.led,led.length);led.forEach(([x,y,z,a,b,c],i)=>o.setMatrixAt(i,M4.compose(P3.set(x,y,z),NOQ,S3.set(a,b,c))));o.frustumCulled=false;ant.add(o)}
  /* aviation lights: a flashing beacon on top, steady red lights below */
  const beacon=new T.Mesh(new T.SphereGeometry(.8,12,8),new T.MeshBasicMaterial({color:new T.Color(9,.5,.25)}));beacon.position.y=1453.4;ant.add(beacon);
  {const o=new T.InstancedMesh(new T.SphereGeometry(.42,8,6),new T.MeshBasicMaterial({color:new T.Color(2.2,.12,.07)}),8);let i=0;for(const [y,r] of[[1376.6,6.2],[1281.6,10.2]])for(let k=0;k<4;k++)o.setMatrixAt(i++,M4.compose(P3.set(Math.cos(k*PI/2+PI/8)*r,y,Math.sin(k*PI/2+PI/8)*r),NOQ,S3.set(1,1,1)));o.frustumCulled=false;ant.add(o)}

  /* ----- elevator cars ----- */
  const lifts=new T.InstancedMesh(unit,m.car,CARS.length);lifts.frustumCulled=false;lifts.renderOrder=9;sc.add(lifts);
  const shift=z=>S.expl*1.1*(z>=1050?8:Math.max(0,D.tiers.findIndex(t=>z<t.z1)));
  function moveCars(){CARS.forEach((c,i)=>lifts.setMatrixAt(i,M4.compose(P3.set(c.x,c.z+4.3+shift(c.z),-c.y),NOQ,S3.set(c.x1-c.x0-1.6,8,c.y1-c.y0-2))));lifts.instanceMatrix.needsUpdate=true}
  function colorCars(){tint(lifts,i=>{const c=CARS[i];return col.copy(C3(S.sel&&S.sel.c==i?'#ff2a44':c.out?'#3a3634':BC[c.b]))})}

