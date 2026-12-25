// The canvas owns viewing only. A contact stays with the control it started on,
// even after the thumb crosses a different target or another finger lifts.
const previewTouch=new URLSearchParams(location.search).get('touch')==='1';
const phoneMode=touchScreen.matches||(navigator.maxTouchPoints>0&&matchMedia('(any-pointer: coarse) and (hover: none)').matches)||previewTouch;
document.body.classList.toggle('phone',phoneMode);
let fireFinger=null,viewFinger=null,upgradeMode=false,radarPosition=null;
function endPhonePress(){
 for(const p of [fireFinger,viewFinger]){
   if(p?.el.hasPointerCapture(p.id))p.el.releasePointerCapture(p.id);
 }
 if(fireFinger)mouseDown=false;
 fireFinger=viewFinger=null;
 byId('fire').classList.remove('pressed');
 if(upgradeMode)toggleUpgrade(false);
}
function toggleUpgrade(on){
 upgradeMode=on;
 document.body.classList.toggle('upgrading',on);
 const button=byId('upgradeMode');
 button.setAttribute('aria-pressed',String(on));setText(button,on?'×':'＋');
 if(on){cancelSight();say('点亮起的技能升级',1.6)}
}
function phoneSwipe(p,e,scale=1){
 const dx=e.clientX-p.x,dy=e.clientY-p.y;
 // Ignore tiny thumb tremors without swallowing a slow deliberate stroke.
 if(!p.moved&&Math.hypot(dx,dy)<3)return;
 p.moved=true;p.x=e.clientX;p.y=e.clientY;
 const gain=scale*clamp(2100/Math.min(width,height),2.85,4.65);
 turn(dx*gain,dy*gain*.78);
}
function grabFinger(el,e){
 el.setPointerCapture(e.pointerId);
 return {id:e.pointerId,x:e.clientX,y:e.clientY,el};
}
function touchCanvas(e){
 e.preventDefault();
 if(upgradeMode)toggleUpgrade(false);
 // A floating movement pad is also available on the left, away from
 // the player portraits. The right half is reserved for camera gestures.
 if(e.clientX<width*.42&&e.clientY>height*.4){
   if(!stickPointer)beginStick(e,true);
   return;
 }
 if(!viewFinger)viewFinger=grabFinger(canvas,e);
}
function setCancelZone(on){
 const target=byId('cancelCast');
 target.hidden=!on;target.classList.remove('armed');
 if(on){
   padEditor.placeCancel(target);
   const rect=target.getBoundingClientRect();
   skillContact.cancel={x:rect.left+rect.width/2,y:rect.top+rect.height/2,r:rect.width/2+6};
 }
}
function cancelZoneHit(e){
 const c=skillContact?.cancel;
 return !!c&&Math.hypot(e.clientX-c.x,e.clientY-c.y)<=c.r;
}
function dragCast(e){
 const p=skillContact,over=cancelZoneHit(e);
 if(over!==!!p.over){
   byId('cancelCast').classList.toggle('armed',over);
   if(over)sfx('uiClose',null,.75);
 }
 if(over||p.over){p.x=e.clientX;p.y=e.clientY}
 else phoneSwipe(p,e,.62);
 p.over=over;
}
function combatKey(i){return phoneMode?kitNames[player().job][i+1]:skillKey(i)}
function touchHint(msg){
 if(!phoneMode||!msg)return msg;
 return msg.replace(/按 X|X /g,'点'+chapter().tool+' ').replace('按 C','点闪避')
   .replace('按 T 重新练习','点「再试一次」').replace('按 H 退出练习','点「退出练习」')
   .replace('按 F','点对敌').replace('按 Y','点包抄').replace('按 J','点跃向按钮')
   .replace('再按 L / K','再点楼层按钮');
}
function syncPhone(){
 if(!phoneMode||inAtlas())return;
 byId('shiftCam').hidden=eye||topView;
 setText(byId('shiftCam'),['左','中','右'][framing+1]);
 setText(byId('fire').lastElementChild,player().job>=2?'近战':'射击');
 setText(byId('jumpButton').lastElementChild,byId('vault').hidden?'跳跃':'翻窗');
 const available=player().ranks.some(r=>r<3&&g.gold>=6*(r+1));
 if(upgradeMode&&!available)toggleUpgrade(false);
 byId('upgradeMode').disabled=!available;
 const survey=byId('survey');
 const radar=!quietMode&&!menuOpen&&!onDrill()&&!g.ending&&
   (g.running||!player().jump&&roomAt(player().p));
 survey.classList.toggle('onMap',!!radar);
}
function phoneRadar(){
 if(!radarPosition){
   const r=byId('survey').getBoundingClientRect();
   if(!r.width)return null;
   radarPosition={x:Math.round(r.left),y:Math.round(r.top),s:Math.round(r.width)};
 }
 return radarPosition;
}
function initPhone(){
 if(!phoneMode)return;
 padEditor.init();
 const opacity=byId('padOpacity'),speed=byId('aimSpeed');
 const mirrorSpeed=()=>{speed.value=byId('sens').value;setText(byId('aimValue'),speed.value+'%')};
 speed.oninput=()=>{byId('sens').value=speed.value;updateSensitivity();mirrorSpeed()};
 byId('sens').addEventListener('input',mirrorSpeed);mirrorSpeed();
 const applyOpacity=()=>{
   document.body.style.setProperty('--pad-alpha',String(+opacity.value/100));
   setText(byId('opacityValue'),opacity.value+'%');
   padEditor.apply();
 };
 try{opacity.value=localStorage.getItem('tidewatch.padOpacity')||90}catch{}
 applyOpacity();
 opacity.oninput=()=>{
   applyOpacity();try{localStorage.setItem('tidewatch.padOpacity',opacity.value)}catch{}
 };
 byId('markLabel').textContent='冰援';
 byId('lure').textContent='包抄练习';
 byId('editKeys').textContent='触控设置';
 byId('currentInput').hidden=true;byId('showKeys').lastChild.textContent='触控设置';
 byId('showKeys').setAttribute('aria-label','触控设置');byId('showKeys').title='触控设置';
 byId('jumpButton').title='跳跃或翻窗';
 byId('dodgeButton').title='按移动方向闪避';
 byId('dodgeButton').setAttribute('aria-label','沿移动方向闪避');
 byId('cam').setAttribute('aria-label','切换第一或第三人称');
 byId('shiftCam').onclick=()=>setFraming(framing===0?-1:framing===-1?1:0);
 byId('upgradeMode').onclick=()=>toggleUpgrade(!upgradeMode);
 byId('snapAim').onclick=()=>{if(!paused&&!topView&&!g.ending)center()};
 // Browsers may omit click for a second touch. Trigger only taps that
 // began on a click-driven control, and deduplicate any compatibility click.
 const tapTargets='#tools button,#party button,#field button,#elevation button,#practiceTools button,#begin,#upgradeMode,#snapAim,#brand';
 const extras=new Map();
 let recent=null;
 document.addEventListener('pointerdown',e=>{
   if(e.pointerType!=='touch'||e.isPrimary||paused||menuOpen||inAtlas())return;
   const el=e.target.closest(tapTargets);
   if(el&&!el.disabled)extras.set(e.pointerId,{el,x:e.clientX,y:e.clientY});
 },true);
 document.addEventListener('pointercancel',e=>extras.delete(e.pointerId),true);
 document.addEventListener('pointerup',e=>{
   const start=extras.get(e.pointerId);
   extras.delete(e.pointerId);
   if(!start||paused||inAtlas()||menuOpen||topView)return;
   const {el,x,y}=start;
   if(Math.hypot(e.clientX-x,e.clientY-y)>18||!el.contains(document.elementFromPoint(e.clientX,e.clientY)))return;
   recent={el,id:e.pointerId,time:e.timeStamp};
   e.preventDefault();el.click();
 },true);
 window.addEventListener('click',e=>{
   if(e.isTrusted&&recent&&recent.el.contains(e.target)&&e.timeStamp-recent.time<450&&
      (e.pointerId===recent.id||e.pointerId==null)){
     recent=null;e.preventDefault();e.stopImmediatePropagation();
   }
 },true);
 const fire=byId('fire');
 fire.onpointerdown=e=>{
   if(e.button!==0||fireFinger||paused||topView||g.ending||player().dead||primed||inAtlas())return;
   e.preventDefault();fireFinger=grabFinger(fire,e);
   if(upgradeMode)toggleUpgrade(false);
   fire.classList.add('pressed');mouseDown=true;shootOnce();
 };
 fire.onpointermove=e=>{if(fireFinger?.id===e.pointerId)phoneSwipe(fireFinger,e,.78)};
 fire.onpointerup=fire.onpointercancel=fire.onlostpointercapture=e=>{
   if(fireFinger?.id!==e.pointerId)return;
   fireFinger=null;mouseDown=false;fire.classList.remove('pressed');
 };
 fire.onclick=e=>{if(!e.detail)shootOnce()};
 canvas.addEventListener('pointermove',e=>{
   if(viewFinger?.id===e.pointerId)phoneSwipe(viewFinger,e,primed?.key==='touch'?.62:1);
 });
 for(const name of ['pointercancel','lostpointercapture','pointerup']){
   canvas.addEventListener(name,e=>{if(viewFinger?.id===e.pointerId)viewFinger=null});
 }
 const roll=byId('dodgeButton');
 roll.onpointerdown=e=>{if(e.button===0){e.preventDefault();rollNow()}};
 roll.onclick=e=>{if(!e.detail)rollNow()};
 // The mobile UI has no right mouse button. A second tap on the visible
 // cancel zone should also work while the first finger is still aiming.
 byId('cancelCast').onpointerdown=e=>{
   e.preventDefault();cancelSight();sfx('uiClose');say('已取消瞄准',.65);
 };
 addEventListener('resize',()=>{
   radarPosition=null;
   if(stickPointer||viewFinger||fireFinger||skillContact||surveyPointer!==null||atlasDrag)clearInputs();
 });
 addEventListener('pagehide',clearInputs);
}
