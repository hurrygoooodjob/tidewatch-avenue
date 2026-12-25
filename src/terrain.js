// Shared dimensions in world metres. The mesh, camera boom, agents and tactical overlay
// sample the same cross-section. No separate, hand-drawn collision map.
const districts=[null,
 {name:'潮汐大道',weather:'雨后晚霞',route:'十字街区',fog:0xa87594,near:9,far:56,w:3.1},
 {name:'赤帆海桥',weather:'晴空海风',route:'斜跨双桥',fog:0x90c4da,near:13,far:70,w:[[-22,6],[-12,5.4],[-3,3.36],[2,3.36],[12,5]]},
 {name:'樱川水庭',weather:'春雨飞樱',route:'环溪庭院',fog:0xe4b7ba,near:7,far:50,w:3.9,x:[[-22,-3],[-15,2.7],[-7,-1.8],[-3,0],[2,0],[8,1],[14,0]]},
 {name:'熔心铸厂',weather:'热浪飞灰',route:'阶梯熔炉',fog:0x984137,near:7,far:52,w:[[-22,7],[-12,6],[-4,3.25],[1,3.25],[6,5.2],[14,4]]},
 {name:'雾灯渔港',weather:'月夜海雾',route:'扇形栈道',fog:0x347889,near:4,far:39,x:[[-21,1.4],[-12,-1],[-4,0],[3,0],[8,-1],[14,0]],w:[[-22,3],[-11,3.5],[-6,4.2],[-3,3.25],[4,3.25],[8,4],[14,3.5]]},
 {name:'霜峰空港',weather:'风雪漫天',route:'山腰跑道',fog:0xb5cbe3,near:9,far:67,w:[[-22,8],[-8,7],[-3,4],[4,5],[12,6]]},
 {name:'雷涌大坝',weather:'雷雨狂风',route:'双坝峡谷',fog:0x47376f,near:9,far:55,w:[[-22,4],[-13,6.5],[-8,6.5],[-3,3.45],[1,3.45],[7,5.5],[14,3.8]]},
 {name:'蚀日星环',weather:'日蚀星雨',route:'星环群岛',fog:0x3e245f,near:11,far:68,w:[[-23,3.4],[-17,4],[-11,7.4],[-7,8.8],[0,9.3],[6,8],[10,5.8],[14,3.55],[22,3.55]]}
];
function sampleProfile(line,z){
 if(typeof line==='number')return line;
 for(let i=1;i<line.length;i++){
   const [a,x]=line[i-1],[b,y]=line[i];
   if(z<=b)return x+(y-x)*Math.max(0,(z-a)/(b-a));
 }
 return line[line.length-1][1];
}
function crossSection(i,z){
 const d=districts[i];
 return {x:sampleProfile(d.x||0,z),w:sampleProfile(d.w,z)};
}
// Tapered opening in the dam, also used by walk bounds and the enemy navigator.
function sluice(z){return Math.max(0,Math.min(2.65,(z+16)*.94,(-6-z)*.94))}
function buildSceneryKit(wave,root){
 const batches=new Map(),geos=new Map(),tasks=[],fixtures=[],surfaces=[],panels=[];
 const paints=[new T.MeshLambertMaterial({flatShading:true}),new T.MeshBasicMaterial()];
 const prop=new T.Object3D(),axis=new V(0,1,0);
 const span=z=>{
   const d=crossSection(wave,z),x=d.x*.28;
   return {x,w:9.55+Math.abs(x)+.25*Math.max(0,d.w-4)};
 };
 let seed=8179+wave*73;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),range=(a,b)=>a+rnd()*(b-a);
 function geometry(key){
   if(!geos.has(key))geos.set(key,key==='cube'?new T.BoxGeometry():key==='gem'?new T.IcosahedronGeometry(.5):new T.CylinderGeometry(...key.split(',').map(Number)));
   return geos.get(key);
 }
 function add(parent,shape,x,y,z,w,h,d,color,lit,rx=0,ry=0,rz=0){
   if(!batches.has(parent))batches.set(parent,new Map());
   const queue=batches.get(parent),id=shape+(lit?'*':'');
   if(!queue.has(id))queue.set(id,{shape,lit,items:[]});
   prop.position.set(x,y,z);prop.scale.set(w,h,d);
   if(rx?.isQuaternion)prop.quaternion.copy(rx);else prop.rotation.set(rx,ry,rz);
   prop.updateMatrix();
   queue.get(id).items.push([prop.matrix.clone(),new T.Color(color)]);
   if(parent===root&&shape==='cube'&&y>.09&&y<10&&Math.abs(x)<15&&Math.abs(z)<26&&!rx&&!ry&&!rz&&Math.max(w,h,d)>.57)
     surfaces.push({bounds:new T.Box3().setFromCenterAndSize(prop.position,prop.scale),kind:lit?'lamp':'metal'});
 }
 const box=(x,y,z,w,h,d,c,l=false,rx=0,ry=0,rz=0,p=root)=>add(p,'cube',x,y,z,w,h,d,c,l,rx,ry,rz);
 const ball=(x,y,z,w,h,d,c,l=false,p=root)=>add(p,'gem',x,y,z,w,h,d,c,l);
 function cyl(x,y,z,a,b,h,c,l=false,rx=0,ry=0,rz=0,p=root){
   const r=Math.max(a,b,.0001);
   // Keep round tanks and domes. Slim rails, pipework and tiny details
   // share a handful of low-poly profiles instead of one batch per taper.
   const count=r<.22?6:r<.72?8:12,steps=r<.22?6:24;
   const ratio=v=>Math.round(v/r*steps)/steps;
   add(p,[ratio(a),ratio(b),1,count].join(','),x,y,z,r,h,r,c,l,rx,ry,rz);
 }
 function rod(x,y,z,u,v,s,r,c,l=false,p=root){
   const dir=new V(u-x,v-y,s-z),h=dir.length();
   if(h>.00001)cyl((x+u)/2,(y+v)/2,(z+s)/2,r,r,h,c,l,new T.Quaternion().setFromUnitVectors(axis,dir.normalize()),0,0,p);
 }
 function sign(x,y,z,w,h,text,color,ry=0,p=root){
   const canvas=document.createElement('canvas');canvas.width=512;canvas.height=144;
   const g=canvas.getContext('2d'),neon=new T.Color(color).getStyle();
   g.fillStyle='#101222';g.fillRect(0,0,512,144);g.strokeStyle=g.shadowColor=neon;
   g.lineWidth=6;g.shadowBlur=10;g.strokeRect(7,7,498,130);g.fillStyle=neon;
   g.font='900 100px Helvetica, sans-serif';g.textBaseline='middle';g.textAlign='center';g.fillText(text,256,81,465);
   const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
   const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture}));
   m.position.set(x,y,z);m.rotation.y=ry;p.add(m);panels.push(m);
 }
 // Bake the paving strips into two vertex-coloured meshes (luminous inlay and stone).
 const paving=[{pos:[],rgb:[]},{pos:[],rgb:[]}];
 function pave(a,b,col,depth=.6,left=-1,right=1,y=0,lit=false){
   if(wave===7&&left<0&&right>0){
     pave(a,b,col,depth,left,0,y,lit);pave(a,b,col,depth,0,right,y,lit);return;
   }
   const buf=paving[+lit],tint=new T.Color(col);
   function quad(A,B,C,D){
     for(const v of [A,B,C,A,C,D]){buf.pos.push(...v);buf.rgb.push(tint.r,tint.g,tint.b)}
   }
   let last;
   const n=Math.ceil((b-a)*2);
   for(let j=0;j<=n;j++){
     const z=a+(b-a)*j/n,{x,w}=span(z);
     let l=x+left*w,r=x+right*w;
     if(wave===7){
       const hole=sluice(z);
       if(left>=0){l=Math.max(l,hole);r=Math.max(r,l)}
       else {r=Math.min(r,-hole);l=Math.min(l,r)}
     }
     const q=[[l,y,z],[r,y,z],[l,y-depth,z],[r,y-depth,z]];
     if(last){
       quad(last[0],q[0],q[1],last[1]);
       if(depth>.04){
         quad(last[2],q[2],q[0],last[0]);quad(last[1],q[1],q[3],last[3]);
       }
     }
     if(depth>.04&&!j)quad(q[0],q[1],q[3],q[2]);
     if(depth>.04&&j===n)quad(q[2],q[3],q[1],q[0]);
     last=q;
   }
 }
 function water(y,base,shine){
   const uniforms={time:{value:0},sea:{value:new T.Color(base)},shine:{value:new T.Color(shine)}};
   const surf=new T.Mesh(new T.PlaneGeometry(156,156),new T.ShaderMaterial({
    uniforms,vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 p;uniform float time;uniform vec3 sea,shine;
     float hash(vec2 a){return fract(sin(dot(a,vec2(12.48,74.35)))*28934.63);}
     void main(){vec2 cell=floor(p*vec2(1.72,8.)+vec2(0.,time*.68));float n=hash(cell);
      float a=sin(cell.y*7.7+cell.x*.47+time*1.4)+sin(cell.y*3.3-time*.86);
      float f=smoothstep(.88,.974,n*.6+a*.25);
      vec3 c=sea*(.72+n*.33+.15*a)+shine*(.74*f+.043*n);
      gl_FragColor=vec4(mix(c,sea*.7,smoothstep(24.,67.,length(p))),1.);}`
   }));
   surf.position.y=y;surf.rotation.x=-Math.PI/2;root.add(surf);tasks.push(t=>uniforms.time.value=t);
 }
 function bake(){
   for(const [parent,queue] of batches){
     for(const {shape,lit,items} of queue.values()){
       const inst=new T.InstancedMesh(geometry(shape),paints[+!!lit],items.length);
       items.forEach(([m,col],i)=>{
         inst.setMatrixAt(i,m);inst.setColorAt(i,col);
         const x=m.elements[12],z=m.elements[14];
         if(lit&&parent===root&&Math.abs(x)<10&&Math.abs(z)<23)fixtures.push({inst,i,col,x,z});
       });
       inst.receiveShadow=!lit;inst.castShadow=!lit&&!parent.userData.skipSun;
       inst.matrixAutoUpdate=false;parent.add(inst);
     }
   }
   for(const [i,buf] of paving.entries())if(buf.pos.length){
     const geom=new T.BufferGeometry();
     geom.setAttribute('position',new T.Float32BufferAttribute(buf.pos,3));
     geom.setAttribute('color',new T.Float32BufferAttribute(buf.rgb,3));geom.computeVertexNormals();
     const mat=i?new T.MeshBasicMaterial({vertexColors:true}):new T.MeshLambertMaterial({vertexColors:true});
     const mesh=new T.Mesh(geom,mat);mesh.receiveShadow=true;root.add(mesh);
     buf.pos.length=buf.rgb.length=0;
   }
   batches.clear();
 }
 return {T,root,box,ball,cyl,rod,glow:(x,y,z,c,s,o=.55,p=root)=>glow(p,x,y,z,c,s,o),sign,anim:fn=>tasks.push(fn),
  rnd,range,pave,span,water,bake,fixtures,surfaces,panels,glints:[],gust:{value:0},
  tick(t,dt,on){for(const fn of tasks)fn(t,dt,on)}};
}
