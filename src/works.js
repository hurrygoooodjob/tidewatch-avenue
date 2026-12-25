// The cooling coils feed the flywheel. Triggering the EMP arrests both gear trains.
function sceneForge(k){
 const {T,root,box,cyl,rod,ball,glow,sign,anim,rnd,range,pave,span,water}=k;
 const {sin,cos,PI}=Math, sides=[-1,1],tau=PI*2;
 const iron=0x22212f,carbon=0x171722,gun=0x3e4055,steel=0x72768a,brass=0xde8a37,rust=0xa43f25;
 const red=0xff3709,hot=0xff951b,fire=0xffdc6a,cold=0x5cdfff;
 const edge=(s,z)=>s*span(z).w;
 water(-1.35,0xcf2604,0xffc329);
 // Steel plates, inset rivets, interlocking collars and narrow inspection grates.
 pave(-29,24,iron,.69);
 for(const s of sides){
   const strip=(a,b,c,y)=>pave(-29,24,c,.09,s<0?-b:a,s<0?-a:b,y);
   strip(.93,.99,steel,.011);strip(.886,.924,rust,.005);
   strip(.74,.86,carbon,.012);strip(.227,.256,brass,.011);
   for(let i=-28;i<24;i++){
     const z=i+.5,x=edge(s,z);
     pave(i+.025,i+.975,i%3===0?0x475062:0x414354,.15,s<0?-.88:.01,s<0?-.01:.88,.003);
     for(let j=0;j<6;j++){
       const q=i+(j+.5)/6,w=edge(s,q);
       box(w*.8,.017,q,Math.abs(w)*.13,.01,.061,gun);
     }
     for(const f of [.33,.68,.961])cyl(x*f,.012,z+.32,.04,.05,.019,steel);
     if(i%2===0)continue;
     box(x*1.02,-.32,z,.46,.91,.62,gun);
     box(x*1.02,.136,z,.47,.12,.57,iron);
     box(x*1.02,.211,z,.32,.044,.38,hot,true);
     box(x*1.02,.24,z,.077,.043,.42,iron);
     if(i%4===1){
       cyl(x*1.05,-1.23,z,.62,.8,1.9,carbon);
       cyl(x*1.05,-.7,z,.67,.7,.19,rust);
       glow(x*1.01,.24,z,red,1.28,.38);
     }
   }
   for(let z=-27;z<=22;z+=3){
     for(let j=0;j<3;j++)box(s*.38,.014,z+.36*j,.84,.011,.116,j===2?brass:gun,false,0,s*.44);
   }
   for(const z of [-16,-9,2,12,20]){
     const a=edge(s,z-1),b=edge(s,z+1);
     for(let i=0;i<2;i++){
       const h=.27+i*.41;
       rod(a,h,z-1,b,h,z+1,.071,i?brass:gun);
     }
     for(const u of [-1,1])box(edge(s,z+u),.34,z+u,.15,.82,.15,gun);
   }
 }
 // A separate rotating assembly lets the ring lock in place while its core changes state.
 let angle=0;
 const pulse=new T.Group();root.add(pulse);
 anim((t,dt,on)=>{angle+=dt*(on?.064:.284);pulse.visible=!!on});
 function wheel(x,y,z,r,n,speed,main=false){
   const a=new T.Group();a.position.set(x,y,z);root.add(a);
   const part=(u,v,d,w,h,b,c,light,roll)=>box(u*r,v*r,d*r,w*r,h*r,b*r,c,light,0,0,roll,a);
   for(let i=0;i<n;i++){
     const q=i*tau/n,c=cos(q),s=sin(q),pitch=tau/n;
     part(.91*c,.91*s,0,.18,pitch*.96,.18,iron,false,q);
     part(1.055*c,1.055*s,0,.215,pitch*.57,.17,iron,false,q);
     part(1.108*c,1.108*s,.094,.079,pitch*.49,.021,i%3===0?hot:brass,i%3===0,q);
     part(.91*c,.91*s,.091,.159,pitch*.92,.02,steel,false,q);
     part(.85*c,.85*s,.105,.044,pitch*.88,.02,hot,true,q);
     part(.932*c,.932*s,.105,.046,.046,.05,carbon,false,q);
     part(.695*c,.695*s,.008,.117,pitch*.75,.16,rust,false,q);
     part(.67*c,.67*s,.099,.038,pitch*.67,.026,fire,true,q);
     if(i%3===0){
       part(.59*c,.59*s,.02,.65,.094,.14,iron,false,q);
       part(.575*c,.575*s,.1,.54,.022,.014,brass,false,q);
     }
     if(main){
       box(x+.868*r*c,y+.868*r*s,z+.15*r,.12*r,pitch*.85*r,.17,cold,true,0,0,q,pulse);
       box(x+.45*r*c,y+.45*r*s,z+.16*r,.074*r,pitch*.48*r,.19,cold,true,0,0,q,pulse);
     }
   }
   cyl(x,y,z-.17*r,.83*r,.83*r,.18*r,carbon,false,PI/2);
   for(const [u,d,c] of [[.56,-.057,red],[.44,-.023,hot],[.315,.079,iron],[.266,.112,brass],[.21,.137,red],[.15,.161,fire]])
     cyl(x,y,z+d*r,u*r,u*r,.05*r,c,c===fire||c===hot||c===red,PI/2);
   cyl(x,y,z+.212*r,.21*r,.21*r,.12,cold,true,PI/2,0,0,pulse);
   glow(x,y,z+.17*r,hot,1.38*r,.69);glow(x,y,z+.24*r,cold,2.45*r,.94,pulse);
   anim(()=>a.rotation.z=angle*speed);
 }
 wheel(0,6.68,-21.55,3.7,24,-1,true);
 for(const s of sides){
   wheel(s*5.48,4.67,-21.56,1.78,12,2);
   wheel(s*5.85,8.93,-22,1.16,9,2.66);
   box(s*5.5,4,-23.5,4.5,12,2,carbon);
   for(let i=0;i<7;i++)box(s*5.5,1.1+i*.38,-22.44,3.21,.132,.16,i%2?rust:hot,i%2===0);
   box(s*5.5,1.89,-22.29,1.62,3.9,.29,iron);
   for(let i=0;i<3;i++)box(s*5.5,.8+i*.63,-22.1,1.04,.21,.12,fire,true);
   box(s*5.5,10.28,-23.5,5,.45,3,brass);
   // Distant gantries, pressure columns and smoke stacks.
   for(let i=0;i<11;i++){
     const x=s*(i<6?range(17,24):range(4,19)),z=i<6?i*11-28:-30-i%3*4,h=range(9,23);
     cyl(x,h/2-1,z,1.3,2.8,h+2,i%3?gun:rust);
     for(let j=0;j<7;j++)cyl(x,h-.33-j*1.22,z,1.55+j*.11,1.56+j*.11,j%2?.64:.18,j%2?iron:brass);
     cyl(x,h,z,1.57,1.57,.26,red,true);
     rod(x,h*.73,z,x-s*5,h*.73,z,.48,rust);
     rod(x-s*5,h*.73,z,x-s*5,-1.6,z,.48,carbon);
   }
 }
 for(const z of [-26,24]){
   box(0,5.8,z,19,.72,1.4,gun);
   for(let i=-9;i<10;i++)box(i,5.83,z-Math.sign(z)*.71,.48,.46,.04,brass,false,0,0,-.49);
   for(const s of sides)box(s*8.89,1.5,z,1.2,10,2.1,carbon);
 }
 sign(0,4.62,23.45,4.9,1.36,'BLAST   04',hot,PI);
 // Each spillway releases overlapping packets of slag down a stationary white-hot sheet.
 const drops=Array.from({length:9},()=>{
   const fall=new T.Group();root.add(fall);
   return {fall,start:rnd(),speed:range(.53,.86)};
 });
 function furnace(s,x,z,h){
   const r=2.22,x0=x-s*2.92;
   cyl(x,h*.5-1,z,1.93,2.46,h+2,rust);
   for(let i=0;i<5;i++){
     const y=h*(i+.5)/5;
     cyl(x,y,z,r,r,.33,iron);
     cyl(x,y+.2,z,r+.02,r+.02,.055,hot,true);
   }
   for(let j=0;j<12;j++){
     const q=tau*j/12,u=x+2.26*cos(q),v=z+2.26*sin(q);
     box(u,h*.47,v,.24,h*.95,.18,gun,false,0,-q);
     box(u,3.21,v,.27,2.78,.076,red,true,0,-q);
   }
   cyl(x,h,z,1.6,2.44,1.53,iron);
   cyl(x,h+1.25,z,1,1.43,1.54,rust);
   rod(x,h+2,z,x-s*3,h+2,z,.51,brass);
   rod(x-s*3,h+2,z,x-s*3,4.8,z,.51,brass);
   for(let j=0;j<4;j++)cyl(x-s*3,5.29+j*.85,z,.61,.61,.188,iron);
   box(x-s*2.81,4.78,z,1.95,.4,2.18,iron);
   for(const b of sides)box(x-s*2.81,4.32,z+b*.86,1.94,.68,.31,steel);
   box(x0,4.18,z,1.44,.43,1.55,carbon);
   box(x0-s*.65,1.43,z,.27,5.91,1.49,red,true);
   for(let j=0;j<9;j++){
     const v=z+(j-4)*.161,u=x0-s*(.73+rnd()*.18);
     box(u,1.45,v,.17,5.92,.167,j%4?hot:red,true);
     const fall=drops[(j+(s<0?1:3)+(z<-10?4:0))%9].fall;
     box(u-s*.097,0,v,.091,range(.26,1.38),.148,j%3?fire:red,true,0,0,0,fall);
   }
   for(const y of [-.79,1.2,3.75])glow(x0-s*1.08,y,z,red,5.3,.53);
   for(let j=0;j<21;j++)ball(x0-s*range(.6,1.8),range(-1.29,-.95),z+range(-1.5,1.5),.34,.34,.34,j%2?hot:fire,true);
 }
 for(const s of sides){
   furnace(s,s*13,-5+s*.53,10-s*1.8);
   furnace(s,s*13.5,-16.4,11+s);
   // Inclined louvres and a cast brass 'hot surface' pictogram on each front duct.
   const x=s*10.93,z=-2.71+s*.53;
   box(x,2.55,z,1.68,4.7,.45,iron,false,0,-s*.58);
   const fascia=(u,v,w,h,c,d=.26,lit=false)=>box(x+s*(u*.837-d*.548),v,z+u*.548+d*.837,w,h,.081,c,lit,0,-s*.58);
   for(const b of sides)fascia(b*.73,2.55,.063,4.56,brass);
   for(let i=0;i<8;i++){
     fascia(0,.59+i*.299,1.27,.158,gun);
     if(i%3===0)fascia(0,.71+i*.299,.94,.055,hot,.252,true);
   }
   fascia(0,3.86,1.28,1.22,brass);
   fascia(0,3.596,.84,.093,carbon,.32);
   for(const b of [-1,0,1])for(let j=0;j<7;j++)fascia(.25*b+.039*sin(j),3.75+j*.076,.079,.078,carbon,.323);
   for(const b of sides)for(const h of [3.38,4.34])fascia(.55*b,h,.057,.057,0xffedbd,.31);
   // Exposed coolant mains, service ladders, suspended chains.
   for(const z of [-15.3,-5,6,16]){
     const a=s*(z<-9?11.12:10.4);
     box(a,3,z,1,9,1,iron);
     for(let i=0;i<8;i++){
       const h=.45+i*.88;
       box(a,h,z+.46,.88,.49,.19,steel);
       box(a,h,z+.57,.52,.135,.08,i%3?hot:rust,i%3!==0);
       rod(a+s*.55,h,z,a+s*1.67,h,z,.048,brass);
     }
     for(const d of [.55,1.67])rod(a+s*d,0,z,a+s*d,8,z,.078,gun);
     for(const y of [2.7,3.7,6.55]){
       rod(a,y,z,a+s*8,y,z,.24,y>3?brass:rust);
       for(let l=1;l<7;l+=2)rod(a+s*l,y,z,a+s*(l+.18),y,z,.31,iron);
     }
   }
   for(const z of [-13,-3.2,5,14.5]){
     const x=s*(span(z).w+1.3);
     box(x+s*2,7.95,z,5,.45,.65,gun);
     for(let j=0;j<15;j++){
       const y=7.7-j*.31;
       box(x,y,z,j%2?.125:.28,.4,j%2?.26:.08,j%2?steel:iron);
       if(j%2===0)box(x,y,z+.046,.123,.19,.062,carbon);
     }
     box(x,2.99,z,.59,.71,.53,brass);box(x,3.04,z+.28,.59,.179,.034,iron);
     for(let j=0;j<6;j++){
       const q=j*.57;
       box(x+s*(.25-.25*cos(q)),2.66-.25*sin(q),z,.13,.207,.164,steel,false,0,0,s*-q);
     }
   }
   // The furnace bay behind the relay can also be seen when chasing a leak.
   for(let j=0;j<4;j++){
     const x=s*(11.9+j*.72),z=2.6+j*5.62;
     cyl(x,3,z,1.63,2.44,9,rust);
     for(let i=0;i<6;i++)cyl(x,.5+i*1.26,z,2.31,2.33,.24,i%2?iron:hot,i%2===0);
     cyl(x,7.48,z,1.26,2.45,1.78,iron);
   }
 }
 anim(t=>{for(const {fall,start,speed} of drops)fall.position.y=3.68-4.44*((start+t*speed)%1)**1.5});
}

// The landing is deliberately open on either side of the approach. Fliers skim through
// the gap between the lighthouse's rocks and the little trawlers, crossing the rope line.
function sceneMist(k){
 const {T,root,box,cyl,rod,ball,glow,sign,anim,rnd,range,pave,span,water}=k;
 const {sin,cos,PI}=Math,tau=2*PI,sides=[-1,1];
 const tar=0x15283d,slate=0x354663,shale=0x435e70,plank=0x925f4b,rail=0x532f31;
 const coral=0xe03d31,ivory=0xffedbd,rope=0xd6a66d,brass=0xc4853e;
 const lamp=0xffb24d,glint=0xffeb9f,aqua=0x79ffed;
 const edge=(s,z)=>span(z).x+s*span(z).w;
 water(-.61,0x143e51,0x52c3c7);
 function catenary(a,b,sag,col,r=.034,n=10,lights=false,parent=root){
   let last=a;
   for(let j=1;j<=n;j++){
     const f=j/n,p=a.map((v,i)=>v+(b[i]-v)*f);
     p[1]-=sag*4*f*(1-f);
     rod(...last,...p,r,col,false,parent);
     if(lights&&j<n){
       box(p[0],p[1]-.069,p[2],.067,.13,.067,tar,false,0,0,0,parent);
       box(p[0],p[1]-.185,p[2],.166,.17,.166,j%4===1?aqua:lamp,true,0,0,0,parent);
     }
     last=p;
   }
 }
 function belt(x,y,z,r){
   for(let j=0;j<16;j++){
     const a=j*PI/8;
     box(x+cos(a)*r,y+sin(a)*r,z,r*.44,r*.44,r*.44,j%4<2?coral:ivory,false,0,0,a);
   }
   rod(x-r*1.45,y+r*.5,z,x,y+r*1.65,z,.025,rope);
   rod(x,y+r*1.65,z,x+r*1.37,y+r*.48,z,.025,rope);
 }
 function lantern(x,y,z){
   cyl(x,y,z,.208,.18,.45,lamp,true);
   for(const s of sides){
     cyl(x,y+.265*s,z,.23,.23,.09,tar);
     for(const b of sides)box(x+s*.132,y,z+b*.135,.031,.5,.031,brass);
   }
   cyl(x,y+.38,z,.095,.28,.18,brass);glow(x,y,z,0xff8724,2.2,.48);
 }
 // Boards are individual, following the twist of the landing. Random patches imitate pitch.
 const shades=[0x8e5740,0x885440,0xa56a46,0x8b6051,0x815446];
 pave(-28,23,rail,.32);
 for(let i=-70;i<57;i++){
   const z=i*.4,w=span(z+.2).w,c=span(z+.2).x;
   const seam=(rnd()-.5)*1.05;
   for(const s of sides){
     pave(z+.015,z+.39,shades[Math.floor(rnd()*shades.length)],.035,s<0?-1:seam+.004,s<0?seam-.004:1,.01);
     for(const f of [.79,.91])cyl(c+s*w*f,.014,z+.2,.034,.034,.013,slate);
     box(c+w*range(.19,.6)*s,.017,z+range(.071,.28),range(.26,.85),.005,.023,i%3?plank:rail);
   }
 }
 for(const s of sides){
   const left=s<0?-1:.94,right=s<0?-.94:1;
   pave(-28,23,plank,.4,left,right,.019);
   let last=null;
   for(let z=-27;z<23;z+=2.7){
     const h=(z<-5&&z>-12)?.15:.72,x=edge(s,z);
     cyl(x,-.55,z,.136,.173,1.1+2*h,rail);
     cyl(x,h,z,.17,.17,.13,plank);
     for(let i=1;i<=3;i++)cyl(x,h-i*.061,z,.16,.16,.049,rope);
     const end=[x,h-.12,z];
     if(last&&h>.2&&last[1]>.2)catenary(last,end,.18,rope,.036,6);
     last=end;
   }
   for(const z of [-21,-13.4,-4.9,2,10.5,18.4]){
     const x=edge(s,z)+s*.28;
     cyl(x,.19,z,.146,.216,2.63,rail);
     for(let i=0;i<3;i++)cyl(x,1.2+i*.068,z,.195,.195,.061,rope);
     lantern(x,1.785,z);
     if(z>3||z<-13)belt(x,.589,z+.19,.316);
   }
   // Small crate stacks on side spurs. No clutter on the combat deck.
   for(const z of [-24,-16.4,.3,6.9,15.8]){
     if(s<0&&z===-16.4)continue;
     const x=edge(s,z)+s*1.38;
     for(let i=-3;i<=3;i++)box(x,-.16,z+i*.37,3.31,.272,.35,plank);
     for(let i=0;i<3;i++){
       const u=x+s*(i===2?.3:i*.95-.46),y=i===2?1.25:.387;
       box(u,y,z,.87,.82,.83,plank);
       for(const b of sides){
         box(u+b*.37,y,z,.083,.86,.91,rope);
         box(u,y+.36*b,z,.9,.086,.89,rail);
         box(u,y,z+.43*b,1,.087,.056,rope,false,0,0,.75);
       }
     }
     if(z>0)belt(x-.24*s,.79,z+.57,.316);
   }
 }
 // Fluted Fresnel lantern above a painted masonry daymark.
 const lx=-10.8,lz=-16.48;
 for(let i=0;i<26;i++){
   const a=i*.39,r=range(.4,2.9),h=range(.7,1.74);
   ball(lx+r*cos(a),-.26,lz+r*sin(a),1.61,h,1.56,i%3?slate:shale);
 }
 cyl(lx,.41,lz,1.63,1.85,1.32,slate);
 cyl(lx,1.1,lz,1.69,1.69,.23,tar);
 for(let i=0;i<5;i++){
   const y=1.762+i*1.12,r=1.595-.095*i;
   cyl(lx,y,lz,r-.095,r,1.12,i%2?coral:ivory);
   for(const j of [-1,0,1]){
     const a=j*.94+(i%2?.47:0),c=cos(a),s=sin(a);
     box(lx+s*(r-.042),y,lz+c*(r-.042),.4,.66,.14,tar,false,0,a);
     box(lx+s*(r+.034),y,lz+c*(r+.034),.237,.468,.035,i%2?lamp:glint,true,0,a);
   }
 }
 for(const [y,r,h,c] of [[6.827,1.449,.246,tar],[7.038,1.666,.2,coral],[7.24,1.05,.32,tar],[7.943,.78,1.11,glint],[8.61,1.14,.24,tar]]){
   cyl(lx,y,lz,r,r,h,c,c===glint);
 }
 cyl(lx,9.013,lz,.129,1.22,.645,coral);
 cyl(lx,9.7,lz,.035,.069,.84,brass);
 ball(lx,9.98,lz,.28,.28,.28,lamp,true);
 for(let j=0;j<16;j++){
   const a=j*tau/16,b=(j+1)*tau/16;
   rod(lx+1.58*cos(a),7.784,lz+1.58*sin(a),lx+1.58*cos(b),7.784,lz+1.58*sin(b),.035,ivory);
   cyl(lx+1.58*cos(a),7.43,lz+1.58*sin(a),.025,.025,.7,ivory);
   if(!(j%2))cyl(lx+.89*cos(a),7.886,lz+.89*sin(a),.063,.063,1.22,tar);
 }
 glow(lx,7.98,lz+.88,0xffb35b,6,.76);
 const beacon=new T.Group();root.add(beacon);beacon.position.set(lx,7.95,lz);
 // Soft, truncated cones. Fade at the tips to avoid a visible cap crossing the water.
 const beamMat=new T.ShaderMaterial({
   uniforms:{power:{value:.54}},
   vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec2 v;uniform float power;void main(){float f=pow(v.y,1.72)*smoothstep(.02,.61,v.y);gl_FragColor=vec4(1.,.72,.34,f*power);}',
   blending:T.AdditiveBlending,transparent:true,depthWrite:false
 });
 for(const s of sides){
   const beam=new T.Mesh(new T.CylinderGeometry(.33,3.51,31,24,1,true),beamMat);
   beam.rotation.z=s*PI/2;beam.position.x=s*15.5;beacon.add(beam);
 }
 let blend=0;
 anim((t,dt,on)=>{
   blend+=(+!!on-blend)*(1-Math.exp(-dt*5));
   beacon.rotation.order='YXZ';
   beacon.rotation.y=(-.37+.56*sin(t*.59))*(1-blend)+blend*(-1.26+.113*sin(t*2.8));
   beacon.rotation.z=-.091-.35*blend;beamMat.uniforms.power.value=.38+.25*blend;
 });
 // Trawlers share rigid motion with their tackle, navigation lights and life rings.
 function trawler(x,z,paint,yaw,size){
   const hull=new T.Group();root.add(hull);hull.scale.setScalar(size);hull.position.set(x,-.55,z);
   const block=(u,v,d,w,h,b,c,l=false,rx=0)=>box(u,v,d,w,h,b,c,l,rx,0,0,hull);
   for(let i=0;i<11;i++){
     const d=i*.49-2.45,w=2.31-.035*(i-4)**2,up=i>7?(i-7)*.07:0;
     block(0,.04+up,d,w,.79,.49,paint);
     block(0,.354+up,d,w+.092,.144,.49,ivory);
     block(0,.495+up,d,w+.167,.133,.49,tar);
   }
   block(0,1.03,-.47,1.74,.96,1.7,ivory);
   block(0,1.57,-.47,1.93,.16,1.94,paint);
   block(0,1.218,.39,1.54,.483,.061,lamp,true);
   for(const s of sides){
     block(s*.893,1.198,-.47,.055,.43,1.38,lamp,true);
     block(s*.919,1.198,-.47,.06,.515,.088,tar);
     block(s*.39,1.19,.45,.067,.632,.12,tar);
     block(s*.88,1.72,-.48,.17,.14,.19,s>0?aqua:coral,true);
     catenary([0,3.69,-.36],[s*.61,.89,1.61],.26,rail,.024,7,true,hull);
     catenary([0,3.89,-.36],[s*.82,1.08,-2.31],.23,tar,.019,5,false,hull);
   }
   block(0,2.81,-.36,.089,2.31,.106,rope);
   block(0,3.23,-.36,1.85,.086,.095,rope);
   block(.42,3.78,-.36,.71,.37,.06,paint);
   // Net hauled up under the boom. Keep floats above the bulwark as the boat rolls.
   rod(0,3.21,-.36,0,3.21,-2.55,.048,rope,false,hull);
   for(let i=0;i<7;i++){
     const d=-.49-.321*i;
     rod(0,3.2,d,0,2.53-.07*i,d+.41,.014,rope,false,hull);
     rod(0,3.2,d+.22,0,2.49-.07*i,d-.1,.014,rope,false,hull);
     block(.01,2.49-.07*i,d,.063,.092,.135,i%2?ivory:coral);
   }
   for(let j=0;j<5;j++)rod(0,3.13-j*.12,-.43,0,3.13-j*.18,-2.49,.012,rope,false,hull);
   block(-.54,2,-1,.35,.9,.39,tar);
   block(-.54,2.31,-1,.381,.17,.41,coral);
   glow(0,1.24,.55,lamp,1.93,.31,hull);
   anim(t=>{
     hull.position.y=-.536+.061*sin(t*1.66+z);
     hull.rotation.set(.035*cos(t*.99+x),yaw,.055*sin(t*1.3-z));
   });
 }
 trawler(12.55,-14.49,0xbc3d2e,-1.19,1.59);
 trawler(-11.69,-2.79,0x228694,.98,1.1);
 trawler(-12.66,9.78,0x972b26,-.92,1.54);
 trawler(12.27,6.28,0x1b899b,1.68,1);
 // Crooked fishing cottages built into the sloping quay.
 function cottage(x,y,z,w,h,wall,roof){
   box(x,y+h*.5,z,w,h,w,wall);
   const e=y+h;
   for(let j=0;j<4;j++)box(x,e+(.05+.084*j)*w,z,w*(.9-.24*j),w*.115,w*.98,wall);
   for(const s of sides){
     box(x+w*.25*s,e+.151*w,z,w*.716,.26,w*1.12,roof,false,0,0,-s*.57);
     box(x+s*w*.392,e+.51*w,z-.52,.388,.85,.435,shale);
     for(let j=0;j<2;j++){
       const p=x+s*w*.239,q=e-.754-j*1.38;
       if(q<y+.26)break;
       const hue=rnd()>.22?(j?lamp:glint):tar;
       box(p,q,z+w*.5,.679,.89,.12,tar);
       box(p,q,z+w*.51+.058,.518,.698,.097,hue,true);
       box(p,q,z+w*.51+.138,.06,.74,.05,rail);
       box(p,q,z+w*.51+.138,.57,.05,.05,rail);
       box(x-Math.sign(x)*w*.51,q,z+s*w*.236,.092,.7,.488,hue,true);
     }
   }
   box(x,e+.363*w,z,.224,.203,w*1.15,roof);
   box(x,e-.12,z,w*1.015,.197,w*1.015,ivory);
 }
 for(const s of sides){
   for(let i=0;i<10;i++){
     const z=-28+6*i,x=s*range(15,19),y=range(.2,1.3);
     for(let j=0;j<2;j++){
       const u=x+s*j*5,b=y+j*3,d=z+j*1.82;
       box(u,b*.5-.76,d,6,b+1.36,6.12,j?shale:slate);
       cottage(u,b,d,range(3.31,4.73),range(2.46,5.53),[0x376878,0xae5641,0x627185][i%3],j?tar:0x923737);
     }
     for(let j=0;j<4;j++)ball(x-s*range(2.8,4.26),-.13,z+range(-2.7,2.7),2.65,range(1.36,2.55),2.92,j%2?shale:slate);
   }
   for(const u of [9,13]){
     const x=s*u;
     box(x,-.34,-24,4.26,2.66,5.12,slate);
     cottage(x,.92,-24,3.72,u===9?3.16:4.87,u===9?0x8f3632:0x375565,tar);
     box(x,-.42,24,5,2.2,5.1,shale);
     cottage(x,.42,24,3.804,4.73,0x7e4144,slate);
   }
   for(let i=0;i<29;i++){
     const x=s*range(19,37),z=range(-41,35),y=range(4,14);
     ball(x,0,z,range(8,18),y*1.8,range(9,18),i%2?slate:tar);
     for(let j=0;j<3;j++){
       const u=x+range(-3,3),v=z+range(-3,3);
       for(let l=0;l<3;l++)cyl(u,y+l*.78-.29,v,0,1.76-l*.29,3.24,0x14373e);
     }
   }
   for(let i=0;i<6;i++){
     const x=s*range(10.5,13),z=-19+i*7.7;
     if(z>-13&&z<-5.5)continue;
     const bob=new T.Group();root.add(bob);bob.position.set(x,-.54,z);
     for(const [y,r,c] of [[0,.32,coral],[.22,.24,ivory],[.43,.24,coral],[.67,.1,aqua]])
       box(0,y,0,r*2,.21,r*2,c,c===aqua,0,0,0,bob);
     anim(t=>{bob.position.y=-.532+.088*cos(x+t*2.213);bob.rotation.z=.15*sin(z+t*2.36)});
   }
 }
 // Lantern chains frame the skyline and lead back to the relay at the far end.
 for(const z of [-22,14.5]){
   for(const s of sides)cyl(10.14*s,2.59,z,.126,.223,6.7,rail);
   catenary([-10.14,5.35,z],[10.14,5.35,z],1.7,tar,.032,21,true);
 }
 sign(5.02,4.14,-21.9,3.52,.99,'PIER   05',aqua);
}
