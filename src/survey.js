let previewWide=true,hoverRoof=null,previewOrbit=0,atlasDrag=null;
const inAtlas=()=>previewWide&&!g.running&&!topView&&!drill&&!dodgePractice;
function leaveAtlas(){
 if(!previewWide)return;
 previewWide=false;hoverRoof=null;atlasDrag=null;
 document.body.classList.remove('maplook');
}
// Preserve a useful reload position when moving by hand or changing heroes,
// as well as when using the deployment controls. Never write every frame.
let lastPreviewSpot='';
function syncPerchLink(roof,room='',building=null){
 if(roof!==0&&inAtlas())return;
 lastPreviewSpot='';
 try{
   const u=new URL(location.href);
   if(eye)u.searchParams.delete('view');
   else u.searchParams.set('view','shoulder');
   if(room){
     u.searchParams.delete('perch');u.searchParams.set('room',room);
     u.searchParams.set('building',building.id+1);
   }else{
     u.searchParams.delete('room');u.searchParams.delete('building');
     if(roof)u.searchParams.set('perch',roof.id+1);
     else if(roof===null)u.searchParams.set('perch','ground');
     else if(!eye)u.searchParams.set('perch','atlas');
     else u.searchParams.delete('perch');
   }
   if(u.href!==location.href)history.replaceState(null,'',u);
 }catch{}
}
function trackPreviewSpot(h,d,bird){
 if(bird||g.running||drill||dodgePractice){lastPreviewSpot='';return}
 if(topView||paused||h.dead||h.jump||h.leap||h.stairTrip)return;
 const r=roomAt(h.p);
 if(r&&stairAt(r,h.p))return;
 const atDoor=!d&&h.previewDoor&&dist(h.home,h.p)<.04?doorRoom(h):null;
 const room=atDoor?'entry':!r?'':floorRoom(r,h.p)?'window':'hall';
 const site=atDoor?.d||d,key=[episode,eye,room,site?.id].join('/');
 if(lastPreviewSpot===key)return;
 syncPerchLink(d,room,site);
 lastPreviewSpot=key;
}
function stopAutoTravel(h){
 h.stairTrip=h.queued=null;
 h.pace=0;
 travel=chase=null;
}
function choosePerch(d){
 if(g.running||paused||drill||dodgePractice)return;
 leaveAtlas();cancelSight();
 for(const m of mobs)if(m.rangeDummy||m.hunt)removeMob(m);
 resetHunt();
 const h=player(),dest=d?roofLanding(d,onDeck(d,0,3.7,1.12)):spawnPoint(h.id);
 resetAir(h);resetRoll(h);stopAutoTravel(h);h.leap=h.charge=null;
 h.p.copy(dest);h.home.copy(dest);h.floor=dest.y;
 syncPerchLink(d);center();sfx('switch',null,.45);
}
function refreshElevation(){
 const h=player(),bird=inAtlas(),d=deckAt(h.p.x,h.p.z);
 trackPreviewSpot(h,d,bird);
 document.body.classList.toggle('maplook',bird);
 byId('elevation').hidden=topView||!!drill||!!dodgePractice||!!h.dead;
 byId('perches').hidden=g.running;
 const status=bird?hoverRoof:d;
 setText(byId('altitude'),bird&&!status?decks().length+' 处高点':h.jump?'腾空':status?status.name:'地面');
 const next=!bird&&!h.jump&&!h.roll&&!h.leap&&!h.charge?jumpOption(h,0,0,true):null;
 byId('linkJump').hidden=bird||!next;
 setText(byId('highHint'),bird&&!status?'点屋顶选落点':(bird?status.h:h.p.y).toFixed(1)+' m');
 if(next)setText(byId('nextRoof'),'跃向'+next.d.name);
 refreshHouseUI(h,d,bird);
 for(const n of [-1,0,1]){
   const opt=byId('perch'+n),v=String(bird?n<0:roomAt(h.p)||(!d&&doorRoom(h))?false:d?n>0:n===0);
   if(opt.getAttribute('aria-pressed')!==v)opt.setAttribute('aria-pressed',v);
 }
}
function setSurveyCamera(){
 const a=previewOrbit+[0,.48,-.28,.38,-.59,.42,-.48,.46,.2][episode];
 const compact=width<=1030&&height>550;
 const r=width/height,zoom=Math.max(compact?35:31,35.4/r);
 modelView.position.set(48*Math.sin(a),57,3+48*Math.cos(a));modelView.lookAt(0,1.5,3);
 const lift=compact?1.7:0;
 modelView.top=zoom+lift;modelView.bottom=-zoom+lift;modelView.left=-zoom*r;modelView.right=zoom*r;
 modelView.updateProjectionMatrix();modelView.updateMatrixWorld(true);view=modelView;
}
function roofUnderPointer(e){
 const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(e.clientX/width*2-1,1-e.clientY/height*2),modelView);
 const {origin,direction}=ray.ray;
 let best=null,t=1e3;
 for(const d of decks()){
   const u=(d.h-origin.y)/direction.y,x=origin.x+direction.x*u,z=origin.z+direction.z*u;
   if(u<t&&x>=d.x0&&x<=d.x1&&z>=d.z0&&z<=d.z1){best=d;t=u}
 }
 return best;
}
function roofOutline(d,selected){
 const p=project(onDeck(d));if(!p)return;
 const verts=[[d.x0,d.z0],[d.x1,d.z0],[d.x1,d.z1],[d.x0,d.z1]].map(([x,z])=>project(new V(x,d.h+.06,z)));
 ctx.beginPath();for(const v of verts)if(v)ctx.lineTo(v.x,v.y);ctx.closePath();
 ctx.fillStyle=selected?'#6fffee44':'#ffce7022';ctx.fill();
 ctx.strokeStyle=selected?'#a5fff2':'#ffdd8e';ctx.lineWidth=2;ctx.stroke();
}
function drawMapLook(){
 const ds=decks(),selected=hoverRoof||deckAt(player().p.x,player().p.z)||ds[0];
 const pts=ds.slice(0,3).map(d=>project(onDeck(d)));
 ctx.save();
 ctx.beginPath();for(const p of pts)if(p)ctx.lineTo(p.x,p.y);
 ctx.setLineDash([5,4]);ctx.lineDashOffset=-g.t*12;ctx.lineWidth=2;
 ctx.strokeStyle='#ffe394';ctx.stroke();ctx.setLineDash([]);
 roofOutline(selected,true);
 for(let i=0;i<3;i++){
   const p=pts[i];if(!p)continue;
   ctx.fillStyle='#0e1528';ctx.strokeStyle=i?'#ffd67b':'#8bffef';ctx.lineWidth=1.6;
   ctx.beginPath();ctx.arc(p.x,p.y,10.5,0,Math.PI*2);ctx.fill();ctx.stroke();
   label(''+(i+1),p.x,p.y+5,ctx.strokeStyle,14);
 }
 const s=project(onDeck(selected));
 if(s)label(selected.name+'  '+selected.h.toFixed(1)+'m',s.x,s.y-18,'#b0ffec',14);
 const b=project(relay.tower);
 if(b)label('◆ 中继站',b.x,b.y-7,'#ffde9b',14);
 ctx.restore();
}
// Project the same candidate as Space while walking. Keep the reticle and
// weapon cues clear. The arrow sits just over the lip when viewed from below.
function drawJumpAim(){
 const h=player();
 if(topView||drill||dodgePractice||g.ending||h.dead||h.jump||h.roll||h.leap||h.charge||primed||mouseDown)return;
 const target=directedJump(h);
 if(!target)return;
 const {d,to}=target;
 const p=project(to.clone().add(new V(0,.63+.08*Math.sin(5*g.t),0)));
 if(!p||p.y<100||p.y>height-108||p.x<68||p.x>width-68||Math.hypot(p.x-width*.5,p.y-height*.5)<50)return;
 ctx.save();ctx.translate(p.x,p.y);ctx.beginPath();ctx.moveTo(-8,-5);ctx.lineTo(0,1);ctx.lineTo(8,-5);
 ctx.lineWidth=5;ctx.strokeStyle='#112439';ctx.stroke();
 ctx.lineWidth=2.6;ctx.strokeStyle='#90ffe5';ctx.stroke();
 label((phoneMode?'跳跃 · ':'空格 · ')+d.name,0,-12,'#abfff1',13);
 ctx.restore();
}
function drawCompass(){
 const box=radarBox(false);
 if(!box||topView||!g.running||g.ending)return;
 const {x,y,s:size}=box,unit=size/56;
 ctx.save();ctx.translate(x,y);
 mapPlate(0,0,size,size);
 ctx.translate(size/2,size/2-3.5*unit);
 const dot=(p,c,r)=>{ctx.beginPath();ctx.arc(p.x*unit,p.z*unit,r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill()};
 const h=player(),next=jumpOption(h,0,0,true)?.d;
 for(const d of decks()){
   ctx.fillStyle=d===next?'#70edce9f':'rgba(153,180,213,'+(.14+d.h*.04)+')';
   ctx.fillRect(d.x0*unit,d.z0*unit,(d.x1-d.x0)*unit,(d.z1-d.z0)*unit);
 }
 ctx.save();ctx.translate(h.p.x*unit,h.p.z*unit);ctx.rotate(yaw);
 ctx.fillStyle='#e6e8ad2b';ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,unit*14,-2.16,-.98);ctx.fill();
 ctx.fillStyle='#fff7b7';ctx.beginPath();ctx.moveTo(0,-6);ctx.lineTo(4,4);ctx.lineTo(0,2);ctx.lineTo(-4,4);ctx.fill();ctx.restore();
 dot(relay.tower,'#6affed',4.2);dot(relay.tower,'#144860',2);
 for(const m of mobs)if(!m.dead&&!m.cloaked){
   const c=m.freeze?'#98eeff':m.approach?.kind==='air'?'#ff8ffb':'#ff675d';
   if(threatDistance(m)<8&&!m.freeze){
     ctx.beginPath();ctx.arc(m.p.x*unit,m.p.z*unit,4+2.5*(g.t*1.5%1),0,Math.PI*2);
     ctx.strokeStyle='#ffaf67';ctx.lineWidth=1.3;ctx.stroke();
   }
   if(streetSignal(m)){
     const x=m.p.x*unit,y=m.p.z*unit,r=5+.55*Math.sin(6*g.t);
     ctx.beginPath();ctx.moveTo(x-r,y);ctx.lineTo(x,y-r);ctx.lineTo(x+r,y);ctx.lineTo(x,y+r);ctx.closePath();
     ctx.lineWidth=1.45;ctx.strokeStyle='#ffe68c';ctx.stroke();
   }
   dot(m.p,c,m.type==='boss'?5:2.75);
   if(m.p.y>terrainY(episode,m.p.x,m.p.z)+1.2){
     const px=m.p.x*unit,py=m.p.z*unit;
     ctx.beginPath();ctx.moveTo(px-3,py-4);ctx.lineTo(px,py-6.4);ctx.lineTo(px+3,py-4);
     ctx.strokeStyle=c;ctx.lineWidth=1.5;ctx.stroke();
   }
 }
 for(const a of team)if(!a.dead&&a!==h)dot(a.p,'#95c6ff',2.3);
 ctx.restore();
}
function initSurvey(){
 byId('perch-1').onclick=e=>{
   e.currentTarget.blur();
   if(g.running||paused||drill||dodgePractice)return;
   cancelSight();stopAutoTravel(player());previewWide=true;hoverRoof=atlasDrag=null;syncPerchLink(0);
 };
 canvas.addEventListener('pointercancel',e=>{if(atlasDrag?.id===e.pointerId)atlasDrag=null});
 canvas.addEventListener('pointerleave',()=>{if(!atlasDrag)hoverRoof=null});
 byId('perch0').onclick=e=>{e.currentTarget.blur();choosePerch(null)};
 byId('perch1').onclick=e=>{e.currentTarget.blur();choosePerch(decks()[0])};
 byId('linkJump').onclick=e=>{e.currentTarget.blur();startJump(true)};
 canvas.addEventListener('pointermove',e=>{
   if(!inAtlas())return;
   if(atlasDrag){
     if(atlasDrag.id!==e.pointerId)return;
     const dx=e.clientX-atlasDrag.x,dy=e.clientY-atlasDrag.y;
     if(Math.hypot(dx,dy)>5||atlasDrag.moved){atlasDrag.moved=true;previewOrbit=atlasDrag.orbit-dx*.007}
   }
   hoverRoof=roofUnderPointer(e);
 });
 canvas.addEventListener('pointerup',e=>{
   if(!atlasDrag||atlasDrag.id!==e.pointerId)return;
   if(!atlasDrag.moved&&Math.hypot(e.clientX-atlasDrag.x,e.clientY-atlasDrag.y)<=5&&inAtlas()){
     const d=roofUnderPointer(e);
     if(d)choosePerch(d);
     else choosePerch(null);
   }
   atlasDrag=null;
 });
}
