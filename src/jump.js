// Ordinary jumps use the same world height as the character and its two cameras.
// No vertical impulse is added on top of a movement skill.
const airTime=.68,jumpHeight=1.19;
function resetAir(h){
 h.stairTrip=null;h.jump=null;h.land=0;h.slamReady=0;h.lastDeck=null;
 h.previewDoor=false;h.pace=0;
 if(h.shadow){h.shadow.position.y=.046;h.shadow.scale.setScalar(2.4)}
}
// A directed leap is chosen by the view-relative movement vector. J suggests
// the next connected roof. Both use the same arc and landing validity checks.
// Reserve longer assisted jumps for the signed links over the bridge,
// runway and other wide gaps. Smooth the landing stops inside each roof
// so the next take-off is reachable even on a 20 m long dam wall.
const skyTrails=new Map();
// Roof planes have an open stairwell. Keep both feet off its cutout
// whether choosing a start, following a trail or aiming a manual leap.
function roofLanding(d,p){
 const r=d.room;
 if(!r)return p;
 const f=r.flights.at(-1),{u,v}=r.local(p);
 if(Math.abs(u-f.u)>r.sw/2+.21||Math.abs(v)>r.run+.21)return p;
 const u1=f.u-Math.sign(f.u)*(r.sw/2+.23),v1=Math.sign(v||1)*(r.run+.26);
 return Math.abs(u-u1)<Math.abs(v-v1)?r.at(u1,d.h,v):r.at(u,d.h,v1);
}
function nextStop(from,last){
 if(!skyTrails.has(episode)){
   const ds=decks(),ids=(episode===1||episode===5)?[0,1,2,3,4,5,6,7,8,9,8]:episode===2?[0,1,2,3,4,5,6,7,6,5,8,9]:
     episode===6?[0,1,2,3,4,5,6,7,8,7]:ds.map(d=>d.id);
   const n=ids.length,stops=ids.map(i=>onDeck(ds[i]));
   for(let k=0;k<20;k++)for(let i=0;i<n;i++){
     const d=ds[ids[i]],mid=stops[(i+n-1)%n].clone().lerp(stops[(i+1)%n],.5).lerp(onDeck(d),.1);
     stops[i]=onDeck(d,mid.x,mid.z,1.09);
   }
   if(episode===6)stops[6].z=15; // launch across the runway from the south hangar
   skyTrails.set(episode,ids.map((id,i)=>({d:ds[id],to:roofLanding(ds[id],stops[i])})));
 }
 const trail=skyTrails.get(episode);
 if(!from)return trail[0];
 let i=trail.findIndex((s,j)=>s.d===from&&trail[(j+trail.length-1)%trail.length].d===last);
 if(i<0)i=trail.findIndex(s=>s.d===from);
 return trail[(i+1)%trail.length];
}
// Sweep the clearance envelope of the jumper against intervening roofs.
// Only the two interval endpoints need checking on this concave arc.
function leapClear(from,d,p,vx,vz){
 const heightAt=t=>p.y+(d.h-p.y)*t+5.2*t*(1-t);
 for(const o of decks()){
   if(o===d||o===from||o.h<=Math.min(p.y,d.h))continue;
   let a=0,b=1;
   if(vx){
     const x0=(o.x0-.2-p.x)/vx,x1=(o.x1+.2-p.x)/vx;
     a=Math.max(a,Math.min(x0,x1));b=Math.min(b,Math.max(x0,x1));
     if(a>=b)continue;
   }else if(p.x<o.x0-.2||p.x>o.x1+.2)continue;
   if(vz){
     const z0=(o.z0-.2-p.z)/vz,z1=(o.z1+.2-p.z)/vz;
     a=Math.max(a,Math.min(z0,z1));b=Math.min(b,Math.max(z0,z1));
   }else if(p.z<o.z0-.2||p.z>o.z1+.2)continue;
   if(a<b&&Math.min(heightAt(a),heightAt(b))<o.h)return false;
 }
 return true;
}
function jumpOption(h,dx=0,dz=0,assist=false){
 if(roomAt(h.p))return null;
 const p=h.p,from=deckAt(p.x,p.z),n=Math.hypot(dx,dz);
 const link=assist?nextStop(from,h.lastDeck):null;
 let best=null,score=Infinity;
 for(const d of decks()){
   if(d===from||d.h-p.y>(from?5.28:4.65))continue;
   const follow=d===link?.d,maxLen=from?(follow?18.85:12.35):8.6;
   let to=roofLanding(d,onDeck(d,p.x,p.z,1.15));
   if(follow&&dist(p,to)<=maxLen){
     if(dist(p,link.to)<=maxLen)to.copy(link.to);
     else to.lerp(link.to,clamp((maxLen-dist(p,to))/(dist(to,link.to)||1),0,1));
     to=roofLanding(d,to);
   }
   const vx=to.x-p.x,vz=to.z-p.z,length=Math.hypot(vx,vz);
   if(length>maxLen+.001)continue;
   const dot=n?(vx*dx+vz*dz)/(n*length):1;
   if(!assist&&dot<.59)continue;
   if(!leapClear(from,d,p,vx,vz))continue;
   const next=from?(from.id+1)%decks().length:0;
   if(follow)return {to,d,from,length};
   const cost=length+(1-dot)*10+(d.id===next?-1.2:0)+(h.lastDeck===d&&assist?7:0);
   if(cost<score){score=cost;best={to,d,from,length}}
 }
 return best;
}
function directedJump(h){
 const {x,f}=readAxis();
 if(!x&&!f)return null;
 return jumpOption(h,x*Math.cos(yaw)+f*Math.sin(yaw),x*Math.sin(yaw)-f*Math.cos(yaw));
}
function startJump(link=false){
 if(paused||topView)return;
 leaveAtlas();
 const h=player();
 if(h.dead||h.leap||h.jump||h.charge||h.roll)return;
 const room=roomAt(h.p);
 if(room){
   const target=!link&&vaultOption(h);
   if(target)startVault(h,target);
   else say(!link&&floorRoom(room,h.p)===1?(phoneMode?'靠近二楼窗户，面向窗外点跳跃':'面向有落脚点的二楼窗户，靠近后按空格'):(phoneMode?'点左侧的楼层按钮上下楼':'室内按 L 上楼，K 下楼'),1.2);
   return;
 }
 h.stairTrip=null;
 const target=link===true?jumpOption(h,0,0,true):directedJump(h);
 if(!target&&link===true){say('靠近下一座建筑再起跳',1);return}
 const j=h.jump={age:0,height:0,vy:4*jumpHeight/airTime,gravity:8*jumpHeight/(airTime*airTime),slam:false,duration:airTime};
 if(target){
   const {to,d,from,length}=target,loc=aim();
   const peak=Math.max(to.y,h.p.y)+1.26+.052*length;
   j.duration=.58+length*.042+Math.abs(to.y-h.p.y)*.034;
   j.up=Math.sqrt(peak-h.p.y)/(Math.sqrt(peak-h.p.y)+Math.sqrt(peak-to.y));
   j.to=to;j.from=h.p.clone();j.peak=peak;j.roof=d;
   h.lastDeck=from;
   j.lock=loc.m||null;j.yaw=yaw;j.pitch=pitch;
   magic.burst(ground(h.p),'shield',.61);travel=chase=null;
 }
 sfx('jump');h.land=0;
}
function armStrike(h){
 if(h.job<2||!h.jump||h.jump.slam||h.leap||h.dead||h.atk>h.jump.duration-h.jump.age||g.t<h.slamReady)return false;
 h.jump.slam=true;h.jump.slamPilot=h===player();h.atk=h.jump.duration-h.jump.age+.38;
 h.pose=.68;h.skill='A';
 return true;
}
function groundStrike(h,pilot){
 h.slamReady=g.t+2.4;
 h.pose=1;h.skill='A';stats.shots++;
 const pt=ground(h.p),radius=3.1;
 magic.field(pt,'slash',radius,.48);
 magic.burst(pt,'slash',1.44);
 let hits=0;
 area(pt,radius,m=>{damage(m,29+g.wave*1.25,'slash',h,2,pilot);hits++});
 if(h.id===active)say(hits?'落地重击  × '+hits:'落地重击',.72);
}
function stepAir(h,dt){
 h.land=Math.max(0,h.land-dt*5.4);
 const j=h.jump;
 if(!j||h.leap)return;
 j.age+=dt;
 if(j.vault){stepVault(h,j,dt);return}
 if(!j.to){
   h.p.y+=dt*(j.vy-j.gravity*dt*.5);j.vy-=dt*j.gravity;return;
 }
 const u=Math.min(1,j.age/j.duration),rising=u<j.up;
 const phase=rising?1-u/j.up:(u-j.up)/(1-j.up);
 const peak=j.peak-(rising?j.from.y:j.to.y),prev=h.p.y;
 h.p.y=j.peak-peak*phase*phase;
 j.vy=(h.p.y-prev)/dt;
 const t=u*u*(3-2*u);
 h.p.x=j.from.x+(j.to.x-j.from.x)*t;
 h.p.z=j.from.z+(j.to.z-j.from.z)*t;
 // Clear the departing lip fully before descending on a lower roof.
 const y=surfaceY(h.p.x,h.p.z);
 if(!rising&&u<1&&h.p.y<y+.055)h.p.y=y+.055;
}
function settleFeet(h,old){
 const p=h.p,j=h.jump;
 if(j?.vault){
   if(j.age<j.duration)return;
   p.copy(j.to);
 }
 bound(p,old);
 if(indoorContact(h,old))return;
 if(h.leap){h.floor=surfaceY(p.x,p.z);p.y=Math.max(h.floor,p.y);return}
 wallSlide(p,old);
 const y=surfaceY(p.x,p.z);
 h.floor=y;
 if(j){
   j.height=Math.max(0,p.y-y);
   if(j.to&&h===player()&&j.lock&&!j.lock.dead&&Math.abs(j.yaw-yaw)<.0001&&Math.abs(j.pitch-pitch)<.0001){
     pointAt(mid(j.lock));j.yaw=yaw;j.pitch=pitch;
   }
   if(j.to?j.age<j.duration:p.y>y+.003||j.vy>0)return;
   p.y=y;h.jump=null;h.land=1;
   if(h===player()){
     sfx('land');
     if(!g.running&&!drill&&!dodgePractice)syncPerchLink(deckAt(p.x,p.z));
   }
   if(j.slam)groundStrike(h,j.slamPilot);
 }else if(p.y>y+.18){
   h.jump={vy:0,age:0,height:p.y-y,gravity:23,slam:false,duration:Math.sqrt((p.y-y)/11.5)};
 }else p.y=y;
}
function updateAirPose(h,t,dt,controller){
 const lift=h.jump?Math.min(1,h.jump.height/jumpHeight):0;
 const landing=Math.sin(Math.PI*h.land)*h.land*1.6;
 const strength=h.charge?.time>0?.68+.22*(1-h.charge.time):Math.max(0,h.pose);
 // Borrow only the opening tuck of the dodge rig. This is not a roll and
 // does not grant dodge invulnerability, or interrupt a ranged attack.
 const tuck=h.jump?.tuck||0;
 const folded=tuck?{phase:.124*tuck,x:0,z:-1}:h.roll;
 h.body.update(t,dt,h.walk,strength,h.skill,Math.max(lift,tuck),landing,h.jump?.vy||0,folded,h.shotPulse);
 if(controller)h.hands.update(t,dt,h.walk,strength,h.skill,lift,landing,h.jump?.vy||0,tuck?{phase:.34*tuck}:h.roll,h.shotPulse);
 const gap=Math.max(0,h.p.y-h.floor);
 h.shadow.position.y=.046-gap;
 h.shadow.scale.setScalar(Math.max(.4,2.4-.27*gap));
}
function airborneTip(h){
 if(!h.jump||h.charge||h.leap||topView||drill)return '';
 if(h.jump.slam)return '落地重击  ◆';
 if(h.jump.vault)return h.jump.roof?'翻窗  ·  '+h.jump.roof.name:'翻窗  ·  街面';
 if(h.job>=2&&h.slamReady>g.t)return '重击冷却  '+(h.slamReady-g.t).toFixed(1)+' 秒';
 if(h.job>=2&&h.atk<=h.jump.duration-h.jump.age)return phoneMode?'空中点近战  ·  落地重击':'空中按左键  ·  落地重击';
 return '';
}
