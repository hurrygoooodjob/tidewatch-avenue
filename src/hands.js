// Camera-local view models. Their tips emit light and tracers; the reticle sets the actual aim.
// Helpers in crew.js keep glove colours and weapon geometry identical in both views.
function makeStreetHands(role,glow){
 const T=THREE,V=T.Vector3,{batch,pulse}=streetModels;
 const pi=Math.PI,s=Math.sin,c=Math.cos,unit=v=>Math.max(0,Math.min(1,v));
 const dark=0x16172d,glove=0x242636,steel=0x475677,blue=0x1646bd,ice=0x56f6ff,
       red=0xf53224,cream=0xfff5df,ember=0xff6835,cyan=0x61ffef;
 const root=new T.Group();
 function joint(parent,x=0,y=0,z=0){
   const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g;
 }
 const rig=joint(root);
 let rifleCycle;
 // Glove to cuff. The segments follow one line so the sleeve is still attached during a roll.
 function sleeve(b,a,z,colour,stripe,light){
   b.link(a,z,0,.3,.045,.065,glove);
   b.link(a,z,.128,.206,.058,.058,dark);
   b.link(a,z,.17,.192,.060,.060,light,true);
   b.link(a,z,.21,.26,.068,.071,stripe);
   b.link(a,z,.26,.82,.078,.116,colour);
   b.link(a,z,.37,.412,.087,.089,stripe);
   b.link(a,z,.433,.453,.092,.092,stripe);
   b.link(a,z,.81,1,.113,.103,colour);
   for(const t of [.211,.248,.358,.462])b.link(a,z,t,t+.009,t<.3?.073:.094,t<.3?.074:.094,dark);
 }
 function rifle(){
   const stock=joint(rig,.231,-.188,-.572);
   stock.rotation.set(.122,.252,-.095,'YXZ');stock.scale.setScalar(.81);
   const gun=pulse(stock,1,glow),b=batch(stock);
   rifleCycle=gun.cycle;
   // Shoulder and foregrip. The support hand wraps over the ridged blue cooling jacket.
   sleeve(b,[0,-.143,.019],[.24,-.24,.53],blue,cream,ice);
   sleeve(b,[-.069,-.115,-.322],[-.862,-.265,.394],cream,blue,cyan);
   b.egg(-.034,-.084,-.354,.078,.058,.081,glove,10);
   for(let i=0;i<4;i++){
     const z=-.43+.033*i;
     b.rod([-.027,-.092,z],[.064,-.058,z+.008],.018,.014,steel);
     b.rod([.064,-.058,z+.008],[.073,-.019,z+.009],.014,.012,glove);
     b.egg(.073,-.019,z+.009,.011,.015,.014,glove);
   }
   b.rod([-.072,-.097,-.323],[-.077,-.012,-.398],.028,.018,glove);
   b.egg(-.077,-.01,-.398,.019,.021,.018,steel);
   b.panel(-.092,-.055,-.355,.022,.035,.034,cream);
   // Raised ocular, three cold charge marks, and a six-point frost insignia.
   b.panel(0,.084,-.139,.046,.039,.13,steel);
   b.rod([0,.138,.027],[0,.138,.051],.055,.052,steel,14);
   b.rod([0,.138,.052],[0,.138,.056],.046,.044,cyan,14,true);
   b.rod([0,.138,.057],[0,.138,.061],.042,.042,0x172354,14);
   b.egg(0,.138,.061,.035,.035,.005,0x1550ad,12);
   b.star(0,.138,.067,.021,.022,ice,true,6);
   // A knurled focus ring, luminous index and split reticle on the rear glass.
   for(let i=0;i<16;i++){
     const a=i*pi/8;
     b.panel(.05*c(a),.138+.05*s(a),.039,.008,.006,.024,i%4===0?cream:dark,false,a);
     if(i%2===0)b.panel(.038*c(a),.138+.038*s(a),.0618,.004,.003,.002,cream,true,a);
   }
   b.panel(0,.194,.036,.01,.004,.017,cyan,true);
   b.egg(-.015,.157,.066,.009,.003,.002,cream,7,true);
   for(let i=0;i<4;i++)b.panel(-.023+.015*i,.103,.128,.006,.013,.095,steel);
   for(let i=0;i<3;i++){
     const a=i*pi/3,dx=.034*c(a),dy=.034*s(a);
     b.rod([-dx,.016-dy,.292],[dx,.016+dy,.292],.003,.003,cyan,5,true);
   }
   for(let i=0;i<3;i++)b.panel(0,-.036-.011*i,.29,.042,.004,.006,ice,true);
   b.finish();
   return gun.tip;
 }
 // Local bat axis is +Y. Only the handle rotates while the sleeve stays attached to the wrist.
 function club(){
   const wrist=joint(rig,.197,-.164,-.542),bat=joint(wrist);
   const b=batch(bat);
   b.turn(0,0,0,[[-.17,0],[-.17,.043],[-.156,.046],[-.142,.028],[-.123,.028,.028,0,0,cream],
     [.161,.031],[.188,.041,.041,0,0,steel],[.212,.044,.044,0,0,cream],
     [.327,.064,.064,0,0,red],[.352,.066,.066,0,0,ember,true],[.373,.069,.069,0,0,cream],
     [.389,.071,.071,0,0,red],[.56,.076,.076,0,0,0xc52324],[.592,.078,.078,0,0,dark],
     [.611,.078,.078,0,0,ember,true],[.629,.075,.075,0,0,dark],[.646,.067],[.646,0]],dark,12);
   for(let i=0;i<8;i++){
     const x=.073*c(i*pi/4),z=.073*s(i*pi/4);
     b.rod([x,.41,z],[x,.537,z],.004,.004,red,5);
   }
   // Coiled grip, contact studs, a four-point crest and a glowing spine.
   b.turn(0,0,0,[[-.178,0],[-.178,.026],[-.176,.033,.033,0,0,ember,true],[-.17,.036,.036,0,0,steel]],dark,12);
   for(let j=-1;j<=1;j++)b.panel(0,-.179,.011*j,j?.018:.032,.003,.005,j?steel:cream);
   for(let j=0;j<10;j++){
     const y=-.114+.027*j;
     b.turn(0,y,0,[[0,.031],[.006,.032],[.009,.031]],j===2||j===7?red:steel,10);
   }
   for(let j=0;j<12;j++){
     const a=pi*j/6;
     b.panel(.076*c(a),.575,.076*s(a),.008,.009,.008,j%3?cream:ember,j%3===0);
   }
   for(let i=-1;i<=1;i++){
     const y=.46+i*.026;
     for(const sign of [-1,1])b.panel(sign*.015,y,.074,.039,.009,.007,i===1?cream:ember,i!==1,sign*.47);
   }
   b.panel(0,.279,.058,.028,.083,.011,dark);
   b.star(0,.278,.067,.021,.032,cream,true);
   for(let i=0;i<4;i++){
     const y=-.048+.031*i;
     b.egg(-.023,y,.012,.046,.022,.043,glove,8);
     b.egg(-.028,y,.037,.036,.015,.023,steel,8);
     b.chamfer(-.039,y,.054,.033,.018,.012,dark,glove);
     b.panel(-.041,y,.062,.021,.006,.005,i===3?ember:cream);
   }
   b.egg(.021,-.003,.024,.054,.075,.065,glove);
   b.rod([.04,.05,.034],[-.012,.031,.066],.019,.017,dark);
   b.egg(.004,.029,.057,.023,.019,.018,red);b.finish();
   const tip=joint(bat,0,.634,0);glow(tip,0,0,0,ember,.247,.39);
   const arm=joint(wrist),a=batch(arm),up=new V(0,0,1),forward=new V();
   sleeve(a,[.015,-.01,.016],[0,0,.48],red,cream,ember);a.finish();
   const off=joint(rig,-.307,-.216,-.601),f=batch(off);
   sleeve(f,[0,-.033,.089],[-.115,-.124,.47],cream,red,ember);
   f.egg(0,.002,.016,.071,.052,.076,dark);
   for(let i=0;i<4;i++){
     const x=(i-1.5)*.031;
     f.egg(x,.023,-.018,.02,.038,.054,glove);
     f.egg(x,.048,-.022,.014,.017,.026,steel);
     f.panel(x,.064,-.015,.012,.003,.019,i%2?cream:red);
   }
   f.rod([.047,-.019,.027],[.039,.001,-.055],.025,.023,glove);
   f.chamfer(.029,.021,.073,.059,.043,.013,steel,glove);
   f.panel(.027,.023,.081,.046,.025,.007,dark);
   for(const u of [-1,1])f.panel(.027+u*.008,.023,.087,.017,.006,.004,u<0?red:cream,false,u*.63);
   f.panel(.004,.057,.002,.053,.003,.021,red);f.finish();
   function swing(t,a,skill,walk){
     const u=unit(1-a/(skill==='A'?.84:1)),attack=skill==='A';
     const action=a>0?Math.sin(pi*u):0;
     const q=skill==='Q',e=skill==='E',w=skill==='W',r=skill==='R';
     const arc=q?Math.pow(action,.32)*(.49-.49*c(6*pi*u)):action;
     // Strike across the lower half, then follow through on the off side.
     const reach=e?1.01:r?1.12:w?.42:1;
     const swing=arc*reach, lift=r?Math.pow(action,3):0;
     wrist.position.set(.197-.229*swing+.038*action*c(4*pi*u),-.164-.051*swing+.025*lift,
                        -.542-.163*arc+.024*s(t*9.3)*walk);
     bat.rotation.set(-.97-.58*swing-.34*s(pi*unit(swing))-.075*action,-.13+(e?.1:.68)*swing,
                      -.36+(attack?1.18:r?1.13:w?.93:e?.52:1.06)*swing,'ZYX');
     off.position.set(-.307-.045*action+.093*(w?arc:0),-.216+.038*action+.009*s(t*8.8)*walk,-.601-.075*action);
     off.rotation.z=.226-.27*arc;
     forward.set(.387,-.31,-.14).sub(wrist.position);
     arm.scale.z=forward.length()/.48;
     arm.quaternion.setFromUnitVectors(up,forward.normalize());
   }
   return {tip,swing};
 }
 const pistol=role===0?makeSidearm(glow):null,bat=role===2?club():null;
 if(pistol)rig.add(pistol.root);
 const tip=pistol?pistol.tip:bat?bat.tip:rifle();
 const flash=joint(tip),burst=batch(flash);
 const mainColour=role===0?0xffdf75:role===1?ice:ember;
 if(!bat){
   burst.star(0,0,-.049,.083,.096,mainColour,true,6);
   burst.star(0,0,-.053,.063,.07,0xfffcef,true,5);
   burst.rod([0,0,.002],[0,0,-.19],.034,.002,0xfffdc8,6,true);
   burst.finish();
 }
 const flare=glow(tip,0,0,-.018,mainColour,.41,0),orbit=joint(tip);
 const glyph=batch(orbit);
 for(let i=0;i<8;i++){
   const a=i*pi/4,x=.089*c(a),y=.089*s(a),z=-.054;
   glyph.rod([x,y,z],[x*.67,y*.67,z],.0065,.0015,mainColour,5,true);
   glyph.rod([x,y,z],[x*.92,y*.92,z-.05],.003,.001,0xfffafd,5,true);
 }
 glyph.finish();
 // The small airborne ice motes are attached to the emitter, not the target.
 const crystals=[];
 if(role===1)for(let i=0;i<5;i++){
   const snow=glow(tip,0,0,0,ice,.071,0);crystals.push(snow);
 }
 root.traverse(o=>{o.castShadow=false;o.receiveShadow=false});
 function update(t,dt,walk=0,pose=0,skill='',lift=0,landing=0,vy=0,roll=null,shotPulse){
   if(pistol)pistol.update(t);
   const a=unit(pose),blast=skill==='A',q=skill==='Q',w=skill==='W',e=skill==='E',r=skill==='R';
   const u=1-a,cast=blast?0:s(pi*a),stride=walk*s(9.12*t),rise=walk*c(18.24*t);
   const tuck=roll?s(pi*roll.phase)**2:0;
   const shot=shotPulse==null?(blast?unit((a-.39)/.45):0):unit(shotPulse);
   let spark=0,charge=0;
   rig.position.set(.011*stride,.0045*rise-.033*lift-.041*landing-.011*unit(Math.abs(vy)/6)-.148*tuck,
                    .011*walk*c(t*9.12)+.014*lift+.015*tuck);
   rig.rotation.set(0,0,.03*stride-.08*tuck,'YXZ');
   if(bat){
     bat.swing(t,a,skill,walk);
     charge=cast;
   }else{
     const cold=role===1;
     // Kick peaks just after the shot, then eases back into the player's aim.
     const kick=Math.pow(shot,2)*.75+shot*(1-shot)*1.8;
     const triple=cold&&q?Math.pow(Math.max(0,c(u*6.16*pi)),4)*unit(a*3):0;
     const snap=(q&&!cold||w&&cold)?Math.pow(s(pi*u),3):0;
     const guard=w&&!cold?cast:0, arc=e?cast:0;
     charge=r?a:arc*.65+guard*.42;
     spark=Math.max(shot**3,triple,snap*.66,cold&&r?Math.pow(Math.max(0,c((u-.62)*pi*3.1)),5)*cast:0);
     const force=kick+(triple+snap)*.48;
     (cold?rifleCycle:pistol.cycle)(Math.min(1,force*force),charge);
     rig.rotation.x+=(cold?.046:.071)*force-.131*guard+.055*arc-.039*charge;
     rig.rotation.y-=.023*force+.068*guard-.024*arc;
     rig.rotation.z+=.117*guard-.252*arc+.046*force+(r?-.046*charge:0);
     rig.position.x+=.017*force+.026*guard+.019*arc-.026*charge;
     rig.position.y+=.005*force-.032*guard+.016*arc+.013*charge;
     rig.position.z+=.047*force+.057*guard-.026*arc+.044*charge;
   }
   flash.visible=!bat&&spark>.011;
   flash.scale.setScalar(Math.max(.01,spark)*(lowFlash?.5:1));flash.rotation.z=t*16;
   flare.material.opacity=Math.min(.93,.91*spark+charge*.47)*(lowFlash?.4:1);
   flare.scale.setScalar(.25+.26*charge+.18*spark);
   orbit.visible=charge>.055;orbit.scale.setScalar(charge*(bat?.92:1));
   orbit.rotation.z=t*5.4;
   for(let i=0;i<crystals.length;i++){
     const f=(t*2.57+i*.2)%1,p=i*2.39+t*4.3;
     const snow=crystals[i],mist=unit(charge+spark);
     snow.visible=mist>.025;
     snow.material.opacity=s(f*pi)*mist*.87;
     snow.position.set((.049+.055*f)*c(p),(.049+.055*f)*s(p),-.21*f);
   }
 }
 update(0,0);
 return {root,tip,update};
}
