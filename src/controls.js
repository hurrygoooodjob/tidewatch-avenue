// The action slot determines animation and damage. Only the input table is user-specific.
const schemes={action:['KeyQ','ShiftLeft','KeyE','KeyR'],classic:['KeyQ','KeyW','KeyE','KeyR']};
const prefsKey='tidewatch.v02.keyboard';
const codeLabel=code=>code==='ShiftLeft'?'Shift':code.replace(/^(Key|Digit)/,'');
const normalizeKey=c=>c==='ShiftRight'?'ShiftLeft':c;
function availableKey(c,mode){
 return c==='ShiftLeft'||/^Digit[4-9]$/.test(c)||(/^Key[A-Z]$/.test(c)&&!['KeyO','KeyN','KeyI','KeyJ','KeyL','KeyK','KeyY','KeyG','KeyX','KeyM','KeyC','KeyH','KeyB','KeyF','KeyP','KeyT','KeyU','KeyV','KeyZ'].includes(c)&&(mode==='classic'||!['KeyW','KeyA','KeyS','KeyD'].includes(c)));
}
const savedSchemes={action:schemes.action.slice(),classic:schemes.classic.slice()};
function readControls(){
 let mode='action';
 try{
   const pref=JSON.parse(localStorage.getItem(prefsKey)||'null');
   if(['classic','action'].includes(pref?.mode)){
     mode=pref.mode;
     for(const key of Object.keys(schemes)){
       const codes=key===mode?pref.codes:pref.saved?.[key];
       if(Array.isArray(codes)&&codes.length===4&&new Set(codes).size===4&&codes.every(k=>typeof k==='string'&&availableKey(k,key)))savedSchemes[key]=codes.slice();
     }
   }
 }catch{}
 return {mode,codes:savedSchemes[mode].slice()};
}
let keyboard=readControls(),captureSlot=-1,configOpen=false;
const skillKey=j=>codeLabel(keyboard.codes[j]);
const walking=()=>keyboard.mode==='action';
function updateLabels(){
 byId('lookKeys').hidden=!walking();
 setText(byId('moveKeys'),walking()?'WASD':'方向键');
 if(byId('fireKeys'))setText(byId('fireKeys'),walking()?'I / 左键':'左键');
 setText(byId('currentInput'),walking()?'WASD':'点地');
 byId('showKeys').title='键位设置  ·  '+keyboard.codes.map(codeLabel).join(' / ');
}
function paintControls(message='选择技能后按新键，可用数字 4–9。按另一技能的键会交换两者'){
 const h=player();
 for(const id of ['action','classic'])byId('mode-'+id).setAttribute('aria-pressed',String(keyboard.mode===id));
 setText(byId('styleInfo'),walking()?'移动鼠标转向，右键选中准星下的敌人，左键攻击。按住 Alt 操作界面，B 取消预瞄。':'右键点地移动或追击，方向键也可走动。左键按住攻击并拖动转向。');
 setText(byId('keyStatus'),message);
 Array.from(byId('mappings').children).forEach((el,j)=>{
   el.classList.toggle('listening',j===captureSlot);
   el.innerHTML=icon(h.job*4+j)+'<span>'+kitNames[h.job][j+1]+'</span><kbd>'+(j===captureSlot?'…':skillKey(j))+'</kbd>';
   el.setAttribute('aria-label',kitNames[h.job][j+1]+'，当前按键 '+skillKey(j));
 });
}
function setKeys(mode,codes,swapped=false){
 if(mode!==keyboard.mode)pickedUnit=null;
 savedSchemes[mode]=codes.slice();keyboard={mode,codes:codes.slice()};captureSlot=-1;
 let ok=true;try{localStorage.setItem(prefsKey,JSON.stringify({...keyboard,saved:savedSchemes}))}catch{ok=false}
 updateLabels();setupBar(active);drawBar(g,team,active,false,eye);
 setText(byId('title'),'键位设置');
 paintControls(ok?(swapped?'已交换两个技能的按键并保存':'已保存键位，下次在此浏览器打开时沿用'):'本次设置已生效，当前浏览器无法保存');
}
function showConfig(visible){
 configOpen=visible;captureSlot=-1;
 byId('keyConfig').hidden=!visible;
 byId('normalPause').hidden=visible;
 byId('editKeys').hidden=visible||!!g.end;
 byId('nextWave').hidden=true;byId('other').hidden=byId('reset').hidden=byId('mix').hidden=visible;
 byId('returnMenu').hidden=!visible;
 if(visible){
   setText(byId('title'),phoneMode?'触控设置':'键位设置');
   if(!phoneMode)paintControls();
   byId('keyConfig').scrollTop=0;
 }
 else if(paused)panel(g,active,true);
}
function listenKey(e){
 const c=normalizeKey(e.code);
 if(c==='Escape'){captureSlot=-1;paintControls('已取消改键');return}
 if(!availableKey(c,keyboard.mode)||e.altKey||e.ctrlKey||e.metaKey){
   paintControls(walking()&&['KeyW','KeyA','KeyS','KeyD'].includes(c)?'这个按键用于移动，试试数字 4–9':'该键已保留，试试数字 4–9，按 Esc 取消');return;
 }
 const codes=keyboard.codes.slice(),taken=codes.indexOf(c);
 const swapped=taken!==-1&&taken!==captureSlot;
 if(swapped)codes[taken]=codes[captureSlot];
 codes[captureSlot]=c;setKeys(keyboard.mode,codes,swapped);
}
function ignoreGameKey(e){
 if(e.defaultPrevented||e.isComposing||e.metaKey)return true;
 // Alt releases the cursor so a player can aim from a skill tile.
 return e.altKey&&!(e.code==='KeyB'&&primed&&mousePilot());
}
function keyDown(e){
 if(ignoreGameKey(e))return;
 const c=normalizeKey(e.code);

 if(paused&&captureSlot>=0){
   if(c==='Tab'){captureSlot=-1;paintControls('已取消改键');return}
   e.preventDefault();if(!e.repeat)listenKey(e);return;
 }
 if(e.ctrlKey&&!keyboard.codes.includes(c))return;
 if(c==='Escape'||c==='KeyP'){
   e.preventDefault();if(e.repeat||g.end)return;
   if(primed&&c==='Escape'){cancelSight();return}
   if(configOpen)showConfig(false);else pause(!paused);return;
 }
 if(paused){
   if(c==='Enter'&&!e.repeat&&!g.end&&!configOpen&&!document.activeElement?.matches('button,input,select,textarea')){e.preventDefault();pause(false)}
   return;
 }
 const j=keyboard.codes.indexOf(c);
 if(j!==-1||['Space','Enter','Tab','ArrowUp','ArrowLeft','ArrowDown','ArrowRight'].includes(c))e.preventDefault();
 // Do not replay a gameplay command held while peeking at the tactical map.
 if(topView&&c!=='Tab'||g.ending||e.repeat||held[c])return;
 held[c]=true;
 if(c==='KeyB'&&primed&&mousePilot()){
   e.preventDefault();cancelSight();say('已取消瞄准',.55);return;
 }
 if(c==='KeyL'||c==='KeyK'){startTrip(c==='KeyL');return}
 if(c==='KeyY'){tryHunter();return}
 if(c==='KeyJ'){startJump(true);return}
 if(j!==-1||['KeyW','KeyA','KeyS','KeyD','KeyI','ArrowUp','ArrowDown','ArrowRight','ArrowLeft','KeyF','KeyV','KeyC'].includes(c))leaveAtlas();
 if(c==='KeyI'&&walking()){shootOnce();return}
 if(c==='KeyM'){toggleSound();return}
 if(c==='KeyG'){requestFrost();return}
 if(c==='KeyX'){activateGrid();return}
 if(!g.running&&(c==='BracketLeft'||c==='BracketRight')){
   selectEpisode(1+(episode+(c==='BracketRight'?0:6))%8);return
 }
 if(c==='KeyB'&&!g.running){regroup();return}
 if(c==='Enter'){run();return}
 if(c==='Space'){startJump();return}
 if(c==='Tab'){enterOverview();return}
 if(c==='KeyC'){rollNow();return}
 if(c==='KeyH'){toggleDodge();return}
 if(c==='KeyV'){swap();return}
 if(c==='KeyZ'&&!e.ctrlKey){
   if(!topView){
     if(eye)say('按 V 进入第三人称，再按 Z 换位');
     else setFraming(framing===0?-1:framing===-1?1:0);
   }
   return;
 }
 if(c==='KeyT'){repeatCombo();return}
 if(c==='KeyF'){center();return}
 if(/^Digit[123]$/.test(c)){leaveAtlas();switchHero(+c.slice(-1)-1);return}
 if(j!==-1){if(held.KeyU||e.ctrlKey){cancelSight();buy(j)}else beginSight(j,c)}
}
function keyUp(e){
 const c=normalizeKey(e.code);if(c==='ShiftLeft'&&e.shiftKey)return;
 held[c]=false;releaseSight(c);
 if(c==='Tab')topView=surveyPointer!==null;
}
function initControls(){
 for(const b of byId('framing').querySelectorAll('button')){
   b.onclick=()=>setFraming(Number(b.dataset.side));
 }
 markFraming();
 document.addEventListener('keydown',keyDown);
 document.addEventListener('keyup',keyUp);
 byId('showKeys').onclick=()=>{if(!g.end){pause(true);showConfig(true)}};
 byId('editKeys').onclick=()=>showConfig(true);
 byId('returnMenu').onclick=()=>showConfig(false);
 byId('jumpButton').onpointerdown=e=>{if(e.button===0){e.preventDefault();startJump()}};
 byId('jumpButton').onclick=e=>{if(e.detail===0)startJump()};
 for(const mode of ['action','classic'])byId('mode-'+mode).onclick=()=>setKeys(mode,savedSchemes[mode]);
 byId('restoreKeys').onclick=()=>setKeys(keyboard.mode,schemes[keyboard.mode]);
 for(let j=0;j<4;j++){
   const btn=document.createElement('button');btn.className='cw-button';
   btn.onclick=()=>{captureSlot=j===captureSlot?-1:j;paintControls(captureSlot<0?'已取消改键':'按新键或数字 4–9，重复键互换，Esc 取消')};
   byId('mappings').appendChild(btn);
 }
 updateLabels();
}
