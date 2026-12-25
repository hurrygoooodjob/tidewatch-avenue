// All four sides are visible in the open districts. A facade uses local coordinates
// (right, up, inset), with the origin on the collision wall and +inset pointing in.
// A single pair of instance batches per primitive serves every facade in the district.
function sceneSkyline(k,w,platforms){
 const {T,root,rnd,anim}=k,{PI,sin,cos,min,max,round,ceil,floor}=Math;
 const solid=new T.Group(),runners=new T.Group();
 solid.name='街区 · 建筑与台地';runners.name='屋檐引航灯';root.add(solid,runners);
 const tau=2*PI,both=[-1,1],mint=0x84ffed,bone=0xffedd0,steel=0xaebacc;
 const [ink,body,top,tile,trim,warm,ice]=[
   null,
   [0x281d3f,0xd58e74,0x5d526b,0x706279,0xffc18b,0xff8165,0x74f6ea],
   [0x19283e,0xc85537,0x555e75,0x667488,0xf2dcc3,0xffc454,0xa2efff],
   [0x352237,0x884333,0x28545d,0x32646b,0xc83e22,0xffb657,0xffb3cb],
   [0x191622,0x6d413a,0x423847,0x544857,0xb36c35,0xff8421,0xffce71],
   [0x142339,0x236473,0x945d48,0xad7856,0xd0af7a,0xffbb5a,0x6debe4],
   [0x172742,0xc2d4e7,0xc2d5e8,0xd9e6f5,0xe14229,0xff8e3a,0xbaefff],
   [0x161534,0x52547a,0x343c61,0x495478,0x8d71d9,0xffac63,0x60e7ff],
   [0x151435,0x645181,0x373855,0x473e68,0xb48356,0xffab54,0xa588ff]
 ][w];
 const box=(x,y,z,a,b,d,col,lit=false,rx=0,ry=0,rz=0,parent=solid)=>k.box(x,y,z,a,b,d,col,lit,rx,ry,rz,parent);
 const disk=(x,y,z,r,h,c,l=false)=>k.cyl(x,y,z,r,r,h,c,l,0,0,0,solid);
 const bulb=(x,y,z,s,h,d,c,l=false)=>k.ball(x,y,z,s,h,d,c,l,solid);
 const pulses=[],gold=new T.Color(0xffb65b),tint=new T.Color();
 // Reserve only the luminous cube batch for animated lamps. All other meshes
 // are static and need neither per-frame matrices nor per-building materials.
 let stamp=-1;
 anim((t,dt,on)=>{
   const mesh=runners.children[0],frame=floor(t*16);
   if(!mesh||frame===stamp)return;
   stamp=frame;
   for(let i=0;i<pulses.length;i++){
     const p=pulses[i],s=cos(t*2.8-p.phase);
     const f=.48+.26*s+.26*max(0,s)**8;
     tint.copy(p.c).multiplyScalar(f);
     if(on)tint.lerp(gold,.35);
     mesh.setColorAt(i,tint);
   }
   mesh.instanceColor.needsUpdate=true;
 });
 const angles=[0,PI/2,PI,-PI/2],sx=[0,1,0,-1],sz=[1,0,-1,0];
 const euler=new T.Euler(),q=new T.Quaternion();
 function facade(p,f,style){
   const {cx,cz,W,D,h,id,low}=p,rot=angles[f],nx=sx[f],nz=sz[f];
   const L=f%2?D:W,B=(f%2?W:D)*.5,span=L-.64;
   const X=(u,n)=>cx+u*nz+(B-n)*nx,Z=(u,n)=>cz-u*nx+(B-n)*nz;
   function plate(u,y,n,a,b,d,c,lit=false,roll=0,tilt=0){
     if(roll||tilt){
       q.setFromEuler(euler.set(tilt,rot,roll,'YXZ'));
       box(X(u,n),y,Z(u,n),a,b,d,c,lit,q);
     }else box(X(u,n),y,Z(u,n),f%2?d:a,b,f%2?a:d,c,lit);
   }
   const bar=(u,y,n,v,z,m,r,c,l=false)=>k.rod(X(u,n),y,Z(u,n),X(v,m),z,Z(v,m),r,c,l,solid);
   const lens=(u,y,n,r,d,c,l=false)=>bar(u,y,n-d/2,u,y,n+d/2,r,c,l);
   const mast=(u,y,n,r,d,c,l=false)=>bar(u,y-d/2,n,u,y+d/2,n,r,c,l);
   const bulbAt=(u,y,n,a,b,d,c,l=false)=>bulb(X(u,n),y,Z(u,n),f%2?d:a,b,f%2?a:d,c,l);
   const lit=(u,y,n,a,b,d,c)=>plate(u,y,n,a,b,d,c,true);
   // Foundation goes below the lowest terrain and returns to a stepped sill.
   plate(0,-.48,.106,L-.14,.088,.173,style.fascia);
   plate(0,.121,.14,L-.215,.183,.253,ink);
   const rooms=max(1,round(span/(w===3?2.55:3.18)));
   const unit=span/rooms;
   function stringLights(x,y,b,sag){
     const knots=8;
     for(let j=0;j<knots;j++){
       const u=x+b*(j/knots-.5),v=u+b/knots;
       const yp=y-sag*sin(j*PI/knots),yn=y-sag*sin((j+1)*PI/knots);
       bar(u,yp,.089,v,yn,.089,.019,ink);
       if(j%2)bulbAt(u,yp-.058,.089,.09,.125,.09,j===3?ice:warm,true);
     }
   }
   function porthole(u,y,r,ring,glass){
     lens(u,y,.212,r,.117,ring);
     lens(u,y,.135,r*.79,.078,ink);
     lens(u,y,.091,r*.63,.037,glass,true);
     for(const e of both)plate(u,y,.054,e<0?.044:r*1.4,e>0?.044:r*1.4,.046,ink);
     for(const e of both)for(const z of both)plate(u+e*r*.634,y+z*r*.634,.139,.046,.046,.043,bone);
   }
   function panel(u,y,a,b,col,glow=false){
     plate(u,y,.265,a,b,.141,ink);
     plate(u,y,.185,a-.169,b-.119,.061,col,glow);
     plate(u,y-b*.5,.119,a+.06,.083,.181,style.fascia);
   }
   function slats(u,y,a,b,count,col,vertical=false){
     for(let j=0;j<count;j++){
       const s=(j+.5)/count-.5;
       plate(u+(vertical?a*s:0),y+(vertical?0:b*s),vertical?.132:.111,vertical?.055:a,vertical?b:.05,.073,col);
     }
   }
   const makeSign=(u,y,a,b,text,c)=>{
     plate(u,y,.085,a+.063,b+.068,.117,ink);
     k.sign(X(u,.02),y,Z(u,.02),a,b,text,c,rot,solid);
   };
   const primary=style.front===f;
   function coastal(u,y,a,b,ground,special){
     const glass=ground?0x204154:(rnd()<.4?0xa26871:0x40506a);
     panel(u,y,a,b,glass);
     for(const e of [-1,0,1]){
       plate(u+a*.228*e,y,.131,.065,b,.084,ink);
       plate(u+a*.228*(e+.5),y,.149,.087,b*.46,.023,0x83a2ab,false,-.41);
     }
     lit(u,y+b*.29,.119,a*.94,.037,.043,style.lamp);
     if(!ground){
       plate(u,y-b*.43,.079,a+.045,.104,.141,style.wall);
       for(const e of both)plate(u+e*a*.36,y-b*.335,.078,.24,.102,.094,0x507354);
       return;
     }
     const n=2*max(4,round(a*2));
     for(let j=0;j<n;j++){
       const t=u+a*((j+.5)/n-.5),c=j%2?bone:style.stripe;
       plate(t,y+.384*b,.151,a/n-.002,.093,.269,c,false,0,-.28);
       plate(t,y+.384*b-.092,.049,a/n-.011,.108,.055,c);
     }
     if(special)makeSign(u,y+.068*b,min(2.2,a*.84),min(.56,.275*b),style.text,style.lamp);
     else{
       for(const e of both)lit(u+e*.058,y-b*.17,.068,.037,b*.168,.045,trim);
       plate(u,y-b*.392,.108,a-.12,.141,.123,style.stripe);
     }
   }
   function garage(u,y,a,b,ground,special){
     panel(u,y,a,b,ground?0x607189:0x19435b);
     if(!ground){
       slats(u,y,a-.16,b-.065,5,steel,true);
       lit(u,y+.32*b,.101,a-.23,.06,.049,ice);
       return;
     }
     slats(u,y,a-.16,b-.14,max(4,round(b/.24)),0x283b50);
     for(const e of both){
       lit(u+e*a*.361,y+.185*b,.079,a*.2,b*.063,.058,ice);
       plate(u+e*(a*.5-.042),y,.112,.101,b,.196,style.wall);
     }
     const n=2*max(3,round(a*1.6));
     for(let j=0;j<n;j++)plate(u+a*((j+.5)/n-.5),y+b*.458,.068,a/n-.006,b*.103,.104,j%2?bone:style.stripe);
     if(special)makeSign(u,y-.065*b,min(1.95,a*.67),min(.56,.299*b),'BAY '+String(id+1).padStart(2,'0'),bone);
     else for(const j of [-1,0,1])for(const e of both)
       plate(u+j*a*.204,y-b*.071+e*.099,.064,.309,.079,.061,bone,true,-e*.69);
   }
   function shrine(u,y,a,b,ground,special){
     panel(u,y,a,b,rnd()<.48?0xf89c50:0xffc77d,true);
     const n=max(6,round(a/.33));
     slats(u,y,a-.14,b,n,ink,true);slats(u,y,a-.166,b,3,body);
     for(const e of both)plate(u+e*.051,y,.088,.058,b+.039,.118,body);
     if(ground){
       for(const s of both){
         const x=u+s*a*.366,t=y+b*.227,r=min(.13,b*.101);
         mast(x,t,.142,r,r*2.64,0xff5832,true);
         for(const e of both)plate(x,t+e*r*1.44,.142,r*1.64,.056,r*1.64,ink);
         lit(x,t-r*2.21,.142,.052,.138,.052,warm);
         lit(x,t,.014,r*.69,.047,.011,bone);
       }
       if(special){
         plate(u,y+.255*b,.058,a*.43,b*.313,.049,0x244961);
         for(let i=-1;i<=1;i++)plate(u+i*a*.141,y+.21*b,.049,a*.134,b*.24,.038,0x235974);
         plate(u,y+.23*b,.016,.164,.164,.016,bone,true,.785);
       }
     }
     // Faceted clay tile caps under a red stepped eave.
     const nTiles=ceil(a/.308);
     for(let j=0;j<nTiles;j++){
       const t=u+((j+.5)/nTiles-.5)*a;
       plate(t,y+.499*b,.139,.16,.16,.231,top,false,PI/4);
       plate(t,y+.499*b,.018,.086,.086,.012,tile,false,PI/4);
     }
   }
   function furnace(u,y,a,b){
     panel(u,y,a,b,0xff4c11,true);
     for(let j=-4;j<=4;j++)plate(u+j*.094*a,y,.137,.067*a,b*.892,.106,ink);
     for(const e of both){
       const t=u+e*.331*a;
       mast(t,y,.101,.093,b*.87,style.fascia);
       for(const s of both)mast(t,y+s*b*.29,.1,.098,.114,steel);
     }
     const r=min(.587,b*.343,a*.255);
     for(let j=0;j<10;j++){
       const t=tau*j/10;
       plate(u+cos(t)*r,y+sin(t)*r,.122,r*.32,r*.31,.18,trim,false,t);
     }
     lens(u,y,.108,r,.104,trim);
     lens(u,y,.047,r*.78,.045,ink);
     lens(u,y,.021,r*.47,.019,warm,true);
     lens(u,y,.011,r*.241,.011,0xffe291,true);
   }
   function boathouse(u,y,a,b,ground,special){
     for(let j=-4;j<=4;j++)plate(u,y+j*.109*b,.256,a,b*.109-.024,.14,j%2?style.wall:0x42717d);
     const size=min(a*.202,b*.331);
     if(!special)for(const e of both)porthole(u+e*a*.232,y,size,style.fascia,warm);
     else{
       plate(u,y-b*.094,.183,a*.55,b*.881,.104,0x995d43);
       for(const e of both)plate(u+e*a*.178,y-b*.103,.127,.04,b*.846,.043,ink);
       porthole(u,y+b*.046,size,0xf77242,warm);
     }
     if(ground)stringLights(u,y+b*.503,a,.23);
   }
   function hangar(u,y,a,b,ground,special){
     if(!ground){
       panel(u,y,a,b,0x275d80);
       lit(u,y+.126*b,.123,a*.88,.157*b,.078,ice);
       slats(u,y,a-.106,b,4,steel,true);
       return;
     }
     panel(u,y,a,b,0x47627c);
     for(const e of both){
       const t=u+e*a*.232;
       plate(t,y,.149,a*.439,b*.837,.042,style.wall);
       for(const s of both)bar(t-.167*a,y+s*b*.315,.098,t+.167*a,y-s*b*.315,.098,.043,ink);
       lit(t,y+b*.311,.069,a*.304,b*.123,.077,ice);
     }
     if(special){
       const d=min(a*.473,b*.649);
       plate(u,y,.068,d,d,.074,trim);
       for(const e of both)lit(u,y,e<0?.026:.016,e<0?.232*d:.758*d,e<0?.758*d:.232*d,.016,bone);
     }else{
       const n=round(a/.251);
       for(let j=0;j<n;j++)plate(u+((j+.5)/n-.5)*a,y-.365*b,.095,a/n-.009,b*.131,.079,j%2?bone:trim);
     }
   }
   function transformer(u,y,a,b){
     panel(u,y,a,b,0x233050);
     for(const e of both){
       const t=u+e*.354*a;
       mast(t,y,.115,.094,b*.855,steel);
       for(let j=-3;j<=3;j++)mast(t,y+j*b*.089,.115,.111,b*.051,j%2?ice:trim,!!(j%2));
       bar(u,y+b*.077,.133,t,y+b*.303,.133,.063,body);
     }
     const r=min(b*.411,a*.232);
     lens(u,y,.111,r,.123,trim);lens(u,y,.05,r*.864,.036,ink);
     for(const e of both)plate(u+e*r*.129,y+e*r*.246,.025,.21*r,.735*r,.021,ice,true,-.551);
     lit(u,y,.011,.812*r,.142*r,.013,ice);
   }
   function orbit(u,y,a,b){
     panel(u,y,a,b,0x231f43);
     const r=min(b*.404,a*.256);
     for(const e of both){
       for(const s of both)bar(u+e*a*.261,y+s*b*.417,.135,u+e*a*.425,y+s*b*.087,.135,.092,style.fascia);
       lit(u+e*a*.38,y,.073,a*.177,.044,.064,warm);
     }
     lens(u,y,.142,r,.121,trim);
     lens(u,y,.073,r*.855,.056,ink);
     lens(u,y,.041,r*.725,.028,ice,true);
     lens(u,y,.024,r*.578,.019,body);
     plate(u,y,.011,r*.52,r*.52,.012,warm,true,PI/4);
   }
   // Short ledges use a retaining wall. The tidal quay is built from piles
   // and planks, the mountain ledges are frost-capped fractured stone.
   function retaining(){
     const hWall=h-.42;
     const bands=max(1,round(hWall/.65)),a=span/max(2,round(span/1.5));
     if(w===5||w===2){
       const n=ceil(span/1.72),bay=span/n;
       for(let j=0;j<n;j++){
         const u=bay*(j+.5)-span/2;
         plate(u,h*.46,.212,bay-.088,hWall,.155,w===5?0x473646:0x3d4f66);
         for(const e of both){
           bar(u-bay*.46,h*.47-e*hWall*.388,.106,u+bay*.46,h*.47+e*hWall*.388,.106,.064,w===5?0xb16b49:steel);
         }
         if(w===5)mast(u-bay*.488,h*.48,.139,.129,hWall+.157,0x8e5941);
         if(w===2)plate(u-bay*.492,h*.46,.128,.124,hWall,.157,trim);
       }
     }else if(w===7||w===8){
       const n=ceil(span/.51);
       for(let j=0;j<n;j++){
         const u=span*((j+.5)/n-.5),z=j%4===0;
         plate(u,h*.48,.182,span/n-.056,hWall,.287,z?style.fascia:body);
         if(z)lit(u,h*.475,.032,.063,hWall*.651,.033,ice);
         else for(const e of both)plate(u,h*.48+e*hWall*.301,.046,.177,.062,.066,ink);
       }
     }else{
       const palette=w===3?[0x625969,0x777078,0x76665f,0x6a6573]:w===6?[0x5e7795,0x8093ab,0xb2c7db,0x677d9a]:
         w===4?[0x473441,0x633e3c,0x39313f,0x59333a]:[0x82707b,0x977480,0x946570,0x865a65];
       for(let j=0;j<bands;j++){
         const y=.18+hWall*(j+.5)/bands,b=hWall/bands;
         for(let edge=-span/2;edge<span/2-.001;){
           const d=min(a*(edge===-span/2&&j%2?.5:1),span/2-edge);
           const x=edge+d*.5;edge+=d;
           const n=.058+.065*rnd();
           plate(x,y,n+.104,d-.027,b-.03,.208,palette[floor(rnd()*4)]);
           if(w===3||w===6){
             if(j===bands-1||rnd()<.27)bulbAt(x,y+b*.35,.161,d*.94,min(.24,b*.46),.298,w===3?0x679450:0xe6f4fa);
           }else if(w===4&&rnd()<.48)lit(x,y-b*.46,.068,d*.653,.043,.042,warm);
         }
       }
     }
   }
   if(low)retaining();
   else{
     const stories=max(1,round((h-.41)/2.65)),storey=(h-.41)/stories;
     const approachY=terrainY(w,X(0,0),Z(0,0));
     const entrance=min(stories-1,max(0,round(approachY/storey)));
     for(let level=0;level<stories;level++){
       const y=.172+(level+.5)*storey,b=storey*.746;
       if(level)plate(0,y-.5*storey,.127,L-.174,.19,.216,style.fascia);
       for(let j=0;j<rooms;j++){
         const u=unit*(j+.5)-span/2;
         const accent=primary&&j===floor(rooms/2);
         const fn=[null,coastal,garage,shrine,furnace,boathouse,hangar,transformer,orbit][w];
         fn(u,y,unit-.169,b,level===entrance,accent&&level===entrance);
         if(j)plate(u-unit*.5,y,.138,.133,storey-.044,.196,style.fascia);
       }
     }
   }
   // A fine shadow line, recessed fascia and a fine strip in the cornice
   // make it possible to judge the height while running at street level.
   plate(0,h-.166,.088,L-.214,.108,.139,style.fascia);
   if(w===1||w===7||w===8)lit(0,h-.146,.019,L-.45,.03,.019,style.lamp);
   if(w===6){
     const n=max(2,floor(L*.81));
     for(let j=0;j<n;j++){
       const t=(j+.5)/n-.5;
       bulbAt(t*span,h-.182,.089,.123,.21+rnd()*.28,.128,ice);
     }
   }
   // Platform lights are flush with the walkable plane.
   const count=max(2,round((L-.62)/1.51)),pace=(L-.62)/count;
   plate(0,h+.005,.139,L-.26,.008,.167,ink);
   for(let j=0;j<count;j++){
     const x=pace*(j+.5)-(L-.62)/2;
     const c=j===0||j===count-1?mint:0xffc476;
     box(X(x,.137),h+.016,Z(x,.137),f%2?.066:pace*.594,.009,f%2?pace*.594:.066,c,true,0,0,0,runners);
     pulses.push({c:new T.Color(c),phase:(j/count+f)*PI/2+id});
   }
 }
 function roof(p,style){
   const {cx:x,cz:z,x0,z0,W,D,h,id,low}=p;
   const radius=min(W,D)*.274,odd=id%2;
   const paint=(u,v,a,d,c,r=0,y=.009,lit=false)=>box(x+u,h+y,z+v,a,.009,d,c,lit,0,r);
   const circle=(r,c,y=.013,lit=false)=>disk(x,h+y,z,r,.009,c,lit);
   function brokenRing(r,c,steps,gap,t,lit=false,dy=.012){
     const arc=tau/steps;
     for(let j=0;j<steps;j++){
       if(gap&&!(j%gap))continue;
       const a=(j+.5)*arc;
       paint(cos(a)*r,sin(a)*r,t,(r-t/2)*arc*.963,c,-a,dy,lit);
     }
   }
   // Tiles are separate from the underlying lip. Their top face is exactly h.
   const deck=w===5,slate=w===3&&!low;
   const columns=max(2,round(W/(deck?2.35:slate?.95:1.5))),rows=max(2,round(D/(deck?.335:slate?.594:1.45)));
   const a=W/columns,b=D/rows;
   const colors=w===3&&low?[0x7e7c82,0x8d888b]:w===1&&low?[0xad7e72,0x936c65]:[top,tile];
   for(let i=0;i<columns;i++)for(let j=0;j<rows;j++){
     const u=x0+a*(i+.5),v=z0+b*(j+.5);
     const c=colors[(3*j+7*i+id)%5<2?0:1];
     box(u,h-.018,v,a-.013,.036,b-.013,c);
     if(deck&&j%2){
       for(const e of both)box(u+e*a*.417,h+.003,v,.055,.005,.055,trim);
     }else if(slate)box(u,h+.002,v+b*.398,a-.027,.004,.055,ink);
     else if(!(i&&j)&&w!==6&&!low)disk(u-a*.362,h+.004,v-b*.345,.031,.006,steel);
   }
   for(const e of both)for(const s of both){
     const cornerX=e*(W*.5-.197),cornerZ=s*(D*.5-.197);
     paint(cornerX,cornerZ,.307,.307,style.fascia,0,.017);
     disk(x+cornerX,h+.026,z+cornerZ,.073,.007,style.lamp,true);
   }
   if(w===1){
     if(odd&&!low){
       brokenRing(radius,bone,28,7,.09);
       for(const e of both)paint(e*radius*.321,0,radius*.17,radius*1.029,bone);
       paint(0,0,.487*radius,.17*radius,bone);
     }else{
       // Tidal sunset, painted in six progressively narrower rays over the waves.
       for(let j=0;j<6;j++){
         const v=j*.128;
         paint(0,-(v+.085)*radius,radius*1.66*Math.sqrt(1-(v/.76)**2),radius*.104,j>3?0xff7759:0xffbe72);
       }
       for(const e of both)for(let j=0;j<3;j++)paint(radius*e*(.494-j*.05),radius*(.118+j*.172),radius*(.834-j*.086),radius*.098,ice);
     }
   }else if(w===2){
     const u=(odd?1:-1)*W*.279,n=round(D/.402)-2;
     for(let i=0;i<n;i++)for(const e of both)
       paint(u+e*.178,(i+.5-n/2)*.402,.356,.402,(e>0)===(i%2===1)?bone:ink);
     for(const e of both)paint(u+e*.419,0,.074,n*.402,body);
     for(let j=-1;j<=1;j++)for(const e of both)
       paint(e*radius*.32,j*.53*radius,.733*radius,.173*radius,j===0?warm:bone,-e*.567);
   }else if(w===3){
     const r=radius*.805;
     for(const e of both)for(const s of both)paint(e*.492*r,s*.492*r,.061,1.34*r,0xf6c979,-e*s*PI/4,.012);
     for(let j=0;j<5;j++){
       const t=tau*j/5;
       bulb(x+r*.392*sin(t),h+.013,z-r*.392*cos(t),r*.298,.016,r*.28,ice);
     }
     disk(x,h+.017,z,r*.128,.009,warm,true);
     for(let j=0;j<floor(W*D*.66);j++){
       const u=(rnd()-.5)*(W-.8),v=(rnd()-.5)*(D-.8);
       if(Math.abs(u)+Math.abs(v)>r+.24)paint(u,v,.102,.047,j%2?0xff96ae:0xffc5ba,rnd()*PI,.009+.004*(j%3));
     }
   }else if(w===4){
     const r=min(radius,1.9);
     circle(r,ink,.009);
     brokenRing(r*.924,trim,24,6,.093,false,.018);
     for(let j=-4;j<=4;j++){
       const t=j*.162;
       paint(t*r,0,.086*r,2*r*Math.sqrt(.576-t*t),0xe4602c,0,.018,true);
     }
     for(const e of both)paint(0,e*.308*r,r*1.539,.086*r,body,0,.028);
     circle(r*.206,steel,.026);
     for(const e of both)for(let j=-2;j<=2;j++)paint(e*(W*.5-.541),j*D*.116,.259,.317,odd?warm:trim,-.423);
   }else if(w===5){
     // Compass rose and copper lashings follow the timber deck.
     for(const e of both)paint(0,e*(D*.5-.394),W-.49,.123,ink);
     if(!low){
       brokenRing(radius,bone,24,6,.061);
       for(const e of both)for(const s of both){
         paint(e*.524*radius,s*.098*radius,radius*.723,radius*.067,trim,e*s*.266,.013);
         paint(e*.098*radius,s*.524*radius,radius*.067,radius*.723,e<0?ice:bone,-e*s*.266,.022);
       }
       circle(radius*.176,ink,.029);
       circle(radius*.113,0xffaa63,.035);
     }
   }else if(w===6){
     if(low){
       for(let j=-3;j<=3;j++){
         paint(j*radius*.334,(j%2)*.101,radius*.228,radius*.367,0x9eb5cd,.311);
       }
     }else{
       brokenRing(radius,trim,24,6,.122);
       if(odd){
         for(const e of both)paint(e*.323*radius,0,radius*.191,radius*1.104,ink);
         paint(0,0,radius*.494,radius*.155,ink);
       }else{
         paint(0,0,radius*.522,radius*1.518,trim);
         paint(0,0,radius*1.518,radius*.522,trim,0,.018);
       }
     }
     for(const e of both)for(let j=0;j<6;j++)bulb(x+e*(W*.5-.45),h+.006,z+(j-2.5)*D*.142,.44,.029,.52,0xf3ffff);
   }else if(w===7){
     for(const e of both){
       const u=e*(W*.5-.645);
       paint(u,0,.387,D-.768,ink);
       const n=round((D-.8)/.307);
       for(let j=0;j<n;j++){
         paint(u,(j+.5-n/2)*(D-.8)/n,.293,.114,j%4?body:ice,0,.019,j%4===0);
       }
       paint(e*radius*.137,e*.412*radius,.256*radius,radius*.868,ice,-.474,.014,true);
     }
     paint(0,0,radius*.912,.196*radius,ice,0,.019,true);
   }else{
     const r=radius*1.14;
     circle(r,ink,.009);
     brokenRing(r*.92,trim,36,6,.101,false,.017);
     brokenRing(r*.684,ice,18,3,.069,true,.017);
     for(let j=0;j<6;j++){
       const t=j*PI/3;
       paint(r*.426*cos(t),r*.426*sin(t),.344*r,.082*r,style.lamp,-t,.02);
     }
     circle(r*.232,style.lamp,.027,true);
     circle(r*.151,ink,.035);
   }
 }
 // Select only the outward faces of specific landmarks. Index 0 is south,
 // 1 east, 2 north, 3 west. The playable plane stays clear up to its lip.
 const landmarks=[null,
   {2:2,4:3,7:1,9:2}, {2:1,7:3,9:2},
   {1:3,2:2,3:2,4:1,7:1,9:0,10:3},
   {2:1,3:2,6:3,9:0}, {2:2,5:0,7:1},
   {3:2,4:2,6:3,8:0}, {2:3,5:2,8:0},
   {2:2,4:3,8:0,11:1}
 ][w];
 function landmark(lot,f){
   const {cx,cz,id,name,W,D,h}=lot;
   const dirX=sx[f],dirZ=sz[f],reach=(f%2?W:D)*.5,A=(f%2?D:W)*.5;
   const x=cx+dirX*reach,z=cz+dirZ*reach;
   const rig=new T.Group();rig.name=name+' · 外侧构架';root.add(rig);
   // U follows the building's rear elevation, Y is relative to roof level.
   const pos=(u,y,n)=>[x+u*dirZ+n*dirX,h+y,z-u*dirX+n*dirZ];
   const slab=(u,y,n,a,b,d,c,l=false)=>box(...pos(u,y,n),dirX?d:a,b,dirX?a:d,c,l,0,0,0,rig);
   const beam=(a,b,r,c,l=false)=>k.rod(...pos(...a),...pos(...b),r,c,l,rig);
   const post=(u,y,n,r,b,c,l=false)=>beam([u,y-b/2,n],[u,y+b/2,n],r,c,l);
   const gem=(u,y,n,r,c,l=false)=>k.ball(...pos(u,y,n),r,r,r,c,l,rig);
   const inwards=(u,y,n,r,d,c,l=false)=>beam([u,y,n-d/2],[u,y,n+d/2],r,c,l);
   const bracket=(u,n,b=.14)=>{
     slab(u,-.27,n*.5,b,.18,n+.14,ink);
     beam([u,-1.07,-.033],[u,-.27,n],b*.41,trim);
   };
   // Outside-only cutaway. Hide a rig for the local camera or an actor
   // crossing its rear plane, including a jump from the outside corner.
   const outward=w===5?3.8:w===4||w===8?2.47:1.83;
   function intersects(pt,head){
     const dx=pt.x-x,dz=pt.z-z,depth=dx*dirX+dz*dirZ;
     return depth>-.64&&depth<outward+.74&&Math.abs(dx*dirZ-dz*dirX)<A+.98&&pt.y+head>h-1.74&&pt.y<h+8;
   }
   const crossing=new T.Vector3();
   function cutsSight(origin,viewer,height){
     const u=(origin.x-x)*dirX+(origin.z-z)*dirZ,v=(viewer.x-x)*dirX+(viewer.z-z)*dirZ;
     return (u-.53)*(v-.53)<0&&intersects(crossing.lerpVectors(origin,viewer,(.53-u)/(v-u)),height);
   }
   anim(()=>{
     if(typeof player!=='function'||topView||inAtlas()||!player()){rig.visible=true;return}
     rig.visible=!intersects(cam.position,1.1)&&!team.some(a=>!a.dead&&intersects(a.p,2.22))&&
       !mobs.some(a=>!a.dead&&intersects(a.p,2.4));
     // When the shoulder camera sits behind the building, the boom can
     // cross the sign even though neither endpoint is inside its volume.
     if(rig.visible&&!eye&&cutsSight(player().p,cam.position,1.71))rig.visible=false;
     if(rig.visible&&typeof relay!=='undefined'&&cutsSight(relay.tower,cam.position,.35))rig.visible=false;
   });
   if(w===1){
     if(id===7){
       // Clock with a stepped enamel crown and slender brass hands.
       bracket(0,.59,.36);
       slab(0,.95,.59,.36,2.53,.32,ink);
       for(let i=0;i<4;i++)slab(0,3.17+.151*i,.63,1.67-.29*i,.164,.227,i%2?warm:trim,!!(i%2));
       inwards(0,2.12,.68,1.17,.31,ink);
       inwards(0,2.12,.51,1.058,.044,trim);
       inwards(0,2.12,.463,.953,.069,0x392642);
       for(let i=0;i<12;i++)gem(.782*sin(tau*i/12),2.12+.782*cos(tau*i/12),.409,i%3?.111:.16,warm,true);
       beam([0,2.12,.385],[.61,2.43,.385],.061,bone,true);
       beam([0,2.12,.381],[-.28,2.48,.381],.068,bone,true);
     }else{
       const width=min(A*1.5,5.57),y=id===2?2.45:1.79;
       for(const s of both){
         const a=s*width*.351;bracket(a,.49);
         slab(a,y*.5-.126,.49,.107,y+.39,.14,ink);
         beam([a,-.16,.49],[-a,y-.56,.49],.034,steel);
         for(let j=0;j<3;j++)slab(s*(width*.5-.084),y+.866+j*.184,.513,.145,.128,.22,j===1?ice:warm,true);
       }
       slab(0,y,.496,width+.136,1.383,.25,ink);
       for(const s of both)slab(0,y+.637*s,.414,width+.23,.055,.187,s<0?ice:warm,true);
       k.sign(...pos(0,y,.356),width,1.124,id===2?'HOTEL':id===4?'LOFT':'CAFE',id===2?0xff9486:ice,angles[f]+PI,rig);
     }
   }else if(w===2){
     // Split pylons with a fan of stays and red aircraft warning lamps.
     const H=id===9?3.27:5.86;
     for(const s of both){
       bracket(s*.474,.56,.24);
       beam([s*.474,-.28,.56],[s*.145,H,.56],.176,body);
       for(let j=1;j<=4;j++){
         const a=j*.238;
         beam([s*(.474-.329*a),H*a,.56],[s*(A-.26)*a,-.13,.143],.036,j===4?bone:steel);
         slab(s*(.474-.329*a),H*a,.56,.366,.122,.367,j%2?trim:ink);
       }
       gem(s*.151,H+.14,.56,.285,0xff4e22,true);
     }
     for(let j=1;j<4;j++)slab(0,j*H/4,.56,.87-j*.139,.168,.196,body);
     slab(0,H-.306,.56,.864,.12,.37,bone);
   }else if(w===3){
     // Concave eaves flare beyond the rear ledge. Vertically separated
     // courses cast shadows over the ceramic tiles and pendant lanterns.
     const imperial=id===3||id===9,layers=imperial?3:id===2?2:1;
     for(const s of both)bracket(s*A*.56,.79,.227);
     for(let level=0;level<layers;level++){
       const half=A*(1-.18*level),y=level*1.19-.227,depth=.8+.176*level;
       const count=2*ceil(half/.296);
       if(level){
         slab(0,y-.546,depth,half*1.78,1.057,.275,body);
         for(let j=-3;j<=3;j++){
           slab(j*half*.224,y-.486,depth-.145,half*.153,.567,.046,warm,true);
           slab(j*half*.224,y-.486,depth-.186,.057,.641,.043,ink);
         }
       }
       const ridge=t=>y+.74*t**6+.078*t*t;
       for(let j=0;j<count;j++){
         const t=2*(j+.5)/count-1,u=t*half,q=ridge(t);
         const a=2*half/count+.006;
         slab(u,q,depth*.81,a,.153,level?depth*.82:depth*1.51,body);
         slab(u,q+.113,depth*.714,a*.945,.106,level?depth*.958:depth*1.37,j%3?top:tile);
         inwards(u,q+.087,depth*.992,.082,.61,tile);
         inwards(u,q+.087,depth*1.002+.306,.04,.033,trim);
         if(!(j%3))slab(u,q-.084,depth*.754,a*.537,.131,.437,trim);
         if(j>0){
           const prev=ridge(t-2/count);
           if(Math.abs(prev-q)>.116)beam([u-2*half/count,prev,depth],[u,q,depth],.079,body);
         }
       }
       for(const side of both){
         const v=side*half*.867;
         beam([v,y+.314,depth],[side*(half+.23),y+1.064,depth],.091,top);
         gem(side*(half+.23),y+1.08,depth,.211,warm,true);
         const a=side*half*.749;
         post(a,y-.098,depth,.021,.858,ink);
         post(a,y-.582,depth,.153,.352,0xff5028,true);
         for(const s of both)post(a,y-.582+s*.189,depth,.132,.049,ink);
         post(a,y-.899,depth,.031,.273,warm,true);
       }
     }
     if(imperial){
       const y=1.19*(layers-1);
       post(0,y+.61,1.13,.07,1.421,trim);
       for(let j=0;j<4;j++)post(0,y+.22+j*.236,1.13,.413-.083*j,.135,j%2?trim:ink);
       gem(0,y+1.329,1.13,.231,warm,true);
     }
   }else if(w===4){
     // Riveted stacks share a truss catwalk. The vent is hollow when seen from above.
     const pair=id===3||id===6;
     for(const s of pair?both:[0]){
       const u=s*1.14,r=pair?.526:.586,H=id===2?4.4:id===3?5.51+s*.918:3.29+s*.64;
       bracket(u,1.02,.37);
       post(u,H*.5-.081,1.05,r,H+.287,body);
       for(let j=0;j<6;j++){
         post(u,.263+j*(H-.56)/5,1.05,r+.069,.156,j%2?ink:trim);
         if(j>2)post(u,.169+j*(H-.56)/5,1.05,r+.04,.06,warm,true);
       }
       post(u,H+.033,1.05,r+.18,.126,ink);
       post(u,H+.117,1.05,r*.814,.076,0xff5923,true);
       post(u,H+.162,1.05,r*.631,.036,ink);
       for(const e of both)beam([u,-.1,1.021],[u+e*.845,-.416,.06],.085,steel);
     }
     const width=pair?3.94:2.331;
     slab(0,1.18,1.072,width,.147,1.66,ink);
     for(let j=0;j<=8;j++)slab(width*(j/8-.5),1.468,.277,.048,.562,.063,trim);
     slab(0,1.744,.277,width+.06,.064,.072,warm,true);
   }else if(w===5){
     if(id===2){
       bracket(0,1.147,.389);
       post(0,.916,1.21,.641,2.323,0xe75838);
       post(0,.792,1.21,.653,.625,bone);
       post(0,2.037,1.21,1.089,.183,ink);
       post(0,2.739,1.21,.61,1.263,warm,true);
       for(let j=0;j<8;j++)post(.693*cos(j*PI/4),2.69,1.21+.693*sin(j*PI/4),.049,1.191,ink);
       post(0,3.369,1.21,.892,.148,ink);
       for(let j=0;j<4;j++)post(0,3.533+j*.117,1.21,.827-.19*j,.142,0xc24932);
       post(0,4.139,1.21,.055,.62,trim);
       gem(0,4.494,1.21,.201,ice,true);
     }else{
       // Offset boom and cable pulley, attached to the quay on the open side.
       bracket(-1.24,.634,.383);
       for(const e of both){
         const n=.706+.234*e;
         beam([-1.24,-.219,n],[-1.24,3.106,n],.126,trim);
         beam([-2.13,1.579,n],[2.13,3.785,n],.123,0xe8a14a);
         beam([-1.23,.217,n],[1.75,3.573,n],.088,body);
         beam([-2.106,1.635,n],[-1.24,3.129,n],.034,ink);
         beam([-1.24,3.129,n],[2.13,3.785,n],.034,ink);
       }
       for(let j=0;j<10;j++)slab(-2.11+.469*j,1.577+j*.245,.706,.104,.15,.646,ink);
       slab(-1.963,1.29,.694,.622,.659,.834,body);
       inwards(2.132,3.746,.706,.244,.679,ink);
       beam([2.132,3.746,.706],[2.132,1.889,.706],.027,ink);
       slab(2.132,1.757,.706,.289,.268,.23,warm,true);
     }
   }else if(w===6){
     // The two outer hangars have projecting, snow-loaded gables.
     if(id===4||id===6){
       for(const s of both){
         const N=ceil(A/.24);
         for(let j=0;j<N;j++){
           const t=(j+.5)/N,u=s*A*t,y=1.39-1.58*t;
           slab(u,y,.643,A/N+.003,.36,.736,trim);
           slab(u,y+.199,.652,A/N-.002,.147,.97,0xe8f4ff);
         }
         beam([s*(A-.15),-.12,.565],[0,1.341,.565],.113,ink);
         beam([s*(A-.19),-.131,.565],[0,-.131,.565],.092,steel);
         bracket(s*(A-.232),.598);
         for(let j=s<0?1:0;j<5;j++)beam([s*A*j/5,-.115,.565],[s*A*j/5,1.353-.296*j,.565],.048,body);
       }
     }else{
       bracket(0,1.09,.284);
       post(0,1.227,1.09,.191,3.112,trim);
       for(let j=0;j<4;j++)post(0,.442+.589*j,1.09,.202,.257,bone);
       post(0,2.822,1.09,.913,.211,ink);
       gem(0,3.64,1.09,1.815,0xdaf4ff);
       post(0,3.642,1.09,.91,.069,trim);
       post(0,4.812,1.09,.04,.972,ink);
       gem(0,5.3,1.09,.19,0xff5332,true);
     }
   }else if(w===7){
     const A1=min(1.66,A*.49);
     for(const e of both){
       bracket(e*A1,.858,.276);
       for(const s of both){
         beam([e*A1,-.274,.85+.31*s],[e*A1,4.71,.85+.116*s],.102,steel);
         for(let j=0;j<4;j++)beam([e*A1,.035+j*1.06,.85+.227*s],[e*A1,1.11+j*1.06,.85-.227*s],.041,trim);
       }
       for(let j=0;j<3;j++){
         const y=1.551+j*1.325;
         slab(e*A1,y,.85,1.465,.113,.386,ink);
         for(const side of both){
           post(e*A1+side*.613,y-.215,.853,.033,.458,ink);
           for(let l=1;l<=4;l++)post(e*A1+side*.613,y-l*.109,.853,.111,.078,l%2?ice:trim,!!(l%2));
         }
       }
       gem(e*A1,4.787,.846,.219,warm,true);
     }
     for(let l=0;l<3;l++)for(let j=0;j<10;j++){
       const point=t=>[A1*(t*.2-1),1.554+l*1.31-.542*sin(t*PI/10),.85];
       beam(point(j),point(j+1),.037,l===1?ice:ink,l===1);
     }
   }else{
     // Broken, concentric docking rings around a spherical telemetry probe.
     const R=id===11?2.43:1.99;
     for(const s of both){bracket(s*.834,.8);beam([s*.834,-.266,.8],[s*1.364,1.143,.8],.106,trim)}
     for(let l=0;l<3;l++){
       const r=R*(1-.168*l),n=.773+l*.161;
       const point=j=>[r*cos(tau*j/36),R*.93+r*sin(tau*j/36),n];
       for(let j=0;j<36;j++){
         if(l===2&&j%9>5)continue;
         beam(point(j),point(j+1),l===1?.047:.128,l===1?ice:l?trim:ink,l===1);
         if(l===0&&j%6===0)gem(...point(j),.23,warm,true);
       }
     }
     inwards(0,R*.93,.923,.66,1.151,body);
     inwards(0,R*.93,.313,.544,.122,warm,true);
     inwards(0,R*.93,.211,.385,.098,ink);
     for(let j=0;j<3;j++){
       const t=tau*j/3+.48;
       beam([0,R*.93,.798],[cos(t)*R,R*.93+sin(t)*R,.798],.081,steel);
     }
   }
 }
 function building(p){
   const {x0,x1,z0,z1,h}=p,id=p.id??platforms.indexOf(p),W=x1-x0,D=z1-z0;
   const cx=(x0+x1)/2,cz=(z0+z1)/2,low=p.kind==='terrace'||h<1.72;
   const lot={...p,id,cx,cz,W,D,low};
   const toward=8-cz,front=Math.abs(toward)>Math.abs(cx)?toward>0?0:2:cx<0?1:3;
   const style={front,wall:body,fascia:trim,stripe:trim,lamp:id%2?ice:warm};
   addArchitecture(k,w,p,houseOf(p),landmarks[id]);
   sculptRoof(k,w,p,houseOf(p),landmarks[id]);
   if(p.room){
     buildStoreys(k,w,p,p.room);
     if(landmarks[id]!==undefined)landmark(lot,landmarks[id]);
     return;
   }
   if(w===1){
     style.wall=[0xd89279,0x5b9e9e,0xe5ac7d,0xca7978][id%4];
     style.stripe=[0xb52d53,0x137fa5,0xce4c2a,0x4f7886][id%4];
     style.text=['DINER','CINEMA','HOTEL','WASH','LOFT','VINYL','PARK','CLOCK','FUEL','CAFE'][id%10];
   }else if(w===2){style.stripe=body;style.wall=id%2?body:0x327590}
   else if(w===3)style.wall=id%2?0x754435:0x9a4b34;
   else if(w===5)style.wall=[body,0x7f4846,0x455a71][id%3];
   else if(w===6)style.wall=id%2?body:0xa6bccd;
   // The visible footprint stays inside its collision envelope. The foundation
   // extends below the lowest accessible paving for buildings on sloped lots.
   box(cx,-.679,cz,W-.03,1.673,D-.03,low?ink:style.wall);
   box(cx,(h-.25)/2,cz,W-.54,h-.196,D-.54,low?ink:style.wall);
   box(cx,h-.153,cz,W-.003,.256,D-.003,ink);
   for(const e of both)for(const s of both){
     const u=cx+e*(W*.5-.168),v=cz+s*(D*.5-.168);
     box(u,(h-.244)/2,v,.331,h-.125,.331,low?ink:style.wall);
     for(const y of [.25,h-.35])box(u,y,v,.335,.127,.335,style.fascia);
     if(!low&&w!==3&&w!==5)box(u,h*.522,v,.334,.295,.334,style.fascia);
   }
   for(let f=0;f<4;f++)facade(lot,f,style);
   roof(lot,style);
   if(landmarks[id]!==undefined)landmark(lot,landmarks[id]);
 }
 for(const p of platforms)building(p);
}
