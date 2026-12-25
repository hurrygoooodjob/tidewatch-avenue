// Rehearsal runs on the normal combat clock. The three landmarks are computed from
// release time, current rifle position and the first actual collision on the lane.
const timing={prepare:1.05,draw:.25,speed:18,charge:1,beamRange:35};
let drill=null,practiceOrigin=null;
// Practice has its own targets and clock events. Switching between the two
// drills or trying again must not replace the original starting positions.
function beginPractice(mode){
 const origin=practiceOrigin||captureDeployment();
 selectEpisode(1);leaveAtlas();
 practiceOrigin=origin;
 if(mode==='dodge'){
   active=origin.active;setupBar(active);
   dodgePractice={score:0,next:g.t+1.1};
 }
 center();
 try{
   const u=new URL(location.href);u.searchParams.delete('perch');u.searchParams.set('training',mode);
   history.replaceState(null,'',u);
 }catch{}
}
function exitPractice(){
 if(!practiceOrigin||g.running||paused)return false;
 restoreDeployment(practiceOrigin);
 return true;
}
function retryPractice(){
 if(g.running||paused)return;
 if(dodgePractice)beginPractice('dodge');else if(drill)repeatCombo();
}
function clearShot(){
 musicPressure.reset();systemAudio.reset();
 pickedUnit=null;practiceOrigin=null;
 if(typeof clearInputs==='function')clearInputs();
 resetHunt();
 // The atlas skips per-target UI updates. Clear the previous encounter's
 // final frame before switching to it, including warnings from a lost wave.
 for(const id of ['call','frostcue','rangeNote','breachAlert']){
   const node=byId(id);if(node)node.hidden=true;
 }
 setText(byId('hint'),'');byId('hit').style.opacity='0';byId('shade').style.boxShadow='';
 setText(byId('again'),'冰光练习');setText(byId('drillDodge'),'闪避练习');
 byId('reticle').classList.remove('locked','remote');
 cancelSight();resetThreats();feedback.reset();clearRockets();devices.reset(episode);atmosphere.event('reset');
 if(carrier)scene.remove(carrier.root);encounter=null;g.priority=null;
 for(const m of mobs)removeMob(m);
 mobs.length=pending.length=actives.length=floaters.length=0;
 tracers.step(1);magic.clear();melee.clear();tickShells(true);
 for(const h of team){
   resetAir(h);h.cds.fill(0);h.p.copy(h.home);h.floor=h.home.y;h.shotPulse=h.guard=h.shield=h.atk=h.lock=h.pose=h.walk=h.dir=0;
   h.charge=h.zone=h.leap=h.queued=h.pendingSeed=null;h.pace=0;h.previewDoor=false;
 }
 g.until=g.kills=g.assists=g.combos=g.interrupts=0;g.ice=g.launched=null;travel=chase=null;mouseDown=topView=false;hitUntil=redUntil=0;
 Object.assign(stats,{perfect:0,casts:[0,0,0,0],shots:0,trigger:0,hits:0,tower:0,freezes:0,changes:0});
}
function repeatCombo(){
 if(g.running||paused)return;
 beginPractice('combo');
 const m=mobs[0],archer=team[1];
 archer.dir=Math.atan2(m.p.x-archer.p.x,archer.p.z-m.p.z);
 const fireAt=g.t+.45+timing.prepare;
 drill={start:g.t,m,fireAt,freezeAt:null,beamAt:null,connected:false,result:'',hold:false};
 g.ice={m,at:fireAt};
 later(fireAt-g.t,()=>{
   if(!drill)return;
   const ok=cast(archer,3,{p:mid(m)});
   g.ice=null;
   if(ok)g.launched={m,until:g.t+1.5,releaseAt:g.t+timing.draw};
 });
 syncPractice();
}
function contactDistance(from,to,m,radius,which){
 if(m.type!=='boss')return sphereHit(from,to,mid(m),radius+.42);
 let first=sphereHit(from,to,mid(m),radius+1.05);
 if(which)which.part=2;
 if(!encounter||encounter.s.phase!==1)return first;
 for(let i=0;i<2;i++){
   if(!encounter.arms[i])continue;
   const d=sphereHit(from,to,partPos(m,i),radius+.71);
   if(d<first){first=d;if(which)which.part=i}
 }
 return first;
}
// Exact first contact along the current 3D segment, in metres. A projectile
// crossing in front of an upper lane must not hit the machine below it.
function sphereHit(from,to,center,limit){
 const dx=to.x-from.x,dy=to.y-from.y,dz=to.z-from.z,d=Math.hypot(dx,dy,dz);
 if(d<1e-6)return Infinity;
 const mx=center.x-from.x,my=center.y-from.y,mz=center.z-from.z;
 const depth=(mx*dx+my*dy+mz*dz)/d;
 const disc=limit*limit-(mx*mx+my*my+mz*mz-depth*depth);
 if(disc<0)return Infinity;
 const root=Math.sqrt(disc),entry=Math.max(0,depth-root);
 if(depth+root<0||entry>d+.001)return Infinity;
 const point=from.clone().lerp(to,Math.min(1,entry/d));
 return clearLine(point,center)?entry:Infinity;
}
function cueTime(mark){
 if(mark.m.freeze>0)return 0;
 if(mark.hitAt!=null)return mark.hitAt-g.t;
 const archer=team.find(h=>h.job===1);if(!archer)return Infinity;
 const {a:arrowStart,b:goal}=shotAxis(archer,mid(mark.m),35);
 return (mark.releaseAt??(mark.at+timing.draw))-g.t+contactDistance(arrowStart,goal,mark.m,.84)/timing.speed;
}
function finishDrill(){
 if(!drill||drill.result)return;
 const d=drill;
 if(d.beamAt!==null&&d.freezeAt!==null){
   const diff=d.beamAt-d.freezeAt;
   if(!d.connected)d.result='光束偏离目标  ·  对准冰晶中心';
   else if(diff<0)d.result='早了 '+(-diff).toFixed(2)+' 秒  ·  稍晚按 R';
   else if(d.combo)d.result='冰光连携  ·  冻结后 '+diff.toFixed(2)+' 秒命中';
   else d.result='冻结已结束  ·  提前按 R';
 }else if(d.freezeAt!==null&&g.t-d.freezeAt>2.12&&!team[0].charge)d.result='错过冻结  ·  看到提示就按 R';
 else if(g.t-d.start>6)d.result='冷冻弹未接上  ·  再试一次';
}
function syncPractice(){
 const training=!!drill,waiting=training&&!drill.result;
 document.body.classList.toggle('training',training);
 byId('intro').hidden=g.running||waiting;
 setText(byId('again'),training?'再试一次':'冰光练习');
 const roomTip=!g.running&&walking()&&doorRoom(player())?(roomAt(player().p)?'WASD 走动  ·  移动鼠标转向':'WASD 走动  ·  移动鼠标环顾  ·  L 上楼'):'';
 setText(byId('mapHelp'),training?'T 重试  ·  B 返回部署':roomTip?roomTip:episode>1?chapter().tip:active===1?'瞄准红眼  ·  '+skillKey(3)+' 发射冷冻弹  ·  按 1 切回星灯':active===2?'向前逼近  ·  空格起跳后左键重击':'等准星提示变亮  ·  '+(pressCast?'按下':'松开')+' '+skillKey(3)+' 接住冷冻弹');
 if(training){
   setText(byId('wave'),'冰光练习');
   if(drill.result){setText(byId('call'),drill.result.replace('按 R','按 '+combatKey(3)));byId('call').hidden=false;setText(byId('hint'),'')}
   else if(!team[0].charge){
     let note=pressCast||primed?'瞄准中央红眼  ·  等待冷冻弹':'按住 R 瞄准红眼  ·  等待冷冻弹';
     if(drill.beamAt!==null)note='正在等待冷冻弹命中';
     else if(drill.freezeAt!==null)note=drill.m.freeze>timing.charge?'已冻结  ·  现在按 R':'冻结将结束';
     else if((g.ice||g.launched)&&cueTime(g.ice||g.launched)<=.91)note='现在按 R  ·  光束蓄力一秒';
     setText(byId('call'),note.replace(' R',' '+combatKey(3)));byId('call').hidden=false;
   }
 }
}
function freezeVfx(m,seconds){
 const crystal=new T.Group();scene.add(crystal);crystal.position.copy(m.p);
 const a=new T.InstancedMesh(frostShape,frostTint,9);
 const obj=new T.Object3D();
 for(let i=0;i<9;i++){
   const angle=(i+.4)*Math.PI*2/9,ht=(.72+.24*Math.cos(i*4))*(m.type==='boss'?1.6:1);
   obj.position.set(.75*Math.sin(angle),ht*.71,.75*Math.cos(angle));
   obj.scale.set(.19,ht,.22);obj.rotation.set(.22*Math.cos(angle),angle,-.23*Math.sin(angle));
   obj.updateMatrix();a.setMatrixAt(i,obj.matrix);
 }
 crystal.add(a);
 const lamp=glow(crystal,0,.6,0,0x47c7ff,3.6,.48);
 shells.push({m,crystal,a,lamp,start:g.t,seconds});
}
function tickShells(clear=false){
 for(let i=shells.length-1;i>=0;i--){
   const s=shells[i],age=g.t-s.start;
   if(clear||age>=s.seconds||s.m.dead){
     scene.remove(s.crystal);s.a.dispose();s.lamp.material.dispose();shells.splice(i,1);
   }else {s.crystal.position.copy(s.m.p);s.crystal.scale.setScalar(Math.max(.01,Math.min(1,age*8,(s.seconds-age)*6)))}
 }
}
const shells=[],frostShape=new THREE.OctahedronGeometry(1),frostTint=new THREE.MeshPhongMaterial({color:0x92e5ff,emissive:0x105688,flatShading:true,transparent:true,opacity:.68,depthWrite:false});

