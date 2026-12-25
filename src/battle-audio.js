// Player-relative perspective. The obstacle test runs at sound onset,
// using the same solids as gunfire, not once per emitter per frame.
function muffledAt(pos){
 const target=new V(pos.x,pos.y+.69,pos.z);
 return !clearLine(cam.position,target);
}
const musicPressure=measureBattle();
let nextAudibleStep=0;
function hearBattle(){
 const h=player(),where=inAtlas()?'atlas':roomAt(h.p)?'room':deckAt(h.p.x,h.p.z)?'roof':'street';
 systemAudio.listen(cam.position,yaw,episode,where,eye,g.t,muffledAt);
 if(!paused&&!g.end&&!g.ending){
   systemAudio.music(musicPressure.sample(episode,g.t,g.running,mobs,h,threatDistance,
     g.life,g.kills,g.rockets?.length||0,encounter));
 }
 if(paused||g.end||(!g.running&&!onDrill()&&!huntCount)||!mixLevel||g.t<nextAudibleStep)return;
 nextAudibleStep=g.t+.075;
 // Limit simultaneous onsets and prefer the nearest moving threats.
 let closest=null,next=null,first=Infinity,second=Infinity;
 for(const m of mobs){
   if(m.dead||m.dummy||m.cloaked||m.freeze>0||m.lift>0||m.wind||g.t<m.nextSound)continue;
   const boss=m.type==='boss';
   if(!m.walk&&!boss)continue;
   const d=h.p.distanceToSquared(m.p);
   if(d>(boss?900:196))continue;
   if(d<first){next=closest;second=first;first=d;closest=m}
   else if(d<second){second=d;next=m}
 }
 if(closest)enemyFoot(closest,1);
 if(next)enemyFoot(next,.68);
}
function enemyFoot(m,level){
 const boss=m.type==='boss',flying=m.type==='wisp'||m.type==='manta'||m.approach?.kind==='air';
 const armor=m.type==='brute'||m.type==='bastion'||m.type==='mortar'||m.type==='hive';
 const step=boss?'turbine':flying?'rotor':armor?'tread':'claws';
 const interval=boss?1.1:flying?.69:armor?.58:m.type==='wolf'?.31:.42;
 m.nextSound=g.t+interval*(.93+.14*Math.random())/(m.boost?1.48:1);
 sfx(step,m.p,(boss?1.14:m.hunt?.95:flying?.72:armor?.79:.63)*level);
}
