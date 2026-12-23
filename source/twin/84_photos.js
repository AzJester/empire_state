/* ---------- photographs ----------
   The list is source/photos/photos.json: title, date, credit, rights and source page for each file. A photo with a "view" can be
   laid over the model from the same place: x, y, z of the lens in feet, compass heading, pitch, roll and height of view in degrees, and
   rise for a shifted lens. The outdoor views were solved from landmarks in each
   picture, most of which land within 1% of its width; the lobby was lined up by eye. */
const PIX=/*PHOTOS*/[];
const PH=(()=>{
  let cur=0,cmp=null,back=null;const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  if(!PIX.length){$('pho').hidden=true;return{list:PIX}}
  $('phl').innerHTML=PIX.map((p,i)=>`<button data-i="${i}"><img src="${p.thumb}" alt="" loading="lazy"><span>${esc(p.title)}<br><span class="s">${esc(p.date)}</span></span></button>`).join('');
  function show(i){cur=(i+PIX.length)%PIX.length;const p=PIX[cur];[...$('phl').children].forEach((b,j)=>b.setAttribute('aria-pressed',j==cur));$('phl').children[cur].scrollIntoView({block:'nearest',inline:'nearest'});$('phv').src=p.src;$('phv').alt=p.alt||p.title;
    $('phc').innerHTML=`<div class="row"><b style="font-weight:600;flex:1">${esc(p.title)}, ${esc(p.date)}</b>${p.view?'<button id="phm">Compare with the model</button>':''}</div><p class="s" style="margin:3px 0 0">${p.note?esc(p.note)+' ':''}Photo: ${esc(p.by)}. ${esc(p.rights)} <a href="${esc(p.page)}" target="_blank" rel="noopener noreferrer" style="color:inherit">Library of Congress record</a></p>`}
  const open=i=>{$('php').hidden=false;show(i??cur);$('phx').focus()},close=()=>{$('php').hidden=true;$('pho').focus()};
  /* the photo covers as much of the stage as fits; the camera's height of view is widened so both line up */
  function fit(){if(!cmp)return;const p=cmp,W=$('stage').clientWidth,H=$('stage').clientHeight,a=p.w/p.h,h=Math.min(H,W/a),i=$('cmi');i.style.height=h+'px';i.style.width=h*a+'px';G.fix(Object.assign({},p.view,{fov:2*Math.atan(Math.tan(p.view.fov*PI/360)*H/h)*180/PI,rise:(p.view.rise||0)*h/H}))}
  function compare(i){const p=PIX[i];if(!p||!p.view||!G)return;const v=p.view;back={S:JSON.stringify({mode:S.mode,date:S.date,min:S.min,speed:S.speed,wx:S.wx,wxAuto:S.wxAuto,sect:S.sect,expl:S.expl,lights:S.lights,open:S.open})};
    $('php').hidden=true;cmp=p;Object.assign(S,{mode:'stone',open:false,sect:0,expl:0,speed:0,date:v.date||S.date,min:v.min??S.min,wx:v.wx||'Clear',wxAuto:false,lights:v.lights||S.lights});if(v.walk){S.sel={f:v.walk};G.walk(v.walk)}else if(walking)G.leave();
    sync();info();jump();$('hud').style.display=$('views').style.display=$('top').style.display='none';$('cmi').src=p.src;$('cmp').hidden=false;$('cmr').value=100;fade();set('cmt',`${p.title}, ${p.date}`);set('cmn',v.note||'The model shows the city as mapped today, so newer buildings appear in it.');fit();$('cmr').focus()}
  const fade=()=>$('cmi').style.opacity=$('cmr').value/100;
  function done(){if(!cmp)return;const v=cmp.view;cmp=null;$('cmp').hidden=true;$('cmi').removeAttribute('src');$('top').style.display='';G.fix(null);if(v.walk){walking=false;S.sel=null}Object.assign(S,JSON.parse(back.S));sync();info();jump();G.view('Corner');open(cur)}
  $('pho').onclick=()=>open();$('phx').onclick=close;$('phl').onclick=e=>{const b=e.target.closest('button');b&&show(+b.dataset.i)};$('phc').onclick=e=>{if(e.target.id=='phm')compare(cur)};
  $('php').onkeydown=e=>{e.stopPropagation();if(e.key=='Escape')close();const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(d){e.preventDefault();show(cur+d)}};
  $('cmr').oninput=fade;$('cmx').onclick=done;$('cmp').onkeydown=e=>{e.stopPropagation();if(e.key=='Escape')done()};new ResizeObserver(fit).observe($('stage'));
  return{open,close,show,compare,done,list:PIX,comparing:()=>cmp}})();
self.twin.photos=PH;
