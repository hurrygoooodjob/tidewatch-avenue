// Preview, combo cue and delayed damage all use the same fixed world-space axis.
function beamVictim(a,b,m){
 if(m.type!=='boss')return lineDistance(a,b,mid(m),1.14)<1.14 ? 2 : -1;
 if(!encounter||m.dead)return -1;
 let part=-1,score=1e5;
 for(let i=0;i<3;i++){
   if(i<2&&!encounter.arms[i])continue;
   const d=lineDistance(a,b,partPos(m,i),i===2?2:1.32);
   if(d<score){score=d;part=i}
 }
 return part;
}
function castAxis(h,p){
 const {a:start,b:to}=shotAxis(h,p,timing.beamRange,0,chest(h));
 const lock=start.clone().lerp(to,Math.min(1,start.distanceTo(p)/Math.max(.001,start.distanceTo(to))));
 return {start,to,lock,origin:start.clone()};
}
function iceBurst(m,h,pilot){
 const center=mid(m);feedback.sparks(center,0x91f7ff,19);
 let jumped=0;
 for(const v of mobs){
   if(v===m||v.dead||jumped>=3||Math.abs(m.p.y-v.p.y)>1.45||m.p.distanceTo(v.p)>5.25||!clearLine(center,mid(v)))continue;
   jumped++;magic.line(center,mid(v),'ice',.22);
   damage(v,24+g.wave,'ice',h,2,pilot);v.slow=1.05;
 }
}
function makeFeedback(){
 const lines=new T.Group();scene.add(lines);
 const plate=new T.PlaneGeometry(1,1),sheets=[];
 for(const color of [0xffb342,0xffce64,0xffce64,0xffecb1]){
   const mesh=new T.Mesh(plate,new T.MeshBasicMaterial({color,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}));
   mesh.rotation.x=-Math.PI/2;lines.add(mesh);sheets.push(mesh)
 }
 const firePool=[],cube=new T.BoxGeometry(.055,.058,.1);
 for(let i=0;i<96;i++){
   const item=new T.Mesh(cube,new T.MeshBasicMaterial({fog:false}));
   scene.add(item);item.visible=false;firePool.push({mesh:item,v:new V(),ttl:0});
 }
 let next=0,breathe=0,sway=0,lag=0,dragX=0,dragY=0,kick=0,glowAt=0;
 const lamp=new T.PointLight(0xffa449,0,3.3,1.7);scene.add(lamp);
 function sparks(p,color,count=5){
   for(let i=0;i<(lowFlash?count*.45:count);i++){
     const s=firePool[next++%firePool.length];
     s.mesh.position.copy(p);s.mesh.visible=true;s.mesh.material.color.set(color);
     s.v.set((Math.random()-.5)*5.5,Math.random()*3.5-.4,(Math.random()-.5)*4.5);
     s.mesh.rotation.set(i*.78,i*1.4,i*.7);s.ttl=.18+Math.random()*.34;
   }
 }
 function shot(tip,ice){
   kick=ice?.45:1;lamp.position.copy(tip);
   lamp.color.set(ice?0x85eaff:0xffb25c);glowAt=g.t+.086;
 }
 function animate(dt){
   const h=player(),f=1-Math.exp(-17*dt),axis=readAxis();
   sway+=((h.walk>0?axis.x:0)-sway)*f;lag+=(h.walk-lag)*f;
   dragX*=1-f;dragY*=1-f;kick*=Math.exp(-24*dt);breathe+=dt*2.4;
   if(eye&&!topView){
     const node=h.hands.root;
     node.position.x=-sway*.018-dragX*.021;
     node.position.y=.003*Math.sin(breathe)-lag*.012+dragY*.012;
     node.position.z=.014*lag+.021*kick;
     node.rotation.z=-sway*.037+dragX*.028+.013*kick;
   }
   lamp.intensity=Math.max(0,(glowAt-g.t)*19)*(lowFlash?.16:1);
   for(const s of firePool)if(s.ttl>0){
     s.ttl-=dt;s.v.y-=7*dt;s.mesh.position.addScaledVector(s.v,dt);
     s.mesh.rotation.z+=dt*9;
     s.mesh.scale.setScalar(Math.max(0,Math.min(s.ttl*4,1.3)));
     const p=s.mesh.position;
     if(s.ttl<=0||p.y<surfaceY(p.x,p.z)+.08){s.ttl=0;s.mesh.visible=false}
   }
   const charge=team.find(h=>h.charge)?.charge;
   lines.visible=!!charge;
   if(charge){
     const {start,to}=charge,dx=to.x-start.x,dz=to.z-start.z;
     const a=guideBase(start),b=guideBase(to),len=Math.hypot(dx,b-a,dz);
     lines.position.set((start.x+to.x)/2,(a+b)/2,(start.z+to.z)/2);
     lines.rotation.set(-Math.atan2(b-a,Math.hypot(dx,dz)),Math.atan2(dx,dz),0,'YXZ');
     sheets.forEach((mesh,i)=>{
       mesh.position.x=i===1?1.14:i===2?-1.14:0;
       mesh.scale.set(i===0?2.28:i===3?.035:.029,len,1);
       mesh.material.opacity=i===0?.086:i===3?.88:.47+.18*Math.sin(g.t*24);
     })
   }
 }
 function reset(){for(const s of firePool){s.mesh.visible=false;s.ttl=0}lines.visible=false;glowAt=lamp.intensity=kick=0}
 return {animate,sparks,shot,reset,pan(x,y){dragX=clamp(dragX+x*.008,-1,1);dragY=clamp(dragY+y*.009,-1,1)}}
}
function syncFrost(target,mark){
 const h=player(),cue=byId('frostcue');
 const m=mark?.m,can=h.job===0&&!h.dead&&!h.charge&&h.cds[3]<=.05&&m&&!m.dead&&!topView&&!drill?.result;
 cue.hidden=!can;if(!can)return;
 const eta=cueTime(mark),deadline=m.type==='boss'?1.34:1.94;
 const left=m.freeze>0?m.freeze:deadline+eta;
 const go=eta<=.91&&left>timing.charge+.045;
 const late=left<=timing.charge+.045;
 if(go&&!mark.noted){sfx('prime',team[1].p);mark.noted=true}
 const priming=primed?.j===3,action=priming?'松开 ':pressCast?'按 ':'轻按 ';
 const axis=castAxis(h,target.p),hasLine=beamVictim(axis.start,axis.to,m)>=0;
 const blocked=!hasLine&&sillBlocksShot(h,m);
 const text=late?'冻结将结束':blocked?'靠近窗沿':!hasLine?'对准冰晶标记':go?action+combatKey(3):priming?'保持瞄准':pressCast?'等待冷冻弹':'按住 '+combatKey(3);
 cue.classList.toggle('ready',go&&hasLine);cue.classList.toggle('late',late);
 setText(byId('frostLabel'),text);
 const gap=clamp((eta-.9)*.85,0,1);
 cue.style.setProperty('--gap',(gap*42).toFixed(1)+'px');
 if(g.running&&!hasLine){setText(byId('call'),blocked?'窗沿挡住射线  ·  靠近窗口':'沿冰晶标记调整准星');byId('call').hidden=false}
 else if(g.running&&go){setText(byId('call'),'冷冻弹已锁定  ·  现在'+action+combatKey(3));byId('call').hidden=false}
}
function drawBoss(target){
 const b=encounter;if(!b||b.m.dead)return;
 const {s,m}=b;
 if(topView){const pt=project(mid(m));if(pt)label('母机',pt.x,pt.y-12,'#ff9c75',15);return}
 if(s.phase===1){
   for(const i of [0,1]){
     if(!b.arms[i])continue;
     const p=project(partPos(m,i));if(!p)continue;
     const hot=target.m===m&&target.part===i;
     const tone=hot?'#ffe496':i?'#ffb081':'#99f7ff';
     const r=clamp(491/cam.position.distanceTo(m.p),16,53)*(width<580?.72:1);
     ctx.save();ctx.translate(p.x,p.y);
     ctx.lineWidth=1.75;ctx.strokeStyle=tone;ctx.shadowBlur=4;ctx.shadowColor='#171522';
     for(let k=0;k<4;k++){
       ctx.beginPath();ctx.moveTo(r*.55,-r);ctx.lineTo(r,-r);ctx.lineTo(r,-r*.55);ctx.stroke();ctx.rotate(Math.PI/2)
     }
     if(!hot||r>28)label(shipNames[i],0,-r-13,tone,width<590?11:14);
     const integrity=i===0?s.left:s.right;
     ctx.fillStyle='#120f21';ctx.fillRect(-r,-r-9,r*2,5);
     ctx.fillStyle=tone;ctx.fillRect(1-r,-r-8,(2*r-2)*integrity,3);
     ctx.restore();
   }
 }
 // Keep the warning on the charging part, including in a shoulder view.
 if(g.running&&(b.order||s.exposed)){
   const part=b.order?.part??2;
   const anchor=partPos(m,part),p=project(anchor);
   if(p&&clearLine(cam.position,anchor)){
     const radius=clamp(380/cam.position.distanceTo(anchor),15,43);
     const remaining=b.order?1-s.wind:clamp((b.counterUntil-g.t)/2,0,1);
     ctx.save();
     ctx.beginPath();ctx.arc(p.x,p.y,radius,-Math.PI*.5,Math.PI*(2*remaining-.5));
     ctx.strokeStyle='#161326ba';ctx.lineWidth=5;ctx.stroke();
     ctx.strokeStyle=b.order?'#ff8564':'#ffe273';ctx.lineWidth=2.5;ctx.stroke();
     ctx.restore();
   }
 }
 const mark=g.ice||g.launched;
 if(g.running&&m.freeze>0||mark?.m===m&&(mark.at||mark.until>g.t)){
   const pt=project(partPos(m,2));if(pt)label(m.freeze>0?'冻结':'◆ 冷冻弹',pt.x,pt.y-42,'#91faff',14)
 }
}
function focusImpact(m){
 if(!m||m.dead)return;
 if(m.type==='boss')return;
 m.recoil=1;
 const grp=m.body.root.children[0];
 if(grp)m.tilt=m.id%2?1:-1;
}
