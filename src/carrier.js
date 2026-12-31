// The carrier faces +Z. Its neutral ground anchor is owned by the battle.
function makeCarrier(glow){
  const T=THREE,V=T.Vector3,pi=Math.PI,TAU=pi*2,sin=Math.sin,cos=Math.cos;
  const sat=n=>Math.max(0,Math.min(1,n)),ease=n=>n*n*(3-2*n);
  const ink=0x101120,voidColor=0x080916,plum=0x30283f,hull=0x4c4868,metal=0x8588a9;
  const ivory=0xffe6b8,brass=0xc68b52,coral=0xe33d26,orange=0xfc7826,red=0xff1b31;
  const amber=0xff9229,cyan=0x35efff,white=0xfffae2,ice=0x71edff;
  function node(parent,name,x=0,y=0,z=0){
    const o=new T.Group();o.name=name;o.position.set(x,y,z);parent?.add(o);return o;
  }
  const root=node(null,'Carrier'),body=node(root,'Fuselage',0,2.35,0);
  const zones=[0,1,2].map(()=>({
    shell:new T.MeshPhongMaterial({vertexColors:true,flatShading:true,shininess:27,specular:0x685884}),
    light:new T.MeshBasicMaterial({vertexColors:true})
  }));
  // Chamfered box with broad bevels to pick up the warm sky and cool street lights.
  function armor(){
    const p=[],border=[[-.34,-.5],[.34,-.5],[.5,-.34],[.5,.34],[.34,.5],[-.34,.5],[-.5,.34],[-.5,-.34]];
    const v=(i,z)=>{const [x,y]=border[i%8],k=z===.5?.87:1;p.push(k*x,k*y,z)};
    for(let i=0;i<8;i++){
      p.push(0,0,.5);v(i,.5);v(i+1,.5);
      p.push(0,0,-.5);v(i+1,-.5);v(i,-.5);
      for(const [a,b] of [[-.5,.22],[.22,.5]]){
        v(i,a);v(i+1,a);v(i+1,b);v(i,a);v(i+1,b);v(i,b);
      }
    }
    return new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(p,3));
  }
  const geo={box:new T.BoxGeometry(),armor:armor(),tube:new T.CylinderGeometry(1,1,1,12),
    ring:new T.TorusGeometry(1,.055,4,24),cone:new T.CylinderGeometry(.04,1,1,8),
    sphere:new T.IcosahedronGeometry(1,1),gem:new T.OctahedronGeometry()};
  const temp=new T.Object3D(),vertex=new V(),pigment=new T.Color();
  // Batch by material and articulation, not by rivet. No per-frame geometry builds.
  function batch(parent,zone=2){
    const bins=[[],[]];
    function add(shape,x,y,z,w,h,d,c,lit=false,rx=0,ry=0,rz=0){
      const g=geo[shape],a=g.attributes.position,idx=g.index,buf=bins[+lit];
      temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.rotation.set(rx,ry,rz);
      temp.updateMatrix();pigment.set(c);
      for(let i=0;i<(idx?idx.count:a.count);i++){
        vertex.fromBufferAttribute(a,idx?idx.getX(i):i).applyMatrix4(temp.matrix);
        buf.push(vertex.x,vertex.y,vertex.z,pigment.r,pigment.g,pigment.b);
      }
    }
    function finish(){
      bins.forEach((data,i)=>{
        if(!data.length)return;
        const buf=new T.InterleavedBuffer(new Float32Array(data),6),g=new T.BufferGeometry();
        g.setAttribute('position',new T.InterleavedBufferAttribute(buf,3,0));
        g.setAttribute('color',new T.InterleavedBufferAttribute(buf,3,3));
        if(!i)g.computeVertexNormals();
        const o=new T.Mesh(g,i?zones[zone].light:zones[zone].shell);
        o.castShadow=o.receiveShadow=!i;parent.add(o);
      });
    }
    return {
      add,finish,plate:(x,y,z,w,h,d,c,a=0)=>add('armor',x,y,z,w,h,d,c,false,0,0,a),
      bar:(x,y,z,w,h,d,c,a=0,l=false)=>add('box',x,y,z,w,h,d,c,l,0,0,a),
      drum:(x,y,z,r,d,c,l=false)=>add('tube',x,y,z,r,d,r,c,l,pi/2),
      ring:(x,y,z,r,c,l=true)=>add('ring',x,y,z,r,r,r,c,l)
    };
  }
  const main=batch(body);
  main.plate(0,.08,-.35,2.18,1.8,1.95,plum);
  main.plate(0,.32,-.49,1.85,1.48,2.08,hull);
  main.plate(0,.94,-.35,1.23,.29,1.32,coral);
  main.plate(0,1.12,-.33,.81,.15,.83,ink);
  main.bar(0,1.12,.095,.59,.042,.038,amber,0,true);
  main.drum(0,0,.36,.94,.75,ink);
  main.drum(0,0,.65,.836,.335,brass);
  main.drum(0,0,.75,.785,.23,voidColor);
  main.ring(0,0,.86,.727,coral);
  for(const s of [-1,1]){
    // Backward swept stabilisers and running lights.
    main.add('armor',s*.86,1.12,-.87,.22,1.19,.62,ink,false,-.4,0,-s*.27);
    main.add('armor',s*.97,1.47,-1,.24,.42,.65,orange,false,-.4,0,-s*.27);
    main.bar(s*1.018,1.624,-.76,.14,.046,.065,white,0,true);
    main.plate(s*.82,-.51,-.16,.49,.91,1.45,hull,s*.36);
    main.drum(s*.88,-.74,.52,.19,.19,ink);
    main.drum(s*.88,-.74,.63,.104,.06,orange,true);
    main.plate(s*1.074,.08,-.12,.45,.54,.92,ink);
    for(let i=0;i<3;i++)main.bar(s*1.128,.16-i*.111,.353,.22,.05,.033,amber,0,true);
    // Cooling louvers remain on the central hull after wing separation.
    for(let j=0;j<4;j++)main.add('box',s*1.086,.61,-.33-j*.196,.074,.42,.113,metal,false,-.32);
    main.add('tube',s*.59,.23,-1.36,.37,.33,.37,ink,false,pi/2);
    main.ring(s*.59,.23,-1.53,.275,amber);
  }
  // Paired intakes, dorsal antennae and tail exhausts are exposed to rooftop fire.
  for(const s of [-1,1]){
    main.plate(.636*s,.93,-.237,.31,.36,1.058,ink,s*.104);
    for(let j=0;j<5;j++){
      const z=-.64+.178*j;
      main.add('box',.626*s,1.103,z,.25,.091,.108,metal,false,.282,0,.098*s);
      main.bar(.626*s,1.123,z+.051,.171,.019,.033,j===4?ivory:orange,0,true);
    }
    main.add('tube',.286*s,1.194,-.607,.084,.224,.084,plum);
    main.add('tube',.286*s,1.364,-.607,.029,.189,.029,metal);
    main.add('tube',.286*s,1.47,-.607,.041,.054,.041,amber,true);
    main.drum(.59*s,.23,-1.543,.239,.065,voidColor);
    main.drum(.59*s,.23,-1.581,.089,.029,amber,true);
    for(let j=0;j<8;j++){
      const a=j*pi/4;
      main.bar(.59*s+.161*cos(a),.23+.161*sin(a),-1.585,.122,.037,.03,hull,a+.42);
    }
    main.bar(.312*s,.863,-1.319,.367,.044,.057,coral,0,true);
    main.plate(.634*s,-.447,-1.313,.38,.433,.23,metal,-s*.122);
    for(let j=0;j<3;j++)main.bar(.627*s,-.34-j*.097,-1.437,.222,.042,.043,ink,-s*.122);
  }
  main.plate(0,1.195,-.267,.372,.061,.497,hull);
  for(let i=-1;i<=1;i++)main.bar(0,1.229,-.224+i*.109,.222,.017,.044,i?amber:ivory,0,true);
  main.plate(0,.083,-1.42,.423,.662,.307,hull);
  main.bar(0,.105,-1.582,.212,.043,.028,amber,0,true);
  main.finish();
  const reactor=node(body,'Reactor',0,0,.855),eye=batch(reactor);
  eye.drum(0,0,.014,.595,.085,plum);
  eye.ring(0,0,.075,.558,amber);
  eye.drum(0,0,.079,.453,.096,voidColor);
  eye.ring(0,0,.141,.417,red);
  eye.add('sphere',0,0,.158,.349,.349,.175,0xeb082a,true);
  eye.add('sphere',0,0,.247,.241,.241,.121,0xff6635,true);
  eye.add('gem',0,0,.365,.085,.217,.027,white,true);
  for(let j=0;j<12;j++){
    const a=j*pi/6;
    eye.bar(.571*cos(a),.571*sin(a),.083,.093,.073,.052,j%3?metal:ivory,a);
    eye.bar(.573*cos(a),.573*sin(a),.118,.024,.039,.022,j%3?ink:orange,a,j%3===0);
  }
  eye.finish();
  const dial=node(body,'Gyroscope',0,0,.97),rotor=batch(dial);
  for(let i=0;i<16;i++){
    const a=TAU*i/16;
    rotor.bar(.497*cos(a),.497*sin(a),.004,i%4?.053:.109,i%4?.032:.089,.044,i%4?orange:ivory,a,true);
  }
  rotor.finish();
  const pupil=glow(reactor,0,0,.44,red,1.62,.72);
  const core=node(body,'Core target',0,0,1.11);
  const jaws=[];
  for(const s of [-1,1]){
    const half=node(body,'Carapace'),b=batch(half);
    b.plate(s*.771,.58,.692,.712,.53,.62,coral,s*.39);
    b.plate(s*.79,.616,.948,.58,.225,.192,orange,s*.39);
    b.bar(s*.84,.614,1.051,.342,.046,.039,ivory,s*.39);
    b.plate(s*.98,.118,.713,.355,.536,.529,metal,-s*.17);
    b.plate(s*.731,-.487,.744,.352,.87,.45,hull,-s*.645);
    b.plate(s*.47,-.728,.772,.53,.255,.488,coral,s*.06);
    for(let i=0;i<3;i++)b.bar(s*(.33+.127*i),-.737,1.019,.071,.17,.044,ink,-s*.26);
    b.bar(s*.84,-.343,.982,.098,.215,.038,amber,-s*.645,true);
    for(let i=0;i<3;i++){
      b.bar(s*(.889+i*.017),.047+i*.082,.987,.158,.036,.047,ink,-s*.17);
      b.bar(s*(.893+i*.017),.049+i*.082,1.016,.117,.018,.017,i===2?ivory:amber,-s*.17,true);
    }
    b.drum(.588*s,.666,1.014,.056,.072,plum);
    b.drum(.588*s,.666,1.056,.028,.023,brass);
    b.finish();jaws.push(half);
  }

  const wings=[];
  for(let i=0;i<2;i++){
    const s=i?1:-1,light=i?amber:cyan,accent=i?coral:0x1784a1;
    const wing=node(body,i?'Launch bay':'Thrust engine',s*2.25,0,0);
    const target=node(wing,i?'Pod target':'Engine target',0,0,.72);
    const w=batch(wing,i);
    // Split spars, overlapping leading-edge plates and outer wingtip fences.
    w.plate(-s*.7,.122,-.216,1.047,.562,.88,ink,s*.165);
    for(let j=0;j<3;j++){
      const x=-s*(.93-.31*j),y=.36+j*.146,z=-.155-j*.055;
      w.plate(x,y,z,.43,.44,1.026,hull,s*.264);
      w.plate(x,y+.132,z+.079,.39,.191,1.01,j===1?ivory:orange,s*.264);
    }
    w.plate(s*.663,.202,-.46,.47,1.289,1.98,hull,-s*.26);
    w.add('armor',s*.872,.79,-.805,.278,1.104,1.016,coral,false,-.52,0,-s*.224);
    w.bar(s*.968,1.143,-.53,.125,.076,.139,white,0,true);
    w.plate(s*.757,-.284,-.1,.295,.96,1.273,orange,s*.299);
    for(let j=0;j<3;j++)w.bar(s*(.779+.035*j),-.342-.126*j,.557,.203,.058,.064,ink,s*.299);
    w.plate(0,.015,-.084,1.41,1.417,1.49,ink);
    w.plate(0,.535,-.206,1.257,.544,1.457,accent);
    w.bar(0,.743,.563,.638,.053,.041,ivory);
    for(let j=0;j<3;j++){
      w.bar(-s*.677,-.266+.104*j,.657,.147,.047,.027,brass,s*.172);
      w.bar(s*.703,.225+.084*j,.539,.118,.038,.029,ivory,-s*.225);
    }
    for(let j=0;j<4;j++)w.bar(0,.821,-.711+j*.22,.632,.048,.091,ink);
    w.plate(0,-.627,-.081,1.044,.302,1.215,hull);
    w.add('tube',0,-.768,-.127,.404,.211,.404,ink);
    w.add('tube',0,-.875,-.127,.335,.077,.335,light,true);
    w.drum(0,0,.546,.669,.323,metal);
    w.drum(0,0,.675,.607,.156,voidColor);
    const module=node(wing,i?'Silo rack':'Compressor'),spin=batch(module,i);
    if(!i){
      w.ring(0,0,.766,.571,cyan);
      w.ring(0,0,.767,.438,0x287caf);
      w.drum(0,0,.754,.293,.061,ink);
      w.ring(0,0,.805,.248,cyan);
      w.add('cone',0,0,.907,.202,.285,.202,ivory,false,pi/2);
      for(let j=0;j<12;j++){
        const a=TAU*j/12;
        spin.bar(.402*cos(a),.402*sin(a),.785,.272,.078,.056,j%2?metal:hull,a+.414);
      }
      w.drum(0,0,-.949,.555,.545,plum);
      w.drum(0,0,-1.222,.499,.122,ink);
      w.ring(0,0,-1.292,.41,cyan);
    }else{
      w.ring(0,0,.758,.594,orange);
      for(let j=0;j<7;j++){
        const a=j*pi/3,x=j?.374*cos(a):0,y=j?.374*sin(a):0;
        spin.drum(x,y,.754,.178,.223,brass);
        spin.drum(x,y,.799,.145,.18,voidColor);
        spin.drum(x,y,.873,.099,.04,red,true);
        spin.add('cone',x,y,.942,.093,.132,.093,amber,true,pi/2);
      }
    }
    for(let j=0;j<4;j++){
      const a=pi*(.25+j*.5);
      w.drum(.68*cos(a),.68*sin(a),.677,.049,.069,ivory);
    }
    // Separate readouts distinguish the engine and launcher from all azimuths.
    for(const side of [-1,1]){
      w.bar(.468*side,.797,-.246,.084,.036,1.104,brass);
      w.bar(.468*side,.822,-.29,.047,.024,.86,light,0,true);
      for(let j=0;j<4;j++)w.bar(.469*side,.842,-.696+.271*j,.097,.026,.033,ink);
    }
    for(let j=0;j<4;j++)w.bar(0,.847,-.72+j*.22,.504,.012,.026,j===3?ivory:light,0,true);
    w.add('tube',.872*s,.079,-.372,.216,.191,.216,ink,false,0,0,pi/2);
    w.add('tube',.965*s,.079,-.372,.171,.058,.171,metal,false,0,0,pi/2);
    w.add('tube',.991*s,.079,-.372,.098,.044,.098,light,true,0,0,pi/2);
    for(let j=0;j<4;j++)w.bar(.011,.403-j*.145,-.864,.82,.06,.055,metal);
    if(i){
      w.plate(0,.027,-.81,.884,.788,.242,plum);
      for(let j=-1;j<=1;j++){
        w.bar(0,.039+.175*j,-.936,.65,.099,.058,ink);
        w.bar(0,.035+.175*j,-.971,.561,.054,.038,orange,0,true);
      }
    }else{
      w.drum(0,0,-1.278,.325,.086,voidColor);
      w.drum(0,0,-1.33,.109,.058,metal);
      for(let j=0;j<10;j++){
        const a=TAU*j/10;
        spin.bar(.232*cos(a),.232*sin(a),-1.35,.223,.042,.048,metal,a+.281);
      }
    }
    w.finish();spin.finish();
    const flame=node(wing,'Lift jet',0,-.902,-.13),jet=batch(flame,i);
    jet.add('cone',0,-.235,0,.228,.47,.228,i?0xff511f:0x386fff,true,pi);
    jet.add('cone',0,-.179,0,.292,.391,.292,light,true,pi);
    jet.add('cone',0,-.128,0,.309,.272,.309,i?0xffde72:0xc7fbff,true,pi);
    jet.finish();
    const halo=glow(wing,0,0,.985,light,1.65,.48);
    const wash=glow(wing,0,-.955,-.127,light,1.41,.67);
    wings.push({s,wing,target,module,flame,halo,wash,light,age:-1,start:new V(),spin:new T.Quaternion()});
  }

  // Paired retractable monowheels. Tyres are anchored to the road during the dash.
  const trucks=[];
  for(const s of [-1,1]){
    const fork=node(root,'Outrigger'),b=batch(fork);
    b.plate(-s*.232,.474,-.064,.29,.878,.302,ink,s*.454);
    b.plate(-s*.223,.517,.135,.143,.65,.141,metal,s*.454);
    b.plate(0,.297,.267,.429,.389,.778,coral,s*.05);
    b.bar(0,.296,.669,.221,.047,.048,ivory,0,true);
    b.plate(s*.183,.111,.049,.14,.515,.37,brass);
    b.add('tube',s*.18,0,0,.136,.214,.136,ink,false,0,0,pi/2);
    b.finish();
    const wheel=node(fork,'Road wheel'),t=batch(wheel);
    t.add('tube',0,0,0,.393,.389,.393,ink,false,0,0,pi/2);
    t.add('tube',0,0,0,.288,.401,.288,metal,false,0,0,pi/2);
    for(let j=0;j<12;j++){
      const a=TAU*j/12;
      t.add('box',0,.388*cos(a),.388*sin(a),.394,.038,.104,plum,false,a);
    }
    for(let i=0;i<6;i++){
      const a=TAU*i/6;
      t.add('tube',s*.21,.21*cos(a),.21*sin(a),.037,.029,.037,brass,false,0,0,pi/2);
      t.add('box',0,.391*cos(a+.259),.391*sin(a+.259),.361,.017,.063,metal,false,a+.259);
    }
    t.finish();trucks.push({s,fork,wheel});
  }
  Object.values(geo).forEach(g=>g.dispose());

  // The falling pods, debris and smoke stay at their world impact positions as
  // the carrier moves away. The single particle batch is only drawn on impact.
  const particles=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),
    new T.MeshPhongMaterial({flatShading:true,shininess:2,emissive:0x1f172a}),128);
  particles.frustumCulled=false;particles.visible=false;particles.instanceMatrix.setUsage(T.DynamicDrawUsage);
  root.add(particles);
  const bursts=[],local=new T.Matrix4(),worldQ=new T.Quaternion(),origin=new V();
  function burst(position,power,smokeOnly=false){
    bursts.push({p:position.clone(),power,smokeOnly,t:0});
  }
  function spray(dt,quiet){
    let n=0;
    for(let j=bursts.length-1;j>=0;j--){
      const b=bursts[j];b.t+=dt;
      if(b.t>=1.48){bursts.splice(j,1);continue}
      for(let k=0;k<29&&n<particles.instanceMatrix.count;k++){
        const smoke=k<10;
        if(!smoke&&b.smokeOnly)break;
        const u=b.t/((smoke?1.48:.84)-.153*(k%4));
        if(u>=1)continue;
        const a=k*2.4,dist=(smoke?1.29:2.41)*b.power*u*(.63+.47*cos(k*13));
        const height=smoke?u*(1.52+.61*cos(k*17)):sin(u*pi)*(1.2+.71*sin(k));
        temp.position.set(b.p.x+cos(a)*dist,Math.max(.106,b.p.y*(1-u)+b.power*height),b.p.z+sin(a)*dist).applyMatrix4(local);
        temp.rotation.set(a,u*5,a+u*12);
        const r=(smoke?.28*sin(pi*u):.061*(1-u))*b.power;
        temp.scale.set(r,r*(smoke?1.24:3.2),r);temp.updateMatrix();
        pigment.set(smoke?(u<.23&&!quiet&&!b.smokeOnly?orange:k%2?hull:plum):quiet?orange:k%3?amber:white);
        if(!quiet&&(!smoke||u<.23&&!b.smokeOnly))pigment.multiplyScalar(2.1);
        particles.setMatrixAt(n,temp.matrix);particles.setColorAt(n++,pigment);
      }
    }
    particles.count=n;particles.visible=n>0;
    if(n){particles.instanceMatrix.needsUpdate=true;particles.instanceColor.needsUpdate=true}
  }
  let clock=0,open=0,landed=false,death=-1,spinTime=0;
  const targetColor=new T.Color();
  function update(t,dt=0,state={}){
    const {phase=1,left=1,right=1,health=1,flash=[],frozen=false,wind=0,dash=0,
      attack='',land=0,dead=false,lowFlash=false}=state;
    const drop=sat(land),fly=1-drop,pace=frozen?0:dt;
    clock+=pace;spinTime+=pace*(1+dash*5);
    if(phase>=3)open=Math.min(1,open+dt*1.94);
    const reveal=ease(open),pulse=attack==='pulse'?wind:0,pressure=Math.max(0,1-health);
    const aliveLeft=left>0,aliveRight=right>0,tilt=Number(aliveRight)-Number(aliveLeft);
    const lean=sin(clock*1.71)*.034;
    body.position.set(0,1.5+.85*fly+sin(clock*2.45)*.092*fly-.078*dash+.094*wind,0);
    body.rotation.set(.029*sin(clock*1.59)*fly+.127*dash-.09*wind,lean*.6,(lean+.135*tilt)*fly);
    body.scale.setScalar(1);
    reactor.position.z=.855+.204*reveal+.042*pulse;
    reactor.scale.setScalar(1+.31*reveal+.08*pulse);
    core.position.z=1.11+.204*reveal;
    dial.rotation.z+=pace*(1.31+reveal*2.5+pulse*2);dial.position.z=reactor.position.z+.117;
    dial.scale.setScalar(reactor.scale.x);
    pupil.material.color.set(frozen?ice:state.exposed?0xffd469:red);
    pupil.material.opacity=(frozen?.39:lowFlash?.44:.65)+.19*wind;
    pupil.scale.setScalar(1.56+.24*pressure+reveal*.69+wind*(lowFlash?.41:1.15)+.102*sin(clock*5));
    for(let i=0;i<3;i++){
      const f=sat(flash[i]||0),z=zones[i];
      z.shell.emissive.set(frozen?0x10507d:0x000000);
      z.shell.emissive.lerp(targetColor.set(0xffd493),f*(lowFlash?.17:.69));
      z.light.color.set(frozen?0x919acb:0xffffff);
      if(i===2&&reveal>0&&!frozen)z.light.color.g=1-reveal*.22*(.5+.5*sin(clock*5));
    }
    for(let i=0;i<2;i++){
      const {fork,wheel,s}=trucks[i];
      const deploy=ease(sat(drop*1.37));
      fork.position.set(s*(.66+.48*deploy),.41+.85*fly+.573*(1-deploy),.044+.1*deploy);
      fork.rotation.z=s*(1-deploy)*1.25;
      wheel.rotation.x=spinTime*4.88;
      fork.scale.setScalar(1);
      const jaw=jaws[i];jaw.position.set(s*(.399*reveal+.04*wind),.082*reveal,-.113*reveal);
      jaw.rotation.y=s*.56*reveal;
    }
    root.updateWorldMatrix(true,false);local.copy(root.matrixWorld).invert();
    if(!landed&&drop>.93){
      landed=true;burst(root.getWorldPosition(origin),1.29,true);
    }
    if(dead){
      if(death<0){death=0;burst(core.getWorldPosition(origin),1.68)}
      death+=dt;body.position.y-=sat(death*2)*.64;body.rotation.z+=death*.83;
      body.scale.setScalar(1-ease(sat(death*1.77)));
      body.visible=death<.56;
      for(const {fork,s} of trucks){
        fork.rotation.z=-s*death*1.71;fork.position.x+=s*death*1.41;
        fork.scale.setScalar(1-ease(sat((death-.24)*3.9)));
        fork.visible=death<.5;
      }
    }
    for(let i=0;i<2;i++){
      const w=wings[i],{wing,module,flame,halo,wash,s,light}=w;
      const integrity=i?right:left,boost=attack===(i?'drone':'dash')?wind:0;
      if(w.age<0&&(integrity<=0||dead)){
        wing.getWorldPosition(w.start);wing.getWorldQuaternion(w.spin);
        burst(w.start,.78);
        root.add(wing);w.age=0;flame.visible=halo.visible=wash.visible=false;
      }
      if(w.age>=0){
        if(!wing.visible)continue;
        const u=sat(w.age/.72);w.age+=dt;
        const p=sat(w.age/.72);
        wing.position.copy(w.start);
        wing.position.x+=s*(.76*p+.19*sin(pi*p));
        wing.position.y+=(.92-w.start.y)*p*p+.23*sin(pi*p)+.13*Math.max(0,sin((w.age-.72)*16))*Number(w.age>.72&&w.age<.92);
        wing.position.z+=.456*p;
        if(u<1&&p===1)burst(wing.position,1);
        wing.position.applyMatrix4(local);
        wing.quaternion.copy(root.getWorldQuaternion(worldQ).invert()).multiply(w.spin);
        wing.rotateZ(-s*p*1.34);wing.rotateX(p*.731);
        wing.scale.setScalar(1-ease(sat((w.age-.97)*2.19)));
        wing.visible=w.age<1.425;
        continue;
      }
      wing.position.set(s*2.25,.037*sin(clock*3+s)-.102*(1-integrity),-.138*boost);
      wing.rotation.set(-.125*boost,0,s*(.025*sin(clock*3)+.155*(1-integrity)));
      module.rotation.z+=pace*(i?.33+boost*2.21:4.38+boost*9);
      flame.scale.y=.9+.16*sin(clock*18+s)+.71*boost+.48*dash;
      halo.material.color.set(frozen?ice:light);wash.material.color.set(frozen?ice:light);
      halo.material.opacity=(lowFlash?.27:.43)+boost*.31;
      halo.scale.setScalar(1.55+boost*.72+.08*sin(clock*4));
      wash.material.opacity=.65+.08*sin(clock*6+s);
      if(integrity<.37&&pace>0&&Math.floor(clock*2.6)!==Math.floor((clock-pace)*2.6))
        burst(wing.getWorldPosition(origin),.52,true);
    }
    if(bursts.length||particles.visible)spray(dt,lowFlash);
  }
  function reset(){
    clock=open=spinTime=dial.rotation.z=0;landed=false;death=-1;
    bursts.length=0;particles.visible=false;body.visible=true;
    for(const tr of trucks)tr.fork.visible=true;
    for(const w of wings){
      if(w.wing.parent!==body)body.add(w.wing);
      w.age=-1;w.module.rotation.z=0;w.wing.scale.setScalar(1);
      w.wing.visible=w.flame.visible=w.halo.visible=w.wash.visible=true;
    }
    update(0,0);
  }
  reset();
  return {root,parts:[wings[0].target,wings[1].target,core],update,reset};
}
