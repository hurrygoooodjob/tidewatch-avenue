// Tideway traffic. All coordinates are metres. The nose points down -Z.
// Static faces are batched by surface, so the wheel spokes cost no extra draws.
function makeCar(role,glow){
 const T=THREE,root=new T.Group(),pi=Math.PI;
 const coupe=role===0,patrol=role===1,wagon=role===2;
 const paint=[0xf44742,0x162039,0x15b9a5][role],shadow=[0xa41f38,0x111729,0x086579][role],
   rim=[0xff8260,0x364464,0x75e4d5][role],ivory=0xffebc3,chrome=0xd2e0e7,steel=0x657489,
   black=0x111421,rubber=0x161522,dark=0x201f2d,amber=0xffb73b,rail=coupe?ivory:chrome;
 root.name=['Sundrop','Night Patrol','Saltwind'][role];
 const sets=Array.from({length:5},()=>({v:[],c:[]})),shades=new Map();
 function tri(a,b,c,col,layer=0){
  if(!shades.has(col))shades.set(col,new T.Color(col).toArray());
  const s=sets[layer],t=shades.get(col);s.v.push(...a,...b,...c);s.c.push(...t,...t,...t);
 }
 function face(a,b,c,d,col,layer){tri(a,b,c,col,layer);tri(a,c,d,col,layer)}
 function bevel(y,w,f,r,q=.13){
  return [[-w+q,y,f],[-w,y,f+q],[-w,y,r-q],[-w+q,y,r],[w-q,y,r],[w,y,r-q],[w,y,f+q],[w-q,y,f]];
 }
 function strip(a,b,col,layer){
  for(let i=0;i<a.length;i++){let k=(i+1)%a.length;face(a[i],b[i],b[k],a[k],col,layer)}
 }
 function lid(a,c,layer){for(let i=2;i<a.length;i++)tri(a[0],a[i-1],a[i],c,layer)}
 function box(x,y,z,w,h,d,col,layer=0,angle=0){
  function row(v){
   return [[-1,-1],[-1,1],[1,1],[1,-1]].map(([u,k])=>[x+u*w*.5,y+v*Math.cos(angle)-k*d*.5*Math.sin(angle),z+v*Math.sin(angle)+k*d*.5*Math.cos(angle)]);
  }
  const a=row(-h*.5),b=row(h*.5);strip(a,b,col,layer);lid(b,col,layer);lid(a.reverse(),col,layer);
 }
 function rod(a,b,rad,c,n=7,layer=0){
  const dir=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a)).normalize();
  const r1=new T.Vector3(Math.abs(dir.x)<.85?1:0,Math.abs(dir.x)<.85?0:1,0).cross(dir).normalize();
  const r2=new T.Vector3().crossVectors(dir,r1);
  function ring(p){
   return Array.from({length:n},(_,j)=>new T.Vector3().fromArray(p).addScaledVector(r1,rad*Math.cos(j*2*pi/n)).addScaledVector(r2,rad*Math.sin(j*2*pi/n)).toArray());
  }
  const i=ring(a),o=ring(b);
  strip(i,o,c,layer);lid(o,c,layer);lid(i.reverse(),c,layer);
 }
 // Folded, rounded steel shells, with a lighter ridge to catch the sunset.
 const belt=coupe?.84:.925;
 const rows=[
  [.19,.79,-2.06,2.08,.14,black],[.31,.893,-2.19,2.16,.145,shadow],
  [.43,.931,-2.225,2.214,.18,paint],[belt-.16,.935,-2.213,2.207,.18,paint],
  [belt-.122,.949,-2.211,2.202,.18,rim],[belt-.064,.934,-2.18,2.157,.16,paint],
  [belt,.811,-2.074,2.065,.178,rim]
 ];
 let last;
 rows.forEach(([y,w,f,r,q,color])=>{
  const ring=bevel(y,w,f,r,q);
  if(last)strip(last,ring,color);else lid(ring.slice().reverse(),black);
  last=ring;
 });
 lid(last,paint);
 box(0,.178,0,1.49,.14,3.81,black);
 for(const s of [-1,1]){
  // Wrap-around bumpers and rocker panels.
  const z=s*2.225;
  box(0,.394,z,1.64,.106,.083,patrol?black:steel);
  box(0,.435,z+s*.025,1.6,.042,.07,patrol?steel:chrome);
  for(const side of [-1,1]){
   rod([side*.798,.395,z],[side*.95,.395,z-s*.198],.052,steel);
   rod([side*.95,.395,z-s*.198],[side*.95,.398,z-s*.32],.048,rail);
  }
  box(s*.929,.335,0,.048,.073,2.15,shadow);
  box(s*.955,.38,0,.024,.031,2.14,rail);
  box(s*.937,belt-.181,0,.021,.026,4.03,rail);
  // Front and rear lamp clusters.
  if(coupe){
   for(const x of [.497,.711]){
    rod([s*x,.602,-2.18],[s*x,.602,-2.24],.107,steel,14);
    rod([s*x,.602,-2.242],[s*x,.602,-2.253],.088,0xffedb7,14,1);
   }
   for(let i=0;i<3;i++){
    const x=s*(.46+i*.126);
    rod([x,.6,2.18],[x,.6,2.232],.063,rail,12);
    rod([x,.6,2.234],[x,.6,2.242],.049,0xff2136,12,1);
   }
   box(s*.596,.859,1.685,.31,.036,.69,rim);
   box(s*.596,.876,1.7,.26,.01,.62,paint);
  }else{
   box(s*.59,.654,-2.22,.362,.154,.065,black);
   box(s*.581,.664,-2.257,.304,.092,.019,0xfff5ca,1);
   box(s*.735,.644,-2.259,.043,.11,.02,amber,1);
   box(s*.586,.65,2.202,.36,.168,.06,shadow);
   box(s*.586,.668,2.237,.336,.099,.014,0xff192c,1);
   box(s*.473,.642,2.247,.052,.049,.009,ivory,1);
  }
  glow(root,s*.605,.65,-2.271,0xffde97,1.02,.31);
  glow(root,s*.608,.64,2.256,0xff263f,.64,.36);
  box(s*.932,.55,-1.946,.024,.054,.122,amber,1);
  box(s*.932,.55,1.953,.024,.054,.122,0xff2632,1);
  // Four actual tires with inset machined spokes and a contrasting lip.
  for(const z of [-1.433,1.426]){
   const disk=(from,to,r,col,n=20)=>rod([s*from,.338,z],[s*to,.338,z],r,col,n);
   rod([s*.901,.377,z],[s*.95,.377,z],.376,black,20);disk(.697,.976,.338,rubber);
   disk(.969,.984,.293,0x292834);
   disk(.981,.989,.259,coupe?ivory:dark);
   disk(.987,.997,.219,steel);
   disk(.996,1,.19,black);
   for(let j=0;j<(coupe?10:6);j++){
    const a=pi*j*2/(coupe?10:6),v=(r,off)=>[s*1.002,.338+r*Math.cos(a+off),z+r*Math.sin(a+off)];
    face(v(.061,-.15),v(.193,.023),v(.193,.205),v(.061,.196),chrome);
   }
   disk(.99,1.013,.075,chrome,12);disk(1.011,1.017,.045,coupe?paint:dark,8);
  }
  if(patrol){
   box(s*.94,.58,-.015,.018,.375,1.938,0xeaf0fa);
   box(s*.954,.529,-.015,.015,.058,1.949,0x314990);
   const c=[s*.971,.594,-.467],p=(a,r)=>[c[0],c[1]+Math.cos(a)*r,c[2]+Math.sin(a)*r];
   for(let j=0;j<6;j++)tri(p(j*pi/3,.146),p(j*pi/3+2.36,.116),p(j*pi/3-2.36,.116),0xe9b267);
  }
  for(const z of coupe?[-.853,.64]:[-.926,.17,.987])box(s*.954,belt-.346,z,.01,.423,.012,shadow);
  for(const z of coupe?[.413]:[-.04,.77])box(s*.964,belt-.24,z,.037,.038,.205,chrome);
  // Tapered side mirrors.
  rod([.783*s,belt+.035,-.671],[1.01*s,belt+.159,-.624],.028,steel);
  box(s*.98,belt+.163,-.621,.137,.094,.106,paint);
  box(s*.98,belt+.166,-.561,.113,.069,.017,0xa2d5e4);
  rod([s*.58,.242,2.04],[s*.58,.242,2.259],.064,steel,12);
  rod([s*.58,.242,2.258],[s*.58,.242,2.265],.047,black,12);
 }
 box(0,.615,-2.224,.802,.282,.042,black);
 for(let i=-2;i<=2;i++)box(0,.617+i*.047,-2.25,.776,.013,.025,patrol?steel:chrome);
 for(const s of [-1,1]){
  box(.256*s,belt+.012,-1.538,.022,.018,1.04,rim);
  if(patrol){
   rod([s*.346,.238,-2.292],[s*.346,.812,-2.292],.043,black);
   if(s===1)rod([s*.346,.712,-2.292],[-s*.346,.712,-2.292],.033,steel);
  }
 }
 for(const s of [-1,1]){
  const y=s===1?.571:.367;
  box(0,y,s*2.279,.351,.156,.028,steel);box(0,y,s*2.299,.321,.132,.016,ivory);
  for(let k=-3;k<=3;k++)box(.033*k,y,s*2.309,.015,.06-.011*(k%3),.008,black);
 }
 // Framed glasshouse. Cabin glass is kept in its own translucent batch.
 const base=belt+.024,peak=belt+(coupe?.505:patrol?.541:.612);
 const fore=coupe?-.885:-1.044,topFront=coupe?-.528:-.448;
 const rear=wagon?2.013:1.622,topRear=wagon?1.88:1.089;
 const glassColor=0x42869f;
 const lo=bevel(base,.841,fore,rear,.086),hi=bevel(peak,.702,topFront,topRear,.081);
 if(!coupe){
  strip(lo,hi,glassColor,2);strip(hi,bevel(peak+.062,.65,topFront+.03,topRear-.036,.112),wagon?ivory:rim);
  lid(bevel(peak+.062,.65,topFront+.03,topRear-.036,.112),wagon?ivory:paint);
 }else{
  face(lo[0],hi[0],hi[7],lo[7],glassColor,2);
  rod(hi[0],hi[7],.035,chrome);
  box(0,belt+.008,.06,1.497,.027,1.92,0x31243b);
  box(0,belt+.073,-.731,1.426,.125,.218,0x441e2e);
  box(0,belt+.07,1.066,1.356,.142,.21,0x84263a);
 }
 for(const s of [-1,1]){
  rod([s*.772,base,fore],[s*.643,peak,topFront],.043,rail);
  rod([s*.829,base,fore+.05],[s*.829,base,coupe?1.13:rear-.076],.031,rail);
  if(!coupe){
   rod([s*.77,base,rear],[s*.636,peak,topRear],.058,paint);
   rod([s*.842,base,.228],[s*.705,peak,.234],.049,black);
   if(wagon)rod([s*.842,base,1.036],[s*.705,peak,1.032],.046,ivory);
   rod([s*.711,peak,topFront+.051],[s*.711,peak,topRear-.058],.032,chrome);
   rod([s*.842,base,rear-.104],[s*.7,peak,topRear-.097],.074,wagon?ivory:paint);
  }
  const leather=coupe?0xe9aa78:0x243144;
  box(s*.387,base+.11,.297,.506,.387,.151,leather,0,.16);
  box(s*.387,base+.325,.341,.318,.128,.138,leather,0,.09);
  for(let k=-2;k<=2;k++) box(s*.387+k*.084,base+.112,.211,.012,.271,.028,coupe?ivory:steel,0,.16);
  if(!coupe)box(s*.386,base+.237,1.082,.42,.225,.239,leather);
 }
 for(let j=0;j<13;j++){
  const p=k=>[-.39+.19*Math.cos(2*pi*k/13),base+.102+.169*Math.sin(2*pi*k/13),-.482+.065*Math.sin(2*pi*k/13)];
  rod(p(j),p(j+1),.019,black,5);
 }
 rod([-.39,belt,-.731],[-.39,base+.103,-.478],.045,steel);
 box(0,peak-.073,topFront+.061,.243,.079,.051,black);
 const lamps=[];
 if(patrol){
  box(0,peak+.107,.078,1.252,.095,.264,black);
  for(const s of [-1,1]){
   const red=s<0,col=red?0xff1d48:0x248aff;
   box(s*.384,peak+.204,.078,.452,.12,.242,0xffffff,red?3:4);
   for(const x of [.193,.383,.581])box(s*x,peak+.204,.078,.014,.13,.252,steel);
   lamps.push(glow(root,s*.393,peak+.234,.078,col,1.9,.64));
  }
 }
 if(wagon){
  for(const s of [-1,1]){
   const z=.533+s*.617;
   box(0,peak+.183,z,1.486,.065,.087,steel);
   for(const x of [-.527,.527])box(x,peak+.105,z,.093,.082,.13,black);
   box(s*.54,peak+.153,.54,.074,.078,1.864,chrome);
  }
  // Longboard, pinstripe, fin and two tie-down straps.
  const y=peak+.268;
  const sections=[[-1.63,.195,.072],[-1.224,.301,.022],[-.446,.331,0],[.66,.311,0],[1.336,.202,.033],[1.596,.076,.078],[1.63,.01,.104]];
  const row=([z,w,bend],r)=>[w*r,y+bend+.016*(1-r*r),z+.512];
  sections.forEach((q,i)=>{
   if(!i)return;
   const prev=sections[i-1];
   const rs=[-1,-.85,-.2,-.074,.074,.2,.85,1];
   const colors=[0xff6c42,0xffcc52,ivory,0x159589,ivory,0xffcc52,0xff6c42];
   for(let j=0;j<7;j++)face(row(prev,rs[j]),row(prev,rs[j+1]),row(q,rs[j+1]),row(q,rs[j]),colors[j]);
   for(const s of [-1,1])rod(row(prev,s),row(q,s),.031,ivory);
  });
  for(const z of [-.086,1.15]){
   box(0,y+.029,z,.703,.021,.053,0x1f3142);
   for(const s of [-1,1])box(s*.35,y-.029,z,.023,.137,.053,0x1f3142);
  }
  tri([0,y+.029,-.942],[0,y+.246,-1.057],[0,y+.022,-.714],0x124364);
 }
 const lights=[],body=[],windows=[],emitters=[];
 const reaction={gold:0,impact:0,alarm:0};
 sets.forEach(({v,c},i)=>{
  if(!v.length)return;
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(v,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(c,3));geo.computeVertexNormals();
  const opts={vertexColors:true,side:T.DoubleSide};
  const mat=i===0?new T.MeshPhongMaterial({...opts,shininess:39,specular:0x484050}):
   i===2?new T.MeshPhongMaterial({...opts,shininess:45,specular:0x7bd8ee,transparent:true,opacity:coupe?.33:.58,depthWrite:false}):
   new T.MeshBasicMaterial({...opts,toneMapped:false});
  const mesh=new T.Mesh(geo,mat);mesh.castShadow=mesh.receiveShadow=i===0;
  root.add(mesh);if(i>2)lights.push(mat);
  if(i===2)windows.push(mat);
  if(i===1)emitters.push(mat);
  mesh.userData.surface=i===2?'glass':i>2?'lamp':'metal';
  body.push(mesh);
 });
 const indicators=root.children.filter(s=>s.isSprite&&!lamps.includes(s)).map(sprite=>({sprite,opacity:sprite.material.opacity}));
 function update(t){
  const {gold,impact,alarm}=reaction;
  const turn=alarm*(.5-.5*Math.cos(14*t));
  body[0].material.emissive.setRGB(gold*.57+impact*.28,gold*.27+impact*.065,gold*.033+impact*.014);
  for(const mat of windows)mat.emissive.setRGB(gold*1.07+impact*.23,gold*.61+impact*.37,gold*.12+impact*.42);
  for(const mat of emitters)mat.color.setRGB(1+1.4*turn,1+.69*turn,1+.22*turn);
  for(const {sprite,opacity} of indicators)sprite.material.opacity=opacity+turn*.46;
  for(let i=0;i<lights.length;i++){
   const pulse=.51+.47*Math.sin(6*t+i*pi);
   lights[i].color.set(i===0?0xff2040:0x2382ff).multiplyScalar(.38+.65*pulse);
   if(lamps[i]?.material)lamps[i].material.opacity=.13+pulse*(.39+.37*alarm);
  }
 }
 update(0);
 return {root,update,body,reaction};
}
