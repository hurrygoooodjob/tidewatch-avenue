// Chapter data is shared by the live preview, checkpoints, street controls and encounters.
const chapters=[null,
 {name:'冰光连携',type:'brute',enemy:'重甲机',tool:'路口电网',tip:'等待青色提示，松开 R 接住冷冻弹',ranks:[0,0,0,0],gold:0,tint:'#9cffff'},
 {name:'极速封锁',type:'racer',enemy:'疾轮机',tool:'升降路障',tip:'等疾轮冲到黄线，升闸弹回撞击后车',ranks:[1,0,0,0],gold:4,tint:'#ffce69',duration:4,cool:12,sound:'barrier'},
 {name:'卵舱危机',type:'hive',enemy:'孵化蟹',tool:'消防水幕',tip:'开水幕封舱  ·  击破蓝色卵舱连锁封舱',ranks:[1,0,0,1],gold:6,tint:'#83f4b0',duration:5,cool:13,sound:'hydrant'},
 {name:'重盾压境',type:'bastion',enemy:'盾甲龟',tool:'电磁脉冲',tip:'从侧面打穿盾甲  ·  或等盾阵汇合再放脉冲',ranks:[1,0,1,1],gold:8,tint:'#80caff',duration:4,cool:14,sound:'emp'},
 {name:'雾中猎影',type:'manta',enemy:'幻影鳐',tool:'探照灯',tip:'灯塔照出首只飞鳐  ·  先集火金色目标',ranks:[1,1,1,1],gold:10,tint:'#f3a0ff',duration:7,cool:14,sound:'searchlight'},
 {name:'高空截击',type:'mortar',enemy:'迫击蛛',tool:'防空炮',tip:'登高射击打断蓄力，等炮弹升空再拦截可反击',ranks:[1,1,1,2],gold:12,tint:'#ff956a',duration:7,cool:11.5,sound:'flak'},
 {name:'断链风暴',type:'warden',enemy:'织网使',tool:'高压过载',tip:'击破亮起的链核反噬护卫，等两链重叠再过载',ranks:[2,1,1,2],gold:15,tint:'#ddadff',duration:5,cool:15,sound:'overload'},
 {name:'母机决战',type:'boss',enemy:'重装母机',tool:'轨道炮',tip:'先拆两翼，按 X 打断冲刺或核心吸能',ranks:[2,1,2,2],gold:18,tint:'#ffb57f'}
];
const chapter=()=>chapters[episode];
const middleWave=()=>episode>1&&episode<8;
const validWave=value=>/^[1-8]$/.test(String(value))?Number(value):1;
// Opening targets retain their original combo timings. Later groups vary by chapter.
const reinforcementVitality=[null,1.13,1.3632,1.35,1.38,1.012,.94,1,1];
const supportPower=[null,.425,.47,.68,.74,.76,.79,.75,1];
const specialTypes={
 racer:  {wave:2,speed:2.30,size:.87, hp:144,leak:1},
 hive:   {wave:3,speed:1.55,size:1.06,hp:194,leak:2},
 bastion:{wave:4,speed:1.43,size:1.22,hp:240,leak:2},
 manta:  {wave:5,speed:2.35,size:1.36,hp:183,leak:2},
 mortar: {wave:6,speed:1.54,size:1.13,hp:269,leak:2},
 warden: {wave:7,speed:1.52,size:1.5, hp:295,leak:3}
};
// Each row is a formation. Order, lanes, approach distance and timing are deterministic.
// The second half layers earlier enemy types underneath this street's main threat.
const formations={
 2:[[0,'rrb'],[5.1,'rwr'],[10.4,'wrrb'],[15.4,'rrB'],[20.4,'rwrB'],[23.6,'rrw']],
 3:[[0,'hbb'],[4.8,'whw'],[9.4,'hhr'],[14.65,'rhrb'],[20,'hwrh'],[21.85,'r']],
 4:[[0,'sww'],[4.2,'ssb'],[9.6,'rsh'],[14.1,'swsw'],[19.4,'srsh'],[23.2,'ss']],
 5:[[0,'mb'],[3.9,'mwm'],[6.8,'rm'],[11.2,'mhs'],[16.8,'mmrB'],[22.4,'srmm'],[28,'mwm']],
 6:[[0,'awb'],[4,'rmah'],[9.2,'asrw'],[14.1,'amm'],[19.8,'saaw'],[26.4,'mwra']],
 7:[[0,'ksw'],[4.4,'krhm'],[9.2,'ksa'],[14.5,'mrkw'],[19.1,'kams'],[24.6,'skrm'],[28.6,'khw']]
};
const districtRaids={};
for(const [wave,rows] of Object.entries(formations)){
 const w=Number(wave),list=[];
 const token={r:'racer',h:'hive',s:'bastion',m:'manta',a:'mortar',k:'warden',b:'bug',B:'brute',w:'wolf'};
 const lanes=[[0,-1.76,1.76,.3],[-1.55,1.42,.08,-.8],[1.56,-.4,-1.72,.65],[0,1.75,-1.73,.57]];
 rows.forEach(([time,pack],i)=>{
   [...pack].forEach((letter,j)=>{
     const type=token[letter],x=lanes[i%lanes.length][j%lanes[0].length],spec=specialTypes[type];
     const sprint=w===2&&(i===0||i===3)&&j<2;
     const z=sprint?-5.85-j*.52:i?-13.1-j*2.14+(i%3)*.66:j?-10.9-j*2.06:-6.35;
     const hp=spec?spec.hp*(1+.031*(w-spec.wave)):({bug:64,wolf:89,brute:185})[type]*(1+.05*w);
     // The pier offers a short approach over open water, with more time in the beam.
     const armor=w===5&&type==='manta'?1.16:1;
     const lead=w===5&&i===0&&j===0;
     list.push([time+j*(sprint?.34:i?.52:.76),type,lead?1.5:x,lead?-7.65:z,Math.round(hp*armor)]);
   });
 });
 districtRaids[w]=list;
}
function setupSpecial(m){
 const s=specialTypes[m.type];if(!s)return;
 m.special=s;m.lane=m.p.x;m.age=0;m.walk=0;
 m.armor=m.type==='bastion'?118:0;
 m.cloaked=m.type==='manta'&&!m.dummy;
 m.linked=m.type==='warden';m.boost=m.cast=m.silenced=m.exposed=m.cover=0;
 m.sealed=false;m.fired=false;m.trapped=-1;m.pulse=.18;
 m.hatch=m.type==='hive';m.warmup=.7;m.jammed=false;
}
const wPreviewZ=[0,0,-5.85,-6.35,-5.45,-5.9,-6.35,-5.8];
function previewStreet(){
 const {type}=chapter();
 const [, ,x,z]=districtRaids[episode][0];
 const lead=spawn(type,x,episode===5?z:wPreviewZ[episode],true);
 if(type==='mortar')lead.cast=.6;
 previewFlanks();
 if(episode===7){spawn('bastion',-1.76,-9.2,true);repairLink(lead,true)}
}
function splitBrood(m){
 if(!m.hatch||m.sealed||m.dummy||g.ending)return;
 const v=m.p.clone();g.hatched+=2;
 sfx('hatch',v);textAt(mid(m),'孵化 × 2','#aaffa6');
 for(const sign of [-1,1]){
   const child=deploy('bug',sign*1.1,Math.min(v.z-.6,10),episode===3?41:47+episode*2);
   redirectStreet(child,v.x+sign*.8,v.z-.25*sign);
   child.spd=episode===3?3.28:2.68;child.young=true;child.brawl=1;
   magic.line(mid(m),mid(child),'shield',.27);
 }
}
function breakArmor(m){
 if(!m.armor)return;
 m.armor=0;feedback.sparks(mid(m),0x9cf9fb,13);
 sfx('break',m.p,.65);textAt(mid(m),'破甲','#b1fbff');m.root=Math.max(.48,m.root);
}
function modifyDamage(m,n,kind,h,pilot=h===player()){
 if(m.dummy||kind==='device'||m.type==='boss')return n;
 // The pilot paints a target for the squad, including with area attacks.
 // Only hits from the two supporting heroes get the extra damage.
 if(pilot)m.tagged=true;
 else if(h)n*=supportPower[episode]*(m.tagged?1.25:1);
 if(!middleWave())return Math.max(1,Math.round(n));
 if(episode===3&&m.hatch&&pilot&&kind==='slash'&&h&&m.p.distanceToSquared(h.p)<=3.4**2){
   // At arm's length a manual strike can crimp the lid. It does not store
   // another water pulse. Jets still reach an entire group at once.
   if(!m.sealed){
     bgSeal(m);m.bgEcho=true;textAt(mid(m),'近身封舱','#92ffec');
     sfx('metal',m.p,.6);
   }
   n*=1.28;
 }
 if(episode===4&&m.type==='bastion')return forgeDamage(m,n,kind,h,pilot);
 if(m.armor>0){
   const loss=n*(kind==='sun'?1.2:.7);
   if(loss>=m.armor)breakArmor(m);else m.armor-=loss;
   n*=kind==='sun'?.72:.34;
 }
 if(episode===6||episode===7)n=adDamage(m,n,h,pilot);
 if(m.cover>g.t&&kind!=='sun')n*=.75;
 if(m.cloaked){
   if(pilot||kind==='ice'||kind==='sun'){m.cloaked=false;m.exposed=1.08}
   else n*=.48;
 }
 if(m.type==='manta'&&m.silenced>0)n*=1.35;
 return Math.max(1,Math.round(n));
}
function repairLink(m,preview=false){
 const allies=mobs.filter(v=>v!==m&&!v.dead&&v.type!=='warden'&&mid(m).distanceTo(mid(v))<8.2&&clearLine(mid(m),mid(v)));
 m.linked=!!allies.length;
 for(const target of allies.slice(0,3)){
   magic.line(mid(m),mid(target),'link',.54);
   if(preview)continue;
   target.cover=g.t+.84;target.hp=Math.min(target.max,target.hp+13);
 }
}
function incomingRocket(m){
 const a=mid(m),b=relay.tower.clone();b.y=Math.max(1,b.y);
 const dot=new T.Mesh(rocketBody,rocketPaint);scene.add(dot);
 const halo=glow(dot,0,0,0,0xff7247,1.24,.92);
 // Lift vertically near the launcher, then cross above any hangars between
 // the mortar and the relay. Calculate clearance once at launch.
 let arc=4.9;
 for(let i=1;i<64;i++){
   const t=i/64,p=a.clone().lerp(b,t*t*(3-2*t));
   let y=terrainY(episode,p.x,p.z);
   for(const d of decks())if(p.x>d.x0-.4&&p.x<d.x1+.4&&p.z>d.z0-.4&&p.z<d.z1+.4)y=Math.max(y,d.h);
   arc=Math.max(arc,(y+.48-p.y)/Math.sin(t*Math.PI));
 }
 dot.position.copy(a);
 g.rockets.push({a,b,dot,halo,arc,time:0,duration:2.05,source:m});
 m.fired=true;m.cast=0;m.walk=1;sfx('launch',a);
}
function removeRocket(i){
 const [r]=g.rockets.splice(i,1);scene.remove(r.dot);r.halo.material.dispose();
}
function clearRockets(){
 while(g.rockets?.length)removeRocket(g.rockets.length-1);
}
function advanceRockets(dt){
 for(let i=g.rockets.length-1;i>=0;i--){
   const r=g.rockets[i],p=r.dot.position,u=Math.min(1,(r.time+=dt)/r.duration);
   p.lerpVectors(r.a,r.b,u*u*(3-2*u));p.y+=Math.sin(Math.PI*u)*r.arc;
   r.dot.rotation.x+=dt*8;r.dot.rotation.y+=dt*3;
   if(episode===6&&cellFull()){
     magic.line(new V(Math.sign(p.x||1)*2.76,1.65,-2.65),p,'tower',.19);
     const reply=adIntercept(r);
     magic.burst(p,'spark',1.1);sfx('break',p);removeRocket(i);
     g.deviceHits++;say(reply||'防空炮  ·  拦截成功');continue;
   }
   if(u>=1){
     magic.burst(p,'claw',1.58);removeRocket(i);breach(2,'炮弹命中');
     if(g.end)return;
   }
 }
}
function specialMove(m,dt){
 m.age+=dt;
 if(episode===2||episode===3)bgMove(m,dt);
 if((episode===6||episode===7)&&adMove(m,dt))return true;
 if(m.type==='racer'){
   if(!m.dashed&&threatDistance(m)<14.85&&!m.root){
     m.dashed=true;m.boost=1.62;sfx('motor',m.p,.68);
   }
   m.boost=Math.max(0,m.boost-dt);
   
 }else if(m.type==='manta'){
   m.exposed=Math.max(0,m.exposed-dt);
   m.cloaked=m.exposed<=0&&m.silenced<=0&&threatDistance(m)>4.1&&(m.age%4.4)<3.6;
   
 }else if(m.type==='mortar'&&!m.fired){
   if(m.root||m.silenced>0)return false;
   if(threatDistance(m)<21.6&&(m.warmup-=dt)<=0){
     if(!m.cast)sfx('incoming',mid(m));
     m.cast=Math.min(1,m.cast+dt/2.55);m.pose=.66;
     if(m.cast>=1)incomingRocket(m);
     return true;
   }
 }else if(m.type==='warden'&&episode!==7){
   m.pulse-=dt;
   if(m.silenced>0)m.linked=false;
   else if(m.pulse<=0){repairLink(m);m.pulse=.72}
 }
 return false;
}
function streetTool(dt){
 const on=cellFull();
 if(!on&&g.gridUntil)g.gridUntil=0;
 for(const m of mobs){
   if(m.dead||m.dummy)continue;
   m.silenced=Math.max(0,(m.silenced||0)-dt);
   if(!on||m.trapped===g.gridUsed)continue;
   if(episode===2||episode===3){bgTool(m);continue}
   if(episode===4){forgeTool(m);continue}
   if(episode===6||episode===7){
     if(!adTool(m)&&m.approach?.kind==='air'){
       m.trapped=g.gridUsed;g.deviceHits++;damage(m,73,'device');
       magic.burst(mid(m),'spark',.87);
     }
     continue;
   }
   // In the harbor a lit ray stays exposed briefly after the lamps cool.
   m.trapped=g.gridUsed;g.deviceHits++;
   m.silenced=g.gridUntil-g.t;m.cloaked=false;
   m.exposed=m.silenced+.65;m.slow=3.4;
   if(m.type==='manta'){magic.burst(mid(m),'spark',.8);m.tagged=true}
   feedback.sparks(mid(m),0xffcc7b,7);
   damage(m,m.type==='manta'?57:19,'device');
 }
 advanceRockets(dt);
}
// Shared by the compass and the F / 对敌 action. Never override an explicit
// lock, an active ice combo, an immediate attacker or a closer breach.
function streetSignal(m){
 if(m.dead||m.dummy||m.hunt||m.cloaked)return false;
 switch(episode){
   case 2:return !!m.bgPerfect||m.bgRecoil>0;
   case 3:return m.hatch&&(m.sealed&&!m.bgEcho||m.bgBrood>.62);
   case 4:return m.forgeOpen>g.t||m.armor&&m.heat>=1;
   case 6:return m.cast>0||m.adExposed>g.t;
   case 7:return m.linked||m.adExposed>g.t&&m.type==='warden';
 }
 return false;
}
function streetFocus(h){
 if(!g.running||g.elapsed<2.85||!middleWave()||episode===5)return null;
 let best=null,score=Infinity;
 for(const m of mobs){
   const signal=streetSignal(m);
   if(!signal&&(m.dead||m.hunt||m.cloaked||m.dummy))continue;
   const d=threatDistance(m);
   if(!signal&&d>6.5)continue;
   const weight=d-(d<6.5?50:0);
   if(weight<score&&canTarget(h,m)){best=m;score=weight}
 }
 return best;
}
function streetOrder(){
 if(g.ending||!g.running)return '';
 if(episode===2||episode===3)return bgOrder();
 if(episode===4)return forgeOrder();
 if(episode===6||episode===7)return adOrder();
 const rays=mobs.filter(m=>m.type==='manta'&&!m.dead&&!m.dummy);
 if(cellFull()&&rays.length)return '已照出 '+rays.length+' 只飞鳐  ·  集火';
 const hidden=rays.find(m=>m.cloaked);
 if(!hidden)return '';
 const side=relativeBearing(hidden.p);
 if(g.gridAt<=g.t)return side+'隐形飞鳐  ·  '+(phoneMode?'点探照灯':'按 X 照明');
 return side+'隐形飞鳐  ·  开火显形';
}
// Use the existing health plate. Only draw an extra timer for an actionable state.
function streetMeter(m,pos,w){
 let p=0,c='#ffd878',dy=6;
 if(episode===2&&m.bgBrake){p=m.bgBrake;c=m.bgPerfect?'#ffeb6b':'#ff9d5b'}
 if(episode===3&&m.hatch){
   p=m.sealed?1:m.bgBrood;
   c=m.sealed?'#64fff3':p>.72?'#ff875f':'#e5a1ff';
 }
 if(episode===4&&m.armor&&m.heat){p=m.heat;dy=9;c='#ffac58'}
 else if(episode===4&&m.forgeOpen>g.t)p=(m.forgeOpen-g.t)/2.45;
 if(episode===6&&m.cast>0){p=m.cast;c=p>.67?'#ff7765':'#ffc464'}
 if(episode===7&&m.linked){p=m.adSurge;c=p>=.75?'#ffdb68':'#da8bff'}
 if(m.adExposed>g.t){p=(m.adExposed-g.t)/2;dy=m.armor?9:6}
 if(!(p>0))return;
 ctx.fillStyle='#181124bb';ctx.fillRect(pos.x-w/2-1,pos.y+dy-1,w+2,4);
 ctx.fillStyle=c;ctx.fillRect(pos.x-w/2,pos.y+dy,w*clamp(p,0,1),2);
}
function enemyStatus(m){
 if(m.dummy)return '';
 if(m.hunt)return ({front:'前门',back:'后门',window:'攀窗'})[m.hunt.entry]+'追猎犬';
 const custom=episode===2||episode===3?bgStatus(m):episode===4?forgeStatus(m):episode===6||episode===7?adStatus(m):'';
 if(custom)return custom;
 if(m.boost>0)return '冲刺';
 if(m.armor>0)return '重盾';
 if(m.sealed&&m.hatch)return '封舱';
 if(m.cloaked)return '隐形';
 if(episode===5&&m.type==='manta'&&m.exposed>0)return '显形';
 if(m.cast>0)return '炮击';
 if(m.linked)return '修复';
 if(m.cover>g.t)return '守护';
 if(m.approach?.kind==='air'&&m.p.y>1.3)return '空袭';
 if(m.approach?.kind==='roof'&&m.cursor<m.approach.lengths[2])return '高台突袭';
 return '';
}
