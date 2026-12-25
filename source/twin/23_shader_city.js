  /* neighbors: facade type follows the year built; vI = along wall, wall length, top, seed; vS = color, type */
  patch(m.city,{u:Object.assign({tA:U.stone,tR:U.roof,tK:U.brick,uLit:U.lit},phU),vd:'attribute vec4 aI,aS;varying vec4 vI,vS;',vb:'vI=aI;vS=aS;',
    fd:`varying vec4 vI,vS;uniform sampler2D tA,tR,tK;uniform float uLit;vec3 cE;float cG;`+PHOTO,
    col:`float sd=vI.w,ty=floor(vS.w*255.+.5);vec3 bs=vS.rgb*vS.rgb;cE=vec3(0.);cG=0.;float dist=length(vP-cameraPosition);
if(vG.y>.5){float k=fract(sd*17.3);bs=k<.4?vec3(.115,.105,.092):k<.78?vec3(.23,.21,.175):vec3(.40,.375,.33);if(ty>2.5)bs=vS.rgb*vS.rgb;bs*=(.45+2.2*texture2D(tR,vP.xz/15.).g)*(.6+.8*fb(vP.xz/23.+sd*9.));bs*=1.-.28*smoothstep(.5,.75,fb(vP.xz/13.+sd*30.));vec2 rs=abs(fract(vP.xz/vec2(9.,33.)+sd)-.5);bs*=1.-.18*step(.488,max(rs.x,rs.y))*(1.-smoothstep(.3,1.5,fwidth(vP.x)+fwidth(vP.z)));{vec4 ph=photo(vP.xz);bs=mix(bs,ph.rgb*(.86+.28*fb(vP.xz/2.3)),ph.a*(ty>2.5?.5:.94));}bs=mix(bs,vec3(.74,.77,.82),uAtm[4].w*smoothstep(.12,.42,fb(vP.xz/19.+sd*7.)+uAtm[4].w*.35));}
else{float L=vI.y,x0=vI.x,y=vP.y;vec2 fp=vec2(fwidth(x0),fwidth(y));float pp=max(fp.x,fp.y);
 float bay=ty<.5?6.2+3.4*fract(sd*7.3):ty<1.5?5.+5.*fract(sd*5.1):4.6+1.2*fract(sd*4.1),fh=ty<.5?11.2+1.4*fract(sd*3.7):12.4+1.2*fract(sd*3.7),mar=ty<.5?2.2:.7;float nb=max(1.,floor((L-2.*mar)/bay));bay=(L-2.*mar)/nb;
 vec2 w=vec2((x0-mar)/bay,(y-17.)/fh),id=floor(w),f=fract(w);bool ok=L>9.&&x0>mar&&x0<L-mar&&y<vI.z-(ty<.5?5.:3.);float blank=ty<.5?step(.72,h1(vec2(floor(L*3.),sd*77.))):0.;
 vec2 hw=ty<.5?vec2(.21+.08*fract(sd*11.),.27):ty<1.5?vec2(.44,.25):vec2(.475,.40);if(ty<.5&&fract(sd*23.)>.6){float g=mod(id.x,3.);f.x+=(g<.5?-.1:g>1.5?.1:0.);}
 vec2 q=abs(f-.5)-hw,aa=fp/vec2(bay,fh);vec2 cv=1.-smoothstep(-aa*.6-.002,aa*.6+.002,q);float gl=cv.x*cv.y,av=4.*hw.x*hw.y,far=smoothstep(.22,.7,max(aa.x,aa.y));vec2 fr2=smoothstep(vec2(.3),vec2(.95),aa);gl=mix(cv.x,2.*hw.x,fr2.x)*mix(cv.y,2.*hw.y,fr2.y);if(!ok||ty>2.5)gl=0.;if(ty>1.5){vec2 G=vec2(5.,fract(sd*9.)>.5?3.:1.),gq=abs(fract((w+vec2(0.,.5))/G)-.5);vec2 ga=aa/G,gw=vec2(.018,.05/G.y+.012);vec2 gg=clamp((gq-.5+gw+ga*.7)/max(ga*1.4,vec2(1e-4)),0.,1.)*min(vec2(1.),gw*2./max(ga,vec2(1e-4))+.35);gl*=1.-.62*max(gg.x,gg.y);}gl*=1.-blank;
 vec2 sp=vec2(x0,y);float gr=texture2D(tA,sp/13.).g*2.2;if(ty<.5&&fract(sd*31.)<.55){vec3 b=texture2D(tK,sp/7.).rgb*2.6;gr=mix(1.,b.g*.7+.5,1.-smoothstep(.08,.5,pp));}bs*=mix(1.,gr,.6);
 float st=smoothstep(.4,.85,ns(vec2(x0*.8,y*.03)+sd*50.));bs*=1.-.17*st-.12*smoothstep(.4,.8,fb(sp/45.+sd*20.));
 if(ty<.5){float se=(1.-smoothstep(.0,.05,abs(f.y-(.5-hw.y-.035))))*cv.x*(1.-far)*(1.-blank);if(ok)bs=mix(bs,bs*1.45,se*.6);float tp=vI.z-y;if(tp<4.&&L>14.)bs*=tp<1.2?1.25:.78;if(abs(y-30.)<.9)bs*=1.3;}
 else if(ty>2.5){bs*=.86+.14*smoothstep(-.3,.3,sin(y*7.))*(1.-smoothstep(.1,.5,pp));}
 else if(ty>1.5){bs*=mix(1.,.8,step(.45,f.y));}
 if(y<15.&&y>0.&&L>14.&&ty<2.5){float sb=fract(x0/17.);gl=step(.07,sb)*step(sb,.93)*step(1.6,y)*step(y,11.);float sg=step(11.4,y)*step(y,14.);float hh=h1(vec2(floor(x0/17.),sd*60.));bs=mix(bs,mix(vec3(.05),vec3(hh,h1(vec2(hh,2.)),h1(vec2(hh,5.)))*.35,.5),sg);cE+=sg*uN*vec3(1.,.8,.55)*.22*step(.4,hh);id=vec2(floor(x0/17.),-9.);f=vec2(sb,y/15.);far=max(far,smoothstep(.3,1.,pp));}
 /* Satellite look: a wall as an aerial photo has it. Sky and shine are baked into flat daylight color, windows are soft, nothing mirrors */
 if(uSat>.5){float sm=fb(vec2(x0/11.+sd*40.,y/29.+sd*9.)),k1=fract(sd*61.7),k2=fract(sd*43.3),lu=dot(bs,vec3(.3,.6,.1));bs=mix(bs,lu*vec3(1.07,.99,.92),.5);if(ty<.5)bs=mix(bs,lu*vec3(1.35,.93,.80),.55*step(.7,k2));bs=mix(bs,vec3(.40,.385,.36),(ty<1.5?.6:.3)*step(.80,k1));if(ty>1.5)bs=mix(bs*1.4,vec3(.155,.155,.155)*(k1<.22?1.7:1.),.5);if(ty>2.5)bs=mix(bs,vec3(.27,.26,.25),.6);
  float hy=smoothstep(.3,.72,fb(vec2(x0/75.+sd*9.,y/170.+sd*31.)));vec3 wc=ty>1.5?mix(vec3(.045,.055,.060),k2<.34?vec3(.11,.15,.175):k2<.6?vec3(.10,.165,.155):k2<.8?vec3(.17,.175,.17):vec3(.13,.105,.08),hy)*(k1>.8?.36:k1<.22?1.55:1.)*(.86+.28*h1(id+sd*113.)):vec3(.085,.088,.092)*(.7+.9*h1(id+sd*113.));bs=mix(bs,wc,gl*(ty>1.5?.88:.72));bs*=(.80+.40*sm)*mix(.66,1.,smoothstep(-10.,150.,y));gl=0.;cE=vec3(0.);}
 if(gl>.001){vec3 Vd=normalize(vP-cameraPosition),N=normalize(vG),r=reflect(Vd,normalize(N+(vec3(h1(id+sd*31.),h1(id+sd*7.),h1(id+3.))-.5)*(ty>1.5?.009:.014)*(1.-far)));float c=abs(dot(Vd,N)),F=(ty>1.5?.36:.09)+.74*pow(1.-c,4.);vec3 sk=skyish(r);if(ty>1.5){float hy=clamp(y/max(vI.z,60.),0.,1.);sk*=(.62+.62*hy)*(.82+.42*smoothstep(.35,.65,fb(vec2(x0/70.+sd*9.,y/190.+sd*31.))));}if(y<15.)sk=mix(sk,uHor*(.16+.2*ns(vP.xz*.11+r.xz*3.)),.8);
  float rn=h1(id+sd*113.);
  float shp=y<15.?1.:0.;
  float thr=ty>1.5?h1(floor(id/vec2(5.,1.))+sd*57.)*.45+h1(vec2(id.y,sd*41.))*.25+rn*.3:h1(floor(id/vec2(2.,1.))+sd*57.)*.45+rn*.55;
  /* far off, windows merge into clusters about two pixels wide, so lights stay as sparse points */
  vec2 lv=max(vec2(0.),log2(max(aa*1.9,vec2(1.)))),l0=exp2(floor(lv)),l1=l0*2.;float lf=max(fract(lv.x),fract(lv.y))*step(.001,max(lv.x,lv.y));
  float oc=uLit*(.12+.62*h1(vec2(sd*83.,2.))*mix(.35,1.,step(.4,h1(vec2(floor(id.y/3.),sd*19.)))));float o0=step(1.-oc,h1(floor(id/l0)+sd*71.))*(.3+1.5*pow(h1(floor(id/l0)*1.7+sd*9.),2.)),o1=step(1.-oc*.86,h1(floor(id/l1)+sd*71.))*(.3+1.4*pow(h1(floor(id/l1)*1.7+sd*9.),2.));
  float on=mix(step(1.-uLit,thr)*(.45+.75*h1(id*1.7+sd*9.)),mix(o0,o1,lf)*mix(.5,2.4,uN),smoothstep(.35,.95,max(aa.x,aa.y)*1.9));
  on=max(on,shp*.85);
  vec3 wm=mix(vec3(1.,.64,.33),vec3(1.,.86,.66),smoothstep(.3,.8,h1(floor(id/vec2(4.,1.))+sd*5.)));if(ty>1.5)wm=mix(wm,vec3(.9,.93,.92),step(.5,fract(sd*41.)));
  vec3 in_=wm*on*(uN*.62+.035+.2*shp)*mix(.35+.65*smoothstep(.1,.9,f.y),.8,far)+uHor*uDay*.035;
  if(dist<1100.&&shp>.5){vec3 T_=vec3(N.z,0.,-N.x);in_=room(vec2(mod(x0,17.),y),vec3(dot(Vd,T_),Vd.y,max(1e-3,c)),vec3(17.,14.,24.),rn,.5+.7*uN,1.);}
  float bd=step(1.-.5*fract(rn*5.),f.y)*step(.45,rn)*(1.-shp)*(1.-far);in_=mix(in_,vec3(.5,.47,.41)*(uHor*uDay*.3+wm*on*uN*.4),bd);float sh=mix(1.,smoothstep(0.,.13,.5+hw.y-f.y),(1.-far)*(ty<.5?.75:.2));
  cE+=gl*(in_*(1.-F)+min(sk,vec3(3.))*F*sh);bs*=1.-gl*.97;cG=gl;}}
diffuseColor.rgb=bs*(1.-.25*uWet);`,
    rough:'roughnessFactor=mix(roughnessFactor,.12,cG);if(vG.y>.5)roughnessFactor=mix(roughnessFactor,.15,uWet*smoothstep(.4,.6,fb(vP.xz/21.)));',
    em:'totalEmissiveRadiance+=cE+diffuseColor.rgb*uN*(lampAt(vP)*exp(-max(vP.y,0.)/30.)*1.9+vec3(.012,.011,.013));'});
  /* asphalt and sidewalks; wet ground mirrors the street */
  const wetF=`uniform sampler2D tRef;uniform mat4 uRM;uniform float uRK;float pud;vec3 wetMirror(vec3 p,vec2 n){vec4 q=uRM*vec4(p,1.);vec2 u=q.xy/q.w+n;vec3 c=vec3(0.);float w=0.;for(int i=-3;i<=3;i++){float k=exp(-float(i*i)*.16);c+=min(texture2D(tRef,u+vec2(0.,float(i)*.006*(1.-pud*.85))).rgb,vec3(8.))*k;w+=k;}return c/w;}`;
  const wetE=`if(uWet>.02&&uRK>.5){vec3 Vd=normalize(vP-cameraPosition);float F=.03+.97*pow(1.-clamp(-Vd.y,0.,1.),5.);vec2 rp=(vec2(ns(vP.xz*2.+uT*3.),ns(vP.zx*2.-uT*3.))-.5)*.006*(.3+uRa);totalEmissiveRadiance+=wetMirror(vP,rp+(texture2D(tB,sp/9.).xy-.5)*.02*(1.-pud))*min(1.,F*mix(1.4,2.6,pud))*uWet*mix(.4,.9,pud);}`;
  const gu={tRef:U.ref,uRM:U.refM,uRK:U.refK,uRa:U.rain};
  U.leaf=U.leaf||v(new T.Color(.05,.09,.03));
  const seaU={get value(){return U.leaf.value}};
  patch(m.ground,{u:Object.assign({tA:U.road,tB:U.roadN,uLeaf:seaU},gu,phU),fd:`uniform sampler2D tA,tB;uniform float uRa;uniform vec3 uLeaf;`+wetF+PHOTO+`
/* beyond the mapped sidewalks: blocks of low roofs, yards and trees, drawn from the street grid; Central Park */
vec4 region(vec2 p,float px){float mh=step(-8200.,p.x)*step(p.x,6500.)*step(abs(p.y+500.),22000.);vec2 rc=floor(p/13000.);float a=mh>.5?0.:sin(rc.x*2.1+rc.y*3.7)*.8;vec2 q=mat2(cos(a),-sin(a),sin(a),cos(a))*p;vec2 sz=mh>.5?vec2(850.,264.):vec2(620.,250.),c=q/sz,id=floor(c),f=fract(c)*sz;vec2 e=min(f,sz-f);
float rd=1.-smoothstep(24.-px*.4,30.+px*.4,min(e.x-8.,e.y));vec2 lt=vec2(mh>.5?50.:32.,e.y<sz.y*.5?95.:95.);vec2 li=vec2(floor(f.x/lt.x),step(sz.y*.5,f.y));float h=h1(id*7.+li*3.1),h2=h1(id*3.+li+9.);
float sub=clamp(fb(p/17000.+2.)*2.6-.95+smoothstep(26000.,52000.,length(p))*.7,0.,1.)*(1.-mh);
vec3 rf=h<.34?vec3(.075,.07,.066):h<.6?vec3(.20,.185,.165):h<.78?vec3(.30,.285,.26):h<.92?vec3(.19,.105,.075):vec3(.42,.41,.39);rf*=.75+.5*h2;float yard=smoothstep(100.,92.,e.y)*0.+step(sz.y*.5-e.y,24.);vec3 gr=uLeaf*(.6+.9*ns(p/23.));vec3 c1=mix(rf,mix(vec3(.16,.14,.12),gr,.55),yard);float ed=smoothstep(0.,7.+px,fract(f.x/lt.x)*lt.x);c1*=.55+.45*ed;
float tr=step(1.-mix(.16,.72,sub),h1(floor(p/42.)));c1=mix(c1,gr,tr*(1.-.35*rd));c1=mix(c1,vec3(.085,.085,.088),rd*(1.-tr*.5));
vec3 av=mix(mix(vec3(.17,.155,.14),uLeaf,mix(.08,.55,sub)),vec3(.1),.12);av*=.75+.5*ns(p/420.)*ns(p/1500.)*2.;c1=mix(c1,av,smoothstep(14.,75.,px));
float pk=smoothstep(.72,.75,fb(p/7000.+11.))*(1.-mh);c1=mix(c1,uLeaf*(.7+.7*ns(p/60.)),pk);
if(p.x>-2560.&&p.x<150.&&-p.y>6740.&&-p.y<20000.){vec2 k=vec2(p.x,-p.y);c1=mix(uLeaf*1.25,vec3(.30,.27,.2),.25*smoothstep(.5,.7,fb(k/400.)));float pa=abs(fb(k/900.)-.48);c1=mix(vec3(.26,.24,.21),c1,smoothstep(.004,.009+px*.0005,pa));float w=min(length((k-vec2(-1050.,15300.))/vec2(880.,1330.)),length((k-vec2(-1500.,10900.))/vec2(560.,420.)));rd=0.;if(w<1.){c1=vec3(.02,.035,.04);rd=.5;}}
return vec4(c1,rd*(1.-pk));}`,
    col:`vec2 sp=vP.xz;float dd=length(vP-cameraPosition),nr=1.-smoothstep(300.,1500.,dd);float a1=texture2D(tA,sp/12.).g,a2=texture2D(tA,sp/83.+.4).g;float gp=max(length(dFdx(sp)),length(dFdy(sp)));float rg=uDark>.5?0.:smoothstep(4500.,4900.,length(sp));vec4 rgn=rg>0.?region(sp,gp):vec4(0.);diffuseColor.rgb*=uDark>.5?vec3(1.):vec3(.092,.090,.088)*(1.+(a1-.3)*2.2*nr)*(.65+1.1*a2);float pt=step(.74,h1(floor(sp/vec2(23.,9.)+.3)))*nr;diffuseColor.rgb*=1.-.28*pt;diffuseColor.rgb*=.86+.28*fb(sp/31.);diffuseColor.rgb=mix(diffuseColor.rgb,abs(vG.y)<.5?vec3(.13,.12,.105):rgn.rgb,rg);if(uDark<.5){vec4 ph=photo(sp);
/* the slab under New Jersey and the boroughs runs out over the rivers; where the picture shows water, the water below takes over */
if(rg>.5&&ph.a>.5&&ph.b>2.5*ph.r&&ph.g>1.9*ph.r&&ph.b<.11&&max(abs(sp.x),abs(sp.y))<64000.)discard;if(abs(vG.y)<.5&&ph.a>.5&&sp.x<-5600.-.36*(7000.-sp.y))discard;if(abs(vG.y)>.5)diffuseColor.rgb=mix(diffuseColor.rgb,ph.rgb*(uSat>.5?1.12:.92),ph.a*mix(uSat>.5?1.:.82*smoothstep(700.,2600.,dd),1.,rg));}float sn=uAtm[4].w;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.70,.73,.78),sn*step(.5,abs(vG.y))*mix(.16+.34*smoothstep(.4,.7,fb(sp/9.)),.80-.5*rgn.a,rg));
pud=uWet*smoothstep(.52,.6,fb(sp/21.+3.))*step(length(sp),4500.);diffuseColor.rgb*=1.-uWet*mix(.45,.25,rg);`,
    rough:'roughnessFactor=mix(roughnessFactor,mix(.42,.05,pud),uWet*(1.-rg));if(rgn.a>.4&&rgn.a<.6&&rgn.r<.03)roughnessFactor=.08;',nor:'normal=bump(normal,texture2D(tB,sp/12.).xy*2.-1.,.7*nr*(1.-pud));',em:wetE+'totalEmissiveRadiance+=mix(diffuseColor.rgb*lampAt(vP)*3.2,vec3(.034,.020,.0095)*(.25+.9*rgn.a*step(.35,h1(floor(sp/110.)))*(1.-smoothstep(20.,90.,gp))+.35*smoothstep(20.,90.,gp))*(.4+1.2*ns(sp/2600.)),rg)*uN;'});
  patch(m.walk,{u:Object.assign({tA:U.walk,tB:U.walkN},gu,phU),fd:'uniform sampler2D tA,tB;uniform float uRa;'+wetF+PHOTO,
    col:`vec2 sp=vP.xz;float px=max(fwidth(sp.x),fwidth(sp.y));vec2 f=abs(fract(sp/5.)-.5)*5.;float jt=smoothstep(2.4-px,2.46,max(f.x,f.y))*(1.-smoothstep(.1,.9,px));if(uDark<.5){diffuseColor.rgb*=(.45+1.5*texture2D(tA,sp/20.).g)*(.9+.2*h1(floor(sp/5.)))*(1.-.4*jt)*(.8+.35*fb(sp/27.));diffuseColor.rgb*=1.-.35*smoothstep(.73,.75,ns(sp*2.3))*(1.-smoothstep(.1,.6,px));if(abs(vG.y)>.5){vec4 ph=photo(sp);diffuseColor.rgb=mix(diffuseColor.rgb,ph.rgb*(uSat>.5?1.12:.92),ph.a*(uSat>.5?1.:.82*smoothstep(700.,2600.,length(vP-cameraPosition))));}}{float sn=uAtm[4].w*step(.5,abs(vG.y));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.74,.77,.82),sn*(.35+.6*smoothstep(.3,.6,fb(sp/6.))));}pud=uWet*smoothstep(.6,.66,fb(sp/14.));diffuseColor.rgb*=1.-uWet*.35;`,
    rough:'roughnessFactor=mix(roughnessFactor,mix(.4,.06,pud),uWet);',nor:'if(abs(vG.y)>.5)normal=bump(normal,texture2D(tB,sp/20.).xy*2.-1.,.5*(1.-smoothstep(.05,.6,px)));',em:wetE+'totalEmissiveRadiance+=diffuseColor.rgb*uN*lampAt(vP)*2.6;'});
  /* the land and sea past the model, out to where the Earth curves away; Satellite look only */
  m.wide=std({color:C3('#fff'),roughness:.95},0);m.wide.envMapIntensity=.8;
  patch(m.wide,{u:phU,fd:PHOTO,col:'{vec4 ph=photo(vP.xz);diffuseColor.rgb=mix(vec3(.05,.065,.055),ph.rgb*1.12,ph.a);}'});
  for(const k of['paint','yellow'])patch(m[k],{col:'diffuseColor.rgb*=.45+.6*smoothstep(.25,.6,fb(vP.xz*1.7));',em:'totalEmissiveRadiance+=diffuseColor.rgb*uN*lampAt(vP)*1.4;'});
