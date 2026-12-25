// Hollow eaves. Coordinates are expressed in the entrance frame of each lot.
// The slabs remain flat and walkable. Lofting the band outside the last row
// of tiles permits a scalloped, barrel or pagoda profile without filling a window.
function sculptRoof(k,w,d,room,landmarkFace){
 const {T,root,anim}=k,{sin,cos,PI,min,max,abs,sqrt,ceil}=Math;
 const {h,id,x,z}=d,turn=room?.rot||0,ca=cos(turn),sa=sin(turn);
 const half=[(room?.W??(d.x1-d.x0))/2,(room?.D??(d.z1-d.z0))/2],tau=2*PI;
 const [dark,roof,top,metal,light,flash]=[null,
   [0x30233e,0xbe6153,0xffd497,0xef955f,0x6bffee,0xff687f],
   [0x182038,0xe04830,0xf5894e,0xaccae2,0x9dffff,0xffc563],
   [0x211f30,0x164556,0x377472,0xc28740,0xffb96a,0xff6451],
   [0x211d2a,0x764134,0xa85327,0xe6953c,0xff7023,0xffcd70],
   [0x212133,0x1a4f60,0x318788,0xcc8853,0xa2fff5,0xffba65],
   [0x202c46,0xb74239,0xf5fcff,0xb0c9e1,0xff8a4d,0xffefb4],
   [0x15122e,0x3d4066,0x656c97,0xa187c4,0x67ecff,0xb282ff],
   [0x151831,0x38305b,0x746397,0xd9a15c,0xb494ff,0xffb856]
 ][w];
 const trim=room?.palette?.rim??metal;
 const shape=new T.Group();
 shape.name=d.name+' · 屋冠';
 shape.position.set(x,h,z);shape.rotation.y=turn;
 root.add(shape);
 const buffers=[[],[]].map(()=>({pos:[],colors:[]}));
 const tint=new T.Color();
 const triangle=(a,b,c,col,lit=false)=>{
   const mesh=buffers[+lit];mesh.pos.push(...a,...b,...c);tint.setHex(col);
   for(let j=0;j<3;j++)mesh.colors.push(tint.r,tint.g,tint.b);
 };
 function patch(a,b,c,e,col,lit=false){
   triangle(a,b,c,col,lit);triangle(c,e,a,col,lit);
 }
 function line(a,b,r,col,lit=false){
   // Hexagonal struts welded into the same two vertex-coloured batches.
   const v=new T.Vector3(...b).sub(new T.Vector3(...a));
   if(v.lengthSq()<.000001)return;
   v.normalize();const i=new T.Vector3().crossVectors(v,abs(v.y)<.75?new T.Vector3(0,1,0):new T.Vector3(0,0,1)).normalize();
   const j=new T.Vector3().crossVectors(v,i);
   const p=(o,t)=>o.map((c,n)=>c+r*(cos(t)*i.getComponent(n)+sin(t)*j.getComponent(n)));
   for(let n=0;n<6;n++){
     const t=n*PI/3,q=t+PI/3;
     patch(p(a,t),p(b,t),p(b,q),p(a,q),col,lit);
   }
 }
 // Edges in clockwise order, local U is tangential, V points outwards.
 const side=(f,u,y,v)=>[[u,y,half[1]+v],[half[0]+v,y,-u],[-u,y,-half[1]-v],[-half[0]-v,y,u]][f];
 const bound=(f,u,v)=>{
   const [a,,b]=side(f,u,0,v);
   return [x+ca*a+sa*b,z-sa*a+ca*b];
 };
 const clearance=[];
 for(let f=0;f<4;f++){
   const L=half[f%2];
   let roomFor=2.65;
   const [px,pz]=bound(f,0,0),[qx,qz]=bound(f,0,1);
   const nx=Math.round(qx-px),nz=Math.round(qz-pz);
   for(const lot of decks(w))if(lot!==d){
     const dx=lot.x-px,dz=lot.z-pz,lx=(lot.x1-lot.x0)/2,lz=(lot.z1-lot.z0)/2;
     const gap=dx*nx+dz*nz-(nx?lx:lz);
     if(gap>=0&&abs(dx*nz-dz*nx)<L+(nx?lz:lx)+.85)roomFor=min(roomFor,gap*.45);
   }
   clearance.push(roomFor);
 }
 const variation=(id*7+w*3)%11/10;
 const s=room?1:.63;
 const topOpening=room?max(...room.windows.map(o=>o.hi),room.levels[0]+2.22):h-.48;
 const drop=min(.24,max(.055,h-topOpening-.045));
 const depth=[0,1.17,1.04,1.24,.78,1.24,1.11,.90,1.65][w]*s*(.83+.25*variation);
 const ends=[];
 for(let f=0;f<4;f++){
   const L=half[f%2],R=min(depth,clearance[f]),wave=w===5?max(4,ceil(L*1.45)):w===4?ceil(L):4;
   const n=w===4?wave*6:w===5?wave*6:max(18,2*ceil(L*3.42));
   const row=[];
   for(let i=0;i<=n;i++){
     const t=2*i/n-1,b=abs(t),arc=sqrt(max(0,1-t*t));
     let out=.62,rise=.06,skirt=0;
     if(w===1){out=.12+.82*arc;rise=.21*arc;skirt=.045}
     if(w===2){out=.23+.77*(1-b);rise=.09+.72*(1-b)}
     if(w===3){out=.52+.48*b**2;rise=.08+.75*b**5+.095*b*b}
     if(w===4){out=.45+((i%6===2||i%6===3||i%6===4)?.54:0);rise=.055+(i%6)*.076}
     if(w===5){out=.47+.37*arc+.14*cos(PI*2*i/6);rise=.3*(1-arc)+.18*(i%6===0)}
     if(w===6){out=.44+.52*arc;rise=.12+.41*arc}
     if(w===7){out=.37+.36*(1-b)+(i%4===2?.22:0);rise=.082+.31*(1-b)}
     if(w===8){out=.057+.93*arc;rise=.16+.32*arc}
     const v=R*out,y=rise*s,pad=min(R*.24,.16,v*.76)*b**5;
     const pos=(r,H)=>side(f,t*(L+pad*r),H,v*r);
     row.push([pos(0,-drop),pos(.95,max(-drop,y-drop-skirt)),pos(1,y-.095),pos(1,y-.053),pos(1,y),
      pos(.84,w===3?y*.69:y+.031),pos(.62,w===3?y*.285:y*.74),pos(.31,w===3?y*.061:y*.41),pos(0,-.014)]);
   }
   function strip(a,b,i){
     const highlight=i%3===1,primary=(i+f+id)%4===0;
     const rib=w===3&&i%2===1;
     const colors=[dark,trim,highlight||w===1||w===8?light:metal,w===6?top:dark,
       w===3?metal:top,w===6?top:rib?dark:primary?top:roof,w===6?metal:rib?top:roof,w===6?top:primary?top:roof];
     for(let j=0;j<a.length-1;j++)patch(a[j],b[j],b[j+1],a[j+1],colors[j],j===2&&colors[j]===light);
     if(w===3&&i%2===0)line(a[5],a[6],.027,top);
   }
   for(let i=0;i<n;i++)strip(row[i],row[i+1],i);
   ends.push([row[0],row[n],strip]);
 }
 for(let f=0;f<4;f++)ends[f][2](ends[f][1],ends[(f+1)%4][0],1);

 // A single asymmetric architectural feature on the side with space to
 // project. Reserve the back for the original hotel sign, torii or crane.
 const preferred=id%2?1:3;
 let face=clearance[preferred]>.93?preferred:4-preferred;
 if(clearance[4-face]>clearance[face]+.85)face=4-face;
 const reserved=landmarkFace==null?-1:(landmarkFace-Math.round(turn*2/PI)+4)%4;
 if(face===reserved)face=4-face;
 const limit=clearance[face];
 if(limit>.78&&(room||h>2.9)){
   const A=half[1],extent=min(limit,2.14)*s, span=min(A*.87,2.46)*s;
   const bias=(id%2?-1:1)*(A-span)*.56;
   const p=(u,y,v)=>side(face,bias+u,y,.118+extent*v);
   const beam=(a,b,r,c,l=false)=>line(p(...a),p(...b),r,c,l);
   const panel=(a,b,c,d,col,l=false)=>patch(p(...a),p(...b),p(...c),p(...d),col,l);
   const S=[-1,1],H=(.82+variation*.36)*(w===4?1:s);
   // Faceted ellipsoid, cone or drum. The rear tangent stays outside the
   // actual facade; the footing joins the perimeter band through two brackets.
   function lathe(u,v,wide,thick,rings,n=20,staves=0){
     const q=(j,t)=>p(u+wide*rings[j][1]*cos(t),rings[j][0],v+thick*rings[j][1]*sin(t));
     for(let j=1;j<rings.length;j++)for(let i=0;i<n;i++){
       const a=i*tau/n,b=(i+1)*tau/n;
       const [,,paint,lit]=rings[j];
       const [c,glow]=staves&&lit&&i%staves===0?[dark,false]:[paint,lit];
       patch(q(j-1,a),q(j-1,b),q(j,b),q(j,a),c,glow);
     }
   }
   const hanger=(u,y)=>{
     line(side(face,bias+u,-.096,-.016),p(u,y,.58),.082,metal);
     line(side(face,bias+u,-.068,.054),p(u,y,.28),.092,roof);
   };
   if(room&&venueCrown(d.name,{span,H,panel,beam,lathe,triangle,p,hanger,metal,light,flash,top,roof,dark})){
     // Fitted to the same opening and occlusion bounds as the base crown.
   }else if(w===1){
     // Curved Art Deco corner pavilion with a stepped parapet.
     const r=min(span*.71,1.57),rise=(id===0||id===1?1.97:1.35)*H;
     for(const e of S)hanger(e*r*.61,.45);
     lathe(0,.49,r,.46,[[.32,0],[.4,1,dark],[.53,1,metal],[.58,.88,roof],[rise,.88,id%2?flash:light,true],
       [rise+.052,1,metal],[rise+.174,1,dark],[rise+.231,.93,flash,true],[rise+.272,.84,metal],[rise+.29,.69,roof],
       [rise+.43,.69,top],[rise+.48,0,metal]],24,3);
     for(let i=-1;i<=1;i++)beam([r*i*.17,rise+.36,.47],[r*i*.17,rise+1.04-.23*abs(i),.47],.072,id%2?light:flash,true);
   }else if(w===2||w===6){
     // Open red bowstring trusses by the water; barrel vaults with
     // exposed steel ribs and snow caps at the airfield.
     const n=16,r=span*(w===2?1:.96),height=(w===2?2.24:1.62)*H;
     const arch=(i,v)=>[r*cos(PI*i/n),.21+sin(PI*i/n)*height,v];
     for(const e of S){hanger(e*r,.23);beam([e*r,.21,.065],[e*r,.21,.81],.081,dark)}
     for(let i=0;i<n;i++){
       const a=arch(i,.065),b=arch(i+1,.065),c=arch(i+1,.81),d=arch(i,.81);
       if(w===6){
         panel(a,b,c,d,i%4===2?metal:top);
         panel(a,b,[b[0],.17,.065],[a[0],.17,.065],i%3?roof:dark);
         beam(a,b,.044,top);beam(c,d,.081,top);
         beam([a[0],.173,.052],a,.042,metal);
       }else{
         beam(a,b,.094,roof);beam(c,d,.095,roof);
         beam(a,c,.043,top);
         if(i%2===0)beam(a,[a[0],.19,.065],.023,metal);
       }
       if(i%2===0)beam(a,d,.062,metal);
     }
     beam([-r,.2,.061],[r,.2,.061],.113,dark);
     beam([-r,.21,.043],[r,.21,.043],.051,light,true);
   }else if(w===3){
     // A lantern-lit crescent dormer capped by nested, rising hip ridges.
     const layers=id===0||id===3?2:1;
     for(const e of S)hanger(e*span*.47,.24);
     for(let j=0;j<layers;j++){
       const width=span*(.92-.24*j),y=.14+j*.92*H;
       for(let i=0;i<12;i++){
         const a=i/6-1,b=(i+1)/6-1;
         const pt=(t,r)=>[width*t*(.55+.45*r),y+H*(.88-.41*r+.43*r*abs(t)**5),.48+r*.428];
         for(const m of S){
           const hip=(t,r)=>{const q=pt(t,r);q[2]=.484+m*r*.428;return q};
           panel(hip(a,0),hip(b,0),hip(b,1),hip(a,1),i%2?top:roof);
           beam(hip(a,0),hip(a,1),.026,dark);
           beam(hip(a,1),hip(b,1),.041,metal);
         }
         panel([width*a*.68,y,.28],[width*b*.68,y,.28],[width*b*.68,y+.67*H,.28],[width*a*.68,y+.67*H,.28],i%3?light:dark,i%3!==0);
         beam(pt(a,0),pt(b,0),.064,metal);
       }
       for(const e of S){
         beam([e*width*.66,y,.26],[e*width*.66,y+.59*H,.26],.073,0xba4326);
         beam([e*width*.87,y+.787*H,.114],[e*width*.87,y+.155*H,.114],.023,metal);
         if(j>0)beam([e*width*.52,y-.16*H,.48],[e*width*.52,y+.017,.266],.082,roof);
         lathe(e*width*.87,.114,.12,.07,[[y+.043,0],[y+.073,.85,dark],[y+.307,1,flash,true],[y+.344,0,metal]],8);
       }
       beam([-width*.71,y,.26],[width*.71,y,.26],.079,0xb94b27);
     }
   }else if(w===4){
     // Flared blast-furnace cooling mantle and incandescent vent.
     const r=min(1.38,span*.61);
     for(const e of S)hanger(e*r*.61,.38);
     lathe(0,.48,r,.45,[[.28,0],[.31,1,dark],[.57,1,metal],[.635,.91,light,true],[.99,.692,roof],
       [1.43*H,.575,roof],[1.92*H,.652,top],[2.06*H,.76,dark],[2.17*H,.78,metal],[2.21*H,.64,light,true],
       [2.04*H,.52,dark],[1.98*H,0,light,true]],18);
     for(let j=0;j<10;j++){
       const a=j*tau/10,b=cos(a)*r,c=sin(a)*.45;
       beam([b,.48,.48+c],[b*.575,1.43*H,.48+c*.575],.046,dark);
       beam([b*.575,1.43*H,.48+c*.575],[b*.76,2.06*H,.48+c*.76],.041,dark);
     }
   }else if(w===5){
     // A pair of curved canvas sails stretched to a timber mast.
     const rise=3.04*H;
     hanger(0,.47);beam([0,.18,.48],[0,rise+.42,.48],.083,metal);
     for(const e of S){
       hanger(e*span,.43);beam([0,.45,.48],[e*span,.45,.48],.073,dark);
       const sail=(i,l)=>{
         const a=i/10;
         return [e*(.067+span*l*(1-a)),.49+(rise*(e>0?.82:1)-.49)*a,.48+.341*sin(l*PI)*(1-a)];
       };
       for(let j=0;j<10;j++){
         for(let i=0;i<5;i++)panel(sail(j,i/5),sail(j+1,i/5),sail(j+1,(i+1)/5),sail(j,(i+1)/5),j===1?metal:e>0?0xffedc6:top);
         beam(sail(j,1),sail(j+1,1),.028,metal);
       }
     }
     triangle(p(0,rise+.4,.48),p(0,rise,.48),p(.8,rise+.24,.48),flash,true);
   }else if(w===7){
     // Porcelain insulators and a luminous induction coil.
     const n=id%2?2:3;
     for(let i=0;i<n;i++){
       const u=(i-.5*(n-1))*span*.591,rise=(1.36+.7*(i===1))*H;
       hanger(u,.26);
       beam([u,.24,.58],[u,rise+.21,.58],.091,metal);
       for(let j=0;j<6;j++){
         const a=.36+j*(rise-.28)/6;
         lathe(u,.58,span*.233,.194,[[a,0],[a+.036,.54,roof],[a+.084,1,top],[a+.122,1,j%2?light:metal,!!(j%2)],[a+.144,0,dark]],12);
       }
     }
   }else{
     // Orbital observatory with a glazed telescope bubble and a tilted halo.
     const r=span*.782;
     for(const e of S)hanger(e*r*.62,.457);
     const arc=[[.31,0],[.33,.83,dark],[.45,1,metal],[.53,1,light,true],[.665,.893,roof]];
     for(let i=1;i<=7;i++){
       const a=PI*i/14;
       arc.push([.665+H*1.07*sin(a),.893*cos(a),i<3?top:0x688fd8]);
     }
     lathe(0,.5,r,.476,arc,24);
     const halo=t=>[r*1.045*cos(t),1.013+.457*cos(t),.51+.482*sin(t)];
     for(const e of S)beam([e*r*.74,.59,.51],halo(e===1?0:PI),.052,metal);
     for(let i=0;i<36;i++)beam(halo(i*tau/36),halo((i+1)*tau/36),.039,i%6?flash:metal,!!(i%6));
   }
 }
 // Keep markings in the static shared batches, independent of any cutaway.
 if(room){
   const A=half[0],B=half[1],flight=room.flights[room.flights.length-1];
   const lo=flight.u-room.sw/2-.05,hi=flight.u+room.sw/2+.05;
   const material=room.roofPaint??[0,0x746173,0x535f79,0x1d484e,0x493945,0x91624b,0xd4e5ef,0x3b4561,0x393952][w];
   const paint=(u,v,b,l,c,angle=0,y=.009,lit=false)=>{
     const a=room.at(u,h+y,v);
     k.box(a.x,a.y,a.z,b,.006,l,c,lit,0,turn+angle);
   };
   const bay=(a,b,f,g)=>{
     const W=b-a,D=g-f;
     const m=max(1,ceil(W/[0,1.4,1.22,.65,1.19,.434,1.46,.92,1.34][w])),n=max(1,ceil(D/(w===3?.451:1.36)));
     const dx=W/m,dz=D/n;
     for(let i=0;i<m;i++)for(let j=0;j<n;j++){
       const u=a+(i+.5)*dx,v=f+(j+.5)*dz;
       const c=(i+j*7+id)%5===0?room.palette.ceil:material;
       paint(u,v,dx-.017,dz-.015,c,0,.0039);
       if(w===3)paint(u,v+dz*.34,dx-.024,.041,dark,0,.01);
       if(w===4&&j%2===0)paint(u,v,dx*.38,.073,metal);
     }
   };
   bay(-A,lo,-B,B);bay(hi,A,-B,B);
   bay(lo,hi,-B,-room.run-.04);bay(lo,hi,room.run+.04,B);
   const left=flight.u>0?-A:hi,right=flight.u>0?lo:A;
   const cx=(left+right)*.5,r=min(B*.67,(right-left)*.344,1.76);
   const mark=(u,v,a,b,c,angle=0,lit=false,raise=.018)=>paint(cx+u*r,v*r,a*r,b*r,c,angle,raise,lit);
   const ring=(rad,n,col,glow=false)=>{
     for(let j=0;j<n;j++)if(j%(n/4)!==0){
       const a=tau*j/n;
       mark(rad*sin(a),rad*cos(a),rad*tau/n*.967,.061,col,a,glow);
     }
   };
   const silhouette=venueStyles[d.name]?.[0];
   // Flat roof fittings replace repeated landing circles and stay entirely
   // on the slab opposite the last stairwell.
   if(['glass','hotel','tank','lookout','tower','tanks','stacks','portal','truss','steel','vault'].includes(silhouette)){
     // Twin photovoltaic arrays, divided into rows with copper rails.
     for(const e of [-1,1]){
       mark(.48*e,0,.81,1.73,dark);
       for(let i=-2;i<=2;i++)mark(.48*e,i*.323,.744,.284,(i+id)%3?0x25527a:0x378a9c,0,false,.028);
       mark(.96*e,0,.055,1.84,metal);
     }
   }else if(['camera','piano','tram','gable','rollers','bridge','wings','gantry'].includes(silhouette)){
     mark(0,0,1.94,1.41,dark);
     for(let j=-4;j<=4;j++){
       mark(j*.201,0,.172,.96,silhouette==='piano'?0xfff0ca:top,0,false,.028);
       if(silhouette==='piano'){
         if(j%3&&j!==4)mark(j*.201+.098,-.204,.099,.593,dark,0,false,.038);
       }else for(const side of [-1,1])mark(j*.201,side*.6,.1,.093,trim,0,false,.029);
     }
   }else if(['moon','fish','cup','bell','sail','peaks','bamboo','arc','gate'].includes(silhouette)){
     // Diagonal ceramic inlay, bordered by four folded corners.
     mark(0,0,1.44,1.44,trim,PI*.25);
     mark(0,0,1.29,1.29,dark,PI*.25,false,.029);
     for(const e of [-1,1])for(const s of [-1,1]){
       mark(e*.25,s*.25,.29,.29,s===e?top:light,PI*.25,false,.04);
       mark(e*.73,s*.89,.36,.052,trim);
       mark(e*.89,s*.73,.052,.36,trim);
     }
   }else{
   ring(1,24,w===3?trim:w===6?roof:metal);
   if(w===1){
     for(let i=-2;i<5;i++)mark(0,-i*.14,1.14*sqrt(1-(i/5)**2),.112,i<0?light:i>2?flash:top);
   }else if(w===2){
     for(let i=-1;i<=1;i++)for(const a of [-1,1])mark(a*.208,i*.34,.49,.125,i?metal:light,-a*.55);
   }else if(w===3){
     for(let j=0;j<5;j++){
       const a=tau*j/5;
       const pos=room.at(cx+cos(a)*r*.4,h+.021,sin(a)*r*.4);
       k.ball(pos.x,pos.y,pos.z,r*.34,.011,r*.34,0xffb2b2);
     }
     mark(0,0,.227,.227,trim,PI*.25,true);
   }else if(w===4){
     for(let i=-4;i<=4;i++)mark(i*.147,0,.084,1.45*sqrt(1-(i/5)**2),light,0,true);
   }else if(w===5||w===8){
     if(w===8)ring(.754,16,light,true);
     for(let j=0;j<(w===8?6:4);j++){
       const a=tau*j/(w===8?6:4);
       mark(.397*sin(a),.397*cos(a),.103,.557,j%2?flash:light,a);
     }
   }else if(w===6){
     mark(0,0,1.34,.42,roof);mark(0,0,.42,1.34,roof,0,false,.025);
   }else{
     for(const e of [-1,1])mark(e*.124,e*.36,.226,.865,light,-.584,true);
     mark(0,0,.87,.178,light,0,true,.025);
   }
   }
 }
 // Add at most two draw calls per lot regardless of facet or light count.
 for(const [i,buffer] of buffers.entries())if(buffer.pos.length){
   const geom=new T.BufferGeometry();
   geom.setAttribute('position',new T.Float32BufferAttribute(buffer.pos,3));
   geom.setAttribute('color',new T.Float32BufferAttribute(buffer.colors,3));
   geom.computeVertexNormals();
   const props={vertexColors:true,side:T.DoubleSide};
   const mat=i?new T.MeshBasicMaterial(props):new T.MeshLambertMaterial({...props,flatShading:true});
   const mesh=new T.Mesh(geom,mat);
   mesh.castShadow=mesh.receiveShadow=!i;shape.add(mesh);
 }
 // Keep the crown when looking up from the street or when safely above.
 // During a crossing, drop only this lot's trim if a camera or actor can
 // occupy it. The floor, stairwell, and climbable roof always stay put.
 const outer=clearance.map((v,f)=>min(v,f===face?max(depth,limit>.78?min(limit,2.14)*s:0):depth));
 const intersects=(p,size)=>{
   if(p.y+size<h-.32||p.y>h+4.27)return false;
   const dx=p.x-x,dz=p.z-z,u=ca*dx-sa*dz,v=sa*dx+ca*dz;
   if(abs(u)<half[0]-.35&&abs(v)<half[1]-.35)return false;
   return u> -half[0]-outer[3]-.35&&u<half[0]+outer[1]+.35&&
     v> -half[1]-outer[2]-.35&&v<half[1]+outer[0]+.35;
 };
 const testPoint=new T.Vector3(),sight=new T.Ray();
 // World boxes approximate only the projecting trim, not the volume of
 // the building, so aiming from the floor below leaves the rest visible.
 const edges=outer.map((v,f)=>{
   const box=new T.Box3(),L=half[f%2];
   for(const e of [-1,1])for(const r of [0,v+.18]){
     const [x,z]=bound(f,e*(L+.16),r);box.expandByPoint(new T.Vector3(x,h-drop,z));
   }
   box.max.y=h+(f===face?4.2:w===3?.99:.86);return box;
 });
 anim(()=>{
   if(topView||inAtlas()){shape.visible=true;return}
   shape.visible=!intersects(cam.position,.24)&&!team.some(a=>!a.dead&&intersects(a.p,2.1))
     &&!mobs.some(m=>!m.dead&&intersects(m.p,m.size*2+.13));
   if(shape.visible&&typeof targetRing!=='undefined'&&targetRing.visible){
     sight.origin.copy(cam.position);
     sight.direction.setFromMatrixColumn(cam.matrixWorld,2).negate();
     const distance=cam.position.distanceTo(targetRing.position)+1.06;
     for(const box of edges)if(sight.intersectBox(box,testPoint)&&testPoint.distanceTo(cam.position)<distance){
       shape.visible=false;break;
     }
   }
   if(shape.visible&&!eye){
     const p=player().p;
     for(let i=1;i<=9;i++){
       testPoint.lerpVectors(p,cam.position,i/10);testPoint.y+=1.16*(1-i/10);
       if(intersects(testPoint,.27)){shape.visible=false;break}
     }
   }
 });
}
