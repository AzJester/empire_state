/* ---------- where the model sits on the Earth ----------
   Origin: center of the tower at the Fifth Avenue sidewalk. Model +y (34th Street) points 28.93 degrees east of north.
   Fitted to the city's state plane survey (EPSG:2263); good to about a foot around the building. */
const EARTH={lat:40.748434,lon:-73.985656,turn:28.93*PI/180,ftLat:364323,ftLon:277013};
const toLL=(x,y)=>{const c=Math.cos(EARTH.turn),s=Math.sin(EARTH.turn);return[EARTH.lat+(y*c-x*s)/EARTH.ftLat,EARTH.lon+(x*c+y*s)/EARTH.ftLon]};
const fromLL=(lat,lon)=>{const c=Math.cos(EARTH.turn),s=Math.sin(EARTH.turn),n=(lat-EARTH.lat)*EARTH.ftLat,e=(lon-EARTH.lon)*EARTH.ftLon;return[e*c-n*s,e*s+n*c]};
const compass=(dx,dy)=>((Math.atan2(dx,dy)+EARTH.turn)*180/PI+720)%360;                  // degrees clockwise from true north
