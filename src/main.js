// Projection is a view of the simulation. Only switchHero changes control ownership.
const T=THREE,V=T.Vector3,canvas=byId('gl'),clamp=T.MathUtils.clamp;
initRooms();
const scene=new T.Scene(),cam=new T.PerspectiveCamera(56,1,.04,150),high=new T.OrthographicCamera(-20,20,20,-20,.1,165);
const modelView=new T.OrthographicCamera(-36,36,36,-36,.1,190);
const lodgeLight=new T.PointLight(0xffcd96,0,8,1.42);scene.add(lodgeLight);
scene.add(cam);high.position.set(0,65,22);high.lookAt(0,1,3.5);
const renderer=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',alpha:false});
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
const marks=byId('markers'),ctx=marks.getContext('2d');
const viewSettings=phoneMode?'tidewatch.phone.view':'tidewatch.v09.view';
let nice=!phoneMode,width,height;
try{
 const saved=JSON.parse(localStorage.getItem(viewSettings)||'null');
 if(typeof saved?.nice==='boolean')nice=saved.nice;
 if(Number.isFinite(saved?.turn))byId('sens').value=saved.turn;
}catch{}
renderer.shadowMap.enabled=nice;
renderer.shadowMap.autoUpdate=false;
let nextShadow=0,shadowView=null,shadowWave=0,lightFrame=false,pressureTime=0;
// The actor blobs and muzzle responses refresh every frame. The sun is
// fixed, so cache its expensive district-wide depth map between updates.
function lightingFrame(t,dt){
 if(dt>0){
   if(dt>.022)pressureTime=Math.min(1,pressureTime+Math.min(dt,.04));
   else pressureTime=Math.max(0,pressureTime-dt*(lightFrame?.3:1));
   if(pressureTime>.8)lightFrame=true;
   if(pressureTime<.08)lightFrame=false;
 }
 if(nice&&(t>=nextShadow||shadowView!==view||shadowWave!==episode||t<nextShadow-.24)){
   renderer.shadowMap.needsUpdate=true;
   shadowView=view;shadowWave=episode;nextShadow=t+(inAtlas()?.22:lightFrame?.12:.063);
 }
}
setText(byId('quality'),nice?'精细画质':'流畅画质');
function saveView(){
 try{localStorage.setItem(viewSettings,JSON.stringify({nice,turn:+byId('sens').value}))}catch{}
}
function resize(){
 width=Math.max(innerWidth,1);height=Math.max(innerHeight,1);
 const ratio=width/height,dpr=nice?Math.min(devicePixelRatio||1,1.65,Math.sqrt(3250000/(width*height))):Math.min(phoneMode?1.15:.82,Math.sqrt((phoneMode?750000:1300000)/(width*height)));
 renderer.setPixelRatio(dpr);renderer.setSize(width,height,false);
 cam.aspect=ratio;cam.fov=56+clamp(21*(1.55/ratio-1),0,21);cam.updateProjectionMatrix();
 const h=Math.max(32,29/ratio);high.top=h;high.bottom=-h;high.left=-h*ratio;high.right=h*ratio;high.updateProjectionMatrix();
 const scale=Math.min(2,Math.sqrt((phoneMode?2000000:3000000)/(width*height)));
 marks.width=width*scale;marks.height=height*scale;ctx.setTransform(scale,0,0,scale,0,0);
}
resize();
function redrawSize(){
 radarPosition=null;resize();
 // Resizing a canvas clears its buffer, including under the pause sheet.
 if(paused&&team.length){render(g.t,0);overlay()}
}
addEventListener('resize',redrawSize);
function softMap(){
 const c=document.createElement('canvas');c.width=c.height=128;
 const k=c.getContext('2d'),r=k.createRadialGradient(64,64,0,64,64,64);
 for(const [p,a] of [[0,1],[.15,.78],[.36,.32],[.63,.094],[1,0]])r.addColorStop(p,'rgba(255,255,255,'+a+')');
 k.fillStyle=r;k.fillRect(0,0,128,128);return new T.CanvasTexture(c);
}
const haloMap=softMap();
function glow(parent,x,y,z,color,size,opacity){
 const sp=new T.Sprite(new T.SpriteMaterial({map:haloMap,color,blending:T.AdditiveBlending,transparent:true,opacity,depthWrite:false}));
 sp.scale.setScalar(size);sp.position.set(x,y,z);parent.add(sp);return sp;
}
const lens=makeLens(renderer,scene);
const relay=buildRelay(scene,glow),magic=makeMagic(scene,glow);
const blobM=new T.MeshBasicMaterial({color:0x100925,transparent:true,opacity:.82,map:haloMap,depthWrite:false});
const blobG=new T.PlaneGeometry(1,1);
function shadow(root,diam){
 const m=new T.Mesh(blobG,blobM);m.rotation.x=-Math.PI/2;m.position.y=.046;m.scale.setScalar(diam);root.add(m);return m;
}
function blob(parent,w,h,opacity){
 const m=shadow(parent,1);m.scale.set(w,h,1);m.position.y=.025;
}
const atlas=makeAtlas(),tracers=gunFire(scene,glow);
let atmosphere;
const devices=makeStreetDevices(scene,glow);
const rocketBody=new T.OctahedronGeometry(.265),rocketPaint=new T.MeshBasicMaterial({color:0xffd582});
 feedback=makeFeedback();
const melee=makeMeleeFX(scene,glow),guides=makeSpellGuides(scene),dangerRing=makeDangerRing();
const roster=['mage','archer','gale'].map((type,role)=>{
 const job=chosen[role],body=makeCrew(role,glow),hands=makeStreetHands(role,glow);scene.add(body.root);cam.add(hands.root);
 const shade=shadow(body.root,2.4),p=body.root.position;
 hands.root.visible=body.root.visible=false;
 const max=[120,116,185,145,174,130][job];
 return {type,job,id:-1,body,hands,p,shadow:shade,jump:null,land:0,slamReady:0,home:p.clone(),hp:max,max,cds:[0,0,0,0],ranks:[0,0,0,0],atk:0,shotPulse:0,pose:0,walk:0,dir:0,dead:0,guard:0,shield:0,aim:null,lock:0};
});
let team=[];
const g={t:0,running:false,life:12,wave:1,gold:0,combos:0,kills:0,rest:0,next:0,sent:0,tower:0,elapsed:0,end:'',ice:null,notice:'',until:0};
const mobs=[],pending=[],floaters=[],held={},pool=new Map();
let active=0,eye=new URLSearchParams(location.search).get('view')!=='shoulder',topView=false,paused=false,yaw=0,pitch=-.055,view=cam,mouseDown=false,travel=null,chase=null,hitUntil=0,redUntil=0,focus=null;
const player=()=>team[active],ground=(p)=>new V(p.x,floorAt(p)+.05,p.z),mid=(m)=>m.type==='boss'?partPos(m,2):new V(m.p.x,m.p.y+(m.size||1),m.p.z);
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
let nextId=0;
function spawn(type,x,z,dummy=false){
 const s=specialTypes[type];
 const info=s?[s.hp,s.speed,s.size]:{bug:[44,1.58,.62],wolf:[64,2.35,.72],brute:[135,1.19,1.18],wisp:[51,1.95,1.05],boss:[680,.83,1.52]}[type];
 let body;
 if(type==='boss'){
   if(!carrier){carrier=makeCarrier(glow);shadow(carrier.root,6)}
   body=carrier;
 }else body=pool.get(type)?.pop();if(!body){body=s?makeSpecialRaider(type,glow):makeRaider(type,glow);shadow(body.root,type==='boss'?4:1.9)}
 scene.add(body.root);body.root.position.set(x,0,z);body.root.rotation.y=type==='boss'?0:Math.PI;
 const pressure=Math.max(0,g.wave-3);
 const max=dummy?200:Math.round(info[0]*(1+(g.wave-1)*.17+.078*pressure**2+.08*pressure));
 const m={body,type,p:body.root.position,id:++nextId,size:info[2],hp:max,max,spd:info[1]*(1+g.wave*.036),freeze:0,root:0,brawl:0,slow:0,atk:.2,marked:0,pose:0,dead:false,dummy,walk:0};
 m.shade=body.root.children.find(o=>o.geometry===blobG);
 setupSpecial(m);assignRoute(m,x);mobs.push(m);return m;
}
function removeMob(m){
 if(m.dead)return;
 if(pickedUnit?.m===m)pickedUnit=null;
 m.dead=true;scene.remove(m.body.root);
 if(m.type==='boss')return;
 if(!pool.has(m.type))pool.set(m.type,[]);pool.get(m.type).push(m.body);m.p=m.p.clone();
}
function practice(){
 if(episode===8){createBoss(true);return}
 if(middleWave()){previewStreet();return}
 previewOpening();
}

// Forward is -Z. Aim uses one world point for ranged casts, mouse travel and switching optics.
const direction=()=>new V(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch));
// Side refers to the hero on screen, not the direction of the camera offset.
const frameKey='tidewatch.characterSide';
let framing=0;
try{
 const saved=Number(localStorage.getItem(frameKey));
 if([-1,0,1].includes(saved))framing=saved;
}catch{}
let slide=framing,fromSide=framing,slideAt=-1;
function markFraming(){
 for(const b of byId('framing').querySelectorAll('button')){
   b.setAttribute('aria-pressed',String(Number(b.dataset.side)===framing));
 }
}
function setFraming(side){
 if(eye||paused||topView||side===framing)return;
 // Pin the point under the reticle through the whole shoulder sweep.
 cameraAt();
 const lock=aim();
 if(lock.grounded&&lock.p.distanceTo(eyePos())>.65)pointAt(lock.p);
 fromSide=slide;framing=side;slideAt=g.t;
 try{localStorage.setItem(frameKey,String(framing))}catch{}
 markFraming();
}
function eyePos(){
 const h=player(),soften=(eye?.18:.4)*Math.min(1.25,Math.max(0,h.p.y-h.floor));
 return h.p.clone().add(new V(0,1.68-soften-(h.roll?Math.sin(h.roll.phase*Math.PI)*.32:0)-.065*Math.sin(Math.PI*h.land),0));
}
let cameraDirty=false;
function cameraAt(){
 cameraDirty=false;
 const base=eyePos(),dir=direction(),a=player();
 // Movement, muzzle placement and both views use one heading.
 if(mousePilot()&&!inAtlas()){a.dir=yaw;a.body.root.rotation.y=-yaw}
 cam.position.copy(base);
 if(!eye){
   const u=clamp((g.t-slideAt)/.23,0,1);
   slide=fromSide+(framing-fromSide)*u*u*(3-2*u);
   const offset=-slide*Math.min(1.72,cam.aspect*1.5);
   // Step back in the middle so the character's feet clear the skill tray.
   const axial=1-Math.abs(slide),distance=4.86+2.52*axial;
   const rise=.72+axial*(.38+.92*clamp((-pitch-.08)*3.8,0,1));
   const end=base.clone().addScaledVector(dir,-distance).add(new V(Math.cos(yaw)*offset,rise,Math.sin(yaw)*offset));
   end.y=Math.max(.87,end.y);
   // Shorten the boom before the camera clips through a vehicle.
   if(!interiorBoom(base,end,a))for(let k=1;k<=22;k++){
     const p=base.clone().lerp(end,k/22);
     if(shoulderBlocked(p)){
       end.lerpVectors(base,end,Math.max(0,(k-1.45)/22));break;
     }
   }
   cam.position.copy(end);
 }
 // Cut away the relay when aiming out of it. Never hide the avatar under the camera.
 relay.post.visible=eye||topView||segment(base,cam.position,relay.tower)>1.6;
 cam.lookAt(base.addScaledVector(dir,focus||14.5));cam.updateMatrixWorld(true);view=topView?high:cam;
 high.updateMatrixWorld(true);if(inAtlas())setSurveyCamera();
 for(const h of team){
   h.body.root.visible=!h.dead&&(inAtlas()||topView||(h.id!==active?cam.position.distanceTo(mid(h))>.88:!eye&&cam.position.distanceTo(eyePos())>1.16));
   h.hands.root.visible=h.id===active&&eye&&!topView&&!inAtlas()&&!h.dead;
 }
}
function aim(ray=null){
 if(cameraDirty)cameraAt();
 const prefer=!ray&&pickedUnit;
 ray??=cam.getWorldDirection(new V());
 const origin=cam.position,d=ray.y<-.001?Math.max(0,(origin.y+1.45)/-ray.y):999;
 let best=null,metric=1e5,part=2;
 for(const m of mobs){
   if(m.dead)continue;
   if(m.type==='boss'){
     const ship=aimShip(m,origin,ray,{metric});
     if(ship.m&&clearLine(origin,ship.p)&&clearLine(chest(player()),ship.p)){best=m;metric=ship.metric;part=ship.part}
     continue;
   }
   const diff=mid(m).sub(origin),len=diff.dot(ray);if(len<.1)continue;
   const miss=diff.addScaledVector(ray,-len).length(),radius=m.type==='boss'?1.58:Math.max(.79,m.size*.93);
   if(miss<=radius+Math.min(.42,len*.023)&&miss+.007*len<metric&&clearLine(origin,mid(m))&&canTarget(player(),m)){best=m;part=2;metric=miss+.007*len}
 }
 // A small margin helps hold a moving target near the crosshair. A
 // different target under the crosshair always wins. Never turn the camera.
 if(prefer&&!best){
   const target=pickedTarget();
   if(target){
     const delta=target.p.clone().sub(origin),depth=delta.dot(ray);
     const radius=target.m.type==='boss'?(target.part<2?.91:1.31):Math.max(.79,target.m.size*.93);
     if(depth>0&&delta.addScaledVector(ray,-depth).length()<=radius+Math.min(1.35,depth*.06))
       return {...target,grounded:true};
   }
 }
 const end=origin.clone().addScaledVector(ray,Math.min(d,32));
 const p=best?(best.type==='boss'?partPos(best,part):mid(best)):clipLine(origin,end);
 return {p,m:best,part,grounded:d<34||!!best||p.distanceToSquared(end)>.001};
}
function pointAt(p){
 const v=p.clone().sub(eyePos());focus=Math.max(1,v.length());yaw=Math.atan2(v.x,-v.z);pitch=clamp(Math.atan2(v.y,Math.hypot(v.x,v.z)),-1.12,.68);
}
function center(){
 const picked=pickedTarget();
 if(picked){pointAt(picked.p);cameraAt();return}
 if(lookInside())return;
 if(g.running||player().floor>.1){
   const h=player(),combo=g.ice?.m||(g.launched?.until>g.t?g.launched.m:null);
   const threat=nextDanger(h)?.m;
   const chosen=canTarget(h,combo)?combo:canTarget(h,threat)?threat:canTarget(h,encounter?.m)?encounter.m:
    !g.running&&canTarget(h,mobs[0])?mobs[0]:streetFocus(h)||nearest(h.p,52,true,h);
   if(chosen){pointAt(mid(chosen));cameraAt();return}
 }
 if(deckAt(player().p.x,player().p.z)){pointAt(relay.tower);cameraAt();return}
 const z=player().p.z<-6?-20:-6.35;
 const target=encounter&&!encounter.m.dead?encounter.m:middleWave()&&player().p.z>0?mobs.find(m=>!m.dead&&m.p.z<player().p.z):null;
 pointAt(target?mid(target):new V(crossSection(episode,z).x,1.18,z));cameraAt();
}
function swap(){
 leaveAtlas();
 cameraAt();const old=aim().p;eye=!eye;pointAt(old);cameraAt();
}
const targetRing=new T.Mesh(new T.RingGeometry(.68,.716,42),new T.MeshBasicMaterial({color:0xffdc7c,transparent:true,opacity:.76,side:T.DoubleSide,depthWrite:false}));
targetRing.rotation.x=-Math.PI/2;
scene.add(targetRing);
function redrawActors(t,dt){
 for(const h of team){
   const a=h.id===active;
   h.body.root.rotation.y=a?-yaw:-h.dir;
   updateAirPose(h,t,dt,a);
 }
 for(const m of mobs)if(!m.dead){
   if(m.type==='boss')continue;
   if(m.shade){
     m.shade.position.y=.046+floorAt(m.p)-m.p.y;
     m.shade.visible=m.shade.position.y<.18;
   }
   m.body.update(t+m.id*.36,dt,m.walk,m.pose,'A',m.freeze>0,!!m.wind,m);
   if(m.recoil>0){
     const piece=m.body.root.children[0];piece.rotation.x+=.17*m.recoil;piece.rotation.z+=m.tilt*.09*m.recoil;
     piece.position.z+=.08*m.recoil;
   }
 }
}
let focalDistance=10;
function render(t,dt){
 relay.update(t);cameraAt();magic.protectView(view);updateLodgeLighting();redrawActors(t,dt);
 if(encounter){
   const {s,m}=encounter;s.lowFlash=lowFlash;s.frozen=m.freeze>0;
   m.body.update(t,dt,s);
 }
 feedback.animate(dt);hearBattle();
 const loc=aim();targetRing.visible=!inAtlas()&&!topView&&!!loc.m;if(loc.m){targetRing.position.copy(ground(loc.m.p));targetRing.scale.setScalar((loc.m.type==='boss'?1.85:1)+.06*Math.sin(t*4))}
 
 const desired=loc.m?clamp(eyePos().distanceTo(mid(loc.m)),8.7,16):10;
 focalDistance+=(desired-focalDistance)*(1-Math.exp(-dt*4));
 const distance=focalDistance+(eye?0:3.65);
 renderSight(loc);showThreat();
 atmosphere.update(t,dt);devices.update(t,dt,Math.max(0,g.gridUntil-g.t),lowFlash);atlas.update(t,dt);
 lightingFrame(t,dt);lens(view,t,topView||inAtlas(),eye,nice,distance);
 drawBar(g,team,active,topView,eye);
}

const durations=[[4.2,7,6,13],[4.3,5.4,8,12],[3.1,7.4,5.6,10.7],[3,6.5,4.65,11.2],[3.25,8.2,6.1,12.5],[3.65,7,5.4,12]];
const actives=[],stats={perfect:0,casts:[0,0,0,0],hits:0,shots:0,tower:0,freezes:0,changes:0};
const later=(seconds,fn)=>pending.push({at:g.t+seconds,fn});
function say(msg,seconds=1.5){g.notice=touchHint(msg);g.until=g.t+seconds}
function textAt(p,s,color='#fff0bd'){
 floaters.push({pos:p.clone(),s,color,t:g.t,ox:(Math.random()-.5)*22});
}
// Defenders hold the street while the hunter stalks a player upstairs.
// A teammate in that building may help. Explicit frost marks still work.
function defendAgainst(h,m){
 return !m.hunt||hunterResident(m.hunt.r,h)||g.priority===m;
}
function nearest(p,max=50,visibleOnly=false,hero=null){
 let best=null;
 for(const m of mobs)if(!m.dead&&(!visibleOnly||!m.cloaked)&&(!hero||(hero===player()||defendAgainst(hero,m))&&canTarget(hero,m))){const l=hero?p.distanceTo(m.p):dist(p,m.p);if(l<max){best=m;max=l}}
 return best;
}
// Immediate attacks use the current pilot. Delayed attacks keep the pilot
// who initiated the cast, even if control has moved to a different hero.
function damage(m,amount,kind,h,part,pilot=h===player()){
 if(!m||m.dead||m.falling)return;
 const boosted=h&&h.furyUntil>g.t;
 const n=modifyDamage(m,Math.round(amount*(boosted?1.5:1)),kind,h,pilot);
 if(m.type==='boss'){strikeBoss(m,n,kind,h,part,pilot);return}
 m.hp-=n;
 if(pilot){
   sfx(m.type==='brute'||m.armor>0?'armor':kind==='slash'?'thump':'hit',m.p,1.04,'cue');
   focusImpact(m);feedback.sparks(mid(m),kind==='ice'?0x66dbff:0xffca74);
   hitUntil=g.t+(m.hp<=0?.26:.16);
   stats.hits++;
   byId('hit').dataset.tone=m.hp<=0?'kill':m.freeze>0?'ice':'hit';
 }
 if(pilot||n>=36)textAt(mid(m),boosted?'◆ '+n:n,boosted?'#ffe980':kind==='ice'?'#85ffff':kind==='sun'?'#ffe377':'#fff5e1');
 if(m.hp>0)return;
 magic.burst(mid(m),kind,.87);sfx('kill',m.p,pilot?.84:.52);
 feedback.sparks(mid(m),0xff8563,13);
 if(m.dummy){m.hp=m.max;return}
 // Secondary explosions may revisit the source while its model is still alive.
 m.falling=true;
 if(episode===2||episode===3)bgKill(m);
 if(episode===6||episode===7)adKill(m,pilot);
 splitBrood(m);g.gold+=m.hunt?0:m.young?1:m.special||m.type==='brute'?4:2;g.kills++;
 removeMob(m);
}
function shield(h,amount){
 if(h.dead)return;
 h.shield=Math.min(90,h.shield+amount);h.guard=3.5;
 magic.field(ground(h.p),'shield',1.15,.76);
}
function wound(h,n){
 if(h.dead||!g.running)return;
 const absorbed=Math.min(h.shield,n);h.shield-=absorbed;h.hp-=n-absorbed;
 if(h.id===active&&absorbed<n)redUntil=g.t+.25;
 if(h.hp<=0){
   if(h.job===1)g.ice=null;
   h.hp=0;h.dead=5;resetRoll(h);if(h.id===active)cancelSight();h.leap=null;h.p.y=h.floor;resetAir(h);h.charge?.cancel?.();h.charge=null;
   if(h.id===active){const next=team.find(x=>!x.dead);if(next)switchHero(next.id);say(kitNames[h.job][0]+'  5 秒后归队')}
 }
}
function manualCast(j){
 if(drill&&(drill.result||j===3&&drill.beamAt!==null)){say('按 T 重新练习');return}
 const h=player();
 if(h.dead||topView||paused||g.ending)return;
 const loc=aim();
 if(h.job===0&&j===2&&h.pendingSeed){h.pendingSeed.trigger=true;return}
 if(h.charge&&h.charge.time>.2){say('昼耀蓄力中',.46);return}
 if(h.roll){
   h.queued={loc,j,until:g.t+rollTime+.08};return;
 }
 if((h.lock>.06||h.charge)&&!(h.zone&&j===2)){
   h.queued={loc,j,until:g.t+.35};return;
 }
 if(h.cds[j]>.01&&!(h.zone&&j===2)){say(kitNames[h.job][j+1]+'  冷却 '+h.cds[j].toFixed(1)+' 秒',.58);return}
 cast(h,j,loc);
}
function buy(j){
 if(g.ending)return;
 const h=player(),cost=(h.ranks[j]+1)*6;
 if(h.ranks[j]>=3){say('技能已满级');return}
 if(g.gold<cost){say('升级需要 '+cost+' 枚金币');return}
 g.gold-=cost;h.ranks[j]++;say(kitNames[h.job][j+1]+'  提升至 '+(1+h.ranks[j])+' 级');
}
function go(h,p,dt,spd=5.1){
 if((h.id!==active||travel===p||chase?.p===p)&&!h.jump&&!deckAt(h.p.x,h.p.z)&&!deckAt(p.x,p.z))p=waypoint(h.p,p)||p;
 const r=roomAt(h.p);
 if(r&&travel===p&&!stairAt(r,h.p)&&roomAt(p)===r)p=roomWay(r,floorRoom(r,h.p),h.p,p);
 const d=dist(h.p,p);if(d<.014)return false;
 if(h.id!==active)h.dir=Math.atan2(p.x-h.p.x,h.p.z-p.z);
 const step=Math.min(1,spd*dt/d);
 h.p.x+=(p.x-h.p.x)*step;h.p.z+=(p.z-h.p.z)*step;bound(h.p);h.walk=1;return true;
}
// The default preset separates looking from walking. Left/right arrows
// pan continuously, short taps let a keyboard player trim the reticle.
function keyboardLook(h,dt){
 if(!walking()||topView)return;
 const x=+!!held.ArrowRight-+!!held.ArrowLeft,y=+!!held.ArrowUp-+!!held.ArrowDown;
 if(!(x||y))return;
 const rate=(primed?.5:1)*dt;
 yaw+=x*2.32*rate;pitch=clamp(pitch+y*1.36*rate,-1.12,.69);focus=null;
 if(h.stairTrip)h.stairTrip.manualLook=true;
}
function drive(h,dt,charging){
 keyboardLook(h,dt);
 if(h.leap||h.roll||topView)return;
 const {x,f}=readAxis();
 if(!(x||f))h.pace=0;
 if(h.stairTrip&&(x||f))h.stairTrip=null;
 if(h.stairTrip){guideTrip(h,dt)}
 else if(h.jump?.to){h.walk=0}
 else if(x||f){
   travel=chase=null;
   const r=roomAt(h.p),incline=r&&stairAt(r,h.p);
   const dx=x*Math.cos(yaw)+f*Math.sin(yaw),dz=x*Math.sin(yaw)-f*Math.cos(yaw);
   const cap=charging?2.85:r?3.95:6.8;
   // Start and stop on the input frame. Ease only the transition through a doorway.
   h.pace=charging||!h.pace?cap:h.pace+(cap-h.pace)*(1-Math.exp(-dt*15));
   const slope=incline?(incline.high-incline.low)/(2*r.run):0;
   go(h,h.p.clone().add(new V(dx,0,dz)),dt,h.pace*(touchAxis?.strength??1)/Math.hypot(1,slope));
 }else if(h.charge)return;
 else if(chase&&!chase.dead){
   if(dist(h.p,chase.p)>(h.job>=2?2.1:18))go(h,chase.p,dt);
   else attack(h,chase,mid(chase));
 }else if(travel){if(!go(h,travel,dt))travel=null}
 if((mouseDown||held.KeyI&&walking())&&!primed&&h.atk<=0)shootOnce(false)
}
function support(h,dt){
 if(!g.running||h.dead||h.leap||h.charge||h.roll||h.jump?.to)return;
 let m=nearest(h.p,h.job===3?14.3:25,true,h);
 if(h.job===1&&canTarget(h,g.priority)&&!h.cds[3])m=g.priority;
 if(h.job===3&&m&&Math.abs(h.p.y-m.p.y)>1.38){
   const peers=mobs.filter(v=>defendAgainst(h,v)&&!v.cloaked&&Math.abs(h.p.y-v.p.y)<=1.38&&dist(h.p,v.p)<14.3&&canTarget(h,v));
   if(peers.length)m=peers.reduce((a,b)=>dist(h.p,a.p)<dist(h.p,b.p)?a:b);
 }
 if(!m){
   if(roomAt(h.p))return;
   if(h.job===1&&g.ice&&!canTarget(h,g.ice.m))g.ice=null;
   if(mobs.length&&deckAt(h.p.x,h.p.z)){
     const d=deckAt(h.p.x,h.p.z);
     go(h,h.job>=2?spawnPoint(h.id):onDeck(d,0,8,.2),dt,3.7);
   }else if(h.job>=2||dist(h.p,relay.tower)>10)go(h,spawnPoint(h.id),dt,4.2);
   return;
 }
 if(h.job===3){
   // Switching to the archer during a manual beam must not make the
   // swordsman launch the marked enemy above both incoming shots.
   const openingBeam=g.wave===1&&g.elapsed<3.55&&g.sent&&m.type==='brute'&&
     (active===0||team[0].charge?.pilot);
   if(openingBeam||(g.wave===2&&g.elapsed<1.57&&m.type==='racer')){
     h.dir=Math.atan2(m.p.x-h.p.x,h.p.z-m.p.z);
     return;
   }
   bladeAuto(h,m,dt);return
 }
 const p=mid(m);
 if(h.job===1){
   // The countdown follows the live shooter through both camera modes.
   if(!g.ice&&h.cds[3]<=0){
     if(canTarget(h,g.priority))m=g.priority;
     g.ice={m,at:g.t+(g.elapsed<.2?2.15:1.76)};g.priority=null;
   }
   if(g.ice){
     if(!canTarget(h,g.ice.m)){g.ice.m=m;g.ice.noted=false}
     if(canTarget(h,g.priority))g.ice.m=g.priority;
     g.priority=null;
     if(g.t>=g.ice.at&&cast(h,3,{p:mid(g.ice.m)})){g.launched={m:g.ice.m,until:g.t+1.85,releaseAt:g.t+timing.draw};g.ice=null}
     return;
   }
   if(g.elapsed>3.3){
     if(mobs.length>=3)cast(h,1,{p});
     if(mobs.length>=4)cast(h,2,{p});
     cast(h,0,{p});
   }
 }else{
   if(team.some(v=>!v.dead&&v.hp<v.max*.55))cast(h,1,{p});
   if(m.freeze>0||mobs.length>5)cast(h,3,{p});
   if(mobs.length>=3&&!h.zone)cast(h,2,{p});
   if(h.zone&&h.zone.t<2.7)detonate(h);
   cast(h,0,{p});
 }
 attack(h,m,p);
}
function moveFoes(dt){
 callHunters(dt);
 const stopLimit=1.45;
 for(const m of mobs){
   if(m.dead)continue;
   m.recoil=Math.max(0,(m.recoil||0)-dt*6.1);
   for(const k of ['freeze','root','slow','marked','atk','pose'])m[k]=Math.max(0,m[k]-dt*(k==='pose'?3:1));
   if(m.type==='boss'){
     encounter.s.flash=encounter.s.flash.map(x=>Math.max(0,x-dt*6));continue;
   }
   m.walk=0;
   m.petal=Math.max(0,(m.petal||0)-dt);
   if(m.lift>0){
     m.liftBase??=m.p.y;
     m.lift=Math.max(0,m.lift-dt);
     m.p.y=m.liftBase+1.44*Math.sin(Math.PI*m.lift/.78);
     if(!m.lift)m.liftBase=null;
     if(m.lift)continue;
   }
   if(m.dummy){
     if(m.type==='warden'&&(m.pulse-=dt)<=0){repairLink(m,true);m.pulse=.72}
     continue;
   }
   if(m.freeze>0){if(m.type==='manta')m.cloaked=false;continue}
   if(m.hunt&&pursueIndoors(m,dt))continue;
   if(m.special&&specialMove(m,dt))continue;
   // A telegraph uses the same stopping budget as an ordinary melee exchange.
   if(m.wind&&(m.brawl<stopLimit||m.root>0)){m.brawl+=dt;m.pose=.64;continue}
   const reach=foeReach(m);
   let victim=null,r=reach;
   for(const h of team)if(!h.dead&&dist(m.p,h.p)<r&&foeCanHit(m,h)){victim=h;r=dist(m.p,h.p)}
   if(victim&&!m.boost&&(m.brawl<stopLimit||m.root>0)){
     m.brawl+=dt;
     m.body.root.rotation.y=-Math.atan2(victim.p.x-m.p.x,m.p.z-victim.p.z);
     if(m.atk<=0&&!m.wind)prepareHit(m,victim);
   }else if(!m.root){
     m.walk=1;advanceLane(m,m.spd*dt*(m.slow>0?.47:1)*(m.boost?2.45:1));
   }
   if(arrived(m)){
     g.escaped++;g.life=Math.max(0,g.life-(m.special?.leak||(m.type==='brute'?2:1)));removeMob(m);sfx('breach',relay.tower);redUntil=g.t+.4;say('敌人突破了防线');
     if(!g.life){finish('loss');return}
   }
 }
}
function tower(dt){
 g.tower-=dt;
 if(g.tower>0)return;
 const inRange=mobs.filter(m=>!m.dead&&!m.hunt&&dist(m.p,relay.tower)<15.45&&clearLine(relay.tower,mid(m))).sort((a,b)=>threatDistance(a)-threatDistance(b));
 if(!inRange.length)return;
 const m=inRange[0],dur=dist(m.p,relay.tower)/32;
 magic.bolt(relay.tower,mid(m),'tower',dur);stats.tower++;sfx('relay',relay.tower,.61);
 later(dur,()=>{if(!m.dead){damage(m,13+g.wave,'tower');magic.burst(mid(m),'tower',.62)}});
 g.tower=1.44;
}
function step(dt){
 g.t+=dt;tracers.step(dt);magic.update(dt);melee.update(dt);tickShells();
 if(g.running){
   g.elapsed+=dt;planWave(dt);if(paused||g.ending)return;
 }
 for(let i=pending.length-1;i>=0;i--)if(pending[i].at<=g.t){const f=pending.splice(i,1)[0];f.fn()}
 movingShots(dt);
 for(const h of team){
   h.walk=Math.max(0,h.walk-dt*8);h.shotPulse=Math.max(0,h.shotPulse-dt/.19);
   for(const k of ['atk','guard','pose','lock'])h[k]=Math.max(0,h[k]-dt*(k==='pose'?2.5:1));
   for(let j=0;j<4;j++)h.cds[j]=Math.max(0,h.cds[j]-dt);
   if(!h.guard)h.shield=0;
   if(h.zone){
     area(h.zone.p,h.zone.r,m=>m.slow=.45);
     h.zone.t-=dt;if(h.zone.t<=0)detonate(h);
   }
   if(h.dead>0){h.dead-=dt;if(h.dead<=0){h.p.copy(h.home);h.floor=h.home.y;h.dead=0;h.hp=h.max;if(h.id===active)center()}continue}
   const old=h.p.clone(),charging=!!h.charge;
   stepAir(h,dt);
   if(h.roll)stepRoll(h,dt);
   if(h.leap){
     const l=h.leap;l.time+=dt;const a=Math.min(l.time/(l.duration||.31),1);h.p.lerpVectors(l.a,l.b,a);h.p.y+=Math.sin(a*Math.PI)*(l.height??.8);
     bound(h.p,l.a);if(a===1){h.leap=null;h.p.y=floorAt(h.p);h.land=1}
   }
   if(h.charge){h.charge.time-=dt;if(h.charge.time<=0)beam(h)}
   if(h.queued&&!h.charge&&!h.roll&&h.lock<=.06){const q=h.queued;h.queued=null;if(h.id===active&&q.until>=g.t)cast(h,q.j,q.loc)}
   if(h.id===active)drive(h,dt,charging);else support(h,dt);
   settleFeet(h,old);
   if(h.id===active)footfall(h,old);
 }
 moveFoes(dt);tickThreats();if(g.running&&!g.end&&!g.ending)tower(dt)
 for(let i=mobs.length-1;i>=0;i--)if(mobs[i].dead)mobs.splice(i,1);
 while(floaters.length&&g.t-floaters[0].t>.78)floaters.shift();
}
function switchHero(i){
 if(g.ending||paused||topView&&!player().dead)return;
 if(drill&&i!==active){exitPractice();leaveAtlas()}
 const h=team[i];if(!h||h.id===active)return;
 if(h.dead){say('队友正在归队');return}
 cancelSight();dropCanvasHold();held.KeyI=false;player().stairTrip=null;player().queued=null;const old=aim();pickedUnit=null;active=i;travel=chase=null;
 if(h.job===1)g.ice=g.priority=null;
 sfx('switch',null,.67);pointAt(canTarget(h,old.m)?old.p:nearest(h.p,50,true,h)?mid(nearest(h.p,50,true,h)):new V(0,.9,-14));cameraAt();redrawActors(g.t,0);setupBar(i);
 stats.changes++;say(kitNames[h.job][0]+'  已接管',1);
}
function run(){leaveAtlas();prepareFight()}
function finish(result){if(result==='win')markClear();g.end=result;pause(true);sfx(result==='win'?'win':'lose')}
function pause(flag){
 if(g.end)flag=true;
 clearInputs();paused=flag;if(!g.end)systemAudio.pause(flag);
 showConfig(false);
 if(document.activeElement?.tagName==='BUTTON')document.activeElement.blur();
 if(!flag)panel(g,active,false);
 if(flag)releaseLook();
 if(!paused)lock();
}
function project(p){
 const v=p.clone().project(view);if(v.z< -1||v.z>1||Math.abs(v.x)>1.12||Math.abs(v.y)>1.14)return null;
 return {x:(v.x+1)*.5*width,y:(1-v.y)*.5*height};
}
function label(s,x,y,c,size=17){
 ctx.font=size+'px FusionHUD,sans-serif';ctx.textAlign='center';ctx.fillStyle=c;ctx.strokeStyle='#0e1428ee';ctx.lineWidth=3;
 ctx.strokeText(s,x,y);ctx.fillText(s,x,y);
}
function overlay(){
 ctx.clearRect(0,0,width,height);
 if(inAtlas()){
   refreshElevation();missionUI();drawMapLook();

   syncUI();return;
 }
 drawCompass();drawJumpAim();
 const target=aim();if(topView){
   routeOverlay();
   const y=height-29,span=Math.min(92,width/4.6);
   mapPlate(width/2-span*1.5,y-19,3*span,28);
   for(const [i,tag,c] of [[-1,'地面','#ffdc70'],[0,'屋顶','#72fff0'],[1,'空袭','#ff93fd']]){
     const x=width/2+i*span;
     ctx.fillStyle=c;ctx.fillRect(x-27,y-8,14,3);
     label(tag,x+7,y,c,14);
   }
 }
 const remote=!!target.m&&!primed&&dist(player().p,target.p)>=(player().job===3?3.32:31);
 byId('reticle').classList.toggle('locked',!!target.m&&!remote);byId('reticle').classList.toggle('remote',remote);
 byId('rangeNote').hidden=!remote||topView||!!player().charge||!g.running;
 byId('reticle').style.setProperty('--bloom',1+.24*player().shotPulse);
 byId('hit').style.opacity=clamp((hitUntil-g.t)*8,0,1);
 byId('hit').style.scale=1+.22*clamp((hitUntil-g.t)*7,0,1);
 byId('shade').style.boxShadow=redUntil>g.t?(lowFlash?'inset 0 0 48px #f7365660':'inset 0 0 85px #f73656aa'):'';
 const lockMark=g.ice||(g.launched?.until>g.t?g.launched:null);
 const predicted=lockMark&&!lockMark.m.dead&&lockMark.m;

 for(const m of mobs){
   if(m.dead)continue;
   if(m.type==='boss')continue;
   const p=mid(m);p.y=m.p.y+(m.type==='boss'?3.55:m.type==='wisp'?2.03:m.size*2+.35);
   const v=project(p),ice=m.freeze>0||m===predicted;

   if(!v||!topView&&!clearLine(cam.position,mid(m)))continue;
   const l=topView?17:clamp(510/cam.position.distanceTo(p),26,m.type==='boss'?130:68);
   ctx.fillStyle='#191321df';ctx.fillRect(v.x-l/2-1,v.y-1,l+2,6);
   ctx.fillStyle=ice?'#85efff':m.petal>0?'#eb8fff':m.marked?'#ffe288':'#ff6274';ctx.fillRect(v.x-l/2,v.y,l*m.hp/m.max,4);
   if(episode===5&&m.type==='manta'&&!m.cloaked&&!topView&&(m.beacon&&m.age<3.65||m.silenced>0)){
     ctx.fillStyle='#ffda65';
     ctx.fillRect(v.x-l/2,v.y+6,l*clamp(m.exposed/(m.silenced>0?chapter().duration+.65:3.65),0,1),2);
   }
   if(m.tagged&&!topView){
     // Short teal end caps mark boosted allied hits without adding a new label.
     ctx.fillStyle='#76ffe0';ctx.fillRect(v.x-l/2-4,v.y-1,2,6);ctx.fillRect(v.x+l/2+2,v.y-1,2,6);
   }
   if(m.armor>0){ctx.fillStyle=m.heat>=1?'#ff8354':'#97dfff';ctx.fillRect(v.x-l/2,v.y+6,l*m.armor/118,2)}
   if(!topView&&!m.dummy)streetMeter(m,v,l);
   const status=enemyStatus(m);
   if(status&&!topView&&!ice&&(m===target.m||m.cast>0||m.linked||m.bgPerfect||m.bgBrood>.72||m.heat>=1&&m.armor>0)&&!m.lift&&!m.petal)
     label(status,v.x,v.y-6,'#ffdd97',13);
   if(m===predicted||m.freeze>0||m.type==='boss'||m.petal>0||m.lift>0){
     label(m.freeze>0?'冻结':m===predicted?'◆ 冷冻弹':m.lift>0?'击飞':m.petal>0?'✧ 莲印':'重装母机',v.x,v.y-7,ice?'#81faff':m.petal>0?'#ffafff':'#ffbb84',14);
   }
 }
 if(topView){
   team.forEach(h=>{if(h.dead)return;const v=project(mid(h));if(v)label((h.id+1)+' '+kitNames[h.job][0],v.x,v.y-23,h.id===active?'#ffda6f':'#bdffed',15)});
   for(const [pt,s] of [[new V(0,1,-23),'北'],[new V(-25.4,1,3),'西'],[new V(25.4,1,3),'东'],[new V(0,1,29.5),'南'],[new V(0,2,10.7),'中继站']]){
     const v=project(pt);if(v)label(s,v.x,clamp(v.y-8,92,height-28),'#ffdd98',16);
   }
 }else if(travel){
   const v=project(travel);if(v)label('◇',v.x,v.y,'#65ffee',25);
 }
 for(const f of floaters){
   const age=g.t-f.t,v=project(f.pos);if(!v)continue;
   ctx.globalAlpha=clamp((.78-age)*3,0,1);label(f.s,v.x+f.ox+27,v.y-26-69*age,f.color,18);ctx.globalAlpha=1;
 }
 drawPicked();
 const h=player(),bar=byId('call');
 let line='';
 if(h.dead)line='归队倒计时  '+Math.ceil(h.dead);
 else if(topView)line='';

 else if(predicted&&predicted.type!=='boss'&&h.job===0&&!h.charge&&h.cds[3]<=.05)line=cueTime(lockMark)>.91?(pressCast||primed?'冷冻弹准备中  ·  瞄准蓝色标记':'按住 '+combatKey(3)+' 预瞄  ·  等待冷冻弹'):predicted.freeze>0?(predicted.freeze<timing.charge?'冻结即将结束':'已冻结  ·  现在按 '+combatKey(3)):'冷冻弹已锁定  ·  现在按 '+combatKey(3);
 else if(g.rest>0)line='波间休整  ·  技能冷却已重置';
 else if(h.shield>0)line='守护盾  +'+Math.ceil(h.shield);
 bar.hidden=!line;setText(bar,line);
 setText(byId('hint'),airborneTip(h)||(g.t<g.until?g.notice:h.charge?'昼耀蓄力中':h.zone?phoneMode?'再点星涡引爆':'再按 '+skillKey(2)+' 引爆星涡':''));
 refreshElevation();finishDrill();syncPractice();dodgeCaption();updateWatchHUD();drawBoss(target);missionUI();syncFrost(target,lockMark);
 if(primed&&primed.j===3&&h.job===0&&!bar.hidden)setText(bar,bar.textContent.replace('现在按 ','现在松开 '));
 syncUI();
}
let drag=null,sensitivity=+byId('sens').value*.000022,shotPointer=null,touchAxis=null,stickPointer=null,surveyPointer=null;
function turn(dx,dy,deferCamera=false){
 if(topView||paused)return;
 if(!dx&&!dy)return;
 if(player().stairTrip)player().stairTrip.manualLook=true;
 // A touch delta may span an entire swipe when the browser merges moves.
 // Reserve the spike guard for relative mouse motion.
 const horizontal=phoneMode?dx:clamp(dx,-150,150);
 feedback.pan(dx,dy);focus=null;
 yaw+=horizontal*sensitivity;
 pitch=clamp(pitch-dy*sensitivity,-1.12,.69);
 // High-polling mice may deliver dozens of deltas per frame. Apply all
 // deltas immediately, solving the shoulder boom only once before use.
 if(deferCamera){
   const h=player();h.dir=yaw;h.body.root.rotation.y=-yaw;cameraDirty=true;
 }else cameraAt();
}
function rightClick(e){
 const h=player();
 h.stairTrip=null;
 // Under pointer lock the reticle is the mouse. In free-cursor mode,
 // project the actual click so an off-centre command stays on its target.
 cameraAt();
 const raycaster=new T.Raycaster();
 raycaster.setFromCamera(new T.Vector2(e.clientX*2/width-1,1-e.clientY*2/height),cam);
 const line=document.pointerLockElement===canvas?cam.getWorldDirection(new V()):raycaster.ray.direction;
 const loc=aim(line);chase=loc.m;travel=chase?null:bound(ground(loc.p));
 if(!chase&&line.y>=0&&!loc.grounded)travel=bound(ray(h,loc.p,10));
}
function shootOnce(strike=true){
 if(primed||paused||g.ending||topView||inAtlas()||player().dead)return;
 if(strike&&armStrike(player()))return;
 cameraAt();const a=aim();attack(player(),a.m,a.p,a.part);
}
function dropCanvasHold(){
 const pointer=drag?.id??shotPointer;
 if(phoneMode)endPhonePress();
 drag=null;mouseDown=false;shotPointer=null;
 if(pointer!=null&&canvas.hasPointerCapture(pointer))canvas.releasePointerCapture(pointer);
}
function enterOverview(){
 resetStick();dropCanvasHold();cancelSight();held.KeyI=false;atlasDrag=null;topView=true;
}
function clearInputs(){
 freeCursor=false;
 cancelSight();dropCanvasHold();resetStick();
 topView=false;travel=chase=atlasDrag=null;surveyPointer=null;
 for(const k in held)held[k]=false;
 const h=player();
 if(h){h.queued=h.stairTrip=null;h.pace=0}
}
canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('pointerdown',e=>{
 if(paused||topView||g.ending)return;
 const id=e.pointerId;
 if(inAtlas()){
   if(e.button===0&&!atlasDrag){atlasDrag={x:e.clientX,y:e.clientY,id,orbit:previewOrbit,moved:false};canvas.setPointerCapture(id)}
   return;
 }
 if(e.button===1){e.preventDefault();rollNow();return}
 if(mousePilot()&&e.pointerType==='mouse')return; // Per-button handling in initMouse.
 if(drag||shotPointer!==null)return;
 if(e.button===2){
   if(!walking())rightClick(e);
   return;
 }
 if(e.button!==0)return;
 if(phoneMode&&(e.pointerType!=='mouse'||previewTouch)){
   touchCanvas(e);return;
 }
 if(!document.pointerLockElement){
   if(!walking()){
     drag={id,x:e.clientX,y:e.clientY};canvas.setPointerCapture(id);
   }else if(g.running)lock();
 }
 shotPointer=id;mouseDown=true;shootOnce();
});
canvas.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId||document.pointerLockElement)return;
 const x=e.clientX-drag.x,y=e.clientY-drag.y;
 turn(x,y);drag.x=e.clientX;drag.y=e.clientY;
});
document.addEventListener('pointerup',e=>{
 if(drag?.id===e.pointerId){
   dropCanvasHold();
 }else if(shotPointer===e.pointerId)dropCanvasHold();
});
canvas.addEventListener('pointercancel',e=>{
 if(mousePilot()&&e.pointerType==='mouse'||drag?.id===e.pointerId||shotPointer===e.pointerId)dropCanvasHold();
});
canvas.addEventListener('lostpointercapture',e=>{
 if(drag?.id===e.pointerId)dropCanvasHold();
 if(atlasDrag?.id===e.pointerId)atlasDrag=null;
});
initMouse();
initUI();initControls();initTargeting();initSortie();
initSurvey();initRoomUI();
function loseFocus(){
 if(paused&&captureSlot>=0){captureSlot=-1;paintControls('已取消改键')}
 if(!paused&&g.running)pause(true);
 else clearInputs();
}
addEventListener('blur',loseFocus);
document.addEventListener('visibilitychange',()=>{if(document.hidden)loseFocus()});
byId('dodgeButton').onclick=()=>{leaveAtlas();rollNow()};byId('practiceDodge').onclick=toggleDodge;
byId('party').addEventListener('click',e=>{
 const btn=e.target.closest('button');if(btn&&!paused&&!topView){leaveAtlas();switchHero([...byId('party').children].indexOf(btn))}
});
byId('practice').onclick=repeatCombo;byId('cam').onclick=swap;
byId('begin').onclick=e=>{
 // The trip to the bottom-right Start button is UI navigation. Starting
 // via Enter or while holding Alt preserves the player's deliberate aim.
 if(mousePilot()&&inField()&&!freeCursor&&e.detail>0&&!g.running)center();
 run();
};
byId('pause').onclick=()=>pause(true);byId('resume').onclick=()=>pause(false);
byId('reset').onclick=retryEpisode;
function updateSensitivity(){sensitivity=+byId('sens').value*.000022;saveView()}
byId('sens').oninput=updateSensitivity;
byId('quality').onclick=()=>{
 nice=!nice;renderer.shadowMap.enabled=nice;shadowWave=0;redrawSize();saveView();setText(byId('quality'),nice?'精细画质':'流畅画质')
};
// The movement, overview and skill pointers are independent. Releasing
// the second finger must not stop the first or cause it to fire.
function resetStick(){
 const pad=byId('step'),id=stickPointer?.id;
 stickPointer=touchAxis=null;
 pad.classList.remove('pressed');
 for(const k of ['--stick-x','--stick-y','--pad-x','--pad-y'])pad.style.removeProperty(k);
 if(id!=null&&pad.hasPointerCapture(id))pad.releasePointerCapture(id);
}
function steerStick(e){
 const p=stickPointer;
 if(!p||p.id!==e.pointerId)return;
 const dx=e.clientX-p.x,dy=e.clientY-p.y,d=Math.hypot(dx,dy);
 const strength=clamp((d-p.dead)/(p.radius-p.dead),0,1);
 const x=strength?dx/d:0,f=strength?-dy/d:0;
 touchAxis={x,f,strength};
 const len=strength?Math.min(d,p.radius):0;
 stick.style.setProperty('--stick-x',x*len+'px');stick.style.setProperty('--stick-y',-f*len+'px');
}
function beginStick(e,floating=false){
 if(paused||topView||g.ending||stickPointer||e.button!==0)return;
 e.preventDefault();leaveAtlas();stick.setPointerCapture(e.pointerId);
 const r=stick.getBoundingClientRect(),cx=r.x+r.width/2,cy=r.y+r.height/2;
 const x=floating?e.clientX:cx,y=floating?e.clientY:cy;
 stick.style.setProperty('--pad-x',x-cx+'px');stick.style.setProperty('--pad-y',y-cy+'px');
 stickPointer={id:e.pointerId,x,y,radius:r.width*.32,dead:r.width*.075};
 stick.classList.add('pressed');steerStick(e);
}
const stick=byId('step'),overviewButton=byId('survey');
stick.title='左摇杆，轻推慢走，推到底全速移动';stick.setAttribute('aria-label',stick.title);
stick.onpointerdown=e=>beginStick(e);
stick.onpointermove=steerStick;
stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=e=>{if(stickPointer?.id===e.pointerId)resetStick()};
overviewButton.onpointerdown=e=>{
 if(paused||g.ending||surveyPointer!==null||e.button!==0)return;
 e.preventDefault();overviewButton.setPointerCapture(e.pointerId);surveyPointer=e.pointerId;
 enterOverview();
};
overviewButton.onpointerup=overviewButton.onpointercancel=overviewButton.onlostpointercapture=e=>{
 if(surveyPointer===e.pointerId){surveyPointer=null;topView=!!held.Tab}
};
initPhone();
let previous=performance.now(),bank=0;
function frame(now){
 const dt=clamp((now-previous)/1000,0,.1);previous=now;
 if(!paused){
   bank+=dt;
   while(bank>=1/60&&!paused){step(1/60);bank-=1/60}
   render(g.t,dt);overlay();
 }
 requestAnimationFrame(frame);
}
bootSquad();
const perch=new URLSearchParams(location.search).get('perch');
if(perch==='left'||perch==='right')choosePerch(decks().find(d=>Math.sign(d.x)===(perch==='left'?-1:1)));
else if(perch==='ground'||perch==='0'||!perch&&new URLSearchParams(location.search).has('view'))leaveAtlas();
else if(perch&&decks()[Number(perch)-1])choosePerch(decks()[Number(perch)-1]);
const arrival=new URLSearchParams(location.search).get('room');
if(arrival)visitBuilding(arrival,houseOf(decks()[Number(new URLSearchParams(location.search).get('building'))-1])||featureRoom());
const training=new URLSearchParams(location.search).get('training');
if(training==='dodge')toggleDodge();
if(training==='combo')repeatCombo();
overlay();requestAnimationFrame(frame);
