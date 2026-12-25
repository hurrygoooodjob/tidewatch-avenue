// Small-scale context for the playable blocks. Tangent U runs along a facade,
// N is outwards, and the ground dressing samples the same relief as the actors.
function localProps(k,w){
 const {T,root,rnd}=k,{cos,sin,PI,abs,min,max}=Math;
 const batch=new T.Group();batch.name='街巷 · 植物与近景陈设';root.add(batch);
 const sides=[-1,1],tau=PI*2;
 const frame=[0,0x613a49,0x953b34,0x61303a,0x312839,0x603637,0x415875,0x242238,0x392e59][w];
 const glow=[0,0xffc287,0xff6e25,0xffc366,0xff8c28,0xffbc70,0xf66a24,0x79ebfa,0xffaf53][w];
 const cold=[0,0x7ff7e8,0xf2efc2,0xff8b82,0xff5922,0x65eeda,0xdaefff,0xab87ff,0x8ea9ff][w];
 const box=(x,y,z,a,h,d,c,l=false,r=0)=>k.box(x,y,z,a,h,d,c,l,0,r,0,batch);
 const ball=(x,y,z,a,h,d,c,l=false)=>k.ball(x,y,z,a,h,d,c,l,batch);
 const rod=(p,q,r,c,l=false)=>k.rod(...p,...q,r,c,l,batch);
 const disk=(x,y,z,r,h,c,l=false)=>k.cyl(x,y,z,r,r,h,c,l,0,0,0,batch);
 const ground=(x,z)=>terrainY(w,x,z);
 // Surface-mounted drains, guide lights, tracks and fittings. Only place a
 // detail if its whole footprint is clear of buildings and the relay.
 function open(x,z,r){
   return abs(x)+r<25&&abs(z-3.5)+r<25&&Math.hypot(x,z-8)>3.5+r&&
     decks(w).every(d=>x+r<d.x0||x-r>d.x1||z+r<d.z0||z-r>d.z1);
 }
 function grate(x,z,r){
   if(!open(x,z,r))return;
   const y=ground(x,z);
   const slope=max(...sides.flatMap(e=>[abs(ground(x+r*e,z)-y),abs(ground(x,z+r*e)-y)]));
   if(slope>.075)return;
   disk(x,y-.032,z,r,.107,frame);
   disk(x,y+.019,z,r*.838,.023,0x1d2032);
   for(let i=-3;i<=3;i++){
     const dx=r*i*.212;
     box(x+dx,y+.035,z,.057,.022,2*Math.sqrt(.626*r*r-dx*dx),w===4&&i%2?glow:0x757785,w===4&&!!(i%2));
   }
 }
 if(w===1||w===4||w===7){
   for(const x of w===1?[-2.77,2.77]:w===4?[-5,4,13,-15]:[-6,15]){
     const zs=w===1?[-18,-8,-1,6,14,22]:w===4?[x===-5?3:x===4?-14:x===13?12:21]:[-20,-13,-5,3,11,19];
     for(const z of zs)grate(x,z,w===1?.46:.73);
   }
 }
 for(let n=0;n<100;n++){
   let x=rnd()*48-24,z=rnd()*49-21;
   if(w===6){
     z=(n%20)*2.5-20;x=(n%40>=20?1:-1)*4.93-.267*(z-1);
     if(n>=40)break;
   }
   if(w===8){
     const a=n*PI/12,r=[6.72,12.1,16,22.1][n%4];
     if(n>=96)break;
     x=cos(a)*r;z=3+sin(a)*r;
   }
   if(!open(x,z,.54))continue;
   const y=ground(x,z);
   if(w===3){
     const water=x>8&&abs(x-(z<1?16:z<8?14-(z-1)*.76:10))<1.32;
     for(let j=0;j<6;j++){
       const u=x+rnd()*.75-.375,v=z+rnd()*.75-.375,t=ground(u,v);
       if(water)disk(u,t+.022,v,.12,.044,j%2?0x557a46:0x7da04c);
       else ball(u,t+.022,v,.22,.065,.114,j%2?0xff9cb0:0xffd1ce);
     }
     if(water)ball(x,y+.11,z,.24,.206,.24,0xff91a7);
   }else if(w===6||w===8){
     disk(x,y-.049,z,.166,.175,frame);disk(x,y+.057,z,.108,.066,n%2?glow:cold,true);
   }else if(w===2||w===5){
     if(w===2&&n%3)continue;
     disk(x,y-.025,z,.172,.102,frame);
     disk(x,y+.028,z,.091,.037,0xbaa574);
     box(x,y+.049,z,.119,.011,.025,frame,false,rnd()*PI);
   }
 }
 for(const d of decks(w)){
   const {x,z,h,id}=d,W=d.x1-d.x0,D=d.z1-d.z0;
   // Far-corner trees branch out over the outside of the block. Branches
   // start above head height. Never set a trunk on the player's landing area.
   // Prefer the outward corner, rejecting crowns that would reach the
   // landing surface of a neighbouring building in the tighter passages.
   const a0=x<0?-1:1,b0=z<6?-1:1;
   const corner=[[a0,b0],[a0,-b0],[-a0,b0],[-a0,-b0]].find(([a,b])=>{
     if(!id&&a!==a0)return false;
     const px=x+a*(W*.5+1.36),pz=z+b*(D*.5+1.36);
     return abs(px)<25.4&&abs(pz-3.5)<25.5&&decks(w).every(o=>o===d||
       Math.hypot(max(0,o.x0-px,px-o.x1),max(0,o.z0-pz,pz-o.z1))>2.1);
   });
   const [sx,sz]=corner||[a0,b0];
   const u=x+sx*(W/2-.01),v=z+sz*(D/2-.01),floor=ground(u,v);
   if(corner&&(w===3||w===6||w===1&&id%2===0)&&h-floor>2.2){
     const x1=u+sx*.061,z1=v+sz*.061;
     const len=min(h-.23,floor+3.18);
     rod([x1,floor-.21,z1],[x1,len,z1],.114,0x563b40);
     // The crown is offset into the air, keeping the roof completely clear.
     const x2=x1+sx*1.3,z2=z1+sz*1.3,Y=max(h+.83,floor+4.65);
     rod([x1,len,z1],[x2,Y,z2],.115,0x5b3941);
     if(w===3){
       for(let j=0;j<10;j++){
         const a=j*2.4,r=.24+.73*rnd(),x3=x2+.43*sx+cos(a)*r,z3=z2+.43*sz+sin(a)*r;
         const y3=Y+.61*rnd(),size=1.11+.84*rnd();
         rod([x2,Y-.23,z2],[x3,y3,z3],.071,0x6d4249);
         ball(x3,y3,z3,size,size*.749,size,[0xe76e96,0xf894a4,0xffc8cc,0xffabc0][j%4]);
         ball(x3,y3+.331,z3,size*.68,.6,size*.69,0xffc9ce);
       }
     }else if(w===6){
       for(let j=0;j<4;j++){
         const r=1.06-j*.183;
         k.cyl(x2,Y+j*.64,z2,.015,r,1.94,0x215263,false,0,0,0,batch);
         k.cyl(x2,Y+j*.64+.22,z2,.015,r*.866,1.81,0xd8ebf7,false,0,0,0,batch);
       }
     }else{
       for(let j=0;j<9;j++){
         const a=j*tau/9,x3=x2+.79*cos(a),z3=z2+.79*sin(a);
         const high=[x3,Y+.49,z3],tip=[x3+cos(a)*.81,Y+.07,z3+sin(a)*.81];
         rod([x2,Y,z2],high,.085,0x387052);rod(high,tip,.112,0x427652);
         for(const e of sides)for(let i=0;i<4;i++){
           const r=i*.227,pt=[x3+r*cos(a),Y+.49-.42*r,z3+r*sin(a)];
           rod(pt,[pt[0]+e*sin(a)*.25,pt[1]-.186,pt[2]-e*cos(a)*.25],.065,e<0?0x367658:0x508850);
         }
       }
     }
   }
   if(d.room)continue;
   for(const s of sides){
     const a=x+s*(W/2-.35),b=z-s*(D/2-.51);
     // Flat covers and fasteners just inside the roof's lit lip.
     if(w===4||w===7||w===8||w===2){
       const ax=a-s*.298;
       box(ax,h+.013,b,.77,.019,.46,frame);
       for(let j=-2;j<=2;j++)box(ax+j*.133,h+.028,b,.078,.009,.326,j?0x92949c:cold,!j);
     }
   }
   for(let i=0;i<4;i++){
     const dx=[0,1,0,-1][i],dz=[1,0,-1,0][i],span=(dx?D:W)-.7;
     const X=x+dx*W/2,Z=z+dz*D/2;
     const point=(a,b,n=.082)=>[X+a*dz+dx*n,b,Z-a*dx+dz*n];
     const face=(a,b,n,len,H,depth,c,l=false)=>box(...point(a,b,n),dx?depth:len,H,dx?len:depth,c,l);
     if((w===1||w===3||w===5)&&((i+id)%2===1||span>7)&&d.kind!=='terrace'){
       const n=Math.ceil(span/.55),p=t=>point((t/n-.5)*span,h-.19-.46*sin(PI*t/n));
       for(const e of sides)rod(point(e*span*.5,h-.19,-.035),point(e*span*.5,h-.19,.112),.039,frame);
       for(let j=0;j<n;j++){
         rod(p(j),p(j+1),.017,frame);
         if(!j)continue;
         const [px,py,pz]=p(j);
         if(w===3&&j%3===1){
           disk(px,py-.205,pz,.1,.323,0xff612b,true);
           for(const e of sides)disk(px,py-.205+.165*e,pz,.089,.048,frame);
           disk(px,py-.41,pz,.023,.108,glow,true);
         }else ball(px,py-.051,pz,.108,.144,.108,j%4?glow:cold,true);
       }
     }
     const n=Math.ceil(span/2.32);
     for(let j=0;j<n;j++){
       const t=((j+.5)/n-.5)*span;
       const [a,,b]=point(t,0),g=ground(a,b);
       if(w===1||w===3||w===6){
         if((id+j+i)%3===1)continue;
         for(let l=-3;l<=3;l++){
           const [xx,,zz]=point(t+l*.165,0,.026);
           const height=ground(xx,zz);
           ball(xx,height+.124,zz,dx?.306:.37,.32+rnd()*.21,dx?.37:.306,w===6?0xf3f8ff:l%2?0x518053:0x395f50);
           if(w!==6&&l%2)ball(xx,height+.317,zz,.11,.132,.127,l>0?0xff979c:0xffce73);
         }
       }else if(w===4||w===7){
         const py=min(h-.32,g+.56);
         for(const u of [0,.241]){
           rod(point(t-.79,py+u),point(t+.79,py+u),.087,u?frame:0x9a7654);
           for(const e of sides)rod(point(t+e*.55-.052,py+u),point(t+e*.55+.052,py+u),.102,u?cold:glow,!!u);
         }
       }else if(w===2||w===5||w===8){
         const py=g+.25;
         face(t,py,.061,1.15,.42,.115,frame);
         for(let l=-2;l<=2;l++)face(t+l*.206,py,.133,.178,.267,.046,l%2?frame:glow,w===8);
         face(t,py+.25,.058,1.375,.062,.163,cold,true);
       }
     }
   }
 }
}
