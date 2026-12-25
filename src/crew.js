// Street crew. Local geometry helpers adapted from wetland v05 src/actors.js.
// Metres. Ground at y=0. The cast point lives in the weapon frame, facing -Z.
const streetModels=(()=>{
  const T=THREE,V=T.Vector3,pi=Math.PI,tau=2*pi,C=Math.cos,S=Math.sin;
  const lit=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:19,specular:0x20182c,emissive:0x090715});
  const unlit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false});
  const shades=new Map();
  function rgb(n){if(!shades.has(n))shades.set(n,new T.Color(n).toArray());return shades.get(n)}
  function joint(parent,x=0,y=0,z=0){
    const g=new T.Group(); if(parent)parent.add(g);g.position.set(x,y,z);return g;
  }
  function batch(parent,origin){
    const data=[[[],[]],[[],[]]];
    function tri(a,b,c,color,glow=false){
      const [p,k]=data[+glow],col=rgb(color);p.push(...a,...b,...c);k.push(...col,...col,...col);
    }
    function quad(a,b,c,d,color,g){tri(a,b,c,color,g);tri(c,d,a,color,g)}
    // Ribs [height, width, depth, offsetX, offsetZ, colour of previous band, glow].
    function turn(x,y,z,ribs,col,n=9,spin=0,emit=false){
      let prev;
      for(const [h,r,d=r,dx=0,dz=0,k=col,g=emit] of ribs){
        const row=[];
        for(let i=0;i<n;i++){
          const a=i*tau/n+spin;
          row.push([x+dx+r*C(a),y+h,z+dz+d*S(a)]);
        }
        if(prev)for(let i=0;i<n;i++){
          const j=(i+1)%n;
          quad(prev[i],row[i],row[j],prev[j],k,g);
        }
        prev=row;
      }
    }
    function egg(x,y,z,w,h,d,col,n=8,emit=false){
      turn(x,y,z,[[-h,0],[-h*.58,w*.78,d*.78],[0,w,d],[h*.62,w*.76,d*.76],[h,0]],col,n,.19,emit);
    }
    function rod(a,b,r,R,col,n=7,emit=false){
      const start=new V(...a),end=new V(...b),v=end.clone().sub(start).normalize();
      const u=new V(Math.abs(v.x)>.92?0:1,Math.abs(v.x)>.92?1:0,0).cross(v).normalize();
      const w=v.clone().cross(u);let p,q;
      for(let i=0;i<=n;i++){
        const dir=u.clone().multiplyScalar(C(i*tau/n)).addScaledVector(w,S(i*tau/n));
        const x=start.clone().addScaledVector(dir,r).toArray(),y=end.clone().addScaledVector(dir,R).toArray();
        if(i){quad(p,x,y,q,col,emit);if(r)tri(a,x,p,col,emit);if(R)tri(b,q,y,col,emit)}
        p=x;q=y;
      }
    }
    function chain(points,c,n=7,emit=false){
      for(let i=1;i<points.length;i++){
        const a=points[i-1],b=points[i];
        rod(a.slice(0,3),b.slice(0,3),a[3],b[3],b[4]??c,n,emit);
      }
    }
    function star(x,y,z,w,h,c,g=true,n=4){
      const point=i=>[x+C(i*pi/n)*w*(i%2?.30:1),y+S(i*pi/n)*h*(i%2?.30:1),z];
      for(let i=0;i<n*2;i++){
        tri(point(i),point(i+1),[x,y,z+w*.16],c,g);
        tri(point(i+1),point(i),[x,y,z-w*.16],c,g);
      }
    }
    function finish(){
      data.forEach(([p,k],i)=>{
        if(!p.length)return;
        const geo=new T.BufferGeometry();
        geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
        geo.setAttribute('color',new T.Float32BufferAttribute(k,3));
        if(origin)geo.translate(-origin[0],-origin[1],-origin[2]);
        if(!i)geo.computeVertexNormals();
        const obj=new T.Mesh(geo,i?unlit:lit);obj.castShadow=!i;obj.receiveShadow=!i;
        parent.add(obj);
      });
    }
    function panel(x,y,z,w,h,d,color,emit=false,angle=0){
      const corner=(a,b,c)=>[x+(a*w*C(angle)-b*h*S(angle))*.5,y+(b*h*C(angle)+a*w*S(angle))*.5,z+c*d*.5];
      const A=corner(-1,-1,-1),B=corner(1,-1,-1),D=corner(-1,1,-1),E=corner(1,1,-1);
      const F=corner(-1,-1,1),G=corner(1,-1,1),H=corner(-1,1,1),I=corner(1,1,1);
      for(const face of [[A,D,E,B],[F,G,I,H],[E,I,G,B],[A,F,H,D],[D,H,I,E],[F,A,B,G]])quad(...face,color,emit);
    }
    // A pressed shell, extruded along Z. Both rolled edges catch the side light.
    function chamfer(x,y,z,w,h,d,color,rim=color,cut=.16){
      const bevel=Math.min(w,h,d)*cut, ring=(depth,inset)=>{
        const a=w*.5-inset,b=h*.5-inset,r=bevel*.98-inset*.34;
        return [[-a+r,-b],[a-r,-b],[a,-b+r],[a,b-r],[a-r,b],[-a+r,b],[-a,b-r],[-a,-b+r]]
         .map(([u,v])=>[x+u,y+v,z+depth]);
      };
      const f=ring(-d*.5,bevel*.51),a=ring(-d*.5+bevel*.62,0),
            b=ring(d*.5-bevel*.62,0),e=ring(d*.5,bevel*.51);
      for(let i=0;i<8;i++){
        const j=(i+1)%8;
        tri([x,y,z-d*.5],f[j],f[i],color);tri([x,y,z+d*.5],e[i],e[j],color);
        quad(f[i],f[j],a[j],a[i],rim);quad(a[i],a[j],b[j],b[i],i%2?rim:color);
        quad(b[i],b[j],e[j],e[i],rim);
      }
    }
    function link(a,b,u,v,r,R,c,e=false){
      const f=t=>a.map((x,i)=>x+t*(b[i]-x));
      rod(f(u),f(v),r,R,c,9,e);
    }
    return {tri,quad,turn,egg,rod,chain,star,panel,chamfer,link,finish};
  }
  const jet=0x15172b,carbon=0x282c43,denim=0x384666,slate=0x607191,pearl=0xfff7dc,
        saffron=0xffb30a,lemon=0xffdb31,coral=0xf5412b,marine=0x1646bd,aqua=0x4ef6ff,
        sun=0xfff189,glove=0x242334,gold=0xffb430;
  function pulse(parent,role,glow){
    const long=role===1,light=long?aqua:0x4efdef,paint=long?marine:saffron;
    const root=joint(parent),b=batch(root),{panel,rod,egg,link,chamfer}=b;
    const slide=joint(root),bridge=batch(slide),gauge=joint(root),led=batch(gauge);
    const edge=0xb9cbdd,brass=0xdf8121,alloy=0x7387a0,glass=0x162646;
    const end=long?-.71:-.333;
    // The alloy yoke and power cell move independently from the firing point.
    chamfer(0,.006,-.092,.089,.099,.32,jet,denim);
    chamfer(0,.055,-.108,.113,.034,.304,pearl,edge,.23);
    chamfer(0,.072,-.098,.084,.016,.253,carbon,alloy,.22);
    chamfer(0,-.046,-.092,.079,.043,.235,slate,denim);
    chamfer(0,-.017,.052,.089,.048,.049,jet,denim);
    for(const s of [-1,1]){
      const side=s*.06;
      chamfer(.05*s,.01,-.111,.021,.06,.271,paint,long?denim:brass,.23);
      chamfer(side,.023,-.118,.006,.024,.161,carbon,slate);
      panel(.064*s,.023,-.119,.003,.007,.148,light,true);
      panel(.064*s,.029,-.119,.003,.002,.148,pearl);
      for(let j=0;j<5;j++){
        const z=-.086-j*.022;
        panel(.061*s,.001,z,.003,.012,.013,long?0x16347c:brass);
        panel(.063*s,.003,z,.003,.009,.01,jet);
      }
      chamfer(.055*s,.014,-.014,.019,.081,.077,pearl,edge,.24);
      chamfer(.057*s,.007,.014,.021,.061,.025,slate,denim);
      chamfer(.053*s,.014,-.225,.021,.074,.051,pearl,edge,.25);
      for(let i=0;i<4;i++){
        const z=-.012-i*.011;
        panel(.065*s,.009,z,.004,.045,.005,jet);
        panel(.0674*s,.023,z,.002,.015,.0027,alloy);
      }
      for(const z of [-.232,-.219,.012]){
        const y=z>0?.021:.008;
        rod([.064*s,y,z],[.069*s,y,z],.0048,.0048,jet,6);
        rod([.069*s,y,z],[.0697*s,y,z],.0025,.0025,edge,6);
      }
      // Forward rails, sliding rear sight and protective ears.
      panel(.049*s,.055,-.107,.016,.006,.266,alloy);
      for(let j=0;j<3;j++)panel(.057*s,.044,-.15-j*.015,.002,.007,.008,paint);
      bridge.chamfer(.028*s,.092,.012,.019,.028,.047,jet,denim);
      bridge.panel(.028*s,.096,.037,.007,.007,.003,light,true);
      bridge.panel(.028*s,.106,.011,.01,.002,.019,paint);
      bridge.panel(.039*s,.087,-.109,.006,.014,.128,alloy);
      panel(.045*s,.018,.039,.009,.045,.01,paint);
    }
    bridge.chamfer(0,.083,-.097,.069,.01,.21,jet,denim);
    for(let j=0;j<6;j++){
      const z=-.029-j*.026;
      bridge.panel(0,.089,z,.055,.003,.014,j%3===2?paint:denim);
      bridge.panel(0,.091,z+.004,.054,.0012,.003,j%3===2?pearl:alloy);
    }
    bridge.finish();
    panel(0,.093,-.21,.013,.024,.011,carbon);
    panel(0,.098,-.203,.007,.01,.005,sun,true);
    chamfer(0,.016,.073,.095,.088,.024,denim,alloy,.32);
    chamfer(0,.022,.086,.078,.069,.011,jet,carbon,.27);
    const cap=(y,z,r,r2,len,col,g=false)=>rod([0,y,z],[0,y,z+len],r,r2,col,16,g);
    cap(.022,.091,.034,.032,.004,long?slate:brass);
    cap(.022,.095,.031,.029,.003,long?pearl:lemon);
    cap(.022,.098,.027,.026,.002,glass);
    cap(.022,.100,.021,.021,.002,light,true);
    cap(.022,.102,.019,.017,.002,0x163659);
    b.star(0,.022,.105,.013,.016,sun,true,long?6:4);
    for(let j=0;j<8;j++){
      const a=j*pi/4;
      panel(.024*C(a),.022+.024*S(a),.1,.0025,.0034,.0015,pearl,true,a);
    }
    // Three diagonal battery segments under the lens recover after each shot.
    panel(0,-.019,.086,.059,.011,.003,carbon);
    for(let j=-1;j<=1;j++)led.panel(j*.015,0,0,.011,.006,.002,light,true,-.31);
    gauge.position.set(0,-.019,.088);led.finish();
    if(long){
      chamfer(0,.004,-.373,.108,.089,.277,marine,denim);
      for(let s of [-1,1]){
        for(let i=0;i<5;i++){
          const z=-.289-.032*i;
          panel(s*.061,.012,z,.008,.029,.007,jet);
          panel(s*.066,.012,z,.002,.016,.003,alloy);
        }
        chamfer(s*.05,.045,.153,.019,.112,.197,marine,denim);
        panel(s*.063,.06,.165,.009,.023,.148,jet);
        panel(s*.069,.06,.166,.004,.007,.136,aqua,true);
        for(let i=0;i<3;i++)panel(s*.069,.055,.214+i*.011,.004,.03,.004,edge);
      }
      panel(0,.037,-.373,.109,.034,.284,pearl);
      chamfer(0,.047,.162,.10,.118,.217,marine,edge);
      chamfer(0,.004,.259,.109,.163,.060,jet,slate);
      for(const s of [-1,1]){
        panel(s*.056,.012,-.379,.012,.022,.238,light,true);
        panel(s*.057,.003,-.486,.014,.091,.041,pearl);
        panel(s*.057,.028,.181,.016,.037,.125,pearl);
      }
      for(let j=0;j<4;j++)panel(0,.061,-.31-.038*j,.123,.025,.014,denim);
      rod([0,.138,-.274],[0,.138,.021],.061,.044,jet,12);
      for(const [z,r,col] of [[-.27,.068,pearl],[-.246,.068,marine],[-.217,.063,edge],[-.116,.058,slate],[-.078,.056,edge]]){
        rod([0,.138,z],[0,.138,z+.014],r,r-.002,col,12);
      }
      rod([-.04,.138,-.144],[-.066,.138,-.144],.035,.033,marine,10);
      rod([-.066,.138,-.144],[-.072,.138,-.144],.031,.029,edge,10);
      rod([-.072,.138,-.144],[-.074,.138,-.144],.024,.024,jet,10);
      rod([-.074,.138,-.144],[-.075,.138,-.144],.011,.011,aqua,8,true);
      for(let i=0;i<6;i++)panel(-.074,.138+.019*C(i*pi/3),-.144+.019*S(i*pi/3),.003,.004,.003,pearl);
      rod([0,.138,-.059],[0,.138,-.026],.056,.056,aqua,10,true);
      rod([0,.138,-.019],[0,.138,.026],.053,.053,pearl,10);
      egg(0,.138,.029,.034,.033,.012,aqua,10,true);
    }
    const a=[0,.006,long?-.486:-.243],d=[0,.006,end];
    link(a,d,0,1,.044,.044,jet);
    link(a,d,.19,.33,.049,.049,light,true);
    link(a,d,.49,.86,.057,.057,slate);
    link(a,d,.86,.93,.055,.055,paint);
    link(a,d,.93,.99,.053,.048,jet);
    link(a,d,.99,1,.034,.034,light,true);
    link(a,d,1,1.013,.026,.023,jet);
    for(const s of [-1,1]){
      const n=long?5:2;
      for(let j=0;j<n;j++){
        const t=.545+j*(.249/n),z=a[2]+t*(end-a[2]);
        panel(s*.055,.005,z,.007,.022,(long?.008:.006),jet);
      }
    }
    const tip=joint(root,0,.006,end-.01);
    glow(tip,0,0,0,light,.26,.45);
    // Glove and exposed knuckles, with the same silhouette in both views.
    egg(.001,-.115,.008,.06,.084,.077,glove);
    for(let i=0;i<3;i++){
      const h=-.09-.024*i;
      rod([.047,h,-.043],[-.024,h,-.055],.016,.014,slate);
      egg(.047,h,-.043,.017,.015,.016,carbon);
    }
    rod([-.032,-.15,.054],[-.049,-.069,-.025],.024,.017,denim);
    rod([.047,-.085,-.02],[.045,-.06,-.109],.017,.013,carbon);
    panel(.053,-.108,.008,.014,.034,.053,paint);
    chamfer(-.042,-.087,.024,.035,.054,.047,denim,slate);
    for(let j=0;j<3;j++)panel(-.055,-.082+j*.012,.035,.014,.005,.034,j===1?paint:jet);
    // Thumb rest and trigger guard connect the receiver to the grip.
    b.chain([[-.014,-.051,-.114,.006],[-.014,-.093,-.105,.006],[-.014,-.105,-.041,.006]],carbon,6);
    rod([-.034,-.025,-.078],[-.034,-.043,-.046],.008,.006,alloy);
    panel(-.041,-.034,-.042,.007,.013,.022,paint);
    b.finish();
    function cycle(kick,charge){
      slide.position.z=kick*(long?.021:.029);
      gauge.scale.x=.975-.81*kick+.025*charge;
      gauge.scale.y=1+charge*.32;
      gauge.position.x=-.022*(1-gauge.scale.x);
    }
    return {root,tip,cycle};
  }
  function first(glow){
    const root=joint(),sway=joint(root,.234,-.112,-.606),gun=pulse(sway,0,glow);
    sway.rotation.order='YXZ';
    sway.rotation.set(.135,.347,-.082);
    const b=batch(sway);
    const wrist=[.005,-.142,.03],elbow=[.168,-.163,.444];
    b.link(wrist,elbow,0,.36,.051,.073,glove);
    b.link(wrist,elbow,.157,.21,.067,.067,slate);
    b.link(wrist,elbow,.216,.24,.071,.071,aqua,true);
    b.link(wrist,elbow,.25,.33,.071,.082,carbon);
    b.link(wrist,elbow,.33,.73,.087,.098,saffron);
    b.link(wrist,elbow,.47,.52,.098,.096,pearl);
    b.link(wrist,elbow,.75,.99,.103,.111,lemon);
    b.panel(.028,-.11,.115,.061,.06,.012,carbon);
    b.panel(.027,-.11,.126,.038,.029,.009,aqua,true);
    b.panel(.027,-.108,.132,.03,.023,.009,denim);
    b.star(.027,-.108,.138,.012,.011,pearl);
    for(const sign of [-1,1]){
      b.panel(.028+.024*sign,-.11,.123,.004,.035,.009,slate);
      for(let j=0;j<3;j++)b.panel(.028+.024*sign,-.12+.01*j,.129,.003,.005,.004,j===1?saffron:pearl);
    }
    b.link(wrist,elbow,.346,.361,.09,.09,pearl);
    b.link(wrist,elbow,.39,.405,.094,.094,jet);
    b.finish();
    return {root,tip:gun.tip,cycle:gun.cycle,update(t){sway.position.y=-.138+.003*S(t*2);sway.rotation.z=-.082+.009*C(t*1.55)}};
  }
  // A two-segment chain keeps the hand on its grip and the foot planted
  // even when the gait changes direction. The bind-pose pole picks the bend.
  function chainRig(parent,a,b,c,pole){
    const source=new V(...a),target=new V(...c),middle=new V(...b);
    const upper=joint(parent,...a),lower=joint(parent,...b),end=joint(parent,...c);
    const upperMesh=batch(upper,a),lowerMesh=batch(lower,b),endMesh=batch(end,c);
    const u=middle.clone().sub(source),v=target.clone().sub(middle),A=u.length(),B=v.length();
    u.normalize();v.normalize();
    const cur=new V(),line=new V(),bend=new V(),guide=new V(...pole);
    const natural=target.clone().sub(source).normalize();
    const restPlane=middle.clone().sub(source).addScaledVector(natural,-u.dot(natural)*A).normalize();
    function move(dynamics,free=false){
      line.subVectors(end.position,upper.position);
      let d=Math.max(.001,line.length());
      line.multiplyScalar(1/d);
      // A free wrist can follow a sweep only out to full arm extension.
      if(free&&d>A+B){
        d=A+B;
        end.position.copy(upper.position).addScaledVector(line,d);
      }
      const x=(A*A-B*B+d*d)/(2*d);
      const r=Math.sqrt(Math.max(0,A*A-x*x));
      bend.copy(restPlane).lerp(guide,dynamics);
      bend.addScaledVector(line,-line.dot(bend)).normalize();
      lower.position.copy(upper.position).addScaledVector(line,x).addScaledVector(bend,r);
      upper.quaternion.setFromUnitVectors(u,cur.subVectors(lower.position,upper.position).normalize());
      lower.quaternion.setFromUnitVectors(v,cur.subVectors(end.position,lower.position).normalize());
    }
    function finish(){upperMesh.finish();lowerMesh.finish();endMesh.finish()}
    return {start:upper.position,end,endMesh,upperMesh,lowerMesh,finish,move,rest:target};
  }
  const clamp01=x=>Math.min(1,Math.max(0,x));
  function ease(u){u=clamp01(u);return u*u*(3-2*u)}
  function person(role,glow){
    const pilot=role===0,frost=role===1,runner=role===2;
    const trim=[lemon,pearl,coral][role],paint=[saffron,marine,0x972739][role],signal=[sun,aqua,0xff9667][role];
    const skin=[0xe8996a,0x9b5436,0xed9d67][role],hair=[0x21182c,0x231a22,0x43272c][role];
    const root=joint(),axle=joint(root),rig=joint(axle),torso=joint(rig,0,.88,0),head=joint(torso,0,.797,-.102);
    const limbs=[],arms=[],body=batch(torso),face=batch(head);
    for(const s of [-1,1]){
      const x=.235*s,z=.226*s+(runner?.12:0);
      const hip=[s*.117,.909,.014],knee=[s*.19,.536,z*.62-.138],foot=[x,.142,z];
      const bottom=runner?denim:jet;
      const leg=chainRig(rig,hip,knee,foot,[s*.06,0,-1]);
      limbs.push(leg);
      leg.upperMesh.link(hip,knee,-.03,.44,.132,.12,bottom);
      leg.upperMesh.link(hip,knee,.44,.75,.121,.101,bottom);
      leg.upperMesh.link(hip,knee,.75,.9,.101,.099,carbon);
      leg.upperMesh.link(hip,knee,.8,.84,.102,.101,paint);
      leg.upperMesh.link(hip,knee,.9,1.013,.099,.091,bottom);
      leg.lowerMesh.egg(...knee,.095,.091,.092,carbon);
      leg.lowerMesh.link(knee,foot,0,.38,.095,.11,bottom);
      leg.lowerMesh.link(knee,foot,.38,.87,.109,.08,bottom);
      leg.lowerMesh.link(knee,foot,.87,.98,.079,.074,carbon);
      leg.lowerMesh.link(knee,foot,.94,1.1,.085,.084,pearl);
      leg.upperMesh.panel(.242*s,.754,z*.248-.043,.097,.137,.145,carbon);
      leg.upperMesh.panel(.242*s,.797,z*.248-.038,.104,.045,.15,denim);
      leg.upperMesh.panel(.242*s,.787,z*.248+.044,.036,.013,.01,trim);
      leg.endMesh.turn(x,0,z,[[.002,.105,.169,0,-.058],[.047,.106,.17,0,-.056],[.074,.105,.17,0,-.055,jet],[.115,.099,.161,0,-.055,trim],[.172,.087,.11,0,-.019,pearl],[.189,.083,.094,0,0,carbon],[.198,.055,.048,0,0,trim]],pearl,10);
      leg.endMesh.panel(x,.115,z+.107,.071,.058,.015,paint);
      leg.endMesh.panel(x,.091,z+.12,.08,.015,.01,signal,true);
      for(let j=0;j<3;j++)leg.endMesh.panel(x,.119+.011*j,z-.164+.023*j,.108,.01,.018,jet);
      // Straps, cargo-pocket catches, heel pulls and sole tread move with the leg.
      const pouchZ=z*.248-.043;
      leg.upperMesh.panel(s*.245,.744,pouchZ+.075,.067,.018,.012,denim);
      leg.upperMesh.panel(s*.245,.755,pouchZ+.085,.038,.033,.012,paint);
      leg.upperMesh.panel(s*.245,.754,pouchZ+.093,.015,.012,.005,pearl);
      leg.lowerMesh.link(knee,foot,.66,.711,.097,.097,paint);
      leg.lowerMesh.link(knee,foot,.716,.76,.096,.094,slate);
      leg.endMesh.panel(x,.15,z+.095,.023,.076,.023,jet);
      leg.endMesh.panel(x,.155,z+.109,.012,.053,.005,trim);
      for(let j=-1;j<=1;j++)leg.endMesh.panel(x+j*.042,.034,z+.106,.016,.021,.012,denim);
      leg.finish();
    }
    const w=pilot?.238:.27;
    body.turn(0,0,0,[[-.06,0],[.001,.213,.141],[.107,.191,.134],[.119,.201,.142,0,0,slate],[.155,.197,.133,0,0,jet],[.19,.192,.138,0,0,carbon],[.205,.218,.163,0,-.013,jet],[.237,.224,.165,0,-.017,paint],[.284,.247,.178,0,-.019,trim],[.321,.237,.17,0,-.026,paint],[.466,w+.018,.186,0,-.053,trim],[.568,w,.17,0,-.067,trim],[.623,w*.77,.134,0,-.072,trim],[.64,.094,.097,0,-.067,paint]],jet,12);
    body.rod([0,.542,-.065],[0,.763,-.09],.103,.09,skin);
    body.turn(0,.596,-.067,[[0,.129,.116],[.048,.164,.128],[.085,.16,.118,0,0,paint],[.092,.107,.088,0,0,jet]],trim,12);
    body.panel(0,.135,.133,.103,.059,.029,slate);
    body.panel(0,.135,.15,.069,.031,.007,trim);
    body.panel(-.133,.058,.104,.112,.101,.068,jet);
    body.panel(-.133,.083,.148,.108,.044,.016,paint);
    for(const s of [-1,1]){
      body.rod([0,.232,-.18],[.12*s,.564,-.222],.025,.053,jet);
      body.rod([.018*s,.232,-.192],[.13*s,.571,-.23],.008,.008,pearl);
      body.rod([.13*s,.536,-.244],[.117*s,.398,-.232],.005,.005,trim);
      body.panel(s*.164,.332,.101,.019,.152,.017,paint,false,-.13*s);
    }
    // Bound seams, hip radio and role-coloured reservoirs stay clear of the centre badge.
    for(const s of [-1,1]){
      const u=.174*s;
      body.chain([[s*.096,.572,.086,.02],[u,.501,.087,.02],[s*.191,.357,.093,.019],[s*.153,.213,.121,.016]],jet,5);
      body.chain([[s*.096,.572,.104,.007],[u,.501,.107,.007],[s*.191,.357,.115,.006],[s*.153,.213,.14,.005]],paint,5);
      body.panel(s*.182,.405,.115,.044,.071,.02,denim,false,s*.12);
      body.panel(s*.182,.407,.128,.035,.03,.01,pearl,false,s*.12);
      body.panel(s*.182,.407,.135,.023,.013,.005,jet,false,s*.12);
      for(let j=0;j<3;j++)body.panel(s*(.071+j*.031),.202,.151-j*.009,.019,.012,.008,pearl);
      body.panel(s*.116,.119,.122,.04,.079,.03,jet,false,s*.16);
      body.panel(s*.116,.115,.14,.021,.045,.018,paint,false,s*.16);
      body.rod([s*.15,.48,-.176],[s*.084,.334,-.202],.024,.025,carbon,6);
      body.panel(s*.152,.484,-.205,.051,.046,.024,signal,true);
    }
    body.chamfer(.137,.051,.113,.105,.148,.085,jet,slate);
    body.panel(.137,.077,.156,.081,.04,.008,denim);
    for(let i=0;i<3;i++)body.panel(.109+.027*i,.076,.162,.016,.018,.005,i?paint:signal,i===0);
    for(let i=0;i<2;i++)body.panel(.137,.031+.015*i,.157,.068,.006,.005,slate);
    // The lightning insignia follows the back panel's slope.
    const decal=(x,y)=>[x,y,.176-(y-.237)*.14];
    const shape=[[.026,.566],[-.09,.376],[-.01,.387],[-.048,.248],[.108,.443],[.013,.432],[.082,.566]];
    if(pilot){
      for(const [a,c,d] of [[0,1,2],[2,5,0],[0,5,6],[2,3,4],[2,4,5]])body.tri(...[a,c,d].map(i=>decal(...shape[i])),jet);
      for(let j=0;j<7;j++)body.rod(decal(...shape[j]),decal(...shape[(j+1)%7]),.004,.004,pearl,5,true);
      for(const s of [-1,1])body.star(.119*s,.456+.052*s,.12,.021,.03,sun);
    }else if(frost){
      body.egg(0,.564,.071,.231,.147,.127,pearl,12);
      body.egg(0,.596,.11,.202,.102,.098,marine,12);
      body.chamfer(0,.355,.147,.326,.203,.083,carbon,slate);
      body.chamfer(0,.353,.17,.266,.163,.061,marine,0x316bb8);
      for(const s of [-1,1]){
        body.rod([s*.125,.263,.189],[s*.125,.439,.189],.021,.021,denim);
        body.rod([s*.125,.286,.189],[s*.125,.416,.189],.022,.022,aqua,7,true);
        for(const y of [.277,.421])body.rod([s*.125,y-.012,.189],[s*.125,y+.012,.189],.025,.025,pearl);
      }
      for(let j=0;j<3;j++)body.panel(0,.354,.202,.128,.012,.01,aqua,true,j*pi/3);
    }else{
      for(const s of [-1,1]){
        body.panel(.081*s,.411,.137,.065,.223,.036,pearl,false,.26*s);
        body.panel(.111*s,.499,.118,.069,.022,.048,signal,true);
        for(let j=0;j<3;j++)body.panel(s*(.068+j*.015),.446-j*.033,.164,.081,.011,.012,j===1?signal:jet,j===1,-s*.43);
      }
    }
    face.turn(0,0,0,[[-.16,.049,.067,0,-.046],[-.121,.112,.119,0,-.031],[-.067,.143,.148,0,-.016],[.052,.149,.15],[.119,.134,.131],[.165,.071,.051]],skin,10,pi/10);
    for(const s of [-1,1]){
      face.egg(.145*s,-.029,0,.029,.051,.036,skin);
      face.egg(.152*s,-.077,0,.015,.023,.016,gold);
      face.panel(.065*s,-.018,-.151,.108,.057,.04,jet,false,.09*s);
      face.panel(.065*s,-.017,-.174,.089,.037,.009,frost?aqua:0x61305d,false,.09*s);
      face.panel(.074*s,-.006,-.18,.06,.007,.005,signal,true,.09*s);
      face.panel(.134*s,-.003,-.066,.02,.023,.133,jet);
    }
    face.panel(0,-.015,-.159,.038,.019,.019,jet);
    face.panel(0,-.092,-.153,.043,.009,.009,0x932e36);
    face.egg(0,.081,.019,.169,.129,.166,hair,12);
    face.egg(0,.004,.091,.159,.116,.091,hair,12);
    if(pilot){
      for(const s of [-1,1]){
        face.chain([[.043*s,.144,-.053,.085],[.126*s,.062,-.084,.056],[.12*s,-.116,-.068,.01]],hair);
        face.chain([[.04*s,.171,.093,.018],[.129*s,.093,.096,.017],[.08*s,.04,.159,.007]],0x674067);
      }
      face.egg(0,.158,.139,.098,.092,.094,paint);
      face.chain([[0,.151,.161,.061],[-.062,.193,.224,.091],[-.116,.148,.281,.103],[-.173,.019,.299,.09],[-.236,-.067,.321,.061],[-.254,-.154,.308,.008]],hair,10);
      face.chain([[-.039,.174,.214,.025],[-.099,.176,.356,.024],[-.153,.028,.388,.017],[-.22,-.076,.354,.002]],0x6a4268,6);
      face.chain([[.036,.132,.146,.026],[.01,.088,.294,.021],[.067,-.029,.348,.011]],lemon,6);
    }else if(frost){
      face.turn(0,0,0,[[-.162,.207,.196,0,.077],[-.077,.222,.22,0,.075],[.089,.213,.22,0,.041],[.205,.179,.163,0,.019],[.244,.107,.137],[.261,0]],pearl,10);
      face.egg(0,-.012,-.145,.149,.172,.044,marine);
      face.panel(0,-.008,-.19,.193,.033,.022,aqua,true);
      face.panel(0,.147,.204,.062,.066,.018,marine);
    }else{
      face.turn(0,0,0,[[.032,.171,.164],[.067,.18,.171],[.178,.167,.165,0,0,coral],[.224,.11,.105,0,0,coral],[.23,0]],jet,12);
      face.egg(0,.055,.18,.139,.024,.116,coral);
      face.panel(0,.152,.163,.059,.029,.014,pearl);
    }
    // Earpieces are built around a lateral axis. Hood seams read from a rooftop.
    for(const s of [-1,1]){
      const x=frost?.214:.156,y=frost?.008:-.012;
      const disk=(u,v,r,c,emit=false)=>face.rod([s*(x+u),y,.008],[s*(x+v),y,.008],r,r,c,10,emit);
      disk(-.029,.007,.069,jet);disk(.007,.019,.055,paint);
      disk(.019,.023,.042,carbon);disk(.023,.027,.024,signal,true);
      face.panel(s*x,y,.064,.019,.038,.018,paint);
      if(frost){
        face.chain([[0,.258,-.011,.007],[s*.069,.24,.086,.008],[s*.114,.203,.15,.009],[s*.146,.095,.207,.009],[s*.141,-.073,.242,.009],[s*.114,-.147,.252,.009]],0x8faecb,5);
        face.panel(s*.064,-.086,.285,.051,.016,.013,marine,false,s*.22);
      }else if(pilot){
        face.rod([s*.113,.092,-.096],[s*.161,.05,-.082],.012,.014,trim,6);
        face.chain([[s*.144,-.063,-.032,.021],[s*.162,-.151,-.018,.017],[s*.179,-.184,.014,.001]],hair,5);
      }else{
        face.chain([[0,.232,0,.007],[s*.066,.219,.074,.007],[s*.121,.176,.118,.006],[s*.129,.072,.116,.007]],0x982539,5);
        face.egg(.102*s,.154,.133,.014,.017,.013,jet,6);
        face.egg(.102*s,.154,.139,.009,.011,.013,pearl,6);
      }
    }
    if(frost){
      face.chamfer(0,.01,.279,.084,.081,.02,marine,denim);
      face.star(0,.009,.292,.032,.034,aqua,true,6);
      face.chain([[0,.242,.099,.006],[0,.209,.184,.007],[0,.09,.263,.008],[0,-.064,.296,.008],[0,-.157,.279,.007]],0x8ba6ce,6);
      face.panel(0,.143,.228,.046,.046,.022,marine);
      face.panel(0,.143,.244,.031,.014,.011,pearl);
    }else if(runner){
      face.egg(0,.231,0,.03,.021,.03,jet,8);
      face.panel(0,.157,.171,.085,.04,.013,jet);
      face.panel(0,.157,.18,.069,.018,.008,pearl);
      for(let j=-2;j<=2;j++)face.panel(j*.03,.061,.264-.019*Math.abs(j),.018,.008,.059,pearl);
    }else{
      face.panel(.113,.102,.136,.054,.034,.013,carbon,false,.25);
      face.panel(.113,.102,.145,.04,.012,.007,saffron,false,.25);
    }
    face.finish();
    const muzzleAnchor=frost?[.144,.577,-.409]:[.206,.648,-.734];
    let tip,weapon,flash,batAxis,cycle;
    if(!runner){
      const gun=pulse(torso,role,glow);
      gun.root.position.set(...muzzleAnchor);gun.root.rotation.x=-.036;
      tip=gun.tip;weapon=gun.root;cycle=gun.cycle;
      flash=glow(tip,0,0,-.035,frost?0x88efff:0xffd778,.94,.8);
      if(flash)flash.visible=false;
    }else{
      const h=[.398,.295,.117],end=[.684,.792,.412];
      weapon=joint(torso,...h);
      const bat=batch(weapon,h);
      batAxis=new V(...end).sub(weapon.position).normalize();
      bat.link(h,end,-.25,.4,.029,.041,jet);
      bat.link(h,end,.25,.93,.054,.079,paint);
      bat.link(h,end,.26,.36,.057,.061,pearl);
      bat.link(h,end,.37,.43,.056,.062,signal,true);
      bat.link(h,end,.9,1,.078,.078,carbon);
      bat.link(h,end,.945,.98,.084,.084,signal,true);
      for(let j=0;j<5;j++)bat.link(h,end,.47+j*.076,.493+j*.076,.066+j*.003,.068+j*.003,j%2?slate:coral);
      bat.link(h,end,.997,1.026,.066,.063,pearl);
      bat.link(h,end,1.026,1.039,.041,.041,jet);
      bat.link(h,end,1.039,1.042,.026,.026,signal,true);
      bat.finish();
      tip=joint(weapon,end[0]-h[0],end[1]-h[1],end[2]-h[2]);
      glow(tip,0,0,0,signal,.38,.6);
    }
    for(const s of [-1,1]){
      const right=s>0;
      const shoulder=[s*(w-.012),.525,-.064];
      const elbow=runner?(right?[.363,.243,-.144]:[-.416,.359,-.312]):frost?(right?[.391,.28,-.21]:[-.201,.33,-.387]):right?[.298,.451,-.39]:[-.252,.236,-.299];
      const hand=runner?(right?[.398,.295,.117]:[-.258,.508,-.554]):right?[muzzleAnchor[0],muzzleAnchor[1]-.13,muzzleAnchor[2]+.034]:frost?[.091,.495,-.709]:[-.058,.303,-.529];
      const arm=chainRig(torso,shoulder,elbow,hand,[s*.68,-.82,0]);
      arms.push(arm);
      const coat=runner?pearl:trim;
      body.egg(...shoulder,.105,.096,.108,coat,10);
      arm.upperMesh.link(shoulder,elbow,0,.22,.107,.121,coat);
      arm.upperMesh.link(shoulder,elbow,.22,.3,.122,.116,runner?coral:jet);
      arm.upperMesh.link(shoulder,elbow,.3,.34,.12,.116,signal,true);
      arm.upperMesh.link(shoulder,elbow,.34,.7,.116,.091,coat);
      arm.upperMesh.link(shoulder,elbow,.7,.775,.097,.099,runner?jet:paint);
      arm.upperMesh.link(shoulder,elbow,.775,1,.102,.092,coat);
      arm.lowerMesh.egg(...elbow,.094,.095,.094,coat);
      arm.lowerMesh.link(elbow,hand,0,.51,.09,.086,coat);
      arm.lowerMesh.link(elbow,hand,.51,.57,.097,.09,paint);
      arm.lowerMesh.link(elbow,hand,.57,.671,.087,.079,coat);
      arm.lowerMesh.link(elbow,hand,.671,.761,.076,.069,jet);
      arm.lowerMesh.link(elbow,hand,.761,.794,.073,.073,signal,true);
      arm.lowerMesh.link(elbow,hand,.794,1,.063,.053,glove);
      if(!right||runner){
        arm.endMesh.egg(...hand,.074,.078,.073,glove);
        arm.endMesh.panel(hand[0]+s*.065,hand[1],hand[2],.027,.066,.069,trim);
        for(let j=0;j<3;j++)arm.endMesh.egg(hand[0]-.024*s,hand[1]+.024*(j-1),hand[2]-.058,.044,.015,.029,carbon);
      }
      arm.finish();
    }
    body.finish();
    const last=root.position.clone(),axis=new V(),stroke=new V(),fold=new V();
    const grip=new V(...muzzleAnchor);
    const leftGrip=arms[0].rest.clone().sub(grip).applyAxisAngle(new V(1,0,0),.036);
    const armature=arms[1],rightGrip=armature.rest.clone().sub(grip).applyAxisAngle(new V(1,0,0),.036);
    const carrier=new T.Quaternion(),wrist=new T.Quaternion(),barrel=new V(0,0,-1);
    let footPhase=role*.92,runX=0,runZ=-1,stride=0;
    return {root,tip,update(t,dt=0,walk=0,pose=0,skill='',lift=0,landing=0,vy=0,roll=null,shotPulse=0){
      const k=t*2.41+role,phase=roll?.phase||0;
      const tuck=ease(Math.min(phase,1-phase)/.22),spin=ease((phase-.04)/.92);
      axis.set(roll?.z||0,0,-(roll?.x||0)).normalize();
      if(axis.lengthSq()<.01)axis.set(-1,0,0);
      axle.position.set(0,1-.20*tuck+.05*S(pi*spin),0);
      axle.quaternion.setFromAxisAngle(axis,tau*spin);
      rig.position.set(0,-1,.294*tuck);
      // Animate along the actual displacement, including strafing and reversing.
      const dx=root.position.x-last.x,dz=root.position.z-last.z;
      const dist=Math.hypot(dx,dz),yaw=root.rotation.y;
      last.copy(root.position);
      if(walk>.05&&!roll&&dist>.0001&&dist<.89){
        const gain=1-Math.exp(-dt*19);
        runX+=gain*((C(yaw)*dx-S(yaw)*dz)/dist-runX);
        runZ+=gain*((S(yaw)*dx+C(yaw)*dz)/dist-runZ);
        footPhase+=dist*3.62;
      }
      stride=Math.min(clamp01(walk),stride+dt*9);
      const run=stride*(1-lift)*(1-tuck);
      const cast=clamp01(pose)*(1-tuck),kick=clamp01(shotPulse)*(1-tuck);
      const pulse=S(pi*cast),swing=runner&&(skill==='A'||skill==='W'||skill==='Q'||skill==='R'||skill==='E');
      const primary=skill==='A'?clamp01(cast/.84):cast;
      const power=runner?S(pi*primary):pulse;
      const drop=.14*landing+(.054-.026*C(2*footPhase))*run+.065*tuck;
      for(let i=0;i<2;i++){
        const l=limbs[i],side=i?1:-1,s=S(footPhase)*side,free=Math.max(0,C(footPhase)*side);
        const foot=l.end.position;
        l.start.y=.909-drop;
        foot.copy(l.rest);
        foot.x+=(side*.161+runX*.314*s-foot.x)*run;
        foot.z+=(runZ*.367*s-foot.z)*run;
        foot.y+=.229*free*free*run;
        foot.lerp(fold.set(side*.184,.142+(i?.184:.439)*lift,(i?.414:-.34)+.022*vy),lift);
        foot.lerp(fold.set(side*.154,.71,.117),tuck);
        l.end.rotation.x=run*free*free*(.39*s-.22)-lift*(i?.63:.16)-.35*tuck;
        l.end.rotation.y=-side*(.11*run+.18*tuck);
        l.move(Math.max(run,lift,tuck,landing));
      }
      torso.position.y=.88-drop+.007*S(k);
      torso.rotation.set((runner?-.11:0)+.009*C(k)-.123*run-.19*landing-.18*lift-1.05*tuck+.046*kick,
        .054*S(footPhase)*run+(runner?.38*power:.015*cast),-.091*runX*run+.02*lift);
      head.rotation.set(-.12*torso.rotation.x-.39*tuck-.092*power,.057*S(k*.71)-torso.rotation.y*.69,
        .025*C(k)-.09*runX*run);
      const left=arms[0].end.position,right=arms[1].end.position;
      if(!runner){
        const focus=skill==='Q'?pulse:0,ward=skill==='W'?pulse:0,lob=skill==='E'?pulse:0,ult=skill==='R'?cast:0;
        cycle(kick*kick,ult);
        weapon.position.copy(grip);
        weapon.position.x-=.045*focus+.059*ult;
        weapon.position.y+=.063*kick+.033*focus+.041*lob+.039*ult-.047*run-.028*lift;
        weapon.position.z+=.081*kick+.029*focus+.076*ward+.071*lob+.024*ult+.04*lift;
        weapon.position.lerp(fold.set(.103,.386,-.435),tuck);
        weapon.rotation.set(-.036+.133*kick+.143*lob+.061*ult+.093*run+.15*landing+.141*lift+1.12*tuck,
          .055*ward-.021*cast+.27*tuck,-.12*ward-.062*lob-.073*ult-.39*tuck);
        // Keep the barrel parallel to the roll axis and above the pavement.
        if(tuck>0){
          stroke.copy(axis);
          if(Math.abs(stroke.z)<.0001?stroke.x>0:stroke.z>0)stroke.negate();
          carrier.setFromUnitVectors(barrel,stroke);
          carrier.premultiply(wrist.copy(torso.quaternion).invert());
          weapon.quaternion.slerp(carrier,tuck);
        }
        right.copy(rightGrip).applyQuaternion(weapon.quaternion).add(weapon.position);
        if(frost){
          left.copy(leftGrip).applyQuaternion(weapon.quaternion).add(weapon.position);
          arms[0].end.quaternion.copy(weapon.quaternion);
        }else{
          left.copy(arms[0].rest);
          left.x-=.066*run+.219*ward+.164*lob+.083*lift-.114*focus-.153*ult;
          left.y+=.207*focus+.221*ward+.224*lob+.176*ult-.089*run;
          left.z+=.124*run*S(footPhase)-.179*ward+.091*lob-.066*ult-.038*focus;
          left.lerp(fold.set(-.181,.278,-.401),tuck);
          arms[0].end.rotation.set(.47*ward+.12*ult,.09*lift,-.31*lob);
        }
        if(flash)flash.visible=kick>.16;
        if(flash?.visible){
          flash.material.opacity=.95*kick;
          flash.scale.setScalar(.75*kick+.19);
        }
      }else{
        // Sweep a free bat from the planted right wrist; Q strikes three times.
        const wind=skill==='W',dash=skill==='E',final=skill==='R',triple=skill==='Q';
        const interval=1-primary;
        // Match the three lane strikes in blades.js, at 65, 168 and 271 ms.
        const beat=(interval*.4-.065)*pi/.103;
        const f=triple?.78*S(beat):S((interval-.32)*pi);
        const reach=triple?.68+Math.abs(C(beat))*.32:1;
        const arc=wind?1.5:dash?.4:final?1.28:.99;
        const strike=swing?Math.min(1,4*power):0;
        right.copy(armature.rest);
        right.y+=.083*run-.022*lift;
        right.z+=.13*S(footPhase)*run;
        right.lerp(fold.set(.358-.372*f*arc,.371+(final?.24:.147)*power,-.111-.427*reach),strike);
        right.lerp(fold.set(.29,.273,-.219),tuck);
        left.copy(arms[0].rest);
        left.x-=.13*power;left.z+=.173*power-.098*run*S(footPhase);
        left.y-=.08*run-.072*lift;
        left.lerp(fold.set(-.253,.309,-.23),tuck);
        stroke.copy(batAxis).lerp(fold.set(-f*arc,final?.42:-.12,-.91*reach).normalize(),strike);
        stroke.lerp(fold.set(.68,.12,.67),tuck).normalize();
        weapon.quaternion.setFromUnitVectors(batAxis,stroke);
        armature.end.quaternion.copy(weapon.quaternion);
      }
      const active=Math.max(run,lift,tuck,cast,kick);
      arms[0].move(active,!frost);
      armature.move(active,runner);
      if(runner)weapon.position.copy(right);
    }};
  }
  return {person,first,pulse,batch};
})();
function makeCrew(role,glow){return streetModels.person(role,glow)}
function makeSidearm(glow){return streetModels.first(glow)}
