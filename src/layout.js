// Programme, circulation and cover share the same local frame as the two stairs.
// Each plan reserves both transverse landings. The narrower upstairs rooms
// have shallow bay fittings rather than blocking an exit to a window.
const floorTypes={
 lobby:'影院 海景酒店 餐吧 咖啡馆 渔市 港务厅',
 library:'藏经阁 回廊 乐器行 赛艇坞 公寓 山门 竹舍',
 line:'洗车房 铸模间 熔炉 锻压房 冷炼房 修船棚 卸货棚 升压站',
 workshop:'车库 船屋 缆车站 加油站 仓库 冷库 登山营地 南舱',
 hangar:'北机库 南机库 抽水站 高炉顶 电站 重吊间 风机台',
 study:'主控塔 引航室 信号亭 气象台 塔台 观测舱 导航舱 信标塔',
 alcove:'茶楼 钟楼 钟亭 大殿 听雨轩 鱼灯亭 救援站 西北舱',
 core:'跃迁舱 日蚀舱 东舱 西舱 动力舱 北锚塔 南锚塔 灯楼 水闸'
};
function planVenue(r){
 const {d,levels,flights,sw,run,W,palette}=r;
 const profile=venueBrief(d);
 const kind=Object.keys(floorTypes).find(k=>floorTypes[k].split(' ').includes(d.name))||'workshop';
 r.profile=profile;r.kind=kind;r.furnishings=[];r.sections=[];r.rooms=[];
 const sequence=Array.from(d.name).reduce((sum,c)=>sum+c.charCodeAt(0),r.w);
 const U=W/2,reach=run-.065,cut=U-.2-sw-.065;
 for(const {low:y,high,i} of flights){
   const bounds=[-cut,i?cut:U-.29],items=[],frame=[],span=reach*2,head=high-y-.16;
   const types=profile.types.slice(i*2);
   const plan=i?({lobby:'study',library:'alcove',hangar:'line',core:'study',line:'workshop',study:'library',workshop:'lobby',alcove:'core'})[kind]:kind;
   const zone={i,y,plan,title:profile.rooms[i],items,frame,bounds};r.rooms.push(zone);
   const [left,right]=bounds;
   const gap=clamp(.55+(W-5)*.046,.52,.79);
   function solid(u0,u1,v0,v1,lo,hi,part,paint){
     const s={u0,u1,v0,v1,b:y+lo,t:y+hi,level:i,part,paint};
     r.solids.push(s);if(lo<1.9)items.push(s);return s;
   }
   function screen(a,b,c,e,h=head,style='wall'){
     if(Math.max(b-a,e-c)<.18)return;
     const tint=plan==='core'||plan==='study'?palette.accent:palette.wood;
     const s=solid(a,b,c,e,0,h,'partition',tint);
     frame.push({...s,style});
   }
   // Full-height cross walls, open doorways and lower service dividers.
   function cross(v,side=0,height=head){
     if(!side||side<0)if(left< -gap-.18)screen(left,-gap,v-.055,v+.055,height);
     if(!side||side>0)if(right>gap+.18)screen(gap,right,v-.055,v+.055,height);
     if(!side&&height===head&&head>2.33){
       const h=Math.min(2.2,head-.24);
       const panel=solid(-gap,gap,v-.055,v+.055,h,head,'partition',palette.wood);
       frame.push({...panel,style:'lintel'});
     }
   }
   function wing(u,v0,v1,h=head){
     if(v1-v0>.24)screen(u-.056,u+.056,v0,v1,h,'rib');
   }
   function fit(type,a,b,c,e,dir=1,scale=1,anchor=0){
     if(!type||b-a<.285||e-c<.23)return;
     const [pw,pd,ph]=venueSize(type);
     const width=Math.min(b-a,pw*scale),depth=Math.min(e-c,pd*scale);
     const height=Math.min(head-.22,ph*clamp(Math.min(width/pw,depth/pd)**.42,.65,1.23));
     const u=anchor<0?a+width*.5:anchor>0?b-width*.5:(a+b)/2;
     const v=dir===1?c+depth*.5:e-depth*.5;
     const piece={type,u,v,y,width,height,depth,dir,i};
     r.furnishings.push(piece);
     // Mechanical details and overhanging lamps do not enlarge the footprint.
     solid(u-width/2,u+width/2,v-depth/2,v+depth/2,0,height,'fitting',0);
   }
   const A=gap+.04,B=right-.02,C=left+.02;
   const wide=-A-C>.45;
   const extra=flights.length===1?types.slice(2):[types[0],types[1]];
   const small=span<2.55;
   const split=reach*(((sequence+3*i)%5)-2)*.104;
   if(i && B-A<.45){
     const edge=r.D/2-.195;
     fit(types[0],.89,U-.26,-edge,-edge+.24,1);
     fit(types[1],-U+.26,-.89,edge-.24,edge,-1);
     continue;
   }
   switch(plan){
    case 'lobby': { // Check-in and concessions face the entrance, service room behind.
     const v=-reach*.18;
     cross(v);
     fit(types[0],A,B,v+.08,reach,1,1.14,-1);
     fit(types[1],A,B,-reach,v-.09,1,.95,1);
     if(wide)fit(extra[0],C,-A,-reach,v-.095);
     if(right-A>2.65)wing(right-.69,v+.06,reach*.73,1.23);
     break;
    }
    case 'library': { // Parallel stacks, a separate reading bay and book return.
     const divider=right-A>1.7?A+.72:B;
     if(divider<B)wing(divider,-reach,-reach*.08,1.23);
     fit(types[0],divider<B?divider+.1:A,B,-reach,-reach*.02,1,1.25);
     if(divider<B)fit(types[1],A,divider-.09,-reach,reach*.17);
     cross(.03*reach,1,.73);
     fit(d.name==='藏经阁'&&!i?'archive':types[1],A,B,.03*reach+.09,reach,1,d.name==='藏经阁'?1.08:.89,1);
     if(wide){
       cross(-reach*.34,-1);
       fit(extra[0],C,-A,-reach*.34+.09,reach);
       fit(extra[1],C,-A,-reach,-reach*.34-.09,1,.91);
     }
     break;
    }
    case 'line': { // Serial work cells, alternating baffles.
     const count=span>5?4:span>3.5?3:2;
     for(let n=0;n<count;n++){
       const a=-reach+n*span/count,b=a+span/count;
       if(n)cross(a,1,n===1?head:1.01);
       fit([types[0],types[1],...extra][n],A,B,a+.08,b-.08,1,1.12,n%2?1:-1);
     }
     if(wide) {cross(reach*.24,-1);fit(extra[1],C,-A,-reach,reach*.24-.08)}
     break;
    }
    case 'hangar': { // Off-centre maintenance island with a walk-around apron.
     const n=right-A;
     if(n>2.7&&reach>1.95){
       fit(types[0],A+.51,B-.55,-.83,reach-.23,1,1.55);
       fit(types[1],A,B,reach-.71,reach,-1,.81,1);
       fit(i?extra[0]:types[1],A,B,-reach,Math.min(-.96,-reach+.7),1,.9,-1);
       cross(-reach*.46,-1);wing(-A-.1,-reach,-reach*.46);
     }else{
       fit(types[0],A,B,-reach,split-.08,1,1.25);
       cross(split,1,1.18);
       fit(types[1],A,B,split+.08,reach,1,.94,1);
     }
     if(wide){
       fit(extra[1],C,-A,-reach,-reach*.46-.09);
       fit(types[1],C,-A,-reach*.46+.09,reach,1,.94,-1);
     }
     break;
    }
    case 'study': { // Instrument alcove and observation desk with a side entrance.
     const cut=reach*.24;
     if(right-A>1.38){
       wing(A+.08,-reach,cut-.65);screen(A+.02,B,cut-.05,cut+.05);
     }else cross(cut,1,1.14);
     fit(types[0],A+(right-A>1.38?.23:0),B,-reach,cut-.11,1,1.12);
     fit(types[1],A,B,cut+.095,reach,1,.92,-1);
     if(wide){cross(-reach*.1,-1,1.21);fit(extra[1],C,-A,-reach,-reach*.1-.1)}
     break;
    }
    case 'alcove': { // Two offset private rooms opening off a central gallery.
     cross(split,1);
     if(wide)cross(-reach*.31,-1);
     fit(types[0],A,B,-reach,split-.08,1,1.03,1);
     fit(types[1],A+(right-A>1.3&&!small?.26:0),B,split+.09,reach,1,.97,-1);
     if(wide)fit(extra[0],C,-A,-reach*.31+.09,reach);
     if(right-A>1.3&&!small)wing(A+.15,split+.07,Math.min(reach-.8,split+.86),1.62);
     break;
    }
    case 'core': { // Chamber doorway, central consoles and service racks.
     const v=-reach*.31;
     cross(v);
     fit(types[0],A,B,v+.085,reach,1,1.15,-1);
     fit(types[1],A,B,-reach,v-.09,1,.89,1);
     if(wide)fit(extra[1],C,-A,v+.09,reach);
     if(span>4)cross(reach*.69,-1,1.12);
     break;
    }
    default: { // Long workbench with a lateral storage room.
     const v=reach*.05+split;
     cross(v,1);
     fit(types[0],A,B,-reach,v-.08,1,1.13,-1);
     fit(types[1],A,B,v+.08,reach,1,.91,1);
     if(wide)fit(extra[0],C,-A,-reach,reach,1,.97,-1);
     if(wide&&!small)cross(reach*.39,-1,1.06);
    }
   }
   r.sections.push(...frame);
 }
 if(r.mirror){
   for(const s of [...r.solids,...r.sections])if(['fitting','partition'].includes(s.part))[s.u0,s.u1]=[-s.u1,-s.u0];
   for(const m of r.furnishings)m.u=-m.u;
   for(const z of r.rooms)z.bounds=[-z.bounds[1],-z.bounds[0]];
 }
}
// Players slide along each separate face. Test the swept interval so that
// a roll cannot skip over a thin screen even at the end of an animation.
const fittingRadius=.19,contactSlop=.00001;
function slideFittings(r,i,a,b){
 const p=fittingRadius;
 for(const s of r.rooms[i].items){
   // Reprojecting a world-space contact can move it just inside a face.
   // Use the same tolerance for both axes to keep a tangential step free.
   if(a.v>s.v0-p+contactSlop&&a.v<s.v1+p-contactSlop){
     if(a.u<=s.u0-p+.0001&&b.u>s.u0-p)b.u=s.u0-p;
     if(a.u>=s.u1+p-.0001&&b.u<s.u1+p)b.u=s.u1+p;
   }
   if(b.u>s.u0-p+contactSlop&&b.u<s.u1+p-contactSlop){
     if(a.v<=s.v0-p+.0001&&b.v>s.v0-p)b.v=s.v0-p;
     if(a.v>=s.v1+p-.0001&&b.v<s.v1+p)b.v=s.v1+p;
   }
 }
}
function dressPartitions(k,r){
 const {wood,rim,glow,accent,floor}=r.palette;
 const box=(u,y,v,w,h,d,color,lit=false)=>k.box(...r.at(u,y,v).toArray(),w,h,d,color,lit,0,r.rot,0);
 for(const s of r.sections){
   const {b,t,u0,u1,v0,v1}=s,w=u1-u0,d=v1-v0,x=(u0+u1)/2,z=(v0+v1)/2;
   box(x,t-.058,z,w+.024,.11,d+.024,rim);
   box(x,b+.077,z,w+.018,.14,d+.018,wood);
   if(s.style==='lintel'){box(x,b+.024,z,w,.048,d+.039,glow,true);continue}
   const along=w>d,n=Math.max(1,Math.floor(Math.max(w,d)/.44));
   for(let j=0;j<=n;j++){
     const a=j/n;
     box(along?u0+w*a:x,(b+t)*.5,along?z:v0+d*a,.082,t-b,.153,rim);
   }
   if(t-b>1.55){
     box(x,b+1.19,z,w+.045,.07,d+.045,accent);
     box(x,b+1.26,z,w+.038,.019,d+.038,glow,true);
   }
 }
 for(const z of r.rooms){
   const {y,i}=z,ceiling=r.levels[i+1]-.15;
   const u=0,v=-Math.min(.5,r.run*.48);
   const a=Math.min(.94,z.bounds[1]*1.19);
   box(u,ceiling-.29,v,a+.11,.323,.11,wood);
   k.sign(...r.at(u,ceiling-.29,v+.06).toArray(),a,.259,z.title,rim,r.rot);
   for(const s of [-1,1])box(0,y+.014,s*(r.D/2-.22),r.door*1.85,.025,.08,s>0?0x6be4d4:0xffac60,true);
   // Carpet islands, painted machine pads and copper thresholds.
   for(const m of r.furnishings)if(m.i===i){
     box(m.u,m.y+.013,m.v,m.width+.07,.025,m.depth+.074,floor);
     box(m.u,m.y+.029,m.v+m.depth*.5,m.width+.06,.015,.043,accent);
   }
 }
}

// Visibility graph of each furnished floor, padded for the moving character.
// Nodes and static edges are reused while the target crosses the room.
function floorGraph(r,i,radius){
 const g=r.rooms[i];
 // A guide and the two pursuing hounds may share this room each tick.
 g.nav??=new Map();
 if(g.nav.has(radius))return g.nav.get(radius);
 const ux=r.W*.5-.37,vz=r.D*.5-.37;
 const boxes=g.items.map(s=>[s.u0-radius,s.u1+radius,s.v0-radius,s.v1+radius]);
 for(const f of r.flights)if(i===f.i||i===f.i+1)
   boxes.push([f.u-r.sw/2-radius,f.u+r.sw/2+radius,-r.run-.155,r.run+.155]);
 const isOpen=({u,v})=>Math.abs(u)<=ux&&Math.abs(v)<=vz&&!boxes.some(([l,h,b,t])=>u>l&&u<h&&v>b&&v<t);
 const clear=(a,b)=>{
   const x=b.u-a.u,z=b.v-a.v;
   for(const [l,h,f,t] of boxes){
     if(Math.max(a.u,b.u)<=l||Math.min(a.u,b.u)>=h||Math.max(a.v,b.v)<=f||Math.min(a.v,b.v)>=t)continue;
     let low=0,high=1;
     if(x){const p=(l-a.u)/x,q=(h-a.u)/x;low=Math.max(low,Math.min(p,q));high=Math.min(high,Math.max(p,q))}
     if(z){const p=(f-a.v)/z,q=(t-a.v)/z;low=Math.max(low,Math.min(p,q));high=Math.min(high,Math.max(p,q))}
     if(low<high-1e-7)return false;
   }
   return true;
 };
 const nodes=[];
 const add=(u,v)=>{if(isOpen({u,v}))nodes.push({u,v})};
 for(const [a,b,c,d] of boxes)for(const u of [a-.026,b+.026])for(const v of [c-.026,d+.026])add(u,v);
 for(const v of [0,r.run+.36,-r.run-.36])add(0,v);
 const len=(a,b)=>Math.hypot(a.u-b.u,a.v-b.v);
 const arcs=nodes.map(()=>[]);
 for(let j=0;j<nodes.length;j++)for(let k=0;k<j;k++)if(clear(nodes[j],nodes[k])){
   const d=len(nodes[j],nodes[k]);arcs[j].push([k,d]);arcs[k].push([j,d]);
 }
 const graph={radius,nodes,arcs,isOpen,len,clear};
 g.nav.set(radius,graph);
 return graph;
}
function roomWay(r,i,from,to,radius=fittingRadius-contactSlop){
 if(i<0||i>=r.rooms.length)return to;
 const a=r.local(from),b=r.local(to),{nodes,arcs,isOpen,len,clear}=floorGraph(r,i,radius);
 if(clear(a,b))return to;
 const score=nodes.map(p=>clear(p,b)?len(p,b):Infinity),picked=new Set();
 for(;;){
   let idx=-1,d=Infinity;
   for(let j=0;j<nodes.length;j++)if(!picked.has(j)&&score[j]<d){d=score[j];idx=j}
   if(idx<0)break;
   picked.add(idx);
   for(const [k,cost] of arcs[idx])score[k]=Math.min(score[k],d+cost);
 }
 let best=Infinity,next;
 for(let j=0;j<nodes.length;j++){
   const p=nodes[j],cost=len(a,p)+score[j];
   if(len(a,p)>.0001&&cost<best-1e-7&&clear(a,p)){next=p;best=cost}
 }
 if(next)return r.at(next.u,r.levels[i],next.v);
 // When the target hugs a desk the last few centimetres may lie inside
 // a pursuer's padding. Stop on its visible side, within melee distance.
 if(radius>.155)return roomWay(r,i,from,to,.15);
 let t=0,hi=1;
 for(let n=0;n<9;n++){
   const q=(t+hi)*.5;
   if(clear(a,{u:a.u+(b.u-a.u)*q,v:a.v+(b.v-a.v)*q}))t=q;else hi=q;
 }
 return from.clone().lerp(to,t);
}
