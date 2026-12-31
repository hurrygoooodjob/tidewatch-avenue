// Eclipse observatory. A radial launch deck, two tracking guns, broken rings of
// suspended debris and a pair of rotating couplers replace the downtown crossing.
function sceneOrbit(k){
 const {T,root,box,cyl,ball,rod,glow,sign,pave,anim,rnd,range,span}=k;
 const tau=Math.PI*2,{sin,cos}=Math,leftRight=[-1,1];
 const metal=0x393257,ink=0x171730,slate=0x655880,ivory=0xdcc2c2,brass=0xac6b46,
   amber=0xffae51,hot=0xff5053,cyan=0x66ecff,violet=0xbe6afe;
 function pivot(x,y,z,parent=root){const o=new T.Group();o.position.set(x,y,z);parent.add(o);return o}
 function ring(g,r,z,n,thick,depth,c,lit=false,start=0,stop=n){
   for(let j=start;j<stop;j++){
     const a=tau*j/n;
     box(r*sin(a),r*cos(a),z,2*r*Math.tan(Math.PI/n)*.992,thick,depth,c,lit,0,0,-a,g);
   }
 }
 // A lower layer of remote nebula and rock, visible past the deck from overhead.
 k.water(-12,0x170e30,0xab4c9a);
 for(let n=0;n<170;n++){
   const a=n*2.4,d=range(18,49),size=range(.7,6.3),x=d*sin(a),z=d*cos(a);
   const y=range(-9,15);
   if(Math.abs(x)<10&&z<0&&y>2)continue;
   ball(x,y,z,size,size*range(.75,1.44),size*.88,n%3?0x443357:0x665476);
   if(n%3===0)ball(x,y+.23*size,z,size*.88,size*.63,size*.87,brass);
 }
 // Deck plates follow the actual curved perimeter of the two flanking approaches.
 pave(-31,25,ink,1.37);
 for(let z=-31;z<25;z+=2){
   for(const s of leftRight){
     const strip=(a,b,c,y,light=false)=>pave(z+.025,z+1.978,c,.12,s<0?-b:a,s<0?-a:b,y,light);
     strip(.008,.95,z%4===-1||z%4===3?metal:0x433957,.005);
     strip(.95,1,slate,.116);strip(.27,.29,ink,.011);strip(.73,.745,ink,.011);
     strip(.86,.91,brass,.012);strip(.915,.925,amber,.014,true);
     for(const q of [.18,1.82]){
       const x=s*span(z+q).w;
       for(const m of [.824,.385,.16])box(m*x,.012,z+q,.083,.013,.073,ivory);
     }
     const x=s*(span(z+1).w+.02);
     box(x,.05,z+1,.22,.32,1.03,ink);
     box(x,.22,z+1,.19,.04,.85,cyan,true);
     if((z+1)%4===0){
       box(x,-1.01,z+1,.95,2.98,.73,brass);
       box(x,.53,z+1,.39,.19,.37,amber,true);
       rod(x,.28,z+1,s*(span(z+5).w+.02),.28,z+5,.036,ivory);
     }
   }
 }
 for(const [r,c] of [[2.87,cyan],[3.14,ink],[5.74,ink],[6.4,brass],[6.74,amber],[7.07,ink]]){
   for(let n=0;n<80;n++){
     const a=n*tau/80;
     box(r*sin(a),.018,r*cos(a),r*.076,.009,c===ink?.125:.045,c,c===amber||c===cyan,0,a);
     if(r===6.4&&n%2===0)box((r-.26)*sin(a),.018,(r-.26)*cos(a),.068,.009,n%5===0?.4:.2,ivory,false,0,a);
   }
 }
 // The shadow of the eclipse is visible through the throat of the broken launch ring.
 for(const s of leftRight){
   const arc=pivot(0,5.2,-26.6);
   arc.rotation.z=s*.06;
   const from=s===1?4:26;
   ring(arc,11.93,0,48,1.15,2.87,metal,false,from,from+19);
   ring(arc,11.26,1.26,48,.21,.49,brass,false,from,from+19);
   ring(arc,11.01,1.58,48,.081,.14,amber,true,from,from+19);
   for(let j=from;j<from+19;j++){
     const a=j*tau/48;
     box(12.4*sin(a),12.4*cos(a),1.38,.42,2.41,.53,ink,false,0,0,-a,arc);
     box(12.1*sin(a),12.1*cos(a),1.69,.18,1.18,.14,j%3===0?hot:ivory,true,0,0,-a,arc);
   }
   // Observatory spires and suspended dish assemblies.
   for(let j=0;j<8;j++){
     const z=j*6.15-22,x=s*(span(z).w+4.1+(j%3)*1.66),h=range(4.8,10.3);
     cyl(x,h*.5-3.45,z,1.25,2.16,h+5,ink);
     for(let n=0;n<6;n++){
       cyl(x,h-n*.61-1.71,z,1.56,1.62,.16,n%3?slate:brass);
       for(let q=0;q<9;q++){
         const a=q*tau/9;
         box(x+1.36*sin(a),h-n*.61-1.44,z+1.36*cos(a),.24,.23,.18,(n+q)%4===0?hot:amber,true,0,a);
       }
     }
     cyl(x,h-.74,z,.36,1.53,1.13,slate);cyl(x,h+.69,z,.04,.12,2.8,brass);
     ball(x,h+2.12,z,.24,.24,.24,hot,true);
     if(j%2)rod(x,h+.2,z,x+s*2,h+1.36,z+1.5,.09,metal);
   }
   for(let j=0;j<3;j++){
     const gr=pivot(s*(9.8+j*1.24),3.92+j*1.24,-14.8-j*1.35);
     gr.rotation.y=-s*.5;
     ring(gr,2.69+j*.55,0,32,.41,.7,j%2?brass:metal);
     ring(gr,2.43+j*.55,.27,32,.08,.09,j%2?hot:cyan,true);
     for(let n=0;n<8;n++){
       const a=tau*n/8;
       box((2.69+j*.55)*sin(a),(2.69+j*.55)*cos(a),.36,.46,.54,.14,ivory,false,0,0,-a,gr);
     }
     anim(t=>gr.rotation.z=s*(.23+j*.05)*t);
   }
   const x=s*10.5,z=-12.5;
   // Particle lances rotate and fire at the actual target, even during a dash.
   cyl(x,.32,z,1.33,1.75,1.52,ink);
   for(let j=0;j<4;j++)cyl(x,1.16+j*.32,z,1.12,1.14,.24,j===1?cyan:j===3?amber:slate,j%2===1);
   const mount=pivot(x,2.49,z);
   for(const f of leftRight){
     box(f*.71,0,.74,.43,.92,3.3,ivory,false,0,0,0,mount);
     for(let i=0;i<6;i++)box(f*.71,.09,-.46+.31*i,.54,1.03,.126,ink,false,0,0,0,mount);
     box(f*.71,0,2.44,.46,.64,.13,cyan,true,0,0,0,mount);
   }
   cyl(0,0,.66,.43,.53,2.82,metal,false,Math.PI/2,0,0,mount);
   for(let n=0;n<5;n++)cyl(0,0,1.08+.28*n,.39,.39,.14,cyan,true,Math.PI/2,0,0,mount);
   const shine=glow(0,0,2.47,cyan,2,.88,mount);
   anim((t,dt,on)=>{
     if(encounter)mount.lookAt(mid(encounter.m));
     shine.scale.setScalar(on?5.5:2+.39*sin(t*4));
     shine.material.opacity=lowFlash?.4:on?.94:.72;
   });
   sign(s*11.28,1.04,-11.08,2.39,.67,'ION / 08',cyan,-s*.23);
 }
}
function orbitalFire(){
 const b=encounter;
 if(!b||b.m.dead)return;
 if(b.s.phase===2&&b.s.land<1){say('等待母机迫降  ·  离子炮待命');return}
 const interrupted=!!(b.order||b.rush),pos=mid(b.m);
 g.gridUsed++;g.gridUntil=g.t+1.15;g.gridAt=g.t+16;
 if(interrupted){
   cancelAttack(b,3.7);
   exposeCore(b);
 }
 b.stun=Math.max(b.stun,interrupted?1.28:.6);
 for(const s of [-1,1]){
   const mount=new V(s*10.5*2.86,2.49*1.84-1.78,2-12.5*1.78);
   const muzzle=mount.clone().addScaledVector(pos.clone().sub(mount).normalize(),2.47);
   magic.line(muzzle,pos,'tower',.54);
 }
 magic.line(pos.clone().add(new V(0,19,0)),pos,'sun',.43);
 magic.field(ground(pos),'shield',3.84,.72);
 sfx('beam',pos);sfx('break',pos,.8);
 for(const m of mobs){
   if(m.dead||m.dummy)continue;
   if(m.type==='boss')damage(m,interrupted?142:83,'device',null,bossTarget(m));
   else if(dist(m.p,pos)<5.75)damage(m,83,'device');else continue;
   g.deviceHits++;
 }
 if(!g.ending)say(interrupted?'轨道炮打断  ·  趁机集火':'轨道炮命中  ·  母机短暂停机',1.5);
}
