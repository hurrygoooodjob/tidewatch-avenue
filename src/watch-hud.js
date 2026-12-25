// Party buttons are rebuilt when the lineup changes. Put state on the current
// button without touching the name, health bar or existing click handler.
function updatePartyUltimates(){
 const buttons=byId('party').children,key=skillKey(3);
 for(const h of team){
   const btn=buttons[h.id];
   if(!btn)continue;
   const cd=h.cds[3],titles=kitNames[h.job];
   let state='ready',badge=key,description='大招就绪';
   if(h.dead>0){
     badge='+'+Math.ceil(h.dead);state='dead';description=Math.ceil(h.dead)+' 秒后归队';
   }else if(h.charge||h.job===1&&g.ice){
     badge=h.charge?'蓄力':'瞄准';state='casting';description=badge+'中';
   }else if(cd>.001){
     badge=cd<1?Math.max(.1,cd).toFixed(1):String(Math.ceil(cd));
     state='cooldown';description='冷却 '+badge+' 秒';
   }
   if(btn.dataset.ultState===state&&btn.dataset.ult===badge&&btn.dataset.ultKey===key)continue;
   btn.dataset.ultState=state;btn.dataset.ult=badge;btn.dataset.ultKey=key;
   btn.title='接管'+titles[0]+'  ·  '+key+' '+titles[4]+'  ·  '+description;
   btn.setAttribute('aria-label',btn.title);
 }
}

// A single warning tracks the enemy furthest along the lane. The count includes
// every live unit past the player, even when only the leader is in view.
function buildBreachHUD(){
 const root=document.createElement('div');
 root.id='breachAlert';root.className='cw-plate';root.hidden=true;
 root.innerHTML='<i aria-hidden="true"></i><span><b></b><small></small></span>';
 byId('hudLayer').appendChild(root);
 return {root,arrow:root.querySelector('i'),count:root.querySelector('b'),direction:root.querySelector('small')};
}
let breachHUD;
function updateWatchHUD(){
 updatePartyUltimates();
 const hud=breachHUD||(breachHUD=buildBreachHUD());
 let leader=null,total=0;
 if(g.running&&!g.end&&!g.rest){
   const line=8;
   for(const m of mobs){
     if(m.dead||m.dummy||threatDistance(m)>line||arrived(m)||m.type==='boss')continue;
     total++;
     if(!leader||threatDistance(m)<threatDistance(leader))leader=m;
   }
 }
 if(!leader){if(!hud.root.hidden)hud.root.hidden=true;return}
 if(hud.root.hidden)hud.root.hidden=false;
 const pos=player().p,dx=leader.p.x-pos.x,dz=leader.p.z-pos.z;
 // Compass axes are relative to the player, not the offset shoulder camera.
 const across=dx*Math.cos(yaw)+dz*Math.sin(yaw),forward=dx*Math.sin(yaw)-dz*Math.cos(yaw);
 const point=project(mid(leader));
 const visible=point&&clearLine(cam.position,mid(leader))&&point.x>=0&&point.x<=width&&point.y>=0&&point.y<=height;
 const nearCenter=Math.abs(across)<.21*Math.hypot(dx,dz);
 let side=across<0?'left':'right',angle=Math.atan2(across,forward);
 let bearing;
 if(visible){
   side=point.x<width*.5?'left':'right';
   bearing=topView?'防线方向':'视野内';
   // Lead the eye from the edge towards the highlighted enemy.
   const edge=side==='left'?0:width;
   angle=Math.atan2(point.x-edge,height*.45-point.y);
   markBreachTarget(leader,point);
 }else if(nearCenter){
   // Keep the badge on one side when the enemy walks across the rear axis.
   side='left';
   bearing=forward<0?'身后':pitch>0?'下方':'前方';
   if(forward>=0&&pitch>0)angle=Math.PI;
 }else{
   const dir=side==='left'?'左':'右';
   bearing=dir+(forward<-.42*Math.abs(across)?'后':forward>.42*Math.abs(across)?'前':'侧');
 }
 if(hud.root.dataset.side!==side)hud.root.dataset.side=side;
 const urgent=threatDistance(leader)<5;
 hud.root.classList.toggle('urgent',urgent);
 hud.arrow.style.transform='rotate('+Math.round(angle*180/Math.PI)+'deg)';
 setText(hud.count,'近塔 ×'+total);
 setText(hud.direction,bearing);
}

// Bracket the leader at its health bar rather than painting over its body.
function markBreachTarget(m,point){
 const head=mid(m);
 head.y=m.p.y+(m.type==='boss'?3.55:m.type==='wisp'?2.03:m.size*2+.35);
 const hp=project(head);
 const x=Math.round(hp?hp.x:point.x),y=Math.round(hp?hp.y+2:point.y);
 const half=topView?17:clamp(510/cam.position.distanceTo(head),26,m.type==='boss'?130:68);
 const gap=Math.ceil(half*.5)+5+2*Math.sin(g.t*6);
 ctx.save();
 ctx.lineJoin='miter';ctx.lineCap='square';
 for(const sign of [-1,1]){
   const left=x+sign*gap;
   if(Math.abs(left-width*.5)<27&&Math.abs(y-height*.5)<27)continue;
   ctx.beginPath();ctx.moveTo(left+sign*5,y-6);ctx.lineTo(left,y);ctx.lineTo(left+sign*5,y+6);
   ctx.strokeStyle='#2a101c';ctx.lineWidth=5;ctx.stroke();
   ctx.strokeStyle='#ffca79';ctx.lineWidth=2.5;ctx.stroke();
 }
 ctx.restore();
}
