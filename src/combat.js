function fromHand(h){
 const first=h.id===active&&eye&&!topView;
 const tip=first?h.hands.tip:h.body.tip;
 const v=tip.getWorldPosition(new V());
 return v;
}
function segment(a,b,p){
 const dx=b.x-a.x,dz=b.z-a.z;
 const l=clamp(((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz||1),0,1);
 return Math.hypot(p.x-a.x-l*dx,p.z-a.z-l*dz);
}
function ray(h,p,range,ang=0){
 const dx=p.x-h.p.x,dz=p.z-h.p.z;
 const a=(Math.hypot(dx,dz)<.05?h.id===active?yaw:h.dir:Math.atan2(dx,-dz))+ang;
 return new V(h.p.x+range*Math.sin(a),h.p.y,h.p.z-range*Math.cos(a));
}
// World-space fire control. Navigation and the HUD still use horizontal metres.
function chest(h){return h.p.clone().setY(h.p.y+(roomAt(h.p)?1.39:1.16))}
function muzzle(h){
 const hand=fromHand(h),body=chest(h);
 // A gun sticking into a wall must not let its owner shoot from the other side.
 return clearLine(body,hand)?hand:body;
}
function canTarget(h,m){
 return !!m&&!m.dead&&clearLine(chest(h),mid(m));
}
function shotAxis(h,p,range,ang=0,a=muzzle(h)){
 const dir=p.clone().sub(a);
 if(dir.lengthSq()<.0001)dir.set(Math.sin(h.dir),0,-Math.cos(h.dir));
 const dx=dir.x,dz=dir.z;
 dir.x=dx*Math.cos(ang)-dz*Math.sin(ang);
 dir.z=dz*Math.cos(ang)+dx*Math.sin(ang);
 // Preserve the flat range on gentle gradients, cap steep up/down shots.
 const limit=range/Math.max(Math.hypot(dx,dz),dir.length()*.75);
 return {a,b:clipLine(a,a.clone().addScaledVector(dir,limit))};
}
function lineDistance(a,b,p,limit){
 const d=b.clone().sub(a);
 const t=clamp(p.clone().sub(a).dot(d)/(d.lengthSq()||1),0,1);
 const q=d.multiplyScalar(t).add(a),miss=q.distanceTo(p);
 return miss<limit&&clearLine(q,p)?miss:Infinity;
}
function area(p,r,fn){
 const source=p.clone().setY(p.y+.62);
 for(const m of mobs){
   if(m.dead||Math.abs(m.p.y-p.y)>1.45)continue;
   if(p.distanceTo(m.p)<r+(m.type==='boss'?.75:.16)&&clearLine(source,mid(m)))fn(m);
 }
}
function release(h,j){
 h.pose=1;h.skill=keys4[j]||'A';h.lock=j===3&&h.job===0?1.05:.23;
}
// Only the assisting archer leads a moving target. Once launched, even a
// coordinated frost shot follows a straight line and can be intercepted.
function frostAim(h,m){
 const now=mid(m),r=m.approach;
 if(!r||m.dummy||m.freeze>0||m.root>0||m.wind||!m.walk)return now;
 const start=muzzle(h),speed=m.spd*(m.slow>0?.47:1)*(m.boost?2.45:1);
 let goal=now;
 for(let i=0;i<3;i++){
   const time=Math.max(0,(start.distanceTo(goal)-1.26)/timing.speed);
   goal=approachPoint(r,m.cursor+speed*time);goal.y+=m.size;
 }
 return clearLine(start,goal)?goal:now;
}
function toss(h,p,kind,reach,speed,n,pierce,width,ang=0,pilot=h===player()){
 const {a,b}=shotAxis(h,p,reach,ang),length=a.distanceTo(b);
 if(kind==='ice'&&width>.6){
   sfx('ice',pilot?null:h.p);
   let first=Infinity,target=null;
   for(const m of mobs)if(!m.dead){
     const d=contactDistance(a,b,m,width);
     if(d<first){first=d;target=m}
   }
   // A moving target can still leave the lane. Only contact decides who freezes.
   if(target&&first<=length){
     if(g.launched?.m!==target)g.launched={m:target,releaseAt:g.t};
     g.launched.hitAt=g.t+first/speed;g.launched.until=g.launched.hitAt+.18;
   }
 }
 const len=Math.max(.016,length/speed);
 const stop=magic.bolt(a,b,kind,len);
 const trail=kind==='ice'&&width>.6?sfx('flight',a,1,pilot?'self':'field'):null;
 actives.push({a,b,t:0,len,n,kind,h,left:pierce,width,seen:new Set(),pilot,stop,trail});
}
function movingShots(dt){
 for(let i=actives.length-1;i>=0;i--){
   const f=actives[i],p=f.a.clone().lerp(f.b,f.t/f.len);
   f.t=Math.min(f.len,f.t+dt);const q=f.a.clone().lerp(f.b,f.t/f.len);
   if(f.kind==='ice'&&f.width>.6){atmosphere.event('ice',p,q);f.trail?.at(q)}
   const hits=[];
   for(const m of mobs){
     if(m.dead||f.seen.has(m))continue;
     const hit={m,part:2};
     hit.d=contactDistance(p,q,m,f.width,hit);
     if(Number.isFinite(hit.d))hits.push(hit);
   }
   if(hits.length>1)hits.sort((a,b)=>a.d-b.d);
   for(const hit of hits){
     if(!f.left)break;
     const m=hit.m;if(m.dead)continue;
     f.seen.add(m);f.left--;
     const pt=f.kind==='ice'&&f.width>.6?q:mid(m);magic.burst(pt,f.kind,.86);
     if(f.kind==='bind'){
       m.root=m.type==='boss'?.8:2;m.marked=5;magic.field(m.p.clone().setY(m.p.y+.05),'bind',.92,m.root);
     }
     if(f.kind==='ice'){
       m.slow=1.55;
       if(f.width>.6){
         const freezeFor=drill?1+2.5*Math.min(1,dist(f.h.p,m.p)/30):m.type==='boss'?1.34:1.94;
         magic.field(m.p.clone().setY(m.p.y+.05),'ice',2.75,freezeFor);
         area(m.p,2.75,v=>{
           if(!drill||v===m){v.freeze=freezeFor;v.assisted=f.pilot}
           else v.slow=freezeFor;
           if(v!==m)damage(v,f.n*.53,'ice',f.h,2,f.pilot);
         });
         freezeVfx(m,freezeFor);sfx('freeze',m.p,1,'cue');atmosphere.event('freeze',m.p);
         if(g.launched?.m!==m)g.launched={m,hitAt:g.t};
         g.launched.until=g.t+freezeFor;
         if(drill&&m===drill.m)drill.freezeAt=g.t;
         stats.freezes++;g.iceHit=g.t;
       }
     }
     damage(m,f.n,f.kind,f.h,hit.part,f.pilot);
   }
   if(f.t>=f.len||f.left<=0){f.trail?.stop();f.stop();actives.splice(i,1)}
 }
}
function detonate(h){
 const z=h.zone;if(!z)return;
 h.zone=null;z.close();magic.burst(z.p,'seed',2.4);
 sfx('pulsePop',z.p,z.pilot?1:.62,z.pilot?'self':'field');
 area(z.p,z.r,m=>{m.marked=5;damage(m,49*z.power,'seed',h,2,z.pilot)});
}
function reachPoint(h,p,max){
 const v=h.p.clone().lerp(p,Math.min(1,max/Math.max(.01,dist(h.p,p))));
 const end=ground(bound(v)),a=chest(h),b=end.clone().setY(end.y+.58);
 // Stop an area spell on the near side of cover, even when its centre was clamped.
 if(clearLine(a,b))return end;
 const stop=clipLine(a,b);
 return ground(bound(stop.lerp(a,Math.min(1,.16/Math.max(.01,dist(stop,a))))));
}
function cast(h,j,loc){
 if(h?.jump?.vault&&j===2&&h.job>=2)return;
 if(g.ending||!h||h.dead||h.charge||h.leap||h.roll)return;
 if(j===2&&h.zone){detonate(h);return true}
 if(h.cds[j]>.001||h.lock>.06)return;
 if(!loc)loc=aim();
 if(j===2&&h.job<3&&loc.grounded===false){if(h.id===active)say('瞄准地面、屋顶或目标');return}
 const pilot=h===player();
 const p=loc.p.clone(),power=(1+h.ranks[j]*.25)*(pilot?1:h.job>=3?.38:.6);
 if(!pilot)h.dir=Math.atan2(p.x-h.p.x,h.p.z-p.z);
 h.cds[j]=g.running?durations[h.job][j]:j===3?2.8:1.4;
 if(j===2&&h.job>=2)h.jump=null; // Transfer height and landing ownership to the dash.
 release(h,j);
 const tone=h.job===0?['bind','shield','seed','charge'][j]:h.job===1?['triple','fan','sleet',null][j]:['slash','gust','rush','vortex'][j];
 if(tone)sfx(tone,pilot?null:h.p,pilot?1:.64);
 if(pilot){stats.casts[j]++;if(j===3&&h.job===0)travel=chase=null}
 if(h.job>=3){bladeStrike(h,j,p,power,pilot);return true}
 if(h.job===0){
   if(j===0){
     later(.14,()=>{if(!h.dead)toss(h,p,'bind',24,27,34*power,2,.53,0,pilot)});
   }else if(j===1){
     const {a,b:to}=shotAxis(h,p,15),len=.59;
     shield(h,21*power);magic.bolt(a,to,'shield',len);
     function pass(start,end){for(const ally of team)if(ally!==h&&!ally.dead&&lineDistance(start,end,mid(ally),2.1)<2.1)shield(ally,23*power)}
     later(.23,()=>pass(a,to));later(len,()=>{
       const dest=mid(h),back=clipLine(to,dest);magic.bolt(to,back,'shield',len);
       later(.37,()=>pass(to,back));later(len,()=>{if(back.distanceTo(dest)<.1)shield(h,22*power)});
     });
   }else if(j===2){
     const end=reachPoint(h,p,24),fly=Math.max(.14,end.distanceTo(h.p)/30);
     magic.bolt(muzzle(h),end,'seed',fly);h.pendingSeed={trigger:false};
     later(fly,()=>{
       h.zone={p:end,r:3.57,power,pilot,t:3.4,close:magic.field(end,'seed',3.57,3.4)};
       if(h.pendingSeed?.trigger)detonate(h);
       h.pendingSeed=null;
     });
   }else{
     const axis=castAxis(h,p);
     h.charge={...axis,pilot,time:timing.charge,power,cancel:magic.charge(axis.origin,axis.lock,timing.charge)};
   }
 }else if(h.job===1){
   if(j===0){for(let k=0;k<3;k++)later(.13*k,()=>toss(h,p,'ice',25,32,17*power,1,.37,0,pilot))}
   if(j===1)for(let k=-2;k<=2;k++)toss(h,p,'ice',22,24,15*power,1,.36,k*.118,pilot);
   if(j===2){
     const end=reachPoint(h,p,22);magic.field(end,'ice',4,3.5);
     for(let k=0;k<7;k++)later(.5*k,()=>area(end,4,m=>{m.slow=1;damage(m,5*power,'ice',h,2,pilot)}));
   }
   if(j===3){
     // Attribute the shot at trigger time. The player may switch to the
     // gunner during the archer's wind-up and still needs the combo cue.
     if(pilot)g.launched=loc.m?{m:loc.m,releaseAt:g.t+timing.draw,until:g.t+timing.draw+35/timing.speed}:null;
     h.lock=timing.draw+.04;
     later(timing.draw,()=>{
       if(h.dead){g.launched=null;return}
       const target=!pilot&&(loc.m||g.launched?.m);
       const goal=target&&!target.dead?frostAim(h,target):p;
       toss(h,goal,'ice',35,timing.speed,44*power,1,.84,0,pilot);
     });
   }
 }
 return true;
}
function beam(h){
 const {start,to,power,lock,origin,pilot}=h.charge;h.charge=null;h.pose=1;
 let combo=false,assisted=false;
 const previousInterrupts=g.interrupts;
 // The hand feeds a short arc into the fixed cast line. Only the fixed line deals damage.
 const feed=origin.clone().lerp(lock,Math.min(.36,1.22/Math.max(.2,dist(origin,lock))));
 magic.line(fromHand(h),feed,'spark',.105);
 magic.line(origin,lock,'sun',.37);magic.line(lock,to,'tailbeam',.37);
 atmosphere.event('beam',origin,to);sfx('beam',pilot?null:h.p);
 if(drill){
   drill.beamAt=g.t;drill.connected=beamVictim(start,to,drill.m)>=0;
   drill.combo=drill.connected&&drill.m.freeze>0;
 }
 const shards=[];
 for(const m of mobs)if(!m.dead){
   const part=beamVictim(start,to,m);if(part<0)continue;
   const ice=m.freeze>0;combo||=ice;
   if(ice){shards.push(m);assisted||=pilot||m.assisted}
   magic.burst(mid(m),'sun',1.05);
   damage(m,(112+(m.marked>0?26:0)+(ice?40:0))*power,'sun',h,part,pilot);m.marked=5;
 }
 if(combo){
   g.combos++;if(assisted)g.assists++;sfx('combo',shards[0].p,1.25);
   for(const v of shards)iceBurst(v,h,pilot);
   if(!g.ending)say(g.interrupts>previousInterrupts?'冰光打断  ·  攻击解除':'冰光连携  × '+g.combos+'  ·  碎冰折射',2.25)
 }
}
function attack(h,m,point,part=2){
 if(g.ending||h.atk>0||h.lock>0||h.charge||h.dead||h.roll||m?.dead)return;
 const manual=h.id===active,ice=h.job===1;
 stats.shots++;if(manual)stats.trigger=(stats.trigger||0)+1;
 if(!manual&&m)h.dir=Math.atan2(m.p.x-h.p.x,h.p.z-m.p.z);
 h.atk=h.job===3 ? .61 : manual ? (ice ? .195 : .295) : (ice ? .69 : .61);
 h.shotPulse=1;h.pose=.84;h.skill='A';
 const name=h.job===3?'bat':ice?'rifle':'pistol';
 sfx(name,manual?null:h.p,manual?1:.46);
 if(h.job===3){bladeBasic(h,point);return}
 let origin=muzzle(h);
 const center=m&&(m.type==='boss'?partPos(m,part):mid(m));
 // Retract a lowered gun behind the sill only for a fully visible target.
 if(manual&&m&&roomAt(h.p)&&!clearLine(origin,point)&&clearLine(cam.position,point)&&clearLine(chest(h),point))origin=chest(h);
 const valid=m&&dist(h.p,point)<31&&clearLine(origin,point)&&lineDistance(origin,point,center,Math.max(.79,m.size*.93))<Infinity;
 let end=valid?point.clone():clipLine(origin,point.clone().sub(origin).clampLength(0,31).add(origin));
 if(manual){feedback.shot(origin,ice);if(!valid)end=atmosphere.impact(origin,end)||end}
 tracers.fire(origin,end,ice,!!valid);
 if(valid){
   const mark=m.marked>0&&!ice;if(mark)m.marked=0;
   const n=manual?(ice?5+.32*g.wave:8.5+.52*g.wave):7+g.wave;
   damage(m,n+(mark?16:0),ice?'ice':'spark',h,part);
 }
}
