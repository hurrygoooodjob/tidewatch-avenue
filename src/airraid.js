// Script each formation by compass bearing (0 north, 2 east, 4 south,
// 6 west). r = roof runner, a = flyer. Reuse exactly these paths on Tab.
const entryScripts=[null,
 '0 7 1 r7 a1 2 r1 4 6 3 r5 a5 r3 4 r1 6 3 5 4',
 '0 6 a1 2 r7 3 r1 4 6 a5 2 7 0 6 r3 4 2 1 5 r7',
 '0 a7 2 r7 5 r1 4 3 6 7 2 1 a3 0 4 r5 6 r2',
 '0 r1 r7 6 2 a5 r3 4 1 5 2 7 a3 6 r5 4 0 3 7',
 '0 6 a1 r7 a5 r1 a3 a6 2 4 a7 a1 5 0 3 r5 a4 a2 a6 r3 a7',
 '0 r7 a1 2 a3 7 4 6 1 2 r5 3 a2 a6 0 5 4 r7 a5 r1 6 2',
 '0 0 r1 2 r7 2 a5 4 4 6 a7 r3 6 r5 7 1 a3 7 5 5 r2 a6 3 3 r6',
 'a2 6 r7 a3 4 r1 a5 2'
].map(line=>line?.split(' '));
const bossEntries=entryScripts[8].map(()=>[0,'wolf',0,-12,80]);
function elevatedOrder(w,slot){
 const entry=entryScripts[w][slot-1];
 const sector=Number(entry.slice(-1)),kind=entry[0]==='a'?'air':entry[0]==='r'?'roof':'street';
 return {slot,sector,kind,side:sector>4?-1:1};
}
function roofEntry(w,order){
 const nav=siegeGraph(w),angle=order.sector*Math.PI/4;
 let best=null,cost=Infinity;
 for(const d of decks(w)){
   const x=(d.x0+d.x1)*.5,z=(d.z0+d.z1)*.5;
   const radius=Math.hypot(x,z-8),alignment=(x*Math.sin(angle)+(8-z)*Math.cos(angle))/Math.max(1,radius);
   const base=(1-alignment)*42+Math.abs(radius-16)*.5;
   if(base>=cost)continue;
   for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
     const half=(dx?d.x1-d.x0:d.z1-d.z0)*.5;
     for(const offset of [0,-.26,.26]){
       const lateral=offset*(dx?d.z1-d.z0:d.x1-d.x0);
       const lip=new V(x+dx*half+dz*lateral,d.h,z+dz*half+dx*lateral);
       const start=new V(x-dx*(half-.78),d.h,z-dz*(half-.78));
       const takeoff=new V(lip.x-.61*dx,d.h,lip.z-.61*dz);
       for(const jump of [3.65,2.6,1.84]){
         const u=lip.x+dx*jump,v=lip.z+dz*jump;
         if(!nav.open(u,v))continue;
         const b=new V(u,terrainY(w,u,v),v);
         const free=new V(lip.x+dx*.91,d.h,lip.z+dz*.91);
         if(!nav.visible(free,b))continue;
         const line=nav.approach(b);if(!line)continue;
         const r=siegeRoute(w,order,[start,takeoff,...line],1);
         // Favor a run toward the relay. Choose a shorter landing only when
         // a neighbouring building or a device blocks the normal jump.
         const score=base+.46*r.total+Math.abs(offset)+(3.65-jump)*1.9;
         if(score>=cost)continue;
         let clear=true;
         for(let i=1;i<24;i++){
           const p=approachPoint(r,r.lengths[1]+i/24*(r.lengths[2]-r.lengths[1]));
           const floor=decks(w).find(o=>p.x>=o.x0&&p.x<=o.x1&&p.z>=o.z0&&p.z<=o.z1)?.h??terrainY(w,p.x,p.z);
           if(p.y<floor-.001){clear=false;break}
         }
         if(clear){best=r;cost=score}
       }
     }
   }
 }
 return best||streetEntry(w,{...order,kind:'street'},0,-14);
}
function airEntry(w,order){
 // Plan a curved ingress with high clearance over every building, then
 // descend into the relay plaza. Limit slope both ways to avoid a vertical pop.
 const a=order.sector*Math.PI/4;
 const radius=order.sector===4?19.8:22.5;
 const bend=(order.slot%2?1:-1)*[0,2.1,2.6,3.6,2.75,4,3,2.35,3.8][w];
 const line=[];
 for(let i=0;i<=56;i++){
   const t=i/56,d=radius*(1-t),turn=bend*Math.sin(t*Math.PI*1.38)*(1-t);
   const x=Math.sin(a)*d+Math.cos(a)*turn,z=8-Math.cos(a)*d+Math.sin(a)*turn;
   let h=(5.3+Math.sin(t*5.5+order.slot)*.85)*spline(2.3,10,d);
   if(d>4.1){
     h=Math.max(h,terrainY(w,x,z)+1.28);
     for(const r of decks(w))if(x>r.x0-1.25&&x<r.x1+1.25&&z>r.z0-1.25&&z<r.z1+1.25)h=Math.max(h,r.h+1.22);
     if(w>1&&w<8&&Math.abs(Math.abs(x)-3.08)<1.75&&Math.abs(z-postZ[w])<1.75)h=Math.max(h,3.95);
   }
   line.push(new V(x,h,z));
 }
 for(const sign of [-1,1])for(let i=0;i<56;i++){
   const j=sign<0?56-i:i,p=line[j],q=line[j+sign];
   q.y=Math.max(q.y,p.y-dist(p,q)*(sign<0?.8:1.42));
 }
 // The core has a protected open radius. Even a dive off the highest
 // neighbouring roof must reach street level before scoring a breach.
 for(const p of line)if(dist(p,line[56])<4.45)p.y*=spline(2.27,4.45,dist(p,line[56]));
 return siegeRoute(w,order,line);
}
function entryRoute(w,order,x,z){
 const k=w+'-'+order.slot;
 if(!plannedEntries.has(k)){
   const r=order.kind==='air'?airEntry(w,order):order.kind==='roof'?roofEntry(w,order):streetEntry(w,order,x,z);
   plannedEntries.set(k,r);
 }
 return plannedEntries.get(k);
}
function joinApproach(m,order,preview=false){
 const r=m.approach=entryRoute(episode,order,m.p.x,m.p.z);
 m.cursor=preview?Math.min(r.total*.36,r.kind==='roof'?r.lengths[1]*.67:8.8):0;
 m.p.copy(approachPoint(r,m.cursor));m.track=r.side;
 const face=approachPoint(r,m.cursor+.24).sub(m.p);
 m.body.root.rotation.y=Math.PI+Math.atan2(face.x,face.z);
 if(!preview){
   // Longer detours should not become free waves, short roof drops must
   // leave enough time for a defender on the opposite side to turn around.
   if(order.slot!==1||episode===8){
     const base=r.kind==='air'?1.08:r.kind==='roof'?.96:.92;
     m.spd*=base*clamp(r.total/23,.78,1.26);
   }
   if(r.kind!=='street')magic.burst(mid(m),r.kind==='air'?'claw':'spark',.62);
 }
}
function previewFlanks(){
 // Stage a roof sentinel and flyer ahead of the player, including maps
 // where the first real flank comes from behind the starting camera.
 const list=districtRaids[episode]||firstRaid;
 const lookout=[null,'加油站','信号亭','藏经阁','锻压房','浮台','北机库','泄洪台'][episode];
 const d=decks(episode).find(d=>d.name===lookout)||decks(episode)[0];
 for(const kind of ['roof','air']){
   const slot=entryScripts[episode].findIndex(token=>token[0]===kind[0])+1;
   const [,type,x,z]=list[slot-1];
   const m=spawn(kind==='air'&&type!=='manta'?'wisp':type,x,z,true);
   joinApproach(m,elevatedOrder(episode,slot),true);
   if(kind==='roof'){
     const near=d.x<0?d.x1-.49:d.x0+.49;
     m.p.set(near,d.h,d.z0+.67);
   }else{
     const u=-Math.sign(d.x)*3.16,v=episode===3?-10.25:-11.38;
     m.p.set(u,Math.max(3.83,surfaceY(u,v)+1.05),v);
   }
   m.body.root.rotation.y=Math.PI+Math.atan2(-m.p.x,3.7-m.p.z);
 }
}
function previewOpening(){
 spawn('brute',0,firstRaid[0][3],true);
 previewFlanks();
}
function foeReach(m){
 if(m.approach?.kind==='air')return player().floor>1?14.2:10.8;
 return m.type==='wisp'?5.4:1.62;
}
function rangedFoe(m){return m.approach?.kind==='air'||m.type==='wisp'}
function foeCanHit(m,h){
 const r=m.approach;
 if(r?.kind==='roof'&&m.cursor>=r.lengths[1]&&m.cursor<r.lengths[2])return false;
 if(!rangedFoe(m)&&Math.abs(m.p.y-h.p.y)>1.13)return false;
 if(r?.kind==='air'&&h!==player()){
   const hero=player();
   if(!hero.dead&&hero.floor>1&&dist(hero.p,m.p)<foeReach(m)&&clearLine(mid(m),mid(hero)))return false;
 }
 return clearLine(mid(m),mid(h));
}
