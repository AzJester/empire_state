/* ---------- moon and stars ----------
   The moon's place to about a tenth of a degree, from the main terms of its orbit, and the brightest stars at their real positions.
   Directions are altitude and azimuth, with azimuth clockwise from model north (34th Street), like sunDay in 12_weather.js. */
const jdOf=(dn,min)=>dn+2440587.5+(min+(dstOn(dn)?240:300))/1440,RAD=PI/180;
const sidereal=jd=>((280.46062+360.98564737*(jd-2451545)-73.985656)%360+360)%360*RAD;       // local, radians
const SINLAT=Math.sin(40.7484*RAD),COSLAT=Math.cos(40.7484*RAD);
function altAz(ra,dec,lst){const h=lst-ra,el=Math.asin(SINLAT*Math.sin(dec)+COSLAT*Math.cos(dec)*Math.cos(h));return{el,az:Math.atan2(-Math.sin(h),Math.tan(dec)*COSLAT-SINLAT*Math.cos(h))-GRID}}
function moonAt(dn,min){const jd=jdOf(dn,min),d=jd-2451545,L=218.3164+13.17639648*d,M=(134.9634+13.06499295*d)*RAD,F=(93.2721+13.22935024*d)*RAD,D=(297.8502+12.19074912*d)*RAD,Ms=(357.529+.98560028*d)*RAD,
    lon=(L+6.289*Math.sin(M)+1.274*Math.sin(2*D-M)+.658*Math.sin(2*D)+.214*Math.sin(2*M)-.185*Math.sin(Ms)-.114*Math.sin(2*F)
      +.059*Math.sin(2*D-2*M)+.057*Math.sin(2*D-Ms-M)+.053*Math.sin(2*D+M)+.046*Math.sin(2*D-Ms)-.041*Math.sin(Ms-M)-.035*Math.sin(D)-.03*Math.sin(Ms+M))*RAD,
    lat=(5.128*Math.sin(F)+.281*Math.sin(M+F)+.278*Math.sin(M-F)+.173*Math.sin(2*D-F)+.055*Math.sin(2*D-M+F)+.046*Math.sin(2*D-M-F)+.033*Math.sin(2*D+F))*RAD,
    ls=(280.46+.9856474*d+1.915*Math.sin(Ms)+.02*Math.sin(2*Ms))*RAD,e=23.439*RAD,ra=Math.atan2(Math.sin(lon)*Math.cos(e)-Math.tan(lat)*Math.sin(e),Math.cos(lon)),dec=Math.asin(Math.sin(lat)*Math.cos(e)+Math.cos(lat)*Math.sin(e)*Math.sin(lon)),p=altAz(ra,dec,sidereal(jd));
  p.el-=.95*RAD*Math.cos(p.el);                                                              // it is near enough that standing on the ground matters
  const el=((lon-ls)%(2*PI)+2*PI)%(2*PI);p.lit=(1-Math.cos(lat)*Math.cos(el))/2;p.age=el/(2*PI);return p}
const moonName=a=>['New moon','Waxing crescent','First quarter','Waxing gibbous','Full moon','Waning gibbous','Last quarter','Waning crescent'][a<.033||a>.967?0:a<.217?1:a<.283?2:a<.467?3:a<.533?4:a<.717?5:a<.783?6:7];
/* rise and set on one date, minutes after midnight; either can be missing */
function moonTimes(dn){let r=null,s=null,p=moonAt(dn,0).el>-.0145;for(let m=4;m<=1440;m+=4){const u=moonAt(dn,m).el>-.0145;if(u&&!p)r=m-2;if(!u&&p)s=m-2;p=u}return{rise:r,set:s}}
/* right ascension and declination in degrees (J2000), and brightness: smaller is brighter */
const STARS=[[101.287,-16.716,-1.46],[213.915,19.182,-.05],[279.235,38.784,.03],[79.172,45.998,.08],[78.634,-8.202,.13],[114.825,5.225,.34],[88.793,7.407,.5],[297.696,8.868,.76],[68.98,16.509,.86],[247.352,-26.432,.96],[201.298,-11.161,.97],[116.329,28.026,1.14],[344.413,-29.622,1.16],[310.358,45.28,1.25],[152.093,11.967,1.4],[113.65,31.888,1.58],[81.283,6.35,1.64],[81.573,28.608,1.65],[84.053,-1.202,1.69],[85.19,-1.943,1.77],[193.507,55.96,1.77],[165.932,61.751,1.79],[51.081,49.861,1.79],[206.885,49.313,1.86],[89.882,44.947,1.9],[99.428,16.399,1.93],[37.95,89.264,1.98],[31.793,23.462,2],[17.433,35.62,2.05],[2.097,29.09,2.06],[86.939,-9.67,2.07],[154.993,19.842,2.08],[30.975,42.33,2.1],[177.265,14.572,2.11],[47.042,40.957,2.12],[83.002,-.299,2.23],[200.981,54.925,2.23],[305.557,40.257,2.23],[233.672,26.715,2.23],[10.127,56.537,2.24],[2.295,59.15,2.28],[165.46,56.382,2.37],[178.458,53.695,2.44],[14.177,60.717,2.47],[311.553,33.97,2.48],[21.454,60.235,2.68],[56.871,24.105,2.87],[292.68,27.96,3.05],[183.857,57.033,3.31]];

/* ---------- tower lights by date ----------
   Usual colors for well-known days. The building changes them for many other reasons, so the page links to its calendar. */
function lightsFor(dn){const d=dateOf(dn),m=d.getUTCMonth()+1,k=m*100+d.getUTCDate(),w=dowOf(dn),nth=Math.ceil(d.getUTCDate()/7);
  if(k==704||k==1111||k==911||m==5&&w==1&&d.getUTCDate()>24||m==9&&w==1&&nth==1||m==2&&w==1&&nth==3)return'Red, white and blue';
  if(k==214)return'Red';if(k==317)return'Green';if(k==1031)return'Orange';if(m==11&&w==4&&nth==4)return'Red, orange and yellow';if(k>=1215&&k<=1226)return'Holiday red and green';return'White'}
/* on Auto they are lit from dusk to 2 AM, as the building does */
const lightsNow=()=>S.lights!='Auto'?S.lights:S.min>=120&&S.min<720?'Off':lightsFor(S.min<120?dayNum()-1:dayNum());
