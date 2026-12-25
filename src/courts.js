// The canvas is a plan in metres. It drapes over a half-metre height mesh.
// Fine grouting, snow, petals and runway paint do not require separate draws.
function districtFloor(w,root){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=1536;
 const c=canvas.getContext('2d'),k=1536/54;
 c.setTransform(k,0,0,k,27*k,23.5*k);
 let seed=6039+w;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const ink='#1a1c32',ivory='#e9e1bd',gold='#eca944',cyan='#71dfdc';
 const rect=(x,z,b,t,color)=>{c.fillStyle=color;c.fillRect(x-b*.5,z-t*.5,b,t)};
 function line(points,color,b=.1,dash=[]){
   c.beginPath();for(const q of points)c.lineTo(...q);
   c.strokeStyle=color;c.lineWidth=b;c.setLineDash(dash);c.stroke();c.setLineDash([]);
 }
 function ring(x,z,r,b,color,dash=[]){
   c.beginPath();c.arc(x,z,r,0,Math.PI*2);c.strokeStyle=color;c.lineWidth=b;
   c.setLineDash(dash);c.stroke();c.setLineDash([]);
 }
 function paving(a,b,cs,seam=.04){
   rect(0,3.5,54,54,ink);
   for(let i=-24;i<32;i+=b)for(let j=-28;j<29;j+=a){
     rect(j+a/2,i+b/2,a-seam,b-seam,cs[Math.floor(rand()*cs.length)]);
   }
 }
 function avenue(points,b,fill,edge){
   line(points,ink,b+.9);line(points,edge,b+.38);line(points,fill,b);
 }
 if(w===1){
   paving(1.3,1.3,['#79667a','#887685','#796882','#8f7482']);
   for(const [x,z,a] of [[0,0,0],[0,9,Math.PI/2],[0,-15,Math.PI/2],[21,0,0]]){
     c.save();c.translate(x,z);c.rotate(a);
     avenue([[0,-42],[0,42]],7.9,'#363548','#dbc2ad');
     for(const s of [-1,1]){
       rect(s*.13,0,.079,90,gold);
       line([[s*3.12,-34],[s*3.12,34]],ivory,.09,[2,1]);
       for(let i=-24;i<32;i+=3.1)rect(3.52*s,i,.28,.65,ink);
     }
     c.restore();
   }
   for(const z of [-15,9]){
    rect(0,z,8.3,8.3,'#393649');
    for(const sign of [-1,1])for(let j=-5;j<=5;j++){
      rect(sign*5.16,z+j*.65,1.72,.38,'#d7cfc6');
      rect(j*.65,z+sign*5.16,.38,1.72,'#d7cfc6');
    }
   }
 }else if(w===2){
   paving(2,3,['#415067','#4d586c','#555d6c']);
   for(const a of [-.68,.91]){
     c.save();c.translate(0,6);c.rotate(a);avenue([[0,-50],[0,50]],7.6,'#434b58','#fbe8be');
     line([[0,-43],[0,48]],ivory,.16,[1.8,1.6]);
     for(const s of [-1,1]){
       line([[4*s,-42],[4*s,42]],'#e64d39',.36,[.76,.76]);
       for(let i=-40;i<42;i+=5)line([[s*2-.55,i],[s*2,i-.5],[s*2+.55,i]],'#d9e5d6',.19);
     }
     c.restore();
   }
 }else if(w===3){
   paving(1.52,.86,['#7e727b','#a39995','#9e8c8d','#908990','#ab978c']);
   const brook=[[18,-25],[15,-19],[17,-11],[19,-5],[15,1],[12,3],[9,7],[9,14],[14,22],[19,32]];
   c.lineJoin='round';avenue(brook,4,'#498389','#544654');
   for(let i=-1;i<2;i++)line(brook.map(([x,z])=>[x+i*.84,z]),'#81c7be',.073,[.34,.19,.53,1.3]);
   for(const r of [4.7,6.4,13.6,15.4]){
     ring(-1,2,r,.27,'#544556');ring(-1,2,r,.12,'#eedbb0',[1.1,.14]);
   }
   for(const z of [-12,6,19]){
     for(let j=0;j<12;j++)rect(z===6?11:16,z+j*.25-.9,9,.22,j%2?'#9b6457':'#b97359');
   }
   for(let i=0;i<2200;i++){
     const x=rand()*54-27,z=rand()*54-23;
     if(Math.abs(x)>5||rand()<.23)rect(x,z,.07+rand()*.13,.075,rand()<.6?'#f7baba':'#eb99aa');
   }
 }else if(w===4){
   paving(2.25,2.25,['#484553','#373343','#454152']);
   for(const a of [-17,-9,4,15,23]){
     rect(a,3,1.45,55,ink);
     for(const s of [-1,1])rect(a+s*.51,3,.09,55,'#ee7137');
     for(let i=-24;i<31;i+=.34)rect(a,i,1.36,.1,'#918481');
   }
   for(const [x,z] of [[-5,3],[4,-14],[13,12],[-15,21]]){
     for(const r of [2.8,3.25,4.4,4.8])ring(x,z,r,.23,r>4?'#ac6138':'#f4973b',[.38,.13]);
     ring(x,z,3.8,.71,ink);ring(x,z,3.8,.71,'#ea9237',[.48,.48]);
   }
 }else if(w===5){
   paving(3.4,.41,['#635158','#846350','#967054','#775752','#825c4b'],.022);
   for(let j=0;j<5;j++){
     c.save();c.translate(0,18);c.rotate((j-2)*.51);
     rect(0,-23,5.72,42,ink);
     for(let n=0;n<100;n++)rect(0,-2-.421*n,5.36,.39,n%3?'#93694f':'#ad815c');
     for(const s of [-1,1]){
       rect(s*2.21,-23,.11,42,ivory);
       line([[s*2.58,-2],[s*2.58,-44]],'#593839',.085,[.19,.23]);
     }
     c.restore();
   }
   for(const r of [3,3.7,5])ring(0,18,r,.18,ivory,[.71,.33]);
 }else if(w===6){
   paving(1,1,['#d7e4ec','#ecf4f6','#dce3ee','#c7d9e9'],0);
   c.save();c.translate(0,1);c.rotate(-.26);
   avenue([[0,-42],[0,40]],9,'#687b8c','#ffefbb');
   line([[0,-30],[0,33]],ivory,.19,[2.6,2]);
   for(const s of [-1,1]){
     rect(4.1*s,0,.11,68,ivory);line([[4.97*s,-32],[4.97*s,33]],'#eb5b32',.45,[.46,.53]);
     for(let j=1;j<6;j++)for(const z of [-17,14])rect(s*j*.68,z,.39,3.6,ivory);
   }
   c.fillStyle=ivory;c.font='bold 2.9px monospace';c.textAlign='center';c.fillText('06',0,-12.7);
   c.restore();
   for(let i=0;i<2100;i++){const x=rand()*54-27,z=rand()*54-23;if(Math.abs(x+z*.24)>4)rect(x,z,.34,.13,'#ffffff6d')}
 }else if(w===7){
   paving(2.5,1.25,['#584f73','#4b4865','#3e4460']);
   for(const x of [-9,9,19]){
     rect(x,3,3.1,56,'#22213e');
     for(let j=-24;j<32;j+=.43)rect(x,j,2.76,.082,'#706d9c');
     for(const s of [-1,1])line([[x+s*1.26,-24],[x+s*1.26,32]],cyan,.145,[.61,.2]);
   }
   for(let i=-2;i<=2;i++){
     const z=8*i+3;line([[-23,z],[-6,z],[0,z-4],[15,z-4],[26,z]],'#e8a74a',.15,[.48,.15]);
     for(const x of [-6,15])ring(x,x<0?z:z-4,1.14,.19,'#b387f1');
   }
 }else{
   paving(3,3,['#302948','#352e51','#42365c']);
   for(let j=0;j<24;j++){
     c.save();c.translate(0,3);c.rotate(Math.PI*j/12);
     rect(0,15,j%3?.09:.25,24,j%3?'#6e5579':'#d58650');
     for(const a of [4,11,17,23])rect(0,a,.77,.19,cyan);c.restore();
   }
   for(const r of [3.2,4,6.72,8.1,10.7,12.1,15,16,18.1,19.8,22.1,24.7]){
     ring(0,3,r,.64,'#171731');ring(0,3,r,.14,r%2<1?'#ffb465':'#73e2e7',[.6,.11]);
   }
 }
 // Contact shadows at the base of every block, independent of graphics mode.
 for(const d of decks(w)){
   for(let j=11;j>0;j--)rect(d.x,d.z,d.x1-d.x0+j*.15,d.z1-d.z0+j*.15,'#1515260b');
 }
 for(let i=0;i<29000;i++)rect(rand()*54-27,rand()*54-23.5,rand()*.23+.04,.063,rand()<.48?'#ffffff13':'#09072318');
 ring(0,8,2.6,.53,ink);ring(0,8,2.6,.16,cyan,[.35,.07]);ring(0,8,3.35,.085,ivory);
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 const geo=new T.PlaneGeometry(54,54,108,108);geo.rotateX(-Math.PI/2);geo.translate(0,0,3.5);
 const p=geo.attributes.position;
 for(let i=0;i<p.count;i++)p.setY(i,terrainY(w,p.getX(i),p.getZ(i)));
 geo.computeVertexNormals();
 const surf=new T.Mesh(geo,new T.MeshLambertMaterial({map:tex}));surf.receiveShadow=true;root.add(surf);
 return surf;
}
// Low segmented lights mark the playable perimeter and the reach of active devices.
function districtEdge(k,w){
 const {box,rod,cyl,ball,rnd,anim,root}=k;
 const light=[0,0xffae65,0xf4423e,0xffca86,0xff8524,0x82ffed,0xff754e,0x72ddec,0xff9c67][w];
 const c=[0,0x443040,0xb94031,0xa43a32,0x392333,0x684338,0x6a788e,0x424365,0x554363][w];
 for(const s of [-1,1])for(let a=-25;a<=25;a++){
   for(const dir of [0,1]){
     const x=dir?a:s*25.82,z=3.5+(dir?s*26.3:a);
     const y=terrainY(w,x,z);
     box(x,y-1.72,z,dir?1.018:.6,3.56,dir?.6:1.018,c);
     if(a%2===0)box(x,y+.159,z,dir?.88:.115,.082,dir?.115:.88,light,true);
     if((a+3)%7===0){
       cyl(x,y+.82,z,.094,.174,1.66,c);cyl(x,y+1.7,z,.14,.14,.34,light,true);
       if(w===3||w===6){
         const u=x+(dir?0:s*1.7),v=z+(dir?s*1.7:0),h=rnd()*3.3+3;
         cyl(u,y+.26,v,.21,.35,h+4,0x402d36);
         if(w===3){
           for(let i=0;i<12;i++){
             const dx=rnd()*4-2,dz=rnd()*4-2;
             ball(u+dx,y+h+rnd()*1.64,v+dz,2+rnd()*1.8,1.65+rnd(),2+rnd(),[0xf2769b,0xf7aeb9,0xffcabc][i%3]);
             if(!(i%4))rod(u,y+1.72,v,u+dx,y+h,v+dz,.13,0x51334a);
           }
         }else for(let i=0;i<4;i++){
           const b=y+2+i*h/4,r=(4-i)*.44+.33;
           cyl(u,b,v,.03,r,2.76,0x29445b);cyl(u,b+.27,v,.035,r*.85,2.65,0xd3efff);
         }
       }
     }
   }
 }
 if(w<=3){
   const signal=new T.Group();root.add(signal);
   for(const r of w===3?[18]:[6,8,10]){
     const point=i=>{const a=i*Math.PI/64,x=r*Math.cos(a),z=8+r*Math.sin(a);return [x,terrainY(w,x,z)+.077,z]};
     for(let i=0;i<128;i++)if(i%4!==3)rod(...point(i),...point(i+.94),.041,w===2?0xffc365:0x69ffff,true,signal);
   }
   anim((t,dt,active)=>{signal.visible=!!active;signal.position.y=.04*Math.sin(t*7)});
 }
}
