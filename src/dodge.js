// Windups lock a point in the world. A perfect dodge requires a live attack aimed at the roller.
const rollTime=.4,rollCooldown=1.65,perfectTime=.24,guardTime=.30,retaliateTime=2.5;
let dodgePractice=null;
const windups=[];
function resetRoll(h){
 h.roll=null;h.rollAt=0;h.furyUntil=0;h.evadeText='';h.evadeUntil=0;
}
function resetThreats(){
 dodgePractice=null;windups.length=0;
 dangerRing.visible=false;
 for(const h of roster)resetRoll(h);
 byId('dangerGauge').hidden=byId('reward').hidden=true;
}
function readAxis(){
 if(typeof touchAxis!=='undefined'&&touchAxis)return touchAxis;
 const keys=walking();
 const x=Number(!!(keys?held.KeyD:held.ArrowRight))-Number(!!(keys?held.KeyA:held.ArrowLeft));
 const f=Number(!!(held.touch||(keys?held.KeyW:held.ArrowUp)))-Number(!!(keys?held.KeyS:held.ArrowDown));
 return {x,f};
}
function rollNow(){
 if(paused||topView||!team.length||g.ending)return;
 const h=player();
 if(h.dead||h.roll||h.leap||h.jump||h.charge||h.rollAt>g.t)return;
 let {x,f}=readAxis();
 // With no movement held, sidestep toward the open half of the road.
 if(!x&&!f)x=h.p.x*Math.cos(yaw)>0?-1:1;
 const n=Math.hypot(x,f);x/=n;f/=n;
 const dx=x*Math.cos(yaw)+f*Math.sin(yaw),dz=x*Math.sin(yaw)-f*Math.cos(yaw);
 sfx('roll');h.roll={phase:0,x,z:-f,dx,dz,origin:h.p.clone(),at:g.t,perfect:false};
 h.rollAt=g.t+rollCooldown;travel=chase=null;
 h.stairTrip=null;h.queued=null;h.dir=yaw;h.walk=0;h.pose=0;
 for(const w of windups){
   if(w.h===h&&w.at>=g.t&&insideThreat(w,h))w.escape=h.roll;
 }
}
function stepRoll(h,dt){
 const r=h.roll;
 r.phase=Math.min(1,r.phase+dt/rollTime);
 const d=2.56*(.5-.5*Math.cos(Math.PI*r.phase));
 h.p.x=r.origin.x+d*r.dx;h.p.z=r.origin.z+d*r.dz;
 bound(h.p,r.origin);
 if(r.phase>=.99999){h.roll=null;h.land=.73}
}
function dodgeMessage(h,msg,seconds=1.05){
 h.evadeText=msg;h.evadeUntil=g.t+seconds;
}
function insideThreat(w,h){
 return dist(w.pos,h.p)<=w.radius&&Math.abs(h.p.y-w.pos.y)<=1.25;
}
function prepareHit(m,h,practice=false){
 const time=practice?1.08:rangedFoe(m)?.84:m.type==='boss'?.87:m.type==='brute'?.74:.6;
 const radius=m.type==='boss'?2.65:m.type==='brute'?1.96:1.44;
 const w={m,h,pos:ground(h.p),at:g.t+time,time,radius,practice};
 if(h===player())sfx('incoming',mid(m),.87);
 windups.push(w);m.wind=w;m.pose=.68;
 if(!practice)m.atk=m.type==='boss'?1.2:1.32;
 return w;
}
function strikeFoe(w){
 const {m,h,pos,practice}=w;
 m.pose=1;
 const from=mid(m),to=pos.clone().add(new V(0,.88,0));
 if(w.ship&&!roomAt(pos)&&!clearLine(from,to)){
   // A carrier cannot fit between the rooftop gun positions. Arc the shot
   // over the edge, rather than letting a straight beam go through a wall.
   const altitude=Math.max(7.7,...decks().map(d=>d.h+1.6));
   const a=from.clone().setY(altitude),b=to.clone().setY(altitude);
   magic.line(from,a,'claw',.21);magic.line(a,b,'claw',.21);magic.line(b,to,'claw',.21);
 }else{
   const impact=clipLine(from,to);
   magic.line(from,impact,w.ship||rangedFoe(m)?'claw':'slash',.21);
   if(impact.distanceTo(to)>.05){magic.burst(impact,'spark',.55);return}
 }
 magic.burst(pos,'claw',1);
 const gap=w.escape?w.at-w.escape.at:Infinity;
 const avoided=gap<=guardTime||h.roll&&g.t-h.roll.at<=guardTime;
 if(gap<=perfectTime+1e-6&&!w.escape.perfect){
   w.escape.perfect=true;
   h.furyUntil=g.t+retaliateTime;h.atk=0;h.rollAt=Math.min(h.rollAt,g.t+.65);
   stats.perfect++;sfx('perfect');
   magic.field(ground(h.p),'ice',1.64,.43);
   dodgeMessage(h,'精准闪避',retaliateTime);
   if(practice)dodgePractice.score++;
   return;
 }
 if(avoided||!insideThreat(w,h)||!clearLine(to,mid(h))){
   if(h.evadeUntil<=g.t)dodgeMessage(h,avoided||w.escape?'闪避成功  ·  再晚一点':'走位避开');
   return;
 }
 if((m.type==='bug'||m.type==='wolf')&&h.jump?.height>.48){
   if(h.id===active)dodgeMessage(h,'跃避  ◆');else textAt(mid(h),'跃避','#a1ffdf');
   return;
 }
 if(practice){
   redUntil=g.t+.14;dodgeMessage(h,phoneMode?'被击中  ·  变金时点闪避':'被击中  ·  金色时按 C',1.32);return;
 }
 if(h===player())sfx(h.shield>0?'shield':'injury',null,.87);
 wound(h,(m.type==='boss'?21:m.type==='brute'?10:5)+g.wave*.8);
}
function tickThreats(){
 if(dodgePractice&&g.t>=dodgePractice.next){
   const m=mobs.find(v=>v.dummy&&!v.dead);
   if(m&&clearLine(mid(m),mid(player()))){prepareHit(m,player(),true);dodgePractice.next=g.t+3.85}
   else{dodgePractice.next=g.t+1;say('回到靶机视野内，或按 H 退出练习',1.1)}
 }
 for(let i=windups.length-1;i>=0;i--){
   const w=windups[i],{m,h}=w;
   const lost=h.dead||m.dead||!w.practice&&!w.ship&&(m.freeze>0||m.lift>0);
   if(!lost&&g.t<w.at-1e-7)continue;
   m.wind=null;windups.splice(i,1);
   if(!lost)strikeFoe(w);
 }
}
function toggleDodge(){
 if(g.running||paused)return;
 if(dodgePractice){exitPractice();return}
 beginPractice('dodge');
}
function makeDangerRing(){
 const root=new T.Group();root.visible=false;scene.add(root);
 const mat=new T.MeshBasicMaterial({transparent:true,opacity:.86,color:0xff7244,side:T.DoubleSide,depthWrite:false});
 for(const [inner,outer] of [[.97,1],[.935,.949],[.93,1]]){
   const part=new T.Mesh(new T.RingGeometry(inner,outer,56),mat);
   part.rotation.x=-Math.PI/2;root.add(part);
 }
 return root;
}
function nextDanger(h){
 let next=null;
 for(const w of windups)if(w.h===h&&(!next||w.at<next.at))next=w;
 return next;
}
function showThreat(){
 const h=player(),w=nextDanger(h);
 const badge=byId('dodgeButton'),wait=h.rollAt-g.t;
 setText(byId('rollTime'),wait>0?wait.toFixed(1):'');
 badge.classList.toggle('tired',wait>0);
 const meter=byId('dangerGauge'),prize=byId('reward');
 dangerRing.visible=!!w;
 meter.hidden=!w||topView;
 if(w){
   const left=Math.max(0,w.at-g.t),t=clamp(left/w.time,0,1);
   const inside=insideThreat(w,h);
   const canRoll=wait<=0&&!h.roll&&!h.leap&&!h.jump&&!h.charge;
   const gold=left<=perfectTime+1e-6&&inside&&canRoll;
   dangerRing.position.copy(w.pos);dangerRing.position.y+=.04;
   const {x,z}=w.pos;
   const flat=deckAt(x,z);
   const sx=flat?0:(terrainY(episode,x+.2,z)-terrainY(episode,x-.2,z))/.4;
   const sz=flat?0:(terrainY(episode,x,z+.2)-terrainY(episode,x,z-.2))/.4;
   dangerRing.quaternion.setFromUnitVectors(new V(0,1,0),new V(-sx,1,-sz).normalize());
   dangerRing.scale.setScalar(w.radius);dangerRing.children[2].scale.setScalar(t);
   dangerRing.children[0].material.color.set(gold?0xffdf65:inside?0xff4636:0x6dffbb);
   meter.classList.toggle('now',gold);meter.classList.toggle('safe',!inside);
   const raid=w.m.approach;
   const rel=w.m.p.clone().sub(h.p);
   const front=rel.x*Math.sin(yaw)-rel.z*Math.cos(yaw),right=rel.x*Math.cos(yaw)+rel.z*Math.sin(yaw);
   const bearing=Math.abs(front)>Math.abs(right)*1.6?(front<0?'后方':'前方'):(right<0?'左侧':'右侧');
   const cue=w.m.hunt?bearing+'追猎犬':raid&&w.m.p.y>1?bearing+(raid.kind==='air'?'空袭':'高台'):'攻击将至';
   setText(byId('dangerText'),!inside?'已离开攻击范围':gold?(phoneMode?'现在闪避':'现在按 C'):h.roll?'翻滚中':!canRoll?'移出红圈':cue+(phoneMode?'  ·  变金闪避':'  ·  变金按 C'));
   byId('dangerClock').style.transform='scaleX('+t+')';
   byId('perfectBand').style.width=100*perfectTime/w.time+'%';
 }
 const burst=h.furyUntil-g.t;
 prize.hidden=topView||!!w||h.dead||!(burst>0||h.evadeUntil>g.t);
 if(!prize.hidden){
   prize.classList.toggle('charged',burst>0);
   setText(prize,burst>0?'精准闪避  ◆  伤害 +50%  '+burst.toFixed(1)+'s':h.evadeText);
 }
}
function dodgeCaption(){
 setText(byId('drillDodge'),dodgePractice?'退出练习':'闪避练习');
 if(!dodgePractice)return;
 setText(byId('wave'),'精准闪避  × '+dodgePractice.score);
 setText(byId('mapHelp'),pressCast?'金色时按 C  ·  施法反击':'按住技能预瞄  ·  金色时按 C  ·  松开反击');
}
