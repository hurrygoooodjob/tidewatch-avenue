// A small strip of Streamline Moderne shopfronts, made for the Tidal Avenue study.
function buildCity(scene,glow){
  const T=THREE, PI=Math.PI, TAU=PI*2, {sin,cos}=Math;
  const group=new T.Group(); group.name='潮汐大道 · 骑楼与天际线';scene.add(group);
  let seed=37021;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const rr=(a,b)=>a+(b-a)*rnd(), one=a=>a[Math.floor(a.length*rnd())];
  const v=(x,y,z)=>new T.Vector3(x,y,z), UP=v(0,1,0);
  const prop=new T.Object3D(), bins=new Map(), shapes={
    box:new T.BoxGeometry(1,1,1),
    post:new T.CylinderGeometry(1,1,1,10),
    taper:new T.CylinderGeometry(.74,1,1,7),
    bud:new T.IcosahedronGeometry(1,0)
  };
  const metal=0x332947,glass=0x242343, ivory=0xffdbb7,amber=0xffa653,teal=0x35ebdd,rose=0xff3876;
  // Keep local facades queryable without testing the thousands of skyline instances.
  const fixtures=[],surfaces=[],panels=[],gust={value:0};
  const painted=new T.MeshLambertMaterial(),neon=new T.MeshBasicMaterial({toneMapped:false});
  function item(k,x,y,z,w,h,d,c,lit=false,rx=0,ry=0,rz=0){
    const id=k+(lit?'*':'');
    if(!bins.has(id))bins.set(id,{g:shapes[k],m:lit?neon:painted,b:[]});
    prop.position.set(x,y,z);prop.scale.set(w,h,d);
    if(rx?.isQuaternion)prop.quaternion.copy(rx);else prop.rotation.set(rx,ry,rz);
    prop.updateMatrix();bins.get(id).b.push([prop.matrix.clone(),new T.Color(c)]);
    if(k==='box'&&Math.abs(x)<9.6&&y<10&&!rx&&!ry&&!rz&&Math.max(w,h,d)>.35){
      const bounds=new T.Box3().setFromCenterAndSize(prop.position,prop.scale);
      const kind=lit&&h>1&&w<.15?'glass':lit?'lamp':'wall';
      surfaces.push({bounds,kind});
    }
  }
  const box=(...args)=>item('box',...args);
  function rod(a,b,r,color,lit=false,taper=false){
    const line=b.clone().sub(a),h=line.length(),p=a.clone().lerp(b,.5);
    item(taper?'taper':'post',p.x,p.y,p.z,r,h,r,color,lit,new T.Quaternion().setFromUnitVectors(UP,line.normalize()));
  }
  function rounded(s,x,y,z,w,h,d,r,col,lit=false){
    box(s*(x+(w+r)/2),y,z,w-r,h,d,col,lit);
    box(s*(x+r/2),y,z,r,h,d-2*r,col,lit);
    for(const e of [-1,1])item('post',s*(x+r),y,z+e*(d*.5-r),r,h,r,col,lit);
  }

  // Signs use independent, hand-lettered light boxes. The front faces the incoming camera.
  const glints=[];
  function marquee(s,z,y,width,height,label,c,vertical=false){
    const x=s*(8.1-width/2);
    box(x,y,z,width,height,.24,metal);
    for(const sign of [-1,1]){
      const q=y+sign*height*.35;
      box(8.22*s,q,z,.83,.115,.2,metal);
      box(s*(8.1-width),q,z,.055,height*.18,.245,c,true);
    }
    const cv=document.createElement('canvas');
    cv.height=vertical?1024:384;cv.width=Math.round(cv.height*width/height);
    const g=cv.getContext('2d'), W=cv.width,H=cv.height;
    const hue='#'+c.toString(16).padStart(6,'0');
    g.fillStyle='#180f2a';g.fillRect(0,0,W,H);
    g.shadowColor=hue;g.shadowBlur=18;g.lineWidth=9;g.strokeStyle=hue;
    g.beginPath();g.roundRect(11,11,W-22,H-22,26);g.stroke();
    g.lineWidth=2;g.strokeStyle='#ffedbe';g.stroke();
    g.textAlign='center';g.textBaseline='middle';
    if(vertical){
      const p=(H-60)/label.length;
      g.font='bold '+p*1.04+'px Arial,sans-serif';
      for(let j=0;j<label.length;j++){
        const l=label[j],a=30+(j+.53)*p;
        g.strokeStyle=hue;g.lineWidth=13;g.strokeText(l,W*.5,a,W*.77);
        g.fillStyle='#fff4ce';g.fillText(l,W*.5,a,W*.77);
      }
    }else{
      g.font='italic 900 '+Math.round(H*.73)+'px Arial,sans-serif';
      g.lineWidth=8;g.strokeStyle=hue;g.fillStyle='#fff6d4';
      g.strokeText(label,W*.49,H*.56,W*.91);g.fillText(label,W*.49,H*.56,W*.91);
      for(const dy of [.132,.868]){
        g.strokeStyle=hue;g.lineWidth=5;g.beginPath();g.moveTo(W*.08,H*dy);g.lineTo(W*.92,H*dy);g.stroke();
      }
    }
    const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4;
    const panel=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map:tx,toneMapped:false}));
    panel.position.set(x,y,z+.126);group.add(panel);
    panels.push(panel);
    glints.push(glow(group,x,y,z+.25,c,Math.max(width,height)*1.6,.22));
    if(vertical){
      const sx=s*(8.06-width),sy=y+height*.42;
      for(let j=0;j<8;j++){
        const a=j*PI/4+.18,l=j%2?.26:.57;
        rod(v(sx,sy,z+.19),v(sx+cos(a)*l,sy+sin(a)*l,z+.19),.029,amber,true);
      }
      item('bud',sx,sy,z+.2,.18,.18,.13,0xffee9a,true);
      glints.push(glow(group,sx,sy,z+.35,amber,1.75,.5));
      for(let j=0;j<3;j++)box(s*(8.22-width*.5),y-height*.5-.12-.12*j,z,width*.9-.16*j,.052,.16,c,true);
    }
  }

  function rowHouse(s,z,d,floors,wall,trim,c,terrace){
    const h=3.28+floors*2.51,front=8.22;
    const slab=(x,y,thick,depth,r,col,emit=false)=>rounded(s,x,y,z,16.8-x,thick,depth,r,col,emit);
    slab(front+.25,1.65,3.27,d-.22,.76,glass);
    slab(front+.1,(h+3.23)/2,h-3.11,d-.18,1,wall);
    slab(front-.06,.405,.56,d,.9,trim);
    // Shop glass, recessed doorways, tiles and striped projecting shades
    const shops=Math.max(2,Math.floor(d/3)),w=(d-1.8)/shops;
    for(let i=0;i<shops;i++){
      const p=z-(d-1.8)/2+w*(i+.5),door=i===0;
      box(s*8.425,1.625,p,.08,1.925,w-.17,door?glass:one([0x9a4a42,0xe4844b,0x803a59,0x2f8188,0x84434c]),true);
      box(s*8.3,1.6,p-w*.5,.4,3.01,.16,wall);
      box(s*8.34,1.63,p,.14,1.95,.045,metal);
      box(s*8.35,2.32,p,.14,.05,w-.11,metal);
      box(s*8.32,2.58,p,.16,.06,w-.19,0xffc971,true);
      if(door){
        box(s*8.29,.4,p,.3,.58,w*.72,glass);
        for(let q of [-1,1])box(s*8.23,1.17,p+.093*q,.052,.4,.031,amber,true);
      }else{
        for(let j=0;j<5;j++){
          const a=rr(.23,.67);
          box(s*8.35,.66+a*.5,p+w*(j-2)/6,.1,a,.135,trim);
        }
      }
      if(!terrace)for(let j=0;j<8;j++){
        const l=p-w/2+w/8*(j+.5),tone=j%2?trim:ivory;
        box(s*7.78,2.68,l,1.36,.087,w/8+.006,tone,false,0,0,s*.27);
        box(s*7.14,2.407,l,.085,.25,w/8+.006,tone);
      }
    }
    for(let end of [-1,1]){
      const e=z+end*(d*.5-.12);
      for(let j=0;j<4;j++){
        box(s*(9.88+j*1.9),1.58,e,1.56,1.84,.08,one([0x91504f,0xf79352,0x693854]),true);
        box(s*(9.88+j*1.9),2.42,e,1.6,.084,.12,amber,true);
        box(s*(9.88+j*1.9),1.55,e,.054,1.86,.12,glass);
      }
    }
    slab(terrace?7.16:7.74,3.03,.31,d+.18,1.03,trim);
    slab(terrace?7.14:7.72,3.14,.06,d+.2,1.04,c,true);
    slab(7.99,3.33,.23,d+.02,1.04,ivory);
    for(let j=0;j<floors;j++){
      const y=4.63+j*2.51;
      const n=Math.round((d-1.9)/1.57),space=(d-1.9)/n;
      for(let i=0;i<n;i++){
        const p=z+space*(i-(n-1)/2);
        box(s*8.29,y,p,.085,1.54,space*.84,trim);
        const a=rnd();
        box(s*8.229,y,p,.05,1.38,space*.73,a<.33?0xffb869:a<.5?0xad6e5c:glass,a<.5);
        box(s*8.17,y,p,.075,1.42,.053,metal);
        box(s*8.16,y+.35,p,.076,.05,space*.77,metal);
        box(s*8.158,y-.77,p,.25,.095,space*.9,ivory);
      }
      for(const e of [1,-1]){
        const face=z+e*(d*.5-.085);
        for(let i=0;i<4;i++){
          const on=rnd()<.44;
          box(s*(10.21+i*1.74),y,face,1.29,1.42,.11,on?0xf5b269:glass,on);
          box(s*(10.21+i*1.74),y,face,.068,1.52,.18,metal);
        }
      }
      const x=terrace?7.53:8.01;
      slab(x,y-1.15,.135,d+.04,1.12,ivory);
      if(terrace){
        for(let t=0;t<3;t++)box(s*x,y-.83+.29*t,z,.045,.039,d-1.84,metal);
        for(let k=-d/2+1;k<d/2-.95;k+=.68)box(s*x,y-.68,z+k,.042,.91,.047,metal);
        slab(x-.01,y-.164,.075,d+.06,1.1,trim);
        // Cut out the rail's interior on the next floor by keeping its rim thin in elevation.
      }
    }
    slab(7.99,h,.24,d+.05,1.14,trim);
    slab(7.96,h+.135,.07,d+.08,1.19,c,true);
    slab(8.2,h+.33,.28,d-.18,1.11,wall);
    box(s*12.5,h+.48,z,7.53,.09,d-1.26,0x59405b);
    for(let j=0;j<3;j++){
      const a=rr(10,15),b=z+rr(-d/3,d/3);
      box(s*a,h+.86,b,1.36,.72,1.11,0xa89097);
      item('post',s*a,h+1.23,b,.39,.06,.39,metal);
      for(let k=0;k<6;k++)box(s*(a-.7),h+.65+.08*k,b,.035,.036,.82,metal);
    }
    if(floors>1){
      const x=s*14.1;
      box(x,h+1.74,z,.047,3.17,.047,metal);
      for(let j=0;j<4;j++)box(x,h+3.21-.18*j,z,.77+j*.17,.031,.039,metal);
      item('bud',x,h+3.36,z,.072,.072,.072,rose,true);
    }
  }
  rowHouse(-1,12,10,2,0xb37779,0x3f315a,amber,false);
  rowHouse(1,12,10,1,0x6c94a2,0x343052,teal,true);
  rowHouse(-1,2.24,9.2,1,0xffce94,0xac3d62,amber,false);
  rowHouse(1,2,9,2,0xf7a28d,0x263155,rose,true);
  rowHouse(-1,-7.5,9.7,2,0xf0ad98,0x793256,rose,true);
  rowHouse(1,-8.16,10.8,1,0xb4d5ca,0x255269,teal,false);
  rowHouse(-1,-18.7,10.85,1,0xddada3,0x104d5d,teal,false);
  rowHouse(1,-19.85,10,3,0x9a686e,0x62354c,amber,true);
  rowHouse(-1,-28.73,8,3,0x926576,0x383058,rose,false);
  rowHouse(1,-29.6,8.6,1,0xeea680,0x874a72,rose,false);
  marquee(-1,-5.1,4.68,1.19,3.87,'MOTEL',rose,true);
  marquee(1,-7.1,3.91,2.49,.97,'DINER',teal);
  marquee(-1,-16.9,3.63,2.25,.92,'TIDE',teal);
  marquee(1,-18,5.67,1.16,3.42,'LOFT',amber,true);

  // Curved palms. Each leaflet folds along a spine; the tip moves more than the root.
  const leaves=[],paints=[],freedom=[],hues=new Map();
  function vertex(p,c,b){
    leaves.push(p.x,p.y,p.z);
    if(!hues.has(c))hues.set(c,new T.Color(c).toArray());
    paints.push(...hues.get(c));freedom.push(b);
  }
  function blade(a,b,c,d,e,shade,edge,bend){
    vertex(a,shade,.01);vertex(b,shade,bend*.5);vertex(d,edge,bend*.45);
    vertex(d,edge,bend*.45);vertex(b,edge,bend*.5);vertex(c,shade,bend);
    vertex(a,shade,.01);vertex(d,shade,bend*.45);vertex(e,edge,bend*.5);
    vertex(d,shade,bend*.45);vertex(c,edge,bend);vertex(e,shade,bend*.5);
  }
  function palm(x,z,H,lean){
    const foot=v(x,.16,z);
    const dx=rr(-.48,.48),dz=rr(-.65,.65);
    const curve=u=>foot.clone().add(v(lean*u+dx*u*(1-u)*3,H*u,dz*u*u));
    const n=Math.round(H/.365), scale=H/7.6;
    for(let j=0;j<n;j++){
      const a=curve(j/n),b=curve((j+1)/n),r=(.145+.12*(1-j/n)**4)*Math.min(1.3,scale+.2);
      rod(a,b,r,one([0x6d3b46,0x653541,0x8a5048,0x874e54]),false,true);
      if(j>1)rod(a,a.clone().lerp(b,.18),r*.991,0x563341);
    }
    const head=curve(1);
    for(let i=0;i<10;i++){
      const a=i*TAU/10,p=head.clone().add(v(cos(a)*.22,-rr(.12,.48),sin(a)*.22));
      item('bud',p.x,p.y,p.z,.18,.348,.18,i%2?0x543345:0x744137);
    }
    const K=rr(.86,1.17)*Math.sqrt(scale),angle=rr(0,PI);
    for(let j=0;j<17;j++){
      const a=j*2.39996+angle, f=v(cos(a),0,sin(a)), r=v(-sin(a),0,cos(a));
      const lower=j<7, high=j>13;
      const span=rr(1.81,2.94)*K*(high?.56:lower?.87:1);
      const lift=(lower?rr(.16,.73):high?rr(1.75,2.03):rr(.97,1.57))*K;
      const drop=rr(.83,1.45)*K*(high?.33:1.3);
      const tip=u=>head.clone().addScaledVector(f,u*span).addScaledVector(UP,lift*(1-(1-u)**2)-drop*u**3);
      const base=lower?one([0x102c3a,0x152438,0x143739]):one([0x163244,0x133d3b,0x17463d]);
      const accent=lower?one([0x285958,0x274649,0x2b533a]):one([0x489666,0x3f8066,0x46817a,0x6c9650]);
      const N=13;
      for(let i=1;i<=N;i++){
        const u=i/N,q=tip(u),p=tip((i-1)/N);
        const w=.025*(1.33-u);
        // Midrib ribbon
        for(const [pos,dx] of [[p,-w],[p,w],[q,w],[p,-w],[q,w],[q,-w]]){
          vertex(pos.clone().addScaledVector(r,dx),accent,u*.7);
        }
        const b=tip((i-.54)/N);
        for(let side of [-1,1]){
          const width=(.09+.34*sin(u*PI)**.77)*rr(.78,1.17)*K;
          const length=rr(.26,.45)*K;
          const e=p.clone().lerp(q,.54).addScaledVector(f,length).addScaledVector(r,side*width);
          e.y-=width*.87+u*.12;
          const l=b.clone().lerp(e,.43);l.y+=.085;
          const t=l.clone().addScaledVector(f,.084*K),m=l.clone().addScaledVector(f,-.078*K);
          t.y-=.046;m.y-=.033;
          blade(b,t,e,l,m,base,accent,.53+u*.42);
        }
      }
    }
    if(Math.abs(x)<8){
      box(x,.166,z,1.09,.06,1.13,metal);
      for(const side of [-1,1]){
        box(x+.52*side,.22,z,.095,.11,1.14,0xc69572);
        box(x,.22,z+.52*side,1.14,.11,.095,0xd4aa81);
      }
      for(let j=0;j<18;j++){
        const a=TAU*j/18,u=v(cos(a),0,sin(a)),r=v(-sin(a),0,cos(a));
        const p=foot.clone().addScaledVector(u,.214),tip=foot.clone().addScaledVector(u,rr(.37,.55)).addScaledVector(UP,rr(.34,.66));
        const b=p.clone().lerp(tip,.47);
        blade(p,b.clone().addScaledVector(r,.076),tip,b.clone().addScaledVector(UP,.064),b.clone().addScaledVector(r,-.076),0x265047,0x6f9860,.1);
      }
    }
  }
  for(const s of [-1,1]){
    for(const [z,h] of (s<0?[[13,8],[5.7,8.6],[2.57,6.27],[-8.63,7.89],[-15.3,9.23],[-23.2,6.8],[-27.66,9.51]]:
      [[12,7],[5.01,7.2],[-.93,6.9],[-10.35,8.46],[-16.14,7.5],[-24,9.74],[-29.36,6.75]])){
      palm(s*rr(6.3,6.81),z,h,-s*rr(.34,1.32));
    }
    palm(s*10.87,-33.8,11.54,-s*1.22);
    palm(s*12.23,-35,8.42,-s*.72);
  }
  const treeGeo=new T.BufferGeometry();
  treeGeo.setAttribute('position',new T.Float32BufferAttribute(leaves,3));
  treeGeo.setAttribute('color',new T.Float32BufferAttribute(paints,3));
  treeGeo.setAttribute('aFlutter',new T.Float32BufferAttribute(freedom,1));
  treeGeo.computeVertexNormals();
  const time={value:0},leafMat=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true});
  leafMat.onBeforeCompile=program=>{
    program.uniforms.uBreeze=time;
    program.uniforms.uGust=gust;
    program.vertexShader='uniform float uBreeze, uGust; attribute float aFlutter;\n'+program.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float wave=sin(position.z*.53+uBreeze*1.8+position.y*.3)+.47*sin(uBreeze*3.5+position.x*2.1);
      transformed.x+=wave*.051*aFlutter;transformed.y+=wave*.063*aFlutter;
      transformed.x+=uGust*aFlutter*sign(position.x)*(.59+.16*wave);
      transformed.y-=uGust*aFlutter*.26;
      transformed.z+=uGust*aFlutter*(.34*wave+.31);
    `);
  };
  const trees=new T.Mesh(treeGeo,leafMat);trees.name='海风棕榈';group.add(trees);

  // Beyond the shop roofs, step the hotels down toward the seaward gap.
  function highrise(x,z,w,d,h){
    const shade=one([0x312747,0x493356,0x403558,0x46314b,0x634263]);
    box(x,h*.5,z,w,h,d,shade);
    box(x,h+.5,z,w*.78,1.06,d*.72,shade);
    if(rnd()>.46){
      box(x,h+1.89,z,.084,3.46,.084,metal);
      item('bud',x,h+3.7,z,.084,.084,.084,rose,true);
    }
    if(rnd()>.5)box(x,h-.32,z,w+.04,.086,d+.04,one([teal,rose,amber]),true);
    for(let y=4;y<h-1;y+=1.3){
      for(let i=0;i<5;i++)if(rnd()<.56){
        const on=rnd()<.44;
        const color=on?one([0xf7a671,0x995b70,0xad785a,0x6697ae]):0x29233e;
        box(x+w*(i-2)/5.48,y,z+d*.5,w*.126,.51,.064,color,on);
        box(x-Math.sign(x)*w*.5,y,z+d*(i-2)/5.48,.071,.51,d*.121,color,on);
      }
    }
  }
  for(const side of [-1,1]){
    for(let i=0;i<6;i++)highrise(side*rr(20.5,23),10-i*9,rr(5,7.1),7,rr(11,25));
    for(let i=0;i<6;i++)highrise(side*(10.6+i*5.6),rr(-47,-39),rr(3.8,5.6),5,i===0?8:rr(10,22));
    // Street furniture: freestanding planters and lean rails for bicycles.
    for(const z of [9.65,2.84,-3.54,-12.74,-20.54]){
      const x=side*6.53;
      box(x,.38,z,.66,.48,1.47,0xc9877a);
      box(x,.62,z,.71,.098,1.53,ivory);
      for(let i=0;i<12;i++)item('bud',x+rr(-.13,.13),rr(.72,.85),z+rr(-.53,.53),.2,rr(.13,.29),.21,one([0x235e4e,0x286552,0x174147]));
      for(let i=0;i<7;i++)item('bud',x+rr(-.14,.13),rr(.89,1.055),z+rr(-.54,.54),.079,.089,.063,one([rose,amber,ivory]));
      for(let j=0;j<2;j++){
        const a=v(x,.19,z+1.09+.42*j);rod(a,a.clone().addScaledVector(UP,.53),.044,metal);
      }
      rod(v(x,.72,z+1.09),v(x,.72,z+1.51),.044,metal);
    }
  }
  for(const {g,m,b} of bins.values()){
    const inst=new T.InstancedMesh(g,m,b.length);
    b.forEach(([mat,col],i)=>{
      inst.setMatrixAt(i,mat);inst.setColorAt(i,col);
      const x=mat.elements[12],z=mat.elements[14];
      if(m===neon&&Math.abs(x)<16.95&&z>-35)fixtures.push({inst,i,col,x,z});
    });
    inst.receiveShadow=inst.castShadow=m===painted;inst.computeBoundingSphere();
    group.add(inst);
  }
  const update=t=>{
    time.value=t;
    glints.forEach((sprite,i)=>{if(sprite?.material)sprite.material.opacity=((i===1||i===5?.46:.21)+.032*sin(t*2.7+i))*(sprite.userData.power??1)});
  };
  return Object.assign(update,{fixtures,surfaces,panels,glints,gust});
}
