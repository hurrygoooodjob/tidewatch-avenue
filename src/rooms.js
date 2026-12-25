// A local frame for each building. +v points out of its front door. Heights
// stay in world space so stair contacts, shots and the street share one scale.
const featureIds=[0,1,1,1,1,1,4,8,1];
const roomPaint=[null,
 [0x9f635d,0x4a2735,0xffcd91,0x4ac4c0,0xffbc73,0x734850,0x5b414f],
 [0x9e5150,0x243149,0xffd69c,0xee663d,0x9bfbff,0x47566a,0x425572],
 [0x874237,0x461f2a,0xeab064,0x207068,0xffb555,0x965641,0x804231],
 [0x784039,0x2a2631,0xd69046,0xb94227,0xff972e,0x593e3e,0x4c3440],
 [0x346273,0x402b30,0xf2b473,0x2b958b,0x8efffa,0x88523e,0x58383c],
 [0xa5b6c6,0x304059,0xe4e5d0,0xcd4b31,0xffba70,0x556a7d,0x475870],
 [0x53527a,0x20203b,0xb5abea,0x6d4caf,0x78f6ff,0x434563,0x343356],
 [0x69567e,0x221936,0xe3ae72,0x844ddd,0xffb770,0x554675,0x403254]
];
function makeRoom(d,w){
 const prefer=d.id===featureIds[w];
 let best=-1e6,dir;
 for(const [x,z] of [[0,1],[1,0],[0,-1],[-1,0]]){
   const D=x?d.x1-d.x0:d.z1-d.z0,W=x?d.z1-d.z0:d.x1-d.x0;
   let score=(-d.x*x+(8-d.z)*z)*.52+Math.min(D,7)*.94+Math.min(W,6)*.25;
   // Check the actual approach strip while choosing a facade, including
   // defence pylons and the relay. Avoid opening straight into another wall.
   for(let j=1;j<=10;j++){
     const a=d.x+x*(D/2+j*.63),b=d.z+z*(D/2+j*.63);
     const closed=Math.abs(a)>24.4||Math.abs(b-3.5)>24.9||Math.hypot(a,b-8)<2.45||
       (w>1&&w<8&&Math.abs(Math.abs(a)-3.08)<1.35&&Math.abs(b-postZ[w])<1.32)||
       decks(w).some(o=>o!==d&&a>o.x0-.8&&a<o.x1+.8&&b>o.z0-.8&&b<o.z1+.8);
     if(closed){score-=120/(j*j);break}
   }
   if(score>best){best=score;dir={x,z,W,D}}
 }
 const {x,z,W,D}=dir,rot=Math.atan2(x,z);
 const at=(u,y,v)=>new V(d.x+u*z+v*x,y,d.z-u*x+v*z);
 const local=p=>({u:(p.x-d.x)*z-(p.z-d.z)*x,v:(p.x-d.x)*x+(p.z-d.z)*z});
 const base=rawAltitude(w,d.x+x*(D/2+.24),d.z+z*(D/2+.24))+.065;
 const two=prefer||d.h-base>=4.85;
 d.h=Math.max(d.h,Math.ceil((base+(two?5.55:2.82))*10)/10);
 const levels=two?[base,base+(d.h-base)*.5,d.h]:[base,d.h];
 const door=Math.min(1.08,W*.217),sw=Math.min(1.16,(W-1.76)*.416),lane=W/2-.2-sw/2,run=D/2-1.23;
 // Service stairs start by the loading door. Shops leave the display
 // side free, with the first flight on the opposite wall.
 const service='缆车站 船屋 北机库 南机库 车库 洗车房 赛艇坞 钟亭 回廊 锻压房 熔炉 冷炼房 仓库 冷库 修船棚 卸货棚 灯楼 塔台 电站 升压站 东舱 南舱 动力舱 信标塔'.split(' ').includes(d.name);
 const mirror='缆车站 茶楼 主控塔 影院 餐吧 钟楼 公寓 升压站 西舱 北机库 抽水站 仓库 听雨轩 山门 铸模间 竹舍 加油站 赛艇坞 南锚塔 信号亭 高炉顶 修船棚 渔市 冷库 气象台 塔台 跃迁舱 导航舱 观测舱'.split(' ').includes(d.name);
 const flights=levels.slice(1).map((high,i)=>{
   const from=(service?!i:i)?-run:run;
   return {i,high,low:levels[i],u:(mirror?!i:i)?lane:-lane,from,to:-from};
 });
 const [wall,wood,rim,accent,glow,floor,ceil]=roomPaint[w];
 const r={d,w,mirror,service,W,D,rot,base,at,local,door,sw,lane,run,levels,flights,prefer,windows:[],solids:[],
  palette:{wall,wood,rim,accent,glow,floor,ceil}};
 // AABB solids in room space double as the draw list and ray test.
 function block(u0,u1,b,t,v0,v1,paint,part='wall',level=0){
   if(t-b<.001||u1-u0<.001||v1-v0<.001)return;
   r.solids.push({u0,u1,b,t,v0,v1,paint,part,level});
 }
 const U=W/2,Z=D/2;
 block(-U,U,-2.1,base,-Z,Z,floor,'base');
 for(const f of flights){
   const {i,low,high}=f;
   for(const face of ['front','left','back','right']){
     const side=face==='left'||face==='right',span=side?Z-.18:U,entrance=!side&&!i;
     const half=entrance?door:Math.max(.83,Math.min(span-.56,span*(side?.52:.66),face==='front'&&i===1?1.38:Infinity));
     const lo=low+(entrance?0:.53),hi=entrance?low+2.22:Math.min(high-.38,low+2.38);
     if(!entrance)r.windows.push({face,i,half,lo,hi});
     const s=face==='right'||face==='front'?1:-1;
     function piece(a,b,m,n,color){
       const near=s>0?(side?U:Z)-.18:-(side?U:Z);
       if(side)block(near,near+.18,m,n,a,b,color,'wall',i);
       else block(a,b,m,n,near,near+.18,color,'wall',i);
     }
     piece(-span,-half,low,high,wall);piece(half,span,low,high,wall);
     piece(-half,half,low,lo,wall);piece(-half,half,hi,high,wall);
   }
   const a=f.u-sw/2-.01,b=f.u+sw/2+.01;
   const mat=i===flights.length-1?ceil:floor;
   for(const [u0,u1,v0,v1] of [[-U,a,-Z,Z],[b,U,-Z,Z],[a,b,-Z,-run],[a,b,run,Z]])
     block(u0,u1,high-.145,high,v0,v1,mat,'slab',i);
   const count=Math.ceil((high-low)/.205),delta=(f.to-f.from)/count;
   for(let j=0;j<count;j++){
     const v=f.from+delta*j,y=low+(high-low)*(j+1)/count;
     block(a,b,low,y,Math.min(v,v+delta),Math.max(v,v+delta),j%2?wood:floor,'step',i);
   }
 }
 r.rearRamp=Math.max(1.2,Math.min(4.1,Math.abs(base-rawAltitude(w,d.x-x*(D/2+1),d.z-z*(D/2+1)))*1.75));
 planVenue(r);
 return r;
}
const houseOf=d=>d?.room||null;
function initRooms(){
 for(let w=1;w<=8;w++)for(const d of decks(w))if(d.kind==='house'){
   Object.defineProperty(d,'room',{value:makeRoom(d,w)});
 }
}
function featureRoom(w=episode){return houseOf(decks(w)[featureIds[w]])}
function terrainY(w,x,z){
 const original=rawAltitude(w,x,z);
 let effect=0,adjustment=0;
 for(const d of decks(w)){
   const r=d.room;if(!r)continue;
   const edge=Math.max(d.x0-x,x-d.x1,d.z0-z,z-d.z1);
   if(edge>=r.rearRamp)continue;
   if(edge<=0)return r.base-.045;
   const q=r.local({x,z});
   const ramp=q.v< -r.D/2?(r.rearRamp-.68)*(1-rise(Math.abs(q.u),1.15,2.9)):0;
   const weight=1-rise(edge,.17,.68+ramp);
   if(weight>effect){effect=weight;adjustment=r.base-.045-original}
 }
 return original+adjustment*effect;
}
function roomAt(p){
 const r=houseOf(deckAt(p.x,p.z));
 return r&&p.y<r.d.h-.09?r:null;
}
function stairHeight(f,v){return f.low+(f.high-f.low)*clamp((v-f.from)/(f.to-f.from),0,1)}
function stairAt(r,p){
 const {u,v}=r.local(p);
 if(Math.abs(v)>r.run+.012)return null;
 return r.flights.find(f=>Math.abs(u-f.u)<=r.sw*.5+.01&&Math.abs(stairHeight(f,v)-p.y)<.45)||null;
}
function floorRoom(r,p){
 let i=r.levels.length-1;
 while(i>0&&p.y<r.levels[i]-.045)i--;
 return i;
}
function floorAt(p){
 const r=roomAt(p);
 if(!r)return surfaceY(p.x,p.z);
 const f=stairAt(r,p);
 return f?stairHeight(f,r.local(p).v):r.levels[floorRoom(r,p)];
}
function roomClip(r,a,b,t){
 const A=r.local(a),B=r.local(b),du=B.u-A.u,dv=B.v-A.v,dy=b.y-a.y;
 let start,end;
 function axis(x,dx,lo,hi){
   if(Math.abs(dx)<1e-9)return x>lo&&x<hi;
   const l=(lo-x)/dx,h=(hi-x)/dx;
   start=Math.max(start,Math.min(l,h));end=Math.min(end,Math.max(l,h));
   return start<end;
 }
 for(const s of r.solids){
   if(Math.min(a.y,b.y)>=s.t||Math.max(a.y,b.y)<=s.b)continue;
   start=0;end=t;
   if(axis(a.y,dy,s.b,s.t)&&axis(A.u,du,s.u0,s.u1)&&axis(A.v,dv,s.v0,s.v1))t=start;
 }
 return t;
}
