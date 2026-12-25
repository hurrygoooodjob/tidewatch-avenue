// Short, pooled tracers. Damage uses the crosshair ray, not the off-axis muzzle.
function gunFire(scene,glow){
 const T=THREE,axis=new T.Vector3(0,1,0),v=new T.Vector3();
 const cylinder=new T.CylinderGeometry(1,1,1,5,1),group=new T.Group();scene.add(group);
 let next=0;
 const pool=Array.from({length:8},()=>{
   const beam=new T.Mesh(cylinder,new T.MeshBasicMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
   group.add(beam);
   const flash=glow(group,0,0,0,0xffffff,.32,.98),hit=glow(group,0,0,0,0xffffff,.8,.88);
   beam.visible=flash.visible=hit.visible=false;
   return {beam,flash,hit,age:1};
 });
 function fire(origin,end,cold,impact){
   const item=pool[next++%pool.length],{beam,flash,hit}=item;
   item.age=0;
   const col=cold?0x62eaff:0xffad44;
   v.subVectors(end,origin);
   beam.scale.set(.012,v.length(),.012);beam.position.lerpVectors(origin,end,.5);
   beam.quaternion.setFromUnitVectors(axis,v.normalize());beam.material.color.set(cold?0xadfaff:0xffdf7d);
   flash.position.copy(origin);hit.position.copy(end);
   flash.material.color.set(col);hit.material.color.set(col);
   hit.visible=impact;beam.visible=flash.visible=true;flash.material.opacity=hit.material.opacity=beam.material.opacity=1;
 }
 function step(dt){
   for(const b of pool){
     if(b.age>=.135)continue;
     const {beam,hit,flash}=b;b.age+=dt;
     const f=Math.max(0,1-b.age/.09);
     beam.visible=flash.visible=f>0;beam.material.opacity=f*.9;flash.material.opacity=f;
     hit.material.opacity=Math.max(0,1-b.age/.135);hit.scale.setScalar(.64+3.8*b.age);
     if(b.age>=.135)hit.visible=false;
   }
 }
 return {fire,step};
}
