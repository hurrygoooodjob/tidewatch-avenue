// City interactions are visual. The combat simulation owns all targets and damage.
function makeAtmosphere(scene,glow,avenue,street){
  const T=THREE,V=T.Vector3,tau=Math.PI*2,{sin,cos,min,max}=Math;
  const group=new T.Group();group.name='潮汐大道 · 街区反馈';scene.add(group);
  const reduced=()=>typeof lowFlash!=='undefined'&&lowFlash;
  const sat=v=>min(1,max(0,v));
  const smooth=v=>(v=sat(v),v*v*(3-2*v));
  let seed=3754;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const direction=new V(),axis=new V(0,1,0),transform=new T.Object3D(),tint=new T.Color();

  // All street lights keep their original colors. Cache a circuit for each short section.
  // Distant hotels and headlights have independent supplies.
  const circuits=new Map(),changed=new Set(),golden=new T.Color(0xffb23b);
  function circuit(x,z){
    const k=Math.round(x)*1000+Math.round(z);
    if(!circuits.has(k))circuits.set(k,{x,z,power:1,gold:0,items:[]});
    return circuits.get(k);
  }
  for(const f of [...avenue.fixtures,...street.fixtures])circuit(f.x,f.z).items.push(f);
  function bind(items,select){
    return items.filter(Boolean).map(item=>{
      const {x,z}=select(item).position;
      return {item,bus:circuit(x,z)};
    });
  }
  const signs=bind(avenue.panels,s=>s),halos=bind(avenue.glints,s=>s);
  const lamps=bind(street.lamps.filter(l=>l.sprite),s=>s.sprite),sources=bind(street.sources,s=>s.light);
  const cars=bind(street.vehicles,c=>c.root);
  const sweep={p:new V(),x:0,z:0,len:0,age:10},fault=new V();
  let powerMode='',powerAge=0,dirty=false,gustAge=10;
  function lighting(dt){
    sweep.age+=dt;powerAge+=dt;
    const quiet=reduced(),limit=quiet?.34:1;
    // Darkness remains near the landing site. Restore one storefront at a time from the relay.
    if(dirty){
      for(const b of circuits.values()){
        const dz=b.z-fault.z,range=Math.abs(dz)+.13*Math.abs(b.x-fault.x);
        const outage=1-smooth((range-12)/9);
        const delay=.13*Math.floor(max(0,14-b.z)/4)+(b.x<0?.075:0);
        const phase=powerMode==='restore'?(powerAge-delay)/.17:(powerAge-.019*range)/.16;
        const rise=smooth(phase);
        let power=1,gold=0;
        if(powerMode){
          const amount=outage*(powerMode==='restore'?1-rise:rise);
          power=1-(quiet?.77:.957)*amount;
          if(powerMode==='restore')gold=.57*limit*outage*sin(Math.PI*sat(phase*.41));
        }
        if(sweep.age<.73){
          const x=b.x-sweep.p.x,z=b.z-sweep.p.z;
          const along=x*sweep.x+z*sweep.z,across=Math.abs(x*sweep.z-z*sweep.x);
          const elapsed=sweep.age-max(0,along)*.009;
          const pass=smooth((along+5)/4)*smooth((sweep.len+5-along)/4)*smooth((12-across)/6);
          gold+=limit*pass*smooth(elapsed/.072)*(1-smooth((elapsed-.07)/.32));
        }
        if(b.power===power&&b.gold===gold)continue;
        b.power=power;b.gold=gold;
        for(const f of b.items){
          tint.copy(f.col).multiplyScalar(power);
          tint.r+=golden.r*gold*.77;tint.g+=golden.g*gold*.77;tint.b+=golden.b*gold*.77;
          f.inst.setColorAt(f.i,tint);changed.add(f.inst);
        }
      }
      for(const inst of changed)inst.instanceColor.needsUpdate=true;
      changed.clear();
      for(const {item:s,bus:b} of signs)s.material.color.setRGB(b.power+b.gold*.69,b.power+b.gold*.32,b.power);
      for(const {item:s,bus:b} of halos)s.userData.power=b.power+b.gold*.56;
      for(const {item:s,bus:b} of lamps){
        s.sprite.material.opacity=s.opacity*b.power+.45*b.gold;
        s.sprite.material.color.copy(s.color).lerp(golden,sat(b.gold));
      }
      for(const {item:s,bus:b} of sources){
        s.light.intensity=s.intensity*(.25+.75*b.power+1.14*b.gold);
        s.light.color.copy(s.color).lerp(golden,sat(b.gold));
      }
      for(const {item:s,bus:b} of cars)s.reaction.gold=b.gold;
      if(powerMode==='restore'&&powerAge>2.2)powerMode='';
      dirty=sweep.age<.74||powerMode==='restore'||(powerMode==='blackout'&&powerAge<.72);
    }
    for(const {item:c} of cars){
      c.reaction.impact=max(0,c.reaction.impact-dt*4);
      c.reaction.alarm=max(0,c.reaction.alarm-dt*.59);
    }
    gustAge+=dt;
    avenue.gust.value=(1-smooth((gustAge-.22)/1.21))*smooth(gustAge/.18);
  }

  // Reuse a handful of draw calls regardless of the number of shards and splashes.
  function batch(geometry,capacity,name,add=true){
    const material=new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,
      toneMapped:false,vertexColors:!!geometry.attributes.color,blending:add?T.AdditiveBlending:T.NormalBlending});
    material.forceSinglePass=true;
    const inst=new T.InstancedMesh(geometry,material,capacity);
    inst.name=name;inst.frustumCulled=false;inst.visible=false;inst.count=0;
    inst.setColorAt(0,tint);inst.instanceMatrix.setUsage(T.DynamicDrawUsage);
    inst.instanceColor.setUsage(T.DynamicDrawUsage);group.add(inst);
    return inst;
  }
  function put(inst,color,brightness){
    const i=inst.count++;transform.updateMatrix();
    inst.setMatrixAt(i,transform.matrix);
    inst.setColorAt(i,tint.set(color).multiplyScalar(brightness));
  }
  function flush(inst){
    inst.visible=inst.count>0;
    if(inst.visible)inst.instanceMatrix.needsUpdate=inst.instanceColor.needsUpdate=true;
  }
  const sparks=batch(new T.OctahedronGeometry(1),160,'火星与碎玻璃');
  const leaves=batch(new T.BoxGeometry(1,1,1),64,'风压卷屑',false);
  // Thin forked cracks lie in the actual plane of the glass, even on a windscreen.
  function crackedGlass(){
    const vertices=[];
    function branch(x,z,a,length,width){
      const u=cos(a),v=sin(a);
      vertices.push(x-width*v,0,z+width*u,x+width*v,0,z-width*u,x+length*u,0,z+length*v);
    }
    for(let j=0;j<8;j++){
      const angle=j*tau/8+.32*rand(),r=.57+.43*rand();
      branch(0,0,angle,r,.027);
      branch(.43*r*cos(angle),.43*r*sin(angle),angle+rand()-.25,.38*r,.013);
      branch(.25*r*cos(angle),.25*r*sin(angle),angle-.72,.22*r,.015);
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));return geo;
  }
  const cracks=batch(crackedGlass(),8,'玻璃裂纹');
  const debris=[],paper=[],marks=[];
  const glows=Array.from({length:5},()=>{
    const sprite=glow(group,0,0,0,0xffb150,1,0);
    sprite.visible=false;return sprite;
  });
  let lightCursor=0;
  function flash(p,color,scale){
    const s=glows[lightCursor++%glows.length];
    s.position.copy(p);s.material.color.set(color);s.scale.setScalar(scale);
    s.userData.life=.163;s.visible=true;s.material.opacity=reduced()?.28:.89;
  }
  function spray(p,normal,kind){
    const glass=kind==='glass',wet=kind==='road',wall=kind==='wall';
    const color=glass?0x77ddff:wet?0xffcf8a:wall?0xffcd9f:0xff972f;
    flash(p,color,glass?1.5:wet?.84:1.14);
    if(glass){
      if(marks.length===8)marks.shift();
      marks.push({point:p.clone().addScaledVector(normal,-.027),age:0,scale:.15+.068*rand(),
        rotation:new T.Quaternion().setFromUnitVectors(axis,normal)});
    }
    const count=glass?17:wall?9:13;
    for(let i=0;i<count;i++){
      const a=i*2.4,r=rand()*2+.74;
      const v=new V(cos(a)*r,rand()*3+.42,sin(a)*r).addScaledVector(normal,1.35+rand());
      if(v.dot(normal)<0)v.reflect(normal);
      const cold=glass||wet&&i%3===0;
      if(debris.length===160)debris.shift();
      debris.push({p:p.clone(),v,age:0,life:.29+.29*rand(),size:(cold?.022:.012)*(.51+rand()),
        color:cold?(i%2?0x82ddff:0xd3ffff):i%3?color:0xfff8c6,shard:glass&&i%3!==0});
    }
  }
  function blast(p,count){
    for(let i=0;i<count;i++){
      const a=rand()*tau,r=.45+rand()*2.8;
      const x=cos(a),z=sin(a),speed=2+rand()*3;
      if(paper.length===64)paper.shift();
      paper.push({p:new V(p.x+x*r,.1+rand()*.57,p.z+z*r),v:new V(x*speed,1.5+rand()*4,z*speed),
        age:0,life:1.6+rand(),size:.076+rand()*.124,phase:a,color:[0x6b995a,0xfdae67,0xffead6,0xdd865c][i%4]});
    }
  }
  function particles(dt){
    for(const s of glows)if(s.visible){
      s.userData.life-=dt;
      s.material.opacity=(reduced()?.28:.89)*sat(s.userData.life/.163)**2;
      s.visible=s.userData.life>0;
    }
    sparks.count=leaves.count=cracks.count=0;
    for(let i=marks.length-1;i>=0;i--){
      const d=marks[i],f=(d.age+=dt)/1.45;
      if(f>=1){marks.splice(i,1);continue}
      transform.position.copy(d.point);transform.quaternion.copy(d.rotation);
      transform.scale.setScalar(d.scale*(.53+.47*smooth(f/.065)));
      put(cracks,0xafe8ff,(1-smooth(f))*(reduced()?.5:.94));
    }
    for(let i=debris.length-1;i>=0;i--){
      const d=debris[i],{p,v,size}=d,f=(d.age+=dt)/d.life;
      if(f>=1){debris.splice(i,1);continue}
      p.addScaledVector(v,dt);v.y-=14*dt;
      if(p.y<.025){p.y=.025;v.y=Math.abs(v.y)*.35}
      transform.position.copy(p);
      if(d.shard){
        transform.rotation.set(12*f,22*f,i+f*8);
        transform.scale.set(size,size*2.23,size*.26);
      }else{
        transform.quaternion.setFromUnitVectors(axis,direction.copy(v).normalize());
        transform.scale.set(size,.031+.03*v.length(),size);
      }
      put(sparks,d.color,(1-f)*(reduced()?.57:1.45));
    }
    for(let i=paper.length-1;i>=0;i--){
      const d=paper[i],{p,v,phase}=d,f=(d.age+=dt)/d.life;
      if(f>=1){paper.splice(i,1);continue}
      p.addScaledVector(v,dt);v.multiplyScalar(Math.exp(-dt*1.33));v.y-=dt*3.33;
      const h=max(.061,p.y),r=d.size*(1-smooth((f-.68)/.32));
      transform.position.set(p.x+.15*cos(phase+f*9),h,p.z);
      transform.rotation.set(phase+f*17,f*7,f*13);
      transform.scale.set(r,.012,r*.54);
      put(leaves,d.color,.84);
    }
    flush(sparks);flush(leaves);flush(cracks);
  }

  // A serrated ice plate with six branching veins. Its shape is shared across the whole trail.
  function crystal(){
    const positions=[],colors=[];
    function point(x,z,tone){positions.push(x,0,z);colors.push(tone*.55,tone*.87,tone)}
    function branch(x,z,a,length,r){
      const dx=cos(a),dz=sin(a);
      point(x-r*dz,z+r*dx,1);point(x+r*dz,z-r*dx,.7);point(x+length*dx,z+length*dz,.46);
    }
    for(let i=0;i<18;i++){
      const a=i*tau/18,b=a+tau/18,r=i%3?.7:1;
      point(0,0,.38);point(cos(a)*r,sin(a)*r,.115);point(cos(b)*.82,sin(b)*.82,.061);
      if(i%3===0){
        branch(0,0,a,1.08,.047);
        for(const side of [-1,1])branch(cos(a)*.47,sin(a)*.47,a+side*.78,.34,.03);
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));return geo;
  }
  const frost=batch(crystal(),78,'结霜轨迹');
  const rings=batch(new T.RingGeometry(.972,1,56),16,'水面涟漪');
  const tiles=[],ripples=[],trail=new V(0,0,0);
  let sinceIce=10;
  function trace(x,z,scale,life){
    const deck=arenaSpan(episode,z);
    if(Math.abs(x-deck.x)>deck.w||z<-23||z>30)return;
    if(tiles.length===78)tiles.shift();
    tiles.push({x,z,scale,life,a:rand()*tau,age:0});
  }
  function ring(p,r,color,life,brightness=1){
    if(ripples.length===16)ripples.shift();
    ripples.push({x:p.x,z:p.z,r,color,life,age:0,brightness});
  }
  function ice(p,q){
    if(sinceIce>.16||trail.distanceToSquared(p)>4)trail.copy(p);
    sinceIce=0;
    let length=trail.distanceTo(q);
    if(length<.72)return;
    direction.subVectors(q,trail).normalize();
    // Spatial samples are stable across frame rates and cap effects for an unusually long step.
    for(let k=0;length>=.72&&k<50;k++,length-=.72){
      trail.addScaledVector(direction,.72);
      trace(trail.x+rand()*.22-.11,trail.z+rand()*.22-.11,.48+rand()*.17,1.37+.28*rand());
    }
  }
  function decals(dt){
    frost.count=rings.count=0;
    for(let i=tiles.length-1;i>=0;i--){
      const d=tiles[i],f=(d.age+=dt)/d.life;
      if(f>=1){tiles.splice(i,1);continue}
      const r=d.scale*(.63+.37*smooth(f/.14))*(1-.41*smooth(f));
      transform.rotation.set(0,d.a,0);
      transform.position.set(d.x,surfaceY(d.x,d.z)+.036,d.z);
      transform.scale.set(r,1,r*.94);
      put(frost,0x8deeff,(1-smooth(f))*(reduced()?.53:.88));
    }
    for(let i=ripples.length-1;i>=0;i--){
      const d=ripples[i],f=(d.age+=dt)/d.life;
      if(f>=1){ripples.splice(i,1);continue}
      const r=d.r*(1-(1-f)**2);
      transform.position.set(d.x,surfaceY(d.x,d.z)+.044,d.z);transform.rotation.set(-Math.PI/2,0,0);
      transform.scale.set(r,r,1);put(rings,d.color,(1-f)*d.brightness*(reduced()?.5:1));
    }
    flush(frost);flush(rings);
  }

  // Keep the center of the friendly field open so that targets and warning circles read through it.
  const grid=new T.Mesh(new T.RingGeometry(6,10,128),new T.ShaderMaterial({
    uniforms:{clock:{value:0},gain:{value:1}},
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`varying vec2 p;
      void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 p;uniform float clock,gain;
      float line(float x,float w){return 1.-smoothstep(w,w+max(.006,fwidth(x)),abs(x));}
      void main(){
        float radius=length(p);
        float edge=2.-abs(radius-8.);
        float spoke=atan(p.y,p.x)*15.278875;
        vec2 g=abs(fract(vec2(spoke,radius*2.)+.5)-.5);
        float wire=line(min(g.x,g.y),.009),node=line(length(g),.038);
        float sweep=radius-6.-fract(clock*.55)*4.;
        float tide=line(sweep,.03)+.28*exp(-abs(sweep)*8.);
        float tick=step(.37,fract(spoke+clock*.66));
        float arc=.089+.031*sin(spoke*6.283+clock*8.)+.016*sin(12.566*spoke+clock*13.);
        float fence=line(edge-.027,.018)+.38*tick*line(edge-.108,.021)+.46*line(edge-arc,.008);
        float pad=line(edge-.22,.037)*tick;
        vec3 c=vec3(.038,.64,.75)*(.061+.24*wire+.34*node+.24*tide);
        c+=vec3(.22,1.,.81)*(.66*fence+.21*exp(-edge*8.)+.37*tide*wire);
        c+=vec3(.51,.92,1.)*pad;
        gl_FragColor=vec4(c,gain);
      }`
  }));
  grid.name='友方电网';grid.rotation.x=-Math.PI/2;grid.visible=false;group.add(grid);
  let live=false,gridAlpha=0;
  function field(t,dt){
    gridAlpha=sat(gridAlpha+(live?6:-4)*dt);
    grid.visible=gridAlpha>0;
    grid.material.uniforms.gain.value=smooth(gridAlpha)*(reduced()?.5:.91);
    grid.material.uniforms.clock.value=t;
  }

  // Raycast only on a missed shot. The car shells use their true triangles, including sloped glass.
  const ray=new T.Raycaster(),boundsHit=new V(),normal=new V(),surfaces=[...avenue.surfaces,...street.surfaces];
  const hulls=street.vehicles.map(car=>{
    car.root.updateWorldMatrix(true,true);
    const bounds=new T.Box3();
    for(const mesh of car.body)bounds.expandByObject(mesh);
    return {bounds,car};
  });
  function impact(origin,dest){
    const end=dest.clone(),length=origin.distanceTo(dest);
    if(length<.001)return end;
    ray.set(origin,direction.subVectors(dest,origin).normalize());
    let distance=length,kind='',vehicle=null;
    const hit=ray.ray;
    if(hit.direction.y<0&&Math.abs(surfaceY(dest.x,dest.z))<.04){
      for(const y of [.15,.018]){
        // The aiming plane sits a few centimeters above the road.
        const t=(origin.y-y)/-hit.direction.y;
        if(t<.015||t>distance&&!(y<.03&&dest.y<=.064))continue;
        hit.at(min(distance,t),boundsHit);
        if(episode===1){if(y>.1&&Math.abs(boundsHit.x)<11.5)continue}
        else {
          const cross=arenaSpan(episode,boundsHit.z);
          if(y>.1||Math.abs(boundsHit.x-cross.x)>cross.w||episode===7&&Math.abs(boundsHit.x)<sluice(boundsHit.z))continue;
        }
        distance=min(distance,t);end.copy(boundsHit);end.y=y;
        normal.copy(axis);kind=y>.1?'wall':[2,4,7,8].includes(episode)?'metal':episode===6?'wall':'road';break;
      }
    }
    for(const s of surfaces){
      if(!hit.intersectBox(s.bounds,boundsHit))continue;
      const t=origin.distanceTo(boundsHit);
      if(t<.015||t>distance)continue;
      distance=t;kind=s.kind;end.copy(boundsHit);
      const a=s.bounds.min,b=s.bounds.max;
      normal.set(0,0,0);
      if(Math.abs(end.x-a.x)<1e-4||Math.abs(end.x-b.x)<1e-4)normal.x=-Math.sign(hit.direction.x);
      else if(Math.abs(end.z-a.z)<1e-4||Math.abs(end.z-b.z)<1e-4)normal.z=-Math.sign(hit.direction.z);
      else normal.y=-Math.sign(hit.direction.y);
    }
    for(const h of hulls){
      if(!hit.intersectsBox(h.bounds))continue;
      ray.far=distance;ray.near=.015;
      const contact=ray.intersectObjects(h.car.body,false)[0];
      if(!contact)continue;
      vehicle=h.car;distance=contact.distance;
      end.copy(contact.point);kind=contact.object.userData.surface;
      normal.copy(contact.face.normal).transformDirection(contact.object.matrixWorld);
      if(normal.dot(hit.direction)>0)normal.negate();
    }
    if(!kind){
      const q=end.clone().addScaledVector(hit.direction,.015);
      const h=surfaceY(q.x,q.z);
      if(h<q.y-.025)return end;
      kind=episode===3||episode===5?'wall':'metal';
      if(h>q.y+.04)normal.set(-Math.sign(q.x),0,0);
      else normal.set(0,1,(surfaceY(q.x,q.z-.025)-surfaceY(q.x,q.z+.025))/.05).normalize();
    }
    if(typeof sfx==='function')sfx(kind==='glass'?'pane':kind==='road'?'splash':vehicle?'metal':'chip',end,.89);
    if(vehicle){
      vehicle.reaction.impact=reduced()?.36:1;
      vehicle.reaction.alarm=reduced()?.32:1;
    }
    if(kind==='road')ring(end,.44,0xa1d4ff,.39,.53);
    spray(boundsHit.copy(end).addScaledVector(normal,.04),normal,kind);
    return end;
  }

  function event(name,p,q){
    if(name==='ice'){if(p&&q)ice(p,q);return}
    if(name==='freeze'){
      ring(p,2.71,0x74e6ff,.68);
      trace(p.x,p.z,1.67,2.48);
      for(let i=0;i<12;i++){
        const a=i*tau/12,r=1.2+rand()*.81;
        trace(p.x+cos(a)*r,p.z+sin(a)*r,.47+rand()*.42,1.74+rand()*.77);
      }
    }else if(name==='beam'){
      const dx=q.x-p.x,dz=q.z-p.z,len=Math.hypot(dx,dz);
      if(len<.01)return;
      sweep.p.copy(p);sweep.x=dx/len;sweep.z=dz/len;sweep.len=len;
      sweep.age=0;dirty=true;
    }else if(name==='boss'||name==='blackout'){
      const land=name==='blackout';
      gustAge=0;blast(p,land?33:46);
      ring(p,land?7.8:6.5,land?0xff8046:0xffdcac,.82,.86);
      if(land){
        fault.copy(p);powerMode='blackout';powerAge=0;dirty=true;
        spray(new V(p.x,.18,p.z),axis,'metal');
      }
    }else if(name==='restore'){
      if(powerMode==='blackout'){powerMode='restore';powerAge=0;dirty=true}
    }else if(name==='grid'){
      grid.position.set(p?.x||0,.049,p?.z||0);live=true;
    }else if(name==='gridOff')live=false;
    else if(name==='reset'){
      powerMode='';sweep.age=gustAge=sinceIce=10;dirty=true;
      live=false;gridAlpha=0;
      debris.length=paper.length=marks.length=tiles.length=ripples.length=0;
      for(const s of glows)s.visible=false;
      for(const {item:c} of cars)c.reaction.impact=c.reaction.alarm=0;
      update(0,0);
    }
  }
  function update(t,dt){
    sinceIce+=dt;
    lighting(dt);particles(dt);decals(dt);field(t,dt);
  }
  return {update,event,impact};
}
