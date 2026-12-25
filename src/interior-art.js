// Each district shares one batch of interior components and a small illustrated
// print. Frames are wall mounted, so they keep line of fire through each opening.
const roomStudios=new WeakMap();
function roomStudio(k,w){
 if(roomStudios.has(k))return roomStudios.get(k);
 const {T}=k,batch=new T.Group();
 batch.userData.skipSun=true;
 batch.name='巷战 · 室内陈设与门窗';k.root.add(batch);
 const studio={batch,art:null};roomStudios.set(k,studio);
 if(typeof document==='undefined')return studio;
 const page=document.createElement('canvas');page.width=192;page.height=256;
 const g=page.getContext('2d');
 const [sky,sea,sun,light,shade]=[
   null,
   ['#53285e','#ff7168','#ffeb95','#9bfce3','#1d1742'],
   ['#124979','#4ac5c3','#fef1c7','#ff7853','#143262'],
   ['#744267','#ffc3a0','#fff3be','#fe8e9b','#32264b'],
   ['#371929','#ed542c','#ffde7d','#ff932d','#2d1e34'],
   ['#101949','#3b999c','#ffe3a0','#f57468','#102647'],
   ['#3c6498','#91c6df','#fff0bf','#f45833','#283d65'],
   ['#29144f','#6365cc','#ffad58','#88f8f5','#221637'],
   ['#190f3c','#794187','#ff9352','#ffcf90','#120d26']
 ][w];
 function rect(x,y,a,b,c){g.fillStyle=c;g.fillRect(x,y,a,b)}
 function dot(x,y,r,c){g.beginPath();g.fillStyle=c;g.arc(x,y,r,0,Math.PI*2);g.fill()}
 function poly(c,...pts){g.fillStyle=c;g.beginPath();for(const [x,y] of pts)g.lineTo(x,y);g.fill()}
 const grad=g.createLinearGradient(0,0,0,208);grad.addColorStop(0,sky);grad.addColorStop(1,sea);
 rect(0,0,192,256,grad);
 if(w!==4)dot(105,92,w===1?65:49,sun);
 if(w===1||w===2||w===5){
   rect(0,151,192,86,shade);
   for(let i=0;i<17;i++)rect(82+Math.sin(i*3.7)*39,155+i*4,57-i*3,2,i%3===0?sun:sea);
 }
 if(w===1){
   for(let i=0;i<6;i++)rect(33,90+i*10,138,2+i,sea);
   for(const a of [0,1]){
     g.save();g.translate(a?166:29,a?188:209);g.scale(a?-.72:1,a?.72:1);
     poly(shade,[-8,0],[11,0],[22,-142],[14,-98]);
     g.translate(20,-139);
     for(let j=0;j<9;j++){g.rotate(.697);poly(shade,[0,0],[25,-11],[60,-2],[28,-1],[32,5],[12,2])}
     g.restore();
   }
 }else if(w===2){
   for(const x of [28,143]){
     rect(x,46,15,116,light);
     for(let i=0;i<4;i++)rect(x-2,60+i*23,19,5,shade);
   }
   for(let x=0;x<192;x+=6){
     const y=54+59*(1-((x-94)/57)**2);
     rect(x,y,7,4,shade);rect(x,y+2,1.5,143-y,shade);
   }
   rect(0,139,192,9,shade);
 }else if(w===3||w===6){
   poly(shade,[0,174],[76,72],[137,163],[174,125],[192,142],[192,228],[0,228]);
   poly(sun,[39,121],[76,72],[103,113],[73,102],[62,119],[61,102]);
   for(let i=0;i<5;i++)rect(24-i*8,151+i*14,159-i*15,3,sea);
   if(w===3){
     poly(shade,[194,27],[154,54],[73,48],[125,59],[37,85],[148,63],[192,50]);
     for(let i=0;i<60;i++)dot(41+143*(i*.618%1),74-i*.5+Math.sin(i*14)*17,2+i%6,i%4?light:sun);
   }else poly(light,[77,156],[171,74],[143,130],[123,122],[126,146],[116,140],[115,125]);
 }else if(w===4){
   g.save();g.translate(96,108);
   for(let i=0;i<12;i++){g.rotate(Math.PI/6);rect(-9,-75,18,31,sun)}
   dot(0,0,62,sun);dot(0,0,49,shade);dot(0,0,38,light);
   poly(shade,[-31,12],[0,-26],[31,12],[0,1]);g.restore();
 }else if(w===5){
   poly(light,[21,137],[163,137],[146,155],[51,155]);
   rect(91,36,5,105,shade);poly(sun,[87,48],[87,132],[19,132]);
   poly(shade,[98,69],[163,131],[99,131]);poly(light,[92,31],[147,36],[92,44]);
 }else if(w===7){
   for(let i=0;i<9;i++)rect(0,107+i*12,192,6,shade);
   poly(light,[102,14],[41,123],[88,120],[64,199],[152,86],[106,89],[131,22]);
 }else{
   dot(110,84,47,shade);
   g.strokeStyle=light;g.lineWidth=4;g.beginPath();g.ellipse(104,94,106,11,-.35,0,Math.PI*2);g.stroke();
   for(let i=0;i<80;i++)rect(i*97%191,i*37%211,i%4+1,2,sun);
 }
 rect(0,211,192,45,shade);
 for(let i=0;i<8;i++)rect(15+i*11,230,8,9,i<w?light:sky);
 for(const x of [130,146,162])rect(x,228,9,12,sun);
 const tex=new T.CanvasTexture(page);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=2;
 const art=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:tex}),48);
 art.count=0;art.frustumCulled=false;batch.add(art);studio.art=art;
 return studio;
}
function dressRoom(k,w,d,r){
 const {T}=k,{W,D,sw,run,levels,door,rot,palette}=r,{PI,min,max,cos,sin}=Math;
 const {batch,art}=roomStudio(k,w);
 const [dark,frame,band,brass,warm,cool,rug]=[
   null,
   [0x271d3c,0x643645,0xd03c4a,0xe79659,0xffbd75,0x8dffdf,0x7f264b],
   [0x161e36,0x244364,0xdf482a,0xc4beb2,0xffbc45,0x87e5ff,0x1b4061],
   [0x27162a,0x6d2a21,0xc33320,0xe29a40,0xffb450,0xff9777,0x146365],
   [0x171523,0x683627,0xb53c1c,0xd47e35,0xff9e28,0x7be3e3,0x342438],
   [0x161f31,0x56352d,0x137072,0xcf9750,0xffb968,0x89f9e9,0x155567],
   [0x12233b,0x405571,0xe5472c,0xb3d0d7,0xff8a44,0xdffbff,0x2b4e73],
   [0x15122c,0x463966,0x36387b,0xbd7857,0xffcc80,0x5ffcfa,0x212545],
   [0x180f28,0x453d68,0x844da2,0xd39759,0xffbb6d,0xd0a2fe,0x362457]
 ][w];
 const keyed=d.id%2?warm:cool,cream=0xffe5c4,guide=0x74fdda,both=[-1,1];
 const at=(u,y,v)=>r.at(u,y,v).toArray(),q=new T.Quaternion(),euler=new T.Euler();
 function tile(xyz,a,h,b,c,lit,theta=rot,roll=0,tilt=0){
   if(a<=0||h<=0||b<=0)return;
   q.setFromEuler(euler.set(tilt,theta,roll,'YXZ'));
   k.box(...xyz,a,h,b,c,lit,q,0,0,batch);
 }
 const plate=(u,y,v,a,h,b,c,l=false,yaw=0)=>tile(at(u,y,v),a,h,b,c,l,rot+yaw);
 const tube=(a,b,R,c,l=false)=>k.rod(...a,...b,R,c,l,batch);
 const jewel=(a,r,c,l=false)=>k.ball(...a,r,r,r,c,l,batch);
 const faces=['front','right','back','left'];
 function face(side){
   const j=faces.indexOf(side),A=j%2?D:W,B=(j%2?W:D)*.5;
   const nx=[0,1,0,-1][j],nz=[1,0,-1,0][j],ang=rot+j*PI/2;
   // s follows the outside of the building, offset is positive outside.
   const p=(s,y,n)=>at(s*nz+nx*(B+n),y,-s*nx+nz*(B+n));
   const b=(s,y,n,a,h,z,c,l=false,roll=0,tilt=0)=>tile(p(s,y,n),a,h,z,c,l,ang,roll,tilt);
   const pipe=(s,y,n,r,h,c,l=false)=>tube(p(s,y-h/2,n),p(s,y+h/2,n),r,c,l);
   const dial=(s,y,n,r,z,c,l=false)=>tube(p(s,y,n-z/2),p(s,y,n+z/2),r,c,l);
   return {p,b,pipe,dial,A,B,ang,side};
 }
 const walls=faces.map(face);
 function print(f,s,y,a){
   if(a<.31||!art||art.count>=art.instanceMatrix.count)return false;
   const h=a*1.333,{p,b,ang}=f;
   b(s,y,-.205,a+.125,h+.125,.055,dark);
   b(s,y,-.235,a+.064,h+.063,.021,brass);
   const m=new T.Matrix4().makeRotationY(ang+PI);
   m.scale(new T.Vector3(a,h,1));m.setPosition(...p(s,y,-.248));
   art.setMatrixAt(art.count++,m);art.instanceMatrix.needsUpdate=true;
   return true;
 }
 function clock(f,u,y,radius){
   if(radius<.153)return;
   const {b,dial}=f;
   dial(u,y,-.201,radius,.061,dark);
   dial(u,y,-.236,radius*.94,.032,brass);
   dial(u,y,-.258,radius*.823,.016,cream);
   for(let j=0;j<12;j++){
     const t=j*PI/6;
     b(u+radius*sin(t)*.65,y+radius*cos(t)*.65,-.271,.02,radius*(j%3?.097:.18),.012,dark,false,-t);
   }
   for(const [t,s] of [[d.id*.524+.78,.405],[-.785,.622]]){
     b(u-radius*s*.5*sin(t),y+radius*s*.5*cos(t),-.283,.024,radius*s,.01,dark,false,t);
   }
   dial(u,y,-.293,radius*.09,.011,band);
 }
 function lamp(f,x,y){
   const {b,p,pipe}=f;
   b(x,y+.19,.112,.1,.08,.33,dark);
   if(w===3){
     pipe(x,y,.217,.161,.304,0xf54517,true);
     for(let j=-3;j<=3;j++)pipe(x,y+.044*j,.217,.174,.015,j===0?warm:0xa2251a);
     for(const e of both)pipe(x,y+e*.177,.217,.119,.064,brass);
     pipe(x,y-.274,.217,.023,.173,warm,true);
   }else{
     pipe(x,y,.186,.092,.314,warm,true);
     for(const e of both){
       pipe(x,y+e*.165,.186,.128,.069,brass);
       pipe(x+e*.085,y,.231,.016,.315,dark);
     }
     jewel(p(x,y-.228,.186),.111,band);
   }
 }
 function entry(f){
   const {p,b,pipe,ang}=f,y=levels[0],a=door,H=y+2.22;
   const awning=w===1||w===5;
   for(const s of both){
     pipe(s*(a+.164),y+1.13,.065,.129,2.26,band);
     for(const h of [.14,.27,1.98,2.14])pipe(s*(a+.164),y+h,.065,.151,.073,brass);
     b(s*(a+.048),y+1.11,-.086,.092,2.22,.248,dark);
     b(s*(a+.038),y+1.11,.048,.037,2.19,.034,guide,true);
     lamp(f,s*min(W*.5-.31,a+.57),y+1.754);
     if(w===1||w===3){
       const l=W*.5-a-.814;
       if(l>.32){
         const u=s*(a+.727+l*.5);
         b(u,y+1.242,.028,l,1.528,.074,dark);
         b(u,y+1.242,.072,l-.056,1.405,.035,w===3?0xff9737:0x376277,w===3);
         const n=max(1,Math.round(l/.216));
         for(let j=1;j<n;j++)b(u+l*(j/n-.5),y+1.242,.099,.041,1.449,.04,frame);
         for(let j=-1;j<=1;j++)b(u,y+1.241+j*.35,.112,l,.05,.05,frame);
       }
     }else{
       const u=s*(a+.454);
       for(let j=0;j<3;j++)b(u,y+.71+.19*j,.042,.187,.076,.107,j===1?cool:brass,j===1,s*.6);
     }
   }
   b(0,H+.131,.089,2*a+.71,.242,.48,dark);
   b(0,H+.045,.341,2*a+.49,.043,.056,guide,true);
   const sw=min(W-.72,a*2+1.07),h=min(.472,levels[1]-H-.18);
   b(0,H+h*.5+.097,.23,sw*.868,h+.117,.28,brass);
   if(typeof document!=='undefined')k.sign(...p(0,H+h*.5+.097,.375),sw*.867-.06,h+.054,d.name,keyed,ang,batch);
   if(awning){
     const n=14;
     for(let j=0;j<n;j++){
       const u=sw*((j+.5)/n-.5),color=j%2?band:cream;
       b(u,H+h+.214,.23,sw/n+.001,.055,.489,color,false,0,.28);
       b(u,H+h+.116,.474,sw/n-.013,.103,.058,color);
     }
   }else{
     b(0,H+h+.165,.151,sw,.091,.584,frame);
     if(w===3){
       for(let j=-7;j<=7;j++)tube(p(sw*j/15,H+h+.213,.044),p(sw*j/15,H+h+.213,.477),.067,palette.accent);
       for(const s of both)b(s*sw*.5,H+h+.234,.207,.318,.088,.569,palette.accent,false,s*.481);
     }else for(let j=-3;j<=3;j++)
       b(sw*j/8,H+h+.145,.452,sw/11,.07,.026,j%2?band:brass);
   }
   // Floor-level portal lights distinguish the open door from the firing bays.
   for(const s of both){
     b(s*door*.76,y+.006,-.055,door*.405,.018,.169,guide,true);
     b(s*(a+.091),y+1.122,-.208,.117,2.244,.073,frame);
   }
   b(0,H+.08,-.211,2*a+.31,.142,.09,frame);
 }
 function windowTrim(f,win){
   const {b,p,pipe,dial,A}=f,{half:a,lo,hi}=win,h=hi-lo,mid=(lo+hi)/2;
   const trim=w===3||w===5?frame:palette.wood;
   for(const s of both){
     const u=s*(a+.079);
     b(u,mid,-.078,.144,h+.012,.303,trim);
     b(u,mid,.085,.073,h+.055,.04,brass);
     b(u,mid,-.246,.029,h-.048,.023,w===3?cream:cool,w===8);
     // Roll-up screens, never crossing the opening.
     if(w===1||w===3||w===5){
       const width=min(.386,A*.5-a-.272),v=s*(a+.175+width/2);
       b(v,mid,.047,width,h,.088,w===3?band:palette.accent);
       for(let j=1;j<7;j++)b(v,hi-j*h/7,.106,width-.051,.043,.041,trim);
     }else{
       pipe(s*(a+.244),mid,.064,.063,h,brass);
       for(const e of both){
         pipe(s*(a+.244),mid+e*h*.395,.064,.086,.076,dark);
         b(u,mid+e*h*.36,.114,.091,.211,.046,cool,true);
       }
       if(A*.5-a>.84){
         const x=s*(a+.554);
         dial(x,mid,.04,.162,.136,dark);dial(x,mid,.12,.109,.032,warm,true);
         b(x,mid,.15,.054,.215,.048,brass,false,s*.785);
       }
     }
   }
   b(0,lo-.089,-.012,a*2+.441,.159,.501,dark);
   b(0,lo-.148,.246,a*2+.295,.041,.053,brass);
   b(0,lo-.026,-.187,a*2+.255,.051,.256,frame);
   b(0,hi+.092,-.043,a*2+.354,.166,.404,trim);
   b(0,hi+.052,-.253,a*2+.124,.057,.038,palette.glow,true);
   b(0,hi+.135,.177,a*2+.444,.094,.177,brass);
   if(w===3){
     for(const s of both){
       const x=s*(a+.136);
       b(x,hi+.149,.233,.198,.198,.087,frame,false,PI*.25);
       b(x,hi+.149,.291,.12,.12,.042,warm,true,PI*.25);
     }
   }
 }
 function seam(f,y,high){
   const {A,b,p,pipe}=f;
   for(const s of both){
     const post=A*.5-.082;
     b(s*post,(y+high)/2,.049,.163,high-y,.128,frame);
     b(s*post,(y+high)/2,-.21,.106,high-y-.021,.072,frame);
     b(s*post,high-.209,.091,.187,.22,.147,brass);
   }
   b(0,high-.114,.046,A,.167,.156,dark);
   b(0,high-.082,.145,A-.304,.038,.044,w===3?brass:keyed,w!==3);
   b(0,high-.244,-.225,A-.36,.157,.091,frame);
   if((f.side!=='front'&&f.side!=='back')||y!==levels[0]){
     b(0,y+.164,-.208,A-.29,.172,.062,frame);
     b(0,y+.25,-.213,A-.323,.034,.077,brass);
   }
   if(w===4||w===7){
     for(const side of both){
       const u=side*(A/2-.18);
       pipe(u,(high+y)/2,.134,.082,high-y-.145,w===4?brass:band);
       for(const a of [.16,.75,.84])pipe(u,y+(high-y)*a,.134,.102,.092,dark);
     }
   }else if(w===6||w===8){
     for(const s of both){
       const span=A*.5-.295;
       b(s*span,high-.641,.091,.127,.765,.159,cream);
       b(s*span,y+.576,.091,.127,.766,.159,cream);
       b(s*span,(high+y)/2,.076,.111,high-y-2.03,.124,band);
     }
   }
 }
 function serviceDoor(f){
   const {b,p,ang}=f,y=levels[0],warmExit=0xffb868;
   // Amber on the service side, mint on the main entrance.
   for(const s of both){
     const x=s*(door+.057);
     b(x,y+1.11,-.086,.111,2.22,.354,dark);
     for(const n of [-.276,.103]){
       b(x,y+1.105,n,.048,2.184,.029,warmExit,true);
       for(const h of [.174,.317,2.025])b(x,y+h,n,.119,.057,.041,brass);
     }
   }
   b(0,y+2.304,-.083,door*2+.293,.159,.448,frame);
   b(0,y+2.361,-.101,1.164,.273,.486,dark);
   if(typeof document!=='undefined'){
     k.sign(...p(0,y+2.361,-.352),1.123,.252,'后门',warmExit,ang+PI,batch);
     k.sign(...p(0,y+2.361,.148),1.123,.252,d.name,warmExit,ang,batch);
   }
 }
 function carpet(f){
   const {low:y,i,high}=f,cut=r.lane-sw/2-.04;
   const left=i||!r.mirror?-cut:-W*.5+.257,right=i||r.mirror?cut:W*.5-.257;
   const x=(left+right)/2,a=right-left;
   const b=D-.48;
   // Board seams and rug inlays stop just short of the stairwell.
   for(let j=1;j<b/.419;j++)plate(x,y+.004,-b*.5+.419*j,a,.008,.014,frame);
   const R=min(2.14,a-.227,2*(cut-.043)),L=b-.398;
   // Match the floor treatment to the spaces on either side of the route.
   const plan=r.rooms[i].plan;
   if(plan==='lobby'||plan==='alcove'||plan==='library'){
     const textile=plan==='alcove'?0x8b3545:plan==='library'?0x1c635f:rug;
     plate(0,y+.009,0,R,.014,L,textile);
     for(const s of both){
       plate(s*(R/2-.076),y+.019,0,.037,.006,L-.082,brass);
       plate(0,y+.019,s*(L/2-.076),R-.082,.006,.037,brass);
     }
     if(plan==='alcove'){
       const n=max(1,Math.floor(L/.844));
       for(let j=1;j<n;j++)plate(0,y+.02,L*(j/n-.5),R-.169,.008,.022,frame);
     }else for(let j=-2;j<=2;j++){
       const size=(j?.17:.325)*min(1,R);
       plate(0,y+.019,j*L*.166,size,.006,size,brass,false,PI/4);
       plate(0,y+.023,j*L*.166,size*.68,.006,size*.68,frame,false,PI/4);
     }
   }else if(plan==='core'||plan==='study'){
     const rr=min(.616,R*.38);
     for(const s of both){
       const paint=plan==='study'?cool:palette.accent;
       plate(s*rr,y+.009,0,.051,.015,L,paint,true);
       for(let j=-4;j<=4;j++){
         const z=j*L*.105;
         plate(s*(rr-.065),y+.021,z,.107,.009,.039,cream);
       }
     }
     for(let j=0;j<12;j++){
       const a=j*PI/6;
       plate(.79*rr*cos(a),y+.017,.79*rr*sin(a),rr*.36,.021,.045,brass,false,PI/2-a);
     }
   }else{
     const n=max(3,Math.floor(L/.38));
     for(const s of both)for(let j=0;j<n;j++){
       const v=L*((j+.5)/n-.5);
       if(plan==='line'||plan==='hangar')plate(s*(R*.5-.103),y+.011,v,.23,.017,.117,j%2?warm:dark,false,s*.52);
       else plate(s*(R*.5-.119),y+.011,v,.048,.017,.253,brass);
     }
   }
   const off=Math.sign(f.from),v=f.from+off*.491;
   // Two teal floor chevrons point to the foot of this particular flight.
   for(let j=0;j<2;j++)for(const s of both){
     plate(f.u+s*.157,y+.023,v+off*(.105-j*.228),.391,.024,.063,guide,true,-s*off*.49);
   }
   const edge=min(cut*2-.06,2.37),Q=high-.145;
   // Narrow lighting strips do not hang in the open stair / exit volumes.
   for(const s of both){
     const u=s*(edge*.5-.078);
     plate(u,Q-.065,0,.138,.124,D-.36,frame);
     plate(u,Q-.13,0,.056,.019,D-.756,w===3?warm:keyed,true);
   }
   const n=max(2,Math.round(D/2.5));
   for(let j=0;j<n;j++){
     const z=(j+.5)/n*(D-1)-(D-1)*.5;
     plate(0,Q-.055,z,edge,.106,.143,frame);
     if(w===3||w===5){
       plate(0,Q-.152,z,.407,.141,.407,brass,false,PI/4);
       plate(0,Q-.234,z,.343,.13,.343,warm,true,PI/4);
       plate(0,Q-.303,z,.179,.03,.179,frame,false,PI/4);
     }else{
       plate(0,Q-.115,z,edge*.509,.111,.211,dark);
       plate(0,Q-.176,z,edge*.437,.032,.137,palette.glow,true);
     }
   }
 }
 entry(walls[0]);serviceDoor(walls[2]);
 for(const f of r.flights){
   let printed=false;
   carpet(f);
   for(const wall of walls){
     const {side,A}=wall;
     const win=r.windows.find(o=>o.i===f.i&&o.face===side);
     if(win)windowTrim(wall,win);
     seam(wall,f.low,f.high);
     const gap=win?win.half:door;
     const avail=A*.5-gap-.445;
     const center=gap+.189+(avail+.053)/2;
     // A single local illustration or a clock above the landing.
     if(side==='front'&&!f.i&&!printed&&d.id%3){
       printed=print(wall,center,f.low+1.569,min(.861,avail-.135));
     }else if(side==='back'&&!f.i&&d.id%3===0){
       clock(wall,-center,f.low+1.811,min(.291,.377*avail));
     }
   }
 }
}
