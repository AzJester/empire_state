  await say('Raising the tower',.13);
  /* ----- the building, tier by tier ----- */
  const B={stone:[],inner:[],steel:[],elev:[],core:[],vol:[],glass:[]},tiers=[],winList=[];let lost=0;
  const NW={S:1,P:2,T:3};
  /* instanced parts that face the street: local x runs along the wall, y up, z out. aJ = joint origin and spacing */
  const flatG=g=>{const q=g.index?g.toNonIndexed():g;q.computeVertexNormals();return q};
  const profile=(pts)=>{const p=[],uv=[];for(let i=0;i+1<pts.length;i++){const [x0,z0]=pts[i],[x1,z1]=pts[i+1],u0=i/(pts.length-1),u1=(i+1)/(pts.length-1);p.push(x0,-.5,z0,x1,-.5,z1,x1,.5,z1,x0,-.5,z0,x1,.5,z1,x0,.5,z0);uv.push(u0,0,u1,0,u1,1,u0,0,u1,1,u0,1)}
    for(let i=1;i+1<pts.length;i++){p.push(pts[0][0],.5,pts[0][1],pts[i][0],.5,pts[i][1],pts[i+1][0],.5,pts[i+1][1]);uv.push(0,1,0,1,0,1)}return flatG(geo(p,uv))};
  const mullG=profile([[-.5,0],[-.5,.5],[-.24,.56],[-.17,1],[.17,1],[.24,.56],[.5,.5],[.5,0]]),
    panG=profile([[-.5,0],[-.5,1],[.5,1],[.5,0]]),
    ribG=(()=>{const p=[],q=[[-.5,0],[0,1],[.5,0]],tz=[.5,.5,.5],bt=-.5;const top=[[-.5,.34,0],[0,.42,1],[.5,.34,0]],pk=[0,.5,.12];
      for(let i=0;i<2;i++){const [x0,z0]=q[i],[x1,z1]=q[i+1];p.push(x0,bt,z0,x1,bt,z1,...top[i+1],x0,bt,z0,...top[i+1],...top[i]);p.push(...top[i],...top[i+1],...pk)}return flatG(geo(p,Array(p.length/3*2).fill(0)))})();
  const bars=(g0,mt,l,sh=true)=>{const g=g0.clone(),n=l.length,o=new T.InstancedMesh(g,mt,Math.max(1,n)),j=new Float32Array(Math.max(1,n)*2);o.count=n;
    l.forEach((b,i)=>{o.setMatrixAt(i,M4.compose(P3.set(...b.p),Q.setFromAxisAngle(Y,b.rot),S3.set(b.s[0],b.s[1],b.s[2])));j[i*2]=b.j?b.j[0]:0;j[i*2+1]=b.j?b.j[1]:1e4});
    g.setAttribute('aJ',new T.InstancedBufferAttribute(j,2));o.frustumCulled=false;o.castShadow=sh;o.receiveShadow=true;return o};
  const pane3=(l,mt,seed=7)=>{const g=new T.PlaneGeometry(1,1),o=new T.InstancedMesh(g,mt,Math.max(1,l.length));o.count=l.length;const li=new Float32Array(Math.max(1,l.length)),sd=li.slice();l.forEach((s,i)=>{o.setMatrixAt(i,M4.compose(P3.set(...s.p),Q.setFromAxisAngle(Y,s.rot),S3.set(s.w,s.h,1)));li[i]=s.lit??1;sd[i]=hash(i*5.7+seed)});
    g.setAttribute('lit',new T.InstancedBufferAttribute(li,1));g.setAttribute('seed',new T.InstancedBufferAttribute(sd,1));o.frustumCulled=false;return o};
  /* crown corners step in like the stone flutes in photographs; outlines from the plans stay unchanged for floors, areas and picking */
  const notch=(p,c)=>p.flatMap(([x,y])=>{const X=Math.sign(x),Y_=Math.sign(y),h=c/2,l=[[x-X*c,y],[x-X*c,y-Y_*h],[x-X*h,y-Y_*h],[x-X*h,y-Y_*c],[x,y-Y_*c]];return X*Y_>0?l.reverse():l});
  const CUT={6:3.6,7:4};
  D.tiers.forEach((t,ti)=>{
    const g=new T.Group();sc.add(g);tiers.push(g);const put=(k,o)=>{g.add(o);B[k].push(o);return o};
    const wp=[],wu=[],mull=[],pan=[],rib=[],metal=[],stoneB=[],wins=[],next=D.tiers[ti+1],poly=CUT[ti]?notch(t.poly,CUT[ti]):t.poly,nextP=next&&(CUT[ti+1]?notch(next.poly,CUT[ti+1]):next.poly);
    const holes=[];
    for(const s of D.strips){const f0=Math.max(s.f0,t.f0),f1=Math.min(s.f1,t.f1);if(f1<f0)continue;
      if(!ti){if(s.face=='E'&&Math.abs(s.u)<13)continue;for(let f=f0;f<=f1;f++)holes.push({s,f0:f,f1:f,n:1,base:1,face:s.face,off:s.off,a:s.u-2.5,b:s.u+2.5,z0:Z(f)+2.4,z1:Z(f)+(f==5?9.4:10.2)});continue}
      const n=NW[s.kind],w=n*5+(n-1)*.8333;holes.push({s,f0,f1,n,face:s.face,off:s.off,a:s.u-w/2-.5,b:s.u+w/2+.5,z0:s.f0<t.f0?t.z0:Z(f0)+2,z1:s.f1>t.f1?t.z1:Z(f1+1)-1})}
    if(!ti){const bw=424/21;for(let i=0;i<21;i++)for(const [F,o] of[['N',98.75],['S',-98.75]])holes.push({shop:1,face:F,off:o,a:-216.5+bw*(i+.5)-7.5,b:-216.5+bw*(i+.5)+7.5,z0:1.5,z1:14});
      for(const u of[-76,-56,-36,36,56,76])holes.push({shop:1,face:'E',off:207.5,a:u-7.5,b:u+7.5,z0:1.5,z1:14});
      holes.push({ent:1,face:'E',off:207.5,a:-10.4,b:10.4,z0:.1,z1:55});for(const u of[-4.7,4.7])holes.push({s:{u,f1:5},f0:5,f1:5,n:1,base:1,face:'E',off:207.5,a:u-2.5,b:u+2.5,z0:58.3,z1:65.2})}
    const quad=(pt,a,b,z0,z1)=>{wp.push(...pt(a,0,z0),...pt(b,0,z0),...pt(b,0,z1),...pt(a,0,z0),...pt(b,0,z1),...pt(a,0,z1));wu.push(a/20,z0/20,b/20,z0/20,b/20,z1/20,a/20,z0/20,b/20,z1/20,a/20,z1/20)};
    const RV=(pt,a,b,z0,z1,d)=>{for(const [u,v] of[[a,a],[b,b]]){wp.push(...pt(u,0,z0),...pt(v,d,z0),...pt(v,d,z1),...pt(u,0,z0),...pt(v,d,z1),...pt(u,0,z1));wu.push(...Array(12).fill(.1))}for(const z of[z0,z1]){wp.push(...pt(a,0,z),...pt(b,0,z),...pt(b,d,z),...pt(a,0,z),...pt(b,d,z),...pt(a,d,z));wu.push(...Array(12).fill(.1))}};
    poly.forEach((p,j)=>{const q=poly[(j+1)%poly.length],ns=Math.abs(p[1]-q[1])<.01,off=ns?p[1]:p[0],lo=Math.min(ns?p[0]:p[1],ns?q[0]:q[1]),hi=Math.max(ns?p[0]:p[1],ns?q[0]:q[1]);
      const mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2,out=ns?(inside(mx,my-.5,poly)?1:-1):(inside(mx-.5,my,poly)?1:-1),face=ns?(out>0?'N':'S'):(out>0?'E':'W');
      const pt=ns?(u,d,z)=>V(u,off+out*d,z):(u,d,z)=>V(off+out*d,u,z);
      const H=holes.filter(h=>h.face==face&&Math.abs(h.off-off)<.3&&h.a>lo-1&&h.b<hi+1);H.forEach(h=>{h.used=1;h.a=Math.max(h.a,lo+.05);h.b=Math.min(h.b,hi-.05)});
      const us=[...new Set([lo,hi,...H.flatMap(h=>[h.a,h.b])])].sort((a,b)=>a-b);
      for(let i=0;i+1<us.length;i++){const c=(us[i]+us[i+1])/2;let z=t.z0;H.filter(h=>h.a<c&&c<h.b).sort((a,b)=>a.z0-b.z0).forEach(h=>{if(h.z0>z)quad(pt,us[i],us[i+1],z,h.z0);z=Math.max(z,h.z1)});if(z<t.z1)quad(pt,us[i],us[i+1],z,t.z1)}
      const bx=(l,a,b,d0,d1,z0,z1)=>{const A=pt(a,d0,z0),E=pt(b,d1,z1);l.push([Math.min(A[0],E[0]),Math.min(-A[2],-E[2]),z0,Math.max(A[0],E[0]),Math.max(-A[2],-E[2]),z1])};
      const rot=face=='N'?PI:face=='S'?0:face=='E'?PI/2:-PI/2,bar=(l,u,w,d,D_,z0,z1,j)=>l.push({p:pt(u,d,(z0+z1)/2),rot,s:[w,z1-z0,D_],j});
      for(const h of H){if(h.shop||h.ent)continue;
        if(h.base){RV(pt,h.a,h.b,h.z0,h.z1,-.8);wins.push({p:pt((h.a+h.b)/2,-.72,(h.z0+h.z1)/2),h:h.z1-h.z0,rot,f:h.f0,u:h.s.u});continue}
        const nf_=h.f1-h.f0+1,jt=[Z(h.f0)+1.6,(Z(h.f1+1)-Z(h.f0))/nf_],a0=h.s.u-(h.n*5+(h.n-1)*.8333)/2;
        for(let k=0;k<=h.n;k++){const e=k==0||k==h.n;bar(mull,k==0?h.a+.12:k==h.n?h.b-.12:a0+k*5.8333-.4167,e?.95:1.42,-.7,e?1.25:1.5,h.z0,h.z1,jt)}
        let z=h.z0;for(let f=h.f0;f<=h.f1;f++){const b=Z(f)+2.6,c=Z(f+1)-1.9;for(let k=0;k<h.n;k++){const u=a0+k*5.8333+2.5;if(b>z)bar(pan,u,5,-.5,.72,z,b);wins.push({p:pt(u,.08,(b+c)/2),h:c-b,rot,f,u})}z=c}
        if(h.z1>z)for(let k=0;k<h.n;k++)bar(pan,a0+k*5.8333+2.5,5,-.5,.72,z,h.z1);
        if(h.s.f1==h.f1){                                                                                              // metal caps where a strip ends
          const big=h.s.f0==30&&h.s.f1==84,zt=h.z1-.3;
          if(big){for(const [dx,w,hh,dd] of[[0,2.1,11.6,1.5],[-1.75,1.6,10,1.25],[1.75,1.6,10,1.25],[-3.1,1.3,8,1.05],[3.1,1.3,8,1.05],[-4.3,1.2,4.4,1],[4.3,1.2,4.4,1],[-5.4,1.1,3.2,.9],[5.4,1.1,3.2,.9]])bar(rib,h.s.u+dx,w,.05,dd,zt,zt+hh)}
          else if(h.f1>5&&h.f1<85)for(let k=0;k<=h.n;k++){const e=k==0||k==h.n,u=k==0?h.a+.1:k==h.n?h.b-.1:a0+k*5.8333-.4167;for(const [dx,w,hh] of e?[[0,.9,2.7],[k?-.75:.75,.7,1.7],[k?-1.4:1.4,.6,1]]:[[0,1,4],[-.8,.75,3],[.8,.75,3],[-1.5,.65,1.9],[1.5,.65,1.9]])bar(rib,u+dx,w,.05,.75,zt,zt+hh)}}
      }
      /* fluted stone piers: base (floors 2 to 4) and crown (81 up) */
      const pier=(u,w,d,z0,z1,n)=>{bx(stoneB,u-w/2,u+w/2,-.1,d,z0,z1);for(let k=0;k<n;k++){const c=u+(k-(n-1)/2)*w/n;bx(stoneB,c-w/n*.33,c+w/n*.33,d-.1,d+.3,z0,z1-.5-.9*Math.abs(k-(n-1)/2))}};
      if(!ti&&face!='W'){const bw=424/21;const ub=face=='E'?[-86,-66,-46,-26,26,46,66,86]:Array.from({length:22},(_,i)=>-216.5+bw*i).filter((_,i)=>![6,7,14,15].includes(i));
        for(const u of ub){if(u-2.4<lo||u+2.4>hi)continue;pier(u,4.6,.75,17.6,56.6,3)}
        const um=face=='E'?[-76,-56,-36,36,56,76]:Array.from({length:21},(_,i)=>-216.5+bw*(i+.5)).filter((_,i)=>i!=6&&i!=14);for(const u of um)pier(u,2.7,.5,17.6,55.2,3);
        bx(stoneB,lo,hi,-.1,.55,16.6,17.7);if(face!='E')bx(stoneB,lo,hi,-.1,.35,66.4,67.3);else for(const s of[1,-1])bx(stoneB,Math.min(s*19.8,s*98.7),Math.max(s*19.8,s*98.7),-.1,.35,66.4,67.3)}
      if(ti>5&&hi-lo>20){const hs=H.slice().sort((a,b)=>a.a-b.a);for(let i=0;i<=hs.length;i++){const a=i?hs[i-1].b:lo,b=i<hs.length?hs[i].a:hi,w=Math.min(ti==7?6.5:5.2,(b-a)*.62);if(w<1.6)continue;const n=Math.max(1,Math.round((b-a)/14));for(let k=0;k<n;k++){const u=a+(b-a)*(k+.5)/n,w2=Math.min(w,(b-a)/n*.66);pier(u,w2,.8,t.z0,t.z1+(ti==7?4.1:4.9),Math.max(2,Math.round(w2/1.3)))}}}
      /* parapet, only where the next tier does not rise flush */
      const br=[lo,hi];(nextP||[]).forEach(v=>{const u=ns?v[0]:v[1];if(u>lo&&u<hi)br.push(u)});br.sort((a,b)=>a-b);const par=[];
      for(let i=0;i+1<br.length;i++){const c=(br[i]+br[i+1])/2,ix=ns?c:off-out*.6,iy=ns?off-out*.6:c;if(br[i+1]-br[i]>.1&&!(next&&inside(ix,iy,nextP)))bx(par,br[i],br[i+1],-1.1,0,t.z1-.2,t.z1+(ti==6&&ns&&hi-lo>50&&Math.abs(c)<28?4:4))}
      if(par.length)par.forEach(b=>{const x=[b[0],b[3]],y=[b[1],b[4]];const pq=(a,c)=>{const L=Math.hypot(c[0]-a[0],c[1]-a[1])/20;wp.push(...V(...a,b[2]),...V(...c,b[2]),...V(...c,b[5]),...V(...a,b[2]),...V(...c,b[5]),...V(...a,b[5]));wu.push(0,0,L,0,L,.15,0,0,L,.15,0,.15)};pq([x[0],y[0]],[x[1],y[0]]);pq([x[1],y[0]],[x[1],y[1]]);pq([x[1],y[1]],[x[0],y[1]]);pq([x[0],y[1]],[x[0],y[0]]);wp.push(...V(x[0],y[0],b[5]),...V(x[1],y[0],b[5]),...V(x[1],y[1],b[5]),...V(x[0],y[0],b[5]),...V(x[1],y[1],b[5]),...V(x[0],y[1],b[5]));wu.push(...Array(12).fill(.3))});
      if(ti==6&&ns)for(const h of H)if(h.s.f0==30)bx(stoneB,h.a-.6,h.b+.6,-1.1,.02,t.z1+3.9,t.z1+7.4);
    });
    lost+=holes.filter(h=>!h.used).length;
    put('stone',mesh(wp,m.stone,wu));
    if(stoneB.length)put('stone',boxes(stoneB,m.stone));
    if(mull.length)put('stone',bars(mullG,m.metal,mull));if(pan.length)put('stone',bars(panG,m.span,pan,false));if(rib.length)put('stone',bars(ribG,m.cap,rib,false));
    {const pg=new T.PlaneGeometry(1,1),o=new T.InstancedMesh(pg,m.glass,wins.length),lit=new Float32Array(wins.length),sd=new Float32Array(wins.length),rs=new Float32Array(wins.length);
      /* offices light up in runs, so neighbors on a floor share part of their threshold; ranks keep the share of lit windows exact */
      wins.forEach((w,i)=>{rs[i]=hash(i*1.7+ti*991);sd[i]=.62*hash(w.f*17.3+w.rot*5.1+Math.floor((w.u+300)/23)*3.7)+.38*rs[i];o.setMatrixAt(i,M4.compose(P3.set(...w.p),Q.setFromAxisAngle(Y,w.rot),S3.set(5,w.h,1)))});
      const by={};wins.forEach((w,i)=>(by[w.f]=by[w.f]||[]).push(i));for(const f in by){const l=by[f].sort((a,b)=>sd[a]-sd[b]);l.forEach((i,k)=>sd[i]=(k+.5)/l.length)}
      pg.setAttribute('lit',new T.InstancedBufferAttribute(lit,1));pg.setAttribute('seed',new T.InstancedBufferAttribute(rs,1));o.frustumCulled=false;put('stone',o);B.glass.push(o);winList.push({o,wins,lit,sd})}
    const roof=[];if(CUT[ti]){const q=poly.map(p=>new T.Vector2(...p)),l=T.ShapeUtils.isClockWise(q)?q.reverse():q;T.ShapeUtils.triangulateShape(l,[]).forEach(f=>f.forEach(i=>roof.push(...V(l[i].x,l[i].y,t.z1-.15))))}else t.tris.forEach(q=>q.forEach(p=>roof.push(...V(...p,t.z1-.15))));{const o=mesh(roof,m.roof);put('stone',o)}
    /* slabs, and pickable volumes for each floor */
    const ins=poly.map(([x,y])=>{let a=0,b=0;for(const i of[-1,1])for(const j of[-1,1])if(inside(x+i*.3,y+j*.3,poly)){a+=i;b+=j}return[x+Math.sign(a)*.18,y+Math.sign(b)*.18]}),pg=prism(poly),n=t.f1-t.f0+1+(ti?0:2),sl=new T.InstancedMesh(prism(ins),m.slab,n);let i=0;for(let f=ti?t.f0:-2;f<=t.f1;f++){if(!f)continue;sl.setMatrixAt(i++,M4.compose(P3.set(0,Z(f)-1,0),NOQ,S3.set(1,1,1)))}sl.frustumCulled=false;sl.castShadow=sl.receiveShadow=true;put('inner',sl);
    const vo=new T.InstancedMesh(CUT[ti]?prism(t.poly):pg,m.vol,t.f1-t.f0+1);for(let f=t.f0;f<=t.f1;f++)vo.setMatrixAt(f-t.f0,M4.compose(P3.set(0,Z(f)+.3,0),NOQ,S3.set(1,(Z(f+1)-Z(f))*.8,1)));vo.frustumCulled=false;vo.castShadow=vo.receiveShadow=true;vo.userData.t=t;put('vol',vo);tint(vo,()=>col.set(0xffffff));
    /* steel */
    const st=[],zb=ti?t.z0:Z(-2);t.cols.forEach(([x,y])=>st.push([x-.9,y-.9,zb,x+.9,y+.9,t.z1-1]));
    const beams=[];for(const ax of[0,1]){const by={};t.cols.forEach(c=>(by[Math.round(c[1-ax])]=by[Math.round(c[1-ax])]||[]).push(c));for(const k in by){const r=by[k].sort((a,b)=>a[ax]-b[ax]);for(let j=0;j+1<r.length;j++)if(r[j+1][ax]-r[j][ax]<40)beams.push([r[j],r[j+1],ax])}}
    for(let f=ti?t.f0:-1;f<=t.f1;f++){if(!f)continue;for(const [a,b,ax] of beams)st.push(ax?[a[0]-.4,a[1],Z(f)-2.6,a[0]+.4,b[1],Z(f)-1.02]:[a[0],a[1]-.4,Z(f)-2.6,b[0],a[1]+.4,Z(f)-1.02])}
    put('steel',boxes(st,m.steel));
    const el=[],cr=[];for(const [,x0,y0,x1,y1,a,b] of D.cars){const lo=Math.max(Z(a),zb),hi=Math.min(Z(b)+14,t.z1);if(hi>lo)[[x0,y0],[x1,y0],[x1,y1],[x0,y1]].forEach(q=>el.push(...V(...q,lo),...V(...q,hi)))}
    for(let f=t.f0;f<=t.f1;f++)for(const [a,b,c,d] of D.traced[D.trace[f]]||[])cr.push(...V(a,b,Z(f)+.3),...V(c,d,Z(f)+.3));
    if(el.length)put('elev',lines(el,m.line));if(cr.length)put('core',lines(cr,m.core));
    const gh=[];t.poly.forEach((a,j)=>{const b=t.poly[(j+1)%t.poly.length];gh.push(...V(...a,t.z0),...V(...b,t.z0),...V(...b,t.z1),...V(...a,t.z0),...V(...b,t.z1),...V(...a,t.z1))});const go=mesh(gh,m.ghost);go.castShadow=false;g.add(go);(B.ghost=B.ghost||[]).push(go);
  });
  if(lost)console.warn('strips not on a wall:',lost);

