// The airstrip was cut across an old ski station. Its beacons share the flak battery's circuit.
function sceneSnow(k){
 const {T,root,box,cyl,rod,ball,glow,sign,anim,rnd,range,pave,span}=k;
 const {PI,sin,cos}=Math,ends=[-1,1],ink=0x1a2847,coal=0x344a66,steel=0x6f849f,ice=0xb1d4eb,
  snow=0xe4f5ff,red=0xee3921,orange=0xff782b,glass=0x17507a,gold=0xffbc3a,blue=0x56eaff;
 function pivot(x,y,z,parent=root){
   const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;
 }
 // Contiguous facets cross the snow line at different heights on the sunlit and shaded ridges.
 const facets=[],tones=[],tint=new T.Color();
 function face(a,b,c,color){
   facets.push(...a,...b,...c);tint.set(color);
   for(let j=0;j<3;j++)tones.push(tint.r,tint.g,tint.b);
 }
 function crag(x,z,r,h){
   const tip=[x+range(-.36,.36)*r,h,z+range(-.2,.2)*r],rim=[],foot=[];
   for(let i=0;i<10;i++){
     const a=PI*.2*i,d=range(.69,1.26)*r,f=range(.25,.62);
     const p=[x+cos(a)*d,-2,z+sin(a)*d];
     foot.push(p);
     rim.push([p[0]+f*(tip[0]-p[0]),h*(f+.05),p[2]+f*(tip[2]-p[2])]);
   }
   for(let i=0;i<10;i++){
     const j=(i+1)%10,l=cos(i*.2*PI);
     face(rim[i],tip,rim[j],l<-.1?0xffe5e3:i%2?ice:0x8ca2c0);
     face(foot[i],rim[i],rim[j],l<0?0x94a8c1:0x5d728c);
     face(foot[i],rim[j],foot[j],i%3?0x6c819f:0x475779);
   }
 }
 for(const s of ends){
   for(let z=-38;z<44;z+=9)crag(s*range(23,32),z,range(8,14),range(8,23));
   for(let x=-18;x<=18;x+=8)crag(x,range(32,40)*s,range(7,13),range(9,17));
 }
 crag(3,-33,10,15.3);crag(-5,-31,9,10.7);
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(facets,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(tones,3));geo.computeVertexNormals();
 root.add(new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide})));

 box(0,-.57,0,84,1,86,ice);
 function pine(x,z,h){
   cyl(x,h*.16,z,h*.046,h*.06,h*.4,coal);
   for(let i=0;i<3;i++){
     let r=h*(.243-i*.042),y=h*(.38+i*.198);
     cyl(x,y,z,.008,r,h*.43,0x164456);
     cyl(x,y+.062*h,z,.008,.96*r,h*.38,i? snow:ice);
   }
 }
 for(const s of ends){
   for(let j=0;j<60;j++){
     const x=s*range(11.5,23.5),z=range(-30,31);
     if(s>0&&z<-4&&z>-22||s<0&&z<-8&&z>-17||s<0&&z>7&&z<19)continue;
     pine(x,z,range(2.2,6.4));
   }
   for(let j=0;j<27;j++)pine(range(-13,13),s*range(24,30),range(1.6,5.7));
   for(let z=-23;z<22;z+=.62){
     const x=s*(span(z).w+range(1.26,2.9)),h=range(.38,1.46);
     ball(x,.04,z,range(1.7,2.65),h,range(1.4,2.96),rnd()<.33?ice:snow);
   }
   for(const z of [-20,-2,4,6,20])pine(s*(span(z).w+range(2.8,4.3)+(s===1&&z===-2?1.94:0)),z,range(2,4.5));
 }
 // Melted central strip, banks of ploughed snow and inset approach lights.
 pave(-27,24,0xb8d3ec,.4);
 pave(-26,23,0x506684,.04,-.76,.76,.003);
 for(const s of ends){
   const stripe=(a,b,c,h)=>pave(-26,23,c,.015,s===1?a:-b,s===1?b:-a,h);
   stripe(.694,.719,snow,.007);stripe(.754,.771,gold,.008);
   stripe(.345,.356,coal,.006);stripe(.26,.265,coal,.007);
   for(let i=-26;i<23;i+=2){
     const w=span(i).w;
     box(s*(w+.04),.132,i,.29,.31,.31,coal);
     box(s*(w+.04),.34,i,.2,.12,.2,i%6?blue:gold,true);
     if(i%6===0)glow(s*(w+.04),.42,i,orange,1.44,.73);
     box(s*(w*.62),.01,i,.11,.013,.14,blue,true);
     for(let j=0;j<6;j++){
       const z=i+rnd(),x=s*range(.47,.75)*span(z).w;
       box(x,.013,z,range(.05,.27),.006,range(.19,.86),rnd()>.4?0x8699ac:0xa5bfd8);
     }
   }
   for(const z of [-18,-6.9,2.9,11])for(let i=1;i<5;i++)box(s*(.46+i*.42),.014,z,.23,.009,1.6,snow);
 }
 for(let z=-24;z<=23;z+=3)box(0,.013,z,.16,.016,1.57,snow);
 // Terminal tower. Octagonal window mullions wrap all the way around the glazed lookout.
 {
   const X=-11.6,Z=-14.4;
   const drum=(y,h,a,b,c,l=false)=>cyl(X,y,Z,a,b,h,c,l);
   drum(1.95,4,1.22,1.61,snow);drum(1.6,.57,1.5,1.54,red);
   drum(3.4,.46,1.44,1.5,red);drum(4.07,.7,2.44,1.26,coal);
   drum(4.47,.18,2.64,2.64,red);drum(4.62,.103,2.52,2.52,gold,true);
   drum(5.22,1.14,2.28,1.89,glass);drum(5.83,.19,2.57,2.62,ink);
   drum(6,.22,2.25,2.66,snow);drum(6.28,.42,.56,1.39,steel);
   for(let j=0;j<12;j++){
     const a=j*PI/6,dx=sin(a),dz=cos(a);
     rod(X+dx*1.9,4.6,Z+dz*1.9,X+dx*2.34,5.82,Z+dz*2.34,.072,ice);
     rod(X+dx*2.52,4.56,Z+dz*2.52,X+dx*2.52,4.94,Z+dz*2.52,.029,coal);
     box(X+dx*2.16,5.36,Z+dz*2.16,.61,.11,.087,j%3?blue:gold,true,0,a);
   }
   sign(X+.29,3.31,Z+1.58,2.49,.78,'ALP 06',0xffbb47);
   for(let i=0;i<6;i++){
     cyl(X-1.55,6.25+.32*i,Z,.064,.064,.32,i%2?red:snow);
   }
   glow(X-1.55,8.07,Z,red,2,.84);
   const turn=pivot(X,6.9,Z),dish=pivot(0,0,0,turn);
   dish.rotation.x=-.36;
   cyl(0,0,-.17,1.34,.32,.54,snow,false,PI/2,0,0,dish);
   cyl(0,0,.15,1.22,1.36,.12,red,false,PI/2,0,0,dish);
   for(let i=0;i<4;i++)rod(cos(i*PI/2),sin(i*PI/2),.19,0,0,1.1,.042,coal,false,dish);
   ball(0,0,1.12,.26,.26,.31,gold,true,dish);
   anim((t,dt,on)=>turn.rotation.y=.46+1.94*sin(t*.62)+(on?.41*sin(t*3):0));
 }
 // Hangars are open at each end and stand clear of both diagonal approaches.
 function hangar(x,z,label){
   for(const s of ends){
     box(x+4.61*s,2.17,z,.44,4.34,8.32,coal);
     box(x+2.37*s,4.82,z,5.08,.36,8.78,snow,false,0,0,-s*.249);
     box(x+2.37*s,4.62,z+4.34,5.17,.32,.24,red,false,0,0,-s*.249);
     for(let i=-4;i<=4;i++){
       box(x+4.87*s,2.14,z+i,.17,4.26,.084,ice);
       box(x+4.98*s,3.48,z+i,.043,.31,.74,gold,true);
     }
     for(let i=0;i<6;i++)box(x+(4.28-i*.26)*s,1.96,z+4.04,.22,4.08,.27,i%2?red:orange);
   }
   box(x,2.01,z-4.16,9.6,4.02,.37,ink);
   box(x,4.17,z+4.2,9.4,.32,.32,steel);
   box(x,3.98,z+4.22,5,.06,.36,gold,true);
   sign(x,4.63,z+4.61,3.3,.99,label,blue);
 }
 hangar(14.3,-16.2,'AIR 06');
 hangar(-14.3,11.8,'RESCUE');
 // Ski-equipped twin prop, with a flame-orange cowling and propeller tips.
 {
   const x=13.45,z=-10.52;
   cyl(x,1.59,z,.71,.39,5.88,snow,false,PI/2);
   cyl(x,1.59,z+3.13,.42,.74,.66,orange,false,PI/2);
   cyl(x,1.59,z+3.57,.23,.42,.32,coal,false,PI/2);
   box(x,2.18,z+1.51,1.13,.72,1.68,glass,false,.18);
   box(x,2.62,z+1.33,1.31,.13,1.59,red);
   box(x,1.49,z+.48,8.32,.21,1.41,red);
   box(x,1.95,z-2.41,3.41,.18,.91,red);
   box(x,2.56,z-2.45,.24,1.97,1.12,orange,false,-.39);
   for(const s of ends){
     const a=x+1.84*s;
     box(x+3.84*s,1.53,z+.48,.38,.33,1.48,snow);
     cyl(a,1.62,z+1.1,.5,.41,2.28,orange,false,PI/2);
     cyl(a,1.62,z+2.22,.44,.51,.12,coal,false,PI/2);
     for(let i=0;i<2;i++)rod(x+.29*s,1.5,z+i*1.62,a,.13,z+i*1.66,.061,ink);
     box(a,.15,z+1,.35,.18,3,ink);
     const rotor=pivot(a,1.62,z+2.4);
     for(let i=0;i<3;i++){
       const angle=i*PI*2/3;
       box(-sin(angle)*.57,cos(angle)*.57,0,.14,1.14,.096,ink,false,0,0,angle,rotor);
       box(-sin(angle)*1.12,cos(angle)*1.12,0,.145,.19,.099,gold,false,0,0,angle,rotor);
     }
     ball(a,1.62,z+2.41,.38,.38,.48,red);
     anim(t=>rotor.rotation.z=t*6*s);
   }
 }
 // A circulating gondola traces the same sag as the cable between the red pylons.
 const rope=x=>6.48+.0081*x*x;
 for(const s of ends){
   const x=s*12,z=-22;
   for(const j of ends){
     rod(x+j*.83,0,z,x+j*.22,rope(x),z,.122,coal);
     for(let i=0;i<6;i++)rod(x+j*(.8-i*.1),i*1.2,z,x-j*(.7-i*.1),i*1.2+1.2,z,.067,red);
   }
   box(x,rope(x),z,.84,.32,3.49,red);
   for(let i=-23;i<23;i++)rod(i,rope(i),z+s*1.22,i+1,rope(i+1),z+s*1.22,.045,ink);
   const gondola=pivot(0,0,z+s*1.22);
   const cab=(y,w,h,d,c,l=false)=>box(0,y,0,w,h,d,c,l,0,0,0,gondola);
   cab(-.62,.086,1.28,.15,ink);cab(-1.08,2.36,.18,1.51,snow);
   cab(-1.61,2.22,.99,1.39,glass);cab(-2.2,2.28,.67,1.42,red);cab(-2.09,2.3,.11,1.44,snow);
   for(let i=-1;i<=1;i++)box(i,-1.58,0,.1,.91,1.45,red,false,0,0,0,gondola);
   anim(t=>{
     const a=s*((t*1.54+(s>0?17:14))%46-23);
     gondola.position.set(a,rope(a),z+s*1.22);gondola.rotation.z=.0162*a+.036*sin(t*2);
   });
 }
 // High-visibility windsocks and snowploughs.
 for(const s of ends){
   const x=s*(s>0?10.88:11.31),z=s>0?-5.31:5.8;
   cyl(x,1.68,z,.05,.071,3.38,ink);
   const sock=pivot(x,3.3,z);
   for(let i=0;i<6;i++)cyl(.18+i*.35,0,0,.3-i*.026,.28-i*.026,.35,i%2?snow:red,false,0,0,PI/2,sock);
   anim(t=>{sock.rotation.z=-.22+.08*sin(t*3.66);sock.rotation.y=.17*sin(t*2.17)});
 }
 for(const [x,z] of [[-10.58,-6.2],[10.42,10.1]]){
   box(x,.75,z,2.32,1.09,3.18,orange);box(x,1.62,z,2.08,1.07,1.75,glass);
   box(x,2.21,z,2.35,.2,1.92,red);
   box(x,2.35,z,2.07,.09,1.74,snow);box(x,1.66,z+.88,.1,.99,.12,coal);box(x,2.37,z,.92,.17,.31,gold,true);
   box(x,.39,z+1.98,3.11,.78,.14,red,false,-.22);
   for(const s of ends){
     box(x+.83*s,1.05,z+1.65,.43,.3,.12,gold,true);
     for(let i=0;i<3;i++)box(x+s*(.36+i*.44),.4,z+2.09,.18,.65,.032,gold,false,-.22,0,.47*s);
     for(const j of ends)cyl(x+s*1.1,.46,z+j,.48,.48,.48,ink,false,0,0,PI/2);
   }
 }
 const markers=pivot(0,0,0);
 for(let z=-25;z<21;z+=4)for(const s of ends)
   box(s*.36,.022,z,.59,.01,.12,blue,true,0,s*.45,0,markers);
 anim((t,dt,on)=>{markers.visible=on;markers.position.z=-(t*9)%4});
}

// The penstocks converge on one illuminated turbine. Cut the links and its rotor spins up.
function sceneStorm(k){
 const {T,root,box,cyl,rod,ball,glow,sign,anim,rnd,range,pave,span,water}=k;
 const {PI,sin,cos}=Math,sides=[-1,1],steel=0x52618f,concrete=0x726990,iron=0x292848,
  ink=0x181831,blue=0x4ed8ff,foam=0xcbffff,violet=0xbb65ff,pink=0xff51d2,red=0xff344d,
  amber=0xffaa35,gold=0xffd173,paint=0xfb7734;
 water(-6.98,0x071234,0x2996d7);
 // Recessed channels split around the two wide areas. Service ports and wet steel grating.
 pave(-26,23,iron,1.25);
 for(const s of sides){
   function stripe(a,b,c,y,l=false){pave(-26,23,c,.012,s>0?a:-b,s>0?b:-a,y,l)}
   stripe(.032,.672,steel,.004);stripe(.717,.93,0x45538a,.004);stripe(.935,.98,paint,.005);
   stripe(.693,.701,violet,.006,true);stripe(.092,.106,iron,.009);
   for(let i=-25;i<23;i++){
     const a=s*span(i).w,b=s*span(i+1).w;
     if(!(i%2)){
       box(a,.264,i,.17,.622,.16,steel);
       box(a,.584,i,.151,.085,.15,amber,true);
       box(a*.838,.014,i,.195,.012,.19,iron);
       box(a*.838,.021,i,.075,.006,.1,gold,true);
     }
     if(!(i%4)){
       if(!sluice(i))box(0,.008,i,Math.abs(a)*1.93,.006,.055,ink);
       for(let j=0;j<4;j++)box(a*.81,.016,i+.44+j*.16,.37,.01,.084,amber,false,0,-s*.47);
     }
     rod(a,.42,i,b,.42,i+1,.044,steel);
     rod(a,-.88,i,b,-.88,i+1,.088,blue,true);
     rod(a,-.56,i,b,-.56,i+1,.23,iron);
     if(i%2===0)rod(a,.17,i,b,.17,i+1,.035,pink,true);
     for(let j=0;j<6;j++){
       const z=i+rnd();
       box(s*Math.max(sluice(z)+.34,span(z).w*range(.18,.68)),.014,z,.026,.006,range(.09,.66),j%2?0x6b6293:0x4d749a);
     }
   }
   for(const z of [-18,-11,-1,7,16]){
     const x=s*(span(z).w-.8);
     box(x,-3.67,z,1.57,7.28,1.78,concrete);
     box(x,-1.71,z,1.97,.43,2.21,iron);
     rod(x,-3.6,z,x*1.25,-1,z,.24,steel);
     glow(x,-1.47,z,blue,4,.5);
   }
 }
 for(const z of [-20,-16,-12,-8,-4,0,4,8,12,16,20]){
   if(z>=-16&&z<=-6)continue;
   for(let i=-3;i<=3;i++)box(0,.014,z+.26*i,.36,.015,.18,ink);
   for(const s of sides)box(s*.45,.019,z,.42,.009,.068,violet,true,0,.51*s);
 }

 // The central floodgate physically splits the road. The coils briefly spin up the spillway.
 const jets=new T.Group();root.add(jets);jets.position.set(0,-1.73,-11);
 cyl(0,-3.4,-11,1.88,1.79,3.1,ink);cyl(0,-1.89,-11,1.81,1.81,.08,blue,true);
 for(let i=0;i<12;i++){
   const a=i*PI/6;box(1.08*cos(a),.18,1.08*sin(a),1.34,.29,.53,iron,false,0,-a+.4,.2,jets);
   box(1.2*cos(a),.33,1.2*sin(a),1,.12,.11,foam,true,0,-a+.4,.15,jets);
 }
 cyl(0,-1.4,-11,.41,.66,.6,steel);glow(0,-1.14,-11,blue,6,.8);
 for(const s of sides)for(let z=-16;z< -6;z+=.5){
   const a=s*sluice(z),b=s*sluice(z+.5);
   rod(a,.05,z,b,.05,z+.5,.079,amber,true);rod(a,-.37,z,b,-.37,z+.5,.12,steel);
   if(z%1===0){box(a,.2,z,.13,.5,.17,iron);box(a,.49,z,.14,.12,.2,blue,true)}
 }
 anim((t,dt,on)=>{jets.rotation.y+=dt*(on?6:1.34)});
 // Three separate banks of generators bracket the open canyon, leaving space above for the lightning.
 for(const s of sides){
   for(let z=-32;z<34;z+=1.87){
     const x=s*range(21,29),h=range(6,21);
     cyl(x,h*.5-8,z,range(1.2,2.1),3.8,h,iron);
   }
   for(let x=-24;x<27;x+=1.53){
     const z=s*range(33,47),h=range(10,28);
     cyl(x,h*.5-8,z,range(2.3,3.6),5.6,h,0x24233d);
   }
   for(const z of [-14,1,17]){
     const x=s*16,h=z===1?5:8;
     box(x,(h-7.2)/2,z,7,h+7.2,9,0x444469);
     box(x,h-.24,z,7.62,.51,9.81,iron);
     box(x,h-.57,z,7.55,.13,9.56,blue,true);
     for(let j=-4;j<=4;j++){
       for(let i=0;i<3;i++)box(x-s*3.54,h-1.3-i*.74,z+j,.12,.3,.63,rnd()>.35?gold:ink,true);
       box(x-s*3.58,h-5,z+j,.23,3.32,.18,iron);
     }
     for(let j=-2;j<=2;j++){
       box(x+j,h-1.71,z+4.52,.56,1.39,.09,j?amber:ink,true);
       box(x+j,h-5.79,z+4.61,.21,5.64,.22,ink);
     }
     cyl(x,h+1.04,z,1.74,2.22,2.22,steel);cyl(x,h+2.25,z,1.82,1.75,.18,violet,true);
     for(const dx of sides){
       const ax=x+dx*1.9;
       cyl(ax,h+1.68,z-2.84,.36,.71,3.44,concrete);
       cyl(ax,h+3.46,z-2.84,.52,.52,.23,red,true);
     }
     // Penstocks descend from the service building into the lower reservoir.
     for(const dz of [-2.2,0,2.2]){
       const a=x-s*3.64,b=x-s*5.4;
       rod(a,.32,z+dz,b,-.52,z+dz,.75,steel);
       cyl(b,-3.71,z+dz,.75,.75,6.38,steel);
       ball(b,-.54,z+dz,1.62,1.62,1.62,steel);
       for(let j=0;j<3;j++)cyl(b,-1.15-j*2.1,z+dz,.84,.84,.21,j?iron:violet,!j);
     }
   }
 }
 // Sawtooth hydroelectric powerhouse, twin spillways and reversing lights.
 for(const s of sides){
   box(0,1.3,24*s,44,16.6,3.4,0x383554);
   box(0,9.42,24*s,45,.43,3.92,steel);
   box(0,9.17,24*s,45,.084,3.79,violet,true);
   for(let i=-22;i<=22;i+=2){
     box(i,9.95,s*22.37,.09,.82,.09,iron);
     if(!(i%4))box(i,10.41,s*22.37,.14,.19,.12,red,true);
   }
   box(0,10.26,s*22.37,44,.08,.09,iron);
   for(const j of sides){
     for(let a=4;a<22;a+=6){
       const x=j*a;
       box(x,1.13,s*22.06,1.31,16.64,1.26,concrete);
       box(x,8.1,s*21.38,1.82,2.41,.57,iron);
       for(let m=0;m<3;m++)box(x,8.15+m*.39,s*21.04,1.21,.086,.15,gold,true);
       box(x,3.1,s*21.43,.22,7.59,.16,blue,true);
     }
     box(j*7,7.32,s*22.02,5.35,.79,1.48,steel);
     box(j*7,6.89,s*21.38,5.17,.12,.19,foam,true);
   }
 }
 const waterfall=new T.ShaderMaterial({
   uniforms:{time:{value:0},drive:{value:0}},side:T.DoubleSide,
   vertexShader:'varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`
    varying vec2 p; uniform float time,drive;
    float hash(vec2 a){return fract(sin(dot(a,vec2(71.4,31.7)))*3387.32);}
    void main(){
      float strip=floor(p.x*43.), drop=hash(vec2(strip,4.));
      float v=p.y*13.+time*(6.3+drop*3.);
      float trail=hash(vec2(strip,floor(v)));
      float light=.21+.29*drop+.19*trail+.2*drive+.1*sin(v*1.83+strip);
      vec3 c=mix(vec3(.018,.063,.22),vec3(.062,.64,.92),light);
      float mist=smoothstep(.84,1.,p.y);
      c+=vec3(.28,.42,.53)*(mist+smoothstep(.9,1.,trail)*drop);
      gl_FragColor=vec4(c,1.);
    }`
 });
 const sheet=new T.PlaneGeometry(4.64,14.6);
 for(const s of sides)for(const j of sides){
   const x=j*7,z=s*20.38;
   const cascade=new T.Mesh(sheet,waterfall);
   cascade.position.set(x,-.15,z);cascade.rotation.x=.14*s;root.add(cascade);
   for(let i=0;i<42;i++){
     const a=range(-2.46,2.46),r=range(.53,2.34);
     ball(x+a,-6.55+range(-.23,.25),z-s*range(1,2.91),r,r,r,i%4?blue:foam,true);
   }
   glow(x,6.69,z,blue,4.13,.56);
 }
 anim((t,dt,on)=>{waterfall.uniforms.time.value=t;waterfall.uniforms.drive.value=on?1:0});
 function turbine(x,y,z,r){
   const rotor=new T.Group();root.add(rotor);rotor.position.set(x,y,z);
   const ring=(distance,radius,depth,c,l=false)=>cyl(x,y,z+distance,radius,radius,depth,c,l,PI/2);
   ring(-.78,r+1,1.35,iron);ring(-.28,r+.83,.59,steel);
   ring(.083,r+.41,.28,violet,true);ring(.24,r+.28,.14,ink);
   ring(.34,r+.07,.16,blue,true);ring(.44,r,.12,iron);
   for(let i=0;i<30;i++){
     const a=i*PI/15;
     box(x+cos(a)*(r+.64),y+sin(a)*(r+.64),z+.192,.41,.34,.35,i%5?iron:gold,!(i%5),0,0,a);
   }
   for(let i=0;i<12;i++){
     const a=i*PI/6;
     box(.59*r*cos(a),.59*r*sin(a),.66,r*.79,r*.201,.21,0x9497cc,false,0,0,a+.41,rotor);
     box(.68*r*cos(a),.68*r*sin(a),.78,r*.45,.096,.08,i%3?blue:pink,true,0,0,a+.41,rotor);
   }
   ring(.87,r*.312,.44,ink);ring(1.1,r*.25,.11,pink,true);ring(1.18,r*.18,.12,foam,true);
   glow(x,y,z+1.34,pink,1.9*r,.58);
   anim((t,dt,on)=>{rotor.rotation.z-=dt*(on?3.8:.42)});
 }
 turbine(0,6.36,-21.71,3.09);
 sign(0,1.13,-20.36,3.43,.85,'VOLT 7',gold);
 sign(0,4.81,22.19,5.27,1.83,'GRID',violet,PI);

 // Lattice towers share a catenary. Current surges along the lines on a successful overload.
 const power=new T.Group();root.add(power);
 for(const s of sides){
   const x=11.2*s;
   for(const z of [-12.9,10.2]){
     box(x,-3.02,z,2.59,8.26,2.67,iron);
     box(x,1.08,z,2.74,.19,2.82,amber,true);
     for(const dx of sides)for(const dz of sides){
       rod(x+dx*1.1,1.22,z+dz*.95,x+dx*.22,10.31,z+dz*.22,.107,steel);
       for(let i=0;i<6;i++){
         const y=1.25+1.48*i,w=1.1-i*.146;
         rod(x+dx*w,y,z+dz*w*.88,x-dx*(w-.146),y+1.48,z+dz*(w-.146)*.88,.048,i%2?steel:violet,!(i%2));
         rod(x+dx*w,y,z+dz*w*.88,x+dx*(w-.146),y+1.48,z-dz*(w-.146)*.88,.053,steel);
       }
     }
     for(let i=0;i<3;i++){
       const y=6.65+1.78*i,w=2.74-.43*i;
       box(x,y,z,2*w,.16,.31,steel);
       for(const dx of sides){
         rod(x,y+.78,z,x+dx*w,y,z,.083,steel);
         const a=x+dx*(w-.06);
         for(let j=0;j<5;j++)cyl(a,y-.15-.136*j,z,.18,.18,.091,j%2?ink:violet,!(j%2));
       }
     }
     rod(x,10.21,z,x,11.84,z,.063,iron);
     ball(x,11.86,z,.26,.34,.26,red,true);glow(x,11.86,z,red,1.71,.82);
   }
   for(let i=0;i<3;i++)for(const dx of sides){
     const x0=x+dx*(2.68-.43*i),sag=a=>5.95+1.78*i-1.53*sin(a*PI);
     for(let j=0;j<14;j++){
       const p=j/14,b=(j+1)/14;
       const cable=(r,c,l,parent)=>rod(x0,sag(p),-12.9+23.1*p,x0,sag(b),-12.9+23.1*b,r,c,l,parent);
       cable(.044,i%2?ink:violet,!(i%2),root);
       cable(.083,i%2?pink:foam,true,power);
     }
   }
   // Low lightning collectors beside the transformer posts.
   for(const z of [-5,2,6]){
     const a=s*(span(z).w+.41);
     cyl(a,-.63,z,.47,.57,1.61,iron);cyl(a,.21,z,.44,.46,.1,amber,true);
     cyl(a,.73,z,.19,.24,.95,steel);
     for(let j=0;j<5;j++)cyl(a,.53+.16*j,z,.31,.31,.065,j%2?ink:pink,!(j%2));
     ball(a,1.46,z,.44,.55,.44,blue,true);
     glow(a,1.45,z,violet,1.98,.74);
   }
 }
 anim((t,dt,on)=>{power.visible=on});
}
