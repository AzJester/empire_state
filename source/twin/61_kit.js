  /* ----- interior kit: one material whose light is baked per floor, a geometry builder in model axes, people, a mirrored floor -----
     Light field: a texture over the plan with daylight from every window (blocked by the core) and lamp light, so rooms fall off from the glass.
     aK picks the surface: see KIND. Everything here is illustrative except the lobby items listed in 62_lobby.js. */
  const KIND={paint:0,screen:1,lamp:2,metal:3,wood:4,carpet:5,concrete:6,acoustic:7,exit:8,plastic:9,fabric:10,leaf:11,estral:12,rose:13,black:14,terrazzo:15,alu:16,mural:17,rib:18,plank:19,shop:20,clock:21,cove:22,gold:23,paver:24,panel:25,art:26,goods:29,vit:30,lit:27,glow:28};
  const px1=(r,g,b,a)=>{const t=new T.DataTexture(new Uint8Array([r,g,b,a]),1,1,T.RGBAFormat);t.needsUpdate=true;return t};
  const IU={tL:v(px1(0,128,128,0)),tO:v(px1(255,255,255,255)),tMu:v(px1(200,200,200,255)),tMi:v(px1(0,0,0,255)),uMM:v(new T.Matrix4()),uMK:v(0),uB4:v(new T.Vector4(0,0,1,1)),uFz:v(0),uCh:v(10),uEl:v(1),uDc:v(new T.Color(1,1,1)),uWm:v(new T.Color(1,.93,.82)),uCp:v(new T.Color(.3,.3,.32)),uSty:v(0),uOut:v(0),uHm:v(1),uSn:v(0)};
  const mI=std({vertexColors:true,roughness:.8}),mP=std({roughness:.85});
  /* interior glass: nearly clear face on, more reflective at a grazing angle, lit by the room */
const mGl=new T.ShaderMaterial({uniforms:{uEl:IU.uEl,uWm:IU.uWm,uDc:IU.uDc},transparent:true,depthWrite:false,side:2,vertexShader:'varying vec3 vq,vw;void main(){vec4 q=modelMatrix*vec4(position,1.);vw=q.xyz;vq=q.xyz-cameraPosition;gl_Position=projectionMatrix*viewMatrix*q;}',
    fragmentShader:`varying vec3 vq,vw;uniform float uEl;uniform vec3 uWm,uDc;void main(){vec3 n=normalize(cross(dFdx(vw),dFdy(vw))),v=normalize(vq);float c=abs(dot(n,v)),f=pow(1.-c,4.);vec3 r=reflect(v,n);
      /* the room behind the viewer, reduced to a lit ceiling band, a wall and a floor */
      float up=r.y/max(length(r.xz),.05),b=smoothstep(.30,.36,up)*smoothstep(.62,.50,up),fl=smoothstep(-.05,-.35,up);vec3 e=uWm*uEl*(.20+1.05*b+.18*fl)+uDc*.10;gl_FragColor=vec4(e*vec3(.93,1.,.98),clamp(.045+.07*b+.5*f,0.,.8));}`,extensions:{derivatives:true}});mI.envMapIntensity=.0;mP.envMapIntensity=.05;
  const LITE=`uniform sampler2D tL,tO;uniform vec4 uB4;uniform float uFz,uCh,uEl,uOut,uHm,uSn;uniform vec3 uDc,uWm;
vec3 inLight(vec3 p,vec3 n){vec2 q=vec2((p.x-uB4.x)/uB4.z,(-p.z-uB4.y)/uB4.w);vec4 L=texture2D(tL,q);vec2 d=(L.gb*2.-1.);float dy=L.r*L.r*1.6,el=L.a*L.a*1.5,h=p.y-uFz;
 float w=dot(n.xz,vec2(d.x,-d.y));vec3 day=uDc*dy*max(.12,(n.y>.6?.8:n.y<-.6?.5:.5+.62*w));
 float e=n.y>0.?mix(.72,1.,n.y):mix(.72,h>uCh*.75&&uCh<20.?1.02:.52,-n.y);e*=mix(1.,.86+.3*clamp(h/uCh,0.,1.),1.-abs(n.y));
 vec3 r=day+uWm*uEl*el*e;float ao=1.;if(abs(n.y)<.6)ao=(1.-.32*exp(-max(h,0.)*1.7))*(1.-.22*exp(-max(uCh-h,0.)*1.6));
 return r*ao;}
/* what a polished surface sees: ceiling lamps above, walls around, windows to one side */
vec3 inRefl(vec3 p,vec3 r,float k){vec2 q=vec2((p.x-uB4.x)/uB4.z,(-p.z-uB4.y)/uB4.w);vec4 L=texture2D(tL,q);vec2 d=L.gb*2.-1.;float up=smoothstep(-.1,.75,r.y),el=L.a*L.a*1.5;
 vec3 c=uWm*uEl*el*mix(.3,.7,up);vec2 g=(p.xz+r.xz/max(r.y,.12)*max(uCh-(p.y-uFz),0.))/vec2(8.,10.);float ln=smoothstep(.36,.3,abs(fract(g.x)-.5)*1.)*smoothstep(.2,.14,abs(fract(g.y)-.5));c+=uWm*uEl*ln*step(.12,r.y)*step(uCh,20.)*k*1.5;
 c+=uDc*L.r*L.r*1.3*smoothstep(.1,.9,dot(normalize(r.xz+1e-4),vec2(d.x,-d.y)))*(1.-abs(r.y));return c;}
`;
  const IUU=Object.assign({},IU);
  patch(mI,{u:IUU,vd:'attribute float aK;varying float vK;',vb:'vK=aK;',
    fd:`varying float vK;uniform sampler2D tMu,tMi;uniform mat4 uMM;uniform float uMK,uSty;uniform vec3 uCp;float gR,gM,gF;vec3 gE,gS;
${LITE}
/* rounded stone chips: x cover, y random color */
vec4 chip(vec2 p){vec2 i=floor(p),f=fract(p);vec4 o=vec4(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y)),c=i+g;float a=h1(c+.5),b=h1(c+7.3),r=.16+.30*h1(c+3.1);vec2 d=g+vec2(a,b)*.8+.1-f;float t=a*6.28;d=vec2(d.x*cos(t)-d.y*sin(t),d.x*sin(t)+d.y*cos(t));d.x*=1.+.7*b;float l=length(d)*(1.+.14*sin(atan(d.y,d.x)*3.+b*9.));float m=smoothstep(r,r-.09,l);if(m>o.x)o=vec4(m,h1(c+11.),0.,0.);}return o;}
float rdg(vec2 p){return 1.-abs(2.*fb(p)-1.);}
vec3 stone_(vec2 s,vec2 pn,vec3 base,vec3 dark,vec3 red,float rk){vec2 id=floor(s/pn);float h=h1(id+7.);vec2 q=s*vec2(h>.5?1.:-1.,1.)+vec2(h*70.,h1(id+3.)*50.);
 vec2 w=q+vec2(fb(q*.33)*3.2,fb(q*.33+9.)*2.4);float cl=fb(w*.55),v1=smoothstep(.93,.995,rdg(w*vec2(.32,.2)+cl)),v2=smoothstep(.9,1.,rdg(w*.95+5.));
 vec3 c=mix(base,dark,smoothstep(.35,.75,cl)*.7);c=mix(c,red,smoothstep(.55,.8,fb(w*vec2(.42,.3)+21.))*rk);c=mix(c,base*1.55+.04,v1*.4+v2*.16);c*=.94+.12*ns(q*11.);
 vec2 e=min(fract(s/pn),1.-fract(s/pn))*pn;return c*(1.-.4*(1.-smoothstep(.012,.05,min(e.x,e.y))));}
vec3 mir(vec3 p,vec2 n,float bl){vec4 q=uMM*vec4(p,1.);vec2 u=q.xy/q.w+n;vec3 c=vec3(0.);float w=0.;for(int i=-2;i<=2;i++)for(int j=-1;j<=1;j++){float k=exp(-float(i*i+j*j)*.35);c+=min(texture2D(tMi,u+vec2(float(j)*.6,float(i))*bl).rgb,vec3(5.))*k;w+=k;}return c/w;}
`,
    col:`float K=floor(vK+.5);vec3 Nw=normalize(vG)*(gl_FrontFacing?1.:-1.);vec2 sp=facade(vP,Nw);float fpx=max(fwidth(sp.x),fwidth(sp.y)),hh=vP.y-uFz;gR=.75;gM=0.;gF=0.;gE=vec3(0.);gS=vec3(0.);vec3 bc=diffuseColor.rgb;float fine=1.-smoothstep(.03,.3,fpx);
if(K==0.){bc*=.97+.05*ns(sp*3.);gR=.7;}
else if(K==1.){vec2 s=vec2(dot(vP.xz,vec2(abs(Nw.z)>.5?1.:0.,abs(Nw.z)>.5?0.:1.)),hh);float sd=h1(floor(vP.xz*.21));vec2 g=floor(s*vec2(7.,9.));float t=step(.42,h1(g+sd*50.))*step(.25,fract(s.y*9.));vec3 a=mix(vec3(.72,.78,.86),vec3(.05,.07,.11),step(.55,sd));vec3 b=mix(vec3(.18,.26,.42),vec3(.35,.75,.62),step(.55,sd));bc=vec3(.02);gE=mix(a,b,t*.65)*.42*(.25+.75*step(.12,uEl));gR=.25;}
else if(K==2.){gE=uWm*7.*uEl;bc=vec3(.75);}
else if(K==3.){gR=.32;gM=1.;gF=.55;bc*=.9+.14*ns(vec2(sp.x*30.,sp.y*1.5))*fine;}
else if(K==4.){float g=ns(vec2(sp.x*1.2,sp.y*16.)+ns(sp)*3.);bc*=.78+.36*g;gR=.5;gF=.045;}
else if(K==5.){vec2 t=sp/1.64;vec2 i=floor(t);float r=h1(i+uSty*13.),o=mod(i.x+i.y,2.);vec2 dq=o>.5?sp.yx:sp;bc=uCp*(.86+.28*r);bc*=1.+(.32*(ns(vec2(dq.x*22.,dq.y*2.))-.5)+.3*(h1(floor(sp*36.))-.5))*fine;vec2 e=min(fract(t),1.-fract(t));bc*=1.-.16*(1.-smoothstep(.0,.02+fpx,min(e.x,e.y)))*fine;gR=.95;}
else if(K==6.){float n1=fb(sp/5.),n2=fb(sp/.9);bc=vec3(.34,.33,.315)*(.72+.42*n1+.16*n2);bc*=1.-.35*smoothstep(.985,1.,rdg(sp/19.))*fine;vec2 e=min(fract(sp/15.),1.-fract(sp/15.))*15.;bc*=1.-.4*(1.-smoothstep(.02,.05+fpx,min(e.x,e.y)));gR=.28;gF=.055;}
else if(K==7.){vec2 e=min(fract(sp/2.),1.-fract(sp/2.))*2.;float g=1.-smoothstep(.03,.05+fpx,min(e.x,e.y)),ff=1.-smoothstep(.006,.022,fpx);bc=vec3(.86,.855,.84);bc*=1.-.13*ff*smoothstep(.62,.82,ns(sp*46.))-.07*ff*smoothstep(.6,.85,ns(sp*95.+9.));bc=mix(bc,vec3(.93),g*.7*(1.-smoothstep(.2,.8,fpx)));bc*=1.-.16*(smoothstep(.02,.0,abs(min(e.x,e.y)-.055)))*(1.-smoothstep(.02,.08,fpx));gR=.95;}
else if(K==8.){gE=vec3(1.5,.05,.03);bc=vec3(.05);}
else if(K==9.){gR=.35;gF=.045;}
else if(K==10.){bc*=.8+.36*ns(sp*24.)*fine+.18*(1.-fine);gR=.95;}
else if(K==11.){bc*=.6+.8*ns(vP.xy*6.+vP.z*5.);gR=.5;gF=.04;}
else if(K==12.){bc=stone_(sp+vec2(vP.z,0.)*step(.5,abs(Nw.y)),vec2(5.4,3.6),vec3(.125,.112,.115),vec3(.045,.04,.043),vec3(.16,.055,.048),.55);gR=.12;gF=.055;}
else if(K==13.){bc=stone_(sp,vec2(6.6,4.2),vec3(.385,.315,.285),vec3(.235,.19,.175),vec3(.235,.10,.08),.6);gR=.14;gF=.05;}
else if(K==14.){bc=vec3(.012,.011,.013)+.05*smoothstep(.955,1.,rdg(sp*.5));gR=.08;gF=.06;}
else if(K==15.){float z=abs(fract(sp.y/6.4)-.5)*6.4,a=sp.x-z*1.0;float b=fract(a/9.6);vec3 A=vec3(.205,.18,.16),B=vec3(.115,.105,.108),C=vec3(.135,.062,.052);bc=b<.42?A:b<.56?C:b<.9?B:A*1.25;float ed=min(min(abs(b-.42),abs(b-.56)),min(abs(b-.9),min(b,1.-b)))*9.6;float br=1.-smoothstep(.025,.05+fpx,ed);for(int L=0;L<3;L++){float sc_=L==0?9.:L==1?17.:34.;vec4 q=chip(sp*sc_+float(L)*31.);float f_=1.-smoothstep(.22,.6,fpx*sc_);vec3 cc=q.y<.34?bc*1.75+.03:q.y<.62?bc*.5:q.y<.84?mix(bc,vec3(.30,.25,.19),.7):mix(bc,vec3(.15,.05,.04),.6);bc=mix(bc,cc,q.x*f_*(L==0?.62:.5));}bc=mix(bc,vec3(.5,.42,.25),br*.8);gR=.12;gF=.06;}
else if(K==16.){gM=1.;gF=.62;gR=.3;bc=vec3(.74,.75,.76)*(.9+.14*ns(vec2(sp.x*2.,sp.y*24.))*fine);}
else if(K==17.){bc=texture2D(tMu,vec2((vP.x-115.)/91.,.5-vP.z/26.)).rgb;bc*=bc;bc*=.93+.12*h1(floor(vP.xz*3.6));gM=.6;gF=.45;gR=.35;}
else if(K==18.){float z=abs(fract(sp.x/1.5)-.5)*2.;bc*=.62+.42*z;gR=.6;}
else if(K==19.){float w=.5;float r=floor(sp.y/w),o=h1(vec2(r,uSty));vec2 id=vec2(floor((sp.x+o*6.)/5.),r);float c=h1(id+2.);float g=ns(vec2(sp.x*.9+c*40.,sp.y*15.));bc=mix(vec3(.30,.185,.10),vec3(.42,.285,.17),c)*(.76+.38*g);vec2 e=vec2(min(fract((sp.x+o*6.)/5.),1.-fract((sp.x+o*6.)/5.))*5.,min(fract(sp.y/w),1.-fract(sp.y/w))*w);bc*=1.-.5*(1.-smoothstep(.006,.02+fpx,min(e.x,e.y)))*fine;gR=.35;gF=.05;}
else if(K==20.){vec2 g=floor(vec2(sp.x,hh)/vec2(1.1,1.7));float r=h1(g+floor(sp.x/17.)*3.);float r2=h1(g+3.);bc=mix(vec3(.34,.30,.25),mix(vec3(.10,.12,.15),mix(vec3(.38,.13,.09),vec3(.44,.38,.28),step(.5,r2)),step(.35,r2)),step(.45,r)*step(.18,fract(hh/1.7))*step(fract(hh/1.7),.5+.4*r));bc*=.55+.45*step(.07,fract(hh/1.7));gE=bc*.5*uWm;}
else if(K==21.){bc=vec3(.8);}
else if(K==22.){gE=vec3(1.,.86,.66)*5.5;bc=vec3(.6);}
else if(K==23.){gM=1.;gF=.7;gR=.3;bc=vec3(.66,.52,.30);}
else if(K==24.){vec2 t=sp/vec2(2.,2.);float r=h1(floor(t));bc=vec3(.215,.20,.185)*(.8+.4*r)*(.8+.35*fb(sp/3.));vec2 e=min(fract(t),1.-fract(t))*2.;bc*=1.-.45*(1.-smoothstep(.02,.06+fpx,min(e.x,e.y)));bc*=1.-.4*uWet;gR=mix(.8,.3,uWet);gF=.05*uWet;float sn=smoothstep(.0,.45,uSn*1.5-.75*fb(sp*.7)-.22*ns(sp*3.1));bc=mix(bc,vec3(.62,.65,.70),sn*.92);gR=mix(gR,.9,sn);}
else if(K==25.){vec2 pn=vec2(4.,10.);vec2 e=min(fract(sp/pn),1.-fract(sp/pn))*pn;bc*=.95+.08*h1(floor(sp/pn));bc*=1.-.35*(1.-smoothstep(.01,.04,min(e.x,e.y)))*fine;gR=.5;gF=.03;}
else if(K==26.){vec2 g=sp*.55;vec2 w=g+vec2(fb(g),fb(g+5.))*2.;bc=mix(vec3(.55,.14,.08),vec3(.05,.16,.28),smoothstep(.3,.6,fb(w)));bc=mix(bc,vec3(.8,.66,.36),smoothstep(.58,.62,fb(w*1.7+3.)));}
else if(K==27.){gE=bc*1.3;}
else if(K==28.){gE=uDc*1.15*(.85+.2*ns(sp*.4))+uN*vec3(.05,.035,.02);bc=vec3(.05);}
else if(K==29.){float t=smoothstep(-.3,1.,Nw.y);gE=bc*uWm*uEl*(.16+.62*t+.16*abs(Nw.x));gR=.3;gF=.05;}
else if(K==30.){float a=abs(fract(sp.x/2.6)-.5)*2.6,dn=clamp((10.6-hh)/9.,0.,1.);float sc_=exp(-a*a/(.10+1.5*dn))*exp(-dn*1.7);bc*=.9+.12*ns(vec2(sp.x*1.5,hh*14.));gE=bc*uWm*uEl*(.10+1.25*sc_);gR=.6;}
diffuseColor.rgb=bc;`,
    rough:'roughnessFactor=gR;',metal:'metalnessFactor=0.;',
    em:`{vec3 Vd=normalize(vP-cameraPosition),rf=reflect(Vd,Nw);float fr=gF+(1.-gF)*pow(1.-clamp(-dot(Vd,Nw),0.,1.),5.)*(gF>0.?1.-gR*.9:0.);vec3 L=uOut>.5?vec3(0.):inLight(vP,Nw);float ao=1.;if(Nw.y>.6){vec2 q=vec2((vP.x-uB4.x)/uB4.z,(-vP.z-uB4.y)/uB4.w);ao=mix(1.,texture2D(tO,q).r,exp(-max(hh,0.)*1.2));}
if(uOut>.5)diffuseColor.rgb*=ao;vec3 dif=diffuseColor.rgb*L*ao*(1.-gM*.65);vec3 spc=vec3(0.);
if(gF>0.&&uOut<.5){bool fl=Nw.y>.9&&hh<.4&&uMK>.5;vec3 rc=fl?mir(vP,(vec2(ns(sp*3.),ns(sp*3.+7.))-.5)*.004*gR,.0012+.010*gR):inRefl(vP,rf,1.-gR);spc=rc*mix(vec3(1.),bc,gM)*(fl?min(1.,fr*1.5+gF):fr)*ao;}
totalEmissiveRadiance+=dif+spc+gE;if(uOut>.5)totalEmissiveRadiance+=diffuseColor.rgb*uN*(vec3(1.,.72,.45)*.16);}`});
  /* people: aP picks cloth, legs, skin, hair, shoes; aS carries which side swings; aW = pace, phase */
  patch(mP,{u:IUU,vd:'attribute float aP,aS;attribute vec2 aW;attribute vec3 aL;varying float vPt,vR,vT;varying vec3 vL;',
    vt:`float wk=sin(uT*aW.x+aW.y)*step(.01,aW.x);if(aS!=0.){float s=sign(aS);if(abs(aS)<1.5)transformed.z+=wk*s*max(0.,3.05-position.y)*.34;else transformed.z-=wk*s*max(0.,4.7-position.y)*.26;}
float br=sin(${still?'0.':'uT'}*(.7+.3*fract(aW.y))+aW.y*3.);transformed.x+=br*.018*position.y*step(aW.x,.01)*.35;transformed.z+=sin(${still?'0.':'uT'}*.43+aW.y*5.)*.02*position.y*step(aW.x,.01)*.35;`,
    vb:'vPt=aP;vL=aL;vR=fract(aW.y*7.31);vT=fract(aW.y*3.17);if(distance(instanceMatrix[3].xyz,vec3(cameraPosition.x,instanceMatrix[3].y,cameraPosition.z))<4.2)transformed*=0.;',
    fd:`varying float vPt,vR,vT;varying vec3 vL;vec3 Nf;${LITE}`,
    col:`float pt=floor(vPt+.5);vec3 Nw=normalize(vG);Nf=Nw;vec3 q=vL,dc=diffuseColor.rgb;float ax=abs(q.x),fw=max(length(fwidth(q)),1e-4),nr=1.-smoothstep(.012,.05,fw);
vec3 skin=mix(mix(vec3(.58,.37,.275),vec3(.40,.225,.145),smoothstep(.2,.55,fract(vR*5.3))),vec3(.125,.064,.041),smoothstep(.62,.92,fract(vR*5.3)));
float hh_=fract(vR*3.);vec3 hair=hh_<.45?vec3(.016,.012,.010):hh_<.75?vec3(.05,.028,.017):hh_<.9?vec3(.17,.105,.05):vec3(.23,.22,.21);
float st_=ns(vec2(atan(q.x,q.z)*26.,q.y*5.+ns(q.xz*9.)*2.));hair*=.6+.75*st_;
vec2 fa=vec2(q.x*2.6+q.z*2.1+q.y*1.7,q.y*4.6-q.x*2.2),fb_=vec2(q.z*2.9-q.x*2.3-q.y*1.9,q.y*5.2+q.z*2.4);vec3 fo=(vec3(ns(fa),ns(fb_+7.),ns(fa.yx*1.3+3.))*.65+vec3(ns(fa*2.3+4.),ns(fb_*2.2+1.),ns(fb_*2.6+9.))*.35)-.5;
if(vPt>5.75&&vPt<7.25){float m=clamp(vPt-6.,0.,1.);vec3 c=skin;float fr=smoothstep(.05,.14,q.z);
 c=mix(c,c*vec3(1.12,.84,.80),fr*(.55*exp(-dot(vec2(ax-.125,q.y+.075),vec2(ax-.125,q.y+.075))/.0032)+.5*exp(-dot(vec2(q.x,q.y+.115),vec2(q.x,q.y+.115))/.0012)));
 c*=1.-.30*fr*exp(-pow((ax-.095)/.045,2.)-pow((q.y-.018)/.024,2.));
 vec2 e=vec2(ax-.097,q.y+.12*(ax-.097)*0.);float aw=fw*.8,lid=.0165*(1.-pow(e.x/.040,2.)),ey=smoothstep(aw,-aw,abs(e.y+.001)-max(lid,0.))*step(abs(e.x),.040)*fr;
 float ir=length(e-vec2(0.,.001));vec3 ec=mix(vec3(.50,.48,.45),mix(vec3(.05,.028,.015),vec3(.07,.10,.12),step(.8,fract(vR*7.))),smoothstep(.0155+aw,.0155-aw,ir));ec*=smoothstep(.003,.007,ir)*.85+.15;ec*=.72+.28*smoothstep(.016,.002,e.y);
 c=mix(c,ec,ey);c*=1.-.75*.008/(.008+max(aw-.002,0.))*fr*smoothstep(.0035+aw,.0005,abs(e.y-lid))*step(abs(e.x),.043)*step(0.,lid+.002);
 float bw=.0085*(1.-smoothstep(.02,.065,abs(ax-.088))*.6),by=.060+.012*sin((ax-.045)*24.);c=mix(c,hair*.8+skin*.08,fr*.85*smoothstep(bw+aw,bw-aw,abs(q.y-by))*smoothstep(.034,.045,ax)*smoothstep(.158,.14,ax));
 float lp=smoothstep(1.15,.8,length(vec2(q.x/.060,(q.y+.211)/.0235)));c=mix(c,skin*vec3(.92,.56,.54),lp*fr*.75);c*=1.-.62*fr*smoothstep(.0028+aw,.0004,abs(q.y+.211-.0035*cos(q.x*60.)))*smoothstep(.064,.052,ax);
 c*=1.-.55*fr*exp(-pow((ax-.021)/.009,2.)-pow((q.y+.142)/.006,2.))-.2*fr*exp(-pow(q.x/.04,2.)-pow((q.y+.155)/.010,2.));
 c*=1.-.28*smoothstep(-.27,-.38,q.y);
 float hm=smoothstep(.22,.62,m+(st_-.5)*.42);c=mix(c,hair,hm);
 if(fract(vR*13.)>.76){vec2 g=vec2(ax-.099,q.y+.004);float r=length(g*vec2(1.,1.18)+.0*g);r=mix(r,max(abs(g.x)*.98,abs(g.y)*1.35),.5);float gl=smoothstep(.0045+aw,.0015,abs(r-.050));gl=max(gl,smoothstep(.004+aw,.001,abs(q.y-.012))*step(ax,.052));c=mix(c,vec3(.018),gl*fr*(1.-hm)*.007/(.007+max(aw-.002,0.)));}
 diffuseColor.rgb=c;}
else if(pt==0.||pt==5.||pt==10.){float y=q.y,fr=step(.05,q.z)*step(ax,.42)*step(q.z,.6);vec3 c=dc;float k=vT;Nf=normalize(Nw+fo*(pt==10.?.13:.36));
 if(pt==10.){c*=.9+.16*ns(q.xy*42.)*nr;c*=1.-.5*fr*smoothstep(.007+fw,.001,abs(q.x-.05));for(int i=0;i<4;i++)c=mix(c,vec3(.02),fr*smoothstep(.026+fw,.02,length(vec2(q.x+.02,y-.15-.35*float(i)))));c*=1.-.35*smoothstep(.02+fw,.004,abs(ax-.33))*step(abs(y+.05),.16)*fr;}
 else if(k<.36){vec3 sh=mix(c,vec3(.62,.66,.72),.35);if(pt==5.)c=sh*1.05;else{float chk=step(.6,fract(k*17.));c=sh;c*=1.-chk*.22*nr*(smoothstep(.35,.5,abs(fract(q.x*9.)-.5))+smoothstep(.35,.5,abs(fract(y*9.)-.5)));c*=1.-.3*fr*smoothstep(.006+fw,.001,abs(q.x-.035));for(int i=0;i<6;i++)c=mix(c,vec3(.75),fr*.8*nr*smoothstep(.013+fw,.009,length(vec2(q.x,y-.2-.28*float(i)))));if(ax<.52){vec3 tr=vR<.35?vec3(.026,.031,.052):vR<.6?vec3(.034,.034,.037):vR<.8?vec3(.15,.12,.086):vec3(.072,.077,.088);c=mix(c,vec3(.03,.025,.02),step(y,.12));c=mix(c,tr,step(y,.03));c=mix(c,vec3(.45,.42,.36),fr*smoothstep(.045,.035,ax)*smoothstep(.03,.022,abs(y-.075)));}}}
 else if(k<.68){vec3 sh=mix(vec3(.62,.64,.67),vec3(.36,.45,.60),step(.5,fract(k*13.)));vec3 jk=mix(c,vec3(.045,.05,.065),.62);if(pt==5.)c=sh;else{float v=(y-.62)*.215,in_=fr*step(.62,y)*smoothstep(fw,-fw,ax-v);c=jk*(.93+.12*ns(q.xy*60.)*nr);float lp=fr*step(.62,y)*step(ax,v+.105*smoothstep(1.75,1.35,y)+.012);c*=1.+.22*lp;c*=1.-.5*fr*step(.7,y)*smoothstep(.007+fw,.001,abs(ax-v-.105*smoothstep(1.75,1.35,y)));c*=1.-.45*fr*step(y,.62)*smoothstep(.007+fw,.001,abs(q.x+.02));c=mix(c,sh*(.92+.1*fo.x),in_);if(fract(k*29.)>.5)c=mix(c,mix(vec3(.18,.03,.035),vec3(.03,.05,.12),step(.75,fract(k*29.))),in_*smoothstep(fw,-fw,abs(q.x)-.03-.018*(1.72-y)));}}
 else{if(pt==5.)c*=.82;else{c*=1.-.14*nr*smoothstep(.2,.5,abs(fract(atan(q.x,q.z)*22.)-.5));if(ax<.52)c*=1.-.3*smoothstep(.012+fw,.002,abs(y-.0));}}
 c*=1.-(pt==10.?.05:.13)*smoothstep(-.35,.6,fo.x+fo.y*.6);if(pt==5.&&(k<.36||k<.68&&fract(k*29.)<=.5))c=mix(c,skin*.88,fr*smoothstep(fw,-fw,ax-(y-1.71)*.62));c*=1.-.35*smoothstep(.17,.03,abs(ax-.43))*smoothstep(1.35,1.1,y)*step(ax,.5)*.6;diffuseColor.rgb=c;}
else if(pt==1.){vec3 c=vR<.35?vec3(.026,.031,.052):vR<.6?vec3(.034,.034,.037):vR<.8?vec3(.15,.12,.086):vec3(.072,.077,.088);Nf=normalize(Nw+fo*.3);c*=1.-.12*smoothstep(-.35,.6,fo.x+fo.z*.5);c*=.92+.14*ns(vec2(q.x*50.,q.y*20.))*nr;diffuseColor.rgb=c;}
else if(pt==2.)diffuseColor.rgb=skin*(.93+.1*ns(q.xy*20.));
else if(pt==3.)diffuseColor.rgb=hair;
else if(pt==4.)diffuseColor.rgb=vec3(.022,.018,.016);
else{vec3 cp=vR<.3?vec3(.05,.055,.07):vR<.5?vec3(.22,.035,.035):vR<.7?vec3(.30,.27,.22):vR<.85?vec3(.05,.10,.17):vec3(.12,.12,.125);if(pt==9.)cp=mix(cp.zxy,cp,.35)*(.8+.4*step(.5,fract(q.y*7.)));cp*=1.-.3*nr*smoothstep(.15,.5,abs(fract(atan(q.x,q.z)*(pt==9.?14.:20.))-.5));diffuseColor.rgb=cp;}`,
    em:'totalEmissiveRadiance+=uOut>.5?diffuseColor.rgb*uN*vec3(1.,.72,.45)*.2:diffuseColor.rgb*inLight(vP,Nf);'});

  /* geometry builder: positions in model feet (x east, y north, z up) */
  const HX={};const hx=c=>HX[c]||(HX[c]=(q=>[q.r,q.g,q.b])(C3(c)));
  /* the view out, brightened as an eye adapts to a room: this pane multiplies what is behind it by 1 + uG */
  const mPane=new T.ShaderMaterial({uniforms:{uG:v(0)},transparent:true,depthWrite:false,side:2,blending:T.CustomBlending,blendSrc:T.DstColorFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float uG;void main(){gl_FragColor=vec4(vec3(uG),0.);}'});
  /* sky light stays on for the city and the tower outside; indoors these two materials take it from the baked field instead */
  for(const q of[mI,mP]){const f0=q.onBeforeCompile;q.onBeforeCompile=s=>{f0(s);s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.indirectDiffuse*=uHm;')}}
  const GB=()=>{const p=[],n=[],c=[],k=[];const self={p,n,c,k,
    quad(a,b,d,e,N,col,K){const h=hx(col);for(const q of[a,b,d,a,d,e]){p.push(q[0],q[2],-q[1]);n.push(N[0],N[2],-N[1]);c.push(h[0],h[1],h[2]);k.push(K)}return self},
    box(x0,y0,z0,x1,y1,z1,col='#ffffff',K=0,skip=''){const A=[x0,y0],B=[x1,y0],C_=[x1,y1],E=[x0,y1],s=(u,w,N)=>self.quad([...u,z0],[...w,z0],[...w,z1],[...u,z1],N,col,K);s(A,B,[0,-1,0]);s(B,C_,[1,0,0]);s(C_,E,[0,1,0]);s(E,A,[-1,0,0]);if(!skip.includes('t'))self.quad([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1],col,K);if(!skip.includes('b'))self.quad([x0,y1,z0],[x1,y1,z0],[x1,y0,z0],[x0,y0,z0],[0,0,-1],col,K);return self},
    geo(g,col,K,M){const q=g.index?g.toNonIndexed():g;if(M)q.applyMatrix4(M);const a=q.attributes.position.array,b=q.attributes.normal.array,h=hx(col);for(let i=0;i<a.length;i++){p.push(a[i]);n.push(b[i])}for(let i=0;i<a.length/3;i++){c.push(h[0],h[1],h[2]);k.push(K)}return self},   /* already in scene axes */
    cyl(x,y,z0,z1,r0,r1,col,K,seg=12){return self.geo(new T.CylinderGeometry(r1,r0,z1-z0,seg),col,K,new T.Matrix4().makeTranslation(x,(z0+z1)/2,-y))},
    pipe(a,b,r,col,K,seg=10){const L=Math.hypot(b[0]-a[0],b[1]-a[1]),h=Math.abs(b[0]-a[0])>.01;return self.geo(new T.CylinderGeometry(r,r,L,seg,1),col,K,new T.Matrix4().makeRotationFromEuler(h?new T.Euler(0,0,PI/2):new T.Euler(PI/2,0,0)).setPosition((a[0]+b[0])/2,a[2],-(a[1]+b[1])/2))},
    done(){const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(p),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(n),3));g.setAttribute('color',new T.BufferAttribute(new Float32Array(c),3));g.setAttribute('aK',new T.BufferAttribute(new Float32Array(k),1));return g},
    mesh(mt=mI,sh=true){const o=new T.Mesh(self.done(),mt);o.castShadow=sh;o.receiveShadow=true;o.frustumCulled=false;return o}};return self};
  /* EXIT in red letters on a pale sign, readable from the side it faces (s = +1 or -1 along y) */
  const exitSign=(b,x,y,s,z)=>{const K=KIND,w=y+s*.16,L=(u0,v0,u1,v1)=>{const a=x-s*u0,c=x-s*u1;b.box(Math.min(a,c),Math.min(w,w+s*.02),z+v0,Math.max(a,c),Math.max(w,w+s*.02),z+v1,'#ffffff',K.exit)},t=.05;
    b.box(x-.6,Math.min(y,w),z,x+.6,Math.max(y,w),z+.62,'#d9d8d2',K.plastic);
    L(-.46,.12,-.46+t,.5);for(const v of[.12,.285,.45])L(-.46,v,-.27,v+t);
    for(let i=0;i<8;i++){const u=-.2+i*.021,v=.12+i*.0475;L(u,v,u+.055,v+.05);L(-.0-i*.021-.0,v,.055-i*.021,v+.05)}
    L(.13,.12,.18,.5);L(.25,.45,.47,.5);L(.335,.12,.385,.5)};
  const spread=(g,mt,l,colf,sh=true)=>{if(!l.length)return null;const o=new T.InstancedMesh(g,mt,l.length);l.forEach(([x,y,z,r=0,s=1],i)=>{o.setMatrixAt(i,M4.compose(P3.set(x,z,-y),Q.setFromAxisAngle(Y,r),S3.set(s,s,s)))});tint(o,i=>colf?col.copy(C3(colf(i))):col.setRGB(1,1,1));o.frustumCulled=false;o.castShadow=sh;o.receiveShadow=true;return o};

  /* figures: smooth tubes through joints. ring = [x,y,z, half width, half depth] */
  let pp_low=false;const tube=(r0,s0=10,caps=3)=>{const seg=pp_low?Math.max(5,Math.round(s0*.62)):Math.round(s0*1.5),rs=[];for(let i=0;i<r0.length;i++){rs.push(r0[i]);if(!pp_low&&i+1<r0.length&&r0.length>2){const a=r0[Math.max(0,i-1)],b=r0[i],c=r0[i+1],d=r0[Math.min(r0.length-1,i+2)];rs.push(b.map((v,k)=>k<3?(v+c[k])/2+(v+c[k]-a[k]-d[k])/16:Math.max(.01,(v+c[k])/2+(v+c[k]-a[k]-d[k])/16)))}}const pt=[],ix=[],X=new T.Vector3(1,0,0),n=rs.length;
    rs.forEach((r,i)=>{const a=rs[Math.max(0,i-1)],b=rs[Math.min(n-1,i+1)],t=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize(),s=X.clone().addScaledVector(t,-t.x).normalize(),u=new T.Vector3().crossVectors(t,s);for(let j=0;j<seg;j++){const w=j/seg*2*PI,cs=Math.cos(w)*r[3],sn=Math.sin(w)*r[4];pt.push(r[0]+s.x*cs+u.x*sn,r[1]+s.y*cs+u.y*sn,r[2]+s.z*cs+u.z*sn)}});
    for(let i=0;i+1<n;i++)for(let j=0;j<seg;j++){const a=i*seg+j,b=i*seg+(j+1)%seg,c=a+seg,d=b+seg;ix.push(a,b,d,a,d,c)}
    for(const [f,i] of[[1,0],[2,n-1]])if(caps&f){const r=rs[i],k=pt.length/3;pt.push(r[0],r[1],r[2]);for(let j=0;j<seg;j++){const a=i*seg+j,b=i*seg+(j+1)%seg;f==1?ix.push(k,b,a):ix.push(k,a,b)}}
    const g=geo(pt);g.setIndex(ix);g.computeVertexNormals();
    {const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),p=g.attributes.position,q=ix;let s=0;for(let i=0;i<Math.min(q.length,seg*6);i+=3){a.fromBufferAttribute(p,q[i]);b.fromBufferAttribute(p,q[i+1]).sub(a);c.fromBufferAttribute(p,q[i+2]).sub(a);b.cross(c);const m=rs[0];s+=b.dot(a.sub(P3.set(m[0],m[1],m[2])))}
      if(s<0){for(let i=0;i<ix.length;i+=3){const t=ix[i];ix[i]=ix[i+1];ix[i+1]=t}g.setIndex(ix);g.computeVertexNormals()}}
    return g};
  /* closed grid of rings, first and last ring may collapse to a point. kf gives a kind per vertex */
  const pp_loft=(rows,kf)=>{const n=rows.length,m=rows[0].length,pt=[],ks=[],ix=[];rows.forEach((r,j)=>r.forEach((q,i)=>{pt.push(q[0],q[1],q[2]);ks.push(kf?kf(j,i):0)}));for(let j=0;j+1<n;j++)for(let i=0;i<m;i++){const a=j*m+i,b=j*m+(i+1)%m,c=a+m,d=b+m;ix.push(a,d,c,a,b,d)}
    const g=geo(pt);g.setIndex(ix);g.computeVertexNormals();g.setAttribute('k',new T.Float32BufferAttribute(ks,1));return g};
  const pp_SM=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},pp_GS=(a,s)=>Math.exp(-a*a/(2*s*s));
  /* hairline height around the head, by angle from the nose, head center = 0, feet */
  const pp_HL=[[[0,.245],[.45,.25],[.8,.2],[1.1,.09],[1.32,-.02],[1.5,-.03],[1.7,.07],[1.95,-.04],[2.4,-.2],[3.2,-.235]],[[0,.225],[.5,.2],[.85,.11],[1.1,-.02],[1.4,-.12],[1.8,-.16],[2.4,-.2],[3.2,-.22]]];
  const pp_hairY=(a,st)=>{const L=pp_HL[st];for(let i=1;i<L.length;i++)if(a<=L[i][0]){const [u,p]=L[i-1],[v,q]=L[i];return p+(q-p)*pp_SM(u,v,a)}return L[L.length-1][1]};
  /* one point of the head: skull, jaw, brow, sockets, nose, lips and chin, plus hair that grows out of the same surface */
  const pp_headP=(th,ph,st,hair,cap)=>{const dx=Math.sin(th)*Math.sin(ph),dy=Math.cos(th),dz=Math.sin(th)*Math.cos(ph),low=pp_SM(.1,1,-dy);let x=.248*dx*(1-(st?.36:.27)*low),y=.385*dy,z=(dz>0?.292:.335*(1-.42*low))*dz+.085*low;const X=Math.abs(x);
    if(dz>0){const q=clamp((.035-y)/.16,0,1);z+=(st?.007:.014)*pp_GS(y-.062,.022)*pp_GS(X-.08,.05)-.03*pp_GS(X-.095,.034)*pp_GS(y-.004,.028)+.013*pp_GS(X-.097,.02)*pp_GS(y,.014);
      z+=(.012+.058*Math.pow(q,1.25))*pp_SM(-.158,-.128,y)*(1-pp_SM(.02,.075,y))*pp_GS(x,.016+.011*q)+.02*pp_GS(X-.032,.013)*pp_GS(y+.123,.015)+.012*pp_GS(X-.135,.04)*pp_GS(y+.05,.04);
      z+=.016*pp_GS(x,.042)*(pp_GS(y+.199,.0095)+pp_GS(y+.224,.0105))-.008*pp_GS(x,.05)*pp_GS(y+.262,.016)+.022*pp_GS(x,.048)*pp_GS(y+.328,.034)}
    const A=Math.abs(ph),m=pp_SM(0,.06,y-pp_hairY(A,st));let t=0;if(cap)t=.052+(y<.2-.12*pp_SM(0,2.2,A)?.016:0);else if(hair)t=m*(st?.034+.028*pp_SM(0,.3,y):.016+.036*pp_SM(.05,.33,y)+.016*pp_SM(.15,.3,y)*pp_GS(A,.9));
    return[x+dx*t,y+dy*t*.95,z+dz*t,m]};
  const pp_skullG=(st,hat)=>{const R=pp_low?15:36,N=pp_low?16:40,rows=[];for(let j=0;j<=R;j++){const r=[];for(let i=0;i<N;i++){const t=i/N*2*PI-PI,q=pp_headP(PI*(1-j/R),t-.62*Math.sin(t),st,!hat,0);r.push(q)}rows.push(r)}return pp_loft(rows,(j,i)=>6+.99*rows[j][i][3])};
  const pp_capG=st=>{const R=pp_low?5:12,N=pp_low?12:30,rows=[];for(let j=0;j<=R;j++){const r=[];for(let i=0;i<N;i++){const t=i/N*2*PI-PI,ph=t-.3*Math.sin(t),a=Math.abs(ph),y0=.13-.12*pp_SM(0,2.4,a),k=Math.max(0,j-1)/(R-1),th0=Math.acos(clamp(y0/.385,-1,1)),q=pp_headP(th0*(1-k),ph,st,0,1);if(!j){q[0]*=.86;q[2]*=.86}r.push(q)}rows.push(r)}return pp_loft(rows)};
  /* shoulder-length hair: a C-shaped sheet around the back and sides, closed at the ends */
  const pp_drapeG=()=>{const rows=[];for(let j=0;j<=10;j++){const v=j/10,y=-.5+.74*v,a0=1.0+.42*(1-v),w=.262+.03*pp_GS(v-.45,.3)-.03*(1-v),d=.30+.055*v-.05*(1-v),zc=-.035,th=.07*pp_SM(0,.3,v)*(1-pp_SM(.8,1,v))+.004,r=[],n=15;for(let s=0;s<2;s++)for(let i=0;i<n;i++){const u=s?1-i/(n-1):i/(n-1),a=a0+u*(2*PI-2*a0),q=s?th:0,wv=.006*Math.sin(a*9+y*5);r.push([Math.sin(a)*(w-q+wv),y,zc+Math.cos(a)*(d-q+wv)])}rows.push(r)}return pp_loft(rows)};
  /* kinds: 0 top, 1 trousers, 2 skin, 3 hair, 4 shoes and gloves, 5 collar, 6..6.99 head by hair cover, 8 knit cap, 9 scarf, 10 coat */
  const figure=(pose,style)=>{const L=[],add=(g,k,s=0)=>L.push([g.index?g.toNonIndexed():g,k,s]),sit=pose=='sit',f=style&1,coat=style&2,hat=style&4,w=f?.88:1,hy=sit?1.72:3.02,hc=hy+2.02+.375,C=coat?10:0,u=coat?1.09:1,hd_=(g,k)=>add(g.translate(0,hc,0),k);
    if(coat)add(tube([[0,hy-1.3,.0,.5*w,.46],[0,hy-.7,0,.5*w,.43],[0,hy-.1,0,.49*w,.4],[0,hy+.5,.01,.45*w,.36],[0,hy+.98,.03,.54*w,.39],[0,hy+1.34,.02,.6*w,.385],[0,hy+1.52,0,.58*w,.33],[0,hy+1.65,-.01,.49*w,.285],[0,hy+1.75,-.02,.35*w,.25],[0,hy+1.85,-.02,.2,.2]],15),10);
    else add(tube([[0,hy-.2,0,.525,.405],[0,hy+.04,0,.505,.39],[0,hy+.3,0,f?.43:.465,.345],[0,hy+.62,.01,(f?.39:.44)*w,.31],[0,hy+.98,.03,.5*w,f?.375:.35],[0,hy+1.34,.02,.555*w,.35],[0,hy+1.52,0,.54*w,.3],[0,hy+1.65,-.01,.45*w,.255],[0,hy+1.75,-.02,.32*w,.225],[0,hy+1.85,-.02,.19,.18]],15),0);
    add(tube([[0,hy+1.7,-.03,.24,.21],[0,hy+1.82,-.02,.185,.185],[0,hy+2.0,.0,f?.135:.158,.165],[0,hy+2.2,.02,f?.135:.16,.175]],10),2);
    if(coat){add(tube([[0,hy+1.74,0,.26,.25],[0,hy+1.84,.01,.275,.275],[0,hy+1.96,.02,.25,.255],[0,hy+2.02,.02,.19,.2]],12),9);add(tube([[.1,hy+1.86,.24,.08,.05],[.12,hy+1.6,.37,.09,.04],[.12,hy+1.2,.42,.09,.035]],7),9)}else add(tube([[0,hy+1.73,-.025,.25,.215],[0,hy+1.80,-.015,.215,.205],[0,hy+1.865,-.01,.187,.193]],12),5);
    hd_(pp_skullG(f,hat),-1);if(f)hd_(pp_drapeG(),3);if(hat)hd_(pp_capG(f),8);
    if(!f&&!hat||!f)for(const s of[1,-1])hd_(tube([[s*.232,-.075,-.01,.014,.03],[s*.25,-.04,-.02,.022,.045],[s*.262,.015,-.035,.024,.062],[s*.252,.06,-.045,.016,.04]],6),2);
    for(const s of[1,-1]){
      if(sit){add(tube([[s*.24,1.66,-.1,.21,.23],[s*.26,1.7,.5,.22,.22],[s*.28,1.7,1.25,.185,.185],[s*.28,1.58,1.42,.17,.17],[s*.28,.95,1.4,.145,.16],[s*.28,.28,1.34,.115,.12]],10),1);add(tube([[s*.28,.2,1.22,.13,.17],[s*.28,.12,1.45,.15,.12],[s*.28,.1,1.8,.14,.1],[s*.28,.09,1.98,.07,.07]],8),4)}
      else{add(tube([[s*.21,3.0,0,.25,.3],[s*.225,2.6,.02,.24,.28],[s*.225,2.05,.03,.19,.215],[s*.22,1.62,.03,.165,.185],[s*.22,1.2,-.03,.16,.185],[s*.22,.3,-.02,.13,.15]],10),1,s);add(tube([[s*.22,.22,-.15,.13,.12],[s*.225,.17,.05,.15,.15],[s*.235,.11,.4,.15,.1],[s*.24,.09,.6,.08,.07]],8),4,s)}
      const sh=hy+1.56;let el,wr,hd;
      if(sit){el=[s*.68*w,sh-.92,.22];wr=[s*.42,sh-1.0,1.0];hd=[s*.35,sh-1.01,1.24]}else if(pose=='talk'&&s>0){el=[s*.7*w,sh-.88,.1];wr=[s*.4,sh-.62,.8];hd=[s*.33,sh-.5,1.02]}else{el=[s*.7*w,sh-.98,-.08];wr=[s*.68*w,sh-1.8,.12];hd=[s*.66*w,sh-2.03,.18]}
      const as=sit||pose=='talk'?0:s*2,mid=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),flat=!sit&&!(pose=='talk'&&s>0);
      add(tube([[s*.3*w,sh+.08,-.02,.09,.16],[s*.44*w,sh+.055,-.02,.12,.165*u],[s*.545*w,sh-.05,-.02,.15*u,.17*u],[s*.6*w,sh-.25,-.03,.148*u,.165*u],[...mid([s*.6*w,sh-.25,-.03],el,.55),.138*u,.148*u],[...el,.122*u,.13*u],[...mid(el,wr,.5),.112*u,.115*u],[...wr,.088*u,.088*u]],10),C,as);
      /* hand: palm, four fingers and a thumb */
      const dl=Math.hypot(...hd.map((v,i)=>v-wr[i])),dir=hd.map((v,i)=>(v-wr[i])/dl),W=flat?[0,0,1]:[1,0,0],N=flat?[s,0,0]:[0,-1,0],at=(l,c,n)=>wr.map((v,i)=>v+dir[i]*l+W[i]*c+N[i]*n),rr=(a,b)=>flat?[b,a]:[a,b],sk=coat?4:2;
      add(tube([[...at(-.05,0,0),...rr(.058,.05)],[...at(.06,0,0),...rr(.068,.042)],[...at(.2,0,0),...rr(.083,.036)],[...at(.29,0,0),...rr(.078,.03)]],8),sk,as);
      if(!pp_low)for(let i=0;i<4;i++){const c=(i-1.5)*.041,l=[.2,.235,.225,.17][flat||s<0?i:3-i];add(tube([[...at(.26,c,0),.022,.022],[...at(.28+l*.45,c*1.02,-.014),.02,.02],[...at(.28+l*.8,c*.98,-.05),.017,.017],[...at(.28+l,c*.95,-.075),.009,.009]],4),sk,as)}
      {const c=flat?1:-s;add(tube([[...at(.06,c*.05,0),.026,.026],[...at(.17,c*.108,-.02),.025,.025],[...at(.27,c*.118,-.04),.02,.02],[...at(.32,c*.115,-.05),.01,.01]],4),sk,as)}}
    const p=[],n=[],a=[],sd=[],lo=[];for(const [g,k,s] of L){const P=g.attributes.position,q=g.attributes.k,c=k==-1||k==3||k==8||k==9?hc:hy;p.push(...P.array);n.push(...g.attributes.normal.array);for(let i=0;i<P.count;i++){a.push(k==-1?q.getX(i):k);sd.push(s);lo.push(P.getX(i),P.getY(i)-c,P.getZ(i))}}
    const g=geo(p);g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('aP',new T.Float32BufferAttribute(a,1));g.setAttribute('aS',new T.Float32BufferAttribute(sd,1));g.setAttribute('aL',new T.Float32BufferAttribute(lo,3));return g};
  const FIG={};const fig=(p,s,lo)=>{const k=p+s+(lo?'l':'');if(!FIG[k]){pp_low=!!lo;FIG[k]=figure(p,s);pp_low=false}return FIG[k]};
  const CLOTH=['#2c3a52','#dcdad3','#8a9bb0','#3a3d42','#5d3034','#c9bda6','#4c6157','#7c8086','#23272e','#b9c6d2','#3f5a7a','#59506b'];
  /* crowd: list of {x,y,z,r,pose,sd,v}. v>0 walks. winter: coats, scarves and gloves for all, knit caps for most */
  const crowd=(l,cloth=CLOTH,winter)=>{const by={};l.forEach(p=>{const st=(hash(p.sd*3.7)>.52?1:0)+(winter?2+(hash(p.sd*5.3)<.6?4:0):0),k=p.pose+'|'+st;(by[k]=by[k]||[]).push(p)});const out=[];
    for(const k in by){const [ps,st]=k.split('|'),L=by[k],n=L.length,o=new T.Group();o.userData.L=L;o.count=n;o.instanceMatrix={array:new Float32Array(n*16),needsUpdate:true};o.setMatrixAt=(i,q)=>q.toArray(o.instanceMatrix.array,i*16);
      o.userData.aw=L.map(p=>[still?0:(p.v||0)*1.75,hash(p.sd)*40]);o.userData.col=L.map(p=>C3(cloth[Math.floor(hash(p.sd*6.7)*cloth.length)]).clone());L.forEach((p,i)=>setFig(o,i,p));
      for(const lo of[0,1]){const base=fig(ps,+st,lo),g=new T.BufferGeometry();for(const a in base.attributes)g.setAttribute(a,base.attributes[a]);g.setAttribute('aW',new T.InstancedBufferAttribute(new Float32Array(n*2),2));const q=new T.InstancedMesh(g,mP,n);tint(q,()=>col.setRGB(1,1,1));q.count=0;q.frustumCulled=false;q.castShadow=q.receiveShadow=true;o.add(q)}
      out.push(o)}
    return out};
  /* hand each figure to the detailed or the light mesh by distance; people well behind the viewer are left out */
  const pp_dir=new T.Vector3(),pp_lod=()=>{if(!room)return;cam.getWorldDirection(pp_dir);const c=cam.position;for(const o of room.userData.crowd){const M=o.instanceMatrix.array,n=[0,0],q=o.children;for(let i=0;i<o.count;i++){const x=M[i*16+12]-c.x,z=M[i*16+14]-c.z,d=x*x+z*z;if(walking&&d>200&&x*pp_dir.x+z*pp_dir.z<0)continue;const l=walking&&d<676?0:1,j=n[l]++,w=q[l],A=w.instanceMatrix.array,B=w.instanceColor.array,W=w.geometry.attributes.aW.array,k=o.userData.col[i],a=o.userData.aw[i];for(let e=0;e<16;e++)A[j*16+e]=M[i*16+e];B[j*3]=k.r;B[j*3+1]=k.g;B[j*3+2]=k.b;W[j*2]=a[0];W[j*2+1]=a[1]}
    for(const l of[0,1]){const w=q[l];w.count=n[l];w.instanceMatrix.needsUpdate=w.instanceColor.needsUpdate=w.geometry.attributes.aW.needsUpdate=true}}};
  const setFig=(o,i,p)=>{const s=.94+hash(p.sd*2.9)*.11;o.setMatrixAt(i,M4.compose(P3.set(p.x,p.z,-p.y),Q.setFromAxisAngle(Y,p.r),S3.set(s,s,s)))};

  /* bake the light field: windows [x,y,nx,ny,weight], lamps [x,y,w], solid blocks that stop daylight */
  let bakeT=null,aoTx=null;
  function bakeLight(b,wins,lamps,solids,shade){const st=2.5,W=Math.ceil(b[2]/st),H=Math.ceil(b[3]/st),a=new Uint8Array(W*H*4),nc=6;
    const R2=34*34,grid=new Map();lamps.forEach(l=>{const k=Math.floor(l[0]/34)+','+Math.floor(l[1]/34);(grid.get(k)||grid.set(k,[]).get(k)).push(l)});
    for(let j=0;j<H;j++)for(let i=0;i<W;i++){const x=b[0]+(i+.5)*st,y=b[1]+(j+.5)*st;let s=0,dx=0,dy=0;
      for(const w of wins){const ux=w[0]-x,uy=w[1]-y,d2=ux*ux+uy*uy+nc;if(d2>9000)continue;const c=ux*w[2]+uy*w[3];if(c<=0)continue;let k=w[4]*c*c/(d2*Math.sqrt(d2))*2.1/Math.sqrt(Math.max(4,c));if(k<.0015)continue;
        for(const r of solids){const A=[x,y];let t0=0,t1=1,hit=true;for(let q=0;q<2;q++){const o=A[q],dd=q?uy:ux,lo=r[q],hi=r[q+2];if(Math.abs(dd)<1e-6){if(o<lo||o>hi){hit=false;break}}else{let u=(lo-o)/dd,z=(hi-o)/dd;if(u>z)[u,z]=[z,u];t0=Math.max(t0,u);t1=Math.min(t1,z);if(t0>t1){hit=false;break}}}if(hit&&t0>.001){k=0;break}}
        if(!k)continue;const L=Math.sqrt(d2);s+=k;dx+=k*ux/L;dy+=k*uy/L}
      let e=0;const gx=Math.floor(x/34),gy=Math.floor(y/34);for(let u=-1;u<=1;u++)for(let w=-1;w<=1;w++){const q=grid.get((gx+u)+','+(gy+w));if(q)for(const l of q){const d=(l[0]-x)**2+(l[1]-y)**2;if(d<R2)e+=l[2]*70/(d+70)*(1-d/R2)}}
      const o=(j*W+i)*4,m=s?1/s:0;a[o]=clamp(Math.sqrt((s+.02)/1.6),0,1)*255;a[o+1]=(dx*m*.5+.5)*255;a[o+2]=(dy*m*.5+.5)*255;a[o+3]=clamp(Math.sqrt(e/1.5),0,1)*255}
    if(bakeT)bakeT.dispose();bakeT=new T.DataTexture(a,W,H,T.RGBAFormat);bakeT.magFilter=bakeT.minFilter=T.LinearFilter;bakeT.needsUpdate=true;IU.tL.value=bakeT;IU.uB4.value.set(b[0],b[1],W*st,H*st);
    const f=2,w2=Math.ceil(W*st*f),h2=Math.ceil(H*st*f);let g=new Float32Array(w2*h2);for(const [x0,y0,x1,y1,k=.5] of shade){const i0=Math.max(0,Math.floor((x0-b[0])*f)),i1=Math.min(w2,Math.ceil((x1-b[0])*f)),j0=Math.max(0,Math.floor((y0-b[1])*f)),j1=Math.min(h2,Math.ceil((y1-b[1])*f));for(let j=j0;j<j1;j++)for(let i=i0;i<i1;i++)g[j*w2+i]=Math.max(g[j*w2+i],k)}
    const blur=(s,dx,dy,r)=>{const o=new Float32Array(w2*h2),n=dx?w2:h2,m=dx?h2:w2,sp=dx?1:w2,ln=dx?w2:1;for(let q=0;q<m;q++){let sum=0;for(let i=-r;i<n;i++){if(i+r<n)sum+=s[q*ln+(i+r)*sp];if(i-r-1>=0)sum-=s[q*ln+(i-r-1)*sp];if(i>=0)o[q*ln+i*sp]=sum/(2*r+1)}}return o};
    g=blur(blur(blur(blur(g,1,0,2),0,1,2),1,0,1),0,1,1);const u=new Uint8Array(w2*h2*4);for(let i=0;i<g.length;i++){u[i*4]=u[i*4+1]=u[i*4+2]=255*(1-g[i]);u[i*4+3]=255}
    if(aoTx)aoTx.dispose();aoTx=new T.DataTexture(u,w2,h2,T.RGBAFormat);aoTx.magFilter=aoTx.minFilter=T.LinearFilter;aoTx.needsUpdate=true;IU.tO.value=aoTx}

  /* polished floors: the room drawn again from below the floor, at half size */
  let mirT=null;const mirC=new T.PerspectiveCamera();
  function floorMirror(hide){const on=walking&&q>0&&!!room&&room.userData.gloss;IU.uMK.value=on?1:0;if(!on)return;const s=R.getDrawingBufferSize(new T.Vector2()),w=Math.round(s.x*.38),h=Math.round(s.y*.38);
    if(!mirT){mirT=new T.WebGLRenderTarget(w,h,{type:HF,format:T.RGBAFormat,minFilter:T.LinearFilter,magFilter:T.LinearFilter});IU.tMi.value=mirT.texture}else if(mirT.width!=w||mirT.height!=h)mirT.setSize(w,h);
    const y=IU.uFz.value+.06,d=cam.getWorldDirection(new T.Vector3());cam.updateMatrixWorld();mirC.fov=cam.fov;mirC.aspect=cam.aspect;mirC.near=.3;mirC.far=450;mirC.updateProjectionMatrix();mirC.position.set(cam.position.x,2*y-cam.position.y,cam.position.z);mirC.up.set(0,1,0);mirC.lookAt(mirC.position.x+d.x,mirC.position.y-d.y,mirC.position.z+d.z);mirC.updateMatrixWorld();
    /* flipped left to right relative to the main view, so sample with x mirrored through the matrix */
    IU.uMM.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(mirC.projectionMatrix).multiply(mirC.matrixWorldInverse);
    IU.uMK.value=0;IU.tMi.value=blank;hidden([...tiers.filter((g,i)=>D.tiers[i]!=tierOf(Math.min(85,room.userData.f))),city,mg,names,rain,ring,water,...B.inner,...room.children.filter(o=>o.userData.floor)],()=>{const p=sky.position.clone();sky.position.copy(mirC.position);const nu=R.shadowMap.needsUpdate;R.shadowMap.needsUpdate=false;R.setRenderTarget(mirT);R.clear();R.render(sc,mirC);R.setRenderTarget(null);R.shadowMap.needsUpdate=nu;sky.position.copy(p)});IU.tMi.value=mirT.texture;IU.uMK.value=1}
