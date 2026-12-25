// Pair the street flanker with a back-door hound. On upper storeys the
// flanker uses a jump jet to reach the ledge, leaving the stairs to its mate.
// Their routes never use the relay's siege cursor.
let huntCount=0,huntReady=0;
function resetHunt(){huntCount=0;huntReady=0}

function hunterEntrance(r,entry='front'){
 const nav=siegeGraph(episode,true),front=r.D*.5,y=r.levels[0];
 const sign=entry==='back'||entry==='window'&&r.service?-1:1;
 function outside(u,v){
   const a=r.at(u,y,sign*(front+v));
   a.y=terrainY(episode,a.x,a.z);
   return a;
 }
 function path(p,anchor){
   const landing=sign*(r.run+.36);
   if(entry==='window'){
     const win=r.windows.find(q=>q.i===1&&q.face===(r.service?'back':'front'));
     if(!win)return null;
     // Keep feet above the sill until the body has passed the inner reveal.
     return [p,anchor,r.at(0,win.lo+.07,sign*(front+.95)),r.at(0,win.lo+.07,sign*(front-.53)),r.at(0,r.levels[1],landing)];
   }
   return [p,anchor,r.at(0,y,sign*front),r.at(0,y,landing)];
 }
 // Follow a clear strip of street, trying both directions along the facade
 // when the doorway faces a narrow alley. Keep away from the relay and posts.
 const anchor=outside(0,1.04);
 // Start along the facade rather than on the tower's main line of fire.
 // Approach from the flank further from the defenders' starting positions.
 const flank=dist(outside(1,1),spawnPoint(0))>dist(outside(-1,1),spawnPoint(0))?1:-1;
 for(const length of [4.5,3.5,2.4,1.5])for(let j=16;j>=0;j--){
   const a=flank*Math.ceil(j/2)*(j%2?-1:1)*Math.PI/16;
   const p=outside(Math.sin(a)*length,1.04+Math.cos(a)*length);
   if(nav.open(p.x,p.z)&&nav.visible(p,anchor))return path(p,anchor);
 }
 // The street graph includes a conservative margin for the largest enemy.
 // A dog can also walk through narrower passages without clipping a corner.
 for(const length of [4.5,3,2,1])for(let j=0;j<=16;j++){
   const a=Math.ceil(j/2)*(j%2?1:-1)*Math.PI/16;
   const p=outside(Math.sin(a)*length,.56+Math.cos(a)*length),q=outside(0,.56);
   let open=true;
   for(let s=0;s<=length+.1;s+=.1){
     const v=q.clone().lerp(p,Math.min(1,s/length));
     if(Math.abs(v.x)>24.55||v.z< -21.55||v.z>28.55||dist(v,relay.tower)<2.38||
        middleWave()&&Math.abs(v.z-postZ[episode])<1.15&&Math.abs(Math.abs(v.x)-3.08)<1.18||
        decks().some(d=>v.x>=d.x0-.41&&v.x<=d.x1+.41&&v.z>=d.z0-.41&&v.z<=d.z1+.41)){
       open=false;break
     }
   }
   if(open)return path(p,q);
 }
 return null;
}

function summonHunter(r,entry='front'){
 if(!r)return null;
 const prior=mobs.find(m=>!m.dead&&m.hunt?.r===r&&m.hunt.entry===entry);
 if(prior)return prior;
 const path=hunterEntrance(r,entry);
 if(!path)return null;
 const p=path[0],m=spawn('wolf',p.x,p.z);
 m.p.copy(p);m.young=true;
 m.hp=m.max=(entry==='back'?76:68)+g.wave*5;m.spd=4.16+.065*g.wave;
 const homeFloor=entry==='window'?1:0;
 m.hunt={r,path,entry,homeFloor,road:0,floor:0,flight:null,announced:false};
 m.body.root.rotation.y=Math.PI+Math.atan2(path[1].x-p.x,path[1].z-p.z);
 magic.burst(mid(m),'claw',.76);
 return m;
}
function deployHunters(r){
 const h=player();
 const high=r.flights.length>1&&(floorRoom(r,h.p)>0||stairAt(r,h.p));
 const first=summonHunter(r,high?'window':r.service?'back':'front');
 const rear=summonHunter(r,r.service?'front':'back');
 if(!first&&!rear)return false;
 if(first&&rear){
   // Leave a short response window between the two directions of attack.
   (high?first:rear).hunt.hold=.48;
 }
 sfx('alarm',(first||rear).p,.56);
 say(high?(r.service?'追猎犬包抄  ·  后窗与前门':'追猎犬包抄  ·  临街窗与后门'):'追猎犬包抄  ·  前门与后门',1.55);
 return true;
}
function tryHunter(){
 const h=player(),r=houseOf(deckAt(h.p.x,h.p.z));
 if(g.running||paused||drill||dodgePractice||h.jump||topView||inAtlas())return;
 if(!r){say('进楼后按 Y 练习包抄',1.25);return}
 if(mobs.some(m=>!m.dead&&m.hunt)){center();return}
 deployHunters(r);
}
function retireHunter(m){
 magic.burst(mid(m),'spark',.62);
 removeMob(m);
}
function callHunters(dt){
 if(!g.running||g.end||g.ending)return;
 // A dog left behind a closed sightline must never hold up the next wave.
 if(episode!==8&&g.sent===(districtRaids[episode]||firstRaid).length&&!mobs.some(m=>!m.dead&&!m.hunt)){
   for(const m of mobs)if(!m.dead&&m.hunt)retireHunter(m);
   return;
 }
 const h=player();
 if(h.dead||h.jump?.to||h.jump?.vault||h.leap||g.t<huntReady||huntCount>=2)return;
 const r=roomAt(h.p);
 if(!r||mobs.some(m=>!m.dead&&m.hunt))return;
 if(deployHunters(r)){huntCount++;huntReady=g.t+14}
}

// Replan from the current position when the target moves across a partition.
// Stair mouths must be approached from the landing, never through a tread.
function hunterHallPoint(r,i,from,u,v){
 const pad=r.run+.36,limit=r.W*.5-.42;
 const dest=r.at(clamp(u,-limit,limit),r.levels[i],clamp(v,-pad,pad));
 return i===r.flights.length?dest:roomWay(r,i,from,dest,.22);
}
function hunterWalk(m,to,speed){
 if(!to)return false;
 const len=m.p.distanceTo(to);
 if(len<.00001)return true;
 m.body.root.rotation.y=Math.PI+Math.atan2(to.x-m.p.x,to.z-m.p.z);
 m.walk=1;m.p.lerp(to,Math.min(1,speed/len));
 return speed>=len;
}
function hunterResident(r,h){
 if(h.dead||h.jump?.to||h.jump?.vault)return false;
 if(roomAt(h.p)===r)return true;
 return deckAt(h.p.x,h.p.z)===r.d&&h.p.y>=r.d.h-.12;
}
function pursueIndoors(m,dt){
 const a=m.hunt;if(!a)return false;
 const {r,path}=a,hero=player();
 // Switching heroes leaves the previous resident a valid target. When the
 // building empties, retrace the exact staircase and doorway in reverse.
 const h=hunterResident(r,hero)?hero:team.find(v=>hunterResident(r,v));
 const pace=dt*m.spd*(m.slow>0?.47:1);
 if(m.wind){m.pose=.6;return true}
 if(h&&a.hold>0){a.hold-=dt;return true}
 if(h&&a.announced&&dist(m.p,h.p)<1.39&&Math.abs(m.p.y-h.p.y)<1.02&&
    clearLine(mid(m),mid(h))&&clearLine(mid(m),ground(h.p).add(new V(0,.88,0)))){
   m.body.root.rotation.y=Math.PI+Math.atan2(h.p.x-m.p.x,h.p.z-m.p.z);
   // Never demand two perfect dodges in the same tell.
   const mate=mobs.find(v=>v!==m&&!v.dead&&v.hunt?.r===r);
   if(m.atk<=0&&(!mate||!mate.wind&&mate.atk<1.02)){
     prepareHit(m,h);
     m.atk=1.88;
   }
   return true;
 }
 if(m.root>0)return true;
 // If the player starts climbing after the pair has spawned, the street
 // flanker doubles back to its launch point instead of queuing on the stair.
 const stairs=h&&stairAt(r,h.p);
 const level=stairs?stairs.i+.5:h?floorRoom(r,h.p):a.homeFloor;
 const reroute=h&&level>0&&r.flights.length>1&&a.entry===(r.service?'back':'front')&&a.floor===0&&!a.flight;
 if(reroute&&a.road<=1){
   const next=hunterEntrance(r,'window');
   if(next){
     a.entry='window';a.homeFloor=1;a.path=next;a.announced=false;
     if(h===hero)say('追猎犬转攻二楼窗户',1.2);
     return true;
   }
 }
 if(a.road<path.length-1){
   // road is a fractional edge index so that turning back mid-segment
   // preserves the hound's exact position.
   if(!h&&a.road<=0){retireHunter(m);return true}
   const entering=!!h&&!reroute;
   const i=entering?Math.floor(a.road):Math.ceil(a.road)-1;
   const d=path[i].distanceTo(path[i+1]);
   const climb=a.entry==='window';
   if(climb&&i===1&&a.road===1){
     sfx('motor',m.p,.7);magic.burst(m.p,'claw',.85);
   }
   const before=a.road;
   a.road=clamp(before+(entering?pace:-pace)/d,i,i+1);
   const t=a.road-i,p=path[i].clone().lerp(path[i+1],t);
   if(i===0||i===1&&!climb){
     // At a sloping rear apron a fixed horizontal step can drop several
     // treads vertically. Spend the stride along the actual terrain curve.
     for(let n=0;n<5;n++){
       p.lerpVectors(path[i],path[i+1],a.road-i);
       p.y=terrainY(episode,p.x,p.z)+(i===1?.045*(a.road-i):0);
       const len=p.distanceTo(m.p);
       if(len<=pace*1.05||n===4)break;
       a.road=before+(a.road-before)*pace/len;
     }
   }
   else if(climb&&i===1){
     const l=r.local(p);
     p.copy(r.at(l.u,p.y,l.v+(r.service?-.14:.14)*Math.sin(Math.PI*t)));
   }else if(climb&&i===2)p.y+=.14*Math.sin(Math.PI*t);
   if(climb&&i===1)m.pose=.24;
   hunterWalk(m,p,Infinity);
   if(climb&&i===1)m.body.root.rotation.y=r.rot+(r.service?Math.PI:0);
   if(a.road===path.length-1&&!a.announced){
     a.announced=true;a.floor=a.homeFloor;sfx('motor',m.p,.48);
     if(h===hero)say('追猎犬已进楼  ·  '+(climb?'二楼窗边':a.entry==='back'?'后门':'正门'),1.2);
   }
   return true;
 }
 const returning=!h||reroute,home=path[path.length-1];
 const target=r.local(returning?home:h.p);
 if(a.flight){
   const f=a.flight,up=level>f.i,following=stairs===f;
   const goal=following?clamp(target.v,-r.run,r.run):(up?f.to:f.from)*(1+.36/r.run);
   const v=r.local(m.p).v;
   const incline=Math.hypot(1,(f.high-f.low)/(f.to-f.from));
   const next=v+clamp(goal-v,-pace/incline,pace/incline);
   const t=clamp((next-f.from)/(f.to-f.from),0,1);
   hunterWalk(m,r.at(f.u,f.low+t*(f.high-f.low),next),Infinity);
   if(!following&&Math.abs(next-goal)<.001){
     a.floor=f.i+(up?1:0);a.flight=null;
     if(h===hero){
       sfx('motor',m.p,.42);
       if(a.floor===level)say('追猎犬上来了  ·  按 F 迎击',1.6);
     }
   }
   return true;
 }
 const i=a.floor;
 if(!reroute&&i!==level){
   const up=level>i,f=r.flights[up?i:i-1];
   const v=(up?f.from:f.to)*(1+.36/r.run);
   const point=hunterHallPoint(r,i,m.p,f.u,v);
   if(hunterWalk(m,point,pace)&&dist(m.p,r.at(f.u,r.levels[i],v))<.001)a.flight=f;
 }else{
   const point=hunterHallPoint(r,i,m.p,target.u,target.v);
   if(hunterWalk(m,point,pace)&&returning&&dist(m.p,home)<.001){
     a.road-=.00001;a.announced=false;
   }
 }
 return true;
}
