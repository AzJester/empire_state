  /* ----- setback roofs: floodlight rows, microwave dishes, whips, side-mounted antenna, mechanical units ----- */
  {const add=(ti,o)=>{tiers[ti].add(o);B.stone.push(o);return o};
    /* floodlights stand on the setbacks at 854 and 966.7 ft and aim up the next tier */
    for(const [ti,z] of[[5,854],[6,966.7]]){const l=[],p=D.tiers[ti].poly,lens=[];p.forEach((a,i)=>{const b=p[(i+1)%p.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/L,(b[1]-a[1])/L];let n=[-u[1],u[0]];if(inside((a[0]+b[0])/2+n[0],(a[1]+b[1])/2+n[1],p))n=[-n[0],-n[1]];
        for(let d=3.7;d<L-2;d+=7.4){const x=a[0]+u[0]*d+n[0]*3.2,y=a[1]+u[1]*d+n[1]*3.2;if(!inside(x,y,D.tiers[ti-1].poly))continue;l.push([x-.9,y-.9,z,x+.9,y+.9,z+1.3])}});
      add(ti-1,boxes(l,m.dish,false))}
    const dish=(ti,x,y,z,r,a)=>{const o=new T.Mesh(new T.CylinderGeometry(r,r*.86,r*.7,20),m.dish);o.position.set(x,z,-y);o.rotation.set(0,a,PI/2,'YXZ');o.castShadow=true;add(ti,o);const q=new T.Mesh(new T.CylinderGeometry(.16,.16,z-(ti==5?966.6:1050),6),m.metal);q.position.set(x-Math.cos(a)*r*.7,(z+(ti==5?966.6:1050))/2,-y+Math.sin(a)*r*.7);add(ti,q)};
    /* on the 81st floor setback, clear of the center bays */
    for(const [x,y,z,r,a] of[[88,30,971.5,2.1,0],[88,-16,971,1.6,.2],[88,-40,972.5,2.4,-.1],[-88,22,971,1.8,PI],[-88,-34,972.6,2.3,PI],[52,53,971,1.8,PI/2],[-60,53,972,2.1,PI/2],[61,-53,971.4,2.1,-PI/2],[-44,-53,971,1.7,-PI/2]])dish(5,x,y,z,r,a);
    /* tall panel antenna in a frame, northeast and southwest corners of the 81st floor setback */
    for(const s of[1,-1]){const X=88*s,Y_=50*s,l=[],P=(a,b,z)=>V(X+a,Y_+b,z);for(const [a,b] of[[-1.5,-1.5],[1.5,-1.5],[1.5,1.5],[-1.5,1.5]])l.push([P(a,b,966.6),P(a,b,1008),.2]);for(let z=968;z<1006;z+=5)for(const [a,b,c,d] of[[-1.5,-1.5,1.5,-1.5],[1.5,-1.5,1.5,1.5],[1.5,1.5,-1.5,1.5],[-1.5,1.5,-1.5,-1.5]])l.push([P(a,b,z),P(c,d,z+5),.1],[P(a,b,z),P(c,d,z),.1]);
      for(const z of[975,1004])l.push([P(-1.5,0,z),P(-1.5,-5*s,z),.2]);add(5,rods(l,m.ant,5,true));const o=new T.Mesh(new T.CylinderGeometry(1,1,34,12),m.dish);o.position.set(...P(-1.5,-5*s,990));o.castShadow=true;add(5,o)}
    /* whips at the edge of the main roof */
    {const l=[];for(const [x,y,h] of[[58,42.9,13],[52,-42.9,16],[-58,42.9,15],[-50,-42.9,12],[31,42.9,10],[-33,-42.9,17],[68.9,14,9]]){l.push([V(x,y,1050),V(x,y,1056+h),.07]);if(h>12)for(let k=0;k<4;k++)l.push([V(x-1.1,y,1059+k*2.2),V(x+1.1,y,1059+k*2.2),.05])}add(7,rods(l,m.metal,5))}
    /* mechanical units and hatches on the lower setbacks */
    {const put=(ti,l)=>add(ti,boxes(l,m.dish));put(0,[[-206,-60,68,-186,-34,79],[-206,-22,68,-190,10,76],[-206,24,68,-184,58,81],[-180,-88,68,-168,-78,74],[164,70,68,172,78,73],[164,-80,68,174,-70,74],[182,-6,68,188,6,72]].map(b=>b));
      put(1,[[126,-20,244.2,136,-8,250],[126,10,244.2,133,20,249],[-140,-24,244.2,-126,-6,251],[-138,14,244.2,-128,26,249]]);put(3,[[100,-40,350,110,-28,355],[-110,20,350,-100,34,356]]);
      const v=[];for(let k=0;k<9;k++)v.push([V(-160+k*37,k%2?90:-90,68),V(-160+k*37,k%2?90:-90,72.5),.45]);add(0,rods(v,m.dish,8,true))}
  }
