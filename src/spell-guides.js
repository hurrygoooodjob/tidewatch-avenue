// Cast footprints are a single depth-tested batch. Keep a directional guide
// just under its actual flight path when the endpoint is high above the road.
// Geometry and target hints share the live simulation's ray, bound, area and contact tests.
function guideBase(p){
 const floor=floorAt(p);
 return floor<=p.y+.08?Math.max(floor+.077,p.y-1.05):p.y-.35;
}
function makeSpellGuides(scene){
 const pi=Math.PI,tw=2*pi,{sin,cos,hypot}=Math,cap=9216;
 const xyz=new THREE.BufferAttribute(new Float32Array(cap*3),3).setUsage(THREE.DynamicDrawUsage);
 const rgba=new THREE.BufferAttribute(new Float32Array(cap*4),4).setUsage(THREE.DynamicDrawUsage);
 const geo=new THREE.BufferGeometry();
 geo.setAttribute('position',xyz);geo.setAttribute('color',rgba);
 const mat=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,depthTest:true,
   side:THREE.DoubleSide,blending:THREE.AdditiveBlending,fog:false,toneMapped:false});
 mat.forceSinglePass=true;
 const mesh=new THREE.Mesh(geo,mat);
 mesh.name='技能预瞄';mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=3;scene.add(mesh);
 const tint=[0x61ecff,0x69caff,0xffbd64,0x4effc9,0xff994f,0xff86f0].map(c=>new THREE.Color(c));
 const mint=new THREE.Color(0x69ffbd),warning=new THREE.Color(0xff392a),gold=new THREE.Color(0xffda81);
 const targets=new Set();
 let count=0,ink,detail,beat,planeY=0,slopeX=0,slopeZ=0;
 function vert(x,z,alpha,c){
   xyz.setXYZ(count,x,planeY+slopeX*x+slopeZ*z,z);
   rgba.setXYZW(count++,c.r,c.g,c.b,alpha);
 }
 function line(x,z,u,v,w,a,c=ink){
   const d=hypot(u-x,v-z);
   if(d<.0001)return;
   const r=(v-z)*w/(d*2),s=(x-u)*w/(d*2);
   vert(x+r,z+s,a,c);vert(u+r,v+s,a,c);vert(u-r,v-s,a,c);
   vert(u-r,v-s,a,c);vert(x-r,z-s,a,c);vert(x+r,z+s,a,c);
 }
 // A zero inner radius gives a filled sector. Nonzero gives a curved stroke.
 function band(o,r0,r1,a,b,alpha,c=ink,n=Math.ceil((b-a)*12)){
   let x=cos(a),z=sin(a);
   for(let i=1;i<=n;i++){
     const t=a+(b-a)*i/n,u=cos(t),v=sin(t);
     vert(o.x+r0*x,o.z+r0*z,alpha,c);vert(o.x+r1*x,o.z+r1*z,alpha,c);vert(o.x+r1*u,o.z+r1*v,alpha,c);
     if(r0>0){
       vert(o.x+r0*x,o.z+r0*z,alpha,c);vert(o.x+r1*u,o.z+r1*v,alpha,c);vert(o.x+r0*u,o.z+r0*v,alpha,c);
     }
     x=u;z=v;
   }
 }
 function chevron(x,z,u,v,w,alpha,c){
   const a=x-u*w,b=z-v*w;
   line(a+v*w*.72,b-u*w*.72,x,z,.045,alpha,c);
   line(a-v*w*.72,b+u*w*.72,x,z,.045,alpha,c);
 }
 function seal(p,r){
   planeY=p.y+.077;
   band(p,0,r,0,tw,.079);
   band(p,r-.13,r+.09,0,tw,.14);
   band(p,r-.052,r,0,tw,.94);
   for(let k=0;k<8;k++){
     const t=k*tw/8+g.t*.21,u=cos(t),v=sin(t),x=p.x+u*(r-.25),z=p.z+v*(r-.25);
     band(p,r-.264,r-.231,t+.08,t+.70,.58);
     chevron(x,z,u,v,.19,beat,detail);
   }
   band(p,.27,.327,0,tw,.82,detail,24);
   for(let i=0;i<4;i++){
     const a=i*pi/2,u=cos(a),v=sin(a);
     line(p.x+.42*u,p.z+.42*v,p.x+.64*u,p.z+.64*v,.043,.91);
   }
 }
 // Directional guides use parallel borders with moving chevrons down the centre.
 function strip(a,b,r,weight=1,flight=false){
   const d=dist(a,b);
   if(d<.01)return;
   const u=(b.x-a.x)/d,v=(b.z-a.z)/d;
   const y0=flight?guideBase(a):a.y+.077,y1=flight?guideBase(b):b.y+.077;
   slopeX=u*(y1-y0)/d;slopeZ=v*(y1-y0)/d;
   planeY=y0-slopeX*a.x-slopeZ*a.z;
   line(a.x,a.z,b.x,b.z,2*r,.08*weight);
   for(const side of [-1,1]){
     const x=v*r*side,z=-u*r*side;
     line(a.x+x,a.z+z,b.x+x,b.z+z,.156,.16*weight);
     line(a.x+x,a.z+z,b.x+x,b.z+z,.044,.85*weight);
   }
   line(b.x+v*r,b.z-u*r,b.x-v*r,b.z+u*r,.044,.85*weight);
   const stride=r<.45?3.5:2.35;
   for(let s=(g.t*1.8)%stride;s<Math.min(28,d-.35);s+=stride){
     chevron(a.x+s*u,a.z+s*v,u,v,Math.min(.36,.73*r),.69*weight,ink);
   }
   chevron(b.x,b.z,u,v,Math.min(.46,d*.4,r*.92),beat,detail);
   slopeX=slopeZ=0;
 }
 function mark(p,r){
   planeY=p.y+.077;
   for(let i=0;i<4;i++){
     const t=i*pi/2+.12;
     band(p,r-.046,r+.032,t,t+1.33,.87,detail,5);
   }
 }
 function include(m){targets.add(m)}
 function circle(p,r){seal(p,r);area(p,r,include)}
 function projectile({a,b},r,max,weight=1){
   let first=null,last=null,d1=Infinity,d2=Infinity;
   for(const m of mobs)if(!m.dead){
     const d=contactDistance(a,b,m,r);
     if(d>a.distanceTo(b))continue;
     if(d<d1){last=first;d2=d1;first=m;d1=d}
     else if(d<d2){last=m;d2=d}
   }
   if(first)include(first);
   if(max===2&&last)include(last);
   strip(a,b,r,weight,true);
   return first;
 }
 function show(h,j,loc){
   count=0;targets.clear();beat=.76+.22*sin(g.t*5.2);
   const k=h.job,a=h.p,p=loc.p,recast=j===2&&h.zone,guard=j===1&&(k===0||k===2);
   const airborne=j===2&&k<3&&!recast&&loc.grounded===false;
   const cooling=!recast&&h.cds[j]>.001;
   const valid=!(h.dead||h.charge||h.leap||(!recast&&h.lock>.06)||airborne||cooling);
   ink=valid?(guard?mint:tint[k]):warning;
   detail=valid?gold:warning;
   const end=n=>reachPoint(h,p,n),forward=n=>bladeEnd(h,p,n),flight=(n,ang=0)=>shotAxis(h,p,n,ang);
   const dash=(range,gap)=>bladeEnd(h,p,range,gap);
   planeY=a.y+.077;
   let desc='';
   const at=(b,r)=>{
     if(dist(a,b)>1.1)strip(a,b,.19,.63);
     circle(b,r);desc='半径 '+Number(r.toFixed(1));
   };
   const lane=(b,r,style='strike')=>{
     strip(a,b,r);
     for(const m of mobs)if(!m.dead){
       const extra=style==='strike'?(m.type==='boss'?.8:.2):0;
       if(bladeLaneHit(a,b,m,r+extra))include(m);
     }
     desc='距离 '+Number(dist(a,b).toFixed(1));
   };
   switch(k*4+j){
     case 0:projectile(flight(24),.53,2);desc='最多束缚 2 个';break;
     case 1:{
       const {a:start,b}=flight(15);
       strip(start,b,2.1,1,true);
       for(const ally of team)if(!ally.dead&&(ally===h||lineDistance(start,b,mid(ally),2.1)<2.1))include(ally);
       desc='往返护盾';break;
     }
     case 2:if(recast){circle(h.zone.p,h.zone.r);desc='原地引爆'}else at(end(24),3.57);break;
     case 3:{
       const {start,to}=castAxis(h,p);
       strip(start,to,1.14,1,true);
       for(const m of mobs)if(!m.dead&&beamVictim(start,to,m)>=0)include(m);
       desc='贯穿直线';break;
     }
     case 4:projectile(flight(25),.37,1);desc='三弹连发';break;
     case 5:for(let i=-2;i<=2;i++)projectile(flight(22,i*.118),.36,1,i===0?1:.68);
       desc='五弹扇射';break;
     case 6:at(end(22),4);break;
     case 7:{
       const first=projectile(flight(35),.84,1);
       if(first)circle(first.p,2.75);
       desc='首触冻结';break;
     }
     case 8:at(forward(2.3),2.7);break;
     case 9:seal(a,7.9);for(const ally of team)if(!ally.dead&&dist(ally.p,a)<7.9)include(ally);
       desc='群体护盾';break;
     case 10:at(end(6.6),2.7);break;
     case 11:at(a,4.5);break;
     case 12:lane(forward(7),.96);break;
     case 13:at(a,4.2);break;
     case 14:{const b=dash(5.2,1.2);lane(b,1.32);mark(b,.46);break}
     case 15:at(end(15),4.3);break;
     case 16:{
       const b=forward(4),dir=Math.atan2(b.z-a.z,b.x-a.x),half=Math.acos(.42),r=4.08;
       band(a,0,1.25,0,tw,.092);
       band(a,1.25,r,dir-half,dir+half,.092);
       band(a,1.19,1.25,dir+half,dir+tw-half,.74);
       band(a,r-.083,r,dir-half,dir+half,.96);
       for(const angle of [dir-half,dir+half]){
         const u=cos(angle),v=sin(angle);
         line(a.x+1.25*u,a.z+1.25*v,a.x+r*u,a.z+r*v,.048,.91);
       }
       chevron(b.x,b.z,cos(dir),sin(dir),.35,beat,detail);
       area(a,r,m=>{
         const d=dist(a,m.p);
         if(d<=1.25||((m.p.x-a.x)*cos(dir)+(m.p.z-a.z)*sin(dir))/d>=.42)include(m);
       });
       desc='前方扇面';break;
     }
     case 17:at(a,3);break;
     case 18:at(end(6.7),3);break;
     case 19:lane(forward(16),1.8);break;
     case 20:lane(forward(13),1.14,'blade');break;
     case 21:at(end(14),3.7);break;
     case 22:at(dash(7,1.08),2.4);break;
     case 23:at(end(14),4.8);break;
   }
   if(valid)for(const m of targets)mark(m.p,m.type==='boss'?1.72:.75);
   if(count>cap)throw new Error('技能预瞄顶点数量超限');
   geo.setDrawRange(0,count);
   for(const attr of [xyz,rgba]){
     attr.clearUpdateRanges();attr.addUpdateRange(0,count*attr.itemSize);attr.needsUpdate=true;
   }
   mesh.visible=true;
   const note=valid?desc+'  ·  '+(guard?'可保护 '+targets.size+' 人':'预计命中 '+targets.size+' 个'):
     airborne?'瞄准地面、屋顶或目标':cooling?'技能冷却中':'暂不可施放';
   return {valid,note};
 }
 return {show,hide(){mesh.visible=false}};
}
