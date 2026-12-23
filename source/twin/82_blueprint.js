/* ---------- 1930s blueprint sheets: any floor, drawn from the same model, 36 x 24 in at 100 dots an inch ---------- */
const BP=(()=>{
  const W=3600,H=2400,INK='#e6eef4',BLUE=[24,62,116];
  /* single-stroke drafting capitals on a grid 4 wide and 6 high; '|' lifts the pen */
  const G_={A:'00 26 40|12 32',B:'00 06 36 45 44 33 03|33 42 41 30 00',C:'45 36 16 05 01 10 30 41',D:'00 06 26 44 42 20 00',E:'46 06 00 40|03 33',F:'46 06 00|03 33',G:'45 36 16 05 01 10 30 41 43 23',H:'06 00|46 40|03 43',I:'06 00',J:'36 31 20 10 01',K:'06 00|46 02|13 40',L:'06 00 40',M:'00 06 22 46 40',N:'00 06 40 46',O:'26 16 05 01 10 30 41 45 36 26',P:'00 06 36 45 44 33 03',Q:'26 16 05 01 10 30 41 45 36 26|22 40',R:'00 06 36 45 44 33 03|23 40',S:'45 36 16 05 04 13 33 42 41 30 10 01',T:'06 46|26 20',U:'06 01 10 30 41 46',V:'06 20 46',W:'06 10 24 30 46',X:'06 40|46 00',Y:'06 23 46|23 20',Z:'06 46 00 40',
    0:'26 16 05 01 10 30 41 45 36 26',1:'05 16 10',2:'05 16 36 45 44 00 40',3:'05 16 36 45 44 33 13|33 42 41 30 10 01',4:'30 36 02 42',5:'46 06 03 33 42 41 30 10 01',6:'45 36 16 05 01 10 30 41 42 33 13 02',7:'06 46 10',8:'23 13 04 05 16 36 45 44 33 23|23 13 02 01 10 30 41 42 33 23',9:'44 33 13 04 05 16 36 45 41 30 10 01','-':'03 23','.':'00 01',',':'11 00',"'":'06 04','"':'06 04|16 14','/':'00 46','&':'40 05 16 25 24 01 10 20 42','(':'16 04 02 10',')':'06 14 12 00','=':'02 32|04 34',':':'01 02|04 05','+':'03 43|25 21'};
  const SOFT_='BCDGJOPQRSU0235689&()',GL={};for(const k in G_){const l=G_[k].split('|').map(s=>s.split(' ').map(p=>[+p[0],+p[1]]));GL[k]={l,w:Math.max(...l.flat().map(p=>p[0]))}}
  const adv=ch=>ch==' '?3.4:(GL[ch]||GL['-']).w+1.7,wide=(t,h)=>([...t.toUpperCase()].reduce((a,c)=>a+adv(c),0)-1.7)*h/6*.92;
  const ORD=['','FIRST','SECOND','THIRD','FOURTH','FIFTH','SIXTH','SEVENTH','EIGHTH','NINTH','TENTH','ELEVENTH','TWELFTH','THIRTEENTH','FOURTEENTH','FIFTEENTH','SIXTEENTH','SEVENTEENTH','EIGHTEENTH','NINETEENTH'],TEN=['','','TWENT','THIRT','FORT','FIFT','SIXT','SEVENT','EIGHT'];
  const word=f=>f<20?ORD[f]:f%10?TEN[f/10|0]+'Y-'+ORD[f%10]:TEN[f/10|0]+'IETH';
  const ft=v=>{const n=Math.round(v*12);return `${Math.floor(n/12)}'-${n%12}"`};
  const name=f=>f==1?'Ground floor':f==86?'86th floor deck':'Floor '+f;

  function draw(f,aged){
    const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');let sd=f*17.3;const rnd=()=>hash(sd+=1.37);
    g.fillStyle=`rgb(${BLUE})`;g.fillRect(0,0,W,H);g.lineCap='round';g.lineJoin='round';g.strokeStyle=g.fillStyle=INK;
    /* pen: ink varies a little from stroke to stroke, as on a real print */
    const pen=(w,a=1,dash=[])=>{g.lineWidth=w;g.globalAlpha=a*(.88+.12*rnd());g.setLineDash(dash)};
    const seg=(x0,y0,x1,y1,w=2,a=1,dash)=>{pen(w,a,dash);g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke()};
    const rect=(x0,y0,x1,y1,w,a,dash)=>{pen(w,a,dash);g.strokeRect(Math.min(x0,x1),Math.min(y0,y1),Math.abs(x1-x0),Math.abs(y1-y0))};
    function text(t,x,y,h=24,{al='l',rot=0,w,a=1,clear}={}){t=t.toUpperCase();const L=wide(t,h),s=h/6;g.save();g.translate(x,y);g.rotate(rot);if(al!='l')g.translate(al=='c'?-L/2:-L,0);
      if(clear){g.globalAlpha=1;g.fillStyle=`rgb(${BLUE})`;g.fillRect(-h*.35,-h*1.3,L+h*.7,h*1.6);g.fillStyle=INK}
      pen(w||Math.max(1.6,h*.095),a);let ox=0;for(const ch of t){const q=GL[ch]||(ch==' '?null:GL['-']);if(q){const jx=(rnd()-.5)*.22,jy=(rnd()-.5)*.26;g.beginPath();for(const l of q.l){const P=l.map(([u,v])=>[(ox+u+jx+v*.06)*s*.92,-(v+jy)*s]);g.moveTo(...P[0]);for(let i=1;i<P.length;i++)SOFT_.includes(ch)&&i<P.length-1&&!(ch=='2'&&!l[i][0]&&!l[i][1])?g.arcTo(...P[i],...P[i+1],s*.95):g.lineTo(...P[i])}g.stroke()}ox+=adv(ch)}g.restore();return L}
    const deck=f==86,t=tierOf(Math.min(f,85)),ti=D.tiers.indexOf(t),big=t.id=='T1',mid=ti>0&&ti<4;
    const k=big?6.25:mid?9.375:12.5,cx=deck?1290:big?1800:ti==1?1790:1580,cy=big?1000:mid?1100:deck?1080:1160,up=k>12?108:128,X=x=>cx+x*k,Y=y=>cy-y*k;
    const xs=t.poly.map(p=>p[0]),ys=t.poly.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y1=Math.max(...ys),y0=-y1;
    const path=p=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(X(x),Y(y)):g.moveTo(X(x),Y(y)));g.closePath()};
    const dimh=(a,b,y,h=20,lab)=>{seg(a-12,y,b+12,y,1.5,.8);for(const q of[a,b]){seg(q,y-13,q,y+13,1.5,.8);seg(q-8,y+8,q+8,y-8,3)}text(lab||ft((b-a)/k),(a+b)/2,y-9,h,{al:'c',a:.95})};
    const dimv=(a,b,x,h=20,lab)=>{seg(x,a-12,x,b+12,1.5,.8);for(const q of[a,b]){seg(x-13,q,x+13,q,1.5,.8);seg(x-8,q+8,x+8,q-8,3)}text(lab||ft((b-a)/k),x-9,(a+b)/2,h,{al:'c',rot:-PI/2,a:.95})};

    /* roof of the setback below */
    const under=!deck&&f==t.f0&&ti>0?D.tiers[ti-1].poly:null;if(under){path(under);pen(2,.6,[22,12]);g.stroke();}

    /* column grid with bubbles along the top and the left */
    if(!deck&&t.cols.length){const cnt=(i,v)=>t.cols.filter(p=>p[i]==v).length,gx=[...new Set(t.cols.map(p=>p[0]))].filter(v=>cnt(0,v)>3).sort((a,b)=>a-b),gy=[...new Set(t.cols.map(p=>p[1]))].filter(v=>cnt(1,v)>3&&Math.abs(Math.abs(v)-13.3)>.01).sort((a,b)=>b-a);
      const allx=[...new Set(D.tiers[0].cols.map(p=>p[0]))].sort((a,b)=>a-b),ally=[...new Set(D.tiers.flatMap(q=>q.cols.map(p=>p[1])))].filter(v=>Math.abs(Math.abs(v)-13.3)>.01).sort((a,b)=>b-a),LT='ABCDEFGHJKLMNP';
      const ty=Y(y1)-up,lx=X(x0)-128,r=25;for(const x of gx){seg(X(x),ty+r,X(x),Y(y0)+26,1.2,.42,[34,8,6,8]);pen(2.2);g.beginPath();g.arc(X(x),ty,r,0,7);g.stroke();text(String(allx.indexOf(x)+1),X(x),ty+10,21,{al:'c'})}
      for(const y of gy){seg(lx+r,Y(y),X(x1)+26,Y(y),1.2,.42,[34,8,6,8]);pen(2.2);g.beginPath();g.arc(lx,Y(y),r,0,7);g.stroke();text(LT[ally.indexOf(y)]||'-',lx,Y(y)+10,21,{al:'c'})}
      const h=big?14:17;gx.slice(1).forEach((x,i)=>dimh(X(gx[i]),X(x),Y(y1)-(up-70),h));gy.slice(1).forEach((y,i)=>dimv(Y(gy[i]),Y(y),X(x0)-52,h));
      dimh(X(x0),X(x1),ty-54,28);dimv(Y(y1),Y(y0),lx-60,28)}

    /* outside wall: a masonry band, opened at each window strip */
    const wall=(p,th)=>{g.save();path(p);g.clip();path(p);pen(th*2*k,1);g.globalAlpha=.3;g.stroke();g.restore();path(p);pen(5);g.stroke();
      g.save();path(p);g.clip();g.setLineDash([]);path(p);g.lineWidth=th*2*k+5;g.globalAlpha=.95;g.globalCompositeOperation='source-over';
      /* inner face */const n=p.length,s=Math.sign(p.reduce((a,q,i)=>a+q[0]*p[(i+1)%n][1]-p[(i+1)%n][0]*q[1],0)),off=p.map((q,i)=>{const a=p[(i+n-1)%n],b=p[(i+1)%n],d1=[q[0]-a[0],q[1]-a[1]],d2=[b[0]-q[0],b[1]-q[1]],l1=Math.hypot(...d1),l2=Math.hypot(...d2),n1=[-d1[1]/l1*s,d1[0]/l1*s],n2=[-d2[1]/l2*s,d2[0]/l2*s],m=1+n1[0]*n2[0]+n1[1]*n2[1];return[q[0]+(n1[0]+n2[0])/m*th,q[1]+(n1[1]+n2[1])/m*th]});path(off);pen(2.4);g.stroke();g.restore()};
    const TH=1.7;
    if(!deck){wall(t.poly,TH);
      for(const s of D.strips)if(s.f0<=f&&f<=s.f1){const n={S:1,P:2,T:3}[s.kind],hw=(n*5+(n-1)*10/12)/2,ns='NS'.includes(s.face),d=Math.sign(s.off),pt=(u,v)=>ns?[X(s.u+u),Y(s.off-d*v)]:[X(s.off-d*v),Y(s.u+u)];
        if(!ns&&s.face=='W'&&big)continue;const a=pt(-hw,-.5),b=pt(hw,TH+.25);g.globalAlpha=1;g.fillStyle=`rgb(${BLUE})`;g.fillRect(Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1]));
        for(const v of[.15,.75,TH])seg(...pt(-hw,v),...pt(hw,v),v==.75?2.6:1.5,.95);for(let i=0;i<=n;i++){const u=i==n?hw:-hw+i*(5+10/12);seg(...pt(u,0),...pt(u,TH),2.6)}}
      for(const a of D.traced[D.trace[f]]||[])seg(X(a[0]),Y(a[1]),X(a[2]),Y(a[3]),3,.95);
      /* hoistways: crossed where the bank stops on this floor, one diagonal where it runs past */
      const box={};for(const [b,a,c_,d,e,fa,fb] of D.cars)if(fa<=f&&f<=fb){const sv=D.served[b],on=!sv||f==1||sv[0]<=f&&f<=sv[1],i=.35;rect(X(a+i),Y(c_+i),X(d-i),Y(e-i),2.2);seg(X(a+i),Y(c_+i),X(d-i),Y(e-i),1.3,.8);if(on)seg(X(a+i),Y(e-i),X(d-i),Y(c_+i),1.3,.8);if(sv){const q=box[b]=box[b]||[a,c_,d,e,on];q[0]=Math.min(q[0],a);q[1]=Math.min(q[1],c_);q[2]=Math.max(q[2],d);q[3]=Math.max(q[3],e)}}
      for(const [x,y] of t.cols){g.globalAlpha=1;g.fillStyle=INK;const h=1.05*k;g.fillRect(X(x)-h,Y(y)-h,2*h,2*h);g.fillStyle=`rgb(${BLUE})`;for(const s of[-1,1])g.fillRect(X(x)+(s>0?.22*h:-.72*h),Y(y)-.6*h,.5*h,1.2*h);g.fillStyle=INK}
      for(const b in box){const q=box[b],h=big?15:mid?19:24;text((q[4]?'ELEVATORS ':'SHAFTS ')+b,X((q[0]+q[2])/2),Y((q[1]+q[3])/2)+h/2,h,{al:'c',clear:1})}
      const L=big?26:32,lab=(s,x,y,o={})=>text(s,X(x),Y(y)+L/2,o.h||L,{al:'c',clear:1,...o});
      if(f==1){lab('Fifth Avenue lobby',160,0);lab('Shops',-160,0);lab('North corridor',20,40);lab('South corridor',20,-40);for(const x of[-85.3,76.3]){text('Entrance',X(x),Y(y0)+40,20,{al:'c'})}lab('Main entrance',222,0,{rot:PI/2,h:22})}
      else{const yc=Math.min(...ys.filter(v=>v>0)),yo=(29+(big?98:yc))/2;lab('Office space',0,yo);lab('Office space',0,-yo);const core=f<=20?100:f<=29?94:58;if(x1-core>18){const q=[...new Set(t.cols.map(p=>p[0]))].sort((a,b)=>a-b),n=q.length;lab('Office space',(q[n-1]+q[n-2])/2,0,{rot:-PI/2});lab('Office space',(q[0]+q[1])/2,0,{rot:-PI/2})}}
      if(under){const w=D.tiers[ti-1],hx=Math.max(...w.poly.map(p=>p[0]));if(hx-x1>12)text(`Roof of ${t.f0-1}th floor`.replace(/(\d+)th/,(m,n)=>word(+n)),Math.min(X(x1)+46,W-120),Y(0),18,{al:'c',rot:-PI/2,clear:1})}
    }else{
      /* 86th floor: published room sizes, February 1931 */
      const bx=(a,b,c_,d,w)=>rect(X(a),Y(b),X(c_),Y(d),w);const sq=(a,b)=>[[-a,-b],[a,-b],[a,b],[-a,b]];wall(sq(69.5,43.5),1.4);bx(-66.5,-40.5,66.5,40.5,1.4);
      for(let x=-60;x<=60;x+=10){seg(X(x),Y(40.5),X(x),Y(31.5),1,.35);seg(X(x),Y(-40.5),X(x),Y(-31.5),1,.35)}
      g.globalAlpha=1;g.fillStyle=`rgb(${BLUE})`;for(const s of[1,-1])g.fillRect(X(s>0?38.5:-62.5),Y(27.5),24*k,55*k);g.fillRect(X(-38.5),Y(31.5),77*k,63*k);
      wall(sq(38.5,31.5),1);bx(-38.5,-27.5,38.5,27.5,2);for(const s of[1,-1]){bx(s*38.5,-27.5,s*62.5,27.5,5);bx(s*39.4,-26.6,s*61.6,26.6,1.8);for(let y=-22;y<=22;y+=11)seg(X(s*62.5)-9,Y(y),X(s*62.5)+9,Y(y),3)}
      bx(-17.5,-17.5,17.5,17.5,3);bx(-12.5,-12.5,12.5,12.5,4);for(const s of[1,-1]){bx(-4.2,0,4.2,s*9.3,2.4);seg(X(-4.2),Y(0),X(4.2),Y(s*9.3),1.3,.8);seg(X(4.2),Y(0),X(-4.2),Y(s*9.3),1.3,.8)}
      const lab=(s,x,y,h=22,o={})=>text(s,X(x),Y(y)+h/2,h,{al:'c',clear:1,...o});lab('Public lobby',-28.5,3,20);lab("25'-0\" square",-28.5,-1,16);lab('Elevators',0,11,13);for(const s of[1,-1]){lab('Observation',s*50.5,6);lab('Room',s*50.5,2.6);lab("24'-0\" x 55'-0\"",s*50.5,-2,17);lab('Open terrace',0,s*36.5,28);lab('Gallery',s*24,s*29.5,16);lab('Gallery',-s*24,s*29.5,16)}lab('Outline of mast shaft above',0,-20.5,14);
      dimh(X(-69.5),X(69.5),Y(43.5)-130,28);dimh(X(-38.5),X(38.5),Y(43.5)-62,22);for(const s of[1,-1])dimh(Math.min(X(s*38.5),X(s*62.5)),Math.max(X(s*38.5),X(s*62.5)),Y(43.5)-62,20);dimv(Y(43.5),Y(-43.5),X(-69.5)-130,28);dimv(Y(27.5),Y(-27.5),X(-69.5)-62,22);
      const K=12.5,R_=(x,y,r1,r2,a,b,d,car)=>{for(const [r,w] of[[r1,5],[r1-1,2],[r2,3]]){pen(w);g.beginPath();g.arc(x,y,r*K,0,7);g.stroke()}for(let i=0;i<16;i++){const q=i*PI/8;seg(x+Math.cos(q)*(r1-1)*K,y+Math.sin(q)*(r1-1)*K,x+Math.cos(q)*r1*K,y+Math.sin(q)*r1*K,3)}if(car){rect(x-4*K,y-4*K,x+4*K,y+4*K,2.4);seg(x-4*K,y-4*K,x+4*K,y+4*K,1.3);seg(x+4*K,y-4*K,x-4*K,y+4*K,1.3)}dimh(x-r1*K,x+r1*K,y-r1*K-34,20,ft(2*r1));text(a,x,y+r1*K+56,28,{al:'c'});text(b,x,y+r1*K+94,18,{al:'c'});text(d,x,y+r1*K+124,16,{al:'c',a:.9})};
      R_(2960,560,16.5,5,'101st floor plan','Elevation 1212 feet','Circular room, elevator at center',1);R_(2960,1310,16.5,12.5,'102nd floor plan','Elevation 1224 feet',"Room 25'-0\", open platform 4'-0\" wide")}

    /* names around the plan */
    const by=under?Math.max(...under.map(p=>p[1])):y1,title=deck?'EIGHTY-SIXTH FLOOR OBSERVATORY PLAN':(f==1?'GROUND':word(f))+' FLOOR PLAN',sc_=big?'1/16':mid?'3/32':'1/8';
    text('West 33rd Street side',cx,Y(y0)+(big&&f==1?88:k>12?44:62),18,{al:'c',a:.9});
    const uy=Math.min(Math.max(Y(-by)+(k>12?128:150),big?1790:0),2130);text(title,cx,uy,46,{al:'c',w:5});seg(cx-wide(title,46)/2,uy+18,cx+wide(title,46)/2,uy+18,3);text(`Scale ${sc_} inch = 1 foot`,cx,uy+52,20,{al:'c'});
    /* north is up; the city's grid north is about 29 degrees east of true north */
    {const x=3400,y=250;pen(3);g.beginPath();g.arc(x,y,52,0,7);g.stroke();g.beginPath();g.moveTo(x,y-88);g.lineTo(x-17,y+40);g.lineTo(x,y+18);g.lineTo(x+17,y+40);g.closePath();g.stroke();g.beginPath();g.moveTo(x,y-88);g.lineTo(x,y+18);g.lineTo(x+17,y+40);g.closePath();g.globalAlpha=.95;g.fill();text('N',x,y-100,34,{al:'c'});text('34th Street side',x,y+92,15,{al:'c'})}

    /* notes, scale bar, title block */
    const N=['Notes',...(deck?['Room sizes published February 1931. Placement on the roof is inferred.']:[`Floor level ${nf(Z(f),1)} feet above Fifth Avenue${D.levels[f][1]=='P'?', published':', interpolated'}. Area ${nf(t.area)} square feet.`,'Crossed shafts stop here. One diagonal: shaft runs past. Bank positions assumed.',D.trace[f]?`Core lines traced from the published ${{f01:'ground',f07:'7th',f24:'24th',f30:'30th',f61:'61st'}[D.trace[f]]} floor plan of 1930-31.`:'No interior plan of this floor was published.']),'Outline and columns scaled from published plans, about half a foot either way.'];
    N.forEach((s,i)=>text(s,110,2190+(i?i*29:-6)-(N.length-4)*22,i?16:22,{a:.95}));
    {const u=k*(big?25:10),x=2080,y=2262;for(let i=0;i<4;i++){rect(x+i*u,y,x+(i+1)*u,y+13,2);if(i%2==0){g.globalAlpha=.95;g.fillRect(x+i*u,y,u,13)}}for(let i=0;i<=4;i+=2)text(String(i*(big?25:10)),x+i*u,y-14,18,{al:'c'});text('Feet',x+4*u+24,y+14,16)}
    {const x=2830,y=1880,r=W-74,b=H-74,m=(x+r)/2;g.globalAlpha=1;g.fillStyle=`rgb(${BLUE})`;g.fillRect(x,y,r-x,b-y);g.fillStyle=INK;rect(x,y,r,b,4.5);seg(x,y+142,r,y+142,2.4);seg(x,y+232,r,y+232,2.4);seg(x,y+352,r,y+352,2.4);seg(x+440,y+232,x+440,y+352,2.4);
      text('Empire State Building',m,y+62,40,{al:'c',w:5});text('Fifth Avenue, 33rd to 34th Streets, New York',m,y+94,16,{al:'c'});text('Design of 1930-31 by Shreve, Lamb & Harmon',m,y+122,16,{al:'c'});
      const tt=deck?'86th floor observatory':title;text(tt,m,y+200,Math.min(32,32*(r-x-60)/wide(tt,32)),{al:'c',w:3.6});text(`Scale ${sc_} inch = 1 foot`,x+24,y+272,18);text('Drawn by computer from',x+24,y+304,15);text('published plans',x+24,y+330,15);text('Sheet',x+464,y+262,14);text(deck?'86':String(f),(x+440+r)/2,y+334,56,{al:'c',w:6});
      text('Simulated drawing. Not an original.',m,y+385,20,{al:'c'});text('Not for construction or life-safety use.',m,y+417,15,{al:'c'})}
    rect(54,54,W-54,H-54,6);rect(74,74,W-74,H-74,2);

    if(aged)age(g,rnd);g.globalAlpha=1;return c}

  /* uneven exposure, soft folds, scuffed edges and paper grain */
  function age(g,rnd){g.setLineDash([]);
    const blot=(n,a,mode,rgb)=>{const s=document.createElement('canvas');s.width=n*3;s.height=n*2;const q=s.getContext('2d'),im=q.createImageData(s.width,s.height);for(let i=0;i<im.data.length;i+=4){im.data[i]=rgb[0];im.data[i+1]=rgb[1];im.data[i+2]=rgb[2];im.data[i+3]=255*Math.pow(rnd(),2)}q.putImageData(im,0,0);g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.globalAlpha=a;g.globalCompositeOperation=mode;g.drawImage(s,-W*.05,-H*.05,W*1.1,H*1.1);g.restore()};
    blot(3,.26,'source-over',[120,160,196]);blot(9,.16,'source-over',[8,26,64]);blot(34,.1,'source-over',[150,180,205]);blot(120,.07,'source-over',[12,30,70]);
    for(const [v,L] of[[1,W/4],[1,W/2],[1,W*3/4],[0,H/2]]){const p=L+(rnd()-.5)*24;for(const [o,w,c_,a] of[[-7,18,'6,20,52',.17],[6,14,'190,212,228',.09],[0,2,'226,234,238',.26]]){g.save();const q=v?g.createLinearGradient(p+o-w,0,p+o+w,0):g.createLinearGradient(0,p+o-w,0,p+o+w);q.addColorStop(0,`rgba(${c_},0)`);q.addColorStop(.5,`rgba(${c_},${a})`);q.addColorStop(1,`rgba(${c_},0)`);g.globalAlpha=1;g.fillStyle=q;v?g.fillRect(p+o-w,0,2*w,H):g.fillRect(0,p+o-w,W,2*w);g.restore()}}
    for(let i=0;i<900;i++){const e=i%4,u=rnd(),d=Math.pow(rnd(),4)*40,r=.8+rnd()*3.6*(1-d/60);g.globalAlpha=.08+.26*rnd();g.fillStyle='#cfdbe2';g.beginPath();g.ellipse(e<2?u*W:e==2?d:W-d,e==0?d:e==1?H-d:u*H,r*(e<2?2.2:1),r*(e<2?1:2.2),0,0,7);g.fill()}
    for(let i=0;i<260;i++){const x=rnd()*W,y=rnd()*H,l=4+rnd()*40,a=rnd()*7;g.globalAlpha=.1+.16*rnd();g.strokeStyle='#dfe8ee';g.lineWidth=.8+rnd();g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}
    const n=document.createElement('canvas');n.width=n.height=256;const q=n.getContext('2d'),im=q.createImageData(256,256);for(let i=0;i<im.data.length;i+=4){const v=Math.random()*255;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=20}q.putImageData(im,0,0);g.globalAlpha=1;g.globalCompositeOperation='overlay';g.fillStyle=g.createPattern(n,'repeat');g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over'}

  const jpg=c=>new Promise((r,x)=>c.toBlob(b=>b?r(b):x(Error('the browser could not make the image')),'image/jpeg',.88));
  /* a PDF with one full-page picture a sheet, 36 x 24 in */
  function pdf(list){const parts=[],at=[];let n=0;const put=s=>{const b=typeof s=='string'?new TextEncoder().encode(s):s;parts.push(b);n+=b.size??b.length},obj=(i,s)=>{at[i]=n;put(`${i} 0 obj\n${s}`)};
    put('%PDF-1.4\n');obj(1,'<</Type/Catalog/Pages 2 0 R>>\nendobj\n');obj(2,`<</Type/Pages/Count ${list.length}/Kids[${list.map((_,i)=>3+i*3+' 0 R').join(' ')}]>>\nendobj\n`);
    list.forEach((b,i)=>{const p=3+i*3,s='q 2592 0 0 1728 0 0 cm /I Do Q';obj(p,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 2592 1728]/Resources<</XObject<</I ${p+2} 0 R>>>>/Contents ${p+1} 0 R>>\nendobj\n`);obj(p+1,`<</Length ${s.length}>>\nstream\n${s}\nendstream\nendobj\n`);obj(p+2,`<</Type/XObject/Subtype/Image/Width ${W}/Height ${H}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${b.size}>>\nstream\n`);put(b);put('\nendstream\nendobj\n')});
    const x=n,m=at.length;put(`xref\n0 ${m}\n0000000000 65535 f \n${at.slice(1).map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<</Size ${m}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF\n`);return new Blob(parts,{type:'application/pdf'})}

  /* ----- the sheet picker ----- */
  const LIST=[86,85,81,72,61,30,25,21,7,6,2,1],picked=new Set([1,30,86]);let cur=30,busy=false,shown=null,saver;
  /* files opened from disk save directly; on claude.ai saving goes through the viewer, and only for people signed in to the owner's organization */
  const hosted=!!self.claude;if(hosted)Promise.resolve(self.claude.use?.('downloads')).then(d=>{saver=d||null;ui()},()=>{saver=null;ui()});
  const save=async(blob,filename)=>{if(hosted){if(!saver)throw Error('saving is not available here');await saver.save({filename,data:blob});return}const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)};
  const say=t=>$('bpm').textContent=t,rest=()=>new Promise(r=>setTimeout(r,20));
  const file=f=>f==86?'86_observation_deck':f==1?'01_ground':String(f).padStart(2,'0');
  function ui(){const fl=[...new Set([...LIST,...picked,cur])].sort((a,b)=>b-a);$('bpl').innerHTML=fl.map(f=>`<div class="${f==cur?'on':''}"><input type="checkbox" id="bp-${f}" data-f="${f}" ${picked.has(f)?'checked':''} aria-label="Include ${name(f)}"><button data-f="${f}" ${f==cur?'aria-current="true"':''}>${name(f)}</button></div>`).join('');
    const no=hosted&&!saver,n=picked.size;$('bpp').textContent=n?`Save ${n} sheet${n>1?'s':''} as PDF`:'Tick a floor';$('bpp').disabled=busy||!n||no;$('bpi').disabled=busy||no;$('bpp').hidden=$('bpi').hidden=no;$('bph').hidden=!no}
  async function show(f){cur=f;ui();say(`Drawing ${name(f).toLowerCase()}.`);await rest();if(cur!=f)return;const b=await jpg(draw(f,$('bpa').checked));if(cur!=f)return;if(shown)URL.revokeObjectURL(shown.u);shown={f,b,u:URL.createObjectURL(b)};$('bpv').src=shown.u;$('bpv').alt=`Simulated 1930s blueprint, ${name(f).toLowerCase()}`;say('')}
  async function out(fn){if(busy)return;busy=true;ui();try{await fn();say('Saved.')}catch(e){say(`Not saved: ${e.message||e.code||'canceled'}.`)}finally{busy=false;ui()}}
  function open(f){$('bp').hidden=false;if(f)picked.add(cur=f);show(cur);$('bpx').focus()}
  const close=()=>{$('bp').hidden=true;$('bpo').focus()};
  $('bpo').onclick=()=>open(S.sel?.f);$('bpx').onclick=close;$('bp').onkeydown=e=>{e.stopPropagation();if(e.key=='Escape')close()};
  $('bpl').onclick=e=>{const b=e.target.closest('button');b&&show(+b.dataset.f)};$('bpl').onchange=e=>{const f=+e.target.dataset.f;e.target.checked?picked.add(f):picked.delete(f);ui();$('bp-'+f)?.focus()};
  $('bpn').onchange=e=>{if(!e.target.value)return;const f=clamp(Math.round(+e.target.value)||1,1,86);e.target.value='';picked.add(f);show(f)};$('bpa').onchange=()=>show(cur);
  $('bpv').onclick=()=>$('bpw').classList.toggle('full');
  $('bpi').onclick=()=>out(async()=>{if(shown?.f!=cur)await show(cur);await save(shown.b,`Empire_State_blueprint_${file(cur)}.jpg`)});
  $('bpp').onclick=()=>out(async()=>{const l=[...picked].sort((a,b)=>a-b),bs=[];for(const f of l){say(`Drawing sheet ${bs.length+1} of ${l.length}.`);await rest();bs.push(await jpg(draw(f,$('bpa').checked)))}await save(pdf(bs),`Empire_State_blueprints_${l.length==1?file(l[0]):l.length+'_sheets'}.pdf`)});
  return{draw,pdf,jpg,open,close,picked,save}})();
self.twin.bp=BP;
