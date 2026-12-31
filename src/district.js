// Chapter data is shared by the live preview, checkpoints, street controls and encounters.
const chapters=[null,
 {name:'冰光连携',type:'brute',enemy:'重甲机',tool:'路口电网',tip:'等待青色提示，松开 R 接住冷冻弹',ranks:[0,0,0,0],gold:0,tint:'#9cffff'},
 {name:'极速封锁',type:'racer',enemy:'疾轮机',tool:'升降路障',tip:'疾轮机加速时，按 X 升起环形路障',ranks:[1,0,0,0],gold:4,tint:'#ffce69',duration:5,cool:12,sound:'barrier'},
 {name:'卵舱危机',type:'hive',enemy:'孵化蟹',tool:'消防水幕',tip:'先按 X 冲洗卵舱，再击破孵化蟹',ranks:[1,0,0,1],gold:6,tint:'#83f4b0',duration:5,cool:13,sound:'hydrant'},
 {name:'重盾压境',type:'bastion',enemy:'盾甲龟',tool:'电磁脉冲',tip:'等盾阵汇合，按 X 同时击穿多面重盾',ranks:[1,0,1,1],gold:8,tint:'#80caff',duration:4,cool:14,sound:'emp'},
 {name:'雾中猎影',type:'manta',enemy:'幻影鳐',tool:'探照灯',tip:'灯塔照出首只飞鳐  ·  先集火金色目标',ranks:[1,1,1,1],gold:10,tint:'#f3a0ff',duration:7,cool:14,sound:'searchlight'},
 {name:'高空截击',type:'mortar',enemy:'迫击蛛',tool:'防空炮',tip:'炮击倒计时时按 X，防空炮会同时打击空中护卫',ranks:[1,1,1,2],gold:12,tint:'#ff956a',duration:7,cool:11.5,sound:'flak'},
 {name:'断链风暴',type:'warden',enemy:'织网使',tool:'高压过载',tip:'紫色修复链出现后，按 X 断链并集火核心',ranks:[2,1,1,2],gold:15,tint:'#ddadff',duration:5,cool:15,sound:'overload'},
 {name:'母机决战',type:'boss',enemy:'重装母机',tool:'轨道炮',tip:'先拆两翼，按 X 打断冲刺或核心吸能',ranks:[2,1,2,2],gold:18,tint:'#ffb57f'}
];
const chapter=()=>chapters[episode];
const middleWave=()=>episode>1&&episode<8;
const validWave=value=>/^[1-8]$/.test(String(value))?Number(value):1;
// Opening targets retain their original combo timings. Later groups vary by chapter.
const reinforcementVitality=[null,1.13,1.10,1.17,1.24,1.012,.995,1.015,1];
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
 4:[[0,'sww'],[4.2,'ssb'],[9.8,'rsh'],[15,'swsw'],[20.4,'srsh'],[23.4,'ss']],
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
   const child=deploy('bug',sign*1.1,Math.min(v.z-.6,10),47+episode*2);
   redirectStreet(child,v.x+sign*.8,v.z-.25*sign);
   child.spd=episode===3?3.6:2.68;child.young=true;child.brawl=1;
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
 if(m.armor>0){
   const loss=n*(kind==='sun'?1.2:.7);
   if(loss>=m.armor)breakArmor(m);else m.armor-=loss;
   n*=kind==='sun'?.72:.34;
 }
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
 g.rockets.push({a,b,dot,halo,arc,time:0,duration:2.05});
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
     magic.burst(p,'spark',1.1);sfx('break',p);removeRocket(i);
     g.deviceHits++;say('防空炮  ·  拦截成功');continue;
   }
   if(u>=1){
     magic.burst(p,'claw',1.58);removeRocket(i);breach(2,'炮弹命中');
     if(g.end)return;
   }
 }
}
function specialMove(m,dt){
 m.age+=dt;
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
 }else if(m.type==='warden'){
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
   const range=dist(m.p,relay.tower),height=m.p.y-terrainY(episode,m.p.x,m.p.z);
   if(episode===2&&(range<6.36||range>9.22||height>1)||episode===3&&(range>18.3||height>2.45))continue;
   if(episode===6){
     if(m.type!=='mortar'){
       // A flak burst catches the flying escort but never stuns the ground column.
       if(m.approach?.kind!=='air')continue;
       m.trapped=g.gridUsed;g.deviceHits++;damage(m,73,'device');
       magic.burst(mid(m),'spark',.87);continue;
     }
     if(m.fired||m.cast<=0)continue;
     m.fired=true;m.cast=0;m.root=2.1;
     magic.line(new V(Math.sign(m.p.x||1)*2.76,1.65,-2.65),mid(m),'tower',.22);
     textAt(mid(m),'拦截','#fff3ac');sfx('break',m.p,.72);
   }
   m.trapped=g.gridUsed;g.deviceHits++;
   let amount=0;
   switch(episode){
     case 2:
       m.boost=0;m.dashed=true;m.root=Math.max(m.root,2.05);
       if(m.approach){m.cursor=Math.max(0,m.cursor-.49);m.p.copy(approachPoint(m.approach,m.cursor))}amount=64;sfx('metal',m.p);break;
     case 3:
       m.slow=3.3;m.sealed=true;amount=m.hatch?96:40;
       if(m.hatch)textAt(mid(m),'卵舱封闭','#82ffe3');break;
     case 4:
       breakArmor(m);m.root=Math.max(m.root,1.13);amount=41;break;
     case 5:
       m.silenced=g.gridUntil-g.t;
       m.cloaked=false;
       m.exposed=m.silenced+.65;
       m.slow=3.4;
       if(m.type==='manta'){
         magic.burst(mid(m),'spark',.8);
         m.tagged=true;
         amount=57;
       }else amount=19;
       break;
     case 6:amount=115;break;
     case 7:
       m.silenced=g.gridUntil-g.t;m.cover=0;m.linked=false;m.root=Math.max(m.root,.86);
       amount=m.type==='warden'?135:68;
       magic.line(new V(Math.sign(m.p.x||1)*2.72,1.89,-3.02),mid(m),'link',.18);
       break;
   }
   feedback.sparks(mid(m),episode===3?0x90e7ff:0xffcc7b,7);
   if(amount)damage(m,amount,'device');
 }
 advanceRockets(dt);
}
function streetOrder(){
 if(g.ending||!g.running)return '';
 if(g.rockets.length)return '炮弹来袭  ·  '+(episode===6&&g.gridAt<=g.t?'按 X 拦截':'中继站告急')+'  '+Math.max(0,g.rockets[0].duration-g.rockets[0].time).toFixed(1)+'s';
 const charging=mobs.find(m=>m.cast>0&&!m.dead);
 if(charging)return '迫击蛛蓄力  ·  '+(episode===6&&g.gridAt<=g.t?'X 防空拦截':'优先击毁')+'  '+((1-charging.cast)*2.55).toFixed(1)+'s';
 if(episode===5){
   const rays=mobs.filter(m=>m.type==='manta'&&!m.dead&&!m.dummy);
   if(cellFull()&&rays.length)return '已照出 '+rays.length+' 只飞鳐  ·  集火';
   const hidden=rays.find(m=>m.cloaked);
   if(!hidden)return '';
   const side=relativeBearing(hidden.p);
   if(g.gridAt<=g.t)return side+'隐形飞鳐  ·  '+(phoneMode?'点探照灯':'按 X 照明');
   return side+'隐形飞鳐  ·  开火显形';
 }
 if(g.gridAt>g.t||!mobs.some(m=>!m.dead&&m.special?.wave===episode))return '';
 const prompt=['','','疾轮冲刺  ·  X 升路障','卵舱未封  ·  X 开水幕','重盾来袭  ·  X 破甲','','','修复链  ·  X 过载'];
 const ready=mobs.some(m=>!m.dead&&[false,false,m.boost>0,m.hatch&&!m.sealed&&dist(m.p,relay.tower)<=18.3,m.armor>0,m.cloaked,false,m.linked][episode]);
 return ready?prompt[episode]:'';
}
function enemyStatus(m){
 if(m.dummy)return '';
 if(m.hunt)return ({front:'前门',back:'后门',window:'攀窗'})[m.hunt.entry]+'追猎犬';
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
