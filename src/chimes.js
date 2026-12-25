// Input feedback for Tidewatch. Route actual controls, not CSS classes or
// simulated key events. A held skill or joystick owns its initial pointerdown;
// its subsequent browser-generated click must not trigger another sound.
function installTideFeedback(){
 const pointerButtons=new Set(['step','jumpButton','survey',...(phoneMode?['fire','dodgeButton']:[])]);
 const commands={
   brand:'uiOpen',dismiss:'uiClose',showKeys:'uiOpen',editKeys:'uiOpen',
   editLayout:'uiOpen',layoutCancel:'uiClose',layoutSave:'uiRaise',layoutUndo:'uiView',layoutDefault:'uiMap',layoutReset:'uiView',
   returnMenu:'uiClose',other:'uiClose',resume:'uiClose',pause:'uiOpen',
   begin:'uiStart',nextWave:'uiStart',reset:'uiStart',
   doorView:'uiMap',hallView:'uiMap',windowView:'uiMap',reform:'uiMap',
   upstairs:'uiOpen',downstairs:'uiClose',practice:'uiMap',practiceDodge:'uiMap',
   againPractice:'uiMap',leavePractice:'uiClose',lure:'uiCall',
   quiet:'uiView',cam:'uiView',survey:'uiOpen',quality:'uiView',
   mark:'uiCall',grid:'uiCall',restoreKeys:'uiMap',step:'uiTap'
 };
 function cue(sound,strength=1){
   if(episode===8&&!g.running&&(sound==='uiStart'||sound==='uiClose'))strength*=.4;
   sfx(sound,null,strength);
 }
 function skillPress(j,upgrade){
   const h=player();
   const ready=h.cds[j]<=.01||j===2&&h.job===0&&(h.pendingSeed||h.zone);
   if(upgrade)cue(h.ranks[j]<3&&g.gold>=(h.ranks[j]+1)*6?'uiRaise':'uiNo');
   else cue(!ready||h.dead||drill?.result?'uiNo':'uiHold',.86);
 }
 function press(id){
   if(id==='fire')return cue('uiHold',.4);
   if(id==='brand'&&menuOpen)return cue('uiClose');
   if(id==='speaker'){
     // The existing unmute confirmation runs after volume is restored.
     if(mixLevel>0)cue('uiTap');
     return;
   }
   if(id==='grid'&&g.gridAt>g.t||id==='dodgeButton'&&player().rollAt>g.t)return cue('uiNo');
   if(/^(wave|perch)/.test(id))return cue('uiMap');
   cue(commands[id]||'uiTap',id==='step'?.56:1);
 }
 function button(btn,e){
   if(!btn||btn.disabled)return;
   const strip=byId('skills');
   if(btn.parentNode===strip){
     const j=Array.prototype.indexOf.call(strip.children,btn);
     skillPress(j,upgradeMode||e.ctrlKey||held.KeyU||e.target.closest('.rank'));
   }else if(btn.parentNode===byId('party'))cue('uiMap');
   else if(btn.hasAttribute('data-side'))cue('uiView');
   else press(btn.id);
 }
 let activeRange=null;
 window.addEventListener('pointerdown',e=>{
   activeRange=e.target.type==='range'?e.target:null;
   if(e.button===2&&primed&&!mousePilot()){cue('uiClose',.83);return}
   if(e.target===canvas){
     if(menuOpen){cue('uiClose');return}
     if(paused||topView||g.ending)return;
     if(inAtlas())return;
     if(e.button===1)press('dodgeButton');
     if(e.button===2&&!walking())cue('uiHold',.73);
     return;
   }
   if(e.button!==0)return;
   const btn=e.target.closest?.('button');
   if(btn&&(btn.parentNode===byId('skills')||pointerButtons.has(btn.id)))button(btn,e);
 },true);
 window.addEventListener('mousedown',e=>{
   if(e.button===2&&primed&&!mousePilot())cue('uiClose',.83);
 },true);
 // An atlas press becomes a rotation after five pixels. The game already
 // plays a switch sound on a stationary roof selection at pointerup.
 window.addEventListener('pointermove',e=>{
   if(atlasDrag&&e.pointerId===atlasDrag.id&&!atlasDrag.moved&&Math.hypot(e.clientX-atlasDrag.x,e.clientY-atlasDrag.y)>5)cue('uiView',.75);
 },true);
 window.addEventListener('click',e=>{
   if(e.target===activeRange){activeRange=null;cue('uiDial');return}
   const btn=e.target.closest?.('button');
   if(!btn||e.detail>0&&(btn.parentNode===byId('skills')||pointerButtons.has(btn.id)))return;
   button(btn,e);
 },true);
 // The target updates the master volume first, so moving off zero is audible.
 document.addEventListener('input',e=>{
   if(e.target.type==='range'){activeRange=null;cue('uiDial')}
   if(e.target.type==='checkbox')cue(e.target.checked?'uiOpen':'uiClose',.88);
 });
 const shortcuts={
   KeyO:'brand',KeyN:'quiet',KeyV:'cam',KeyZ:'cam',KeyG:'mark',KeyX:'grid',
   KeyY:'lure',KeyT:'practice',KeyH:'practiceDodge',KeyL:'upstairs',
   KeyK:'downstairs',KeyC:'dodgeButton',KeyJ:'linkJump',Space:'jumpButton',
   BracketLeft:'wave',BracketRight:'wave',KeyM:'speaker',Tab:'survey'
 };
 window.addEventListener('keydown',e=>{
   if(e.repeat||e.isComposing||e.metaKey||e.altKey||e.defaultPrevented)return;
   const c=normalizeKey(e.code),slot=keyboard.codes.indexOf(c);
   if(paused&&captureSlot>=0){
     cue(c==='Escape'||c==='Tab'?'uiClose':availableKey(c,keyboard.mode)&&!e.ctrlKey?'uiMap':'uiNo');
     return;
   }
   if(e.ctrlKey&&slot<0)return;
   if(c==='Escape'||c==='KeyP'){
     if(!g.end)cue(paused||c==='Escape'&&(primed||menuOpen)?'uiClose':'uiOpen');
     return;
   }
   if(paused){
     if(c==='Tab')cue('uiDial',.75);
     if(c==='Enter'&&!g.end&&!configOpen&&!document.activeElement?.matches('button,input,select,textarea'))cue('uiClose');
     return;
   }
   if(topView||g.ending||held[c])return;
   if(slot>=0){skillPress(slot,held.KeyU||e.ctrlKey);return}
   if(c==='Enter'){if(!g.running)press('begin');return}
   if(c==='KeyF'){cue('uiHold',.68);return}
   if(/^Digit[123]$/.test(c)){cue(team[+c[5]-1].dead?'uiNo':'uiMap');return}
   if(c==='KeyB'){if(primed&&mousePilot())cue('uiClose',.83);else if(!g.running)press(onDrill()?'leavePractice':'reform');return}
   if(g.running&&['KeyT','KeyH','KeyY','KeyO','BracketLeft','BracketRight'].includes(c))return;
   if(!g.running&&(c==='KeyX'||c==='KeyG'))return;
   if(shortcuts[c])press(shortcuts[c]);
 },true);
 window.addEventListener('keyup',e=>{
   if(e.code==='Tab'&&topView&&surveyPointer===null)cue('uiClose',.75);
 },true);
 window.addEventListener('pointerup',e=>{
   if(e.pointerId===surveyPointer&&!held.Tab)cue('uiClose',.75);
 },true);
}
document.addEventListener('DOMContentLoaded',installTideFeedback,{once:true});

// Footsteps follow actual displacement after collision resolution. No tapping
// against a wall, footsteps during flight, or material sounds from a spectator.
let treadDistance=0,treadHero=null,treadLast=-1,treadSide=false;
function footfall(h,old){
 if(h!==treadHero||h.jump||h.roll||h.leap||h.dead||!h.walk||topView||inAtlas()){
   treadHero=h;treadDistance=0;return;
 }
 const step=old.distanceTo(h.p);
 if(step<.002||step>.25)return;
 treadDistance+=step;
 if(treadDistance<(g.t-treadLast>.5?.15:1.47)||g.t-treadLast<.16)return;
 treadDistance=0;treadLast=g.t;treadSide=!treadSide;
 if(mixLevel<=0)return;
 const indoor=roomAt(h.p),metal=[4,7,8].includes(episode);
 const surface=indoor?(metal?'bootMetal':'bootWood'):
   deckAt(h.p.x,h.p.z)||metal?'bootMetal':
   episode===6?'bootSnow':[1,3,5].includes(episode)?'bootWet':'bootStone';
 sfx(surface,null,treadSide?.53:.44);
}
