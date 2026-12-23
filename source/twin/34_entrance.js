  await say('Fifth Avenue entrance',.2);
  /* ----- Fifth Avenue entrance and ground floor. Layout from the 1981 landmarks report and photographs ----- */
  {const g=tiers[0],l=[],al=[],gn=[],bl=[],rd=[];const add=o=>{o.receiveShadow=true;g.add(o);B.stone.push(o);return o},E=207.5;
    /* lobed half-round piers: black granite to 16 ft, limestone above, an eagle on each */
    const lobes=(cy,w,d,n,gap)=>{const p=[];for(let k=0;k<n;k++){const a0=PI*k/n,a1=PI*(k+1)/n;for(let j=0;j<=5;j++){const a=a0+(a1-a0)*j/5,b=1+gap*Math.sin(PI*j/5);p.push([E-.1+Math.sin(a)*d*b,cy-Math.cos(a)*w*b])}}p.push([E-1,cy+w],[E-1,cy-w]);return p};
    const stand=(p,z0,z1,mt)=>{const q=new T.Mesh(prism(p),mt);q.scale.y=z1-z0;q.position.y=z0;q.castShadow=q.receiveShadow=true;return add(q)};
    for(const s of[1,-1]){const c=s*15;stand(lobes(c,4.5,3.4,9,.055),16,56.8,m.stone);stand(lobes(c,4.1,2.9,9,.05),56.8,57.9,m.stone);stand(lobes(c,4.7,3.6,9,.05),0,16,m.granite);
      /* eagle: smooth breast on a stepped base, head turned toward the door, tall folded wings */
      l.push([E,c-2.3,57.8,E+2.5,c+2.3,58.7],[E,c-1.9,58.7,E+2.1,c+1.9,59.4]);
      for(const w of[1,-1])for(let k=0;k<5;k++)l.push([E,c+w*(1.5+k*.5)-.27,58.7+k*.3,E+2.5-k*.38,c+w*(1.5+k*.5)+.27,67.2-k*.35-k*k*.2]);
      const bd=new T.Mesh(new T.LatheGeometry([[1.5,58.7],[1.95,60],[2.1,61.6],[2,63],[1.7,64.2],[1.5,65.2],[1.2,66.6]].map(q=>new T.Vector2(...q)),20),m.stone);bd.position.set(E+.7,0,-c);bd.castShadow=true;add(bd);
      const hd=new T.Mesh(new T.SphereGeometry(1.2,16,12),m.stone);hd.scale.set(1.05,.85,1.2);hd.position.set(E+1.5,67.1,-c);hd.castShadow=true;add(hd);
      const bk=new T.Mesh(new T.ConeGeometry(.58,1.7,10),m.stone);bk.rotation.set(s*(PI/2+.45),0,0);bk.position.set(E+1.7,66.7,-c+s*1.75);bk.castShadow=true;add(bk)}
    /* raised, stepped parapet with cut and gilded letters */
    l.push([E-1.2,-19.6,55.4,E+.5,-10.4,71.6],[E-1.2,10.4,55.4,E+.5,19.6,71.6],[E-1.2,-19.6,67.6,E+.5,19.6,74.6],[E-1.2,-15.2,74.6,E+.5,15.2,75.8],[E-1.2,-10.8,75.8,E+.5,10.8,76.6],[E-1.2,-21.6,68,E+.2,-19.6,73.4],[E-1.2,19.6,68,E+.2,21.6,73.4],[E-1.2,-24,68,E+.1,-21.6,72.6],[E-1.2,21.6,68,E+.1,24,72.6]);
    l.push([E-.2,-10.4,55,E+.5,10.4,58.2],[E-.2,-10.4,65.2,E+.5,10.4,67.6],[E-.2,-2.2,58.2,E+.5,2.2,65.2],[E-.2,-10.4,58.2,E+.5,-7.2,65.2],[E-.2,7.2,58.2,E+.5,10.4,65.2]);
    for(let k=0;k<12;k++)l.push([E+.4,-10.2+k*1.7,55.5,E+.62,-9.1+k*1.7,56.3]);
    {const tx=canvasTex(1024,128,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#fff';c.font='700 104px "Copperplate Gothic Bold",Copperplate,Jost,Futura,serif';c.textAlign='center';c.textBaseline='middle';let x=w/2;try{c.letterSpacing='8px'}catch(e){}c.fillText('EMPIRE STATE',x,h/2+4,w-20)});const mt=m.gold;mt.map=tx;mt.transparent=true;mt.alphaTest=.45;
      const p=new T.Mesh(new T.PlaneGeometry(19,2.4),mt);p.rotation.y=PI/2;p.position.set(E+.56,69.9,0);add(p)}
    /* three-bay transom, three stories high: black piers, leaded diamonds in white metal */
    bl.push([E-1.6,-10.4,16.4,E-1.3,10.4,55]);const rl=[],gz=[],X=E-.95;for(let i=0;i<3;i++){const c=(i-1)*6.95,w=3.05,z0=17.6,z1=48.4,n=4,h=(z1-z0)/n,Q_=(u,z)=>V(X+.12,c+u,z);
      for(const u of[-w,-w+.55,w-.55,w])rl.push([Q_(u,z0),Q_(u,z1),.075]);rl.push([Q_(-w,z0),Q_(w,z0),.12],[Q_(-w,z1),Q_(0,z1+1.3),.1],[Q_(0,z1+1.3),Q_(w,z1),.1]);
      for(let k=0;k<n;k++){const a=z0+k*h;for(const o of[0,.55])rl.push([Q_(-w+.55,a+h/2),Q_(0,a+h-o),.06],[Q_(0,a+h-o),Q_(w-.55,a+h/2),.06],[Q_(w-.55,a+h/2),Q_(0,a+o),.06],[Q_(0,a+o),Q_(-w+.55,a+h/2),.06]);for(const u of[-.45,.45])rl.push([Q_(u,a+h-1.9),Q_(u,a+h+1.9>z1?z1+1:a+h+1.9),.05])}
      for(let u=-w;u<=w+.01;u+=w/4)rl.push([Q_(u,z1+1.3*(1-Math.abs(u)/w)),Q_(u,54.6),.06]);gz.push({p:V(X,c,36),w:6.1,h:37.4,rot:PI/2,lit:.8});
      if(i<2)gn.push([E-1.2,c+3.475-.42,16,E-.35,c+3.475+.42,55])}
    gn.push([E-1.2,-10.4,16,E-.35,-10,55],[E-1.2,10,16,E-.35,10.4,55]);add(rods(rl,m.cap,4));add(pane3(gz,m.shop,31));
    /* doors: granite head, aluminum fascia with the number, one pair of doors between two revolving doors */
    gn.push([E-1,-10.6,11.2,E+.35,10.6,16.6]);al.push([E-.9,-10.4,10,E+.6,10.4,11.2]);for(const z of[10.1,10.5,10.9])al.push([E+.5,-10.4,z,E+.75,10.4,z+.16]);for(const u of[-10.2,-3.4,0,3.4,10.2])al.push([E-.9,u-.22,0,E+.15,u+.22,10]);al.push([E-.9,-10.4,0,E+.1,10.4,.25],[E-.8,-10.4,7.6,E-.2,10.4,7.95]);
    const dg=[];for(const u of[-6.8,-1.7,1.7,6.8])dg.push({p:V(E-.5,u,5),w:Math.abs(u)>5?6.3:3,h:9.6,rot:PI/2,lit:1});add(pane3(dg,m.shop,51));for(const u of[-6.8,6.8]){const o=new T.Mesh(new T.CylinderGeometry(3.05,3.05,1.1,24),m.metal);o.position.set(E-.4,8.2,-u);add(o)}for(const u of[-.5,.5])al.push([E-.3,u-.05,3.2,E+.05,u+.05,5.6]);
    /* flag on the roof over the door */
    {const fl=canvasTex(380,200,(c,w,h)=>{for(let i=0;i<13;i++){c.fillStyle=i%2?'#efece4':'#9c1b2c';c.fillRect(0,i*h/13,w,h/13+1)}c.fillStyle='#232c55';c.fillRect(0,0,w*.4,h*7/13);c.fillStyle='#fff';for(let i=0;i<9;i++)for(let j=0;j<(i%2?5:6);j++){c.beginPath();c.arc(13+j*25+(i%2?12.5:0),9+i*11,3.4,0,7);c.fill()}}),q=new T.PlaneGeometry(11.4,6,24,6),a=q.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i)+5.7;a.setZ(i,Math.sin(x*.95)*.13*x);a.setY(i,a.getY(i)-.035*x*x*.5)}q.computeVertexNormals();
      const f=new T.Mesh(q,std({map:fl,side:2,roughness:.8}));f.position.set(E-5+5.7*.78,100,-3.6);f.rotation.y=.68;f.castShadow=true;add(f);add(rods([[V(E-5,0,68),V(E-5,0,104.6),.24],[V(E-5,0,104.6),V(E-5,0,105.4),.42]],m.dish,8,true))}
    /* storefronts: a glass band 2.6 ft proud of the wall, black granite base and cornice, molded aluminum bands, finialed mullions */
    const sg=[],signs=[],D2=2.6,front=(F,a,b)=>{const ew=F=='E',s=F=='N'?1:-1,o=ew?E:98.75*s,bx=(L,u0,u1,d0,d1,z0,z1)=>ew?L.push([o+d0,u0,z0,o+d1,u1,z1]):L.push([u0,Math.min(o+s*d0,o+s*d1),z0,u1,Math.max(o+s*d0,o+s*d1),z1]),pt=(u,d,z)=>ew?V(o+d,u,z):V(u,o+s*d,z),rot=ew?PI/2:F=='N'?PI:0,w=b-a,c=(a+b)/2;
      bx(gn,a,b,0,D2,0,1.5);bx(gn,a,b,0,D2,13.3,16.1);for(const [z,h,d] of[[12.4,.34,.1],[12.86,.34,.2],[13.3,.26,.28],[15.9,.28,.28],[16.3,.3,.4],[16.72,.34,.55]])bx(al,a,b,0,D2+d,z,z+h);bx(al,a-.45,a+.45,0,D2+.6,0,17.9);bx(al,a-.28,a+.28,0,D2+.75,1.4,18.7);
      const n=w>16?3:2,dr=Math.floor(hash(c*1.3+o)*n);for(let i=0;i<n;i++){const u=a+w*(i+.5)/n;if(i==dr&&w>16){for(const z of[0,8.9])bx(al,u-w/n/2,u+w/n/2,D2-1.4,D2-.9,z,z+.4);for(const k of[-1,0,1])bx(al,u+k*(w/n/2-.3)-.12,u+k*(w/n/2-.3)+.12,D2-1.4,D2-.9,0,9);sg.push({p:pt(u,D2-1.2,6.2),w:w/n,h:12.3,rot})}else sg.push({p:pt(u,D2-.25,6.9),w:w/n,h:11,rot});if(i)bx(al,a+w*i/n-.1,a+w*i/n+.1,D2-.45,D2,1.5,12.4)}
      signs.push({p:pt(c,D2+.06,14.7),rot,k:Math.floor(hash(c*.7+o*.13)*8),w:Math.min(15,w*.8)})};
    {const bw=424/21;for(let i=0;i<21;i++)if(i!=6&&i!=14)for(const F of['N','S'])front(F,-216.5+bw*i,-216.5+bw*(i+1));for(const s of[1,-1]){const e=[20,26,46,66,86,98.75];for(let i=0;i<5;i++){const a=s*e[i],b=s*e[i+1];front('E',Math.min(a,b),Math.max(a,b))}}}
    /* side street entrances: stone surround, doors, metal marquee with rounded corners and three bands */
    for(const s of[1,-1])for(const i of[6,14]){const c=-216.5+424/21*(i+.5),y=98.75*s,bx=(L,u0,u1,d0,d1,z0,z1)=>L.push([c+u0,Math.min(y+s*d0,y+s*d1),z0,c+u1,Math.max(y+s*d0,y+s*d1),z1]);
      for(const u of[-9.3,9.3])bx(l,u-.8,u+.8,0,1.1,17.8,71);bx(l,-10.1,10.1,-1.2,1.1,68,73);bx(gn,-10.1,-7.5,-.2,2.8,0,17.4);bx(gn,7.5,10.1,-.2,2.8,0,17.4);bx(gn,-7.5,7.5,-1,.5,13.4,17.4);
      for(const u of[-7.3,-2.5,2.5,7.3])bx(al,u-.2,u+.2,-.9,-.2,0,10.4);bx(al,-7.5,7.5,-.9,-.1,10.2,11);const gg=[];for(const u of[-4.9,0,4.9])gg.push({p:V(c+u,y-s*.55,5.4),w:4.7,h:10.2,rot:s>0?PI:0});gg.push({p:V(c,y-s*.55,12.2),w:15,h:2.4,rot:s>0?PI:0});add(pane3(gg,m.shop,70+i));
      const r=4,w=12,d=11,p=[[c-w,y-s*.2]];for(let k=0;k<=8;k++){const a=k/8*PI/2;p.push([c-w+r-r*Math.cos(a),y+s*(d-r+r*Math.sin(a))])}for(let k=0;k<=8;k++){const a=PI/2-k/8*PI/2;p.push([c+w-r+r*Math.cos(a),y+s*(d-r+r*Math.sin(a))])}p.push([c+w,y-s*.2]);const gr=q=>q.map(([x,yy])=>[c+(x-c)*1.018,y+(yy-y)*1.018]);stand(p,12.4,15.1,m.span);for(const z of[12.35,13.35,14.35])stand(gr(p),z,z+.55,m.cap);
      const lamp=[];for(let a=-3;a<=3;a++)for(let b=0;b<3;b++)lamp.push([c+a*3-.35,y+s*(2.5+b*3)-.35,12.22,c+a*3+.35,y+s*(2.5+b*3)+.35,12.34]);add(boxes(lamp,m.lamp,false))}
    add(boxes(l,m.stone));add(boxes(al,m.metal));add(boxes(gn,m.granite));add(boxes(bl,m.granite));add(pane3(sg,m.shop,11));
    /* shop names are generic on purpose */
    {const N=['CAFE','PHARMACY','SHOES','BOOKS & NEWS','BARBER','COFFEE BAR','OPTICIAN','LUGGAGE'],tx=canvasTex(1024,1024,(c,w,h)=>{c.fillStyle='#000';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.font='600 74px Jost,Futura,"Century Gothic",sans-serif';c.textAlign='center';c.textBaseline='middle';N.forEach((t,i)=>c.fillText([...t].join('\u200a\u200a'),w/2,(i+.5)*h/8))});
      const q=[],uv=[];const M_=new T.Matrix4(),v3=new T.Vector3();signs.forEach(s=>{M_.makeRotationY(s.rot).setPosition(...s.p);const k=1-s.k/8,a=s.w/2,b=s.w/16;for(const [x,y,u,v] of[[-a,-b,0,k-.125],[a,-b,1,k-.125],[a,b,1,k],[-a,-b,0,k-.125],[a,b,1,k],[-a,b,0,k]]){v3.set(x,y,0).applyMatrix4(M_);q.push(v3.x,v3.y,v3.z);uv.push(u,v)}});
      const o=mesh(q,new T.MeshBasicMaterial({map:tx,blending:T.AdditiveBlending,transparent:true,depthWrite:false,color:new T.Color(.75,.66,.45)}),uv);o.castShadow=o.receiveShadow=false;o.material.clippingPlanes=planes;add(o)}
  }
