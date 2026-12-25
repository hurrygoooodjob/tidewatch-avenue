// Every route is measured along its path. z can increase, decrease or remain
// fixed, so abilities, arrivals and the tactical view all use the same cursor.
const postZ=[0,0,-1.9,-3.68,-2.95,-2.82,-2.65,-3.25];
const spline=(a,b,z)=>{const u=Math.max(0,Math.min(1,(z-a)/(b-a)));return u*u*(3-2*u)};
const siegeGraphs=new Map(),plannedEntries=new Map();
function siegeGraph(w,allied=false){
 const key=allied?-w:w;
 if(siegeGraphs.has(key))return siegeGraphs.get(key);
 const tower=new V(0,0,8),walls=decks(w).map(d=>({
   x0:d.x0-.86,x1:d.x1+.86,z0:d.z0-.86,z1:d.z1+.86
 }));
 if(w>1&&w<8)for(const side of [-1,1]){
   const x=side*3.08,z=postZ[w];
   walls.push({x0:x-1.14,x1:x+1.14,z0:z-1.19,z1:z+1.19});
 }
 // The relay is the destination for attackers, but a solid obstacle for allies.
 if(allied)walls.push({x0:-2.09,x1:2.09,z0:5.91,z1:10.09});
 function open(x,z){
   return Math.abs(x)<24.55&&z> -21.55&&z<28.55&&
     !walls.some(r=>x>=r.x0&&x<=r.x1&&z>=r.z0&&z<=r.z1);
 }
 function visible(a,b){
   const dx=b.x-a.x,dz=b.z-a.z;
   for(const r of walls){
     let lo=0,hi=1;
     if(dx===0){if(a.x<r.x0||a.x>r.x1)continue}
     else{
       const l=(r.x0-a.x)/dx,h=(r.x1-a.x)/dx;
       lo=Math.max(lo,Math.min(l,h));hi=Math.min(hi,Math.max(l,h));
       if(lo>hi)continue;
     }
     if(dz===0){if(a.z<r.z0||a.z>r.z1)continue}
     else{
       const l=(r.z0-a.z)/dz,h=(r.z1-a.z)/dz;
       lo=Math.max(lo,Math.min(l,h));hi=Math.min(hi,Math.max(l,h));
     }
     if(lo<=hi)return false;
   }
   return true;
 }
 // A visibility graph over the padded corners is shared by all agents on
 // this map. One reverse shortest-path tree serves every street entrance.
 const points=[tower];
 for(const r of walls)for(const x of [r.x0-.05,r.x1+.05])for(const z of [r.z0-.05,r.z1+.05])
   if(open(x,z))points.push(new V(x,terrainY(w,x,z),z));
 const edges=points.map(()=>[]);
 for(let i=0;i<points.length;i++)for(let j=0;j<i;j++)if(visible(points[i],points[j])){
   const cost=dist(points[i],points[j]);
   edges[i].push([j,cost]);edges[j].push([i,cost]);
 }
 function tree(goal){
   const cost=points.map(p=>visible(p,goal)?dist(p,goal):Infinity),next=points.map(()=>-1),done=new Set();
   while(done.size<points.length){
     let best=Infinity,i=-1;
     for(let j=0;j<points.length;j++)if(!done.has(j)&&cost[j]<best){i=j;best=cost[j]}
     if(i<0)break;
     done.add(i);
     for(const [j,len] of edges[i])if(best+len<cost[j]){cost[j]=best+len;next[j]=i}
   }
   return {cost,next};
 }
 const home=tree(tower);
 function first(start,table){
   let best=Infinity,index=-1;
   for(let i=0;i<points.length;i++){
     const d=dist(start,points[i])+table.cost[i];
     if(d<best&&visible(start,points[i])){best=d;index=i}
   }
   return index;
 }
 function approach(start){
   if(!open(start.x,start.z))return null;
   if(visible(start,tower))return [start,tower];
   let i=first(start,home);if(i<0)return null;
   const line=[start];
   for(;i>=0;i=home.next[i])if(dist(points[i],line[line.length-1])>.001)line.push(points[i]);
   if(dist(line[line.length-1],tower)>.001)line.push(tower);
   return line;
 }
 function nearestOpen(p){
   if(open(p.x,p.z))return p;
   for(let r=.22;r<14;r+=.22)for(let i=0;i<24;i++){
     const x=p.x+r*Math.sin(i*Math.PI/12),z=p.z+r*Math.cos(i*Math.PI/12);
     if(open(x,z))return new V(x,terrainY(w,x,z),z);
   }
   return tower;
 }
 function steer(a,b){
   const start=nearestOpen(a),goal=nearestOpen(b);
   if(dist(start,a)>.10)return start.clone();
   if(visible(start,goal))return goal.clone();
   const table=tree(goal);
   let i=first(start,table);
   if(i<0)return goal.clone();
   if(dist(points[i],a)<.036)i=table.next[i];
   return (i<0?goal:points[i]).clone();
 }
 const nav={open,visible,approach,nearestOpen,steer,tower};
 siegeGraphs.set(key,nav);return nav;
}
function waypoint(from,goal){return siegeGraph(episode,true).steer(from,goal)}
function siegeRoute(w,order,nodes,drop=-1){
 const lengths=[0];
 for(let i=1;i<nodes.length;i++){
   const pace=drop===i-1?1.63:1;
   lengths.push(lengths[i-1]+Math.max(.0001,dist(nodes[i-1],nodes[i]))/pace);
 }
 const total=lengths[lengths.length-1];
 const start=nodes[0],sector=(Math.round(Math.atan2(start.x,8-start.z)*4/Math.PI)+8)%8;
 return {...order,w,nodes,lengths,total,drop,sector,side:Math.sign(start.x)||1};
}
function approachPoint(r,s){
 const {nodes,lengths}=r;
 s=clamp(s,0,r.total);
 let i=1;while(s>lengths[i]&&i<nodes.length-1)i++;
 const a=nodes[i-1],b=nodes[i],t=(s-lengths[i-1])/(lengths[i]-lengths[i-1]);
 const p=a.clone().lerp(b,t);
 if(r.drop===i-1)p.y=a.y+(b.y-a.y)*t*t+5.2*t*(1-t);
 else if(r.kind!=='air'&&i>r.drop)p.y=terrainY(r.w,p.x,p.z);
 return p;
}
function streetPath(w,x,z){
 const nav=siegeGraph(w);
 const p=nav.nearestOpen(new V(x,terrainY(w,x,z),z));
 const line=nav.approach(p);
 if(line)return line;
 // An isolated courtyard cannot be an entrance. Search its perimeter.
 for(let d=1;d<30;d++)for(let i=0;i<12;i++){
   const u=x+d*Math.sin(i*Math.PI/6),v=z+d*Math.cos(i*Math.PI/6);
   const path=nav.approach(new V(u,terrainY(w,u,v),v));
   if(path)return path;
 }
 return [new V(0,0,-10),nav.tower];
}
function streetEntry(w,order,x,z){
 const {sector,slot}=order;
 if(slot===1||w===7&&slot===2)return siegeRoute(w,order,streetPath(w,x,z));
 const nav=siegeGraph(w);
 const dir=sector*Math.PI/4+.055*x;
 const range=Math.min(24,Math.max(18,Math.abs(z)+6.6));
 // Search around the requested compass bearing before moving the spawn
 // closer. Avoid placing enemies across an impassable ring of buildings.
 for(const r of [range,range-2,range-4,range-6,range-8,range-10])
   for(const shift of [0,.08,-.08,.16,-.16,.24,-.24,.31,-.31]){
     const a=dir+shift,u=Math.sin(a)*r,v=8-Math.cos(a)*r;
     if(!nav.open(u,v))continue;
     const path=nav.approach(new V(u,terrainY(w,u,v),v));
     if(path){
       const route=siegeRoute(w,order,path);
       if(route.total<39)return route;
     }
   }
 return siegeRoute(w,order,streetPath(w,Math.sin(dir)*19,8-Math.cos(dir)*19));
}
function assignRoute(m,lane){
 if(m.type==='boss')return;
 m.track=lane;m.cursor=0;
 // Scripted deployments immediately receive a complete path in deploy().
 // Free spawns (hatchlings, test targets, escorts) keep their world point.
 m.approach=null;
}
function redirectStreet(m,x,z){
 const a=Math.atan2(x,8-z),sector=(Math.round(a*4/Math.PI)+8)%8;
 m.approach=siegeRoute(episode,{kind:'street',sector},streetPath(episode,x,z));
 m.cursor=0;m.p.copy(m.approach.nodes[0]);
}
function clipAgent(m){
 if(m.type==='boss')return;
 const r=m.approach;
 if(!r){redirectStreet(m,m.p.x,m.p.z);return}
 // Project forced movement onto a short span of the same path. A pull
 // cannot skip the rest of a switchback by crossing an adjacent segment.
 let best=m.cursor,loss=Infinity;
 for(let j=-16;j<=16;j++){
   const s=clamp(m.cursor+j*.105,0,r.total),q=approachPoint(r,s);
   const d=dist(q,m.p);if(d<loss){loss=d;best=s}
 }
 m.cursor=best;
 m.p.copy(approachPoint(r,best));
}
function advanceLane(m,step){
 if(!m.approach)redirectStreet(m,m.p.x,m.p.z);
 const r=m.approach;
 m.cursor=Math.min(r.total,m.cursor+step);
 const next=approachPoint(r,m.cursor);
 m.body.root.rotation.y=Math.PI+Math.atan2(next.x-m.p.x,next.z-m.p.z);
 m.p.copy(next);
}
function arrived(m){return m.type!=='boss'&&m.p.y<.4&&dist(m.p,relay.tower)<=2.2}
function threatDistance(m){if(m.hunt)return Infinity;return m.approach&&!m.dummy?m.approach.total-m.cursor:dist(m.p,relay.tower)}
function routeOverlay(){
 const w=episode;
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
 const at=(r,t)=>project(approachPoint(r,t).add(new V(0,.12,0)));
 function trail(r,opacity){
   const color={air:'#ff93fd',roof:'#72fff0',street:'#ffdc70'}[r.kind];
   ctx.globalAlpha=opacity;
   if(r.kind==='air')ctx.setLineDash([5.5,4]);
   const stop=Math.max(.1,r.total-2.1);
   ctx.beginPath();
   for(let s=0;s<stop;s+=.34){const p=at(r,s);if(p)ctx.lineTo(p.x,p.y)}
   ctx.strokeStyle='#101324cc';ctx.lineWidth=4.5;ctx.stroke();
   ctx.strokeStyle=color;ctx.lineWidth=1.85;ctx.stroke();
   ctx.setLineDash([]);
   for(let s=g.t*2.35%6;s<stop;s+=6){
     const p=at(r,s),q=at(r,s+.24);if(!p||!q)continue;
     ctx.save();ctx.translate(p.x,p.y);ctx.rotate(Math.atan2(q.y-p.y,q.x-p.x));ctx.beginPath();
     ctx.moveTo(-5,3);ctx.lineTo(2,0);ctx.lineTo(-5,-3);ctx.lineWidth=2.5;ctx.stroke();ctx.restore();
   }
   const p=at(r,0);
   if(p){ctx.beginPath();ctx.arc(p.x,p.y,3.5,0,Math.PI*2);ctx.fillStyle='#111325';ctx.fill();ctx.strokeStyle=color;ctx.lineWidth=1.5;ctx.stroke()}
 }
 const routes=new Map(),list=w===8?bossEntries:districtRaids[w]||firstRaid;
 const collect=(r,opacity)=>{if(!r)return;const key=r.kind+'-'+r.sector;if(!routes.has(key))routes.set(key,[r,opacity])};
 for(const m of mobs)if(!m.dead&&!m.dummy)collect(m.approach,1);
 if(w===8&&encounter&&!encounter.m.dead){
   const point=encounter.m.p;
   collect(siegeRoute(w,{kind:'street'},streetPath(w,point.x,point.z+1)),.9);
 }
 for(let i=0;i<list.length;i++){
   if(g.running&&w!==8&&i<g.sent)continue;
   const [,type,x,z]=list[i],order=elevatedOrder(w,i+1);
   collect(entryRoute(w,order,x,z),g.running?.52:.88);
 }
 for(const [r,opacity] of [...routes.values()].reverse())trail(r,opacity);
 ctx.globalAlpha=1;
 for(const m of mobs)if(!m.dead){
   const v=project(mid(m));if(!v)continue;
   ctx.beginPath();ctx.arc(v.x,v.y,m.type==='boss'?8:4.5,0,Math.PI*2);
   ctx.fillStyle=m.freeze?'#86ffff':'#ff455b';ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle='#180e2a';ctx.stroke();
 }
 ctx.restore();
}
