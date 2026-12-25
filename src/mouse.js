// The centre reticle is the aiming point in both desktop cameras, with or
// without pointer lock. The classic preset still uses the on-screen cursor.
const mousePilot=()=>!phoneMode&&walking();
const inField=()=>!paused&&!menuOpen&&!topView&&!inAtlas()&&!g.ending&&!g.end;
let pickedUnit=null,freeCursor=false,hadLock=false,requestingLock=false;
function pickedTarget(){
 if(!pickedUnit)return null;
 const {m,part}=pickedUnit;
 if(!mousePilot()||m.dead||m.cloaked||player().dead||
    (m.type==='boss'&&(encounter?.m!==m||part<2&&!encounter.arms[part]))){
   pickedUnit=null;
   return null;
 }
 const p=m.type==='boss'?partPos(m,part):mid(m);
 if(!clearLine(cam.position,p)||!clearLine(chest(player()),p)){
   pickedUnit=null;
   return null;
 }
 return {m,p,part};
}
function pickEnemy(){
 if(player().dead)return;
 cameraAt();
 // Always test the raw ray for a new selection, even inside a previous mark.
 const {m,part}=aim(cam.getWorldDirection(new V()));
 const had=!!pickedUnit;
 pickedUnit=m&&!m.cloaked?{m,part}:null;
 if(!pickedUnit){
   say(had?'已取消选中':m?.cloaked?'目标隐形中':'准星对准敌人后按右键',.8);
   sfx(had?'uiClose':'uiNo',null,.65);
   return;
 }
 const name=m.type==='boss'?shipNames[part]:chapters.find(c=>c?.type===m.type)?.enemy||
   ({wolf:'追猎犬',wisp:'飞行机',bug:'侦察机'})[m.type]||'敌人';
 say('已选中 '+name+'  ·  F 重新对准',1.1);
 sfx('uiRaise',null,.72);
}
// Gold side brackets are distinct from the cyan ice indicator, hit feedback
// and the small teal bonus-damage ticks on either end of the health bar.
function drawPicked(){
 if(!pickedUnit||topView)return;
 const target=pickedTarget();
 if(!target)return;
 const {m,p}=target,v=project(p);
 if(!v)return;
 const size=m.type==='boss'?1.04:m.size;
 const distance=Math.max(.4,cam.position.distanceTo(p));
 const r=clamp(size*height/(2*Math.tan(cam.fov*Math.PI/360)*distance),15,height*.16);
 ctx.save();ctx.translate(Math.round(v.x),Math.round(v.y));
 ctx.strokeStyle='#ffe19a';ctx.lineWidth=2;ctx.shadowBlur=4;ctx.shadowColor='#1f1016';
 for(const side of [-1,1]){
   const x=side*(r+8);
   ctx.beginPath();ctx.moveTo(x-side*5,-10);ctx.lineTo(x,-10);ctx.lineTo(x,10);ctx.lineTo(x-side*5,10);ctx.stroke();
   ctx.beginPath();ctx.moveTo(x+side*9,-4);ctx.lineTo(x+side*5,0);ctx.lineTo(x+side*9,4);ctx.stroke();
 }
 ctx.restore();
}
function releaseLook(){
 hadLock=false;
 if(document.pointerLockElement===canvas)document.exitPointerLock();
}
function lock(){
 if(!mousePilot()||!g.running||!inField()||freeCursor||document.pointerLockElement===canvas||
    requestingLock||!canvas.requestPointerLock)return;
 requestingLock=true;
 // Embedded views may not grant pointer lock. Mouse movement over the
 // playing field remains active and a later left click can try again.
 const denied=()=>{requestingLock=false};
 try{canvas.requestPointerLock()?.catch(denied)}catch{denied()}
}
function setFreeCursor(on){
 if(freeCursor===on)return;
 freeCursor=on;
 if(on){dropCanvasHold();releaseLook()}
 else if(inField())lock();
}
function fireMouse(){
 if(mouseDown)return;
 lock();mouseDown=true;shootOnce();
}
function initMouse(){
 document.addEventListener('pointerlockerror',()=>{requestingLock=false});
 document.addEventListener('pointerlockchange',()=>{
   requestingLock=false;
   const locked=document.pointerLockElement===canvas;
   // A late grant must never leave a menu under a captured pointer.
   if(locked&&(!mousePilot()||paused||!g.running||freeCursor||g.end)){releaseLook();return}
   const lost=hadLock&&!locked;
   hadLock=locked;drag=null;
   if(lost&&!paused&&g.running&&!freeCursor)pause(true);
 });
 document.addEventListener('keydown',e=>{
   if(!mousePilot()||!inField()||e.repeat||e.metaKey||e.ctrlKey||e.isComposing)return;
   if(e.code==='AltLeft'||e.code==='AltRight'){e.preventDefault();setFreeCursor(true)}
 });
 document.addEventListener('keyup',e=>{
   if((e.code==='AltLeft'||e.code==='AltRight')&&!e.altKey&&freeCursor){
     e.preventDefault();setFreeCursor(false);
   }
 });
 document.addEventListener('mousemove',e=>{
   if(!inField()||freeCursor||e.altKey||phoneMode||drag||skillContact)return;
   if(document.pointerLockElement!==canvas&&e.target!==canvas)return;
   if(!walking()&&!primed)return;
   turn(e.movementX,e.movementY,walking());
 });
 // Mouse events fire for each button in a chord. Pointer events only
 // deliver the first down and the final up. Never let right-up stop fire.
 canvas.addEventListener('mousedown',e=>{
   if(!mousePilot()||!inField()||freeCursor||skillContact||e.altKey)return;
   if(e.button===2){e.preventDefault();pickEnemy()}
   else if(e.button===0)fireMouse();
 });
 // Leaving an unlocked iframe while firing can lose the corresponding up.
 window.addEventListener('mouseout',e=>{
   if(!e.relatedTarget&&mousePilot()&&!document.pointerLockElement)mouseDown=false;
 });
 document.addEventListener('mouseup',e=>{
   if(e.button===0&&mousePilot())mouseDown=false;
 });
}
