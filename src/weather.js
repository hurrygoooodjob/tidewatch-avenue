// Horizon, zenith, key, hemisphere, rim, sky brightness, key intensity, rim intensity, sunlight direction.
const skies=[null,null,
 [0xa8dded,0x195ba4,0xffdfad,0xfff6eb,0x84ccff,1.23,2.05,1.18,[-.35,.32,-1]],
 [0xffd9ba,0x9b80b0,0xffcb95,0xffeaeb,0xb7d8ff,1.3,2.3,1.05,[.26,.26,-1]],
 [0xc2491e,0x211635,0xff8945,0xffc898,0xff8756,1.14,2,1.38,[-.41,.32,-1]],
 [0x397e8e,0x101c44,0x82dfff,0x8ddaff,0x71effe,1.06,1.93,1.4,[.23,.26,-1]],
 [0xffc49e,0x536790,0xffe1b5,0xdce9ff,0x92bfff,1.19,1.72,1.09,[-.21,.21,-1]],
 [0x784797,0x170f33,0xd4b6ff,0xb6b5ff,0x5ac9ff,1.19,2.28,1.55,[.38,.4,-1]],
 [0xd7495e,0x180d41,0xff8675,0xf1afff,0x7edbff,1.14,2.34,1.62,[0,.256,-1]]
];
function localSky(k,i){
 const {root,T,anim,range,rnd}=k;
 const [lo,hi,key,hue,edge,level,strength,fill,dir]=skies[i];
 const uniforms={horizon:{value:new T.Color(lo)},zenith:{value:new T.Color(hi)},light:{value:new T.Color(key)},
   orb:{value:new V(...dir).normalize()},clock:{value:0},kind:{value:i}};
 const sky=new T.Mesh(new T.SphereGeometry(105,40,28),new T.ShaderMaterial({
  uniforms,side:T.BackSide,depthWrite:false,
  vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 v;uniform vec3 horizon,zenith,light,orb;uniform float clock,kind;
    float hash(vec2 a){vec3 q=fract(a.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    float noise(vec2 a){vec2 b=floor(a),f=fract(a);f=f*f*(3.-2.*f);return mix(mix(hash(b),hash(b+vec2(1.,0.)),f.x),mix(hash(b+vec2(0.,1.)),hash(b+vec2(1.,1.)),f.x),f.y);}
    void main(){
     vec3 d=normalize(v);float y=max(d.y,0.),r=distance(d,orb);
     vec3 c=mix(horizon,zenith,smoothstep(.0,.46,y));
     vec2 p=d.xz/(.3+y)*vec2(2.1,4.3)+clock*vec2(.044,.009);
     float cloud=noise(p)*.57+.28*noise(p*2.6)+.15*noise(p*6.);
     if(kind==8.||kind==5.){
       vec2 uv=vec2(atan(d.x,d.z),asin(d.y))*138.;
       float st=hash(floor(uv));
       c+=smoothstep(.988,1.,st)*(1.-smoothstep(0.,.32,length(fract(uv)-.5)))*(.7+.3*sin(st*1600.+clock*1.4))*1.7;
       c+=vec3(.17,.027,.18)*smoothstep(.41,.77,cloud);
     }
     if(kind==8.){
       c+=vec3(2.,.39,.055)*exp(-abs(r-.124)*25.)*(.6+cloud*.57);
       c+=vec3(3.,2.,1.)*(1.-smoothstep(.002,.006,abs(r-.124)));
       c=mix(vec3(.013,.004,.029),c,smoothstep(.114,.125,r));
     }else if(kind!=7.&&kind!=4.){
       c+=light*(.49*exp(-r*7.)+1.7*(1.-smoothstep(.066,.069,r)));
     }
     if(kind!=8.){
       vec3 cloudTint=kind==7.?vec3(.047,.038,.136):kind==4.?vec3(.14,.034,.044):kind==5.?vec3(.053,.135,.19):vec3(1.,.94,.92);
       c=mix(c,cloudTint,smoothstep(.49,.69,cloud)*(kind==2.?.8:.63));
     }
     gl_FragColor=vec4(c,1.);
    }`
 }));
 const hemi=new T.HemisphereLight(hue,0x9888b4,level);
 const sun=new T.DirectionalLight(key,strength),rim=new T.DirectionalLight(edge,fill);
 sun.position.set(-18,36,-30);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);
 Object.assign(sun.shadow.camera,{left:-38,right:38,top:38,bottom:-38,near:1,far:100});
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.035;rim.position.set(6,8,7);
 root.add(hemi,sun,rim,sky);
 const colors=[null,null,[0xffb654,0x72bcff],[0xf96289,0xffc16c],[0xff420c,0xff800e],[0xff924d,0x1efcff],[0x79ceff,0xff7035],[0xe029ff,0x634fff],[0xff4026,0x5daaff]][i];
 const sources=colors.map((color,j)=>{
   const light=new T.PointLight(color,[0,0,6,9,19,18,7,19,18][i],9,1.85);
   light.position.set((j?1:-1)*3.9,1.78,j?2:-1.1);root.add(light);
   return {light,color:light.color.clone(),intensity:light.intensity};
 });
 anim(t=>{sky.position.copy(view.position);uniforms.clock.value=t});
 // Each storm strike is a physical bolt, with an optional short, low-contrast light response.
 if(i===7){
   const bolt=new T.Group();root.add(bolt);
   for(const side of [-1,1]){
     let x=0,y=17;
     while(y>1){
       const u=x+range(-1.65,1.65),v=y-range(1.15,3.6);
       k.rod(x,y,0,u,v,0,side>0?.09:.028,0xd2eeff,true,bolt);x=u;y=v;
     }
   }
   anim(t=>{
     const period=(t+4.65)%6.3;
     bolt.visible=!lowFlash&&period<.23;bolt.position.set(Math.floor((t+4.65)/6.3)%2?13:-12,6,-28);
     hemi.intensity=level+(bolt.visible?1.1*(1-period/.23):0);
   });
 }
 // Use actual geometry instead of a screen-space weather overlay. Precipitation remains
 // behind the rifle and moves in world coordinates when the camera turns.
 function scatter(count,color,alpha,w,h,d,velocity,wind,spin=0,depth=42){
   // Keep the world-space flakes and their individual spins. Store their
   // seeds once. Only the clock and the emitter move between frames.
   const geo=new T.InstancedBufferGeometry().copy(new T.BoxGeometry());
   const seeds=new Float32Array(count*4);
   for(let j=0;j<count;j++){
     const n=j*4;
     seeds[n]=range(-16,16);seeds[n+1]=range(0,14);
     seeds[n+2]=range(-depth*.61,depth*.39);seeds[n+3]=range(.6,1.32);
   }
   geo.setAttribute('fallSeed',new T.InstancedBufferAttribute(seeds,4));geo.instanceCount=count;
   const mat=new T.MeshBasicMaterial({color,transparent:true,opacity:alpha,depthWrite:false,fog:true});
   const clock={value:0};
   mat.onBeforeCompile=shader=>{
     Object.assign(shader.uniforms,{fallTime:clock,fallSize:{value:new V(w,h,d)},
       fallMotion:{value:new T.Vector4(velocity,wind,spin,Math.atan(wind/(velocity||.001)))}});
     shader.vertexShader='attribute vec4 fallSeed; uniform float fallTime; uniform vec3 fallSize; uniform vec4 fallMotion;\n'+
       shader.vertexShader.replace('#include <begin_vertex>',`
        float speed=fallSeed.w, phase=fallTime*(.73+.3*speed)+float(gl_InstanceID), spin=fallMotion.z;
        vec3 q=position*fallSize*speed;
        float a=fallMotion.w+spin*sin(phase*2.);
        q.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*q.xy;
        a=spin*cos(phase);
        q.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*q.xz;
        a=spin*phase;
        q.yz=mat2(cos(a),sin(a),-sin(a),cos(a))*q.yz;
        vec3 transformed=q+vec3(mod(fallSeed.x+fallMotion.y*fallTime*speed+sin(phase)*spin,32.)-16.,
           mod(fallSeed.y-fallMotion.x*fallTime*speed,14.),fallSeed.z+spin*cos(.8*phase));
       `);
   };
   const m=new T.Mesh(geo,mat);m.frustumCulled=false;root.add(m);
   anim(t=>{
     geo.instanceCount=nice&&!lightFrame?count:Math.ceil(count*.53);
     const h=player();m.position.set(h?.p.x||0,h?.floor||0,h?.p.z||0);clock.value=t;
   });
 }
 if(i===2)scatter(105,0xe1ffff,.44,.016,.32,.018,.4,5.4,.04);
 if(i===3){scatter(530,0xdffaff,.21,.012,.23,.012,10,1.45);scatter(390,0xff96bc,.93,.102,.072,.033,1.31,1.52,1.24)}
 if(i===4){scatter(412,0xff9b38,.9,.048,.098,.038,-2.51,.67,.63);scatter(143,0x462333,.75,.1,.09,.03,1,.3,1)}
 if(i===5)scatter(183,0x8dffff,.69,.047,.047,.058,-.29,-.45,.67);
 if(i===6){scatter(1210,0xffffff,.86,.094,.117,.062,2.8,1.85,.45);scatter(500,0xbce9ff,.75,.041,.078,.04,3.6,2.7,.37)}
 if(i===7)scatter(1650,0xb6d3ff,.41,.016,.58,.017,18,-5.4);
 if(i===8){
   scatter(250,0xfeb885,.89,.04,.05,.04,-.73,-.6,.3);
   const shower=new T.Group();root.add(shower);
   for(let j=0;j<24;j++){
     const meteor=new T.Group();shower.add(meteor);
     const z=range(-51,-28),x=range(-39,45);
     for(let b=0;b<6;b++)k.rod(.9*b,b*.51,0,.9*(b+1),(b+1)*.51,0,.073-b*.01,[0xfff6cd,0xffc183,0xff9965,0xf55246,0x983d5f,0x742c55][b],true,meteor);
     anim(t=>{const a=(t*.17+j*.381966)%1;meteor.position.set(x-38*a,23-a*22,z)});
   }
 }
 return {sources,vehicles:[],lamps:[],surfaces:[],fixtures:[]};
}

// Cache a bounded number of dioramas. Switch the entire subtree including effects,
// lights, rain, and hit surfaces. Only the active set receives updates.
function makeAtlas(){
 const cache=new Map();
 const surround=new T.Mesh(new T.PlaneGeometry(220,220),new T.MeshBasicMaterial({color:0x0d1020,fog:false}));
 surround.rotation.x=-Math.PI/2;surround.position.y=-4.2;scene.add(surround);
 let live=null;
 function load(i){
   if(live?.wave===i)return;
   if(live)scene.remove(live.root);
   if(!cache.has(i)){
     const root=new T.Group();root.name=districts[i].name;
     let detail,road,tick;
     const base=districtFloor(i,root),town=new T.Group();root.add(town);
     if(i===1){
       town.scale.set(4.71,1.88,1.6);
       detail=buildCity(town,glow);road=tideStreet(root,cam,renderer,glow,blob,scene,base);
       tick=t=>{detail(t);if(!topView&&!inAtlas())road(t)};
     }else{
       // Keep the original landmark silhouettes beyond the new combat footprint.
       town.scale.set(i===2?2.97:2.86,1.84,1.78);town.position.set(0,-1.78,2);
       const kit=buildSceneryKit(i,town);
       const builder=[null,null,sceneBridge,sceneGarden,sceneForge,sceneMist,sceneSnow,sceneStorm,sceneOrbit][i];
       builder(kit);road=localSky({...kit,root},i);kit.bake();detail=kit;tick=kit.tick;
     }
     town.updateMatrix();
     for(const s of detail.surfaces)s.bounds.applyMatrix4(town.matrix);
     for(const f of detail.fixtures){f.x*=town.scale.x;f.z=f.z*town.scale.z+town.position.z}
     const roofs=buildSceneryKit(i,root);
     sceneSkyline(roofs,i,decks(i));districtEdge(roofs,i);localProps(roofs,i);districtHorizon(roofs,i);roofs.bake();
     const oldTick=tick;
     tick=(t,dt,on)=>{oldTick(t,dt,on);roofs.tick(t,dt,on)};
     const effects=makeAtmosphere(root,glow,detail,road);
     cache.set(i,{root,wave:i,tick,effects,town});
   }
   live=cache.get(i);scene.add(live.root);atmosphere=live.effects;
   const d=districts[i];scene.fog=new T.Fog(d.fog,d.near,d.far);
 }
 function update(t,dt){
   const d=districts[episode];
   const bird=inAtlas()||topView;
   live.town.visible=!topView;
   if(surround.material.fog===bird){
     surround.material.fog=!bird;surround.material.needsUpdate=true;
   }
   surround.material.color.setHex(bird?0x0d1020:[0,0x592e50,0x21618d,0x664460,0x50262b,0x1a364a,0xa5b6c8,0x21194b,0x270e38][episode]);
   scene.fog.near=bird?64:d.near*1.33;scene.fog.far=bird?137:d.far*1.41;
   live.tick(t,dt,cellFull());
 }
 return {load,update};
}
