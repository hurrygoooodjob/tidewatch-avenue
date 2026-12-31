// Eight independent entry points with optional carry-over. Simulation, telegraphs and accessibility cues all use g.t.
let episode=validWave(new URLSearchParams(location.search).get('wave')),checkpoint=null,battleStart=null;
let carrier=null,encounter=null,lowFlash=false,feedback=null;
const systemAudio=makeTideSound();
const sfx=(name,p=null,n=1,channel=null)=>systemAudio.play(name,p,n,channel);
const shipNames=['冲刺引擎','发射巢','核心'];
const shipPhase=['','空中压制','迫降反扑','核心过载'];
const wingHealth=200;
const firstRaid=[
 [0,'brute',0,-8.7,218],[1.12,'bug',-.84,-15,60],[1.47,'bug',.95,-18,62],
 [4.7,'wolf',-1.72,-14,94],[5.3,'wisp',1.38,-16,100],[6.3,'brute',.6,-19,196],
 [8,'wolf',1.59,-17,99],[10.8,'bug',-.52,-12,82],
 [13.9,'brute',-.36,-14,245],[14.4,'brute',.73,-18,215],[15,'wolf',1.92,-20,88],
 [16.2,'wisp',-1.55,-17,105],[18.7,'wolf',-1.74,-21,107],
 // The last push splits between the south entrance and the west arcade.
 [19.5,'brute',-.7,-12,195],[20.1,'wolf',1.25,-16,92],[20.7,'brute',1.1,-14,194],[21.6,'wolf',-1.16,-16,97],
 [22.5,'wolf',-.42,-14,98],[23.4,'brute',.48,-12,174]
];
const cellFull=()=>g.gridUntil>g.t;
function newSession(wave,carry=null){
 clearRockets();checkpoint=carry;battleStart=null;
 releaseLook();
 paused=false;g.running=false;g.end='';showConfig(false);panel(g,active,false);
 g.forgeUntil=0;g.forgeCount=0;
 episode=validWave(wave);
 if(mixLevel&&channelVolumes.music&&!document.getElementById('score-'+episode))districtMusic(episode);
 atlas.load(episode);
 Object.assign(g,{life:12,wave:episode,gold:chapter().gold,deviceHits:0,hatched:0,rockets:[],escaped:0,combos:0,assists:0,interrupts:0,kills:0,rest:0,next:0,sent:0,tower:0,elapsed:0,
   ending:0,gridUntil:0,gridAt:0,gridUsed:0,priority:null,until:0,warning:0});
 systemAudio.pause(false);
 chooseTeam();
}
function selectEpisode(wave,play=false,carry=null){
 if(document.activeElement?.tagName==='BUTTON')document.activeElement.blur();
 newSession(wave,carry);
 try{
   const u=new URL(location.href),q=u.searchParams;
   q.set('wave',episode);
   for(const key of ['training','perch','room','building','view'])q.delete(key);
   if(!eye){q.set('view','shoulder');if(!play)q.set('perch','atlas')}
   history.replaceState(null,'',u);
 }catch{}
 sfx('switch',null,.67);
 if(play)run();
}
// A deployment belongs to one wave. On retry restore its exact gold and
// purchases, not the wave's minimum budget plus the purchases a second time.
function captureDeployment(){
 const positions=team.map(h=>{
   const p=(h.jump?.to||h.leap?.b||h.p).clone();
   p.y=floorAt(p);return p;
 });
 return {episode,active,checkpoint,positions,doors:team.map(h=>!!h.previewDoor&&dist(h.home,h.p)<.04),ranks:team.map(h=>h.ranks.slice()),gold:g.gold,
   yaw,pitch,focus,previewWide,previewOrbit,params:new URLSearchParams(location.search)};
}
function restoreDeployment(saved){
 selectEpisode(saved.episode,false,saved.checkpoint);
 active=saved.active;g.gold=saved.gold;
 for(const h of team){
   const p=saved.positions[h.id];
   h.home.copy(p);h.p.copy(p);h.floor=p.y;h.ranks=saved.ranks[h.id].slice();h.previewDoor=saved.doors[h.id];
 }
 setupBar(active);yaw=saved.yaw;pitch=saved.pitch;focus=saved.focus;
 previewWide=saved.previewWide;previewOrbit=saved.previewOrbit;
 const room=doorRoom(player());if(room)sightDummy(room);
 try{
   const u=new URL(location.href);
   for(const k of ['room','perch','building']){
     u.searchParams.delete(k);
     if(saved.params.has(k))u.searchParams.set(k,saved.params.get(k));
   }
   if(saved.previewWide&&!eye)u.searchParams.set('perch','atlas');
   history.replaceState(null,'',u);
 }catch{}
 render(g.t,0);overlay();
}
function retryEpisode(){
 if(!g.running&&(drill||dodgePractice)){
   pause(false);retryPractice();return;
 }
 if(!g.running||!battleStart){selectEpisode(episode,!!g.running,checkpoint);return}
 restoreDeployment(battleStart);
 run();
}
function deploy(type,x,z,hp,order=null){
 const m=spawn(order?.kind==='air'&&type!=='manta'?'wisp':type,x,z);
 m.hp=m.max=hp;
 if(order)joinApproach(m,order);
 return m;
}
function createBoss(dummy){
 const m=spawn('boss',0,-8.25,dummy);
 m.hp=m.max=2660;
 const s={phase:1,left:1,right:1,health:1,flash:[0,0,0],frozen:false,wind:0,dash:0,attack:'',land:0,dead:false,lowFlash};
 encounter={m,s,arms:[wingHealth,wingHealth],born:g.t,phaseAt:g.t,next:g.t+2.9,cycle:0,last:g.t,order:null,rush:null,stun:0,
   aux:g.t+3.9,seq:0,count:[0,0,0],counterUntil:0};
 m.body.reset();m.body.update(g.t,0,s);m.body.root.updateMatrixWorld(true);
 if(!dummy){
   sfx('boss',m.p);
   atmosphere.event('boss',m.p);
   say('拆引擎阻止冲刺  ·  拆发射巢截断增援',2.8);
 }
 return m;
}
function partPos(m,i){
 return m.body.parts[i].getWorldPosition(new V());
}
function bossTarget(m){
 if(m.type!=='boss'||!encounter||encounter.s.phase!==1)return 2;
 const a=encounter.arms;return a[0]&&(!a[1]||a[0]<=a[1])?0:1;
}
function aimShip(m,o,ray,best){
 const s=encounter.s;
 for(const i of [0,1,2]){
   if(i<2&&!encounter.arms[i])continue;
   const p=partPos(m,i),q=p.clone().sub(o),len=q.dot(ray);if(len<.1||!clearLine(o,p))continue;
   const miss=q.addScaledVector(ray,-len).length(),r=(i<2?.91:s.phase===1?1.19:1.31)+Math.min(.28,len*.02);
   const weight=miss+.008*len;
   if(miss<=r&&weight<best.metric)best={p,m,part:i,metric:weight};
 }
 return best;
}
function breach(n,msg){
 g.life=Math.max(0,g.life-n);redUntil=g.t+.35;
 sfx('breach',relay.tower);say(msg+'  ·  中继站 −'+n);
 if(!g.life)finish('loss');
}
function cancelAttack(b,delay){
 b.order=null;b.rush=null;b.next=g.t+delay;b.s.wind=0;b.s.dash=0;b.s.attack='';
 const m=b.m;
 for(let i=windups.length-1;i>=0;i--)if(windups[i].m===m)windups.splice(i,1);
 m.wind=null;
}
function exposeCore(b){
 if(b.s.phase===1)return;
 b.counterUntil=g.t+2;
 magic.burst(partPos(b.m,2),'spark',1.6);
 sfx('perfect',null,.82);
}
function strikeBoss(m,n,kind,h,part,manual=h===player()){
 const b=encounter,s=b.s,cold=m.freeze>0,combining=cold&&kind==='sun';
 if(s.phase===2&&s.land<1){
   if(manual){textAt(partPos(m,2),'迫降防护','#a6e4ff');sfx('armor',null,.6)}
   return;
 }
 const selected=part??2;
 let idx=selected,amount=n;
 if(s.phase===1){
   if(idx>=2||!b.arms[idx]){
     idx=bossTarget(m);
     // Armour transmits some kinetic energy. Direct hits and combinations are much faster.
     amount*=combining?.9:kind==='slash'?.69:kind==='sun'?.52:.26;
   }
   if(!manual)amount*=.41;
 }else{
   idx=2;if(!manual)amount*=s.phase===3?.30:.46;
   if(s.phase===3)amount*=1.18;
   if(manual&&g.t<b.counterUntil)amount*=1.25;
   // Close strikes risk the carrier's dash and cannot pick out either wing.
   if(manual&&kind==='slash')amount*=1.13;
 }
 amount=Math.max(1,Math.round(amount));
 const pt=partPos(m,selected<2&&b.arms[selected]?selected:2);
 s.flash[selected]=1;
 if(manual){
   hitUntil=g.t+.13;stats.hits++;
   byId('hit').dataset.tone=cold?'ice':s.phase===1&&selected===2?'metal':'hit';
   textAt(pt,(s.phase===1&&selected===2?'护甲  ':'')+amount,cold?'#98ffff':selected<2?'#ffbb7a':'#fff8c8');
   sfx(s.phase===1&&selected===2?'armor':'hit',null,.77);
   feedback.sparks(pt,selected<2||s.phase===1?0xffb052:0xff6a51,7);
 }
 if(m.dummy)return;
 if(combining&&b.order){
   cancelAttack(b,3.45);
   b.stun=1.15;
   g.interrupts++;
   if(s.phase===1)sfx('perfect');
   else exposeCore(b);
   say('冰光打断  ·  攻击解除',1.6);
 }
 if(s.phase===1){
   b.arms[idx]=Math.max(0,b.arms[idx]-amount);
   s.left=b.arms[0]/wingHealth;
   s.right=b.arms[1]/wingHealth;
   if(!b.arms[idx]){
     if(manual){hitUntil=g.t+.24;byId('hit').dataset.tone='kill'}
     const p=partPos(m,idx);
     sfx('break',p);magic.burst(p,'spark',1.9);feedback.sparks(p,0xffb03e,25);
     textAt(p,shipNames[idx]+'损毁','#ffe284');g.gold+=6;
     if(b.order?.part===idx||idx===0&&b.rush)cancelAttack(b,2.1);
     say(idx?'发射巢损毁  ·  停止放飞侦察机':'引擎损毁  ·  空中冲刺已解除',2);
     if(!s.left&&!s.right){
       s.phase=2;b.phaseAt=g.t;b.stun=0;cancelAttack(b,2.75);b.aux=g.t+4.8;
       b.landFrom=m.p.clone();sfx('crash',m.p);say('母机迫降  ·  瞄准红眼或近战破核',2.6);
     }
   }
   return;
 }
 m.hp=Math.max(0,m.hp-amount);s.health=m.hp/m.max;
 if(s.phase===2&&m.hp<=m.max*.52){
   s.phase=3;b.phaseAt=g.t;b.stun=0;cancelAttack(b,1.8);
   sfx('alarm',m.p);magic.burst(pt,'claw',1.28);say('核心过载  ·  冰光连携打断吸能脉冲',2.55);
 }
 if(!m.hp){
   cancelAttack(b,99);s.dead=true;g.kills++;g.gold+=14;m.dead=true;
   sfx('crash',pt);magic.burst(pt,'sun',2.3);feedback.sparks(pt,0xffcf80,36);
   for(const v of mobs)if(!v.dead){magic.burst(mid(v),'ice',.85);removeMob(v)}
   celebrate();
 }
}
function celebrate(){
 if(g.ending)return;
 systemAudio.quietScore();
 cancelSight();mouseDown=false;if(phoneMode)clearInputs();
 for(const h of team){h.charge?.cancel?.();h.charge=null}
 g.ending=g.t+1.95;g.ice=g.launched=null;g.gridUntil=0;windups.length=0;
 atmosphere.event('gridOff');atmosphere.event('restore');sfx('restore',relay.tower);
 say(episode===8?'母机击破  ·  星环复电':'街区安全  ·  中继站在线',2.4);
}
function requestFrost(){
 if(!g.running||paused||g.ending||topView)return;
 const h=team[1],m=pickedTarget()?.m||aim().m;
 if(h===player()){say('你已接管霜弦  ·  '+skillKey(3)+' 发射冷冻弹');return}
 if(!m||m.dead){say(phoneMode?'先对准目标，再点冰援':'准星对准目标再按 G');return}
 if(h.dead){say('霜弦正在归队');return}
 if(!canTarget(h,m)){say('霜弦射界受阻  ·  换个目标');return}
 if(g.launched?.until>g.t){say('冷冻弹已发射');return}
 g.priority=m;
 if(g.ice&&g.ice.m!==m){g.ice.m=m;g.ice.noted=false}
 say(h.cds[3]>.1?'已标记  ·  霜弦冷却 '+Math.ceil(h.cds[3])+' 秒':'霜弦收到  ·  优先冻结标记目标');
 sfx('switch',h.p,.6);
}
function activateGrid(){
 if(!g.running||paused||g.ending||topView)return;
 if(g.gridAt>g.t){say(chapter().tool+'充能  '+Math.ceil(g.gridAt-g.t)+' 秒',.7);return}
 if(episode===8){orbitalFire();return}
 g.gridUsed++;
 if(middleWave()){
   const c=chapter();g.gridUntil=g.t+c.duration;g.gridAt=g.t+c.cool;
   sfx(c.sound,null,1,'field');say(c.tool+'  ·  已启动 '+c.duration+' 秒');
   if(episode===2||episode===3)bgTrigger();
   if(episode===4)forgeTrigger();
   if(episode===6||episode===7)adTrigger();
   streetTool(0);return;
 }
 g.gridUntil=g.t+5;g.gridAt=g.t+17;atmosphere.event('grid',relay.tower);
 sfx('grid',new V());say('环形电网  ·  五秒截停',1.4);
}
function tickGrid(){
 if(!g.gridUntil)return;
 if(!cellFull()){g.gridUntil=0;atmosphere.event('gridOff');return}
 for(const m of mobs){
   if(m.dead||m.dummy||m.type==='boss'||Math.abs(dist(m.p,relay.tower)-8)>2||m.p.y-terrainY(episode,m.p.x,m.p.z)>1||m.trapped===g.gridUsed)continue;
   m.trapped=g.gridUsed;g.deviceHits++;m.root=2.25;m.slow=3.2;
   magic.field(ground(m.p),'shield',1.1,1.78);damage(m,73,'tower');sfx('hit',m.p,.6);
   if(m.flanker){
     magic.line(relay.tower,mid(m),'tower',.25);
     say('电网截住南巷重甲  ·  趁现在集火',1.35);
   }
 }
}
function addHunters(b){
 if(mobs.length>7)return;
 // Each pair splits across two bearings, so even a fast kill sees the flankers.
 for(let k=0;k<2;k++){
   const slot=b.seq++%bossEntries.length+1;
   const [,role,x,z]=bossEntries[slot-1];
   deploy(role,x,z,b.s.phase===1?66:b.s.phase===3?93:81,elevatedOrder(8,slot));
 }
}
function signalAttack(b){
 const {s,m}=b;
 let type=s.phase===1?(s.right&&(!s.left||!(b.cycle++%2))?'drone':'dash'):s.phase===2?'dash':'pulse';
 const part=type==='drone'?1:s.phase===1?0:2;
 const duration=type==='drone'?1.7:type==='dash'?1.55:3.1;
 b.order={part,type,start:g.t,at:g.t+duration,duration,pos:ground(player().p)};
 s.attack=type;sfx('alarm',m.p,.9);
 if(type==='dash'){
   const w={m,h:player(),pos:b.order.pos.clone(),at:b.order.at+.38,time:duration+.38,radius:1.85,practice:false,ship:true};
   windups.push(w);m.wind=w;
 }
}
function executeAttack(b){
 const {type,pos}=b.order,m=b.m,s=b.s;
 b.count[type==='dash'?0:type==='drone'?1:2]++;
 b.order=null;s.wind=0;
 if(type==='drone'){
   sfx('drone',partPos(m,1));
   const side=b.count[1]%2?1:-1;
   const escort=deploy('bug',side*1.29,m.p.z+1.16,83);
   escort.p.x=m.p.x+side*1.29;clipAgent(escort);escort.spd=2.92;
   const wing=deploy('wisp',0,-12,83,elevatedOrder(8,side>0?7:4));
   for(const v of [escort,wing])magic.bolt(partPos(m,1),mid(v),'claw',.22);
   s.attack='';b.next=g.t+3.1;
 }else if(type==='dash'){
   // Keep the full wingspan inside the avenue. The cannon fires at the
   // telegraphed spot, including a roof target, from the end of the charge.
   const travel=s.phase===1?.55:2.12;
   b.rush={at:g.t,from:m.p.clone(),pos:new V(clamp(pos.x,-travel,travel),0,clamp(pos.z-2.55,m.p.z+.6,4.55))};
   sfx('dash',m.p);
 }else{
   const p=partPos(m,2);
   magic.line(p,relay.tower,'claw',.33);magic.burst(relay.tower,'claw',1.5);
   sfx('crash',relay.tower,.66);
   const stolen=Math.max(0,Math.min(188,Math.floor(m.max*.52)-m.hp));
   m.hp+=stolen;s.health=m.hp/m.max;
   if(stolen){
     magic.line(relay.tower,p,'link',.46);
     textAt(p,'吸能  +'+stolen,'#ff9ada');
   }
   breach(3,'过载脉冲');
   b.next=g.t+3.25;s.attack='';
 }
}
function tickCarrier(dt){
 const b=encounter;if(!b||b.m.dead||b.m.dummy)return;
 const {m,s}=b,age=g.t-b.phaseAt;
 b.stun=Math.max(0,b.stun-dt);
 s.exposed=g.t<b.counterUntil;
 if(s.phase===2&&s.land<1){
   s.land=clamp(age/1.15,0,1);m.p.lerpVectors(b.landFrom,new V(0,0,-5.2),s.land);
   if(s.land>=1){
     atmosphere.event('blackout',m.p);sfx('blackout',m.p);magic.burst(ground(m.p),'spark',2);
     feedback.sparks(mid(m),0xff935b,30);
   }
   return;
 }
 if(b.rush){
   const {at,from,pos}=b.rush,u=clamp((g.t-at)/1.32,0,1);
   if(m.freeze>0){
     cancelAttack(b,3.6);b.stun=1.2;
     return;
   }
   s.dash=u<.32?u/.32:1-(u-.32)/.68;
   m.p.lerpVectors(from,pos,Math.sin(s.dash*Math.PI*.5));
   if(u>=1){b.rush=null;s.dash=0;s.attack='';b.next=g.t+2.55}
   return;
 }
 const stopped=m.freeze>0||b.stun>0;
 if(!stopped){
   const z=s.phase===1?-8.25+.75*Math.sin(age*1.36):s.phase===2?-5.2:-4.9;
   m.p.z+=(z-m.p.z)*Math.min(1,dt*2.4);
   m.p.x+=((s.phase===1?.55*Math.sin(age*.68):s.phase===3?1.59*Math.sin(age*.9):0)-m.p.x)*Math.min(1,dt*3);
 }
 if(b.aux<=g.t){addHunters(b);b.aux=g.t+(s.phase===1?5.1:s.phase===2?4.15:4.55)}
 if(b.order){
   if(stopped){
     b.order.at+=dt;
     if(m.wind)m.wind.at+=dt;
   }
   s.wind=clamp(1-(b.order.at-g.t)/b.order.duration,0,1);
   if(b.order.at<=g.t&&!stopped)executeAttack(b);
 }else if(!stopped&&g.t>b.next)signalAttack(b);
}
function planWave(dt){
 if(g.ending){if(g.t>=g.ending)finish('win');return}
 if(episode===8){tickCarrier(dt);return}
 const list=districtRaids[episode]||firstRaid;
 while(g.sent<list.length&&list[g.sent][0]<=g.elapsed){
   const [time,type,x,z,hp]=list[g.sent++];
   const health=time>=4?Math.round(hp*reinforcementVitality[episode]):hp;
   const m=deploy(type,x,z,health,elevatedOrder(episode,g.sent));
   if(episode===2||episode===3)bgDeploy(m,g.sent);
   if(episode===6||episode===7)adDeploy(m,g.sent);
   if(episode===1&&time>=19.5&&m.approach.sector===4&&type==='brute'){
     m.flanker=true;
     sfx('incoming',m.p,.85);
     magic.field(ground(m.p),'claw',1.48,1.1);
   }
   if(episode===5&&g.sent===1){
     // A lighthouse pass reveals the first ray before the player uses X.
     m.exposed=3.65;
     m.cloaked=false;
     m.beacon=true;
   }
 }
 if(middleWave())streetTool(dt);else tickGrid();
 if(!g.end&&g.sent===list.length&&!g.rockets.length&&!mobs.some(m=>!m.dead&&!m.hunt))celebrate();
}
function prepareFight(){
 if(g.running||paused)return;
 if(exitPractice())leaveAtlas();
 const id=active;
 // Street positions count as deliberate deployment, just like roofs and rooms.
 battleStart=captureDeployment();
 for(const h of team)h.home.copy(battleStart.positions[h.id]);
 clearShot();drill=null;
 for(const h of team){
   h.dead=0;h.hp=h.max;h.skill='';
 }
 active=id;g.running=true;
 if(episode===8)createBoss(false);
 else {planWave(0);if(middleWave())say(chapter().tip,2.5)}
 const entrance=doorRoom(player());
 if(roomAt(player().p)||battleStart.focus===null){cameraAt()}
 else if(entrance&&!deckAt(player().p.x,player().p.z)){
   pointAt(entrance.at(0,entrance.base+1.4,0));cameraAt();
 }else center();
 if(active!==1)support(team[1],0);drawBar(g,team,active,topView,eye);missionUI();lock();
}
