// Each crossing borrows one pair of machines. Gameplay owns the timer and collisions.
// Housings are batched once. Light streaks and rings share two instance buffers.
function makeStreetDevices(scene,glow){
 const T=THREE,V=T.Vector3,{sin,cos,PI}=Math,TW=PI*2,side=[-1,1],X=3.08;
 const ink=0x14182c,steel=0x535e7a,tin=0xa6bfd5,milk=0xf8efda,red=0xed3929,amber=0xffad20;
 const jade=0x42fff0,blue=0x38caff,gold=0xffdf61,plum=0x762ba4,pink=0xff69ed;
 const sat=n=>Math.min(1,Math.max(n,0)),fract=n=>n-Math.floor(n);
 function node(parent,x=0,y=0,z=0){const o=new T.Group();o.position.set(x,y,z);parent.add(o);return o}
 const root=node(scene);root.name='街区联防';
 const shapes=[new T.BoxGeometry(),new T.CylinderGeometry(.5,.5,1,12),new T.CylinderGeometry(.27,.5,1,8),new T.OctahedronGeometry(.5)];
 const materials=[new T.MeshPhongMaterial({vertexColors:true,flatShading:true,shininess:32,specular:0x704f83}),new T.MeshBasicMaterial({vertexColors:true})];
 const color=new T.Color(),part=new T.Object3D(),vert=new V();
 function batch(parent){
   const bins=[[],[]];
   function add(k,x,y,z,w,h,d,c,lit=false,rx=0,ry=0,rz=0){
     part.rotation.set(rx,ry,rz);part.position.set(x,y,z);part.scale.set(w,h,d);part.updateMatrix();
     const buf=bins[+lit],g=shapes[k],pos=g.attributes.position,id=g.index;
     color.set(c);
     for(let i=0;i<(id?id.count:pos.count);i++){
       vert.fromBufferAttribute(pos,id?id.getX(i):i).applyMatrix4(part.matrix);
       buf.push(vert.x,vert.y,vert.z,color.r,color.g,color.b);
     }
   }
   function build(){
     bins.forEach((a,i)=>{
       if(!a.length)return;
       const b=new T.InterleavedBuffer(new Float32Array(a),6),g=new T.BufferGeometry();
       g.setAttribute('position',new T.InterleavedBufferAttribute(b,3,0));
       g.setAttribute('color',new T.InterleavedBufferAttribute(b,3,3));
       if(!i)g.computeVertexNormals();
       const m=new T.Mesh(g,materials[i]);m.castShadow=m.receiveShadow=!i;parent.add(m);
     });
   }
   return {add,build,box:(...args)=>add(0,...args),tube:(x,y,z,w,h,c,l=false,rx=0,rz=0)=>add(1,x,y,z,w,h,w,c,l,rx,0,rz)};
 }
 function pool(g,n){
   const o=new T.InstancedMesh(g,new T.MeshBasicMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,forceSinglePass:true}),n);
   o.frustumCulled=false;o.count=0;o.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(o);return o;
 }
 const sparks=pool(shapes[0],620),rings=pool(new T.RingGeometry(.95,1,40),48),axis=new V(0,1,0);
 let gain=1;
 function put(o,c,a){
   if(o.count>=o.instanceMatrix.count||a<=.001)return;
   part.updateMatrix();o.setMatrixAt(o.count,part.matrix);o.setColorAt(o.count++,color.set(c).multiplyScalar(a*gain));
 }
 function stroke(x,y,z,u,v,w,r,c,a=1){
   vert.set(u-x,v-y,w-z);
   const d=vert.length();if(d<.0001)return;
   part.position.set((u+x)/2,(v+y)/2,(w+z)/2);
   part.quaternion.setFromUnitVectors(axis,vert.multiplyScalar(1/d));part.scale.set(r,d,r);put(sparks,c,a);
 }
 function halo(x,y,z,r,d,c,a){
   part.position.set(x,y,z);part.rotation.set(-PI/2,0,0);part.scale.set(r,d,1);put(rings,c,a);
 }
 function lightning(x,y,z,u,v,w,t,jitter,c){
   let p=x,q=y,b=z;
   for(let i=1;i<=16;i++){
     const f=i/16,offset=sin(f*PI)*jitter,s=t*18+i*39.3;
     const l=x+(u-x)*f+sin(s)*offset,m=y+(v-y)*f+sin(s*.57)*offset,n=z+(w-z)*f+cos(s*.83)*offset;
     stroke(p,q,b,l,m,n,.03,c,.96);stroke(p,q,b,l,m,n,.087,c,.17);
     p=l;q=m;b=n;
   }
 }
 function base(b,c){
   const {box,tube}=b;
   tube(0,.054,0,1.08,.09,ink);tube(0,.14,0,.98,.11,steel);
   tube(0,.208,0,.89,.05,c,true);tube(0,.26,0,.86,.08,ink);
   for(const s of side)for(const z of side)box(s*.34,.126,z*.31,.11,.15,.2,tin);
 }
 function column(b,h,c){
   const {box,tube}=b;
   tube(0,h/2+.14,0,.51,h-.14,ink);
   for(const s of side){
     box(s*.283,h/2+.13,0,.116,h-.3,.38,steel);
     box(s*.283,h/2+.17,.202,.059,h-.52,.032,c,true);
   }
   for(let i=0;i<4;i++)box(0,.44+i*.117,.255,.245,.049,.038,tin);
   tube(0,h-.125,0,.72,.09,c,true);tube(0,h-.027,0,.77,.12,ink);
 }
 function gate(group,s,x,z,b){
   const {box,tube}=b;
   box(0,.96,0,.63,1.42,.56,ink);box(0,1.01,0,.65,1.17,.5,amber);
   for(const k of side)box(k*.327,.98,0,.04,.84,.36,ink);
   box(0,.96,.3,.53,1.25,.11,amber);
   for(let i=0;i<5;i++)box(0,.54+i*.208,.364,.545,.087,.016,ink,false,0,0,s*.39);
   box(0,1.57,0,.71,.27,.63,ink);box(0,1.58,.325,.52,.12,.021,0xff6322,true);
   tube(0,1.744,0,.54,.1,steel);tube(0,1.95,0,.39,.32,0xff751e,true);b.add(2,0,2.14,0,.4,.08,.4,amber,true);
   const lamp=glow(group,0,1.94,.11,0xff5726,1.6,.5);
   const fin=node(group,0,1.96,0),blade=batch(fin);
   blade.box(0,0,0,.411,.18,.085,milk,true);blade.build();
   return (t,a)=>{
     fin.rotation.y=t*(2.45+a*2.8);
     lamp.material.opacity=(.38+.34*a+.24*sin(fin.rotation.y*2))*gain;
     for(let i=0;i<7;i++){
       const f=fract(i/7+.78*t);
       const px=x-s*f*.52,pz=z*(1-f);
       stroke(px,.046,pz-.15,px-s*.063,.046,pz+.12,.045,gold,.3+.65*a);
     }
   }
 }
 function stopLine(parent){
   const row=node(parent),grate=batch(row),plate=batch(parent);
   for(let i=-4;i<=4;i++){
     const x=i*.55;
     plate.box(x,.028,0,.54,.028,.53,ink);plate.box(x,.045,.23,.4,.027,.048,amber,true);
     grate.box(x,.23,0,.495,.46,.31,steel);grate.box(x,.28,.19,.477,.32,.08,amber);
     for(const s of side)grate.box(x+s*.119,.289,.236,.103,.327,.013,ink,false,0,0,-.3);
     grate.box(x,.481,0,.51,.062,.36,ink);grate.box(x,.52,0,.37,.025,.23,0xff551c,true);
   }
   grate.build();plate.build();
   return (t,a)=>{
     row.scale.y=.048+.952*a;
     if(!a)return;
     for(const s of side)for(let j=0;j<3;j++){
       const z=s*(.23+fract(j/3+t*.68)*1.77);
       stroke(-2.46,.055,z,2.46,.055,z,.034,gold,a*.39);
     }
   }
 }
 function hydrant(group,s,x,z,b){
   const {tube,box}=b;
   tube(0,.725,0,.63,.93,red);
   for(const h of [.43,.57,.71])tube(0,h,0,.66,.05,h===.57?jade:ink,h===.57);
   tube(0,1.26,0,.73,.62,red);
   tube(0,1.538,0,.87,.112,ink);tube(0,1.59,0,.88,.055,milk);
   b.add(2,0,1.774,0,.84,.335,.84,red);tube(0,1.982,0,.25,.144,tin);
   tube(0,1.15,.351,.5,.22,milk,false,PI/2);tube(0,1.15,.49,.38,.09,ink,false,PI/2);
   tube(0,1.15,.548,.268,.036,jade,true,PI/2);
   for(const k of side){
     tube(.41*k,1.25,0,.39,.335,red,false,0,PI/2);
     tube(.56*k,1.25,0,.48,.123,tin,false,0,PI/2);
     tube(.63*k,1.25,0,.313,.044,ink,false,0,PI/2);
   }
   const valve=node(group,0,1.15,.578),gear=batch(valve);
   for(let i=0;i<8;i++){const r=i*TW/8;gear.box(.179*sin(r),.179*cos(r),0,.146,.055,.075,red,false,0,0,-r)}
   for(const r of [0,PI*.5])gear.box(0,0,0,.37,.044,.05,red,false,0,0,r);
   gear.tube(0,0,.04,.095,.07,milk,false,PI/2);gear.build();
   return (t,a)=>{
     valve.rotation.z=.24*sin(t*2)+a*PI*3.5;
     const u=x-s*.657;
     for(let i=0;i<7;i++){
       const h=fract(t*(1.55+.011*i)+i*.357),p=.43+.148*h;
       stroke(u-s*p*h,1.25-1.19*h*h,z,u-s*p*h-.005*s,1.21-1.19*h*h,z,.028,blue,.66*(1-a));
     }
     halo(u-s*.6,.039,z,.33*fract(t*1.55),.27*fract(t*1.55),jade,.57*(1-a));
     if(!a)return;
     for(let j=-4;j<=4;j++){
       const run=2.64+sin(j*4+t*3)*.91,dz=j*1.32+.44*cos(j+t*1.4),high=1.58+.21*sin(j+t*3.74);
       let p=u,q=1.25,r=z;
       for(let i=1;i<=20;i++){
         const f=i/20,k=u-s*run*f,l=1.25*(1-f)+high*f*(1-f),n=z+dz*f;
         const shine=.32+.29*cos((f*2.16-t*2.55)*TW+j*4);
         stroke(p,q,r,k,l,n,.043,i%2?0x80f5ff:blue,a*shine);
         p=k;q=l;r=n;
       }
       const wave=fract(t*2.8+j*.61);
       halo(p,.045,r,.57*wave,.57*wave,0x9bffff,(1-wave)*a);
       for(let i=0;i<5;i++){
         const f=fract(t*3.16+i*.318+j*.25),r1=i*8.2+j;
         const m=p+.49*f*sin(r1),n=r+.52*f*cos(r1),y=.043+1.37*f*(1-f);
         stroke(m,y,n,m+.035*sin(r1),y+.073,n+.036*cos(r1),.032,jade,a*.81);
       }
     }
   }
 }
 function inductor(group,s,x,z,b){
   const {tube,box}=b;
   column(b,1.09,blue);
   tube(0,1.7,0,.388,1.33,0x21397e);
   for(let j=0;j<6;j++){
     const r=.72-.052*j,y=1.15+j*.18;
     tube(0,y,0,r,.109,tin);tube(0,y+.048,0,r+.009,.05,0x197dff,true);
   }
   tube(0,2.25,0,.52,.19,ink);
   b.add(2,0,2.385,0,.421,.192,.421,steel);
   for(const k of side)box(.34*k,1.17,.033,.083,.57,.163,ink);
   b.add(3,0,2.55,0,.35,.47,.35,0x93fdff,true);
   const corona=glow(group,0,2.55,.12,blue,1.54,.6);
   return (t,a)=>{
     corona.material.opacity=(.46+.49*a+.08*sin(5*t))*gain;
     for(let j=0;j<3;j++){
       const f=fract(t*.68+j/3),r=.45-f*.23;
       halo(x,1.08+1.26*f,z,r,r,jade,.91);
     }
     if(!a)return;
     lightning(x,2.59,z,x-s*.77,.06,z-.4,t,.185,blue);
     const p=fract(t*.94);
     halo(x,.061,z,7.9*p,7.9*p,blue,(1-p)*a);
     for(let i=0;i<34;i++){
       const f=fract(i/34+t*.54);
       stroke(2.42*s,.052,6-28*f,2.42*s,.052,5.46-28*f,.037,blue,a*(.26+.6*sin(f*8)**2));
     }
     if(s<0)return;
     for(let j=0;j<3;j++){
       const f=fract(j/3+t*.53),u=6-28*f;
       halo(0,.056,u,3.12,.85,jade,.55*a);
       for(const k of side)stroke(k*2.53,.036,u,k*2.53,1.04,u,.071,blue,a*.67);
     }
   }
 }
 function search(group,s,x,z,b){
   column(b,1.55,gold);
   for(const k of side)b.box(k*.432,1.922,0,.125,.963,.221,amber);
   b.box(0,1.564,0,.978,.172,.294,amber);
   const pivot=node(group,0,2.28,0),head=batch(pivot);
   head.tube(0,0,0,.743,.862,ink,false,PI/2);
   head.tube(0,0,.06,.809,.544,amber,false,PI/2);
   head.tube(0,0,.373,.944,.174,steel,false,PI/2);
   head.tube(0,0,.473,.849,.081,ink,false,PI/2);
   head.tube(0,0,.525,.774,.048,milk,true,PI/2);
   for(let i=-2;i<=2;i++)head.box(0,i*.119,-.464,.622-.07*Math.abs(i),.045,.133,i===0?gold:tin,i===0);
   for(const k of side){
     head.tube(k*.428,0,0,.295,.145,ink,false,0,PI*.5);
     head.tube(k*.512,0,0,.177,.054,gold,true,0,PI*.5);
   }
   head.build();
   const flare=glow(pivot,0,0,.632,0xffe995,1.22,.5);
   const geom=new T.CylinderGeometry(.354,1.84,1,24,1,true);
   geom.rotateX(-PI/2);geom.translate(0,0,.5);
   const beam=new T.Mesh(geom,new T.ShaderMaterial({
     transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,forceSinglePass:true,
     uniforms:{alpha:{value:.1}},
     vertexShader:'varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
     fragmentShader:'uniform float alpha;varying vec2 v;void main(){gl_FragColor=vec4(1.,.91,.43,alpha*(.14+.86*v.y*v.y));}'
   }));
   pivot.add(beam);beam.position.z=.52;
   const aim=new V(),source=new V(x,2.28,z);
   pivot.rotation.order='YXZ';
   return (t,a)=>{
     // Each lamp tracks its own half of the pier, with a shared opening pass.
     let tracked=null,nearest=Infinity;
     for(const m of mobs){
       if(m.type!=='manta'||m.dead||m.dummy||m.cloaked)continue;
       if(!(m.beacon&&m.age<3.65)&&(!a||s*m.p.x<0))continue;
       const distance=threatDistance(m);
       if(distance<nearest&&clearLine(source,mid(m))){
         nearest=distance;
         tracked=m;
       }
     }
     const f=.5+.5*sin(t*1.31+s*.65);
     const spot=tracked?mid(tracked):aim.set(-s*(.9+1.7*cos(t*1.77)),.04,-5-12*f);
     const tx=spot.x,tz=spot.z;
     aim.subVectors(spot,source);
     beam.scale.z=Math.max(.01,aim.length()-.52);
     pivot.rotation.set(Math.atan2(-aim.y,Math.hypot(aim.x,aim.z)),Math.atan2(aim.x,aim.z),0);
     const light=tracked?1:a;
     beam.material.uniforms.alpha.value=(.083+.203*light)*gain;
     flare.material.opacity=(.36+.57*light)*gain;
     if(!tracked)halo(tx,.054,tz,1.7,3.78,gold,.31+.51*a);
     if(!a)return;
     for(let i=0;i<44;i++){
       const f=fract(i*.613+t*.27),u=.29+f*1.31,y=2.28+aim.y*f,px=x+aim.x*f+u*sin(i*14),pz=z+aim.z*f+u*cos(i*14);
       stroke(px,y,pz,px,y+.05,pz,.026,gold,.8*a);
     }
     for(let k=0;k<3;k++){
       const z0=7-fract(t*.36+k/3)*32;
       stroke(0,.053,z0,2.6*s,.053,z0-.68,.059,gold,a*.51);
     }
   }
 }
 function antiAir(group,s,x,z,b){
   column(b,1.092,red);b.tube(0,1.143,0,.88,.143,ink);
   const turn=node(group,0,1.53,0),rack=batch(turn);
   rack.box(0,0,0,.893,.678,.723,steel);
   for(const k of side){
     rack.box(k*.394,.039,0,.22,.677,.78,milk);
     rack.box(k*.394,.184,0,.226,.159,.792,red);
     rack.tube(k*.52,.06,0,.334,.065,ink,false,0,PI/2);
   }
   rack.box(0,0,.39,.552,.366,.076,ink);rack.box(0,.048,.439,.373,.071,.046,blue,true);
   rack.build();
   const pivot=node(turn,0,.214,-.075),tubeRack=batch(pivot);
   for(const k of side){
     tubeRack.tube(.233*k,0,-.72,.216,1.546,ink,false,PI/2);
     tubeRack.tube(.233*k,0,-.5,.292,.76,tin,false,PI/2);
     tubeRack.tube(.233*k,0,-1.373,.294,.324,steel,false,PI/2);
     tubeRack.tube(.233*k,0,-1.451,.303,.089,0xff604a,true,PI/2);
     tubeRack.tube(.233*k,0,-1.56,.176,.069,ink,false,PI/2);
   }
   tubeRack.build();
   const muzzle=glow(pivot,0,0,-1.62,gold,1,.3);
   return (t,a)=>{
     const shell=g.rockets?.[0]?.dot.position;
     const gun=shell?null:mobs.find(m=>!m.dead&&m.cast>0&&!m.fired);
     const target=shell||(gun&&mid(gun));
     const dx=target?target.x-x:0,dz=target?target.z-z:0;
     const pan=target?Math.atan2(-dx,-dz):s*(.24+.11*sin(t*1.66)),f=fract(t*1.84+s*.24);
     const tilt=target?Math.max(.08,Math.atan2(target.y-1.74,Math.hypot(dx,dz))):.677+.181*sin(t*1.95)+a*.21;
     turn.rotation.y=pan;pivot.rotation.x=tilt;
     const kick=Math.max(0,1-5*f)*a;
     pivot.position.z=-.075+.149*kick;muzzle.material.opacity=kick*gain;
     if(!a)return;
     for(const k of side){
       const age=fract(f+.5*k/2),d=1.59+age*6.55,dx=-sin(pan)*cos(tilt),dz=-cos(pan)*cos(tilt),dy=sin(tilt);
       const px=x+.233*k*cos(pan)+dx*d,py=1.744+dy*d,pz=z-.09-.233*k*sin(pan)+dz*d;
       stroke(px,py,pz,px-dx*.9,py-dy*.9,pz-dz*.9,.072,gold,a);
       stroke(px,py,pz,px-dx*.23,py-dy*.23,pz-dz*.23,.11,milk,a);
       if(age>.75)for(let i=0;i<12;i++){
         const r=(age-.75)*3.22,h=TW*i/12;
         stroke(px+r*cos(h),py+r*sin(h),pz,px+r*1.77*cos(h),py+r*1.77*sin(h),pz-.25,.055,amber,a*(1-age)*3);
       }
     }
     // The lattice is open on the firing line. The roof can also be read from above.
     for(let i=0;i<=15;i++){
       const u=5-i*1.53,v=fract(i/15+t*.58);
       const br=.143+.421*Math.max(0,1-v*8);
       stroke(s*2.72,2.37,u,0,3.98,u-1.53,.031,blue,a*br);
       stroke(s*2.72,2.37,u,0,3.98,u+1.53,.031,blue,a*br);
     }
     stroke(s*2.72,2.37,-18,s*2.72,2.37,5,.041,jade,a*.41);
   }
 }
 function transformer(group,s,x,z,b){
   const {box,tube}=b;
   box(0,.856,0,.94,1.21,.79,ink);
   box(0,.97,0,.86,1.24,.84,plum);
   for(const k of side)for(const r of side)box(k*.418,.91,r*.372,.091,1.17,.122,amber);
   box(0,.924,.437,.55,.914,.101,ink);
   for(let i=0;i<3;i++)box(.038*(i-1),1.143-i*.226,.501,.114,.32,.025,gold,true,0,0,i===1?-.89:.534);
   box(0,1.52,0,1.03,.163,.971,steel);
   for(const k of side){
     const p=k*.309;
     tube(p,2.07,0,.142,1.22,ink);
     for(let j=0;j<5;j++){
       tube(p,1.711+j*.176,0,.331,.124,j===4?amber:0x593c95);
       tube(p,1.771+j*.176,0,.316,.035,pink,true);
     }
     b.add(3,p,2.683,0,.343,.438,.343,gold,true);
   }
   const light=glow(group,0,2.663,0,0xcb41ff,1.98,.65);
   return (t,a)=>{
     light.material.opacity=(.45+.14*sin(t*5)+.36*a)*gain;
     lightning(x-.3,2.68,z,x+.3,2.68,z,t*.63,.19,pink);
     if(!a)return;
     for(let i=0;i<2;i++){
       const f=fract(t*.53+i/2);
       lightning(x,2.76,z,2.54*s,.1,-3-16*f,t+i,.266,i?gold:pink);
       halo(2.54*s,.068,-3-16*f,.94,.94,i?gold:pink,.73*a);
     }
     for(let i=0;i<40;i++){
       const f=fract(i*.172+t*.76),p=x+.91*sin(i+f*2),r=z+.97*cos(i+f*2);
       stroke(p,3.6*f,r,p-.08*s,3.6*f+.115,r,.035,i%2?gold:pink,a*(1-f));
     }
     if(s>0){
       lightning(-2.78,2.66,z,2.78,2.66,z,t,.287,pink);
       lightning(-2.78,2.71,z,2.78,2.71,z,t*1.12,.143,gold);
       for(let j=0;j<4;j++){
         const u=7-30*fract(t*.62+j/4);
         lightning(-2.46,.147,u,2.46,.147,u,t*.62+j,.133,j%2?pink:gold);
       }
     }
   }
 }
 const types=[null,null,gate,hydrant,inductor,search,antiAir,transformer];
 const colors=[0,0,amber,jade,blue,gold,red,pink],devices=[];
 function create(wave){
   const frame=node(root),ticks=[];
   const z=postZ[wave];
   for(const s of side){
     const x=s*X,group=node(frame,x,0,z),b=batch(group);
     base(b,colors[wave]);
     ticks.push(types[wave](group,s,x,z,b));
     b.build();
   }
   if(wave===2)ticks.push(stopLine(frame));
   return {frame,ticks,z,color:colors[wave]};
 }
 // The markers live in the same two instance buffers as the street hardware.
 // Gate segments lie across the actual approach tangent, including sloped lanes.
 function laneGate(q,up,armed,t){
   const {x,y,z,dx,dz}=q,h=y+.07,bright=armed?.89:.55;
   for(const i of [-1,0,1]){
     const cx=x+dz*.76*i,cz=z-dx*.76*i;
     const k=.315;
     stroke(cx-dz*k,h,cz+dx*k,cx+dz*k,h,cz-dx*k,.082,gold,bright);
     if(up>.02){
       const a=h+.6*up;
       stroke(cx-dz*k,a,cz+dx*k,cx+dz*k,a,cz-dx*k,.103,armed?jade:red,.99);
       for(const j of [-1,1])
         stroke(cx+dz*k*j,h,cz-dx*k*j,cx+dz*k*j,a,cz-dx*k*j,.061,amber,.92);
     }
   }
   if(!armed||up>.02)return;
   const f=fract(t*2.15);
   for(const sign of side)stroke(x-dx*f,h,z-dz*f,x-dx*f+dz*.46*sign-dx*.44,h,z-dz*f-dx*.46*sign-dz*.44,.065,gold,.7);
 }
 function liveMarkers(t,a){
   if(!g.running||g.ending||episode===5)return;
   if(episode===2&&g.bg?.gates)for(const q of g.bg.gates){
     if(q.until>g.t)laneGate(q,sat((q.until-g.t)*3)*a,q.armed,t);
   }
   for(const m of mobs){
     if(m.dead||m.dummy||m.hunt)continue;
     const {x,y,z}=m.p;
     if(episode===2&&m.bgLine&&m.bgBrake>0&&m.trapped!==g.gridUsed){
       laneGate(m.bgLine,0,m.bgPerfect||m.bgArmed===g.gridUsed,t);
     }else if(episode===3&&m.hatch){
       const pulse=m.sealed?jade:m.bgBrood>.72?red:pink;
       const phase=fract(t*(m.sealed?1.3:.6));
       const r=m.sealed?1.04-.22*phase:.71+.31*m.bgBrood;
       halo(x,y+.08+(m.sealed?phase*.9:0),z,r,r,pulse,m.sealed?.66:.5);
       if(m.sealed)for(let j=0;j<6;j++){
         const f=t*2+j*PI/3,dx=cos(f),dz=sin(f);
         stroke(x+dx,y+.16,z+dz,x+dx*r,y+.45+phase,z+dz*r,.041,blue,.68);
       }
     }else if(episode===4&&m.type==='bastion'){
       const hot=m.armor&&m.heat>=1,open=m.forgeOpen>g.t;
       if(!hot&&!open)continue;
       const r=open?1.1:1.36;
       halo(x,y+.104,z,r,r,hot?red:gold,.85);
       for(let j=0;j<5;j++){
         const f=fract(t*1.4+j/5),theta=j*TW/5+t;
         const u=x+cos(theta)*r,v=z+sin(theta)*r;
         stroke(u,y+f*.9,v,u,y+.18+f,v,.057,hot?amber:gold,1-f);
       }
     }else if(episode===6&&m.cast>0){
       const r=1.65-.8*m.cast;
       halo(x,y+.08,z,r,r,m.cast>.67?red:amber,.81);
     }else if(episode===7&&m.linked&&m.adLinks){
       for(const v of m.adLinks){
         if(v.dead||v.falling||v.cover<=g.t)continue;
         const k=fract(t*1.47+m.id*.2),q=v.p;
         const dx=q.x-x,dy=q.y+v.size-y-m.size,dz=q.z-z;
         const f=Math.min(1,k+.081);
         stroke(x+dx*k,y+m.size+dy*k,z+dz*k,x+dx*f,y+m.size+dy*f,z+dz*f,.092,m.adSurge>=.75?gold:jade,.95);
       }
       if(m.adSurge>=.75)halo(x,y+1,z,1.32,1.32,gold,.88);
     }
   }
 }
 let current=null,onAt=null;
 function reset(wave){
   if(current)current.frame.visible=false;
   current=types[wave]?(devices[wave]||(devices[wave]=create(wave))):null;
   root.visible=!!current;
   if(current)current.frame.visible=true;
   sparks.count=rings.count=0;onAt=null;
 }
 function update(t,dt,remaining,lowFlash){
   if(!current)return;
   if(remaining>0){if(onAt===null)onAt=t}else onAt=null;
   const a=onAt===null?0:sat(Math.min((t-onAt)*6+.1,remaining*5));
   gain=lowFlash?.43:1;
   sparks.count=rings.count=0;
   for(const run of current.ticks)run(t,a);
   liveMarkers(t,a);
   for(const k of side){
     const r=.681+.046*sin(t*3)+a*.069;
     halo(k*X,.038,current.z,r,r,current.color,.38+.61*a);
   }
   for(const o of [sparks,rings]){
     o.visible=o.count>0;
     if(o.visible){o.instanceMatrix.needsUpdate=true;o.instanceColor.needsUpdate=true}
   }
 }
 reset(1);
 return {reset,update};
}
