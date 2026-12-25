// Stars and crystal magic. Positions are copied into world space at cast time.
// The forward axis of a flight, including its glyphs and trails, is local +Z.
function makeMagic(scene,glow){
  const T=THREE,V=T.Vector3,pi=Math.PI,tau=2*pi,Z=new V(0,0,1);
  const clamp=n=>Math.max(0,Math.min(1,n)),sin=Math.sin,cos=Math.cos;
  const shades={
    bind:[0xffdf79,0x47ffd9,0xfffdef],ice:[0x54dfff,0x317dff,0xd6feff],
    shield:[0x46e5cd,0x5bafff,0xffed9f],spark:[0xffc359,0xff8227,0xfff5cb],
    seed:[0xe098ff,0x763afe,0xffedfc],claw:[0xff5366,0xcd1167,0xffbf89],
    sun:[0xffc440,0xa878ff,0xfff8dd],slash:[0xff9a42,0xe03d18,0xfff2b8],
    link:[0xea84ff,0x7636f8,0xffcdff],tower:[0x49ffd9,0x1798f2,0xedffe7]
  };
  const colorOf=k=>shades[k]||shades.spark;

  // One cached triangulated glyph per ornament, so the many small marks
  // on every spell seal need only a single draw call.
  function ornament(inner){
    const pts=[],p=(a,r)=>[cos(a)*r,sin(a)*r,0];
    const tri=(a,b,c)=>pts.push(...a,...b,...c);
    function band(a,b,r1,r2,n){
      for(let i=0;i<n;i++){
        const u=a+(b-a)*i/n,v=a+(b-a)*(i+1)/n;
        tri(p(u,r1),p(u,r2),p(v,r2));tri(p(v,r2),p(v,r1),p(u,r1));
      }
    }
    function diamond(a,r,w,h){
      const A=p(a,r+h),B=p(a+w,r),C=p(a,r-h),D=p(a-w,r);
      tri(A,B,C);tri(C,D,A);
    }
    if(inner){
      band(0,tau,.754,.77,96);
      for(let i=0;i<8;i++){
        const a=i*pi/4;
        band(a+.04,a+pi/4-.04,.87,.899,12);
        diamond(a,.86,.042,i%2?.085:.138);
        const A=p(a-.017,.755),B=p(a+.017,.755);
        tri(A,B,p(a,.626));
      }
    }else{
      band(0,tau,.985,1,112);band(0,tau,.913,.923,112);
      for(let i=0;i<12;i++){
        const a=i*pi/6;
        band(a+.07,a+pi/6-.07,.931,.952,8);
        const R=p(a,.982),A=p(a-.064,.9),B=p(a+.064,.9),L=p(a,.795);
        tri(A,R,p(a,.92));tri(B,R,p(a,.92));
        tri(A,L,p(a,.861));tri(B,L,p(a,.861));
        if(i%3===0)diamond(a,1,.028,.115);
        for(let j=-2;j<=2;j++)band(a+pi/12+j*.052-.009,a+pi/12+j*.052+.009,.981,j?1.024:1.056,1);
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pts,3));
    return g;
  }
  function spiral(){
    // Build ribbon edges in the same cross section. Stretching it down a
    // long beam must never send a cap behind the first-person camera.
    const pts=[],indices=[];
    for(let i=0;i<=96;i++){
      const f=i/96,a=f*tau*2.3;
      const r=(.15+.85*Math.min(1,f*8))*(.9+.19*sin(pi*5*f));
      for(const side of [-.057,.057])pts.push(cos(a)*(r+side),sin(a)*(r+side),f);
      const j=i*2;
      if(i)indices.push(j-2,j-1,j,j,j-1,j+1);
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pts,3));
    g.setIndex(indices);
    return g;
  }
  function shaft(a,b){
    return new T.CylinderGeometry(b,a,1,12,1,true).rotateX(pi/2).translate(0,0,.5);
  }
  const geo={
    star:new T.OctahedronGeometry(),pearl:new T.IcosahedronGeometry(1,1),
    ring:new T.RingGeometry(.956,1,64),rim:ornament(false),dial:ornament(true),
    shaft:shaft(.2,1),tail:shaft(1,.01),helix:spiral(),
    arc:new T.RingGeometry(.92,1,36,1,-1.4,2.8),veil:new T.CircleGeometry(1,48)
  };
  const alive=new Set(), available=new Map(), spareLights=[];
  const spark=new T.Object3D();
  function part(parent,name,color,alpha,count=0){
    const key=name+count;
    if(!available.has(key))available.set(key,[]);
    let obj=available.get(key).pop();
    if(!obj){
      const mat=new T.MeshBasicMaterial({transparent:true,depthWrite:false,fog:false,
        side:T.DoubleSide,blending:T.AdditiveBlending,toneMapped:false});
      mat.forceSinglePass=true;
      obj=count?new T.InstancedMesh(geo[name],mat,count):new T.Mesh(geo[name],mat);
      obj.userData.key=key;
      if(count){obj.instanceMatrix.setUsage(T.DynamicDrawUsage);obj.frustumCulled=false;}
    }
    obj.position.set(0,0,0);obj.rotation.set(0,0,0);obj.scale.setScalar(1);
    obj.material.color.setHex(color);obj.material.opacity=alpha;
    obj.visible=true;parent.add(obj);return obj;
  }
  function halo(parent,c,s,a){
    let obj=spareLights.pop();
    if(!obj)obj=glow(parent,0,0,0,c,s,a);
    else {parent.add(obj);obj.position.set(0,0,0);obj.material.color.setHex(c);obj.scale.setScalar(s);obj.material.opacity=a;}
    return obj;
  }
  function release(obj){
    while(obj.children.length)release(obj.children[obj.children.length-1]);
    obj.removeFromParent();
    const pool=obj.isSprite?spareLights:available.get(obj.userData.key);
    if(!pool)return;
    if(pool.length<56){pool.push(obj);return;}
    obj.material.dispose();
    if(obj.isInstancedMesh)obj.dispose();
  }
  function group(parent){
    const root=new T.Group();parent.add(root);return root;
  }
  function effect(from,to,seconds,build){
    const root=group(scene);
    root.position.copy(from);
    let length=0;
    if(to){
      const D=new V().subVectors(to,from);length=D.length();
      if(length>1e-5)root.quaternion.setFromUnitVectors(Z,D.normalize());
    }
    const f={root,time:0,life:Math.max(.016,seconds||.35),animate:build(root,length)};
    f.animate(0,0);
    alive.add(f);
    return ()=>destroy(f);
  }
  function destroy(f){if(alive.delete(f))release(f.root);}
  function update(dt){
    for(const f of alive){
      f.time+=dt;
      if(f.time>=f.life)destroy(f);
      else f.animate(f.time/f.life,f.time);
    }
  }
  // A relay shot can pass straight through the player camera. Fade its
  // head and the full swept tail near the camera, without changing damage.
  function protectView(camera){
    for(const f of alive)if(f.root.fadeNear)f.root.fadeNear(camera.position);
  }
  function clear(){for(const f of alive)destroy(f);}
  function dispose(){
    clear();
    for(const pool of [...available.values(),spareLights]){
      for(const obj of pool){obj.material.dispose();if(obj.isInstancedMesh)obj.dispose();}
      pool.length=0;
    }
    for(const g of Object.values(geo))g.dispose();
  }
  function flake(inst,i,x,y,z,s,len,ax=0,ay=0,az=0){
    spark.position.set(x,y,z);
    spark.rotation.set(ax,ay,az);
    spark.scale.set(s,len,s);
    spark.updateMatrix();inst.setMatrixAt(i,spark.matrix);
  }

  function bolt(from,to,kind,seconds){
    const [a,b,c]=colorOf(kind);
    return effect(from,to,seconds,(root,L)=>{
      const head=group(root),tint=kind==='seed',ice=kind==='ice',heavy=tint||ice||kind==='bind'||kind==='shield';
      const r=tint?.24:ice&&seconds>.25?.212:heavy?.165:.095;
      const core=part(head,tint?'pearl':'star',c,.94);
      core.scale.set(r,r,ice?.51:tint?r:.23);
      const mist=halo(head,a,r*7.8,.86);
      const tail=part(head,'tail',a,.54),wake=part(head,'tail',b,.26);
      tail.rotation.y=wake.rotation.y=pi;
      const orbit=heavy?part(head,'star',a,.91,ice?6:4):null;
      let brightness=0;
      if(kind==='tower'){
        const local=new V(),inverse=root.quaternion.clone().invert();
        root.fadeNear=eye=>{
          local.copy(eye).sub(root.position).applyQuaternion(inverse);
          const z=head.position.z;
          local.z-=Math.min(z,Math.max(z-tail.scale.z,local.z));
          const alpha=clamp((local.length()-.44)/.64);
          head.visible=alpha>0;
          core.material.opacity=.94*alpha;
          mist.material.opacity=brightness*alpha;
          tail.material.opacity=.54*alpha;
          wake.material.opacity=.26*alpha;
        };
      }
      return (f,t)=>{
        head.position.z=f*L;
        if(tint)head.position.y=.68*sin(f*pi);
        core.rotation.z=t*7;
        mist.material.opacity=brightness=(lowFlash?.28:.64)+.09*sin(27*t);
        const dist=Math.min(f*L,heavy?1.85:1.12);
        tail.scale.set(r*.8,r*.8,dist);
        wake.scale.set(r*1.7,r*1.7,dist*.95);
        if(orbit){
          for(let i=0;i<orbit.count;i++){
            const A=i*tau/orbit.count+t*(ice?2.5:10),rad=r*(ice?1.05:1.45);
            flake(orbit,i,rad*cos(A),rad*sin(A),ice?-.19:-.08+.14*sin(i*5+t*9),
              r*.33,ice?.34:.15,pi/2-(ice?.53:.06),0,0);
          }
          orbit.rotation.z=t*2;
          orbit.instanceMatrix.needsUpdate=true;
        }
      };
    });
  }

  function burst(pos,kind,size=1){
    const [a,b,c]=colorOf(kind);
    const large=kind==='sun'||kind==='ice'||kind==='seed'||kind==='bind';
    return effect(pos,null,large?.56:.32,root=>{
      const s=Math.min(2.2,Math.max(.22,size)),light=halo(root,a,2.85*s,.78);
      const dust=part(root,'star',large?c:a,.93,large?20:8);
      const shock=part(root,'ring',a,.89);
      shock.rotation.x=-pi/2;
      const gem=large?part(root,'star',b,.9,9):null;
      const rot=Math.random()*tau;
      return f=>{
        const u=1-(1-f)**3;
        light.material.opacity=(lowFlash?.26:.72)*(1-f)**2;
        light.scale.setScalar(s*(1.7+2.1*u));
        shock.scale.setScalar(s*(.18+u));shock.material.opacity=(lowFlash?.36:.74)*(1-f)**2;
        for(let i=0;i<dust.count;i++){
          const angle=rot+i*2.39996,v=(i+.5)/dust.count*1.65-.68;
          const len=s*u*(.64+.36*cos(i*2+rot)),r=len*Math.sqrt(1-v*v);
          const scale=(1-f)*s*(.63+.4*cos(3*i));
          flake(dust,i,r*cos(angle),len*v-s*f*f*.45,r*sin(angle),.052*scale,.23*scale,
            pi/2,pi/2-angle,Math.asin(v));
        }
        dust.instanceMatrix.needsUpdate=true;
        if(gem){
          for(let i=0;i<gem.count;i++){
            const angle=i*tau/gem.count;
            flake(gem,i,s*u*.68*cos(angle),s*(u*.48-f*f*.62),s*u*.68*sin(angle),
              .076*s*(1-f),s*(1-f)*.27,angle+7*f,angle*6+f*4,f*5);
          }
          gem.instanceMatrix.needsUpdate=true;
          gem.material.opacity=.8*(1-f);
        }
      };
    });
  }

  function field(pos,kind,radius,seconds){
    const [a,b,c]=colorOf(kind);
    return effect(pos,null,seconds,root=>{
      root.position.y+=.059;
      const floor=group(root);floor.rotation.x=-pi/2;
      const outer=part(floor,'rim',a,.9),inner=part(floor,'dial',c,.64);
      const pool=part(floor,'veil',b,.13),wave=part(floor,'ring',a,.42);
      const ice=kind==='ice',orb=kind==='seed',guard=kind==='shield';
      const crystals=part(root,'star',ice?a:c,.84,ice?10:16);
      const ball=orb?part(root,'pearl',a,.83):null;
      const light=orb?halo(root,b,1.82,.9):null;
      const dome=guard?part(root,'pearl',a,.074):null;
      return (f,t)=>{
        const fade=clamp(t*8+.07)*clamp((1-f)*6);
        const R=radius*(1-(1-fade)**3);
        floor.scale.setScalar(R);
        outer.rotation.z=t*.54;inner.rotation.z=-t*.77;
        outer.material.opacity=fade*.87;inner.material.opacity=fade*.61;
        pool.material.opacity=fade*(.13+.034*sin(5*t));
        const step=t*1.48%1;
        wave.scale.setScalar(.32+.66*step);wave.material.opacity=fade*.38*(1-step);
        if(ball){
          ball.position.y=light.position.y=.53+.13*sin(4*t);
          ball.scale.setScalar(fade*(.16+.03*sin(t*8)));
          light.material.opacity=fade*.89;
        }
        if(dome){dome.position.y=.76;dome.scale.setScalar(R);dome.material.opacity=fade*.056;}
        for(let i=0;i<crystals.count;i++){
          const A=i*tau/crystals.count+(ice?0:t*.83);
          const step=(t*.89+i*.79)%1;
          const h=ice?.34+.22*cos(i*4.93):step*.95;
          const sz=fade*(ice?.115:.045*sin(step*pi));
          flake(crystals,i,R*.88*cos(A),h*fade,R*.88*sin(A),sz,
            ice?(h+.21)*fade:sz*2,.28*sin(A),A,-.25*cos(A));
        }
        crystals.instanceMatrix.needsUpdate=true;
      };
    });
  }

  function charge(from,to,seconds,follow){
    return effect(from,to,seconds,(root,L)=>{
      const [a,b,c]=shades.sun;
      const seal=group(root),ring=part(seal,'rim',a,.84),dial=part(seal,'dial',c,.78);
      const thread=part(root,'shaft',a,.46),motes=part(root,'star',c,.9,36);
      const flare=halo(seal,b,1.38,.29);
      const aim=part(root,'ring',a,.52);
      aim.position.z=L;
      const focal=Math.min(2.45,L*.49);
      return (f,t)=>{
        if(follow){
          root.position.copy(follow());
          const dir=to.clone().sub(root.position);L=dir.length();
          if(L>.001)root.quaternion.setFromUnitVectors(Z,dir.normalize());
          aim.position.z=L;
        }
        const alpha=clamp(t*6)*(lowFlash?.45:1);
        const r=Math.min(.88,.29*focal)*(.46+.42*sin(pi*f)+.21*f);
        seal.position.z=focal*(.82+.18*f);
        ring.scale.setScalar(r);dial.scale.setScalar(r*(.96+.04*sin(8*t)));
        ring.rotation.z=2.5*f*f;dial.rotation.z=-4*f;
        ring.material.opacity=alpha*(.61+.36*f);dial.material.opacity=alpha*(.46+.43*f);
        const w=.018+f**4*.047;
        thread.scale.set(w,w,L);thread.material.opacity=alpha*(.43+.31*f);
        flare.material.opacity=alpha*(.18+f*f*.23);flare.scale.setScalar(1.04+f*.63);
        aim.scale.setScalar(.68-.48*f);aim.material.opacity=alpha*.68;
        for(let i=0;i<motes.count;i++){
          const a=i*2.39996+t*2.34,u=(i*.694+f*1.8+f*f*.5)%1;
          const d=(1-u)**2*1.12+.045,sz=.026*alpha*sin(pi*u);
          flake(motes,i,d*cos(a),d*sin(a),seal.position.z+(1-u)*(1.23+cos(i*7)),
            sz,sz*(2+f*3),pi/2,0,a);
        }
        motes.instanceMatrix.needsUpdate=true;
      };
    });
  }

  function line(from,to,kind,seconds){
    const [a,b,c]=colorOf(kind==='tailbeam'?'sun':kind),sun=kind==='sun';
    return effect(from,to,seconds,(root,L)=>{
      if(kind==='link'){
        const beam=part(root,'shaft',a,.85),thread=part(root,'helix',b,.66);
        const fleck=part(root,'star',c,.92);
        return f=>{
          beam.scale.set(.041,.041,L);thread.scale.set(.09,.09,L);
          thread.rotation.z=6.28*f;
          fleck.position.z=f*L;fleck.scale.setScalar(.115);
          beam.material.opacity=thread.material.opacity=fleck.material.opacity=Math.min(1,(1-f)*4)*(lowFlash?.44:.86);
        }
      }
      if(kind==='slash'){
        const streak=part(root,'arc',a,.85),edge=part(root,'arc',c,.92);
        return f=>{
          const v=.4+.72*sin(pi*f),angle=1.7*f-1.1;
          for(const m of [streak,edge]){
            const k=m===edge?1:1.17;
            m.position.set(0,0,L*.44);
            m.rotation.set(pi*.44,angle,.49);
            m.scale.set(v*k*L*.61,v*k*1.42,1);
            m.material.opacity=1-f;
          }
        };
      }
      const core=part(root,'shaft',c,.96),aura=part(root,'shaft',a,.56),veil=part(root,'shaft',b,.18);
      const first=part(root,'helix',sun?0x76eaff:a,.77),second=part(root,'helix',sun?0xff99d9:c,.75);
      const flare=halo(root,a,1,.49);
      flare.position.z=Math.min(2,L*.52);
      const seals=sun?[0,1,2].map((n)=>part(root,n===0?'rim':'dial',n===1?a:c,.85)):[];
      const embers=part(root,'star',a,.81,sun?34:13);
      return f=>{
        const k=clamp(1.35-f*1.35)*(lowFlash?.47:.82),r=(sun?.29:kind==='tailbeam'?.29:.196)*k**.75*(1+.076*sin(47*f));
        core.scale.set(r*.67,r*.67,L);
        aura.scale.set(r,r,L);veil.scale.set(r*1.68,r*1.68,L);
        core.material.opacity=k*.91;aura.material.opacity=.43*k;veil.material.opacity=.15*k;
        flare.scale.setScalar(r*4.41);flare.material.opacity=k*.31;
        first.scale.set(r*1.34,r*1.34,L);first.rotation.z=8*f;
        second.scale.copy(first.scale);second.rotation.z=pi+8*f;
        first.material.opacity=second.material.opacity=k*.8;
        seals.forEach((m,i)=>{
          const z=Math.min(2,L*.27)+i*.26*L+f*L*.16;
          m.position.z=z;
          m.scale.setScalar(Math.min(.42*z,.75+i*.16+.84*f));
          m.rotation.z=(i===1?-1:1)*f*2;
          m.material.opacity=.86*k*k;
        });
        for(let i=0;i<embers.count;i++){
          const u=(i*.33+f*1.3)%1,angle=i*2.4+f*2;
          const d=(.27+.74*u)*(.6+.46*sin(i))*k;
          const w=.029*k*sin(u*pi);
          flake(embers,i,d*cos(angle),d*sin(angle),u*L,w,w*9,pi/2);
        }
        embers.instanceMatrix.needsUpdate=true;
      };
    });
  }
  return {update,protectView,bolt,line,burst,field,charge,clear,dispose};
}
