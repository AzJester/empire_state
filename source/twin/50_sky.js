  await say('Sky and weather',.8);
  /* ----- sky: single scattering through air, haze and ozone, solved here for the sun's height and kept in a small table ----- */
  const I0=4.4;                                                // sunlight above the air, in the renderer's units
  const AIR=(()=>{const RE=6360,TOP=6420,bR=[.0058,.0135,.0331],bO=[.00065,.00188,.000085],HR=8,HM=1.2,NA=32,NE=32;
    const half=T.DataUtils.toHalfFloat,data=new Uint16Array(NA*NE*4),lut=new T.DataTexture(data,NA,NE,T.RGBAFormat,T.HalfFloatType);lut.magFilter=lut.minFilter=T.LinearFilter;lut.needsUpdate=true;
    const hit=(h,mu)=>{const r=RE+h,b=r*mu,d=b*b-r*r+TOP*TOP;return -b+Math.sqrt(Math.max(0,d))},ground=(h,mu)=>{const r=RE+h;return mu<0&&r*r*(1-mu*mu)<RE*RE};
    const oz=h=>Math.max(0,1-Math.abs(h-25)/15);
    /* optical depth toward the sun, tabled by height and angle */
    const DH=24,DM=64,dep=new Float32Array(DH*DM*3);for(let i=0;i<DH;i++)for(let j=0;j<DM;j++){const h=60*(i/(DH-1))**2,mu=-.35+1.35*(j/(DM-1))**1.5;let r=0,m=0,o=0;if(ground(h,mu))r=m=o=1e4;else{const L=hit(h,mu),n=24;for(let k=0;k<n;k++){const a=(k+.5)/n,t=L*a*a,dt=L*(((k+1)/n)**2-(k/n)**2),H=Math.sqrt((RE+h)**2+t*t+2*(RE+h)*t*mu)-RE;r+=Math.exp(-H/HR)*dt;m+=Math.exp(-H/HM)*dt;o+=oz(H)*dt}}dep.set([r,m,o],(i*DM+j)*3)}
    const od=(h,mu)=>{const i=clamp(Math.sqrt(Math.max(0,h)/60),0,1)*(DH-1),j=clamp((Math.max(0,mu+.35)/1.35)**(1/1.5),0,1)*(DM-1),a=Math.min(DH-2,i|0),b=Math.min(DM-2,j|0),x=i-a,y=j-b,q=(a*DM+b)*3,s=q+DM*3;return[0,1,2].map(c=>(dep[q+c]*(1-y)+dep[q+3+c]*y)*(1-x)+(dep[s+c]*(1-y)+dep[s+3+c]*y)*x)};
    const trans=(h,mu,bM)=>{const d=od(h,mu);return[0,1,2].map(c=>Math.exp(-(bR[c]*d[0]+bM*1.1*d[1]+bO[c]*d[2])))};
    /* light reaching the eye from one direction */
    const ray=(se,y,ca,bM)=>{const h0=.12,L=hit(h0,y),cs=Math.cos(se),ss=Math.sin(se),cy=Math.sqrt(1-y*y),mu=y*ss+cy*cs*ca,g=.78,pR=.0597*(1+mu*mu),pM=.0796*(1-g*g)/Math.pow(1+g*g-2*g*mu,1.5),n=18,out=[0,0,0];let r=0,m=0,o=0;
      for(let k=0;k<n;k++){const a=(k+.5)/n,t=L*a*a,dt=L*(((k+1)/n)**2-(k/n)**2),x=cy*t,z=RE+h0+y*t,R_=Math.hypot(x,z),H=R_-RE,dr=Math.exp(-H/HR)*dt,dm=Math.exp(-H/HM)*dt;r+=dr;m+=dm;o+=oz(H)*dt;const sm=(ss*z+cs*ca*x)/R_,d=od(H,sm);
        for(let c=0;c<3;c++){const view=bR[c]*(r-dr/2)+bM*1.1*(m-dm/2)+bO[c]*o,T_=Math.exp(-view-(bR[c]*d[0]+bM*1.1*d[1]+bO[c]*d[2])),ms=.016*Math.exp(-view*.8-bR[c]*8/Math.max(.12,ss+.16))*clamp((ss+.12)*4,0,1);out[c]+=bR[c]*dr*(T_*pR*1.12+ms)+bM*dm*(T_*pM+ms)}}
      const L_=out[0]*.3+out[1]*.6+out[2]*.1;return out.map((v,c)=>(v*.78+L_*.22*[1.03,.99,1.02][c])*I0*PI)};
    /* below about 4 degrees the single-scatter model runs out of light; twilight colors after measured skies take over */
    const dusk=(e,c,y)=>{const B=.42*Math.exp((e<-5?.55*(e+5)-1.45:.29*Math.min(e,3))),p=clamp(-e/7,0,1),s=((c+1)/2)**4.5,t=1-Math.exp(-y*8),g=.4*s*Math.exp(-(((y-.16)/.11)**2));return[0,1,2].map(k=>{const u=[2.6,1.15,.48][k]*(1-p)+[2.1,.92,.62][k]*p,a=[.58,.60,.90][k]*(1-p)+[.17,.38,1.05][k]*p;return B*((a*(1-s)+u*s)*(1-t)+[.15,.38,1.05][k]*t+g*[1,.36,.42][k])})};
    const mixT=(c,e,ca,y)=>{const w=clamp((4-e)/5,0,1);if(!w)return c;const d=dusk(e,ca,y);return c.map((v,k)=>v*(1-w)+d[k]*w)};
    return{lut,trans,solve(se,bM){const at=[],E_=se*180/PI;for(let i=0;i<NE;i++){const y=(i/(NE-1))**2;for(let j=0;j<NA;j++){const ca=Math.cos(j/(NA-1)*PI),c=mixT(ray(se,y,ca,bM),E_,ca,y),q=(i*NA+j)*4;for(let k=0;k<3;k++)data[q+k]=half(Math.min(c[k],60));data[q+3]=half(1)}}lut.needsUpdate=true;
      const hz=ca=>{const a=ray(se,.012,ca,bM),b=ray(se,.05,ca,bM);return mixT(a.map((v,i)=>(v*.6+b[i]*.4)*[.99,.965,1.08][i]),E_,ca,.02)};
      const mean=[0,0,0];for(const c of[1,.5,0,-.5,-1])mixT(ray(se,.12,c,bM),E_,c,.12).forEach((v,i)=>mean[i]+=v/5);
      return{h:[hz(.985),hz(0),hz(-1)],mean,top:mixT(ray(se,.97,0,bM),E_,0,.97),sun:trans(.12,Math.sin(se),bM)}}}})();
  U.sky=v(AIR.lut);U.deep=v(0);
  /* one table for every material: horizon colors toward, beside and away from the sun; sun direction; cloud drift, cloud shade, and lying snow in uAtm[4].w, 0 to 1.
     Low cloud: height of its base in feet in uAtm[1].w (0 is none), how thick it is per foot in uAtm[5].w, and the tower lights' glow inside it in uAtm[5].rgb */
  const ATM=new Float32Array(24);ATM[0]=.5;U.atm={value:ATM};for(const k of['standard','physical','basic','lambert','phong'])if(T.ShaderLib[k])T.ShaderLib[k].uniforms.uAtm=U.atm;
  const AIRG=`uniform vec4 uAtm[6];
float ch(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float cn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ch(i),ch(i+vec2(1,0)),f.x),mix(ch(i+vec2(0,1)),ch(i+vec2(1,1)),f.x),f.y);}
/* color of the air at the horizon in direction d */
vec3 airAt(vec3 d){float c=dot(normalize(d.xz+1e-5),normalize(uAtm[3].xz+1e-5));vec3 a=uAtm[0].rgb,b=uAtm[1].rgb,e=uAtm[2].rgb;return c>0.?mix(b,a,c*c*(.35+.65*c*c)):mix(b,e,-c);}
/* cloud cover over a point on the cloud plane, feet */
float cover(vec2 p){p=mat2(.8,.6,-.6,.8)*p/5600.-uAtm[4].xz;p+=vec2(cn(p*1.7+3.),cn(p.yx*1.9+8.))*.7;float b=cn(p)*.48;p=mat2(.6,.8,-.8,.6)*p;b+=cn(p*2.3+5.)*.27;p=mat2(.8,-.6,.6,.8)*p;b+=cn(p*5.3+1.)*.16+cn(p*12.1)*.09;return smoothstep(1.-uAtm[0].w,1.-uAtm[0].w+.2,b*.92+.04);}
/* low cloud between a and b, as optical depth; its ragged underside is about 180 feet deep */
float lowR(float t){return t<0.?0.:t<1.?t*t*.5:t-.5;}
float lowOd(vec3 a,vec3 b){float B=uAtm[1].w;if(B<=0.)return 0.;vec2 q=b.xz/420.+uAtm[4].xz*13.3;B+=(cn(q)*.65+cn(q*2.7+5.)*.35-.5)*200.-90.;float y0=(a.y-B)/180.,y1=(b.y-B)/180.,d=y1-y0;return max(0.,abs(d)>.02?(lowR(y1)-lowR(y0))/d:clamp(y0,0.,1.))*length(b-a)*uAtm[5].w;}
/* its color in direction d, with the tower's lights caught in it */
vec3 lowCol(vec3 o,vec3 d,float l){vec2 p=d.xz/(abs(d.y)+.3)*2.+uAtm[4].xz*6.;float t=clamp(-dot(o.xz,d.xz)/max(dot(d.xz,d.xz),1e-4),0.,l);vec3 P=o+d*t;
 return airAt(d)*(1.+.16*max(d.y,0.)+.05*sin(p.x*1.7+1.4*sin(p.y*1.3))*sin(p.y*2.1+1.1*sin(p.x*1.9)))+uAtm[5].rgb*exp(-length(P.xz)/250.)*smoothstep(uAtm[1].w-160.,uAtm[1].w+60.,P.y)*exp(-max(P.y-1250.,0.)/170.);}`;
  const SHADE=`float cvS_=-1.;float cvShade(vec2 p){p=mat2(.8,.6,-.6,.8)*p/5600.-uAtm[4].xz;p+=(cn(p*1.7+3.)-.5)*.7+.35;float b=cn(p)*.56;p=mat2(.6,.8,-.8,.6)*p;b+=cn(p*2.3+5.)*.44;return smoothstep(1.-uAtm[0].w,1.-uAtm[0].w+.24,b*.92+.04);}`;
  CH.fog_pars_vertex='#ifdef USE_FOG\nvarying vec3 vFw;\n#endif';CH.fog_vertex='#ifdef USE_FOG\nvFw=(vec4(mvPosition.xyz,0.)*viewMatrix).xyz;\n#endif';
  CH.fog_pars_fragment='#ifdef USE_FOG\nuniform vec3 fogColor;uniform float fogNear,fogFar;varying vec3 vFw;\n'+AIRG+SHADE+'\n#endif';
  CH.fog_fragment=`#ifdef USE_FOG
float fd_=length(vFw),hz=max(0.,fd_-fogNear)/fogFar;vec3 ad_=airAt(vFw),tr_=exp(-(hz*hz/(hz+.24)*vec3(.82,1.,1.26)+3.2*hz*hz*hz));
gl_FragColor.rgb=min(gl_FragColor.rgb,vec3(40.))*tr_+ad_*(1.-tr_);
if(uAtm[1].w>0.){float lo_=lowOd(cameraPosition+vFw*min(fogNear/max(fd_,1.),1.),cameraPosition+vFw);if(lo_>.001)gl_FragColor.rgb=mix(lowCol(cameraPosition,vFw/max(fd_,.001),fd_),gl_FragColor.rgb,exp(-lo_));}
#endif`;
  /* clouds shade the city */
  {const a=CH.shadowmap_pars_fragment;CH.shadowmap_pars_fragment=a.replace('return r;}','\n#ifdef USE_FOG\nif(uAtm[4].y>0.&&r>.001){if(cvS_<0.){vec3 w=vFw+cameraPosition,s=uAtm[3].xyz;cvS_=cvShade(w.xz+s.xz/max(s.y,.15)*(4200.-w.y))*smoothstep(500.,3000.,length(w.xz));}r*=1.-uAtm[4].y*cvS_;}\n#endif\nreturn r;}');if(a==CH.shadowmap_pars_fragment)console.warn('ERR cloud shade patch missed')}

  const nz=(()=>{const N=256,a=new Uint8Array(N*N),d=new Uint8Array(N*N*4);let s=9301;for(let i=0;i<N*N;i++){s=(s*1103515245+12345)&0x7fffffff;a[i]=s>>>16&255}for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x;d[i*4]=a[i];d[i*4+1]=a[((y+17)%N)*N+(x+37)%N];d[i*4+3]=255}const t=new T.DataTexture(d,N,N,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;return t})();
  const SKY=AIRG.replace('+.2,b*.92','+.36,b*.92+.05').replace('cn(p*5.3+1.)*.16+cn(p*12.1)*.09','cn(p*5.3+1.)*.12+.065').replace(/float cn\(vec2 p\)\{.*\}/,'uniform sampler2D nz;float cn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return texture2D(nz,(i+f+.5)/256.).r;}')+`uniform sampler2D lut;uniform vec3 s,sunc;uniform float n,dark,cov,grey,disc,pre,ml,near0;uniform vec3 mo,tint;uniform sampler2D tCl;uniform vec2 ip;uniform float sat;uniform vec3 top,hor;
float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);vec2 r=texture2D(nz,(i.xz+vec2(37.,17.)*i.y+f.xz+.5)/256.).rg;return mix(r.x,r.y,f.y);}
float cc_;float puff(vec3 p,float lo){float y=(p.y-4200.)/1250.;if(y<0.||y>1.)return 0.;float c=lo>1.5?cc_:cover(p.xz+(vec2(n3(p/vec3(620.,430.,620.)+4.),n3(p.zyx/vec3(620.,430.,620.)+19.))-.5)*1100.);if(lo<.5)cc_=c;if(c<=0.)return 0.;float top=.10+.90*c*c;float sh=smoothstep(0.,.07,y)*(1.-smoothstep(top*.45,top,y));vec3 q=p/vec3(860.,520.,860.)-vec3(uAtm[4].x,0.,uAtm[4].z)*6.5;float d=n3(q)*.52+n3(q*2.1+3.)*.27;if(lo<.5)d+=n3(q*4.3+7.)*.14+n3(q*8.7)*.07;else d+=.105;return clamp((c*1.25*sh-(1.-d)*.8*(1.-.25*c))*2.2,0.,1.);}
vec3 base(vec3 q){float y=max(q.y,0.);float c=dot(normalize(q.xz+1e-5),normalize(s.xz+1e-5));vec3 k=texture2D(lut,vec2((acos(clamp(c,-1.,1.))/3.14159*31.+.5)/32.,(sqrt(y)*31.+.5)/32.)).rgb;
 float l_=dot(k,vec3(.3,.6,.1));k=max(vec3(0.),mix(vec3(l_),k,1.+.42*smoothstep(.0,.2,s.y)*smoothstep(.0,.25,y)));vec3 g=dot(uAtm[1].rgb,vec3(.3,.6,.1))*vec3(.95,1.,1.05)*(1.+1.1*y);k=mix(k,g,grey);if(tint.b<.99)k=mix(k,vec3(dot(k,vec3(.3,.6,.1))),.7)*tint;return k+n*(vec3(.0019,.0031,.0078)+vec3(.0082,.0082,.0112)*exp(-y*6.)+cov*vec3(.0085,.0058,.0034)*(.45+.55*exp(-y*3.)));}
/* light scattered toward the eye, and what still gets through */
vec4 clouds(vec3 q,float N,float j){if(cov<=.01||q.y<=.008)return vec4(0.,0.,0.,1.);float k=max(dot(q,s),0.),a=1.;vec3 ro=vec3(cameraPosition.x,min(cameraPosition.y,3000.),cameraPosition.z);float t0=(4200.-ro.y)/q.y,t1=(5450.-ro.y)/q.y;t1=min(t1,t0+8000.);float dt=(t1-t0)/N,far=exp(-t0/42000.);
  vec3 L=vec3(0.),amb=mix(base(vec3(0.,1.,0.)),uAtm[1].rgb,.5);float ph=.55+1.6*pow(k,10.)+.35*k;
  for(float i=0.;i<32.;i++){if(i>=N||a<.03)break;vec3 p=ro+q*(t0+dt*(i+j));float d=puff(p,0.);if(d<=0.)continue;float o=puff(p+s*300.,2.)+puff(p+s*800.,1.)*1.4;float e=exp(-d*dt*.0030);float up=clamp((p.y-4200.)/1250.,0.,1.);
   vec3 li=sunc*(exp(-o*1.5)*.8+.2*exp(-o*.35))*ph*1.05+amb*(.6+.6*up)+n*vec3(.05,.033,.02)*(1.-up);L+=a*(1.-e)*li;a*=e;}
  float v=far*smoothstep(.008,.05,q.y);return vec4(L*v,mix(1.,a,v));}
vec3 sky(vec3 q){if(sat>.5)return mix(hor,top,1.-exp(-max(q.y,0.)*12.));vec3 air=airAt(q);vec3 c=mix(air,base(q),smoothstep(-.002,.07,q.y));
 float k=max(dot(q,s),0.),a=1.;
 if(cov>.01&&q.y>.008){vec2 r=q.xz/(q.y+.35);r+=(vec2(cn(r*1.3),cn(r.yx*1.5+7.))-.5)*1.1;float ci=smoothstep(.50,.95,cn(r*vec2(1.6,2.7))*.55+cn(r*vec2(4.1,6.3)+4.)*.3+cn(r*13.)*.15)*.2*(1.-grey)*smoothstep(.05,.3,q.y);c+=ci*(sunc*.16+uAtm[1].rgb*.2);
  vec4 w=vec4(0.);if(pre>.5){vec2 u=gl_FragCoord.xy*ip;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)w+=texture2D(tCl,u+vec2(x,y)*ip*2.2)*(x==0?2.:1.)*(y==0?2.:1.)/16.;}else w=clouds(q,8.,.5);
  a=w.a;c=c*a+w.rgb;c=mix(c,mix(base(q),uAtm[1].rgb*.8,.5),grey*.75*smoothstep(.008,.16,q.y));}
 c+=sunc*(.075*pow(k,40.)+.03*pow(k,6.))*(1.-grey)*(1.-smoothstep(.15,.5,s.y))*(1.-n)*step(0.,q.y+.01);c+=sunc*pow(k,2600.)*24.*disc*a*(1.-grey)*step(0.,q.y+.01);
 /* the moon, half again its real size, lit from where the sun is */
 float mk=dot(q,mo);if(ml>0.&&mk>.995&&disc>.5){vec3 X=normalize(cross(vec3(0.,1.,0.),mo)),Y=cross(mo,X);vec2 m=vec2(dot(q,X),dot(q,Y))/.0070;float r=dot(m,m);if(r<1.){vec3 N=X*m.x+Y*m.y-mo*sqrt(1.-r);c+=vec3(1.,.965,.89)*ml*a*(1.-grey)*smoothstep(-.03,.22,dot(N,s))*mix(.5,1.,smoothstep(.28,.62,cn(m*1.5+11.)*.6+cn(m*3.4+4.)*.4))*smoothstep(1.,.88,r);}
  c+=vec3(.9,.95,1.)*ml*n*(1.-grey)*(.012+.05*(1.-a))*exp(-(1.-mk)*2600.);}
 if(disc<.5){float l=dot(c,vec3(.3,.6,.1));c=mix(c,mix(vec3(l),c,.4)*vec3(1.05,1.,.93),smoothstep(-.02,.15,s.y));}if(uAtm[1].w>0.){float o=lowOd(cameraPosition+q*near0,cameraPosition+q*9000.);if(o>.001)c=mix(lowCol(cameraPosition,q,9000.),c,exp(-o));}return mix(c,vec3(.012,.016,.022),dark);}`;
  const skyM=new T.ShaderMaterial({side:1,depthWrite:false,fog:false,uniforms:{sat:U.sat,top:U.top,hor:U.hor,nz:v(nz),s:U.sund,uAtm:U.atm,lut:U.sky,sunc:v(new T.Color()),n:U.deep,dark:U.dark,cov:U.cloud,grey:U.grey,disc:v(1),pre:v(0),mo:v(new T.Vector3(0,-1,0)),tint:v(new T.Vector3(1,1,1)),ml:v(0),near0:v(0),tCl:v(null),ip:v(new T.Vector2())},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=(projectionMatrix*modelViewMatrix*vec4(position,1.)).xyww;}',fragmentShader:'varying vec3 d;'+SKY+'void main(){gl_FragColor=vec4(sky(normalize(d)),1.);}'});
  /* clouds are marched at half size, then smoothed as the sky samples them */
  const cloudM=new T.ShaderMaterial({side:1,depthWrite:false,depthTest:false,uniforms:skyM.uniforms,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*position,1.)).xyww;}',fragmentShader:'varying vec3 d;'+SKY+'void main(){gl_FragColor=clouds(normalize(d),24.,fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))));}'}),cloudS=new T.Scene(),cloudO=new T.Mesh(new T.SphereGeometry(100,32,20),cloudM);cloudO.frustumCulled=false;cloudS.add(cloudO);
  const cloudT=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,format:T.RGBAFormat,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false});
  function cloudPass(){const u=skyM.uniforms;if(U.cloud.value<=.01||U.dark.value||cam.position.y>4100)return false;u.pre.value=0;u.tCl.value=null;R.setRenderTarget(cloudT);R.render(cloudS,cam);u.tCl.value=cloudT.texture;u.ip.value.set(1/PW,1/PH);return true}
  const sky=new T.Mesh(new T.SphereGeometry(40000,32,20),skyM);sky.frustumCulled=false;sky.renderOrder=9;sc.add(sky);
  const pm=new T.PMREMGenerator(R);let env=null,lastEl=9,lastAz=9;

  /* rain and snow, slanted by the wind */
  /* b is the box of air around the eye that holds the drops: small on the deck, so they fall thickly close by */
  const FALL='uniform float t,h;uniform vec3 c,w,b;vec3 drop(vec3 p,float v){p+=vec3(w.x,-v,w.z)*mod(t,4000.);return mod(p-c,b)-b*.5+c;}';
  const RN=9000,rainM=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:U.t,c:v(new T.Vector3()),w:v(new T.Vector3()),b:v(new T.Vector3(170,120,170)),a:v(0),o:v(.2)},vertexShader:'attribute float e;varying float f;'+FALL.replace(',h','')+'void main(){vec3 p=drop(position,62.);f=e;p-=vec3(w.x,-62.,w.z)*e*.042;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',fragmentShader:'uniform float a,o;varying float f;void main(){gl_FragColor=vec4(vec3(.75,.8,.86)*a,o*f+.03);}'});
  const rain=(()=>{const p=[],e=[];for(let i=0;i<RN;i++){const x=hash(i)*170,y=hash(i*2.1)*120,z=hash(i*3.7)*170;p.push(x,y,z,x,y,z);e.push(0,1)}const g=geo(p);g.setAttribute('e',new T.Float32BufferAttribute(e,1));const o=new T.LineSegments(g,rainM);o.frustumCulled=false;o.visible=false;sc.add(o);return o})();
  const snowM=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:U.t,c:rainM.uniforms.c,b:rainM.uniforms.b,w:v(new T.Vector3()),a:rainM.uniforms.a,h:v(900)},vertexShader:FALL+'varying float f;void main(){float k=fract(position.x*7.3+position.z*3.1);vec3 p=drop(position,3.6+2.4*k);p.x+=sin(t*.9+k*40.)*1.1;p.z+=cos(t*.8+k*31.)*1.1;vec4 e=viewMatrix*vec4(p,1.);float d=max(1.,-e.z);gl_Position=projectionMatrix*e;gl_PointSize=clamp(h*.085/d,1.5,15.);f=smoothstep(1.5,5.,d)*mix(1.,.55,smoothstep(30.,85.,d));}',fragmentShader:'uniform float a;varying float f;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;gl_FragColor=vec4(vec3(.95,.97,1.)*a*1.25,f*(1.-r)*.85);}'});
  const snow=(()=>{const p=[];for(let i=0;i<RN;i++)p.push(hash(i*1.3)*170,hash(i*2.9)*120,hash(i*4.1)*170);const o=new T.Points(geo(p),snowM);o.frustumCulled=false;o.visible=false;sc.add(o);return o})();

  /* ----- rendered reflections: two cube maps, one at street level and one high up, refreshed a few faces per frame ----- */
  const HF=T.HalfFloatType,cubes=[70,560].map(y=>{const t=new T.WebGLCubeRenderTarget(512,{type:HF,format:T.RGBAFormat,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter}),c=new T.CubeCamera(8,60000,t);c.position.set(0,y,0);c.updateMatrixWorld(true);return{t,c}});
  U.cu0.value=cubes[0].t.texture;U.cu1.value=cubes[1].t.texture;let job=0;
  const HIDE=()=>[...tiers,mg,lifts,room,ring,rain,snow,names,stars,bolt];
  const hidden=(l,fn)=>{const s=l.map(o=>o&&o.visible);l.forEach(o=>o&&(o.visible=false));try{fn()}finally{l.forEach((o,i)=>o&&(o.visible=s[i]))}};
  function cubeStep(n){if(!job)return;const nu=R.shadowMap.needsUpdate,rk=U.refK.value;R.shadowMap.needsUpdate=false;U.refK.value=0;hidden(HIDE(),()=>{const cs=city.visible,p=sky.position.clone(),fn=sc.fog.near,ff=sc.fog.far;const tp=U.top.value.clone(),gr=tp.r*.3+tp.g*.6+tp.b*.1;U.top.value.lerp(new T.Color(gr,gr,gr),.35);city.visible=!!S.on.city&&!U.dark.value;skyM.uniforms.disc.value=0;sc.fog.near=900;sc.fog.far=Math.min(16000,now.vis);skyM.uniforms.near0.value=900;
      while(n-->0&&job){const k=12-job,b=cubes[Math.floor(k/6)],f=k%6;sky.position.copy(b.c.position);sky.updateMatrixWorld();b.t.texture.generateMipmaps=f==5;R.setRenderTarget(b.t,f);R.clear();R.render(sc,b.c.children[f]);job--}
      R.setRenderTarget(null);U.top.value.copy(tp);skyM.uniforms.disc.value=1;sky.position.copy(p);city.visible=cs;sc.fog.near=fn;sc.fog.far=ff});R.shadowMap.needsUpdate=nu;U.refK.value=rk;
    if(!job){if(env)env.dispose();env=pm.fromCubemap(cubes[1].t.texture);sc.environment=env.texture;U.cuK.value=1}}

  /* wet streets: the scene from under the road */
  const refT=new T.WebGLRenderTarget(4,4,{type:HF,format:T.RGBAFormat,minFilter:T.LinearFilter,magFilter:T.LinearFilter}),refC=new T.PerspectiveCamera();U.ref.value=refT.texture;
  function mirrorPass(){const on=U.wet.value>.02&&q>0&&!walking&&cam.position.y<1600&&!U.dark.value;U.refK.value=on?1:0;if(!on)return;const y=-.45,d=new T.Vector3();cam.getWorldDirection(d);refC.fov=cam.fov;refC.aspect=cam.aspect;refC.near=cam.near;refC.far=cam.far;refC.updateProjectionMatrix();refC.position.set(cam.position.x,2*y-cam.position.y,cam.position.z);refC.up.set(0,1,0);refC.lookAt(refC.position.x+d.x,refC.position.y-d.y,refC.position.z+d.z);refC.updateMatrixWorld();
    U.refM.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(refC.projectionMatrix).multiply(refC.matrixWorldInverse);
    hidden([...sc.children.filter(o=>[m.ground,m.walk,m.water].includes(o.material)),...city.children.filter(o=>[m.paint,m.yellow].includes(o.material)),names,rain,snow,ring,stars,bolt],()=>{const p=sky.position.clone();sky.position.copy(refC.position);R.setRenderTarget(refT);R.clear();R.render(sc,refC);R.setRenderTarget(null);sky.position.copy(p)})}

