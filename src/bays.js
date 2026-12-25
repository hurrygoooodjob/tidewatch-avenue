// Two coast districts. All positions and deck markings follow the same cross-sections as movement.
function sceneBridge(k){
 const {T,root,box,cyl,rod,ball,glow,sign,anim,rnd,range,pave,span,water}=k;
 const {PI,sin,cos}=Math,S=[-1,1],red=0xe64829,rust=0x912b28,lip=0xff9750,
   iron=0x243455,cream=0xffefcd,safety=0xffb527;
 function node(x,y,z){const p=new T.Group();p.position.set(x,y,z);root.add(p);return p}
 water(-1.68,0x15799d,0xb7fcff);

 // Concrete breakwaters, island silhouettes and towns in the haze beyond the lane.
 for(let i=0;i<38;i++){
   const a=i*PI/19,r=range(40,52),x=r*sin(a),z=r*cos(a),h=range(6,19);
   ball(x,-2,z,range(12,24),Math.abs(x)<7?h*.42:h,range(11,19),i%2?0x467c9a:0x4a7494);
 }
 for(const s of S)for(let i=0;i<24;i++){
   const z=-35+i*2.9,x=s*range(23,36),h=range(2,11.5),c=[0xe1d6b7,0xa6bfc9,0xf29966,0x7fbec8][i%4];
   box(x,-1.36,z,7,2.25,4.2,iron);
   box(x,h*.5-.32,z,3.6,h,2.61,c);
   box(x,h-.24,z,3.77,.24,2.73,cream);
   if(i%3===1)rod(x,h,z,x,h+1.46,z,.046,iron);
   for(let j=1;j<h-.6;j+=.96){
     box(x-s*1.805,j,z,.04,.49,2.23,0x335573);
     box(x,j,z+1.31,3.1,.49,.04,0x336387);
     if(i%4===0)box(x-s*1.805,j+.27,z,.38,.10,2.47,cream);
   }
 }
 for(const z of [-42,39]){
   box(0,-.85,z,48,1.61,9,iron);
   for(let i=-6;i<=6;i++){
     const h=range(1.1,5.4)+Math.abs(i)*.42+(i===1?5.6:i===-2?3.9:0),x=i*3.27;
     box(x,h*.5,z,3.21,h,3.8,i%3?0xb7d1db:0x90a7c5);
     if(i===1){
       box(x,h+.68,z,1.99,1.36,2.7,0x678eab);
       rod(x,h+1,z,x,h+3.39,z,.084,iron);
     }
     for(let y=.5;y<h-.4;y+=1.11)box(x,y,z-Math.sign(z)*1.92,2.7,.43,.07,0x3a6888);
   }
 }

 // Race deck. Curbs and markings narrow into the barricade at the apex.
 pave(-39,37,0x393f51,.73);
 pave(-39,37,iron,.026,-.063,.063,.004);
 for(const s of S){
   function stripe(z1,z2,a,b,h,c,d=.02){
     pave(z1,z2,c,d,s>0?a:-b,s>0?b:-a,h);
   }
   stripe(-39,37,.020,.042,.010,safety);
   stripe(-39,37,.83,.856,.009,cream);
   stripe(-39,37,.873,.965,.006,0x24708b);
   stripe(-39,37,.964,1.04,.16,0xbac5cf,.41);
   for(let i=-38;i<37;i++){
     const z=i+.5,w=span(z).w,x=s*w;
     if(i%3===0)stripe(i,i+1.2,.485,.505,.009,0xced7da);
     if(i%2===0)box(x*.1,.019,z,.066,.02,.19,0xffcd55,true);
     stripe(i,i+1,.935,.968,.083,i%2?red:cream,.17);
     for(const q of [.36,.59]){
       rod(s*span(i).w*1.014,q,i,s*span(i+1).w*1.014,q,i+1,.047,q<.5?iron:cream);
     }
     if(i%2===0){
       box(s*span(i).w*1.014,.38,i,.16,.65,.14,iron);
       box(s*span(i).w*1.014,.725,i,.22,.086,.22,i%4===0?safety:0xe3ffff,true);
     }
     if(i%4===1){
       box(x*.907,.02,z,.129,.03,.39,0x92ffff,true);
       box(x*1.073,-.38,z,.99,.32,.28,rust);
     }
   }
   for(const z of [-18,-17,-16,-9,-8,-7,5,6,7,16,17,18]){
     const w=span(z).w,x=s*w*.67;
     for(const j of S)box(x+j*w*.071,.012,z,.169*w,.011,.14,cream,false,0,j*.52);
   }
   for(const z of [-22,-14,-5,3,12,20]){
     const x=s*(span(z).w+.4);
     rod(x,0,z,x,2.8,z,.074,iron);
     rod(x,2.8,z,x-s*.56,3.37,z,.064,iron);
     box(x-s*.83,3.37,z,.73,.12,.24,iron);
     box(x-s*.83,3.303,z,.64,.038,.21,0xffffd9,true);
     for(let i=0;i<5;i++)box(x,.36+.155*i,z,.22,.15,.2,i%2?iron:safety);
   }
 }
 for(const z of [-28,-14,2,13,26]){
   const w=span(z).w;
   box(0,.009,z,w*1.78,.016,.119,iron);
   for(let i=-8;i<=8;i++)box(i*w*.1,.013,z,.18,.017,.152,0x8794a0);
 }
 for(const s of S)for(let i=0;i<6;i++)box(s*(.27+i*.47),.017,.31,.297,.012,1.39,0xc5d1cf);
 
 // Pylons. Different deck widths share one continuous pair of catenaries.
 const towers=[[-28,11.15],[-16.8,8.37],[22.5,9.41],[30,10.2]],X=10.9;
 for(const [z,h] of towers){
   for(const s of S){
     const x=s*X;
     box(x,-1.04,z,2.6,2.23,3.36,0x57677a);
     box(x,-.56,z,2.78,.29,3.54,rust);
     box(x*.55,-.6,z,X+.65,.68,2.34,rust);
     box(x,h*.51,z,1.09,h*1.08,1.37,red);
     for(const j of S){
       box(x+j*.46,h*.51,z,.21,h*1.11,1.56,rust);
       box(x+j*.45,h*.52,z+.79,.081,h,.04,lip);
       rod(x+j*.37,h+.12,z,x+j*.37,h+.84,z,.055,cream);
     }
     for(const y of [1,2.1,h*.62,h-.27,h+.26])box(x,y,z,1.36,.16,1.69,rust);
     box(x,h+.49,z,1.3,.18,1.78,lip);
     box(x,h+.69,z,.34,.27,.42,0xff5435,true);
     glow(x,h+.73,z,0xff5726,1.7,.58);
     box(x-s*.72,h-1.57,z,.25,2.5,.53,rust,false,0,0,-s*.63);
     for(let i=0;i<5;i++){
       box(x,1.54+i*.53,z+.719,.63,.131,.12,rust);
       box(x,1.58+i*.53,z+.788,.58,.042,.027,lip);
     }
   }
   for(const y of [h-.26,h-1.48])box(0,y,z,2*X,.36,1.18,red);
   box(0,h-.05,z,2*X,.114,1.26,lip);
   for(let i=0;i<12;i++){
     const x=-X+(i+.5)*X/6;
     box(x,h-.865,z,1.65,.18,.7,rust,false,0,0,i%2?.846:-.846);
   }
   // The outer pylons stay open, so their signs never overlap those of the main span.
   if(Math.abs(z)>24)continue;
   for(const signZ of S){
     box(0,h-1.9,z+signZ*.51,4.68,1.32,.22,iron);
     sign(0,h-1.9,z+signZ*.64,4.47,1.21,'BAY  /  02',0x95ffff,signZ===1?0:PI);
     for(const s of S){
       box(s*3.75,h-1.87,z+signZ*.51,1.46,.86,.21,iron);
       for(const j of S)box(s*3.75+j*.21,h-1.86,z+signZ*.64,.61,.12,.052,0x7affae,true,0,0,j*.61);
     }
   }
 }
 for(const s of S){
   for(let i=1;i<towers.length;i++){
     const [z1,h1]=towers[i-1],[z2,h2]=towers[i],n=Math.round((z2-z1)*1.8);
     const x=s*X;
     const ht=u=>h1*(1-u)+h2*u-(i===2?6.46:3.1)*4*u*(1-u)+.29;
     for(let j=0;j<n;j++){
       const u=j/n,v=(j+1)/n,z=z1+(z2-z1)*u,zn=z1+(z2-z1)*v;
       rod(x,ht(u),z,x,ht(v),zn,.145,red);
       rod(x,ht(u)+.09,z,x,ht(v)+.09,zn,.062,lip);
       if(j%2===0&&j){
         const w=span(z).w;
         rod(x,ht(u),z,s*(w+.17),-.2,z,.046,rust);
         box(x,ht(u),z,.34,.43,.19,iron);
         box(x,ht(u),z+.11,.29,.13,.02,safety,true);
         box(s*(w+.1),-.18,z,.49,.46,.29,rust);
       }
     }
   }
 }
 
 // Pennants and lane warnings flutter above the safety rail.
 for(const s of S)for(const z of [-17,-6,1,9,17]){
   const x=s*(span(z).w+.54),y=3.66+(z===1?.13:0);
   rod(x,-.27,z,x,y,z,.041,iron);
   ball(x,y,z,.165,.18,.165,safety);
   const f=node(x,y-.11,z);
   const c=s<0?0x0ba4bc:0xf54d1f;
   for(let i=0;i<6;i++){
     const w=s*(.12+.231*i);
     box(w,-.38-.055*sin(i),.067*sin(i),.24,.73-.048*i,.05,c,false,0,.15*cos(i),0,f);
     box(w,-.43-.055*sin(i),.067*sin(i)+.029,.236,.127,.014,cream,false,0,.15*cos(i),0,f);
   }
   anim(t=>{f.rotation.z=.09*sin(t*4+z);f.rotation.y=.27*cos(t*3+z)-s*.31});
 }
 const bulbs=[];
 for(const s of S){
   const row=node(0,0,0);bulbs.push(row);
   for(let i=0;i<15;i++){
     const z=-1.5-i*.96;
     box(s*span(z).w*.935,.23,z,.17,.21,.68,0xff7627,true,0,0,0,row);
   }
 }
 anim((t,dt,on)=>{for(const a of bulbs)a.visible=on&&sin(9*t)>-.28});

 // A pair of small racing yachts, with stitched bi-colour mainsails.
 function yacht(x,z,size,accent){
   const rig=node(x,-1.68,z);
   rig.scale.setScalar(size);
   box(0,.21,0,3.76,.48,1.32,iron,false,0,0,0,rig);
   box(0,.43,0,4.17,.26,1.36,cream,false,0,0,0,rig);
   box(.17,.52,0,4.33,.12,1.39,accent,false,0,0,0,rig);
   box(0,3.26,0,.082,6.46,.082,iron,false,0,0,0,rig);
   for(const j of S){
     const H=j>0?5.31:4;
     for(let i=0;i<23;i++){
       const u=i/23,w=(1-u)*(j>0?1.98:1.41),b=(j>0?i:i+2);
       box(j*(.105+w*.5),1.03+u*H,sin(u*PI)*.22,w,H/23+.013,.10,b===18||b<7?accent:b===16?iron:cream,false,0,0,0,rig);
     }
   }
   box(.41,6.4,0,.8,.21,.057,accent,false,0,0,0,rig);
   for(let i=0;i<15;i++)box(range(-2.6,2.6),.086,range(-1.23,1.23),range(.25,.9),.06,.11,0xa6e8eb,false,0,0,0,rig);
   anim(t=>{
     rig.position.x=x+.81*sin(t*.19+z);rig.position.y=-1.68+.076*cos(t*1.27+x);
     rig.rotation.z=.067*sin(t*.84+z);rig.rotation.y=.33*cos(z);
   });
 }
 yacht(-10.34,-7.97,1.11,0xff5936);yacht(10.13,-6.4,1.16,0x1185bb);
 yacht(-10,12,.93,0xffbb26);yacht(11,18,1.2,0xff5936);
 for(const s of S){
   const x=s*14,z=s*-.8-20.3;
   cyl(x,-.28,z,1.83,2.7,3.9,0x434257);
   for(let i=0;i<6;i++)cyl(x,2.1+i*.9,z,1.15-.09*(i+1),1.15-.09*i,.92,i%2?cream:red);
   cyl(x,7.25,z,1.24,1.08,.38,iron);cyl(x,7.94,z,.72,.72,1.09,0xffdf77,true);
   cyl(x,8.85,z,.07,1.15,.98,red);glow(x,7.89,z,0xffdf61,4.2,.72);
 }
 // The flock glides across the opening in the first tower.
 for(let i=0;i<6;i++){
   const bird=node(0,0,0);
   for(const s of S){
     box(s*.22,0,0,.47,.074,.17,cream,false,0,.29*s,.31*s,bird);
     box(s*.53,.069,-.067,.24,.08,.134,iron,false,0,.27*s,-.14*s,bird);
   }
   box(0,-.057,0,.13,.14,.42,iron,false,0,0,0,bird);
   anim(t=>{
     const a=t*.22+i*.43;
     bird.position.set(8.65*sin(a),4.6+.49*sin(t*1.3+i)+.62*cos(2*a),-15.7+3.38*cos(a));
     bird.rotation.y=.54*sin(a);bird.rotation.z=.25*sin(t*1.65+i);
   });
 }
}

// The garden path is the only dry crossing of a series of flooded rice terraces.
function sceneGarden(k){
 const {T,root,box,cyl,rod,ball,glow,anim,rnd,range,pave,span,water}=k;
 const {PI,sin,cos}=Math,S=[-1,1],ink=0x302136,wood=0x733338,red=0xc93318,
   trim=0xffaf4a,gold=0xffce6a,glaze=0x194b53,blue=0x203447,moss=0x367755,stone=0x7f7a83;
 function node(x,y,z){const p=new T.Group();p.position.set(x,y,z);root.add(p);return p}
 water(-.53,0x127467,0xffdeb2);
 for(let i=0;i<46;i++){
   const a=i*2*PI/46,r=range(36,52),h=range(9,28),x=sin(a)*r,z=cos(a)*r;
   ball(x,-2,z,range(13,23),h,range(11,24),i%2?0x3f6462:0x4f6d82);
   ball(x,0,z*.92,8,h*.7,10,i%2?0x375c63:0x43695a);
 }
 // A half-metre-wide change in the curve still leaves every stone on solid ground.
 pave(-29,27,0x3c414a,.91);
 const slab=[0x9a888e,0xa59695,0x917b84,0xb7a59c,0x857782,0x968489];
 for(let i=-29;i<27;i++){
   let a=-.91;
   while(a<.9){
     const b=Math.min(.91,a+range(.22,.51));
     pave(i+.02,i+.98,slab[Math.floor(rnd()*slab.length)],.05,a+.005,b-.005,.011);
     a=b;
   }
   for(const s of S){
     pave(i+.007,i+.992,i%3===0?0x705a65:0x6f6677,.29,s===1?.91:-1.035,s===1?1.035:-.91,.093);
     const {x,w}=span(i+.5);
     if(i%2===0)cyl(x+s*w*.962,.101,i+.5,.087,.087,.026,0xe5b063);
     // Low river walls let the player read the turn across the inside bend.
     if(i%2===0){
       const u=span(i).x+s*(w+.12);
       box(u,.268,i,.21,.66,.22,i%6===0?red:wood);
       box(u,.602,i,.254,.115,.254,ink);
       box(u,.692,i,.181,.093,.181,gold);
       rod(u,.436,i,span(i+2).x+s*(w+.12),.436,i+2,.071,red);
     }
   }
   for(let j=0;j<5;j++){
     const z=i+rnd(),x=span(z).x+range(-3.7,3.7);
     box(x,.022,z,range(.058,.134),.012,.054,j%2?0xff9fb5:0xfbe6db,false,0,rnd()*PI);
   }
 }
 for(const s of S){
   for(let i=-27;i<27;i+=3){
     const x=s*range(15.6,17.5);
     box(x,-.411,i,9,1.48,3.5,0x434051);
     box(x,.33,i,9,.25,3.4,moss);
     box(x+s*5,.52,i,12,3.31,3.5,0x534456);
     box(x+s*5,2.19,i,12,.18,3.48,0x44875d);
     for(let j=0;j<9;j++){
       const u=x-s*range(4.2,5.31),v=i+range(-1.57,1.57);
       ball(u,-.25,v,range(.6,1.88),range(.76,1.94),range(.73,1.58),j%4?0x626675:0x539764);
       if(j%2===0)ball(u,.48,v,.98,.77,.85,j%4?0x40865b:0x739938);
     }
   }
 }
 for(const z of [-29,29]){
   box(0,-.52,z,28,1.27,5,stone);
   for(let i=0;i<9;i++)box(0,.12+i*.23,z+Math.sign(z)*i*.5,8.7,.25,.57,0xaca097);
 }

 // Eaves step inward toward each roof ridge. Four corner rafters turn upward.
 function eaves(x,y,z,w,d){
   const layers=8;
   for(let j=0;j<layers;j++){
     const u=j/layers,dy=.166*j+.013*j*j;
     const a=w*(1-.89*u),b=d*(1-.88*u);
     box(x,y+dy*.6,z,a,.206,b,j%3?glaze:blue);
     if(!j)box(x,y-.122,z,w-.04,.088,d-.04,trim);
     if(j<6)for(const s of S)for(const t of S){
       box(x+s*(a*.5-.28),y+.13+dy*.59,z+t*(b*.5-.16),.88,.18,.42,blue,false,-.18*t,0,.31*s);
     }
   }
   for(const s of S)for(const t of S){
     const u=x+s*(w*.5+.088),v=z+t*(d*.5-.021);
     ball(u,y+.33,v,.23,.28,.23,trim);
     rod(u,y-.07,v,u,y-.59,v,.022,trim);
     cyl(u,y-.61,v,.068,.14,.163,gold);
   }
 }
 function shrine(x,b,z,levels,w){
   box(x,b-.23,z,w+.96,1.58,w+.96,0x404356);
   for(let i=0;i<3;i++)box(x,b+.51+i*.15,z,w+1.62-i*.51,.17,w+1.62-i*.51,stone);
   for(let i=0;i<levels;i++){
     const y=b+i*2.51+.91,r=w*(1-.12*i);
     box(x,y+.91,z,r,1.92,r,wood);
     box(x,y+.64,z,r+.41,.13,r+.41,red);
     for(const s of S){
       box(x,y+1.08,z+s*r*.5,r*.92,.79,.06,0xff9742,true);
       box(x+s*r*.5,y+1.08,z,.06,.79,r*.92,0xffbf68,true);
       for(let j=-5;j<=5;j++){
         const p=j*r*.094,c=j%3===0?red:ink,a=j%3===0?.132:.064;
         box(x+p,y+1.03,z+s*(r*.5+.049),a,1.38,.084,c);
         box(x+s*(r*.5+.049),y+1.03,z+p,.084,1.38,a,c);
       }
       for(const t of S){
         const u=x+s*(r*.5+.1),v=z+t*(r*.5+.1);
         cyl(u,y+.97,v,.133,.16,1.88,red);
         box(u,y+1.64,v,.52,.23,.52,gold);
       }
     }
     box(x,y+1.65,z,r+.97,.16,r+.97,red);
     eaves(x,y+1.79,z,r+2.09,r+2.09);
   }
   const y=b+levels*2.51+1.1;
   cyl(x,y+1.08,z,.055,.186,2.42,ink);
   for(let j=0;j<7;j++)cyl(x,y+.32+.226*j,z,.49-.048*j,.57-.048*j,.11,trim);
   ball(x,y+2.19,z,.41,.61,.41,gold,true);
 }
 shrine(12.4,.52,-19.66,4,4.5);
 shrine(-13.1,.44,-12.92,1,4.62);
 shrine(4.21,-.22,-25.41,3,4.16);
 shrine(2.73,2,33.5,3,4.4);
 shrine(13.05,.42,9.8,2,4.1);
 for(const s of S)for(const z of [-22,-8,4,17]){
   const x=s*range(15.7,18.31);
   box(x,3.51,z,7.8,3.02,6.63,wood);
   for(const t of S){
     box(x+t*3.92,3.58,z,.04,1.59,6.29,0xf8b36a,true);
     for(let j=-3;j<=3;j++)box(x+t*3.97,3.53,z+j,.13,2.43,.095,ink);
   }
   eaves(x,5.06,z,9.3,8.13);
 }

 // Round paper lanterns, bronze caps, tassels and golden light.
 function lantern(x,y,z,r,shine){
   cyl(x,y,z,r,r,1.66*r,0xff6429,true);
   for(const s of S){
     cyl(x,y+s*r*.88,z,r*.78,r*.78,.29*r,ink);
     cyl(x,y+s*r*.65,z,r*1.035,r*1.035,.066*r,0xffef9b,true);
   }
   cyl(x,y-r*1.37,z,.14*r,.35*r,.81*r,gold);
   if(shine)glow(x,y,z,0xff7b38,r*8.51,.79);
 }
 function torii(z){
   const x=span(z).x;
   for(const s of S){
     const u=x+s*9.86;
     cyl(u,2.14,z,.249,.39,6.7,red);
     cyl(u,.37,z,.47,.51,1.1,ink);
     for(const h of [.96,1.16,4.89,5.13])cyl(u,h,z,.398,.398,.103,trim);
     const a=x+s*3.46;
     rod(a,4.15,z,a,3.26,z,.023,trim);
     lantern(a,3.38,z,.316,true);
     for(let j=0;j<3;j++){
       const u=x+s*(10.4+j*.62),y=5.55+.035*j*j;
       box(u,y,z,.75,.37,.58,red,false,0,0,s*(.019+.123*j));
       box(u,y+.26,z,.75,.19,.79,blue,false,0,0,s*(.019+.123*j));
     }
   }
   box(x,4.33,z,22.05,.27,.36,red);
   box(x,5.34,z,21.3,.22,.59,wood);
   box(x,5.54,z,20.53,.32,.62,red);
   box(x,5.8,z,20.53,.19,.78,blue);
   box(x,4.87,z,1.03,1.43,.47,trim);
   box(x,4.87,z,.88,1.32,.49,ink);
   for(const s of S){
     box(x,4.88,z+s*.255,.417,.417,.038,trim,true,0,0,PI/4);
     box(x,4.88,z+s*.281,.244,.244,.038,ink,false,0,0,PI/4);
   }
   for(let j=-12;j<12;j++){
     const y=q=>3.76+.41*q*q/144;
     rod(x+j*.26,y(j),z,x+(j+1)*.26,y(j+1),z,.037,0xcc943f);
     if(j%3===0)box(x+j*.26,y(j)-.17,z,.079,.33,.04,0xffeed1,false,0,0,j%2?.23:-.23);
   }
 }
 torii(-15.8);torii(-25);torii(18);
 for(const s of S)for(const z of [-20.5,-15.5,-6,-.5,7,12.5,22]){
   const x=span(z).x+s*(span(z).w+.37);
   box(x,-.026,z,.89,.39,.89,stone);
   cyl(x,.56,z,.22,.34,1.07,0x544754);
   box(x,1.07,z,.76,.196,.76,stone);
   box(x,1.42,z,.54,.59,.54,0xffbb5e,true);
   for(const a of S)for(const b of S)box(x+a*.288,1.42,z+b*.288,.065,.64,.065,ink);
   cyl(x,1.82,z,.27,.71,.339,blue);
   ball(x,2.077,z,.36,.381,.36,stone);
   if(Math.abs(z)<16)glow(x,1.44,z,0xff741e,1.89,.68);
 }

 // The waterwheel speeds up under pressure as the sprinkler line opens.
 const wheel=node(-11.13,1.417,-5.68);wheel.rotation.y=.27;
 for(const s of S){
   const z=s*.389;
   cyl(0,0,z,.44,.44,.19,wood,false,PI/2,0,0,wheel);
   cyl(0,0,z+s*.12,.259,.259,.11,trim,false,PI/2,0,0,wheel);
   for(let j=0;j<20;j++){
     const a=j*PI/10,b=a+PI/20;
     box(1.696*cos(b),1.696*sin(b),z,.145,.574,.128,wood,false,0,0,b,wheel);
     box(1.809*cos(b),1.809*sin(b),z,.067,.594,.147,ink,false,0,0,b,wheel);
     if(j%2===0)box(.951*cos(a),.951*sin(a),z,1.66,.137,.122,0x964028,false,0,0,a,wheel);
     if(s===1)box(1.73*cos(a),1.73*sin(a),0,.418,.119,.82,0xb96833,false,0,0,a,wheel);
   }
 }
 for(const s of S){
   const x=-11.13+.199*s,z=-5.68+.815*s;
   box(x,.41,z,.293,2.24,.282,wood);
   box(x,1.45,z,.45,.42,.411,trim);
   box(x,.061,z,1.28,.48,.69,stone);
 }
 let pressure=0;
 anim((t,dt,on)=>{pressure+=((on?1:0)-pressure)*Math.min(1,dt*4);wheel.rotation.z-=dt*(.39+pressure*1.64)});
 
 // Bent trunks, hanging clusters and sprays of petals with light-facing tips.
 const pink=[0xff9eb8,0xf48cae,0xffbfd2,0xffdecd,0xe9608d];
 function sakura(x,z,s,h){
   ball(x,-.323,z,2.91*s,1.67*s,2.49*s,moss);
   for(let j=0;j<6;j++){
     const a=j*PI/3;
     rod(x,.92*s,z,x+s*cos(a),.024,z+s*sin(a),.149*s,wood);
   }
   const d=x<0?1:-1,y=h*s;
   rod(x,0,z,x+d*.27*s,y*.61,z-.24,.276*s,ink);
   rod(x+d*.27*s,y*.61,z-.24,x-d*.52*s,y,z,.186*s,wood);
   for(let j=0;j<8;j++){
     const a=j*PI/4,dx=cos(a)*s*range(1.34,2.02),dz=sin(a)*s*range(1.19,2.12);
     const u=x+dx,v=z+dz,b=y+range(-.34,.75)*s;
     rod(x+d*.22*s,y*.613,z-.24,x+dx*.68,b-.61*s,z+dz*.7,.127*s,ink);
     rod(x+dx*.68,b-.61*s,z+dz*.7,u,b,v,.076*s,wood);
     ball(u,b,v,2.64*s,1.62*s,2.22*s,pink[(j+4)%5]);
     for(let l=0;l<7;l++){
       const f=a+l*.947,r=range(.719,1.21)*s;
       ball(u+r*cos(f),b+range(-.61,.71)*s,v+r*sin(f),1.16*s,.94*s,1.21*s,pink[Math.floor(rnd()*5)]);
     }
   }
   ball(x,y+1.06*s,z,3.73*s,2.22*s,3.43*s,0xffc4cb);
 }
 for(const [x,z,s,h] of [
   [-5.85,-1.89,1,4.59],[6.01,-2.8,1.19,4.14],[-6.76,-16,1.26,4.15],
   [8.34,-11.9,.76,4.02],[-9.75,-22,1.47,3.8],[11.41,-25,1,4.71],
   [-6,7,1.16,4],[6.61,8,1,4.31],[-7,15,1.2,4.19],[7,18,1.3,4.4],
   [-14,2,1.51,3.67],[14,1,1.51,4.13]
 ])sakura(x+Math.sign(x)*6.08,z,s,h);
 for(const s of S)for(const z of [-8.51,-1.5,5.5,14.3]){
   const u=span(z).x+s*(span(z).w+.41);
   const y=j=>2.89+.056*(j-2)**2;
   for(const j of [0,5]){
     const x=u+s*j*.88;
     rod(x,-.64,z,x,y(j)+.17,z,.048,wood);
     ball(x,y(j)+.19,z,.145,.179,.145,gold);
   }
   for(let j=0;j<5;j++){
     const x=u+s*j*.88;
     rod(x,y(j),z,x+s*.88,y(j+1),z,.023,wood);
     lantern(x,y(j)-.215,z,.175,j%3===0&&Math.abs(z)<9);
   }
 }
 for(let i=0;i<172;i++){
   const z=range(-24,23),s=i%2?1:-1,x=span(z).x+s*range(9.85,14),a=range(.11,.31);
   cyl(x,-.48,z,a,a,.06,i%3===0?0x8fb356:0x3e8853);
   if(i%4===0)ball(x,-.399,z,a,.16,a,0xffb7a2);
 }
}
