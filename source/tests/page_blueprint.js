/* budget 90000: zoom buttons, links, side panels and blueprint sheets */
const $=i=>document.getElementById(i),tw=self.twin,zz=ms=>new Promise(r=>setTimeout(r,ms)),run=(n=60)=>{for(let i=0;i<n;i++)tw.gl.frame(.05)},pw=e=>new PointerEvent(e,{pointerId:1,button:0,bubbles:true});
for(const i of['zi','zo'])$(i).setPointerCapture=()=>{};
const press=i=>{$(i).dispatchEvent(pw('pointerdown'));$(i).dispatchEvent(pw('pointerup'));run()};
tw.gl.view('Corner');run();const C=tw.gl.cam,d0=C.d;press('zi');ok(C.d<d0*.85,'plus moves closer: '+Math.round(d0)+' to '+Math.round(C.d)+' ft');press('zo');ok(Math.abs(C.d/d0-1)<.01,'minus returns to the start');
for(let i=0;i<25;i++)press('zi');ok(C.d>=329&&C.fov<10,'close zoom stays outside the walls and narrows the lens: '+Math.round(C.d)+' ft, '+C.fov.toFixed(1)+' degrees');for(let i=0;i<40;i++)press('zo');ok(C.fov==32&&C.d<=14000&&C.d>13000,'zoom out stops at the limit');
$('zi').click();run();ok(C.d<13900,'works by keyboard click');$('zi').dispatchEvent(pw('pointerdown'));run(30);const h=C.d;run(30);ok(C.d<h*.9,'holding keeps zooming');$('zi').dispatchEvent(pw('pointerup'));run();const e=C.d;run();ok(C.d==e,'letting go stops');
tw.gl.view('Lobby');run(10);press('zi');ok(tw.gl.lens()<60,'zoom works in the lobby');tw.gl.leave();
const w=$('stage').clientWidth;ok(w/innerWidth>.79,'picture takes '+Math.round(w/innerWidth*100)+'% of the width');$('pan').click();ok($('stage').clientWidth==innerWidth,'panels hide');$('pan').click();ok($('stage').clientWidth==w,'panels return');
ok(/^https:\/\/www\.google\.com\/maps\/@\?api=1&map_action=pano&viewpoint=40\.7/.test($('sv').href)&&!/pano=/.test($('sv').href)&&$('sv').target=='_blank','Street View link asks for the current panorama: '+$('sv').href);ok($('ge').href.startsWith('https://earth.google.com/web/'),'Google Earth link');
let saved=null;const mk=URL.createObjectURL.bind(URL);URL.createObjectURL=b=>{saved=b;return mk(b)};HTMLAnchorElement.prototype.click=function(){self.name_=this.download};
tw.select({f:30},true);$('bpo').click();for(let i=0;i<60&&!$('bpv').naturalWidth;i++)await zz(100);ok($('bpv').naturalWidth==3600&&$('bpv').naturalHeight==2400,'sheet preview is 3600 x 2400');
$('bpi').click();for(let i=0;i<60&&!self.name_;i++)await zz(100);ok(/30\.jpg$/.test(self.name_)&&saved.type=='image/jpeg','image saved as '+self.name_);
for(let i=0;i<50&&$('bpp').disabled;i++)await zz(50);self.name_='';$('bpp').click();for(let i=0;i<200&&!self.name_;i++)await zz(100);const t=new TextDecoder('latin1').decode(await saved.arrayBuffer()),xr=+t.match(/startxref\n(\d+)/)[1],of=[...t.slice(xr).matchAll(/(\d{10}) 00000 n/g)].map(m=>+m[1]);
ok(/3_sheets\.pdf$/.test(self.name_)&&t.startsWith('%PDF-1.4')&&t.slice(xr,xr+4)=='xref'&&of.length==11&&of.every((o,i)=>t.startsWith(`${i+1} 0 obj`,o)),'PDF of 3 sheets, every object where the index says: '+(saved.size/1e6).toFixed(1)+' MB');
$('bpn').value='47';$('bpn').dispatchEvent(new Event('change'));await zz(600);ok($('bp-47')?.checked,'any other floor can be added');$('bpx').click();ok($('bp').hidden,'closes');
