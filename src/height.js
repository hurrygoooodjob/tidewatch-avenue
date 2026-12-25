// Each plan is in metres. A record is [centre x, centre z, width, depth,
// absolute top, name, terrace]. The first three stops form the introductory jump.
const estatePlans=[null,
 // Avenues and two traffic islands. Hotel row follows the west block.
 [[-7,3,5,7,3.2,'餐吧'],[-8,-6,7,5,5.3,'影院'],[-14,-12.5,9,5.5,7.1,'海景酒店'],
  [-19,-3,6,7.5,3.5,'洗车房'],[-17,9,9,8,5.6,'公寓'],[-9,17,7,6,3.7,'乐器行'],
  [6,19,10,5,4.2,'车库'],[15,11,6,7,7.4,'钟楼'],[11,-4,8,8,2.7,'加油站'],[18,-14,6,6,4.3,'咖啡馆']],
 // Stepping diagonally across both halves of the red bridge.
 [[7,2,5.4,5,2.5,'检修台',1],[12,-4.3,5.4,5,4.6,'缆车站'],[17.5,-11,6,6,7.6,'北锚塔'],
  [20,1.5,5,6,3.8,'防波堤',1],[12,12,9,4,2,'浮桥',1],[-8.7,11.8,6,5,3.7,'引航室'],
  [-14,18,5,4,5.8,'高架台',1],[-19.5,23,6,4,8.3,'南锚塔'],[-14,-4,12,4.5,2.3,'赛艇坞'],[-7.8,-12,5,6,3.2,'信号亭']],
 // Courtyard with a raised north temple and a stream wrapping around the east.
 [[-7,3,5,6,3.6,'茶楼'],[-7.3,-6.6,6,8,5.2,'藏经阁'],[-6,-15.6,7,4.5,6.4,'钟亭'],
  [3,-17.5,7.5,5,8.6,'大殿'],[10,-12,4.5,6.3,5.4,'回廊'],[11,-2,6.3,8,2.4,'听雨轩'],
  [16.6,5,3.8,4.5,1.35,'池石',1],[9.3,12,6,5.6,3.6,'鱼灯亭'],[2,18.5,5.5,5,2.15,'月台',1],
  [-7.2,18.5,10,5,4.4,'山门'],[-15,10,5,6,3,'竹舍'],[-17,-4,6,9,1.8,'石园',1]],
 // Sawtooth foundry, four broad progressively higher furnace bays.
 [[6.8,4.3,5,6.3,2,'料台',1],[13.2,2,5,9,4.3,'铸模间'],[19.7,-2,5,13,6.5,'熔炉'],[18,-14.5,8,7,9.4,'高炉顶'],
  [8.2,-11,6.5,7,3.4,'锻压房'],[-9,-9,8,4,4,'风机台'],[-17,-2,9,6,5.2,'冷炼房'],
  [-16,14,6,11,2.2,'输料台',1],[-7,21,8,6,3.4,'仓库'],[7,19,8.4,6,5.5,'重吊间']],
 // A fan of finger piers opening onto the bay, lighthouse high on the west.
 [[-7.8,2.3,6,4.6,2.35,'渔市'],[-13,-4,5.5,5,4.4,'船屋'],[-18.8,-8.7,4.7,4,6.8,'灯楼'],
  [-20.3,1.8,4.8,11,1.55,'西码头',1],[-10,12,11,3.7,2.6,'修船棚'],[-4,21,12,5,1.9,'卸货棚'],
  [10,17,6,13.2,2.35,'东栈桥',1],[18,12,5.3,9.6,4.6,'冷库'],[10,0,8.3,4.6,3.6,'港务厅'],[15,-8,5,8,2.3,'浮台',1]],
 // The runway is cut into a hillside. Hangars and a chain of rock outcrops.
 [[7.3,4,5.6,6.4,3.1,'救援站'],[13.4,-3.4,6,6,5.3,'积雪岩',1],[16,-12,8,7,7.4,'登山营地'],[7.2,-15.5,5.3,6,9.1,'气象台'],
  [-10.5,-11,10.5,11.8,6,'北机库'],[-17.7,1,8,7.5,3.4,'机坪',1],[-15.7,15.4,11.2,11.5,4.2,'南机库'],
  [11.1,17,10,6.5,4.8,'山脊',1],[19,23,4.8,5,7,'塔台']],
 // Opposing dams. A long west wall, broken high east wall, staggered spillways.
 [[-6.8,2.3,4.8,7,4.1,'水闸'],[-12.8,6.8,4.3,15,6.2,'西坝顶',1],[-18.6,10,4,20,8.8,'蓄水墙',1],
  [-14.8,-9.6,8,9,4.8,'抽水站'],[-6.9,-15.4,4.8,5,2.35,'泄洪台',1],[12,-12,12,5.7,6.3,'电站'],
  [16,-2.5,6.3,9,4.3,'东坝顶',1],[11.6,7.5,8.5,6,2.5,'水轮台',1],[10,19,6,10.4,5.8,'主控塔'],[-3.7,22.4,10,4.6,3.7,'升压站']],
 // Twelve independent capsules around the landing circle. A low inner ring
 // surrounds the core, with taller observation decks on the circumference.
 [[8.3,3,5.4,5.4,3,'东舱'],[10.1,-5.4,6.3,6,5.6,'跃迁舱'],[6,-14,5.5,5.5,7.8,'日冕台',1],
  [-3,-16.8,6,5.4,4.3,'日蚀舱'],[-11.2,-10.7,6,6,6.6,'信标塔'],[-14.5,-2,6,6,4.1,'西北舱'],
  [-11,6.4,6.4,6,2,'西舱'],[-10.1,15.3,6.3,6,4.7,'导航舱'],[-3.3,22,5.4,5.4,7.1,'星轨台',1],
  [5.8,21.8,6.2,6,5.5,'动力舱'],[13.4,16.5,6,6,3.3,'南舱'],[18.4,8.1,6.8,6.2,6.5,'观测舱']]
];
const terraces=estatePlans.map(a=>a?.map(([x,z,b,t,h,name,rock],id)=>({
 id,x,z,x0:x-b/2,x1:x+b/2,z0:z-t/2,z1:z+t/2,h,name,kind:rock?'terrace':'house'
})));
function decks(w=episode){return terraces[w]}
function deckAt(x,z,w=episode){
 for(const d of decks(w))if(x>=d.x0&&x<=d.x1&&z>=d.z0&&z<=d.z1)return d;
 return null;
}
const rise=(x,a,b)=>{const u=Math.min(1,Math.max(0,(x-a)/(b-a)));return u*u*(3-2*u)};
function rawAltitude(w,x,z){
 switch(w){
   case 2:return 1.3*rise(x-z,14,26)+1.12*rise(z-x,18,30);
   case 3:return 1.5*rise(-z,10,20)-.83*rise(x,6,11)*(1-rise(x,12,19))+.92*rise(-x,10,19);
   case 4:return 2.95*rise(x,6,21)-1.06*rise(-x,7,14)+1.1*rise(z,14,23);
   case 5:return -.95*rise(-z,8,16)+.76*rise(-x,10,19);
   case 6:return 2.85*rise(-z,5.5,19)+2.42*rise(x,6,19)-.9*rise(-x,7,18);
   case 7:return 2.75*rise(-x,5,18)-1.08*rise(x,5,10)*(1-rise(x,12,19));
   case 8:return 1.54*rise(Math.hypot(x,z-4),12,19);
   default:return 1.23*rise(-x,10,20)-.7*rise(z,14,23);
 }
}
function surfaceY(x,z,w=episode){return deckAt(x,z,w)?.h??terrainY(w,x,z)}
function arenaSpan(w,z){return {x:0,w:26.3}}
function spawnPoint(id){return new V([0,-1.8,2.15][id],0,[3.7,1.2,-.15][id])}
function onDeck(d,x=d.x,z=d.z,margin=.88){
 return new V(clamp(x,d.x0+margin,d.x1-margin),d.h,clamp(z,d.z0+margin,d.z1-margin));
}
function collisionFraction(a,b){
 // Clip the segment against the actual buildings, then check the smooth ground.
 const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z;
 let hit=1;
 for(const d of decks()){
   if(Math.min(a.y,b.y)>=d.h||Math.max(a.x,b.x)<=d.x0||Math.min(a.x,b.x)>=d.x1||
     Math.max(a.z,b.z)<=d.z0||Math.min(a.z,b.z)>=d.z1)continue;
   if(d.room){hit=roomClip(d.room,a,b,hit);continue}
   let start=0,end=hit;
   function keep(p,v){
     if(Math.abs(v)<1e-9)return p>=0;
     if(v>0)start=Math.max(start,-p/v);else end=Math.min(end,-p/v);
     return start<end;
   }
   if(keep(a.x-d.x0,dx)&&keep(d.x1-a.x,-dx)&&keep(d.h-a.y-.001,-dy)&&
      keep(a.z-d.z0,dz)&&keep(d.z1-a.z,-dz))hit=start;
 }
 const steps=Math.ceil(Math.max(Math.abs(dx),Math.abs(dz))*hit);
 if(Math.min(a.y,b.y)<5.4)for(let i=1;i<=steps;i++){
   const t=hit*i/steps,x=a.x+dx*t,z=a.z+dz*t;
   if(a.y+dy*t>=terrainY(episode,x,z)-.012)continue;
   let l=hit*(i-1)/steps,r=t;
   for(let j=0;j<7;j++){const m=(l+r)/2;if(a.y+dy*m<terrainY(episode,a.x+dx*m,a.z+dz*m))r=m;else l=m}
   return l;
 }
 return hit;
}
function clearLine(a,b){return collisionFraction(a,b)>=.99999}
function clipLine(a,b){return a.clone().lerp(b,collisionFraction(a,b))}
