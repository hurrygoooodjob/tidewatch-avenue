// Tidal Avenue's rogue patrol. The shared chassis and limbs are baked once per class.
// The caller owns the ground anchor and facing. The eye points along local -Z.
const makeRaider=(()=>{
  const T=THREE,pi=Math.PI,V=T.Vector3,up=new V(0,1,0);
  const blue=0x8bfcff,red=0xff2924,steel=0x8586a1,black=0x141323,navy=0x252339;
  const slate=0x39364c,cream=0xcebd9f,orange=0xff5e24,gold=0xffab2f,plum=0x87305b;
  // Chamfered plates keep the orange patrol silhouette distinct at close range.
  function armor(){
    const pts=[],ring=[[-.34,-.5],[.34,-.5],[.5,-.31],[.5,.31],[.34,.5],[-.34,.5],[-.5,.31],[-.5,-.31]];
    const at=(i,z)=>{const u=ring[i%8],scale=Math.abs(z)===.5?.83:1;pts.push(u[0]*scale,u[1]*scale,z)};
    for(let i=0;i<8;i++){
      pts.push(0,0,-.5);at(i+1,-.5);at(i,-.5);
      pts.push(0,0,.5);at(i,.5);at(i+1,.5);
      for(const [z,q] of [[-.5,-.39],[-.39,.39],[.39,.5]]){
        at(i,z);at(i+1,z);at(i+1,q);at(i,z);at(i+1,q);at(i,q);
      }
    }
    return new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(pts,3));
  }
  const templates=new Map(),geo={
    armor:armor(),
    block:new T.BoxGeometry(),hull:new T.IcosahedronGeometry(1,1),
    jewel:new T.OctahedronGeometry(),disk:new T.CylinderGeometry(1,1,1,10),
    cone:new T.CylinderGeometry(.09,1,1,6),hoop:new T.TorusGeometry(1,.103,5,24)
  };
  const shell=new T.MeshPhongMaterial({vertexColors:true,flatShading:true,shininess:20,specular:0x57436a});
  const signal=new T.MeshBasicMaterial({vertexColors:true}),ice=new T.MeshBasicMaterial({color:blue});
  const alarm=new T.MeshBasicMaterial({color:0xff8f24});
  const axis=new T.Object3D(),tmp=new V();
  // One opaque and at most one luminous draw per independently moving part.
  function batch(group){
    const parts=[[],[]];
    function shape(kind,x,y,z,w,h,d,color,luminous=false,rx=0,ry=0,rz=0){
      const dest=parts[+luminous],src=geo[kind],a=src.attributes.position,indices=src.index;
      axis.position.set(x,y,z);axis.scale.set(w,h,d);
      if(rx?.isQuaternion)axis.quaternion.copy(rx);else axis.rotation.set(rx,ry,rz);
      axis.updateMatrix();
      const tint=new T.Color(color);
      const n=indices?indices.count:a.count;
      for(let i=0;i<n;i++){
        tmp.fromBufferAttribute(a,indices?indices.getX(i):i).applyMatrix4(axis.matrix);
        dest.push(tmp.x,tmp.y,tmp.z,tint.r,tint.g,tint.b);
      }
    }
    function link(p,q,r,c,cone=false){
      const a=new V(...p),b=new V(...q),mid=a.clone().lerp(b,.5),vec=b.sub(a);
      shape(cone?'cone':'disk',mid.x,mid.y,mid.z,r,vec.length(),r,c,false,new T.Quaternion().setFromUnitVectors(up,vec.normalize()));
    }
    function finish(){
      parts.forEach((items,k)=>{
        if(!items.length)return;
        const data=new T.InterleavedBuffer(Float32Array.from(items),6);
        const g=new T.BufferGeometry();
        for(const [name,offset] of [['position',0],['color',3]])g.setAttribute(name,new T.InterleavedBufferAttribute(data,3,offset));
        if(!k)g.computeVertexNormals();
        const mesh=new T.Mesh(g,k?signal:shell);
        mesh.receiveShadow=mesh.castShadow=!k;mesh.name=k?'signal':'shell';group.add(mesh);
      });
    }
    return {shape,link,finish};
  }
  const node=(parent,name,x=0,y=0,z=0)=>{
    const obj=new T.Group();obj.name=name;obj.position.set(x,y,z);parent.add(obj);return obj;
  };
  function build(type){
    const root=new T.Group(),body=node(root,'patrol'),chassis=batch(body),draw=chassis.shape;
    const box=(...p)=>draw('block',...p),ell=(...p)=>draw('hull',...p);
    const eye=(x,y,z,w,h)=>box(x,y,z,w,h,.044,red,true);
    const plate=(...p)=>draw('armor',...p);
    const nozzle=(x,y,z,r,d,c,lit=false)=>draw('disk',x,y,z,r,d,r,c,lit,pi/2);
    let glowZ,diameter;
    if(type==='brute'){
      // The orange shoulder pods and slit visor match the original avenue study.
      body.scale.setScalar(1.22);
      ell(0,0,0,.57,.58,.61,navy);
      plate(0,.33,-.02,.792,.277,.74,0xa1a5ad,false,-.15);
      plate(0,.13,-.425,.844,.22,.326,slate,false,.18);
      plate(0,-.188,-.39,.745,.305,.384,slate,false,-.085);
      plate(0,-.03,-.5,.837,.265,.241,black);
      eye(0,-.025,-.63,.5,.081);
      box(0,-.022,-.655,.188,.038,.009,0xffde8a,true);
      box(0,.077,-.612,.509,.027,.043,steel);
      box(0,-.126,-.608,.438,.018,.036,cream);
      // Exhaust stack and fluted radiators are visible from higher rooftops.
      plate(0,.177,.423,.66,.466,.364,slate);
      plate(0,.199,.592,.512,.248,.102,black);
      for(let j=0;j<4;j++){
        box(0,.114+.055*j,.65,.411,.019,.018,j%2?gold:orange,true);
        box(0,.389,.332+.065*j,.478,.054,.032,steel,false,.27);
      }
      plate(0,.494,.018,.452,.134,.515,slate);
      for(let j=0;j<4;j++)box(0,.562,-.065+j*.073,.362,.022,.033,black);
      glowZ=-.677;diameter=.99;
      for(const s of [-1,1]){
        plate(s*.615,.012,-.03,.32,.59,.88,slate,false,0,0,s*.28);
        plate(s*.58,.199,-.066,.398,.332,.781,orange,false,0,0,s*.28);
        plate(s*.316,.234,-.526,.211,.099,.169,orange,false,0,0,s*.21);
        box(s*.318,.227,-.612,.116,.023,.01,0xffd47d,true,0,0,s*.21);
        plate(s*.554,.363,-.077,.209,.08,.57,black,false,0,0,s*.28);
        for(let j=0;j<5;j++)box(s*.547,.403,-.241+j*.087,.168,.022,.041,j===0?cream:steel,false,0,0,s*.28);
        nozzle(s*.617,.034,-.46,.126,.097,black);
        nozzle(s*.617,.034,-.501,.103,.037,steel);
        nozzle(s*.617,.034,-.527,.076,.028,navy);
        nozzle(s*.617,.034,-.544,.046,.019,gold,true);
        nozzle(s*.61,-.011,.392,.14,.165,black);
        nozzle(s*.61,-.011,.477,.099,.046,orange,true);
        box(.342*s,.001,-.626,.031,.118,.014,orange,true);
        for(let j=0;j<2;j++)box(s*(.269+j*.077),-.205,-.582,.039,.118,.02,orange,false,0,0,-.25*s);
        draw('disk',s*.78,-.113,.11,.129,.118,.129,steel,false,0,0,pi/2);
        draw('disk',s*.844,-.113,.11,.073,.038,.073,black,false,0,0,pi/2);
        box(s*.69,-.215,-.02,.18,.19,.66,black);
        box(s*.69,-.215,-.363,.108,.077,.03,0xff8848,true);
        box(s*.38,-.46,-.07,.14,.48,.18,slate,false,0,0,-s*.46);
        for(let j=0;j<3;j++)box(.791*s,.047,j*.122-.135,.031,.114,.045,black,false,0,0,s*.28);
      }
      box(0,.537,-.245,.159,.058,.229,orange,false,.145);
      plate(0,-.26,-.519,.407,.134,.169,black);
      for(let j=-1;j<=1;j++)box(j*.105,-.254,-.607,.054,.077,.018,steel);
      plate(0,-.424,-.03,.486,.306,.593,navy);
      draw('disk',0,-.568,-.023,.19,.053,.19,orange,true);
    }else if(type==='bug'){
      // A low quad scout, compact yellow engine pods and paired outriggers.
      ell(0,0,0,.344,.264,.38,slate);
      ell(0,.135,.008,.304,.173,.321,gold);
      box(0,.061,-.31,.43,.18,.123,black);
      eye(0,.039,-.377,.278,.079);glowZ=-.415;diameter=.75;
      box(0,.302,.02,.114,.018,.245,black);
      for(let j=-1;j<=1;j++)box(0,.313,.018+.053*j,.079,.007,.017,j?cream:orange,true);
      nozzle(0,.046,.324,.132,.128,black);
      nozzle(0,.046,.392,.088,.014,orange,true);
      for(const s of [-1,1]){
        box(s*.126,.234,-.122,.059,.024,.244,cream,false,.27,0,-s*.26);
        box(s*.227,.077,-.35,.063,.177,.041,steel,false,0,0,-s*.18);
      }
      for(const s of [-1,1]){
        chassis.link([s*.15,-.066,.15],[s*.337,-.33,.18],.047,black);
        box(s*.337,-.316,.063,.088,.073,.42,steel);
        for(const d of [-1,1]){
          const x=s*.47,z=d*.307;
          chassis.link([0,.036,0],[x,.053,z],.055,navy);
          draw('disk',x,.048,z,.153,.147,.153,black);
          draw('hoop',x,.105,z,.175,.175,.175,gold,false,pi/2);
          draw('disk',x,-.036,z,.105,.049,.105,orange,true);
          draw('disk',x,.139,z,.057,.075,.057,steel);
          draw('disk',x,.181,z,.029,.013,.029,red,true);
          for(let j=0;j<3;j++){
            const angle=j*pi*2/3+d*.34;
            box(x+.101*Math.cos(angle),.133,z-.101*Math.sin(angle),.106,.019,.039,steel,false,0,angle+.23);
          }
        }
      }
    }else if(type==='wolf'){
      // Articulated racing hound. Feet are posed relative to the road, not the torso bob.
      ell(0,-.034,.03,.272,.221,.639,black);
      ell(0,.033,-.19,.318,.262,.382,0xac304b);
      ell(0,-.028,.378,.235,.219,.309,slate);
      box(0,.107,-.45,.403,.323,.366,navy,false,.19);
      box(0,.086,-.641,.392,.155,.096,black);
      box(0,-.035,-.628,.28,.141,.292,slate,false,.15);
      box(0,-.071,-.783,.233,.069,.053,black);
      glowZ=-.742;diameter=.77;
      // Vertebral guard with alternating dorsal fins and a brake light.
      for(let j=0;j<6;j++){
        const z=-.21+j*.128,y=j<3?.303-.019*j:.208;
        plate(0,y,z,.189,.109,.094,j%2?steel:slate,false,-.26);
        box(0,y+.056,z-.006,.074,.013,.056,j===5?red:orange,true);
      }
      box(0,.289,-.488,.09,.051,.229,orange,false,.19);
      nozzle(0,.045,.615,.087,.153,black);
      nozzle(0,.045,.699,.061,.038,red,true);
      for(const s of [-1,1]){
        eye(.106*s,.087,-.693,.142,.056);
        box(s*.131,.158,-.679,.158,.027,.054,cream,false,0,0,.295*s);
        box(s*.084,-.062,-.812,.038,.021,.014,orange,true);
        box(s*.215,.082,-.501,.074,.163,.165,slate,false,.19);
        draw('disk',s*.256,.079,-.508,.052,.018,.052,gold,false,0,0,pi/2);
        chassis.link([s*.136,.221,-.398],[s*.215,.476,-.237],.098,0xcf5551,true);
        box(s*.286,.024,-.19,.081,.19,.267,steel,false,.18);
        box(s*.327,.011,-.234,.018,.089,.13,orange,true,.21);
        chassis.link([.092*s,-.081,-.727],[.082*s,-.196,-.74],.036,cream,true);
        for(const d of [-1,1]){
          const leg=node(root,'leg',.219*s,.604,.333*d),b=batch(leg);
          const h=[0,0,0],k=[s*.045,-.24,-d*.124],a=[0,-.495,.038];
          b.link(h,k,.108,navy);b.link(k,a,.061,steel);
          b.shape('hull',...k,.097,.105,.105,0x9d3447);
          b.shape('hull',0,-.533,-.003,.087,.064,.141,black);
          b.shape('disk',.13*s,k[1],k[2],.047,.033,.047,cream,false,0,0,pi/2);
          for(let toe=-1;toe<=1;toe++)b.shape('block',toe*.046,-.549,-.097,.033,.037,.118,steel,false,.13);
          b.finish();
        }
      }
      chassis.link([0,.01,.525],[0,.253,.936],.077,slate,true);
      box(0,.224,.902,.077,.072,.099,red,true);
    }else if(type==='wisp'){
      // A vertical gyroscope surrounds the long-range discharge core.
      ell(0,0,0,.307,.396,.33,navy);
      draw('hoop',0,0,.114,.552,.552,.552,0x9168bb);
      draw('hoop',0,0,.122,.473,.473,.473,0xdb69ff,true);
      draw('disk',0,.011,-.316,.192,.21,.192,black,false,pi/2);
      draw('jewel',0,.011,-.432,.151,.15,.118,0xff3968,true);
      glowZ=-.536;diameter=1.06;
      nozzle(0,.011,.286,.217,.162,slate);
      nozzle(0,.011,.374,.158,.036,black);
      nozzle(0,.011,.4,.103,.019,0xf660cb,true);
      nozzle(0,.011,-.43,.143,.028,steel);
      draw('jewel',0,.011,-.5,.075,.087,.061,0xfff7bd,true);
      for(let j=0;j<8;j++){
        const a=pi*j/4;
        box(.213*Math.cos(a),.011+.224*Math.sin(a),-.353,.084,.046,.088,j%2?steel:plum,false,0,0,a);
      }
      const wheel=node(body,'wheel'),b=batch(wheel);
      for(let i=0;i<3;i++){
        const a=i*pi*2/3,x=Math.sin(a),y=Math.cos(a);
        b.shape('block',x*.581,y*.581,.04,.207,.33,.21,plum,false,0,0,-a);
        b.shape('block',x*.65,y*.65,-.021,.23,.096,.164,cream,false,0,0,-a);
        b.link([x*.511,y*.511,-.04],[x*.43,y*.43,-.56],.082,slate,true);
        b.shape('block',x*.603,y*.603,-.111,.129,.057,.027,navy,false,0,0,-a);
        b.shape('disk',x*.59,y*.59,.169,.067,.084,.067,steel,false,pi/2);
        for(let j=1;j<=4;j++){
          const angle=a+j*pi*2/15;
          b.shape('block',.538*Math.sin(angle),.538*Math.cos(angle),.113,.046,.167,.131,j%2?plum:cream,false,0,0,-angle);
        }
      }
      b.finish();
    }else{
      // Carrier with paired nacelles, upper sensor array and split lower armour.
      ell(0,.043,.013,.813,.954,.85,navy);
      box(0,.557,-.127,1.19,.37,1.17,slate,false,-.09);
      box(0,.768,.047,.824,.114,.825,orange);
      draw('disk',0,0,-.666,.551,.512,.551,black,false,pi/2);
      draw('hoop',0,0,-.938,.453,.453,.453,orange,false);
      draw('hoop',0,0,-.946,.319,.319,.319,0xf03256,true);
      draw('jewel',0,0,-.967,.222,.286,.13,red,true);
      glowZ=-1.105;diameter=1.84;
      for(const s of [-1,1]){
        box(s*.51,-.687,-.201,.275,.62,.934,slate,false,-.262,0,s*.277);
        box(s*.41,.843,.303,.127,.704,.174,steel,false,0,0,-s*.126);
        eye(s*.451,1.193,.303,.118,.077);
        box(s*.955,.032,.08,.748,.541,.641,black);
        box(s*1.163,.236,0,.708,1.244,1.38,0x393348,false,0,0,s*.117);
        box(s*1.15,.61,-.1,.776,.51,1.423,0xd3432b,false,-.226,0,s*.117);
        for(let i=0;i<3;i++){
          box(s*1.151,.527+.099*i,-.847+.023*i,.42,.05,.042,black);
          box(s*1.172,-.414,.173+.212*i,.746,.114,.163,steel);
        }
        for(const d of [-1,1]){
          draw('disk',s*(1.19+.159*d),.035,-.693,.15,.352,.15,black,false,pi/2);
          draw('disk',s*(1.19+.159*d),.035,-.89,.085,.063,.085,orange,true,pi/2);
        }
        box(s*1.353,-.388,-.221,.145,.436,.843,orange,false,0,0,-s*.167);
      }
    }
    chassis.finish();
    root.userData={glowZ,diameter};
    return root;
  }
  const mount={bug:.62,wolf:.72,brute:1.18,wisp:1.05,boss:1.52};
  return function makeRaider(type,glow){
    if(!templates.has(type))templates.set(type,build(type));
    const root=templates.get(type).clone(),body=root.children[0];
    const legs=root.children.slice(1),wheel=body.getObjectByName('wheel');
    const diode=body.getObjectByName('signal');
    const {glowZ,diameter}=root.userData;
    const lamp=glow(body,0,type==='wolf'?.076:0,glowZ,red,diameter,.87);
    const air=type!=='wolf',heavy=type==='boss',base=mount[type];
    let prior=-1;
    function update(t,dt,walk=0,pose=0,skill='',frozen=false,wind=false){
      const state=frozen?2:wind?1:0;
      if(prior!==state){
        diode.material=frozen?ice:wind?alarm:signal;
        lamp.material.color.set(frozen?blue:wind?0xff8431:type==='wisp'?0xff357a:red);
        prior=state;
      }
      // Use absolute time on each live frame so a pooled drone cannot keep stale transforms.
      if(frozen)t=walk=pose=0;
      const rush=state===0?pose:0,brace=state===1?1:0;
      const pace=t*(air?heavy?1.93:3.6:14);
      const lift=Math.sin(pace)*(air?.056:.046*walk);
      body.position.set(0,base+lift+brace*.075-rush*.103,brace*.122-rush*.18);
      body.rotation.set(-walk*.114+brace*.175-rush*.273,Math.cos(pace*.47)*.062,Math.sin(pace*.6)*.043);
      if(wheel)wheel.rotation.z=t*2.5;
      for(let i=0;i<legs.length;i++){
        const leg=legs[i],a=pace+(i===0||i===3?0:pi);
        leg.rotation.x=.61*walk*Math.cos(a);
        leg.position.y=.604+Math.max(0,Math.sin(a))*.07*walk;
      }
      lamp.material.opacity=frozen?.57:brace?.9+.1*Math.sin(23*t):.85;
      lamp.scale.setScalar(diameter*(1+.42*brace+.18*rush+.03*Math.sin(pace*2)));
    }
    update(0,0);
    return {root,update};
  };
})();
