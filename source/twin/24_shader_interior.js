  /* plain finishes for walls, slabs and steel seen in slices; furnished floors use the kit in 61_ */
  for(const k of['wall','slab','steel'])patch(m[k],{u:{uLob:U.lob},fd:'uniform float uLob;',col:'diffuseColor.rgb*=.94+.1*ns(facade(vP,vG)*1.3);'});
