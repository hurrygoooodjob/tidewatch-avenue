// Miniatures behind the last playable block. Parent-local coordinates are
// outside the perimeter, leaving real roofs, sight lines and stairs clear.
// The whole skyline reuses the district's instanced geometry and materials.
function districtHorizon(k,w){
 const {T,root,anim}=k,{sin,cos,PI}=Math;
 const backdrop=new T.Group();backdrop.name='远岸 · '+districts[w].name;
 backdrop.userData.skipSun=true;root.add(backdrop);
 const box=(x,y,z,b,h,d,c,l=false,roll=0,o=backdrop)=>k.box(x,y,z,b,h,d,c,l,0,0,roll,o);
 const line=(a,b,r,c,l=false,o=backdrop)=>k.rod(...a,...b,r,c,l,o);
 const cone=(x,y,z,a,b,h,c,l=false)=>k.cyl(x,y,z,a,b,h,c,l,0,0,0,backdrop);
 const lamp=(x,y,z,r,c)=>k.ball(x,y,z,r,r,r,c,true,backdrop);
 const [iron,stone,paint,lit,accent]=[null,
   [0x312139,0x574361,0x993b5d,0xffc076,0x69edff],
   [0x203355,0x315d75,0xe04429,0xffd362,0xa5efff],
   [0x292433,0x19605c,0xa02a23,0xffb357,0xfa8ba2],
   [0x1b1823,0x71372f,0xb15521,0xff791d,0xffdc8c],
   [0x111934,0x245266,0x9b4033,0xffaf50,0x82ffec],
   [0x253854,0x7c9aaa,0xc13528,0xff6546,0xb9edff],
   [0x18152b,0x393758,0x52407c,0x66f6ff,0xff7ddd],
   [0x131229,0x443866,0x625188,0xff9d5b,0xbf76ff]
 ][w];
 const sides=[-1,1],tau=2*PI;
 const cable=(a,b,sag,r,c,n=12)=>{
   const at=t=>[a[0]+(b[0]-a[0])*t,a[1]*(1-t)+b[1]*t-4*sag*t*(1-t),a[2]+(b[2]-a[2])*t];
   for(let j=0;j<n;j++)line(at(j/n),at((j+1)/n),r,c);
 };
 const lens=(x,y,z,r,c,steps,tilt=0)=>{
   const pt=t=>[x+r*cos(t),y+r*sin(t)*cos(tilt),z+r*sin(t)*sin(tilt)];
   for(let i=0;i<steps;i++)line(pt(tau*i/steps),pt(tau*(i+1)/steps),.12,c,true);
 };
 function lanternRoof(x,z,y,r){
   cone(x,y,z,r*.85,r*.98,.27,iron);
   cone(x,y+r*.29,z,r*.17,r*.85,r*.53,stone);
   cone(x,y-.22,z,r*.82,r*.82,.15,lit,true);
 }
 function railCar(z,y,span,period){
   const car=new T.Group();backdrop.add(car);
   for(const i of [-1,0,1]){
     const x=i*2.95;
     box(x,.47,0,2.83,.85,1.02,paint,false,0,car);
     box(x,.89,0,2.69,.15,1.09,stone,false,0,car);
     for(let j=-1;j<=1;j++)box(x+j*.82,.56,0,.69,.31,1.05,lit,true,0,car);
   }
   anim(t=>{car.position.set(span*(2*((t/period+.31)%1)-1),y,z);car.visible=Math.abs(car.position.x)<span-5});
 }
 if(w===1){
   // Stepped hotel district with alternating drum corners, setbacks,
   // illuminated vertical fins and the sunset tram viaduct.
   for(const s of sides)for(let i=0;i<8;i++){
     const x=s*(6.5+i*4.8),z=-29-(i%3)*3.7,h=[6.3,12.8,9.6,17,7.5,11,7,15][(i+(s===1?2:0))%8];
     const tint=i%3===0?iron:i%2?paint:stone;
     box(x,h*.45-1,z,5.1,h*.9+2,4.3,tint);
     if(i%2){
       for(let j=0;j<3;j++){
         box(x,h*.9+.54*j,z,4.6-j*1.1,.96,4-j*.72,tint);
         box(x,h*.9+.54*j+.43,z,4.7-j*1.1,.095,4.1-j*.72,j===2?accent:lit,true);
       }
       line([x,h,z],[x,h+3.5,z],.081,iron);lamp(x,h+3.54,z,.34,lit);
     }else{
       cone(x,h*.9,z,2.48,2.48,1.7,tint);cone(x,h*.9+.57,z,2.5,2.5,.15,accent,true);
     }
     for(let j=0;j<3;j++)box(x+(j-1)*.56,h*.58,z+2.18,.17,h*.52,.08,i%2?lit:iron,i%2===1);
     for(let j=0;j<5;j++)for(const e of sides)
       if((i+2*j+e)%4)box(x+e*1.63,h*.9-1-j*.98,z+2.19,.83,.34,.06,i%3?lit:accent,true);
   }
   for(let x=-28;x<=28;x+=8){
     box(x,1.85,-26.3,.66,6,1.16,iron);
     for(const s of sides)line([x,2.3,-26.3],[x+s*2.3,4.5,-26.3],.165,stone);
   }
   box(0,4.54,-26.3,60,.49,1.87,iron);box(0,4.61,-25.34,60,.08,.07,lit,true);
   railCar(-26.3,4.81,38,17);
 }else if(w===2){
   // Sail-shaped bridge pylons and alternating cable fans.
   box(0,2.45,-28,72,.64,3,stone);
   for(const s of sides){
     const base=s*11;
     for(const e of sides){
       const top=[base+s*2,15+e,-28+e];
       line([base,-1,-28+e],top,.46,paint);
       line([base+s*5,-1,-28+e],top,.31,paint);
       for(let j=1;j<8;j++)line(top,[base-s*j*1.62,2.74,-28+e],.062,0xffebbe);
       lamp(top[0],top[1],top[2],.6,lit);
     }
     for(let j=0;j<4;j++)box(s*(16+j*4.4),2.7,-28,4,.37,3.1,paint);
   }
   railCar(-27.8,2.9,43,12);
 }else if(w===3){
   // A forest monastery in staggered terraces above the court.
   for(const [x,z,h] of [[-14,-28,13],[10,-32,17],[21,-27,10],[-29,1,14],[29,11,10]]){
     for(let j=0;j<5;j++){
       const r=4.1-j*.48,y=h*(.31+j*.13);
       box(x,y-1.45,z,r,3.35,r,paint);
       for(const s of sides)box(x+s*r*.26,y-.79,z+r*.505,r*.29,1,.09,lit,true);
       lanternRoof(x,z,y,r);
     }
     cone(x,h*.93,z,.035,.3,4,iron);lamp(x,h*.93+2,z,.4,lit);
   }
 }else if(w===4){
   // Kilns, banded smokestacks and a staggered bank of exhaust headers.
   for(const s of sides)for(let i=0;i<4;i++){
     const x=s*(7+4*i),z=-27-i,h=[8.4,14,10,17][(i+(s===1?3:0))%4];
     cone(x,h*.45,z,1.1,2.25,h*1.09,iron);
     for(let j=0;j<4;j++)cone(x,h-1.8*j,z,1.43+j*.13,1.43+j*.13,.44,j===0?lit:paint,!j);
     for(let j=0;j<2;j++)line([x+s*1.42,0,z+.9+j*.51],[x+s*1.42,h-2,z+.9+j*.51],.156,stone);
     box(x,3,z,5,1.7,3,paint);box(x,3,z+1.56,4.5,.3,.1,lit,true);
   }
 }else if(w===5){
   // Beacon on the outer breakwater with a small rigged fishing fleet.
   const x=-12,z=-27;
   cone(x,4.7,z,1.11,2.74,12,0xffdfac);
   for(let j=0;j<3;j++)cone(x,2.5+3*j,z,1.81-.35*j,2.04-.35*j,1.5,paint);
   cone(x,10.4,z,2.06,2.06,.4,iron);cone(x,11.25,z,1.22,1.26,1.34,lit,true);
   cone(x,12.44,z,.07,1.79,1.33,paint);lamp(x,13.14,z,.45,accent);
   for(const [u,v,h] of [[-4,-29,6],[7,-28,8.3],[18,-29,7.2],[-20,-27,5],[28,-4,7]]){
     box(u,.56,v,6.52,1.4,2.2,iron);
     line([u,.6,v],[u,h,v],.101,stone);
     for(const s of sides){
       cable([u,h-.68,v],[u+s*3.17,1.21,v],.32,.054,iron,5);
       box(u+s*1.27,1.04,v+1.12,2.4,.18,.16,lit,true);
     }
     box(u+1.38,2.42,v,2.07,1.57,1.6,paint);lamp(u,h,v,.36,accent);
   }
 }else if(w===6){
   for(const s of sides){
     const x=s*13,y=s>0?14:10;
     cone(x,y*.41,-28,1.26,2.65,y,stone);
     cone(x,y-.91,-28,3,1.3,2,iron);cone(x,y+.75,-28,3.55,3,1.5,accent,true);
     cone(x,y+1.71,-28,3.31,3.94,.56,paint);
     cone(x,y+2.14,-28,.16,3.69,.51,0xffffff);
     line([x,y+2,-28],[x,y+5.47,-28],.09,iron);lamp(x,y+5.53,-28,.51,lit);
   }
   cable([-13,9,-28],[13,13,-28],2.4,.077,iron);
 }else if(w===7){
   for(const s of sides){
     for(let i=0;i<3;i++){
       const x=s*(7+i*6),z=-26-i*2,h=9+i*2.73;
       for(const e of sides){
         line([x+e*1.86,0,z],[x+e*.32,h,z],.22,iron);
         for(let j=1;j<5;j++)line([x+e*(1.85-.3*j),h*j*.18,z],[x-e*(1.55-.3*j),h*(j+1)*.18,z],.083,stone);
       }
       box(x,h-.45,z,5,.4,.48,iron);box(x,h,z,3,.19,.34,lit,true);
       if(i<2)cable([x,h-.4,z],[x+s*6,h+2.33,z-2],1.9,.066,iron);
     }
   }
 }else{
   // Split orbital gates frame the eclipse without crossing the boss.
   for(const s of sides){
     const x=s*16,z=-29,h=s>0?9.5:13;
     cone(x,h*.43,z,1.5,3.5,h,iron);
     for(let j=0;j<3;j++)lens(x,h+j*.33,z,4.6-j*.66,j===1?lit:accent,20,1.04+j*.31);
     cone(x,h,z,.12,1.67,8,paint);lamp(x,h+4,z,1.36,lit);
   }
 }
 anim(()=>{backdrop.visible=!topView&&!inAtlas()});
}
