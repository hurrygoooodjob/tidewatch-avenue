// Single street for the lighting study. Coordinates are in metres, north is -Z.
function tideStreet(scene,cam,renderer,glow,blob,world,base) {
 const T=THREE,V=T.Vector3,pi=Math.PI;
 const twilight=0xa87594;
 
 const sky=new T.Mesh(new T.SphereGeometry(100,48,24),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,
  vertexShader:`varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 v;
   float hash(vec2 p){return fract(43758.13*sin(dot(p,vec2(16.25,45.18))));}
   float n(vec2 p){vec2 f=fract(p);p=floor(p);f=f*f*(3.-2.*f);
     return mix(mix(hash(p),hash(p+vec2(1.,0)),f.x),mix(hash(p+vec2(0.,1.)),hash(p+vec2(1.,1.)),f.x),f.y);}
   void main(){
    vec3 d=normalize(v);
    float y=max(0.,d.y),dis=distance(d,normalize(vec3(-.043,.239,-1.)));
    vec3 col=mix(vec3(1.,.325,.115),vec3(.74,.122,.207),smoothstep(.06,.285,y));
    col=mix(col,vec3(.147,.072,.32),smoothstep(.19,.50,y));
    col=mix(col,vec3(.016,.027,.155),smoothstep(.42,.9,y));
    vec2 uv=vec2(d.x*4.,y*37.);
    float ridge=n(uv)+.5*n(uv*2.)+.2*n(uv*5.);
    col=mix(col,vec3(.35,.095,.239),.49*smoothstep(1.,1.17,ridge));
    col+=vec3(1.,.41,.125)*.52*exp(-dis*7.);
    col+=vec3(2.21,1.2,.23)*(1.-smoothstep(.091,.093,dis));
    gl_FragColor=vec4(col,1.);
   }`}));
 scene.add(sky);
 const hemi=new T.HemisphereLight(0xffdbed,0x947bcb,1.45);
 const sun=new T.DirectionalLight(0xffb677,2.65);
 sun.position.set(-12,28,-48);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);
 Object.assign(sun.shadow.camera,{left:-38,right:38,top:38,bottom:-38,near:1,far:108});
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.025;
 const rim=new T.DirectionalLight(0x98d9ff,1.21);rim.position.set(6,8,7);
 scene.add(hemi,sun,rim);
 const sources=[],surfaces=[],fixtures=[],lamps=[];
 function lit(x,y,z,c,i,r){
   const l=new T.PointLight(c,i,r,1.8);l.position.set(x,y,z);scene.add(l);
   sources.push({light:l,intensity:i,color:l.color.clone()});
 }
 lit(-4,2,1,0xff4466,11,8);lit(4,1.6,2.5,0x30ceff,12,9);
 const batches=[[],[]],cube=new T.BoxGeometry(),obj=new T.Object3D();
 function box(x,y,z,w,h,d,color,b=false,rz=0,ry=0){
   if(Math.abs(x)<8&&z> -27)return;
   obj.position.set(x,y,z);obj.rotation.set(0,ry,rz);obj.scale.set(w,h,d);obj.updateMatrix();
   batches[+b].push([obj.matrix.clone(),new T.Color(color)]);
   if(y>.08&&Math.max(w,h,d)>.17){
     const bounds=new T.Box3().setFromCenterAndSize(obj.position,obj.scale);
     surfaces.push({bounds,kind:b?'lamp':'metal'});
   }
 }
 function lamp(x,y,z,c,size,opacity){
   lamps.push({sprite:glow(scene,x,y,z,c,size,opacity),opacity,color:new T.Color(c)});
 }
 // A mirrored offscreen view only updates on a camera change or every few frames.
 const reflection=new T.WebGLRenderTarget(phoneMode?384:576,phoneMode?224:340,{depthBuffer:true});
 const mirror=new T.PerspectiveCamera(),vp=new T.Matrix4();
 const road=new T.Mesh(base.geometry,new T.ShaderMaterial({
   transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,uniforms:{vp:{value:vp},ref:{value:reflection.texture}},
   vertexShader:`varying vec3 world;void main(){world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`,
   fragmentShader:`varying vec3 world;uniform mat4 vp;uniform sampler2D ref;
    float noise(vec2 v){vec3 p=fract(v.xyx*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
    float f(vec2 v){vec2 i=floor(v),u=fract(v);u=u*u*(3.-2.*u);return mix(mix(noise(i),noise(i+vec2(1.,0)),u.x),mix(noise(i+vec2(0.,1.)),noise(i+1.),u.x),u.y);}
    void main(){
      vec4 q=vp*vec4(world,1.);
      vec2 uv=q.xy/q.w*.5+.5,p=world.xz;
      float b=f(p*vec2(6.,32.))-.5, s=f(p*vec2(2.,11.))-.5;
      float puddle=smoothstep(.33,.67,f(p*.65)+.23*s+.035*b);
      uv+=vec2(b*.012+s*.007,b*.035+s*.053)*(1.-.47*puddle);
      vec3 c=texture2D(ref,uv).rgb*.52;
      c+=.24*(texture2D(ref,uv+vec2(0.,.012)).rgb+texture2D(ref,uv-vec2(0.,.012)).rgb);
      float fres=1.-abs(normalize(cameraPosition-world).y);
      vec3 base=vec3(.027,.028,.062)*(.86+.3*s+.26*b+.21*f(p*88.));
      vec3 result=base+c*(.067+.23*puddle+.24*pow(fres,4.))*(.85+b*.46);
      result+=vec3(.023,.013,.03)*(1.-puddle)*f(p*31.);
      gl_FragColor=vec4(result,0.39+puddle*.21);
    }`}));
 scene.add(road);
 const iron=0x25253e,ivory=0xccbbae;
 // Keep the street block grounded at the edges of the aerial framing.
 for(const s of [-1,1]){
   box(s*43.61,-.29,-5,34,.54,86,0x3a334d);
   
   
 }
 box(0,-.48,-41,88,.7,11,0x34233b);
 for(const sign of [-1,1]){
   const x=28.78*sign;
   box(sign*30.7,.047,-7,4.4,.19,61,0x90788a);
   for(let i=-38;i<23;i++){
     box(sign*28.59,.095,i,.18,.16,.965,i%8<4?0xb54852:0xd7b8ac);
     if(i%2===0)box(sign*29.85,.146,i,2.3,.005,.021,0x4b4057);
   }
   for(const z of [8,0,-10,-22,-32]){
     box(x,2.35,z,.097,4.6,.097,iron);box(x,.47,z,.23,.67,.23,iron);
     box(x,1,z,.13,.17,.13,0xfee1ad,true);
     box(x-sign*.42,4.74,z,1,.08,.09,iron,false,-sign*.37);
     box(x-sign*1.24,4.909,z,.93,.124,.29,iron);
     box(x-sign*1.24,4.832,z,.75,.049,.24,0xffdf9a,true);
     lamp(x-sign*1.24,4.797,z,0xff993e,2.1,.65);
     if(z===-10){
       box(x-sign*1.65,4.07,z,3.36,.086,.11,iron);
       box(x-sign*2.87,3.64,z,.41,1.09,.27,0x16142a);
       for(let j=0;j<3;j++)box(x-sign*2.87,3.98-.34*j,z+.141,.209,.207,.04,j===0?0xff233d:0x554054,true);
       lamp(x-sign*2.87,3.98,z+.2,0xff0d2a,1.23,.98);
     }
   }
   for(const [a,b] of [[20,2.3],[-1.5,-30]]){
     box(sign*.099,.004,(a+b)/2,.075,.006,a-b,0xefac38);
     box(sign*3.14,.004,(a+b)/2,.092,.006,a-b,ivory);
   }
   for(let z=-29;z<20;z+=2)box(sign*3.03,.014,z,.043,.021,.114,0xffe7ae,true);
   for(const z of [-14.6,-17.2,0.4])for(let i=0;i<6;i++)box(sign*(i*.78+.41),.006,z,.45,.009,1.94,0xb5aeb5);
   for(const z of [-5,4.53,-12,10.1]){
     box(sign*28.03,.21,z,.4,.42,.4,0x4a4351);
     box(sign*28.03,.55,z,.20,.59,.20,0xfa6721);
     box(sign*28.03,.64,z,.212,.111,.212,0xffedbf,true);
   }
   box(sign*9,2,-30.3,8.4,4,2.5,0x5d4e66);
   box(sign*4.855,2,-31,.4,4.4,4.5,0x513355);
   for(let i=0;i<5;i++){
     box(sign*4.572,1.96,-29-2*i,.13,3.85,.177,0xff7d56,true);
     box(sign*4.57,3.9,-29-2*i,.3,.21,.23,0xffe0a4,true);
   }
 }
 // Elevated light rail frames the wave entrance.
 box(0,4.211,-30.3,29,.54,2.5,0x64586b);box(0,4.36,-29.01,28,.068,.04,0xff846d,true);
 for(let i=0;i<34;i++)box(i*.8-13,4.75,-29.2,.05,.56,.06,iron);
 box(0,4.99,-29.2,28,.058,.06,iron);box(0,2.05,-37,10,4.4,.5,0x1d1733);
 box(0,4.12,-28.955,2.6,.81,.16,iron);
 for(const x of [-.7,0,.7])for(const s of [-1,1])box(x+.118*s,4.105,-28.845,.336,.08,.085,0xffad46,true,s*.66);
 for(const [l,b] of batches.entries()){
   const g=new T.InstancedMesh(cube,l?new T.MeshBasicMaterial():new T.MeshLambertMaterial(),b.length);
   for(const [i,[matrix,col]] of b.entries()){
     g.setMatrixAt(i,matrix);g.setColorAt(i,col);
     if(l&&matrix.elements[13]>.85)fixtures.push({inst:g,i,col,x:matrix.elements[12],z:matrix.elements[14]});
   }
   g.castShadow=g.receiveShadow=!l;scene.add(g);
 }
 const vehicles=[];
 for(const [role,x,z,angle] of [[0,-4.22,2.76,pi+.117],[1,4.19,1.72,-.19],[2,-4.14,-7.9,.09],[0,4.23,-12.74,pi-.06],[1,-4.2,-20,.07],[2,4.15,12.5,-.03]]){
   const car=makeCar(role,glow);vehicles.push(car);scene.add(car.root);
   car.root.position.set(x+Math.sign(x)*22.8,terrainY(1,x*8,z),z);car.root.rotation.y=angle;blob(car.root,3.62,6.8,.91)
 }
 let last=-100,pose=new V(1e4,1e4,1e4);
 const update=t=>{
   sky.position.copy(cam.position);
   for(const c of vehicles)c.update(t);
   if(topView||inAtlas()||roomAt(player().p)||pitch>.48)return;
   if(t>=last&&(t-last<(nice&&!lightFrame?.082:.17)||t-last<.16&&pose.distanceTo(cam.position)<.002))return;
   const dir=cam.getWorldDirection(new V());dir.y*=-1;
   pose.copy(cam.position);mirror.copy(cam,false);mirror.position.y*=-1;mirror.up.set(0,-1,0);mirror.lookAt(mirror.position.clone().add(dir));
   mirror.updateMatrixWorld();vp.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
   road.visible=base.visible=false;const vis=cam.visible;cam.visible=false;
   renderer.setRenderTarget(reflection);renderer.render(world,mirror);renderer.setRenderTarget(null);
   road.visible=base.visible=true;cam.visible=vis;last=t;
 };
 return Object.assign(update,{vehicles,sources,surfaces,fixtures,lamps});
}
