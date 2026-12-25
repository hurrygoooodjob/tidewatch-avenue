// A window exit is a short run, a tucked clearance through the opening
// and a gravity-driven descent. No normal roof snap during these phases.
function vaultOption(h){
 if(h.jump||h.dead||h.leap||h.roll||h.charge)return null;
 const r=roomAt(h.p);
 if(!r||r.flights.length!==2||Math.abs(h.p.y-r.levels[1])>.04||stairAt(r,h.p))return null;
 const {u,v}=r.local(h.p),{x,f}=readAxis(),sx=Math.sin(yaw),cz=Math.cos(yaw);
 const dx=x*cz+f*sx,dz=x*sx-f*cz,n=Math.hypot(dx,dz);
 let best=null,score=-Infinity;
 for(const win of r.windows){
   if(win.i!==1)continue;
   const face=win.face,side=face==='left'||face==='right',s=face==='front'||face==='right'?1:-1;
   const distance=(side?r.W:r.D)*.5-s*(side?u:v);
   if(distance<.3||distance>2.38||Math.abs(side?v:u)>win.half-.31)continue;
   const lip=r.at(side?u+s*distance:u,h.p.y,side?v:v+s*distance);
   const normal=lip.clone().sub(h.p).normalize();
   const facing=sx*normal.x-cz*normal.z,moving=n?(dx*normal.x+dz*normal.z)/n:0;
   const alignment=n?moving:facing;
   if(alignment<.46)continue;
   const weight=alignment+.22*facing-.12*distance;
   if(weight<=score)continue;
   // Sweep the approach in the building's frame, including new partitions
   // and furniture. Never launch through a counter or an upstairs riser.
   const l=r.local(lip),reach=.21;
   if(r.solids.some(b=>b.t>h.p.y+.03&&b.b<h.p.y+2.04&&b.part!=='wall'&&
     Math.min(l.u,u)-reach<b.u1&&Math.max(l.u,u)+reach>b.u0&&
     Math.min(l.v,v)-reach<b.v1&&Math.max(l.v,v)+reach>b.v0))continue;
   if(!clearLine(chest(h),lip.clone().setY(h.p.y+1.39)))continue;
   const option=vaultLanding(r,lip,normal);
   if(option){
     best={r,face,from:h.p.clone(),distance,normal,lip,...option};
     score=weight;
   }
 }
 return best;
}
function vaultLanding(r,lip,normal){
 // Keep the whole outgoing strip clear. A neighbouring roof is eligible
 // only when it's low, has room for both feet and is the first surface.
 for(const length of [3.35,3,2.65,2.35,2.05,1.8,1.52,1.32,1.1,.9]){
   const to=lip.clone().addScaledVector(normal,length),{x,z}=to;
   if(Math.abs(x)>24.56||z< -21.56||z>28.56)continue;
   const roof=deckAt(x,z);
   if(roof&&(roof.h>lip.y||Math.min(x-roof.x0,roof.x1-x,z-roof.z0,roof.z1-z)<.59))continue;
   if(roof?.room){
     const b=roof.room,t=b.local(to),f=b.flights.at(-1);
     if(Math.abs(t.u-f.u)<b.sw/2+.27&&Math.abs(t.v)<b.run+.24)continue;
   }
   const x0=Math.min(x,lip.x)-.34,x1=Math.max(x,lip.x)+.34;
   const z0=Math.min(z,lip.z)-.34,z1=Math.max(z,lip.z)+.34;
   if(decks().some(d=>d!==r.d&&d!==roof&&x0<d.x1&&x1>d.x0&&z0<d.z1&&z1>d.z0))continue;
   if(x0<2.1&&x1> -2.1&&z0<10.1&&z1>5.9)continue;
   if(middleWave()&&z0<postZ[episode]+1&&z1>postZ[episode]-1&&[-3.08,3.08].some(a=>x0<a+1&&x1>a-1))continue;
   to.y=surfaceY(x,z);
   const fall=lip.y+.63-to.y;
   if(fall<.48)continue;
   let clear=true;
   for(let i=1;i<18;i++){
     const t=i/18,s=.45+(length-.45)*t;
     if(lip.y+.63-fall*t*t<surfaceY(lip.x+normal.x*s,lip.z+normal.z*s)+.018){clear=false;break}
   }
   if(clear)return {to,roof,length,fall};
 }
 return null;
}
function startVault(h,v){
 const approach=Math.max(.23,(v.distance-.39)/3.9),exit=approach+.19;
 h.jump={...v,vault:true,age:0,vy:0,height:0,slam:false,approach,exit,tuck:0,
   duration:exit+Math.max(Math.sqrt(2*v.fall/20.4),(v.length-.45)/6.65)};
 h.stairTrip=null;h.lastDeck=v.r.d;h.land=h.walk=0;
 travel=chase=null;
 sfx('jump');
}
function stepVault(h,j,dt){
 const y=h.p.y,t=j.age,up=rise(t,Math.max(0,j.approach-.265),j.approach);
 const run=Math.min(t/j.approach,1),cross=clamp((t-j.approach)/.19,0,1);
 const drop=clamp((t-j.exit)/(j.duration-j.exit),0,1);
 const s=-j.distance+(j.distance-.39)*run+.84*cross+(j.length-.45)*drop;
 h.p.copy(j.lip).addScaledVector(j.normal,s);
 h.p.y+=.63*up-j.fall*drop*drop;
 // Ease the view-height compensation separately from the fall to avoid
 // a camera pop when crossing the outer face of the wall.
 h.floor=j.from.y+(j.to.y-j.from.y)*rise(drop,0,.48);
 j.height=Math.max(0,h.p.y-h.floor);
 j.vy=(h.p.y-y)/dt;
 j.tuck=up*(1-rise(drop,0,.46));
}
function vaultBoom(base,end,h){
 // Draw the shoulder camera in, pass it through the same opening, then
 // release it toward the usual outdoor location as the player falls.
 const j=h.jump;
 if(j.age<j.approach){
   interiorBoom(base,end,{p:h.p});
   end.lerp(base,rise(j.age,0,j.approach));return true;
 }
 const out=rise(j.age,j.exit,j.duration);
 end.lerpVectors(base,end,out);
 for(let k=1;k<=22;k++)if(shoulderBlocked(base.clone().lerp(end,k/22))){
   end.lerpVectors(base,end,Math.max(0,(k-1.45)/22));break;
 }
 return true;
}
