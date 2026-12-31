// Open-house controls and optional follow-the-stairs assistance. The guide
// issues ordinary walk inputs. Any directional input immediately takes over.
function doorPoint(r,offset=0){
 const p=r.at(0,r.base,r.D/2+offset);
 if(offset>0)p.y=terrainY(episode,p.x,p.z);
 return p;
}
function landingSpot(r,i){
 // Stand within the clear landing in front of both staircases. The
 // lower firing line must clear the sill at a downward angle too.
 const windowLanding=i===1&&r.flights.length===2;
 return r.at(0,r.levels[i],windowLanding?r.D/2-.68:0);
}
function sillBlocksShot(h,m){
 const r=roomAt(h.p);
 if(!r||r.flights.length!==2||Math.abs(h.p.y-r.levels[1])>.04)return false;
 const from=chest(h),target=mid(m);
 if(target.y>=from.y)return false;
 const fraction=roomClip(r,from,target,1);
 if(fraction>=1||!clearLine(eyePos(),target))return false;
 // Only identify the player's own sill. Targets behind a partition,
 // a window post or another building need a different line of fire.
 const hit=from.lerp(target,fraction),{u,v}=r.local(hit);
 return r.windows.some(win=>{
   if(win.i!==1||hit.y>win.lo+.001)return false;
   const side=win.face==='left'||win.face==='right';
   const sign=win.face==='front'||win.face==='right'?1:-1;
   return Math.abs(side?v:u)<win.half&&sign*(side?u:v)>=(side?r.W:r.D)*.5-.181;
 });
}
function doorRoom(h){
 const d=deckAt(h.p.x,h.p.z);
 if(d)return d.room||null;
 let choice=null,best=Infinity;
 for(const o of decks()){
   const r=o.room;if(!r)continue;
   const {u,v}=r.local(h.p);
   const cost=Math.hypot(u,Math.abs(v)-r.D/2);
   if(cost<best&&Math.abs(u)<1.96&&Math.abs(v)>r.D/2&&Math.abs(v)<r.D/2+4.25&&Math.abs(h.p.y-r.base)<1.4){best=cost;choice=r}
 }
 return choice;
}
function turnOut(r,h){
 const target=r.at(0,h.p.y+.8,r.D/2+6.2);
 let score=Infinity,chosen;
 for(const m of mobs){
   if(!canTarget(h,m))continue;
   const q=r.local(m.p);
   if(q.v<r.D/2)continue;
   // Use the real opening formation as the preview target when it is
   // visible through this window. Keep the practice fallback for side lanes.
   const lead=!g.running&&m===mobs[0]&&m.dummy&&m.type!=='boss'&&
     q.v-r.local(h.p).v>dist(h.p,m.p)*.5&&clearLine(eyePos(),mid(m));
   const cost=Math.abs(q.u)+dist(h.p,m.p)*.09-(lead?200:m.rangeDummy?100:0);
   if(cost<score){chosen=m;score=cost}
 }
 pointAt(chosen?mid(chosen):target);cameraAt();
}
function sightDummy(r){
 if(g.running||r.flights.length<2)return;
 for(const m of mobs)if(m.rangeDummy)removeMob(m);
 const origin=landingSpot(r,1);origin.y+=1.39;
 for(const rooftop of [false,true])for(const len of [9,10.5,12.5,7.4,6.2,15,5.2,4.4,3.6,3,17,19])for(const u of [0,-1.45,1.45,-2.4,2.4,-3.85,3.85]){
   const q=r.at(u,0,r.D*.5+len);
   if(rooftop){
     const d=deckAt(q.x,q.z);
     if(!d||d===r.d||dist(q,onDeck(d,q.x,q.z,.82))>.01)continue;
   }else if(!siegeGraph(episode,true).open(q.x,q.z))continue;
   q.y=surfaceY(q.x,q.z)+1.18;
   if(!clearLine(origin.clone().setY(origin.y+.29),q))continue;
   if(!clearLine(origin,q)||mobs.some(m=>!m.dead&&dist(m.p,q)<1.45))continue;
   const m=spawn('brute',q.x,q.z,true);
   m.p.copy(q);m.p.y-=1.18;m.rangeDummy=true;
   m.body.root.rotation.y=Math.atan2(q.x-origin.x,q.z-origin.z);return;
 }
}
function streetArrival(r){
 for(let n=3.54;n>=.3;n-=.23){
   const p=doorPoint(r,n);
   if(!siegeGraph(episode,true).open(p.x,p.z)||doorRoom({p})!==r)continue;
   let ok=true;
   for(let q=.3;q<n;q+=.18){
     const a=doorPoint(r,q);
     if(deckAt(a.x,a.z)||dist(a,relay.tower)<2.14||middleWave()&&Math.abs(a.z-postZ[episode])<.97&&Math.abs(Math.abs(a.x)-3.08)<.98){ok=false;break}
   }
   if(ok)return p;
 }
 return doorPoint(r,.57);
}
// The workshop's public partition hides its repair bay from the lobby.
// Place the visitor on the open landing inside that bay. Use the console
// aisle in the control tower, with a straight walk back to the main hall.
function hallArrival(r){
 if(r.d.name==='主控塔')return r.at(-1.24,r.base,.04);
 if(r.kind==='workshop')return r.at(r.mirror?.97:-.97,r.base,-r.D*.5+.43);
 return r.at(0,r.base,r.run+.35);
}
function visitBuilding(mode,r){
 if(g.running||paused||drill||dodgePractice||!r)return;
 if(!['entry','hall','window'].includes(mode))mode='entry';
 if(mode==='window'&&r.flights.length<2)r=featureRoom();
 leaveAtlas();cancelSight();resetHunt();
 for(const m of mobs)if(m.hunt||m.rangeDummy)removeMob(m);
 const h=player();
 const p=mode==='window'?landingSpot(r,1):mode==='hall'?hallArrival(r):streetArrival(r);
 resetAir(h);resetRoll(h);stopAutoTravel(h);h.leap=h.charge=null;h.previewDoor=mode==='entry';
 h.p.copy(p);h.home.copy(p);h.floor=p.y;h.dir=r.rot;
 sightDummy(r);
 if(mode==='window')turnOut(r,h);
 else if(mode==='hall'){
   const item=r.furnishings[0];
   const look=r.kind==='library'?r.furnishings.find(m=>!m.i&&m.type===item.type&&m.v>0)||item:item;
   const bay=r.kind==='workshop'||r.d.name==='主控塔';
   const aimU=look.u+(bay?0:r.mirror?-.12:.29)*Math.min(1,Math.abs(look.u));
   pointAt(r.at(aimU,r.base+(bay?.94:Math.min(1.13,look.height*.51+.34)),look.v-(bay?0:.25)));cameraAt();
 }else{pointAt(r.at(0,r.base+1.39,-r.D/2));cameraAt()}
 syncPerchLink(null,mode,r.d);
 sfx('switch',null,.4);
}
function lookInside(){
 const h=player(),r=roomAt(h.p);
 if(!r)return false;
 const dog=mobs.filter(m=>m.hunt&&canTarget(h,m)).sort((a,b)=>Number(!!b.wind)-Number(!!a.wind)||h.p.distanceTo(a.p)-h.p.distanceTo(b.p))[0];
 const target=dog||nearest(h.p,48,true,h);
 if(target){pointAt(mid(target));cameraAt()}
 else turnOut(r,h);
 return true;
}
function startTrip(up){
 if(paused||topView||drill||dodgePractice||g.ending)return;
 if(inAtlas()){
   if(!up)return;
   visitBuilding('entry',featureRoom());
 }
 const h=player(),r=doorRoom(h);
 if(h.dead||h.jump||h.leap||h.roll)return;
 if(!r){say('靠近门口或楼顶梯口再按 L / K');return}
 const {u,v}=r.local(h.p),Z=r.D/2;
 const f0=stairAt(r,h.p),i=floorRoom(r,h.p);
 const f=f0||r.flights[up?i:i-1];
 const dest=f?f.i+(up?1:0):-1;
 if(!f&&up){say('已在楼顶  ·  按 J 跳到邻楼');return}
 if(!f&&Math.abs(v)>Z)return;
 const path=[];
 function add(x,z){path.push([x,z])}
 const edge=r.run+.39;
 if(Math.abs(v)>Z){const side=Math.sign(v);add(0,side*Math.max(Z+.24,Math.abs(v)));add(0,side*edge)}
 if(f){
   const a=Math.sign(up?f.from:f.to),b=-a;
   if(!f0){
     // Walk across the landing before changing staircases.
     if(Math.abs(u)>.05&&Math.abs(v)<Z)add(0,v);
     add(0,a*edge);add(f.u,a*edge);
   }
   add(f.u,b*edge);add(0,b*edge);
   const end=r.local(landingSpot(r,dest));
   add(0,end.v);
 }else{
   add(0,v);add(0,(v<-.2?-1:1)*(Z+1.4));
 }
 if(!g.running&&up&&dest===1&&r.flights.length>1)sightDummy(r);
 h.stairTrip={path,r,dest,time:0};travel=chase=null;cancelSight();
}
function guideTrip(h,dt){
 const trip=h.stairTrip,{path,r,dest}=trip;
 if(trip.time>21){h.stairTrip=null;say('请走近楼梯再试');return}
 trip.time+=dt;
 while(path.length){
   const [u,v]=path[0],goal=r.at(u,h.p.y,v);
   const endOfStair=r.flights.some(f=>Math.abs(f.u-u)<.01&&Math.abs(r.local(h.p).u-f.u)<r.sw/2);
   const to=!stairAt(r,h.p)&&roomAt(h.p)&&!endOfStair?roomWay(r,floorRoom(r,h.p),h.p,goal):goal;
   const delta=to.clone().sub(h.p).setY(0),n=delta.length();
   if(n<.009&&dist(h.p,goal)<.011){path.shift();continue}
   if(n<.00001)return;
   const incline=stairAt(r,h.p),slope=incline?(incline.high-incline.low)/(r.run*2):0;
   const pace=Math.min(n,dt*3.7/Math.hypot(1,slope));
   h.p.addScaledVector(delta,pace/n);h.walk=1;
   if(!trip.manualLook&&!primed&&!mouseDown&&!h.charge){
     const target=Math.atan2(delta.x,-delta.z),q=1-Math.exp(-dt*8.6);
     yaw+=Math.atan2(Math.sin(target-yaw),Math.cos(target-yaw))*q;
     pitch+=((incline?(dest===incline.i?-.42:.12):-.13)-pitch)*q;focus=null;
   }
   return;
 }
 h.stairTrip=null;
 if(trip.manualLook)cameraAt();
 else if(dest===1&&r.flights.length===2)turnOut(r,h);
 else if(dest===0){pointAt(r.at(0,r.base+1.27,r.D));cameraAt()}
 else center();
 if(!g.running){
   if(dest===r.flights.length)syncPerchLink(r.d);
   else if(dest<0)syncPerchLink(null);
   else syncPerchLink(null,dest?'window':'hall',r.d);
 }
 sfx('land',null,.45);
}
function refreshHouseUI(h,d,bird){
 const r=bird?null:doorRoom(h),indoors=!bird&&roomAt(h.p),valid=r&&!h.jump&&!h.dead&&!drill&&!dodgePractice;
 const i=valid?floorRoom(r,h.p):-1;
 const byDoor=valid&&!d,stair=valid&&stairAt(r,h.p);
 const open=valid&&!byDoor;
 const selected=bird?featureRoom():r||featureRoom();
 byId('visit').hidden=g.running;
 const visitMode=bird||!r||selected!==r;
 const option=indoors&&!h.stairTrip&&valid?vaultOption(h):null;
 byId('vault').hidden=!option;
 if(option)setText(byId('vault'),option.roof?'空格 ↗ '+option.roof.name:'空格 ↗ 翻窗');
 if(!bird&&indoors&&!topView&&!h.jump)drawInteriorMap(r,h,floorRoom(r,h.p));
 setText(byId('doorView'),visitMode?'楼前入口':'门前');
 setText(byId('windowView'),'二楼窗边');
 for(const [id,pressed] of [['doorView',!!byDoor],['hallView',!!indoors&&i===0&&!stair],['windowView',!!indoors&&i===1&&!stair]]){
   const opt=byId(id);
   if(opt.getAttribute('aria-pressed')!==String(pressed))opt.setAttribute('aria-pressed',String(pressed));
 }
 byId('windowView').hidden=selected.flights.length<2;
 byId('floors').hidden=!valid;
 byId('upstairs').hidden=!valid||i===r?.flights.length&&!stair;
 byId('downstairs').hidden=!open;
 byId('lure').hidden=!open||g.running;
 if(!valid)return;
 setText(byId('upstairs'),(phoneMode?'':'L ')+(i===0&&r.flights.length===2?'上二楼':'上屋顶'));
 setText(byId('downstairs'),(phoneMode?'':'K ')+(i||stair?'下楼':'出门'));
 if(byDoor||indoors||stair){
   setText(byId('altitude'),r.d.name+' · '+(byDoor?r.local(h.p).v<0?'后门':'门前':stair?'楼梯':i?'二楼':'一楼'));
   setText(byId('highHint'),h.p.y.toFixed(1)+' m');
   byId('linkJump').hidden=true;
 }
}
function initRoomUI(){
 const choice=()=>inAtlas()?featureRoom():doorRoom(player())||featureRoom();
 for(const [id,fn] of [['doorView',()=>visitBuilding('entry',choice())],['hallView',()=>visitBuilding('hall',choice())],['windowView',()=>visitBuilding('window',choice())],['vault',()=>startJump()],['upstairs',()=>startTrip(true)],['downstairs',()=>startTrip(false)],['lure',tryHunter]]){
   byId(id).onclick=e=>{e.currentTarget.blur();fn()};
 }
}

// Entrance faces the lower edge of this plan. Cutouts match the floor's
// open doors/windows. Amber steps, the cone and red chevrons give bearings.
function drawInteriorMap(r,h,i){
 const box=radarBox(true);
 if(!box||!r.rooms[i])return;
 const {x,y,s}=box,unit=(s-20)/Math.max(r.W,r.D);
 ctx.save();
 mapPlate(x,y,s,s+12);
 ctx.translate(x+s/2,y+14);
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fcdfab';
 ctx.font='13px FusionHUD,sans-serif';ctx.fillText((i+1)+'F  '+r.rooms[i].title,0,0);
 ctx.translate(0,s*.5-3);ctx.scale(unit,unit);
 const U=r.W/2,Z=r.D/2;
 ctx.fillStyle='#1534489c';ctx.fillRect(-U,-Z,r.W,r.D);
 for(const p of r.solids){
   if(p.level!==i||!['partition','wall','fitting'].includes(p.part)||p.b>r.levels[i]+1.68||p.t<r.levels[i]+.67&&p.part==='wall')continue;
   ctx.fillStyle=p.part==='wall'?'#f6dab4':p.part==='fitting'?'#6489a0':'#e3ac72';
   ctx.fillRect(p.u0,p.v0,p.u1-p.u0,p.v1-p.v0);
 }
 for(const f of r.flights)if(i===f.i||i===f.i+1){
   ctx.fillStyle=f.i===i?'#edbb64':'#6d909d';
   for(let n=0;n<7;n++)ctx.fillRect(f.u-r.sw*.4,-r.run+2*n*r.run/7,r.sw*.8,r.run/6);
 }
 for(const sign of [-1,1]){
   ctx.fillStyle=i?'#78e1ff':sign>0?'#56ebce':'#ff9855';
   ctx.fillRect(-r.door,sign*Z-.092,r.door*2,.184);
 }
 for(const m of mobs)if(!m.dead&&m.hunt?.r===r){
   const p=r.local(m.p);
   const u=clamp(p.u,-U-.29,U+.29),v=clamp(p.v,-Z-.29,Z+.29);
   ctx.fillStyle='#ff625a';ctx.strokeStyle='#491321';ctx.lineWidth=1/unit;
   ctx.beginPath();ctx.arc(u,v,4/unit,0,2*Math.PI);ctx.fill();ctx.stroke();
 }
 const p=r.local(h.p);
 ctx.translate(p.u,p.v);ctx.rotate(yaw+r.rot);
 ctx.scale(1/unit,1/unit);
 ctx.fillStyle='#9affef55';ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,24,-2.11,-1.03);ctx.fill();
 ctx.fillStyle='#adfff4';ctx.strokeStyle='#052c38';ctx.lineWidth=1.2;
 ctx.beginPath();ctx.moveTo(0,-7);ctx.lineTo(5,5);ctx.lineTo(0,2);ctx.lineTo(-5,5);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.restore();
}
