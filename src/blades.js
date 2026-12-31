// Skill logic for the three bridge fighters. Simulation runs at 60 Hz.
// The blade can follow a ramp, but a dash cannot teleport through a parapet
// or instantly warp from a roof to the street. Preview samples the same path.
function bladeEnd(h,p,range,gap=null){
 const d=dist(h.p,p),length=gap===null?range:d<.6?.75:Math.min(range,Math.max(0,d-gap));
 const end=ray(h,p,length),out=h.p.clone();
 const steps=Math.max(1,Math.ceil(length/.19));
 let floor=floorAt(out);
 for(let i=1;i<=steps;i++){
   const v=bound(h.p.clone().lerp(end,i/steps),out),y=floorAt(v);
   if(roomAt(h.p)&&!clearLine(chest(h),v.clone().setY(y+1.06)))break;
   if(Math.abs(y-floor)>.34)break;
   floor=y;out.copy(v).setY(y);
 }
 if(gap===null&&h.jump)out.y=h.p.y;
 return out;
}
function bladeLaneHit(a,b,m,r){
 if(segment(a,b,m.p)>r)return false;
 const d=b.clone().sub(a);
 const t=clamp(((m.p.x-a.x)*d.x+(m.p.z-a.z)*d.z)/(d.x*d.x+d.z*d.z||1),0,1);
 return Math.abs(a.y+t*d.y-m.p.y)<1.38&&clearLine(a.clone().setY(a.y+.82),mid(m));
}
function bladeStrike(h,j,p,power,pilot){
 const start=h.p.clone(),strike=(q,s=j)=>melee.play(h.type,s,start,q);
 const endAt=n=>reachPoint(h,p,n),line=n=>bladeEnd(h,p,n);
 const hit=(m,n)=>damage(m,n*power,h.job===5?'seed':'slash',h,2,pilot);
 const lane=(b,r,fn)=>{
   for(const m of mobs)if(!m.dead&&bladeLaneHit(start,b,m,r+(m.type==='boss'?.8:.2)))fn(m);
 };
 const leap=(b,time,height)=>{
   if(h.id===active)travel=chase=null;
   h.leap={a:h.p.clone(),b:b.clone().setY(floorAt(b)),time:0,duration:time,height};
   h.lock=time+.09;
 };
 const rushTo=(range,gap)=>bladeEnd(h,p,range,gap);
 const pull=(m,goal,portion)=>{
   if(m.type==='boss'||m.hunt||m.dummy||m.freeze>0)return;
   // A support swordsman keeps the archer's lane clear while the arrow is being drawn or in flight.
   if(!pilot&&(g.ice?.m===m||(g.launched?.m===m&&g.launched.until>g.t)))return;
   const q=m.p.clone().lerp(goal,portion);
   if(Math.abs(surfaceY(q.x,q.z)-surfaceY(m.p.x,m.p.z))>.4)return;
   m.p.x=q.x;m.p.z=q.z;clipAgent(m);
 };
 if(h.job===3){
   if(j===0){
     const b=line(7);strike(b);
     for(let k=0;k<3;k++)later(.065+.103*k,()=>{
       if(!h.dead)lane(b,.96,m=>{hit(m,14);m.slow=Math.max(m.slow,.56)});
     });
   }else if(j===1){
     strike(start);shield(h,22*power);
     for(let k=1;k<=6;k++)later(.08*k,()=>area(start,4.2,m=>{
       pull(m,start,.17);m.slow=Math.max(m.slow,1.15);if(k===1)hit(m,16);
     }));
   }else if(j===2){
     const b=rushTo(5.2,1.2);strike(b);leap(b,.22,.09);
     later(.12,()=>lane(b,1.32,m=>{hit(m,32);m.root=Math.max(m.root,.45)}));
   }else{
     const b=endAt(15);strike(b);
     for(let k=0;k<8;k++)later(.3*k,()=>area(b,4.3,m=>{
       pull(m,b,.15);
       if(!k&&m.type!=='boss'){m.lift=.78;m.root=Math.max(m.root,.8)}
       m.slow=Math.max(m.slow,.62);hit(m,k===0?27:10);
     }));
   }
 }else if(h.job===4){
   if(j===0){
     const b=line(4),dir=b.clone().sub(start).normalize();strike(b);
     later(.17,()=>area(start,4.08,m=>{
       const v=ground(m.p).sub(start);
       if(v.length()>1.25&&v.normalize().dot(dir)<.42)return;
       hit(m,47);m.root=Math.max(m.root,.42);
     }));
   }else if(j===1){
     strike(start);shield(h,47*power);
     for(let k=0;k<6;k++)later(.5*k,()=>{
       if(!h.dead)area(h.p,3,m=>hit(m,6));
     });
   }else if(j===2){
     const b=endAt(6.7);leap(b,.35,1.06);
     later(.35,()=>{
       if(h.dead)return;strike(b);
       area(b,3,m=>{m.root=Math.max(m.root,.8);hit(m,33)});
     });
   }else{
     const b=line(16);strike(b);
     for(let k=0;k<7;k++)later(.1+.47*k,()=>lane(b,1.8,m=>{
       m.slow=Math.max(m.slow,.9);hit(m,k===0?37:11);
     }));
   }
 }else if(h.job===5){
   if(j===0){
     const b=line(13);strike(b);
     for(const m of mobs)if(!m.dead&&bladeLaneHit(start,b,m,1.14)){
       later(.32*clamp(dist(start,m.p)/13,0,1),()=>{
         if(!m.dead&&bladeLaneHit(start,b,m,1.42)){m.petal=4.2;hit(m,33)}
       });
     }
   }else if(j===1){
     const b=endAt(14);strike(b);
     for(let k=0;k<9;k++)later(.47*k,()=>area(b,3.7,m=>{
       m.petal=2;m.slow=Math.max(m.slow,.72);hit(m,4.5);
     }));
   }else if(j===2){
     const b=rushTo(7,1.08);strike(b);leap(b,.16,.04);
     later(.14,()=>area(b,2.4,m=>{hit(m,m.petal>0?53:29);m.petal=3.5}));
   }else{
     const b=endAt(14);strike(b);
     later(.23,()=>area(b,4.8,m=>{
       const marked=m.petal>0;
       if(marked)textAt(mid(m),'莲爆','#f5b6ff');
       m.petal=0;hit(m,marked?123:73);
     }));
   }
 }
}
function bladeAuto(h,m,dt){
 const d=dist(h.p,m.p),p=mid(m),role=h.job;
 const sameTier=Math.abs(h.p.y-m.p.y)<1.38;
 const use=j=>(j===3||sameTier)&&cast(h,j,{p,m});
 const many=mobs.filter(v=>!v.dead&&v.p.distanceTo(m.p)<4.1&&Math.abs(m.p.y-v.p.y)<1.45).length>=2;
 const heavy=m.type==='boss'||m.type==='brute';
 if(role===3){
   if(d<13&&(many||heavy)&&use(3))return;
   if(d<4&&(!h.shield||many)&&use(1))return;
   if(d<7&&use(0))return;
   if(d>3&&d<=6.5&&use(2))return;
 }else if(role===4){
   if(d<15&&(many||heavy)&&use(3))return;
   if(d>3.4&&d<=7.2&&use(2))return;
   if(d<3.4&&use(1))return;
   if(d<4.1&&use(0))return;
 }else{
   if(d<13.5&&m.petal>0&&(many||heavy)&&use(3))return;
   if(d<13.5&&many&&use(1))return;
   if(d<12.8&&use(0))return;
   if(d<=7.8&&d>2.4&&use(2))return;
 }
 if(d>2.34)go(h,m.p,dt,role===4?3.75:4.66);
 else if(sameTier)attack(h,m,p);
}
function bladeBasic(h,p){
 const from=h.p.clone(),reach=h.job===4?2.1:1.72,b=bladeEnd(h,p,reach);
 melee.play(h.type,4,from,b);
 const power=[0,0,0,14,20,12][h.job]+g.wave*.82,control=h.id===active?1:.44;
 area(b,1.61,m=>canTarget(h,m)&&Math.abs(m.p.y-h.p.y)<1.38&&damage(m,(power+(h.job===5&&m.petal>0?5:0))*control,'slash',h));
}
