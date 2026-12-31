// The firing line and the two substations reuse the street devices. All
// transient state belongs to the raiders or the current flight of a shell.
function adStation(side){
 return new V(side*3.08,episode===6?1.74:2.68,postZ[episode]);
}
function adDeck(h){
 const d=h&&deckAt(h.p.x,h.p.z);
 return !!d&&Math.abs(h.floor-d.h)<.08;
}
function adDeploy(m,slot){
 if(episode===6&&m.type==='mortar'){
   m.adSide=m.approach.side;
   // A roof sees the turret turn before the ordinary charge indicator.
   if(slot!==1){
     const pos=mid(m);
     magic.field(ground(m.p),'claw',1.25,.82);
     if(adDeck(player())&&canTarget(player(),m)){
       textAt(pos,'炮位','#ffcc7b');sfx('motor',pos,.55);
     }
   }
 }
 if(episode===7&&m.type==='warden'){
   // A lone core does not repair or light up until its escort is in sight.
   m.linked=false;m.adLinks=[];m.adSurge=0;
   m.adSide=m.approach.side;
   m.pulse=.12;
 }
}
function adMove(m,dt){
 if(episode===6&&m.type==='mortar'&&m.cast>0&&!m.adWarned){
   m.adWarned=true;
   magic.field(ground(m.p),'claw',1.54,1.95);
 }
 if(episode!==7||m.type!=='warden')return false;
 if(m.silenced>0){
   m.linked=false;m.adLinks=[];m.adSurge=0;
   return false;
 }
 // Only actual, unoccluded links can grant protection. A full cycle ends
 // in a short golden counter window before the next pulse of healing.
 m.pulse-=dt;
 if(m.pulse<=0){
   const from=mid(m),wasLinked=m.linked;
   m.adLinks=mobs.filter(v=>adLinkable(m,v,from)).slice(0,3);
   m.linked=!!m.adLinks.length;
   m.pulse=.72;
   if(!m.linked){m.adSurge=0;return false}
   if(!wasLinked){
     const station=adStation(m.adSide);
     magic.burst(station,'link',.72);
     magic.field(ground(m.p),'link',1.4,.86);
     sfx('motor',from,.57);
   }
   for(const v of m.adLinks){
     magic.line(from,mid(v),'link',.68);
     v.cover=g.t+.84;v.hp=Math.min(v.max,v.hp+13);
   }
 }
 if(m.linked){
   const previous=m.adSurge;
   m.adSurge=(previous+dt/3.6)%1;
   if(previous<.75&&m.adSurge>=.75){
     magic.burst(mid(m),'spark',.82);
     sfx('incoming',m.p,.51);
   }
 }
 return false;
}
function adLinkable(m,v,from){
 if(v===m||v.dead||v.falling||v.dummy||v.type==='warden'||v.silenced>0)return false;
 const to=mid(v);
 return from.distanceToSquared(to)<8.2**2&&clearLine(from,to);
}
function adStopGun(m){
 m.fired=true;m.cast=0;m.root=Math.max(m.root,2.1);
 m.adExposed=g.t+2;m.tagged=true;
}
function adDamage(m,n,h,pilot){
 if(!pilot)return n;
 if(episode===6&&m.type==='mortar'&&m.cast>0&&adDeck(h)){
   adStopGun(m);
   magic.burst(mid(m),'spark',1.13);
   sfx('perfect',m.p,.82);say('高台狙击  ·  炮击解除',1.2);
   return n+54;
 }
 if(episode===7&&m.linked&&m.adSurge>=.75)return n*1.3;
 return m.adExposed>g.t?n*1.2:n;
}
function adTrigger(){
 if(episode!==7)return;
 // Snapshot all linked escorts before the pulse deals its first damage.
 // Each escort discharges at most once even under overlapping links.
 let count=0;
 for(const m of mobs){
   if(m.dead||m.dummy||m.type!=='warden'||!m.linked)continue;
   const from=mid(m),live=m.adLinks.filter(v=>adLinkable(m,v,from));
   if(!live.length)continue;
   count++;
   const p=adStation(m.adSide);
   if(clearLine(p,from))magic.line(p,from,'link',.31);
   magic.burst(p,'link',.85);
   m.adBroken=g.gridUsed;
   for(const v of live){
     magic.line(mid(v),from,'tower',.28);
     v.adBackfeed=g.gridUsed;
   }
 }
 if(count){
   sfx('perfect',null,.72);
   say('过载断链  × '+count+'  ·  集火链核',1.5);
 }
}
function adTool(m){
 if(episode===6){
   // Sending a battery early silences the launcher but forfeits the
   // airborne counterstrike. Flying escorts still use normal flak damage.
   if(m.type!=='mortar')return false;
   if(m.fired||m.cast<=0)return true;
   m.trapped=g.gridUsed;g.deviceHits++;
   adStopGun(m);
   const p=adStation(m.adSide),to=mid(m);
   if(clearLine(p,to))magic.line(p,to,'tower',.22);
   else magic.line(to.clone().add(new V(0,3,0)),to,'tower',.22);
   magic.burst(to,'spark',.78);sfx('break',to,.74);
   say('压制炮手  ·  炮击解除',1.2);
   damage(m,125,'device');return true;
 }
 const core=m.type==='warden',broken=m.adBroken===g.gridUsed,shock=m.adBackfeed===g.gridUsed;
 m.trapped=g.gridUsed;g.deviceHits++;
 m.silenced=g.gridUntil-g.t;m.cover=0;m.linked=false;m.root=Math.max(m.root,.86);
 if(core){m.adLinks=[];m.adSurge=0}
 if(shock||broken){
   m.adExposed=g.t+2;m.tagged=true;
   magic.burst(mid(m),'link',.96);
   if(shock)textAt(mid(m),'反噬','#f3b8ff');
 }
 feedback.sparks(mid(m),0xfa90ff,7);
 damage(m,core?(broken?148:114):shock?94:53,'device');
 return true;
}
function adIntercept(r){
 const gun=r.source,live=gun&&!gun.dead&&!gun.falling;
 // Drop the blast vertically over the gun. A straight return ray from
 // the interception point could pass through the intervening hangars.
 const center=live?mid(gun):r.a.clone(),p=ground(live?gun.p:r.a);
 magic.line(center.clone().add(new V(0,6.3,0)),center,'tower',.37);
 magic.field(p,'spark',3.8,.68);magic.burst(center,'spark',1.24);
 sfx('perfect',center,.85);
 const group=mobs.filter(v=>!v.dead&&!v.dummy&&!v.falling&&v!==gun&&
   mid(v).distanceToSquared(center)<=3.8**2&&clearLine(center,mid(v)));
 if(live){adStopGun(gun);damage(gun,185,'device')}
 for(const v of group){
   v.slow=Math.max(v.slow,1.55);
   damage(v,63,'device');
 }
 return group.length?'拦截反击  ·  波及护卫 × '+group.length:'拦截反击  ·  炮位爆破';
}
function adKill(m,pilot){
 if(episode!==7||m.type!=='warden'||!m.linked)return;
 const from=mid(m),live=m.adLinks.filter(v=>adLinkable(m,v,from));
 m.linked=false;
 const charged=m.adSurge>=.75;
 for(const v of live){
   // Another surviving link may still protect this same escort.
   if(!mobs.some(w=>w!==m&&!w.dead&&w.linked&&w.adLinks?.includes(v)))v.cover=0;
   if(!pilot)continue;
   magic.line(from,mid(v),charged?'tower':'link',.35);
   v.root=Math.max(v.root,charged?1.72:1.12);
   v.tagged=true;
   damage(v,charged?108:64,'device');
 }
 if(pilot&&live.length){
   magic.field(ground(m.p),charged?'spark':'link',1.6,.6);
   sfx('perfect',m.p,.7);
   say((charged?'强化':'')+'断链反噬  × '+live.length,1.3);
 }
}
function adOrder(){
 if(!g.running||g.ending)return '';
 const flak=episode===6,ready=g.gridAt<=g.t;
 if(g.rockets.length){
   const r=g.rockets[0],left=Math.max(.1,r.duration-r.time).toFixed(1)+'s';
   if(flak&&ready)return '炮弹升空  ·  '+(phoneMode?'点防空炮':'X 反击')+'  '+left;
   return '炮弹来袭  ·  '+left;
 }
 if(!flak){
   let n=0,primary=null;
   for(const m of mobs)if(!m.dead&&m.type==='warden'&&m.linked){
     n++;
     if(!primary||m.adSurge>primary.adSurge)primary=m;
   }
   if(primary){
     const dir=relativeBearing(primary.p);
     if(n>1&&ready)return '链核 × '+n+'  ·  '+(phoneMode?'点高压过载':'X 断链');
     if(primary.adSurge>=.75)return dir+'金色链核  ·  击破反噬';
     return dir+'链核  ·  '+(ready?(phoneMode?'点高压过载':'X 断链'):'击破反噬');
   }
   if(mobs.some(m=>!m.dead&&m.adBroken===g.gridUsed&&m.adExposed>g.t))return '过载断链  ·  集火链核';
 }
 let gun=null;
 for(const m of mobs)if(!m.dead&&m.cast>0&&(!gun||m.cast>gun.cast))gun=m;
 if(gun){
   const dir=relativeBearing(gun.p);
   if(gun.freeze>0||gun.root>0)return dir+'炮手受控  ·  集火';
   const advice=flak&&adDeck(player())?'射击打断':flak&&ready?'升空再拦截':'优先击破';
   return dir+'炮手蓄力  ·  '+advice;
 }
 return '';
}
function adStatus(m){
 if(m.adExposed>g.t)return m.type==='mortar'?'停炮':m.type==='warden'?'断链':'反噬';
 if(m.cast>0)return '炮击 '+Math.max(.1,(1-m.cast)*2.55).toFixed(1)+'s';
 if(m.linked)return m.adSurge>=.75?'链核过热':'修复链核';
 return '';
}
