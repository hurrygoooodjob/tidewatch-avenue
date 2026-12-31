// Each turtle has two moving shield leaves. Shoot past the leaves from the
// side or above, or store frontal hits in the coils for a stronger discharge.
function forgeSide(m,h){
 if(!h)return false;
 const dx=h.p.x-m.p.x,dz=h.p.z-m.p.z,r=Math.hypot(dx,dz);
 if(h.p.y-m.p.y>2.1&&h.p.y-m.p.y>r*.25)return true;
 const angle=m.body.root.rotation.y;
 return r>.05&&(-Math.sin(angle)*dx-Math.cos(angle)*dz)<r*.59;
}
function forgeDamage(m,n,kind,h,pilot){
 if(!m.armor)return Math.max(1,Math.round(n*(pilot&&m.forgeOpen>g.t?1.28:1)));
 const side=pilot&&forgeSide(m,h);
 if(side){
   if(!(m.flankAt>g.t)){
     textAt(mid(m),'侧击','#ffc975');
     feedback.sparks(mid(m),0xff9b48,6);
   }
   m.flankAt=g.t+.9;
 }
 const loss=n*(side?1.95:kind==='sun'?1.2:.7);
 if(m.armor<=loss){
   breakArmor(m);
   if(side){m.forgeOpen=g.t+2;m.root=Math.max(m.root,1.1);m.tagged=true}
 }else{
   m.armor-=loss;
   if(pilot&&!side){
     const prev=m.heat||0;
     m.heat=Math.min(1,prev+n/36);
     if(prev<1&&m.heat===1){
       textAt(mid(m),'蓄热','#ffae57');sfx('metal',m.p,.72);
       magic.burst(mid(m),'spark',.47);
     }
   }
 }
 return Math.max(1,Math.round(n*(side?1.1:kind==='sun'?.72:.34)));
}
function forgeTargets(){
 return mobs.filter(m=>!m.dead&&!m.falling&&!m.dummy&&m.type==='bastion'&&m.armor>0);
}
function forgeTrigger(){
 const shields=forgeTargets(),hot=shields.filter(m=>m.heat>=1);
 // Snapshot before applying any damage. A pair of unheated shields can
 // bridge the two coils, so waiting for the second is also a valid choice.
 const combo=hot.length>0||shields.length>=2;
 g.forgeCount=shields.length;g.forgeUntil=g.t+1.68;g.forgeChain=combo;
 if(!combo)return;
 g.gridAt-=2;
 const z=postZ[4];
 for(const m of shields){
   const p=mid(m);
   magic.line(new V(Math.sign(p.x||1)*3.08,2.55,z),p,'tower',.32);
   magic.field(ground(m.p),'spark',3.9,.68);
   m.forgeOpen=g.t+2.45;
   for(const v of mobs){
     if(v===m||v.dead||v.dummy||v.falling||v.forgeBurst===g.gridUsed||mid(v).distanceTo(p)>3.9||!clearLine(p,mid(v)))continue;
     v.forgeBurst=g.gridUsed;v.tagged=true;
     magic.line(p,mid(v),'spark',.2);
   }
 }
 sfx('metal',relay.tower,.9);
 say('熔炉放电  ·  脉冲提前 2 秒就绪',1.4);
}
function forgeTool(m){
 m.trapped=g.gridUsed;g.deviceHits++;
 const plate=m.armor>0,arc=m.forgeBurst===g.gridUsed;
 if(plate){
   breakArmor(m);m.tagged=true;
   if(!(m.forgeOpen>g.t))m.forgeOpen=g.t+1.3;
 }
 m.root=Math.max(m.root,arc?1.62:plate?1.13:.55);
 feedback.sparks(mid(m),arc?0xff9440:0x9cf9ff,8);
 damage(m,(arc?66:plate&&g.forgeChain?59:plate?41:27),'device');
}
function forgeOrder(){
 if(g.forgeUntil>g.t){
   if(g.forgeChain)return '熔炉放电  ·  破盾 × '+g.forgeCount+'  ·  集火';
   if(g.forgeCount)return '重盾已开  ·  集火红芯';
   return '脉冲已启动  ·  拦截增援';
 }
 const shields=forgeTargets();
 if(!shields.length)return '';
 const n=shields.length,hot=shields.find(m=>m.heat>=1);
 const cue=phoneMode?'点电磁脉冲':'按 X 放电';
 if(g.gridAt<=g.t){
   if(n>1)return '盾阵 × '+n+'  ·  '+cue;
   if(hot)return '盾甲烧红  ·  '+cue;
 }
 if(g.elapsed<3)return '';
 const m=shields.find(m=>m.flankAt>g.t)||shields[0];
 if(m.flankAt>g.t)return '侧击穿盾  ·  继续开火';
 return relativeBearing(m.p)+'重盾  ·  绕侧或登高射击';
}
function forgeStatus(m){
 if(m.type!=='bastion')return '';
 if(m.forgeOpen>g.t)return '弱点';
 if(!m.armor)return '';
 if(forgeSide(m,player()))return '侧甲';
 if(m.heat>=1)return '蓄热';
 return '重盾';
}
