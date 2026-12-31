// Aim is keyed by the actual press, and never by the owner of the next keyup.
let primed=null,pressCast=false,skillContact=null;
function dropSkillPointer(){
 if(!skillContact)return;
 const strip=byId('skills'),id=skillContact.id;
 skillContact=null;
 if(phoneMode)setCancelZone(false);
 if(strip.hasPointerCapture(id))strip.releasePointerCapture(id);
}
function cancelSight(){
 dropSkillPointer();
 if(!primed)return;
 primed=null;guides.hide();byId('sight').hidden=true;
 byId('skills').querySelector('.aiming')?.classList.remove('aiming');
 byId('reticle').classList.remove('tracking');
}
function beginSight(j,key){
 cancelSight();
 if(paused||topView||g.ending)return;
 const h=player();
 if(h.dead)return;
 if(pressCast||j===2&&h.job===0&&(h.pendingSeed||h.zone)){manualCast(j);return}
 if(h.cds[j]>.01||drill?.result){manualCast(j);return}
 primed={j,key,h};
 byId('skills').children[j].classList.add('aiming');
 byId('reticle').classList.add('tracking');
}
function releaseSight(key){
 if(!primed||primed.key!==key)return;
 const {h,j}=primed;cancelSight();
 if(paused||topView||g.ending||h!==player()||h.dead)return;
 cameraAt();manualCast(j);
}
function renderSight(loc){
 if(!primed)return;
 const {h,j}=primed;
 if(paused||topView||h.dead||h!==player()){cancelSight();return}
 const {valid,note}=guides.show(h,j,loc);
 const box=byId('sight');box.hidden=false;
 box.classList.toggle('unready',!valid&&!h.roll);
 setText(byId('castTitle'),kitNames[h.job][j+1]);
 setText(byId('castInfo'),h.roll?'翻滚结束后出手':note);
 const release=primed.key==='touch'?'松手施放':'松开 '+skillKey(j)+' 施放';
 const cancel=mousePilot()?'B':'右键';
 setText(byId('castKeys'),phoneMode?release:release+'  ·  '+cancel+' 取消');
}
function initTargeting(){
 const pref=byId('instant'),styleKey=phoneMode?'tidewatch.phone.castStyle':'tidewatch.castStyle';
 try{pressCast=localStorage.getItem(styleKey)==='instant'}catch{}
 pref.checked=pressCast;
 pref.onchange=()=>{
   pressCast=pref.checked;cancelSight();
   try{localStorage.setItem(styleKey,pressCast?'instant':'release')}catch{}
 };
 const strip=byId('skills');
 const slot=btn=>[...strip.children].indexOf(btn);
 strip.addEventListener('pointerdown',e=>{
   const btn=e.target.closest('button');
   if(!btn||e.button!==0||paused||topView||g.ending||skillContact)return;
   e.preventDefault();leaveAtlas();
   if(upgradeMode||e.ctrlKey||held.KeyU||e.target.closest('.rank')){
     cancelSight();buy(slot(btn));if(upgradeMode)toggleUpgrade(false);return;
   }
   beginSight(slot(btn),'touch');
   if(primed?.key==='touch'){
     skillContact={x:e.clientX,y:e.clientY,id:e.pointerId};
     strip.setPointerCapture(e.pointerId);
     if(phoneMode)setCancelZone(true);
   }
 });
 strip.addEventListener('pointermove',e=>{
   if(primed?.key!=='touch'||skillContact?.id!==e.pointerId)return;
   if(phoneMode){dragCast(e);return}
   turn(e.clientX-skillContact.x,e.clientY-skillContact.y);
   skillContact.x=e.clientX;skillContact.y=e.clientY;
 });
 strip.addEventListener('pointerup',e=>{
   if(skillContact?.id!==e.pointerId)return;
   if(phoneMode&&cancelZoneHit(e)){cancelSight();say('已取消瞄准',.65);return}
   releaseSight('touch');
 });
 const discard=e=>{if(skillContact?.id===e.pointerId)cancelSight()};
 strip.addEventListener('lostpointercapture',discard);
 strip.addEventListener('pointercancel',discard);
 strip.addEventListener('click',e=>{
   const b=e.target.closest('button');
   if(b&&!paused&&!topView&&!g.ending&&e.detail===0){leaveAtlas();cancelSight();manualCast(slot(b))}
 });
 function cancelAim(e){
   if(e.button===2&&primed&&!mousePilot()){
     e.preventDefault();e.stopPropagation();cancelSight();say('已取消瞄准',.55);
   }
 }
 // A second mouse button while holding a skill tile has no pointerdown.
 document.addEventListener('pointerdown',cancelAim,true);
 document.addEventListener('mousedown',cancelAim,true);
 document.addEventListener('contextmenu',e=>{if(!paused)e.preventDefault()});
}
