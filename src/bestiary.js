// Six street machines. Facing is local -Z, root is the gameplay anchor.
// Bake one pair of draw batches per independently moving joint, then instance by cloning.
const makeSpecialRaider=(()=>{
 const T=THREE,{batch}=streetModels,{sin,cos,PI}=Math,tau=2*PI;
 const cache=new Map(),sides=[-1,1];
 const ink=0x141226,steel=0x727da1,slate=0x353451,black=0x080817,pearl=0xffefcb,
       gold=0xffb32d,brass=0xb96125,orange=0xff5720,red=0xff2340,cyan=0x5affff,
       mint=0x53ffc5,violet=0x853aec,pink=0xff54b7,plum=0x492669,hot=0xfff5a1;
 const sizes={racer:.87,hive:1.06,bastion:1.22,manta:1.36,mortar:1.13,warden:1.5};
 const frost=new T.MeshBasicMaterial({color:0x8bedff,side:T.DoubleSide});
 const alarm=new T.MeshBasicMaterial({color:0xff9f24,side:T.DoubleSide});
 const ghost=new T.MeshBasicMaterial({color:0xb771ff,transparent:true,opacity:.12,depthWrite:false});
 const shimmer=new T.MeshBasicMaterial({color:0xff95f8,transparent:true,opacity:.54,side:T.DoubleSide,depthWrite:false});
 const dim=new T.MeshBasicMaterial({color:0x426077,side:T.DoubleSide});
 function joint(p,name,x=0,y=0,z=0){
   const g=new T.Group();p.add(g);g.name=name;g.position.set(x,y,z);return g;
 }
 // Bevelled plates follow the silhouette of each wing, fin or shell.
 function kit(parent){
   const b=batch(parent),{quad,tri,panel:box,rod,egg}=b;
   function plate(loop,z,depth,coat,edge=coat,bevel=.13,emit=false){
     let x=0,y=0;
     for(const p of loop){x+=p[0];y+=p[1]}
     x/=loop.length;y/=loop.length;
     const ring=(k,d)=>loop.map(p=>[x+(p[0]-x)*k,y+(p[1]-y)*k,z+d*depth]);
     const a=ring(1-bevel,-.5),c=ring(1,-.22),d=ring(.96,.5);
     for(let i=0;i<loop.length;i++){
       const j=(i+1)%loop.length;
       tri(a[i],a[j],[x,y,z-depth*.5],coat,emit);
       quad(a[j],a[i],c[i],c[j],edge,emit);
       quad(c[j],c[i],d[i],d[j],edge,emit);
       tri(d[j],d[i],[x,y,z+depth*.5],coat,emit);
     }
   }
   function shield(x,y,z,w,h,d,c,edge=c){
     plate([[-.36,-.5],[.36,-.5],[.5,-.32],[.5,.32],[.36,.5],[-.36,.5],[-.5,.32],[-.5,-.32]]
       .map(v=>[x+w*v[0],y+h*v[1]]),z,d,c,edge);
   }
   function drum(x,y,z,r,w,c,emit=false,n=10){rod([x,y,z+w/2],[x,y,z-w/2],r,r,c,n,emit)}
   function ring(x,y,z,r,w,c,lit=false,n=20,offset=0,fraction=1){
     const p=(a,d,h)=>[x+cos(a)*d,y+sin(a)*d,z+h];
     for(let i=0;i<n;i++){
       const l=offset+tau*fraction*i/n,h=offset+tau*fraction*(i+1)/n;
       quad(p(l,r,0),p(h,r,0),p(h,r-w,0),p(l,r-w,0),c,lit);
       quad(p(l,r,0),p(l,r,w),p(h,r,w),p(h,r,0),c,lit);
     }
   }
   return {...b,box,plate,shield,drum,ring};
 }
 // Inset service hatch with a segmented warning band, visible from the air.
 function hatch(b,x,y,z,r,c,light){
   b.rod([x,y-.077,z],[x,y,z],r,r,ink,10);
   b.rod([x,y,z],[x,y+.028,z],r*.90,r*.82,c,10);
   b.rod([x,y+.028,z],[x,y+.044,z],r*.73,r*.7,slate,10);
   for(let i=-1;i<=1;i++)b.panel(x,y+.052,z+r*.31*i,r*(i?.75:1.15),.017,r*.14,light,true);
 }
 function legs(root,n,base,width,hip,depth,paint,spider){
   // Opposite tripods. The feet stay tied to the road while the shell sways.
   for(let j=0;j<2;j++){
     const k=kit(joint(root,'stride'+j,0,base,0));
     for(let i=0;i<n;i++){
       const s=(i+j)%2?1:-1,q=2*i/(n-1)-1,z=q*depth;
       const x=width*s*(spider?1-.13*Math.abs(q):1-.036*Math.abs(q));
       const a=[x*.33,0,z*.52],b=[x*.85,hip,z*.92],c=[x*(spider?1.015+.084*q:.95),-base+.13,z*1.36];
       k.link(a,b,0,1,.1,.074,ink);k.link(a,b,.24,.83,.118,.102,paint);
       k.link(b,c,0,1,.089,.047,steel);k.link(b,c,.15,.62,.132,.084,spider?slate:paint);
       k.link(b,c,.29,.39,.134,.115,spider?orange:steel);
       k.egg(...b,.116,.113,.11,ink,6);
       k.box(b[0],b[1]+.104,b[2],.128,.035,.094,steel);
       k.box(b[0],b[1]+.125,b[2],.075,.015,.052,spider?orange:gold);
       k.link(b,c,.701,.774,.082,.076,slate);
       k.drum(b[0],b[1],b[2]-.096,.047,.04,spider?orange:mint);
       if(spider)k.rod(c,[c[0]*1.027,-base+.03,c[2]-.121],.122,.026,ink,5);
       else k.box(c[0],-base+.081,c[2],.164,.13,.234,ink);
     }
     k.finish();
   }
 }
 function racer(root,body,b){
   // Armoured unicycle with turbine outriggers and a bankside spoiler.
   const wheel=kit(joint(root,'wheel',0,.466,0));
   wheel.rod([-.22,0,0],[.22,0,0],.428,.428,black,18);
   for(const s of sides){
     const ax=(a,z,r,c,g=false)=>wheel.rod([s*a,0,0],[s*z,0,0],r,r,c,12,g);
     ax(.22,.24,.347,gold);ax(.24,.27,.293,ink);ax(.27,.282,.19,orange,true);ax(.282,.30,.122,slate);
     for(let i=0;i<12;i++){
       const a=i*tau/12,y=.428*cos(a),z=.428*sin(a);
       if(i%3===0)wheel.rod([.307*s,.05*cos(a),.05*sin(a)],[.31*s,.282*cos(a),.282*sin(a)],.032,.022,gold,4);
       wheel.rod([0,y,z],[s*.21,.429*cos(a+.093),.429*sin(a+.093)],.026,.022,i%3?slate:steel,4);
     }
     b.rod([s*.278,-.43,0],[s*.34,.04,.09],.071,.092,slate);
     b.shield(s*.451,.092,.02,.285,.433,.72,orange,brass);
     b.drum(s*.45,.112,-.373,.138,.076,ink);
     b.drum(s*.45,.112,-.422,.083,.04,hot,true);
     b.plate([[.34,.12],[.71,.59],[.80,.61],[.735,.19],[.45,-.02]].map(([x,y])=>[s*x,y]),.189,.31,gold,orange);
     b.box(s*.588,.339,.022,.081,.41,.036,pearl,false,-s*.64);
     b.box(s*.347,.017,-.529,.343,.087,.13,ink,false,s*.36);
     b.box(s*.338,.034,-.602,.225,.046,.021,orange,true,s*.36);
     b.drum(s*.402,.057,.456,.15,.224,ink);
     b.drum(s*.402,.057,.57,.104,.034,cyan,true);
   }
   wheel.finish();
   b.shield(0,.035,-.13,.766,.59,.786,gold,orange);
   b.shield(0,.281,.054,.491,.275,.484,ink,slate);
   b.plate([[-.37,.216],[-.323,-.014],[0,-.173],[.323,-.014],[.37,.216]],-.547,.185,ink);
   for(const s of sides)b.box(.145*s,.05,-.644,.32,.072,.03,hot,true,s*.355);
   b.box(0,-.156,-.559,.096,.117,.095,pearl);
   b.shield(0,.332,.45,1.216,.107,.298,slate,orange);
   hatch(b,0,.413,.04,.19,gold,hot);
   for(const s of sides){
     b.box(s*.282,.389,.458,.184,.012,.231,pearl);
     b.box(s*.531,.355,.449,.043,.185,.332,ink);
     b.box(s*.53,.339,.622,.039,.067,.019,red,true);
     for(let j=0;j<3;j++)b.box(s*(.542+.055*j),.194+j*.088,-.001,.036,.042,.061,ink,false,-.55*s);
     b.drum(s*.45,.112,-.452,.035,.026,pearl,true);
   }
   const jets=kit(joint(body,'jets',0,.052,.583));
   for(const s of sides){
     jets.rod([s*.403,0,0],[s*.45,0,1.15],.116,.005,cyan,6,true);
     jets.box(s*.708,-.093,.176,.03,.042,1.19,hot,true);
     jets.box(s*.742,.375,-.601,.083,.291,.037,hot,true,-s*.343);
     jets.rod([s*.601,.036,-.07],[s*.806,.053,.835],.096,.032,orange,6,true);
   }
   jets.finish();
   return [.043,-.748,0xff9323,.702];
 }
 function hive(root,body,b){
   const green=0x07bc92,deep=0x075b70;
   legs(root,3,.67,1.016,.11,.392,deep,false);
   b.egg(0,-.16,.07,.78,.433,.637,deep);
   b.egg(0,-.016,.034,.686,.274,.622,green);
   b.shield(0,-.092,-.491,.84,.353,.279,ink,slate);
   b.box(0,-.205,-.649,.361,.078,.038,steel);
   for(const s of sides){
     b.box(s*.238,-.037,-.646,.196,.104,.046,red,true,s*.19);
     b.drum(s*.528,-.089,-.352,.138,.203,pearl);
     b.rod([s*.392,.056,-.146],[s*.573,.42,-.192],.043,.022,ink);
     b.egg(s*.573,.42,-.192,.066,.071,.064,mint,6,true);
     const k=kit(joint(body,'pincer'+s,s*.538,-.211,-.223));
     k.rod([0,0,0],[s*.306,.131,-.256],.11,.121,slate);
     k.egg(s*.332,.118,-.38,.227,.231,.255,green);
     k.drum(.335*s,.128,-.596,.126,.095,deep);
     k.drum(.335*s,.128,-.661,.073,.049,mint,true);
     k.ring(.335*s,.128,-.65,.111,.016,pearl,false,10);
     k.drum(.335*s,.128,-.694,.032,.023,pearl,true);
     for(let j=0;j<3;j++)k.box((.515+j*.017)*s,.091+.054*j,-.412,.067,.026,.088,deep);
     k.rod([.464*s,.18,-.465],[.44*s,.537,-.591],.11,.018,pearl);
     k.rod([.236*s,.162,-.465],[.362*s,.448,-.599],.1,.015,pearl);
     k.finish();
   }
   const eggs=kit(joint(body,'nursery',0,.012,.103));
   for(let j=-2;j<=2;j++){
     const x=j*.235,y=.42-.057*Math.abs(j),z=Math.abs(j)*.06;
     eggs.turn(x,y,z,[[-.391,.071],[-.23,.145],[-.177,.156,.155,0,0,pearl],[-.151,.149]],deep,7);
     eggs.egg(x,y,z,.152,.258,.163,j%2?0x29d9ca:0x97ffbc,7,true);
     eggs.box(x,y+.045,z-.151,.081,.104,.031,pearl,true);
     eggs.rod([x,y-.055,z],[x,y-.004,z],.158,.158,deep,8);
     eggs.egg(x,y+.20,z,.086,.049,.102,green,6);
     eggs.rod([x,y+.22,z],[x,y+.251,z],.093,.069,deep,7);
     eggs.box(x,y+.259,z,.064,.017,.066,pearl,true);
     for(const s of sides)eggs.rod([x+.135*s,y-.068,z],[x+.077*s,y+.203,z],.015,.009,deep,4);
   }
   eggs.finish();
   return [-.045,-.712,red,.604];
 }
 function bastion(root,body,b){
   const blue=0x1643ab,azure=0x357ae3;
   legs(root,2,.734,.943,.01,.393,blue,false);
   b.egg(0,-.08,.167,.951,.668,.854,blue,10);
   b.turn(0,0,.12,[[.025,.994,.851],[.146,.999,.86],[.477,.68,.593,0,0,azure],[.563,.413,.41,0,0,blue],[.601,0,0]],gold,8,.38);
   b.shield(0,.016,-.541,.82,.558,.46,slate,steel);
   b.shield(0,.02,-.798,.762,.277,.14,ink);
   b.box(0,.035,-.881,.464,.103,.026,red,true);
   b.drum(0,.607,.123,.173,.113,slate);
   hatch(b,0,.716,.123,.174,brass,cyan);
   for(let j=0;j<8;j++){
     const a=j*PI/4,x=cos(a),z=sin(a);
     b.rod([.376*x,.526,.12+.36*z],[.69*x,.38,.12+.59*z],.057,.043,blue,5);
     b.rod([.376*x,.574,.12+.36*z],[.65*x,.432,.12+.55*z],.024,.024,gold,5);
   }
   for(let j=-2;j<=2;j++)b.box(j*.162,-.042,.983-.011*j*j,.085,.183,.061,ink);
   for(const a of sides)b.box(a*.127,.626,.133,.095,.036,.357,steel);
   for(const s of sides){
     b.shield(s*.773,-.123,-.31,.401,.586,.487,blue,azure);
     b.box(s*.795,-.031,-.561,.241,.072,.051,gold);
     b.rod([s*.605,-.163,-.481],[s*.673,-.134,-.775],.124,.103,ink);
     const k=kit(joint(body,'shield'+s,.044*s,0,-1.005));
     const plate=(z,d,c,e,coords,lit=false)=>k.plate(coords.map(([x,y])=>[s*x,y]),z,d,c,e,.103,lit);
     plate(0,.19,blue,ink,[[0,.06],[.308,.632],[1.016,.646],[1.147,.412],[.971,-.432],[.239,-.942],[0,-.882]]);
     plate(-.094,.083,azure,blue,[[.079,-.066],[.321,.59],[1.016,.561],[.92,-.39],[.239,-.773]]);
     plate(-.14,.05,gold,brass,[[.236,.414],[.306,.647],[1.072,.673],[1.094,.494]]);
     plate(-.129,.051,gold,brass,[[.145,-.888],[.987,-.33],[.959,-.508],[.237,-.946]]);
     plate(-.171,.039,ink,blue,[[.271,.244],[.917,.291],[.802,-.207],[.446,-.486]]);
     k.box(s*.583,-.021,-.203,.109,.561,.024,cyan,true,-s*.548);
     k.box(s*.813,.15,-.204,.096,.181,.023,pearl,true,-s*.548);
     for(const j of [-1,1]){
       k.drum(s*(.624+.271*j),.531,-.169,.038,.047,ink);
       k.drum(s*(.624+.271*j),.531,-.196,.022,.017,pearl);
     }
     for(const y of [-.2,0,.2])k.drum(1.021*s,y,-.114,.047,.046,gold);
     k.finish();
   }
   return [.022,-.921,red,.585];
 }
 function manta(root,body,b){
   b.egg(0,.008,.014,.434,.352,.688,plum);
   b.plate([[-.381,0],[-.185,.324],[0,.448],[.185,.324],[.381,0],[0,-.267]],-.202,.521,violet,ink);
   b.plate([[-.33,.152],[0,.28],[.33,.152],[0,-.241]],-.557,.23,ink,plum);
   b.star(0,.017,-.706,.17,.22,pink);
   b.star(0,.016,-.737,.062,.13,pearl);
   for(const s of sides){
     b.rod([s*.244,-.076,-.442],[s*.461,-.326,-.876],.088,.01,pink,6,true);
     const k=kit(joint(body,'wing'+s,s*.205,0,0));
     // The leading edge has a thick ridge. The swept outer fin tapers to a needle.
     const a=[0,.241,-.44],c=[s*.544,.329,-.182],d=[s*1.097,.189,.52],
       e=[s*.651,-.106,.359],f=[s*.438,-.279,.617],g=[0,-.155,.33],
       h=[s*.446,.055,-.268],i=[s*.37,-.009,.325];
     const path=[a,c,d,e,f,g],coats=[violet,0xba5cf7,plum,violet,0x613abb,plum];
     for(let j=0;j<path.length;j++){
       const l=path[j],r=path[(j+1)%path.length];
       k.tri(h,l,r,coats[j]);k.tri(i,r,l,ink);
     }
     k.rod(a,c,.054,.083,ink,5);k.rod(c,d,.084,.009,slate,5);
     // Articulated wing veins follow the exact swept wing facets.
     const vein=(v,t)=>v.map((q,j)=>q+(h[j]-q)*t);
     for(const v of [a,d,f]){
       k.rod(vein(v,.06),vein(v,.83),.009,.019,0xe580ff,5,true);
       k.egg(...vein(v,.63),.03,.03,.03,cyan,5,true);
     }
     k.rod(c,f,.025,.014,plum,5);
     k.link(c,f,.21,.81,.024,.016,mint,true);
     k.rod([s*.48,.295,-.277],[s*1.08,.189,.463],.044,.018,pink,4,true);
     k.rod([s*.228,.021,-.449],[s*.718,.001,-.036],.038,.011,cyan,4,true);
     for(let j=0;j<3;j++){
       const x=.306+.115*j;
       k.rod([s*x,.229,-.359+j*.033],[s*(x+.064),.129,-.427+j*.076],.031,.016,pink,5,true);
     }
     k.rod(f,[s*.139,-.537,.922],.046,.006,pink,5,true);
     k.finish();
   }
   b.rod([0,.367,-.244],[0,.251,.504],.078,.032,0x47179a,6);
   b.rod([0,.427,-.23],[0,.279,.474],.019,.006,pink,5,true);
   b.ring(0,.018,-.693,.201,.027,pink,true,6);
   const tail=kit(joint(body,'tail',0,0,.387));
   tail.chain([[0,0,0,.123],[0,.255,.358,.073,plum],[.128,.294,.615,.034,pink],[.04,.100,1.11,.01]],slate);
   tail.egg(.04,.119,1.081,.063,.049,.16,pink,6,true);
   tail.finish();
   return [.041,-.759,pink,.813];
 }
 function mortar(root,body,b){
   const scarlet=0xdd3922;
   legs(root,4,.727,1.093,.32,.605,scarlet,true);
   b.shield(0,-.127,.04,1.35,.639,1.187,ink,slate);
   b.shield(0,-.101,-.414,1.579,.424,.596,scarlet,orange);
   b.shield(0,-.157,-.713,.76,.264,.104,black,ink);
   for(const s of sides){
     b.drum(s*.204,-.112,-.774,.077,.032,hot,true);
     b.drum(s*.075,-.18,-.776,.049,.039,orange,true);
     b.shield(.618*s,.148,.041,.328,.553,.903,orange,scarlet);
     for(let j=0;j<3;j++)b.box(.623*s,.111+j*.114,-.418,.221,.064,.029,ink);
     b.rod([.78*s,.196,.532],[.83*s,.579,.599],.09,.091,slate);
     b.rod([.83*s,.579,.599],[.83*s,.638,.599],.091,.083,orange,8,true);
     for(let j=-1;j<=1;j++){
       b.box(.618*s,.418,.052+j*.207,.235,.052,.13,ink);
       b.box(.618*s,.449,.052+j*.207,.182,.015,.066,steel);
       b.box(.618*s,.461,.052+j*.207,.087,.01,.028,hot,true);
     }
     b.drum(.613*s,.107,.502,.101,.134,slate);
     b.drum(.613*s,.107,.572,.074,.045,red,true);
   }
   const k=kit(joint(body,'cannon',0,.187,.163));
   k.drum(0,0,.173,.41,.49,scarlet);
   k.drum(0,0,.426,.343,.062,ink);
   k.drum(0,0,.469,.24,.043,steel);
   for(let j=-1;j<=1;j++)k.box(0,j*.091,.498,.263,.043,.023,orange,true);
   for(const s of sides)k.rod([.375*s,.064,.321],[.311*s,.173,-.644],.046,.023,gold);
   k.drum(0,0,-.189,.318,.881,slate);
   for(let j=0;j<3;j++)k.drum(0,0,-.198-j*.141,.36,.082,j===1?gold:ink);
   k.drum(0,0,-.683,.409,.261,scarlet);
   k.drum(0,0,-.802,.383,.102,brass);
   k.drum(0,0,-.867,.355,.091,ink);
   k.drum(0,0,-.92,.206,.026,black);
   k.ring(0,0,-.928,.268,.044,orange,true,12);
   for(let i=0;i<8;i++){
     const a=i*tau/8,x=cos(a),y=sin(a);
     k.box(x*.351,y*.351,-.867,.143,.126,.136,i%2?steel:orange,false,a);
   }
   k.finish();
   const lens=kit(joint(body.getObjectByName('cannon'),'chamber',0,0,-.955));
   lens.drum(0,0,0,.183,.025,orange,true);
   lens.star(0,0,-.018,.213,.213,hot);
   lens.finish();
   return [-.137,-.807,orange,.68];
 }
 function warden(root,body,b){
   const wine=0x602694;
   b.egg(0,0,0,.506,.666,.513,plum,9);
   b.drum(0,.057,-.306,.484,.28,ink,false,12);
   b.ring(0,.057,-.457,.459,.069,gold,false,12);
   b.ring(0,.057,-.469,.323,.029,pink,true,10);
   b.plate([[-.148,.066],[0,.427],[.148,.066],[0,-.261]],-.503,.195,pink,violet,.27,true);
   b.star(0,.062,-.637,.177,.209,pearl);
   b.plate([[-.206,-.433],[0,-1.04],[.206,-.433],[0,-.521]],-.044,.34,gold,brass);
   b.plate([[-.165,.492],[0,.904],[.165,.492],[0,.389]],-.026,.336,gold,brass);
   b.star(0,.633,-.222,.082,.155,cyan);
   b.drum(0,.069,.454,.326,.208,ink);
   b.drum(0,.069,.563,.275,.049,brass);
   b.drum(0,.069,.604,.218,.061,plum);
   b.star(0,.069,.641,.185,.204,mint,true,6);
   for(let i=0;i<12;i++){
     const a=i*PI/6;
     b.box(cos(a)*.388,.057+sin(a)*.388,-.48,.052,.026,.041,i%3?gold:mint,i%3===0,a);
   }
   for(const s of sides){
     const k=kit(joint(body,'fan'+s,s*.346,.051,.013));
     // Three blades cover the upper sky, equator and lower vanes.
     for(let j=-1;j<=1;j++){
       const a=.699*j,u=j===0?1:.89,X=(x,y)=>[s*(x*u*cos(a)-y*sin(a)),x*u*sin(a)+y*cos(a)];
       const loop=pts=>pts.map(([x,y])=>X(x,y+j*.062));
       k.plate(loop([[0,-.102],[.252,-.162],[.743,-.022],[1.02,.241],[.487,.221],[.073,.137]]),.039,.224,wine,plum);
       k.plate(loop([[.223,.107],[.503,.259],[1.009,.254],[.687,.123]]),-.059,.122,gold,brass);
       k.plate(loop([[.131,.001],[.257,-.061],[.694,.047],[.331,.078]]),-.107,.062,cyan,mint,.16,true);
       k.plate(loop([[.172,-.014],[.239,-.065],[.73,.057],[.403,.041]]),.169,.045,brass,gold);
       k.plate(loop([[.543,.127],[.676,.196],[.934,.232],[.704,.143]]),.185,.017,pink,mint,.12,true);
     }
     k.drum(.163*s,0,-.181,.175,.23,brass);
     k.drum(.163*s,0,-.314,.122,.047,ink);
     k.drum(.163*s,0,-.353,.065,.045,mint,true);
     k.finish();
   }
   const halo=kit(joint(body,'halo',0,.006,.323));
   halo.ring(0,0,0,.907,.054,gold,false,32);
   halo.ring(0,0,.017,.787,.028,pink,true,32);
   for(let i=0;i<8;i++){
     const a=i*tau/8;
     halo.ring(0,0,.015,.971,.024,mint,true,4,a,.061);
     halo.box(cos(a)*.89,sin(a)*.89,-.032,.141,.141,.121,pearl,false,a+.785);
   }
   halo.finish();
   return [.074,-.67,0xf633fa,.888];
 }
 const rigs={racer,hive,bastion,manta,mortar,warden};
 function build(type){
   const root=new T.Group(),body=joint(root,'shell'),shell=kit(body);
   root.userData.lamp=rigs[type](root,body,shell);
   shell.finish();
   return root;
 }
 return function makeSpecialRaider(type,glow){
   if(!cache.has(type))cache.set(type,build(type));
   const root=cache.get(type).clone(),body=root.children[0],parts={},meshList=[];
   root.traverse(o=>{
     if(o.name)parts[o.name]=o;
     if(o.isMesh)meshList.push({o,original:o.material,light:o.material.isMeshBasicMaterial});
   });
   const [y,z,color,d]=root.userData.lamp,eye=glow(body,0,y,z,color,d,.77);
   const muzzle=parts.chamber&&glow(parts.chamber,0,0,-.052,orange,.25,.5);
   const height=sizes[type];
   let prior=-1;
   function update(t,dt,walk=0,pose=0,skill='',frozen=false,wind=false,m={}){
     const invisible=type==='manta'&&m.cloaked&&!frozen;
     const state=frozen?1:wind?2:invisible?3:type==='hive'&&m.sealed?4:0;
     if(prior!==state){
       for(const {o,original,light} of meshList){
         o.material=light?[original,frost,alarm,shimmer,o.parent===parts.nursery?dim:original][state]:state===3?ghost:original;
         o.castShadow=!light&&state!==3;
       }
       eye.material.color.set(frozen?0x8af6ff:wind?orange:color);
       prior=state;
     }
     if(frozen)t=walk=pose=0;
     const brace=wind&&!frozen?1:0,attack=brace?0:pose,air=type==='warden'||type==='manta',
       stride=t*(type==='mortar'?6.9:10.6),lift=air?.092*sin(2.9*t):.038*walk*sin(stride*2)+.014*sin(t*4);
     body.position.set(0,height+lift+.049*brace-.077*attack,.083*brace-.131*attack);
     body.rotation.set(.121*brace-.252*attack-walk*.044,.044*sin(3*t),.028*cos(4*t));
     eye.material.opacity=invisible?.15:frozen?.55:.78;
     eye.scale.setScalar(d*(1+.047*sin(8*t)+.28*brace+.12*attack));
     if(parts.stride0)for(let i=0;i<2;i++){
       const obj=parts['stride'+i],phase=stride+i*PI;
       obj.position.z=.131*cos(phase)*walk;
       obj.rotation.x=-.054*walk*cos(phase);
       obj.position.y=(type==='hive'?.67:type==='mortar'?.727:.734)+.134*Math.max(0,sin(phase))*walk;
     }
     if(type==='racer'){
       const boost=!frozen&&m.boost>0;
       parts.wheel.rotation.x=-t*walk*10;
       parts.jets.visible=boost;parts.jets.scale.z=.88+.12*sin(24*t);
       body.rotation.z+=.19*sin(5.3*t)*walk;
       body.rotation.x+=boost?-.17:0;
     }else if(type==='hive'){
       parts.nursery.scale.y=m.sealed?.17:1+.041*sin(6.5*t);
       for(const s of sides)parts['pincer'+s].rotation.set(.162*sin(4*t+s)-attack*.95,0,s*(.096*sin(4*t)+.246*brace));
     }else if(type==='bastion'){
       for(const s of sides){
         const o=parts['shield'+s],up=m.armor==null||m.armor>0;
         o.position.set(s*(up?.04:.578),up?.018:-.237,up?-1.005:-.371);
         o.rotation.set(up?0:-.527,up?-s*.206:-s*1.098,up?s*.012*sin(4*t):-s*.731);
         o.scale.setScalar(up?1:.74);
       }
     }else if(type==='manta'){
       for(const s of sides)parts['wing'+s].rotation.z=s*(.373*sin(t*5)+.063+.28*brace);
       parts.tail.rotation.y=.53*sin(t*6);
       body.rotation.z=.119*sin(t*3.5);
     }else if(type==='mortar'){
       const charge=frozen?0:Math.max(0,Math.min(1,m.cast||0));
       parts.cannon.rotation.x=.459+.061*sin(t*3.23)+.344*charge;
       parts.cannon.position.z=.163+.128*attack;
       parts.chamber.scale.setScalar(.141+.914*charge);
       muzzle.material.opacity=.35+.48*charge;
       muzzle.scale.setScalar(.36+.925*charge);
     }else if(type==='warden'){
       const link=!frozen&&m.linked;
       parts.halo.rotation.z=t*.74;
       parts.halo.scale.setScalar(1+(link?.111:.018)*(.64+.36*sin(t*6)));
       for(const s of sides){
         const f=parts['fan'+s];
         f.rotation.set(.118*sin(3*t),s*(.251+.113*sin(t*4)),s*(.117*sin(t*4)+(link?.138:0)));
         f.position.x=s*(link?.409:.346);
       }
       eye.material.color.set(frozen?cyan:wind?orange:link?mint:color);
     }
   }
   update(0,0);
   return {root,update};
 };
})();

