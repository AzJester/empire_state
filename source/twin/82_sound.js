/* ---------- sound ----------
   Made here from filtered noise, nothing is downloaded: wind for the height you are at, rain, the hum of traffic, and thunder that
   arrives after its flash, one second for every 1,125 feet. Off until someone turns it on. */
const SND={on:false,c:null,lv:{wind:0,howl:0,rain:0,city:0},booms:0};
function sndMake(){const c=new(self.AudioContext||self.webkitAudioContext)(),n=c.sampleRate*7|0,m=c.sampleRate*.4|0,raw=new Float32Array(n+m),buf=c.createBuffer(1,n,c.sampleRate),d=buf.getChannelData(0);
  /* pink noise, its end blended into its start so the loop has no seam */
  let a=0,b=0,e=0;for(let i=0;i<n+m;i++){const w=Math.random()*2-1;a=.99765*a+w*.0990460;b=.963*b+w*.2965164;e=.57*e+w*1.0526913;raw[i]=(a+b+e+w*.1848)*.16}for(let i=0;i<n;i++){const k=i<m?i/m:1;d[i]=raw[i]*Math.sqrt(k)+(i<m?raw[n+i]*Math.sqrt(1-k):0)}
  const out=c.createGain(),lim=c.createDynamicsCompressor();out.gain.value=0;out.connect(lim).connect(c.destination);
  const layer=(fs,at)=>{const s=c.createBufferSource();s.buffer=buf;s.loop=true;s.loopEnd=buf.duration;const g=c.createGain();g.gain.value=0;let p=s;for(const [type,f,q] of fs){const x=c.createBiquadFilter();x.type=type;x.frequency.value=f;x.Q.value=q;p=p.connect(x)}p.connect(g).connect(out);s.start(0,at);return{g,f:p}};
  Object.assign(SND,{c,buf,out,wind:layer([['lowpass',420,.4]],0),howl:layer([['bandpass',520,7]],2.1),rain:layer([['highpass',1100,.3],['lowpass',6800,.2]],3.7),city:layer([['highpass',45,.3],['lowpass',210,.3]],5.2)})}
/* how loud each part is, from the weather and where the eye is */
function sndLevels(){const e=ENV,h=G?Math.max(6,G.where().y):700,deck=walking&&S.sel?.f==86,inside=walking&&!deck,v=deck?deckWind(e):e.wind*Math.pow(Math.max(h,20)/33,.2),wet=e.precip>.002&&e.To>=33,H=S.min/60,busy=H<5?.45:H<7?.7:H<22?1:.75,k=inside?.07:1;
  return{v,wind:clamp(Math.pow(v/42,1.5),.01,1.1)*.95*k,howl:clamp((v-16)/50,0,.6)*(deck?1:.35)*k,rain:wet?(.10+Math.min(.42,Math.sqrt(e.precip)*.75))*(inside?.12:1):0,city:.95*busy*Math.exp(-h/700)*(e.depth>2?.5:1)*(inside?.2:1)}}
function sndStep(){if(!SND.on||!SND.c)return;const t=SND.c.currentTime,l=SND.lv=sndLevels(),g=1+.38*Math.sin(t*.43)*Math.sin(t*.17+1)+.22*Math.sin(t*1.13+2);const set=(p,x,s=.6)=>p.setTargetAtTime(x,t,s);
  set(SND.wind.g.gain,l.wind*g);set(SND.wind.f.frequency,260+l.v*9*g);set(SND.howl.g.gain,l.howl*g*g);set(SND.howl.f.frequency,330+l.v*7*g,1.2);set(SND.rain.g.gain,l.rain);set(SND.city.g.gain,l.city);set(SND.out.gain,covered()||document.hidden?0:.8,.25)}
/* called for each bolt: distance in feet */
function boom(ft){if(!SND.on||!SND.c||SND.c.state!='running')return;SND.booms++;const c=SND.c,t=c.currentTime+Math.min(14,ft/1125),near=clamp(4200/ft,.18,1),s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),len=3.5+3*Math.random();s.buffer=SND.buf;s.loop=true;f.type='lowpass';f.frequency.setValueAtTime(140+1900*near*near,t);f.frequency.exponentialRampToValueAtTime(70,t+len*.7);
  g.gain.setValueAtTime(0,c.currentTime);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(2.6*near,t+.03+.35*(1-near));let u=t+.5;while(u<t+len-.8){g.gain.linearRampToValueAtTime(2.6*near*(.25+.65*Math.random())*(1-(u-t)/len),u);u+=.25+.35*Math.random()}g.gain.linearRampToValueAtTime(0,t+len);s.connect(f).connect(g).connect(SND.out);s.start(c.currentTime,Math.random()*5);s.stop(t+len+.1)}
$('snd').onclick=async()=>{const on=!SND.on;try{if(on&&!SND.c)sndMake();SND.on=on;$('snd').setAttribute('aria-pressed',on);if(on){await SND.c.resume();sndStep()}else{SND.out.gain.setTargetAtTime(0,SND.c.currentTime,.08);setTimeout(()=>{if(!SND.on)SND.c.suspend()},500)}}catch(e){SND.on=false;$('snd').setAttribute('aria-pressed',false);toast('This browser cannot play sound here.')}};
document.addEventListener('visibilitychange',()=>{if(SND.on&&SND.c)document.hidden?SND.c.suspend():SND.c.resume()});
