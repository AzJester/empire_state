/* ---------- 3D ---------- */
let G=null;
/* builds the scene a piece at a time; say(message, share done) lets the page draw in between */
async function start3d(say){
  const CH=T.ShaderChunk,TEX=/*TEX*/{},AER=/*AERIAL*/{};await say('Getting the city',.05);const CITY=await(/*CITY*/null);await say('Surfaces and light',.09);
  /* linear haze; tone mapping happens once, in the final pass */
  CH.fog_fragment='#ifdef USE_FOG\nfloat hz=max(0.,fogDepth-fogNear)/fogFar;gl_FragColor.rgb=mix(min(gl_FragColor.rgb,vec3(40.)),fogColor,1.-exp(-hz-4.*hz*hz*hz));\n#endif';
  /* two shadow maps for one sun: a sharp one near the tower, a wide one for the city */
  {const a=CH.lights_fragment_begin;CH.lights_fragment_begin=a.replace(/directLight\.color\s*\*=\s*all\(\s*bvec2\(\s*directLight\.visible,\s*receiveShadow\s*\)\s*\)\s*\?\s*getShadow\(\s*directionalShadowMap[^;]*;/,'directLight.color*=(directLight.visible&&receiveShadow&&UNROLLED_LOOP_INDEX==0)?sunShadow():1.;');if(a==CH.lights_fragment_begin)console.warn('ERR shadow patch missed');
    const g=i=>`getShadow(directionalShadowMap[${i}],directionalLightShadows[${i}].shadowMapSize,directionalLightShadows[${i}].shadowBias,directionalLightShadows[${i}].shadowRadius,vDirectionalShadowCoord[${i}])`;
    CH.shadowmap_pars_fragment+=`\n#if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>1\nfloat sunShadow(){vec3 a=vDirectionalShadowCoord[0].xyz/vDirectionalShadowCoord[0].w;vec2 e=abs(a.xy-.5);float r=1.;if(max(e.x,e.y)<.49&&a.z<1.)r=${g(0)};else r=${g(1)};return r;}\n#else\nfloat sunShadow(){return 1.;}\n#endif\n`}
  const cv=$('cv'),R=new T.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance'});
  R.toneMapping=T.NoToneMapping;R.outputEncoding=T.LinearEncoding;R.localClippingEnabled=true;R.info.autoReset=false;
  R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;
  const gpu=(()=>{const g=R.getContext(),e=g.getExtension('WEBGL_debug_renderer_info');return e?String(g.getParameter(e.UNMASKED_RENDERER_WEBGL)):''})();
  const small=matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<820;
  let q=S.q=='auto'?(small||/swiftshader|llvmpipe|softpipe|basic render|mali|adreno/i.test(gpu)||/intel/i.test(gpu)&&!/arc/i.test(gpu)?1:2):+S.q;
  const sc=new T.Scene(),cam=new T.PerspectiveCamera(32,1,5,70000),C3=h=>new T.Color(h).convertSRGBToLinear();
  sc.fog=new T.Fog(0xffffff,4000,9000);
  const hemi=new T.HemisphereLight(0xffffff,0x8a8278,.5),sun=new T.DirectionalLight(0xffffff,3),sun2=new T.DirectionalLight(0,1);
  for(const [s,b,n] of[[sun,-.0004,.6],[sun2,-.0006,5]]){s.castShadow=true;s.shadow.mapSize.set(4096,4096);s.shadow.bias=b;s.shadow.normalBias=n;sc.add(s,s.target)}sc.add(hemi);
  const cutF=new T.Plane(new T.Vector3(0,-1,0),1e5),cutS=new T.Plane(new T.Vector3(0,0,1),1e5),planes=[cutF,cutS];
  const v=x=>({value:x}),blank=new T.DataTexture(new Uint8Array([128,128,128,255]),1,1,T.RGBAFormat);blank.needsUpdate=true;
  const tex=(k,srgb)=>{const u=v(blank);if(TEX[k]){const i=new Image();i.onload=()=>{const t=new T.Texture(i);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;if(srgb)t.encoding=T.LinearEncoding;t.needsUpdate=true;u.value=t};i.src=TEX[k]}return u};
  const U={night:v(0),alpha:v(1),c0:v(C3('#fff')),c1:v(C3('#fff')),t:v(0),wet:v(0),rain:v(0),cloud:v(.4),grey:v(0),day:v(1),lit:v(.5),top:v(new T.Color()),hor:v(new T.Color()),sund:v(new T.Vector3(0,1,0)),lamp:v(blank),inn:v(0),lob:v(0),ref:v(null),refM:v(new T.Matrix4()),refK:v(0),cu0:v(null),cu1:v(null),cuK:v(0),dark:v(0),p0:v(blank),p1:v(blank),p2:v(blank),p3:v(blank),p4:v(blank),sat:v(0),ph:v(0),far:v(32000),
    stone:tex('stone_d'),stoneN:tex('stone_n'),road:tex('road_d'),roadN:tex('road_n'),walk:tex('walk_d'),walkN:tex('walk_n'),roof:tex('roof_d'),brick:tex('brick_d')};
  const std=(o,clip=1)=>{const m=new T.MeshStandardMaterial(Object.assign({roughness:.8,metalness:0},o));if(clip){m.clippingPlanes=planes;m.clipShadows=true}return m};
  const canvasTex=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;t.encoding=T.sRGBEncoding;return t};
  const gridT=canvasTex(128,256,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);g.fillStyle='#fff';for(let j=0;j<8;j++)for(let i=0;i<4;i++)g.fillRect(i*32+4,j*32+3,24,26)});
  const m={stone:std({color:C3('#aca392'),roughness:.9,side:2}),roof:std({color:C3('#8b857d'),roughness:.95,side:2}),slab:std({color:C3('#b9b1a5'),roughness:.55}),metal:std({color:C3('#b4b6b5'),metalness:.72,roughness:.42}),
    span:std({color:C3('#3b403e'),metalness:.3,roughness:.58}),cap:std({color:C3('#8f9390'),metalness:.55,roughness:.45}),gold:std({color:C3('#d8a63a'),metalness:.8,roughness:.3}),ant:std({color:C3('#46524c'),metalness:.25,roughness:.62}),dish:std({color:C3('#cfcdc6'),roughness:.55}),led:std({color:C3('#111')}),glass:std({color:C3('#26313b'),roughness:.06,side:2}),shop:std({color:C3('#2a3238'),roughness:.06,side:2}),granite:std({color:C3('#2b2827'),roughness:.22}),
    steel:std({color:C3('#8f4c3c'),metalness:.3,roughness:.6}),car:std({roughness:.5}),mast:std({color:C3('#c6cacd'),metalness:.5,roughness:.36,emissive:C3('#000')}),mglass:std({color:C3('#2f3d39'),metalness:.5,roughness:.14,side:2,emissive:C3('#fff'),emissiveMap:gridT,emissiveIntensity:0}),
    wall:std({color:C3('#ece6db'),roughness:.9,side:2}),door:std({color:C3('#b99a5b'),metalness:.8,roughness:.3,side:2}),desk:std({color:C3('#8f7c67'),roughness:.6}),person:std({roughness:.8}),lamp:std({color:C3('#fff'),emissive:C3('#fff4e0'),emissiveIntensity:1.2}),
    vol:std({roughness:.55}),ghost:std({color:C3('#cfd8e2'),transparent:true,opacity:.1,depthWrite:false,side:2}),line:new T.LineBasicMaterial({color:C3('#e6dfd2'),transparent:true,opacity:.05,clippingPlanes:planes}),core:new T.LineBasicMaterial({color:C3('#ffffff'),transparent:true,opacity:.05,clippingPlanes:planes}),
    sel:new T.MeshBasicMaterial({color:C3('#d1263b'),transparent:true,opacity:.45,depthWrite:false,side:2}),ground:std({color:C3('#8d8d8f'),roughness:.95},0),walk:std({color:C3('#c9c0b0'),roughness:.92},0),paint:std({color:C3('#cfcbc0'),roughness:.8,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2},0),yellow:std({color:C3('#c79a2a'),roughness:.8,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2},0),
    auto:std({roughness:.28,metalness:.25},0),folk:std({roughness:.85},0),city:std({roughness:.85},0),water:std({color:C3('#16242b'),roughness:.16,metalness:.1},0),sig:std({color:C3('#b98a14'),roughness:.5},0),post:std({color:C3('#6b7073'),roughness:.5,metalness:.5},0),bulb:std({color:C3('#111'),emissive:C3('#ffd9a0'),emissiveIntensity:0},0),tank:std({color:C3('#6b4e39'),roughness:.9},0),bark:std({color:C3('#4a4038'),roughness:.95},0),leaf:std({color:C3('#4f7034'),roughness:.8,side:2},0)};

