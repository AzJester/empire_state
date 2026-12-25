
  /* ----- stars: the 49 brightest, where they really are. From Manhattan few others show ----- */
  const stars=(()=>{const g=geo(STARS.flatMap(()=>[0,1,0]));g.setAttribute('b',new T.Float32BufferAttribute(STARS.map(s=>Math.pow(10,-.25*(s[2]+1.5))),1));
    const o=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{n:U.deep,grey:U.grey,tCl:skyM.uniforms.tCl,ip:skyM.uniforms.ip,pre:skyM.uniforms.pre,k:v(1)},
      vertexShader:'attribute float b;uniform float k;varying float f;void main(){gl_Position=(projectionMatrix*viewMatrix*vec4(position*30000.+cameraPosition,1.)).xyww;f=b*smoothstep(.03,.4,position.y);gl_PointSize=k*(1.7+2.1*b);}',
      fragmentShader:'uniform float n,grey,pre;uniform sampler2D tCl;uniform vec2 ip;varying float f;void main(){vec2 q=gl_PointCoord*2.-1.;float a=pre>.5?texture2D(tCl,gl_FragCoord.xy*ip).a:1.;gl_FragColor=vec4(vec3(.92,.96,1.)*f*n*n*(1.-grey)*a*a*exp(-dot(q,q)*2.6)*.85,1.);}'}));o.frustumCulled=false;o.renderOrder=10;sc.add(o);return o})();
  const vecOf=p=>new T.Vector3(Math.sin(p.az)*Math.cos(p.el),Math.sin(p.el),-Math.cos(p.az)*Math.cos(p.el));
  let moon={el:-1,az:0,lit:0,age:0};
  /* put the moon and stars in place for the clock's moment. dk: how dark the sky is, 0 to 1 */
  function heavens(dk,x){const dn=dayNum(),u=skyM.uniforms;moon=moonAt(dn,S.min);u.mo.value.copy(vecOf(moon));u.ml.value=x||moon.el<-.01||moon.lit<.02?0:(.1+.95*dk)*clamp(moon.el*9+.25,.25,1);stars.visible=!x&&dk>.02&&U.grey.value<.9&&!ATM[7];if(!stars.visible)return;
    const l=sidereal(jdOf(dn,S.min)),a=stars.geometry.attributes.position;STARS.forEach((s,i)=>{const p=altAz(s[0]*RAD,s[1]*RAD,l);a.setXYZ(i,...vecOf(p).toArray())});a.needsUpdate=true}

  /* ----- lightning: one bolt every 6 to 15 seconds in a thunderstorm, never more than two flashes in a second, and none at all for anyone who has asked their device for less motion.
     The antenna draws one in five; the real building is struck about 20 times a year ----- */
  const boltM=new T.MeshBasicMaterial({color:new T.Color(26,29,42),transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false,side:2}),bolt=new T.Mesh(new T.BufferGeometry(),boltM);bolt.frustumCulled=false;bolt.visible=false;bolt.renderOrder=11;sc.add(bolt);
  let flashAt=-1e9,nextBolt=0,flash=0;const keepL=new Float32Array(12);
  function strike(){const tip=Math.random()<.2&&S.on.ant,h=walking?-W.a:-C.a+PI,a=h+(Math.random()-.5)*1.3,d=6000+9000*Math.random(),top=ATM[7]||4300,x=tip?0:cam.position.x+Math.cos(a)*d,z=tip?0:cam.position.z+Math.sin(a)*d,y1=tip?1454:Math.max(20,roofAt(x,-z)),p=[];
    if(tip&&top<1500)return;const dist=Math.max(500,Math.hypot(x-cam.position.x,z-cam.position.z)),side=new T.Vector3(-(z-cam.position.z),0,x-cam.position.x).normalize();
    const path=(x,y,z,y1,x1,z1,w,step,br)=>{const n=Math.max(4,Math.round((y-y1)/step));let a=[x,y,z];for(let i=1;i<=n;i++){const k=i/n,j=i<n?step*.55:0,b=[x+(x1-x)*k+(Math.random()-.5)*j*2,y+(y1-y)*k,z+(z1-z)*k+(Math.random()-.5)*j*2],q=w*(1-.55*k*(br?1:.3));const s=[side.x*q,side.z*q];p.push(a[0]-s[0],a[1],a[2]-s[1],a[0]+s[0],a[1],a[2]+s[1],b[0]+s[0],b[1],b[2]+s[1],a[0]-s[0],a[1],a[2]-s[1],b[0]+s[0],b[1],b[2]+s[1],b[0]-s[0],b[1],b[2]-s[1]);if(!br&&i<n-2&&Math.random()<.16){const l=(b[1]-y1)*(.25+.45*Math.random());path(b[0],b[1],b[2],b[1]-l,b[0]+(Math.random()-.5)*l*1.5,b[2]+(Math.random()-.5)*l*1.5,w*.45,step*.7,1)}a=b}};
    path(x+(Math.random()-.5)*1800,top,z+(Math.random()-.5)*1800,y1,x,z,clamp(dist*.0011,1.2,14),clamp((top-y1)/26,40,170),0);bolt.geometry.dispose();bolt.geometry=geo(p);boom(tip?Math.hypot(cam.position.x,cam.position.z,cam.position.y-1454):dist)}
  /* called each frame before drawing: brightens the air and the sky's own light for an instant. unflash puts them back */
  function thunder(){const t=performance.now(),on=now.storm>.5&&!still&&!U.dark.value&&!(walking&&W.f!=86);if(!on){flash=0;bolt.visible=false;nextBolt=0;return}
    if(!nextBolt)nextBolt=t+2500;if(t>nextBolt){strike();flashAt=t;nextBolt=t+6000+9000*Math.random()}const s=(t-flashAt)/1000;flash=s<0||s>1.4?0:Math.exp(-s*13)+(s>.42?.65*Math.exp(-(s-.42)*7):0);bolt.visible=s>=0&&s<.62&&flash>.03;boltM.opacity=Math.min(1,flash*1.6);
    if(flash<.004){flash=0;return}for(let i=0;i<12;i++)keepL[i]=ATM[i];for(let i=0;i<3;i++){ATM[i*4]+=flash*.42;ATM[i*4+1]+=flash*.46;ATM[i*4+2]+=flash*.62}hemi.intensity+=flash*1.1}
  function unflash(){if(!flash)return;for(let i=0;i<12;i++)ATM[i]=keepL[i];hemi.intensity-=flash*1.1}
