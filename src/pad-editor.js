// One geometry calculation for the live controls and their inert editing copies.
// A skill is identified by slot, not by the hero's current spell or keyboard key.
const padEditor=(()=>{
 const ids=['step','fire','jumpButton','dodgeButton','snapAim','skill0','skill1','skill2','skill3'];
 const names={step:'移动摇杆',fire:'射击 / 近战',jumpButton:'跳跃 / 翻窗',dodgeButton:'闪避',snapAim:'对敌'};
 const storeKey='tidewatch.layout.v1';
 const blank=()=>({portrait:{},landscape:{}});
 const clone=v=>JSON.parse(JSON.stringify(v));
 const root=byId('layoutEditor'),panel=byId('layoutPanel'),field=byId('layoutField');
 const scale=byId('layoutScale'),alpha=byId('layoutOpacity');
 const limit=(v,min,max)=>Math.min(max,Math.max(min,v));
 const number=(v,lo,hi)=>Number.isFinite(v)&&lo<=v&&v<=hi;
 const portrait=()=>innerWidth<=innerHeight;
 const side=()=>portrait()?'portrait':'landscape';
 const label=()=>portrait()?'竖屏':'横屏';
 const globalAlpha=()=>Number(byId('padOpacity').value);
 const live=id=>id.startsWith('skill')?byId('skills').children[+id.slice(-1)]:byId(id);
 const copies=new Map();
 let saved=blank(),draft=null,selected='skill3',gesture=null,history=[],geometry,preview,sliderStart=null;
 let stored=true,orientation='',noticeTimer;
 const current=()=>draft[side()];
 function read(){
   const data=blank();
   try{
     const raw=JSON.parse(localStorage.getItem(storeKey)||'{}');
     for(const k of Object.keys(data))for(const id of ids){
       const v=raw?.[k]?.[id];
       if(!v||typeof v!=='object')continue;
       const item={};
       if(number(v.x,0,1)&&number(v.y,0,1)){item.x=v.x;item.y=v.y}
       if(number(v.scale,70,160))item.scale=v.scale;
       if(number(v.alpha,20,100))item.alpha=v.alpha;
       if(Object.keys(item).length)data[k][id]=item;
     }
   }catch{/* Use the safe preset if a browser blocks storage or a value is damaged. */}
   return data;
 }
 function status(){
   const changed=Object.keys(saved[side()]).length;
   setText(byId('layoutStatus'),!stored?'仅本次有效':label()+(changed?' · 自定义':' · 默认'));
 }
 // The same CSS variables provide notch insets and the reference sizes. Nothing
 // is measured from the gameplay buttons, which may be hidden in the map view.
 function measure(){
   const box=byId('padBounds'),r=box.getBoundingClientRect();
   const {width:s,height:pad}=box.firstElementChild.getBoundingClientRect();
   const radar=box.lastElementChild.getBoundingClientRect().width;
   const {left:l,right:b,top:t,bottom:h,width:w,height:a}=r;
   const narrow=innerWidth<=555&&!portrait(),upright=innerWidth<=600&&portrait();
   const gap=s+7,d=1.48*s;
   const lift=upright?Math.min(48,a*.056):limit((a-255)*.26,12,40);
   // Keep the jump button below the radar even on short landscape displays.
   const bottom=h-Math.max(0,Math.min(lift,a-54-radar-2*gap-s));
   const small=innerWidth<=740;
   const sx=l+pad/2+(upright?5:small?7:22);
   const sy=h-pad/2-(upright?gap+14:narrow?52:innerHeight<=365?7:20);
   const buttons={
     step:[sx,sy,pad],
     fire:[b-gap-3-d/2,bottom-gap*1.28-d/2,d],
     jumpButton:[b-s/2,bottom-2*gap-s/2,s],
     dodgeButton:[b-s/2,bottom-gap-s/2,s],
     snapAim:upright||narrow?[b-1.2*gap-s/2,bottom-gap*2.79-s/2,s]:[b-gap-d-12-s/2,bottom-gap*1.1-s/2,s]
   };
   for(let i=0;i<4;i++)buttons['skill'+i]=[b-(3-i)*gap-s/2,bottom-s/2,s];
   const fieldX=upright||narrow?l:l+pad+(small?16:35);
   const fieldWidth=upright?Math.min(w-4*gap,159):160;
   // Keep the pause toolbar, teammates, radar and route interactions usable.
   const blocks=[
     [l,t,b,t+42],[l,t+42,l+131,t+86],[b-radar-2,t+43,b,t+radar+51],
     [fieldX,h-43,fieldX+fieldWidth,h],
     [l,t+(upright?140:89),l+125,t+(upright?217:innerHeight<=365?130:163)]
   ];
   return {l,b,t,h,w,a,s,buttons,blocks};
 }
 function restricted(x,y,d){
   const {l,t,b,h}=geometry,r=d/2;
   return [limit(x,l+r,b-r),limit(y,t+r,h-r)];
 }
 // Candidate centres lie on an obstacle edge or at the desired coordinate.
 // Pick the nearest clear spot, allowing a free drag without a grid snap.
 function place(x,y,d,blocks){
   const r=d/2,p=r+3;
   [x,y]=restricted(x,y,d);
   const clear=(u,v)=>blocks.every(([x0,y0,x1,y1])=>u+p<=x0+.01||v+p<=y0+.01||u-p>=x1-.01||v-p>=y1-.01);
   if(clear(x,y))return [x,y];
   const xs=[x],ys=[y];
   for(const [x0,y0,x1,y1] of blocks){xs.push(x0-p,x1+p);ys.push(y0-p,y1+p)}
   let best=null,cost=Infinity;
   for(const u of xs)for(const v of ys){
     const score=(x-u)**2+(y-v)**2;
     if(score>=cost||u-r<geometry.l-.01||v-r<geometry.t-.01||u+r>geometry.b+.01||v+r>geometry.h+.01||!clear(u,v))continue;
     best=[u,v];cost=score;
   }
   return best;
 }
 function rectangle({x,y,d}){return [x-d/2,y-d/2,x+d/2,y+d/2]}
 function resolve(values){
   const {l,t,w,a,buttons,blocks}=geometry;
   const taken=blocks.slice(),out={};
   // Reserve explicit positions before snapping the remaining preset keys.
   // Growing one key should nudge its neighbours instead of jumping across them.
   const rank=id=>values[id]?.x!=null?2:values[id]?.scale&&values[id].scale!==100?1:0;
   const order=ids.slice().sort((a,b)=>rank(b)-rank(a));
   for(const id of order){
     const q=values[id]||{},[dx,dy,size]=buttons[id];
     const x=q.x==null?dx:l+w*q.x,y=q.y==null?dy:t+a*q.y;
     let d=Math.round(size*(q.scale||100)/100),pos=place(x,y,d,taken);
     // Reflow a saved layout on a much shorter screen without overwriting it.
     while(!pos&&d>32){d=Math.max(32,d-4);pos=place(x,y,d,taken)}
     const [cx,cy]=pos||restricted(x,y,d);
     const result=out[id]={x:cx,y:cy,d,alpha:q.alpha??globalAlpha()};
     taken.push(rectangle(result));
   }
   return out;
 }
 function paint(el,v){
   if(!el)return;
   const s=el.style;
   s.setProperty('--px',(v.x-v.d/2)+'px');
   s.setProperty('--py',(v.y-v.d/2)+'px');
   s.setProperty('--pd',v.d+'px');
   s.setProperty('--pa',String(v.alpha/100));
   s.setProperty('--pf',limit(Math.round(v.d*.224),10,15)+'px');
 }
 let applied={};
 function bindSkills(){
   for(let i=0;i<4;i++){
     const id='skill'+i;
     if(applied[id])paint(live(id),applied[id]);
   }
 }
 function apply(){
   // Notch insets can change after the native orientation resize event.
   radarPosition=null;
   geometry=measure();applied=resolve(saved[side()]);
   for(const id of ids)paint(live(id),applied[id]);
   status();
 }
 function placeCancel(el){
   if(!geometry)return;
   const {s,b,h}=geometry;
   const v=applied['skill'+(primed?.j??3)];
   // A moved skill must never start inside its own cancellation target.
   const right=(v?.x??b)>innerWidth/2;
   const x=right?b-3.35*s:geometry.l+3.35*s,y=h-s*3.5;
   const zone=place(x,y,s,[...geometry.blocks,...Object.values(applied).map(rectangle)])||restricted(x,y,s);
   paint(el,{x:zone[0],y:zone[1],d:s,alpha:100});
 }
 function info(text,timeout=0){
   clearTimeout(noticeTimer);setText(byId('layoutInfo'),text);
   if(timeout)noticeTimer=setTimeout(()=>info(''),timeout);
 }
 function controls(){
   const value=current()[selected]||{};
   const slot=Number(selected.slice(-1));
   const title=names[selected]||('技能 '+(slot+1)+' · '+kitNames[player().job][slot+1]);
   setText(byId('layoutSelected'),title);
   scale.value=value.scale??100;alpha.value=value.alpha??globalAlpha();
   setText(byId('layoutSizeText'),scale.value+'%');setText(byId('layoutOpacityText'),alpha.value+'%');
   byId('layoutReset').disabled=!current()[selected];byId('layoutUndo').disabled=!history.length;
   for(const [id,node] of copies)node.setAttribute('aria-pressed',String(id===selected));
 }
 function renderDraft(){
   preview=resolve(current());
   for(const [id,node] of copies)paint(node,preview[id]);
   controls();
 }
 function remember(){
   history.push(clone(current()));if(history.length>25)history.shift();
 }
 function restore(snapshot){
   draft[side()]=snapshot;sliderStart=null;renderDraft();
 }
 function fold(on){
   panel.hidden=on;byId('layoutToggle').setAttribute('aria-expanded',String(!on));
 }
 function stopDrag(cancelled){
   if(!gesture)return;
   const {id,el,ptr,moved,x,y}=gesture;gesture=null;
   root.classList.remove('moving');
   if(el.hasPointerCapture(ptr))el.releasePointerCapture(ptr);
   if(!moved||cancelled){renderDraft();return}
   remember();
   const {l,t,w,a}=geometry;
   current()[id]={...current()[id],x:(x-l)/w,y:(y-t)/a};
   renderDraft();
   const q=preview[id];
   if(Math.hypot(q.x-x,q.y-y)>3)info('已避开其他按键',1150);
 }
 function startDrag(e){
   const el=e.target.closest('[data-pad]');
   if(!el||e.button!==0||gesture)return;
   e.preventDefault();selected=el.dataset.pad;sliderStart=null;
   const {x,y}=preview[selected];
   gesture={id:selected,el,ptr:e.pointerId,dx:e.clientX-x,dy:e.clientY-y,x,y,moved:false};
   el.setPointerCapture(e.pointerId);controls();info('');
 }
 function moveDrag(e){
   const p=gesture;
   if(!p||p.ptr!==e.pointerId)return;
   if(!p.moved&&Math.hypot(e.clientX-p.dx-p.x,e.clientY-p.dy-p.y)<3)return;
   p.moved=true;root.classList.add('moving');
   const v=preview[p.id];[p.x,p.y]=restricted(e.clientX-p.dx,e.clientY-p.dy,v.d);
   paint(p.el,{...v,x:p.x,y:p.y});
 }
 function makeCopies(){
   field.replaceChildren();copies.clear();
   for(const id of ids){
     const original=live(id),el=document.createElement('button');
     el.dataset.pad=id;
     const skill=id.startsWith('skill'),index=Number(id.slice(-1));
     const name=skill?kitNames[player().job][index+1]:id==='step'?'移动':id==='fire'&&player().job>=2?'近战':id==='jumpButton'?'跳跃':id==='fire'?'射击':names[id];
     el.setAttribute('aria-label',name);
     const icon=original.querySelector('svg');
     if(icon)el.append(icon.cloneNode(true));
     const tag=document.createElement('span');tag.textContent=name;el.append(tag);
     copies.set(id,el);field.append(el);
   }
 }
 function open(){
   if(!paused||draft||g.end)return;
   clearInputs();draft=clone(saved);orientation=side();history=[];sliderStart=null;
   root.hidden=false;document.body.classList.add('layingOut');
   byId('veil').inert=true;setText(byId('layoutName'),label()+'布局');
   geometry=measure();makeCopies();fold(false);renderDraft();
   info('拖动摆放 · 点按调整单键',3200);
   byId('layoutToggle').focus({preventScroll:true});
 }
 function close(commit){
   if(!draft)return;
   stopDrag(true);
   if(commit){
     saved=draft;
     try{localStorage.setItem(storeKey,JSON.stringify(saved));stored=true}
     catch{stored=false}
   }
   draft=null;root.hidden=true;document.body.classList.remove('layingOut');
   byId('veil').inert=false;apply();info('');
   byId('editLayout').focus({preventScroll:true});
   if(commit)setText(byId('layoutStatus'),stored?'已保存 · '+label():'存储不可用 · 仅本次有效');
 }
 function resize(){
   if(gesture)stopDrag(true);
   apply();
   if(!draft)return;
   if(orientation!==side()){
     history=[];orientation=side();sliderStart=null;
     setText(byId('layoutName'),label()+'布局');info('横竖屏分开记忆，保存时一起生效',2100);
   }
   renderDraft();
 }
 function init(){
   saved=read();
   byId('editLayout').onclick=open;
   byId('layoutCancel').onclick=()=>close(false);
   byId('layoutSave').onclick=()=>close(true);
   byId('layoutToggle').onclick=()=>fold(!panel.hidden);
   byId('layoutUndo').onclick=()=>{if(history.length)restore(history.pop())};
   byId('layoutReset').onclick=()=>{
     remember();delete current()[selected];renderDraft();info('已复位选中按键',1100);
   };
   byId('layoutDefault').onclick=()=>{
     remember();restore({});info(label()+'已恢复默认 · 保存后生效',1600);
   };
   for(const range of [scale,alpha]){
     range.oninput=()=>{
       if(gesture)return;
       if(sliderStart!==range){remember();sliderStart=range}
       const key=range===scale?'scale':'alpha';
       current()[selected]={...current()[selected],[key]:Number(range.value)};renderDraft();
     };
     range.onchange=range.onblur=()=>{sliderStart=null};
   }
   field.onpointerdown=startDrag;field.onpointermove=moveDrag;
   field.onpointerup=e=>{if(e.pointerId===gesture?.ptr)stopDrag(false)};
   field.onpointercancel=field.onlostpointercapture=e=>{if(e.pointerId===gesture?.ptr)stopDrag(true)};
   field.onclick=e=>{
     const key=e.target.closest('[data-pad]')?.dataset.pad;
     if(key&&e.detail===0){selected=key;controls()}
   };
   window.addEventListener('keydown',e=>{
     if(!draft)return;
     e.stopPropagation();
     if(e.code==='Escape'){e.preventDefault();close(false)}
   },true);
   window.addEventListener('blur',()=>stopDrag(true));
   window.addEventListener('resize',resize);
   new ResizeObserver(resize).observe(byId('padBounds'));
 }
 return {init,apply,bindSkills,placeCancel};
})();
