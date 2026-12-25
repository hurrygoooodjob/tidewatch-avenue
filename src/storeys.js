// Structural meshes come from the exact same apertures and treads as the
// ray test. All interiors are part of the live battlefield, without a scene swap.
function buildStoreys(k,w,d,r){
 const {W,D,at,rot,levels,run,sw,palette:p}=r;
 const beam=(u,y,v,b,h,t,c,l=false)=>k.box(...at(u,y,v).toArray(),b,h,t,c,l,0,rot,0);
 for(const block of r.solids){
   const {u0,u1,b,t,v0,v1,paint,part,level}=block;
   if(part==='fitting')continue;
   const x=(u0+u1)/2,y=(b+t)/2,z=(v0+v1)/2;
   beam(x,y,z,u1-u0,t-b,v1-v0,paint);
   if(part==='slab'){
     beam(x,b-.006,z,u1-u0,.012,v1-v0,p.ceil);
   }else if(part==='step'){
     const side=Math.sign(r.flights[level].to),edge=side>0?v0:v1;
     beam(x,t+.004,edge+side*.027,u1-u0,.013,.05,p.rim);
     beam(x,t-.048,edge-side*.008,.45,.027,.018,p.glow,true);
   }
 }
 // Gentle stair lighting and a continuous wall-side handrail.
 for(const f of r.flights){
   const side=Math.sign(f.u),u=side*(W*.5-.304);
   const point=(a,h)=>at(u,f.low+(f.high-f.low)*a+h,f.from+(f.to-f.from)*a);
   for(const h of [.72,.83])k.rod(...point(0,h).toArray(),...point(1,h).toArray(),.032,p.rim);
   for(let j=0;j<=4;j++){
     const a=j*.25;
     k.rod(...point(a,.49).toArray(),...point(a,.85).toArray(),.029,p.wood);
     beam(u+side*.058,point(a,.49).y,f.from+(f.to-f.from)*a,.15,.053,.055,p.rim);
   }
   for(const a of [0,1]){
     const y=a?f.high:f.low,v=a?f.to:f.from;
     beam(f.u,y+.014,v+Math.sign(v)*.13,sw,.022,.069,0x6fe7d3,true);
   }
 }
 dressRoom(k,w,d,r);dressPartitions(k,r);dressVenue(k,w,d,r);
}
// Inside a building, limit motion to a walkable level or a connected stair.
// A roof jumper can cross a stairwell without being pulled down mid-flight.
function indoorContact(h,old){
 const p=h.p,oldDeck=deckAt(old.x,old.z),inside=roomAt(old);
 const r=inside||houseOf(oldDeck)||houseOf(deckAt(p.x,p.z))||doorRoom({p:old});
 if(!r||h.jump)return false;
 const a=r.local(old),b=r.local(p),Z=r.D/2,U=r.W/2;
 const door=r.door-.21;
 const entering=!oldDeck&&Math.abs(b.u)<door&&Math.abs(a.v)>Z-.002&&Math.abs(b.v)<=Z+.23&&Math.abs(p.y-r.base)<.47;
 if(entering){
   h.floor=p.y=r.base;
   return true;
 }
 if(!inside&&oldDeck!==r.d)return false;
 const i=floorRoom(r,old);
 const roof=i===r.levels.length-1;
 // On either landing, take the stairs only by crossing their end. Approaching
 // from the side on the same floor should not pull the player between levels.
 let f=stairAt(r,old);
 if(!f){
   for(const q of r.flights){
     if(Math.abs(b.u-q.u)>r.sw*.5-.04)continue;
     const sign=Math.sign(q.to-q.from);
     const up=i===q.i&&sign*(a.v-q.from)<=.01&&sign*(b.v-q.from)>0;
     const down=i===q.i+1&&sign*(a.v-q.to)>=-.01&&sign*(b.v-q.to)<0;
     if(up||down){f=q;break}
   }
 }
 if(f){
   const u=clamp(b.u,f.u-r.sw*.5+.195,f.u+r.sw*.5-.195);
   const y=stairHeight(f,b.v);
   p.copy(r.at(u,y,b.v));h.floor=y;
   return true;
 }
 if(roof)return false;
 const e=.39;
 b.u=clamp(b.u,-U+e,U-e);
 if(i!==0)b.v=Math.max(b.v,-Z+e);
 if(i===0&&Math.abs(a.v)>Z-e&&Math.abs(a.u)<door){
   b.u=clamp(b.u,-door+.002,door-.002);
 }
 const exit=i===0&&Math.abs(b.u)<door;
 if(!exit)b.v=clamp(b.v,-Z+e,Z-e);
 slideFittings(r,i,a,b);
 if(Math.abs(b.v)<r.run){
   for(const q of r.flights){
     if(q.i>i||q.i+1<i)continue;
     if(Math.abs(b.u-q.u)<r.sw*.5+.138){
       // Stay out of the solid risers and do not fall sideways through a cutout.
       if(Math.abs(a.u-q.u)>=r.sw*.5-.018)b.u=q.u-Math.sign(q.u)*(r.sw*.5+.14);
       else b.v=Math.sign(a.v||1)*(r.run+.002);
     }
   }
 }
 const y=r.levels[i];
 p.copy(r.at(b.u,y,b.v));
 h.floor=p.y=Math.abs(b.v)>Z?terrainY(episode,p.x,p.z):y;
 return true;
}
function indoorCeiling(r,p){
 const f=stairAt(r,p);
 return r.levels[Math.min(r.levels.length-1,f?f.i+2:floorRoom(r,p)+1)];
}
function interiorBoom(base,end,h){
 if(h.jump?.vault)return vaultBoom(base,end,h);
 // Keep a short indoor boom and never cross a wall,
 // including when the camera would otherwise be outside an open window.
 const r=roomAt(h.p);
 if(!r)return false;
 const dir=direction();
 end.copy(base).addScaledVector(dir,-2.05);
 // The ceiling limits vertical clearance above the head. Lean the camera
 // out when looking down through a window, respecting a chosen shoulder.
 const lean=clamp((.06-dir.y)*5,0,1)*.82;
 const offset=lean*(1-Math.abs(slide))-slide*1.08;
 end.x+=Math.cos(yaw)*offset;end.z+=Math.sin(yaw)*offset;
 end.y=Math.min(indoorCeiling(r,h.p)-.32,base.y+.38-Math.min(0,dir.y)*.4);
 const l=r.local(end);
 end.copy(r.at(clamp(l.u,-r.W/2+.29,r.W/2-.29),end.y,clamp(l.v,-r.D/2+.29,r.D/2-.29)));
 const t=collisionFraction(base,end);
 if(t<1)end.lerpVectors(base,end,Math.max(0,t-.12));
 // Keep a locked target in view when the raised shoulder camera meets a lintel.
 if(focus){
   const target=base.clone().addScaledVector(dir,focus);
   if(clearLine(base,target))for(let i=0;i<6&&!clearLine(end,target);i++)end.lerp(base,.4);
 }
 return true;
}
function updateLodgeLighting(){
 const h=player(),r=roomAt(h.p);
 lodgeLight.visible=!!r&&!topView&&!inAtlas();
 if(lodgeLight.visible){
   lodgeLight.intensity=1.8;
   lodgeLight.color.setHex([0,0xffd3a2,0xffe1b5,0xffcd8d,0xffb580,0xffd798,0xffeacf,0xb9daff,0xffd1e8][episode]);
   const p=h.p.clone().lerp(r.at(0,h.p.y,0),.37);
   lodgeLight.position.copy(p);lodgeLight.position.y+=1.87;
 }
}
