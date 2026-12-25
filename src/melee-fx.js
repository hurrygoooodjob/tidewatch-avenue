// World-space blades, wind, crystal and lotus effects. One streamed triangle batch
// per cast, plus an optional small halo. All coordinates use metres and seconds.
function makeMeleeFX(scene,glow){
  const T=THREE, pi=Math.PI, tau=2*pi, {sin,cos,min,max,pow,abs}=Math;
  const active=new Set(),pool=[],lights=[];
  const clamp=x=>min(1,max(0,x)),ease=x=>1-(1-clamp(x))**3;
  const types={
    gale:{tone:[0x49ffaf,0xcaFFE8,0x14a9a7],duration:[.53,.93,.46,2.3,.29]},
    ember:{tone:[0xff6416,0xffdd71,0xf3170b],duration:[.56,1.03,.76,3,.39]},
    veil:{tone:[0xff67cc,0xffe4fa,0x8939ff],duration:[.44,4,.48,.92,.24]}
  };
  for(const item of Object.values(types))item.rgb=item.tone.map(n=>new T.Color(n));
  const material=new T.ShaderMaterial({
    transparent:true,side:T.DoubleSide,blending:T.AdditiveBlending,
    depthTest:true,depthWrite:false,toneMapped:false,vertexColors:true,
    vertexShader:`varying vec3 vLight;
      void main(){
        vec4 mv=modelViewMatrix*vec4(position,1.);
        vLight=color*smoothstep(.36,1.32,-mv.z);
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader:`varying vec3 vLight;
      void main(){gl_FragColor=vec4(vLight,1.);
        #include <colorspace_fragment>
      }`
  });
  material.forceSinglePass=true;
  function batch(){
    if(pool.length)return pool.pop();
    const geo=new T.BufferGeometry();
    for(const name of ['position','color']){
      const attr=new T.BufferAttribute(new Float32Array(6144*3),3);
      attr.setUsage(T.DynamicDrawUsage);geo.setAttribute(name,attr);
    }
    const mesh=new T.Mesh(geo,material);mesh.frustumCulled=false;mesh.renderOrder=4;
    return mesh;
  }
  function release(fx){
    if(!active.delete(fx))return;
    const {mesh,halo}=fx;mesh.removeFromParent();
    if(halo){
      halo.removeFromParent();
      if(lights.length<12)lights.push(halo);else halo.material.dispose();
    }
    if(pool.length<16)pool.push(mesh);else mesh.geometry.dispose();
  }
  function clear(){for(const fx of active)release(fx)}
  function update(dt){
    for(const fx of active){
      fx.age+=dt;
      if(fx.age>=fx.life)release(fx);else draw(fx);
    }
  }
  function play(type,j,from,to){
    const spec=types[type];
    if(!spec?.duration[j])return;
    const origin=from.clone(),destination=(to||from).clone(),dx=destination.x-origin.x,dz=destination.z-origin.z;
    const distance=Math.hypot(dx,dz),mesh=batch();
    const target=(type==='gale'&&j===3)||(type==='ember'&&j===2)||(type==='veil'&&(j===1||j===3));
    mesh.position.copy(target?destination:origin);mesh.position.y+=.082;
    mesh.rotation.y=distance>.001?Math.atan2(-dx,-dz):0;
    mesh.name=type+'-'+('QWERA'[j]);scene.add(mesh);
    let halo=null;
    if(j!==4){
      halo=lights.pop()||glow(mesh,0,0,0,spec.tone[0],1,0);
      if(!halo.parent)mesh.add(halo);
      halo.material.color.setHex(spec.tone[0]);halo.position.set(0,.26,0);
    }
    const fx={mesh,type,j,halo,age:0,life:spec.duration[j],rgb:spec.rgb,distance};
    active.add(fx);draw(fx);
    return ()=>release(fx);
  }
  function draw({mesh,type,j,halo,age:t,life,rgb,distance}){
    const {position,color}=mesh.geometry.attributes,xyz=position.array,light=color.array;
    let cursor=0;
    const f=t/life,fade=min(1,9*(1-f)),gale=type==='gale',ember=type==='ember';
    const vertex=(a,c,k)=>{
      const co=rgb[c],s=k*fade;
      xyz[cursor]=a[0];light[cursor++]=co.r*s;
      xyz[cursor]=a[1];light[cursor++]=co.g*s;
      xyz[cursor]=a[2];light[cursor++]=co.b*s;
    };
    const tri=(a,b,c,i,k)=>{vertex(a,i,k);vertex(b,i,k);vertex(c,i,k)};
    function quad(a,b,c,d,i,k){tri(a,b,c,i,k);tri(c,d,a,i,k)}
    // Each sample gives the two edges of a ribbon. Paths are tapered independently.
    function ribbon(n,fn,c,k){
      let a=fn(0);
      for(let m=1;m<=n;m++){
        const b=fn(m/n);
        quad(a[0],a[1],b[1],b[0],c,k);a=b;
      }
    }
    const polar=(a,r,y)=>[r*sin(a),y,-r*cos(a)];
    function ring(r,w,y,c,k,ang=0,span=tau){
      ribbon(max(5,Math.ceil(60*span/tau)),u=>[polar(ang+span*u,r-w,y),polar(ang+span*u,r,y)],c,k);
    }
    function shard(x,y,z,w,h,c,k,slant=0){
      const a=[x-slant,y-h,z],b=[x+slant,y+h,z],l=[x-w,y,z],r=[x+w,y,z],d=[x,y,z-w];
      tri(l,b,r,c,k);tri(l,a,r,c,k);tri(a,d,b,c,k*.9);tri(l,d,b,c,k*.32);
    }
    function flare(x,y,z,d,a){
      halo.position.set(x,y,z);halo.scale.setScalar(d);halo.material.opacity=a*fade;
    }
    function shower(n,r,h,c,lifeRatio=f){
      for(let i=0;i<n;i++){
        const u=lifeRatio*(1+.42*sin(i*91)),a=i*2.4;
        if(u>1)continue;
        const R=r*(.26+.74*ease(u))*(.8+.2*cos(i*7.1)),k=sin(pi*u);
        shard(sin(a)*R,.09+h*k*(.52+.48*sin(i*3.25)),cos(a)*R,.035*k,.14*k,c,k*.92,sin(a)*.04);
      }
    }
    function swing(R,spread,sign,phase,lift){
      const begin=-spread*.65+spread*.85*ease(phase),sweep=spread*(1-.48*phase);
      const band=(r,w,y,c,k)=>ribbon(27,u=>{
        const a=sign*(begin-sweep*(1-u)),h=lift+.44*sin(a*1.3)+y,edge=w*sin(pi*u);
        return [polar(a,r-edge,h),polar(a,r,h+edge*.58)];
      },c,k*(1-phase));
      band(R,.27,0,0,.97);band(R+.03,.065,.09,1,1.2);band(R-.34,.092,-.068,2,.85);
    }
    function lotus(r,height,spin,opening,k){
      for(let i=0;i<10;i++){
        const a=i*tau/10+spin,h=height*(i%2?.57:1),R=r*(i%2?.8:1);
        const edge=(u,side)=>{
          const fold=sin(pi*u),rad=R*(.14+u*.86*opening);
          return polar(a+side*fold*.29,rad,.075+h*(u*u*(1-.62*opening)+.39*fold));
        };
        for(const side of [-1,1]){
          ribbon(9,u=>[edge(u,side),edge(u,0)],side===1?0:2,k*.19);
          ribbon(9,u=>[edge(u,side),edge(u,side*.9)],i%2?1:0,k*.87);
        }
      }
    }
    if(j===4){
      swing(ember?2.45:1.98,2.24,1,f,.83);
      if(type==='veil')swing(1.81,2.32,-1,f,.65);
    }else if(gale&&j===0){
      for(let n=0;n<3;n++){
        const u=(t-.103*n)/.307;
        if(u<0||u>1)continue;
        const z=.55+6.45*ease(u),x=(n-1)*.47*(1-u),y=.62+n*.19;
        for(const s of [-1,1])ribbon(15,p=>{
          const w=sin(pi*p)*(.075+.1*(1-u)),d=-max(.5,z-3.45*(1-p));
          return [[x+s*w,y-w,d],[x-s*w,y+w,d]];
        },s<0?1:0,.84*(1-u));
        shard(x,y,-z,.085,.22,1,.78*(1-u),.08);
        for(let i=0;i<6;i++){
          const a=i*tau/6+u*6,r=.43*u+.04;
          shard(x+r*cos(a),y+r*sin(a),-z,.035,.09,0,1-u,sin(a)*.047);
        }
      }
      flare(0,.8,-7*ease(f),1.45,.53*sin(pi*f));
    }else if(gale&&(j===1||j===3)){
      const cyclone=j===3,R=cyclone?4.3:4.2;
      const k=ease(11*f)*fade;
      ring(R,.043,0,0,.61*k);ring(R*.94,.014,.022,1,.5*k);
      for(let n=0;n<6;n++){
        ribbon(36,u=>{
          const a=n*pi/3+6.5*t+(cyclone?5.4:2.4)*u;
          const r=R*(cyclone?.165+u*.48:1-u*.86),y=cyclone?.12+u*3.74:.04+.95*u;
          const w=sin(pi*u)*(n%2?.044:.16);
          return [polar(a,r,y-w),polar(a,r+w,y+w)];
        },n%2?1:0,k*(n%2?.5:.38));
      }
      for(let i=0;i<31;i++){
        const u=(i*.719+t*(cyclone?.88:1.18))%1,a=i*2.4+t*6,r=R*(cyclone?.18+u*.63:1-u*.8);
        shard(r*sin(a),.16+u*(cyclone?3.4:1.4),-r*cos(a),.043,.11,i%2,sin(pi*u)*.89,.14*cos(a));
      }
      flare(0,.26,0,3.6,.32*k);
    }else if(!ember&&j===2){
      const len=distance>.1?distance:gale?5.2:7;
      for(const s of [-1,1]){
        for(let i=0;i<3;i++)ribbon(26,u=>{
          const a=Math.PI*u,h=.18+.26*i+sin(a)*.34,d=-len*u*ease(f*3),x=s*(.43+sin(a)*(.37+.095*i));
          return [[x,h,d],[x+s*.045,h+.125*sin(a),d]];
        },i,(1-f)*.89);
        for(let i=0;i<12;i++){
          const u=i/12;
          shard(s*(.55+.28*cos(i*2.74)+.64*f),.18+.34*sin(pi*f),-len*u,.068,.17,i%3,(1-f)*ease(12*f-u*4),s*.07);
        }
      }
      flare(0,.46,-len*ease(f*2.1),2.2,.52*(1-f));
    }else if(ember&&j===0){
      swing(4,2.06,1,f,.69);
      ring(4,.073,.026,0,fade*.66,-1.03,2.06);
      for(let i=0;i<20;i++){
        const a=(i/19-.5)*2.05,r=(3.1+.82*sin(i*6.67))*ease(2*f),q=sin(pi*f);
        shard(sin(a)*r,q*(.33+.22*sin(i*2.15)),-cos(a)*r,.069,.19,1,q,.063);
      }
      flare(0,.44,-3.3,2.6,.57*sin(pi*f));
    }else if(ember&&j===1){
      ring(3,.05,.014,0,.8);ring(2.91,.035,.031,1,.37);
      for(let i=0;i<12;i++){
        const a=t+i*pi/6,r=.97+.22*sin(t*7+i*2);
        const d=polar(a,r,.56),b=polar(a,r,.07),h=polar(a,r,1.28+.11*cos(i*4));
        const l=polar(a-.237,r,.83),p=polar(a+.237,r,.83);
        tri(l,h,p,1,.45);tri(l,b,d,2,.59);tri(d,b,p,0,.66);
        shard(2.64*sin(a),.31+.17*sin(i+t*5),-2.64*cos(a),.075,.3,0,.89);
      }
      flare(0,.39,0,3,.57);
    }else if(ember&&j===2){
      const u=ease(f*1.45);
      ring(3*u,.119,.044,0,.95*(1-f));ring(2.59*u,.052,.06,1,.61*(1-f));
      shower(36,3,1.78,1);
      for(let i=0;i<15;i++){
        const a=i*tau/15,r=1.89+.51*sin(i*5.98),h=(1-f)*u*(1.61+.53*sin(i*3));
        shard(r*sin(a),h*.85,-r*cos(a),.18,h,0,.98,.27*sin(a));
      }
      flare(0,.31,0,4.45,.83*(1-f));
    }else if(ember&&j===3){
      const len=distance>.1?distance:16,open=ease(t*2.7);
      // Staggered fissures and cooling, broken crust.
      for(let i=0;i<25;i++){
        const u=i/25,v=(i+1)/25,k=clamp((open-u)*22),z=-len*u;
        const x=.44*sin(i*9.91),X=.44*sin((i+1)*9.91);
        if(!k)continue;
        for(let s of [-1,1]){
          const l=s*(1.73+.061*cos(i*4)),w=.23+.083*sin(5*t+i);
          quad([x,.05,z],[x+s*w,.05,z],[X+s*w,.05,-len*v],[X,.05,-len*v],0,.72*k);
          quad([x,.02,z],[l,.01,z],[l,.01,-len*v],[X,.02,-len*v],2,k*.23);
          tri([x,.06,z],[x+s*.2,.06,z],[l,.06,z-.33],1,.79*k);
          shard(l,.055,-len*v,.065,.085,0,k*.93);
          const age=(t*1.65+.72*i+s*.32+1)%1;
          shard(l*.69,.08+age*1.26,z,.041,.096,1,sin(pi*age)*k,.013);
        }
      }
      flare(0,.19,-len*open,3.3,.44);
    }else if(j===0){
      const u=clamp(t/.32),len=distance>.1?distance:13,z=-len*u;
      for(let i=0;i<4;i++){
        const a=t*27+i*pi/2;
        const point=(s,r)=>[r*cos(s),.98+r*sin(s),z];
        tri(point(a,.09),point(a-.25,.65),point(a+.37,.29),i%2,.93);
        tri(point(a,.09),point(a-.25,.65),point(a-.45,.30),2,.95);
        ribbon(22,v=>{
          const ang=a-3*(1-v),d=z+min(3.1,-z)*(1-v),r=.32+.08*sin(t*14);
          return [[r*cos(ang),.98+r*sin(ang),d],[(r+.09*v)*cos(ang),.98+(r+.09*v)*sin(ang),d]];
        },i%2?0:2,.69);
      }
      flare(0,.98,z,1.84,.4);
    }else{
      const burst=j===3,r=burst?4.8:3.7,bloom=burst?ease(f*1.83):.86+.066*sin(3*t);
      const k=burst?1-.46*f:.7+.16*sin(3*t);
      lotus(r,burst?3.1:.72,t*(burst?1:.35),bloom,k);
      ring(r,.048,.01,2,.88*k);ring(r*.972,.031,.03,0,.59*k);
      ring(r*ease(3*f),.07,.12,1,.71*(1-ease(f)));
      if(burst)shower(43,r,3.25,0);
      else for(let i=0;i<24;i++){
        const a=t*1.3+i*2.4,u=(i*.83+t*.7)%1;
        shard(.97*r*sin(a),.08+u*1.24,.97*r*cos(a),.05,.14,1,sin(pi*u)*.74,.057);
      }
      flare(0,.26,0,burst?5:2.98,burst?.78*(1-f):.31*k);
    }
    for(const attribute of [position,color]){
      attribute.clearUpdateRanges();attribute.addUpdateRange(0,cursor);attribute.needsUpdate=true;
    }
    mesh.geometry.setDrawRange(0,cursor/3);
  }
  return {play,update,clear};
}
