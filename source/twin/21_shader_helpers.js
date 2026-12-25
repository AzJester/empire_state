  /* ----- shader helpers. vP is the position in feet, vG the face direction ----- */
  const NOISE=`varying vec3 vP,vG;uniform float uN,uWet,uT,uDay,uDark,uSat;uniform vec3 uTop,uHor,uSd;uniform sampler2D tLamp;
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return ns(p)*.5+ns(p*2.1+7.)*.27+ns(p*4.3+3.)*.15+ns(p*9.1)*.08;}
vec3 lampAt(vec3 p){vec2 u=p.xz/2600.+.5;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)return vec3(.36,.235,.125);return texture2D(tLamp,vec2(u.x,1.-u.y)).rgb*1.1+vec3(.05,.033,.018);}
vec2 facade(vec3 p,vec3 g){vec3 a=abs(g);return a.y>.5?p.xz:vec2(a.x>a.z?p.z:p.x,p.y);}
vec3 bump(vec3 nView,vec2 n,float k){vec3 g=inverseTransformDirection(nView,viewMatrix),t,b;if(abs(g.y)>.5){t=vec3(1,0,0);b=vec3(0,0,1);}else{t=abs(g.x)>abs(g.z)?vec3(0,0,1):vec3(1,0,0);b=vec3(0,1,0);}return normalize((viewMatrix*vec4(normalize(g+(t*n.x+b*n.y)*k),0.)).xyz);}
/* a room behind a pane: p is where the eye enters (feet), r points inward along z */
vec3 room(vec2 p,vec3 r,vec3 dim,float sd,float lit,float shop){
  vec3 iv=1./(r+vec3(1e-5));float tx=((r.x>0.?dim.x:0.)-p.x)*iv.x,ty=((r.y>0.?dim.y:0.)-p.y)*iv.y,tz=dim.z*iv.z,t=min(tx,min(ty,tz));vec3 h=vec3(p,0.)+r*t,c=mix(vec3(.62,.58,.5),vec3(.5,.55,.57),step(.5,fract(sd*9.7)));float pn=0.;
  if(ty<=t){if(r.y<0.)c=mix(vec3(.16,.15,.15),vec3(.3,.24,.18),step(.6,fract(sd*5.3)));else{c=vec3(.7);pn=step(abs(fract(h.x/6.)-.5),.2)*step(abs(fract(h.z/8.)-.5),.34);}}
  else if(tz<=t){c*=.82;c=mix(c,c*vec3(.55,.42,.32),step(abs(fract(h.x/11.+sd)-.5),.13)*step(h.y,7.));if(shop>.5)c=mix(c,vec3(h1(floor(h.xy/1.3)+sd*40.),h1(floor(h.xy/1.3)+9.),h1(floor(h.xy/1.3)+5.))*.35+.2,step(h.y,8.)*step(.2,fract(h.y/1.9)));}
  float zd=shop>.5?3.+3.*fract(sd*3.):6.+6.*fract(sd*3.1),td=zd*iv.z;
  if(td<t){vec3 o=vec3(p,0.)+r*td;float k=floor(o.x/5.8),f=fract(o.x/5.8),e=h1(vec2(k,sd*91.));
    float desk=step(f,.86)*step(o.y,2.5)*step(.25,e),mon=step(abs(f-.42),.17)*step(2.7,o.y)*step(o.y,4.1)*step(.4,e),per=step(.62,e)*max(step(length((vec2(f*5.8,o.y)-vec2(4.1,4.5))*vec2(1.2,.9)),.42),step(length((vec2(f*5.8,o.y)-vec2(4.1,2.9))*vec2(.95,.6)),.85));
    if(max(desk,max(mon,per))>.5){c=per>.5?vec3(.13,.13,.17)+.2*vec3(e,.4*e,.3):mon>.5?vec3(.05):vec3(.33,.25,.18);pn=0.;h.z=zd;if(shop>.5)c*=1.3+1.1*vec3(h1(vec2(k,sd*7.)),h1(vec2(k,sd*3.)),h1(vec2(k,sd*5.)));}}
  vec3 warm=mix(vec3(1.,.72,.42),vec3(.93,.96,.95),step(.45,fract(sd*7.7)));
  return c*(uHor*uDay*.32*exp(-h.z/9.)+warm*lit*(.34+.16*h.y/dim.y))+pn*warm*lit*1.9;}
/* cheap sky and skyline for panes that do not get a rendered reflection */
vec3 skyish(vec3 r){float y=max(r.y,0.),s=.02+.16*pow(h1(vec2(floor(atan(r.z,r.x)*22.),3.)),2.);vec3 c=mix(uHor,uTop,pow(y,.6));c=mix(c,uHor*1.05,smoothstep(.45,.7,fb(r.xz/(y+.25)*1.6))*.5*(1.-uN));float az=atan(r.z,r.x),el=r.y;float t=h1(vec2(floor(az*17.),floor(el*9.+h1(vec2(floor(az*17.),1.))*4.)));vec3 lo=uHor*(.10+.16*t)+uDay*vec3(1.,.86,.68)*.24*step(.62,t)*fract(t*7.7)*clamp(uSd.y*3.,0.,1.);float w_=.012+.19*(1.-uN);return mix(lo*(1.-uN)+uN*vec3(.03,.021,.012)*(.4+2.*step(.8,t)),c,smoothstep(s,s+w_,r.y));}
`;
  /* real pictures of the ground, five squares around the tower: aerial photos out to 3 miles, satellite pictures out to 18 and 53. s is (x,-y)
     in feet; rgb comes back as the surface's own color (a sunlit photo is about twice as bright as that), a as how much of it to use.
     The satellite pictures are from September, so uGn (1 summer, 0 winter) turns their greens to bare-branch brown */
  const PHOTO=`uniform sampler2D tP0,tP1,tP2,tP3,tP4;uniform float uPh,uGn;
vec4 photo(vec2 s){vec2 q=vec2(s.x,-s.y);float m=max(abs(s.x),abs(s.y));vec3 c=mix(mix(texture2D(tP0,q/2000.+.5).rgb,texture2D(tP1,q/8000.+.5).rgb,smoothstep(880.,990.,m)),texture2D(tP2,q/32000.+.5).rgb,smoothstep(3500.,3950.,m));vec3 e=mix(texture2D(tP3,q/192000.+.5).rgb,texture2D(tP4,q/560000.+.5).rgb,smoothstep(86000.,95000.,m));e+=max(0.,e.g-max(e.r,e.b))*(1.-uGn)*vec3(1.5,-.35,.1);c=mix(c,e,smoothstep(14600.,15800.,m));c=pow(c,vec3(2.2));float l=dot(c,vec3(.3,.6,.1));c=max(mix(vec3(l),c,1.06),0.)*.43;return vec4(max(c,vec3(.022)),uPh*(1.-smoothstep(262000.,279000.,m)));}
`,phU={tP0:U.p0,tP1:U.p1,tP2:U.p2,tP3:U.p3,tP4:U.p4,uPh:U.ph,uGn:U.green=v(1)};
