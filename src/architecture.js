// Each address has a silhouette, a wall treatment, plaster, trim and roof tiles.
// The outer shell stays within the piers between existing windows and doors.
// The roof ornaments share the cutaway, colour buffers and clearance of sculptRoof.
const venueStyles={
 餐吧:['shake','deco',0x46acac,0xef5065,0x406177],
 影院:['camera','deco',0x91354d,0xffac4d,0x9a4852],
 海景酒店:['hotel','arcade',0xd99872,0x50c4c5,0x978780],
 洗车房:['rollers','steel',0x326589,0x63f9de,0x2b6584],
 公寓:['tank','arcade',0xad7349,0x4a887b,0x955b51],
 乐器行:['piano','deco',0x695e94,0xe67482,0x534a79],
 车库:['truss','steel',0xb75345,0xffd890,0x554655],
 钟楼:['spire','arcade',0x9b7461,0x57acb1,0x417472],
 加油站:['wings','steel',0x3f7992,0xf7573e,0xb34f37],
 咖啡馆:['cup','arcade',0xbc7b68,0x87aa60,0x85754a],
 缆车站:['tram','steel',0x36546e,0xfa552d,0x6f3444],
 北锚塔:['tower','truss',0x973b30,0xfd5327,0x844343],
 引航室:['lookout','glass',0x41819c,0xfe9757,0x45738c],
 南锚塔:['gantry','truss',0x3c5680,0xea5841,0x4e608a],
 赛艇坞:['bridge','timber',0xa95b3e,0xffc97f,0x98543c],
 信号亭:['beacon','steel',0x37455f,0xf23535,0x29556e],
 茶楼:['moon','timber',0xaa4c32,0x2a8270,0x316661],
 藏经阁:['pagoda','temple',0xb54337,0xfab14f,0x2e5062],
 钟亭:['bell','temple',0x763439,0xc7863c,0x58434a],
 大殿:['pagoda','temple',0x9d2422,0xd5a352,0x1a625e],
 回廊:['arc','timber',0xb68254,0x993537,0x866036],
 听雨轩:['moon','arcade',0xc18172,0x2c9583,0x32658b],
 鱼灯亭:['fish','temple',0x207073,0xf99566,0x884043],
 山门:['gate','temple',0xba301e,0xcf9b51,0x773336],
 竹舍:['bamboo','timber',0x749062,0xc2b55b,0x547948],
 铸模间:['saw','steel',0x743c33,0xfa8840,0x5f4149],
 熔炉:['furnace','truss',0x9f3f26,0xea7623,0x8a4333],
 高炉顶:['stacks','steel',0x663128,0xff6221,0x753637],
 锻压房:['press','truss',0x8b4624,0xe7a94b,0x7d542e],
 风机台:['fan','steel',0x3f545a,0x57b4b9,0x385059],
 冷炼房:['tanks','glass',0x335a6c,0x68d6d6,0x395e70],
 仓库:['gable','timber',0x996042,0xbca66c,0x714a3d],
 重吊间:['gantry','truss',0xb16f2f,0xffc230,0x7d5c47],
 渔市:['fish','timber',0x327989,0xe67534,0xa54f39],
 船屋:['sail','timber',0x735848,0x268e8f,0x3e6866],
 灯楼:['beacon','arcade',0xa57663,0xfb412c,0x883b38],
 修船棚:['saw','truss',0x92513a,0xd59b49,0x6b3f37],
 卸货棚:['gable','timber',0x355674,0xad6c3c,0x475167],
 冷库:['tanks','steel',0x4c8399,0x94ffff,0x527689],
 港务厅:['lookout','glass',0x1d606b,0xf2b55a,0x246973],
 救援站:['medic','steel',0xb1473b,0xf5dbaa,0xb3685f],
 登山营地:['peaks','timber',0xa67146,0xf2d396,0x9dabbe],
 气象台:['radar','glass',0x5a88aa,0xeb803a,0x608ab3],
 北机库:['vault','truss',0x465d74,0xdd492c,0x708396],
 南机库:['truss','steel',0x577e7d,0x9accc4,0x769d9e],
 塔台:['lookout','glass',0x5b6689,0xffb04f,0x8e88a9],
 水闸:['press','steel',0x364b73,0xb379bc,0x374f7c],
 抽水站:['fan','truss',0x285871,0x4bbccf,0x2c667b],
 电站:['coils','truss',0x533f6f,0xc597fc,0x653f8f],
 主控塔:['radar','glass',0x603954,0xe7777e,0x714664],
 升压站:['stacks','steel',0x42536b,0xb0a1fc,0x54597e],
 东舱:['crystal','orbital',0x296484,0x85e7ff,0x396886],
 跃迁舱:['portal','orbital',0x5a3399,0xecad55,0x6c4999],
 日蚀舱:['eclipse','glass',0x563055,0xff8956,0x633c64],
 信标塔:['beacon','orbital',0x8a4744,0xfaba57,0x874744],
 西北舱:['wings','glass',0x384376,0x9098ff,0x374e86],
 西舱:['tanks','orbital',0x267a7a,0x75eacd,0x306966],
 导航舱:['radar','glass',0x62517f,0xfbd488,0x7859a2],
 动力舱:['stacks','truss',0x503970,0xbe7aff,0x482c73],
 南舱:['peaks','orbital',0x844566,0xff98b2,0x824c6c],
 观测舱:['dome','glass',0x484778,0x70dbff,0x515796]
};

function addArchitecture(k,w,d,r){
 if(!r)return;
 const style=venueStyles[d.name];
 if(!style)return;
 const [,type,wall,accent,tiles]=style;
 const {T}=k,{sin,cos,min,max,PI}=Math,{rot,palette,levels}=r;
 const ink=palette.wood,brass=palette.rim,lit=palette.glow;
 const {batch}=roomStudio(k,w);
 r.roofPaint=tiles;
 // Different masonry on the top floor without adding a second skin.
 const upper=new T.Color(wall).lerp(new T.Color(tiles),.48).getHex();
 for(const block of r.solids)if(block.part==='wall')block.paint=block.level?upper:wall;
 const rotator=new T.Quaternion(),angles=new T.Euler();
 const names=['front','right','back','left'];
 const lumber=type==='temple'||type==='timber';
 const metal=type==='steel'||type==='truss';
 for(let side=0;side<4;side++){
   const angle=rot+side*PI/2,sa=sin(angle),ca=cos(angle);
   const L=(side%2?r.D:r.W)/2,B=(side%2?r.W:r.D)/2;
   // s runs along the outside wall from left to right. n points outwards.
   function slab(s,y,n,a,h,b,c,glow=false,roll=0){
     if(a<=0||h<=0||b<=0)return;
     rotator.setFromEuler(angles.set(0,angle,roll,'YXZ'));
     k.box(d.x+s*ca+(B+n)*sa,y,d.z-s*sa+(B+n)*ca,a,h,b,c,glow,rotator,0,0,batch);
   }
   const apertures=r.windows.filter(win=>win.face===names[side]);
   const margin=L-max(r.door,...apertures.map(win=>win.half));
   const width=min(margin*.62,.73),pillar=L-width*.5-.031;
   const total=d.h-r.base,mid=(d.h+r.base)/2;
   // Corner articulation is continuous through the slab joint. Floor
   // faces remain within 24 cm of the wall, clear of the stair and sill.
   for(const s of [-1,1]){
     const x=s*pillar;
     if(type==='deco'){
       slab(x,mid,.096,width,total-.08,.166,ink);
       for(let j=0;j<3;j++){
         const h=total*(.97-.115*j);
         slab(x+s*(j-1)*width*.29,mid,width*.045+.188,width*.18,h,.047,j===1?accent:brass,j===1);
       }
     }else if(type==='arcade'){
       const u=s*(L-.166);
       k.cyl(d.x+u*ca+B*sa,mid,d.z-u*sa+B*ca,.218,.218,total-.06,accent,false,0,0,0,batch);
       for(const h of [r.base+.175,d.h-.32])slab(u,h,.096,.39,.135,.241,brass);
     }else if(lumber){
       slab(s*(L-.172),mid,.107,.255,total-.06,.18,ink);
       slab(s*(L-.172),mid,.207,.132,total-.27,.048,accent);
       slab(s*(L-.172),r.base+.18,.12,.372,.36,.208,brass);
     }else if(metal){
       slab(x,mid,.11,width*.85,total-.104,.145,ink);
       slab(x,mid,.199,width*.36,total-.29,.056,accent);
       for(const y of [r.base+.384,d.h-.505])
         slab(x,y,.211,width,.32,.081,brass);
     }else{
       slab(x,mid,.086,width,total-.04,.184,ink);
       slab(x,mid,.19,width*.7,total-.87,.087,accent);
       slab(x,mid,.24,width*.19,total-.57,.027,lit,true);
     }
   }
   for(const {i,low,high} of r.flights){
     const win=apertures.find(o=>o.i===i),a=win?.half??r.door;
     const top=win?.hi??(low+2.22),gap=high-top;
     const height=high-low;
     const pier=L-width-a-.23;
     // Tall, solid spandrels can take a clerestory. Skip short lintels
     // entirely rather than narrowing a usable firing or vault opening.
     if(gap>1.09){
       const h=gap-.73,y=high-.257-h*.5,n=max(3,Math.floor(L*1.55));
       const u=(2*L-2*width-.13)/n;
       slab(0,y,.049,u*n,h+.108,.115,ink);
       for(let j=0;j<n;j++)
         slab((j+.5-n/2)*u,y,.114,u-.056,h,.024,(j+d.id)%3?accent:lit,(j+d.id)%3===0);
     }
     if(i)slab(0,low+.03,.132,2*L-.155,.18,.19,accent);
     if(lumber){
       for(const s of [-1,1]){
         const x=s*(L-.343);
         slab(x,high-.287,.153,.62,.105,.168,accent);
         slab(x+s*.083,high-.453,.148,.4,.111,.172,ink);
         if(type==='temple')slab(x+s*.091,high-.625,.19,.273,.14,.104,brass);
       }
     }
     if(side===2||pier<.44)continue;
     for(const s of [-1,1]){
       const x=s*(a+.193+pier*.5),y=low+1.272;
       if(type==='truss'||type==='timber'){
         const h=min(2.13,height-.71);
         for(const e of [-1,1])slab(x,y,.173,max(.075,pier*.093),Math.hypot(pier*.86,h),.07,e===1?ink:accent,false,e*Math.atan2(pier*.86,h));
       }else if(type==='steel'){
         for(let i=0;i<3;i++)slab(x,y+.36*(i-1),.153,pier*.85,.127,.103,i?accent:brass,false,-s*.32);
       }else if(type==='orbital'){
         const a=min(.6,pier*.67);
         slab(x,y,.152,a,a,.085,ink,false,PI*.25);
         slab(x,y,.206,.62*a,.62*a,.046,accent,true,PI*.25);
       }else if(type==='glass'){
         slab(x,y,.148,pier*.82,1.74,.133,0x17334a);
         for(let j=0;j<3;j++)slab(x,y+.53*(j-1),.224,pier*.68,.423,.027,j===0?tiles:accent,j===0);
       }
     }
   }
   // The opening view passes between the cinema and petrol forecourt.
   // Wrap the marquee and canopy onto the two elevations seen at eye level.
   if(d.name==='影院'&&(side===0||side===3)){
     const h=levels[1]+.19;
     slab(0,h,.247,L*2+.16,.427,.312,0x381f39);
     for(const s of [-1,1])slab(0,h+s*.202,.425,L*2+.268,.052,.124,0xffab56,true);
     const count=Math.floor(L*4.6);
     for(let j=0;j<count;j++){
       const x=(2*L/count)*(j+.5-count*.5);
       slab(x,h,.419,L*1.45/count,.208,.047,j%4===0?0xffbc54:0xcd3255,j%4===0);
     }
     // The downward-pointing side blades remain outside the upstairs window.
     const win=apertures.find(o=>o.i===1);
     if(win){
       const u=L-(L-win.half)*.47;
       for(const s of [-1,1]){
         slab(s*u,h+1.42,.283,.484,2.14,.146,ink);
         for(const e of [-1,1])slab(s*u+e*.222,h+1.42,.377,.047,2.163,.056,0xffcb76,true);
         for(let j=-2;j<=2;j++)for(const e of [-1,1])
           slab(s*u+e*.091,h+1.408+j*.356,.377,.238,.085,.046,j%2?0xff8f31:0xfe5c83,true,e*.622);
       }
     }
   }
   if(d.name==='加油站'&&side!==1){
     const h=levels[1]-.188;
     const half=side?0:r.door+.636;
     for(const s of [-1,1]){
       const x=s*(L+.249+half)*.5;
       slab(x,h,.239,L+.249-half,.265,.528,0xa72d31);
       for(const e of [-1,1])
         slab(x,h+e*.104,.493,L+.249-half,.064,.104,0xffed97,true);
     }
     for(let j=-1;j<=1;j++)
       slab(L*.486+.264*j,h,.558,.122,.306,.043,0xffeab8,true,-.504);
   }
   if(side!==0)continue;
   // Roofline above the existing illuminated name board, leaving its face
   // and the entire door rectangle readable from the street.
   const span=min(L-.25,r.door+.65),y=levels[0]+2.22+min(.472,levels[1]-levels[0]-2.40)+.17;
   if(type==='deco'||type==='arcade'){
     slab(0,y,.342,2*span+.226,.097,.704,ink);
     slab(0,y,.694,2*span+.235,.069,.035,accent,true);
     for(const s of [-1,1])for(let j=0;j<2;j++)slab(s*(span-.16-j*.249),y+.096,.583,.167,.127,.17,j?lit:brass,j===1);
   }else if(metal||type==='glass'){
     for(const s of [-1,1]){
       slab(s*span,y-.163,.366,.214,.417,.53,accent);
       slab(s*span,y-.163,.639,.137,.288,.035,lit,true);
     }
   }else if(type==='orbital'){
     for(const s of [-1,1])slab(s*span*.72,y,.392,span*.8,.125,.445,accent,false,.148*s);
   }
 }
}

// The y coordinates here start at the roof. The first coordinate spans
// the free side; the third is a fraction of that lot's available overhang.
// Convex extrusions are built into the crown's shared vertex buffers.
function venueCrown(name,kit){
 const style=venueStyles[name];
 if(!style)return false;
 const [design,,wall,accent,tiles]=style;
 if(['hotel','bridge','pagoda','furnace','sail','vault','coils','dome'].includes(design))return false;
 const {panel,beam,lathe,triangle,p,hanger,metal,light,flash,top,roof,dark}=kit;
 const {cos,sin,PI,min,abs}=Math, W=kit.span;
 const H=min(1.09,kit.H),S=[-1,1],ivory=0xffebc2;
 const profile=(points,color,depth=.48,skin=.23,edge=dark,on=false)=>{
   const front=points.map(([x,y])=>[x*W,y*H,depth+skin*.5]);
   const back=points.map(([x,y])=>[x*W,y*H,depth-skin*.5]);
   for(let j=0;j<front.length;j++){
     const n=(j+1)%front.length;
     panel(front[j],front[n],back[n],back[j],edge);
     if(j>0&&n>0)for(const g of [front,back])triangle(p(...g[0]),p(...g[j]),p(...g[n]),color,on);
   }
 };
 const box=(x,y,b,h,color,n=.49,t=.23,edge=dark,on=false)=>
   profile([[x-b/2,y-h/2],[x+b/2,y-h/2],[x+b/2,y+h/2],[x-b/2,y+h/2]],color,n,t,edge,on);
 const lamp=(x,y,b,h,c,n=.687)=>box(x,y,b,h,c,n,.052,c,true);
 function dial(x,y,r,c,n=.62,lit=false,sides=12){
   const a=[];
   for(let i=0;i<sides;i++){
     const t=PI*2*i/sides;
     a.push([x+r*cos(t)/W,y+r*sin(t)/H]);
   }
   profile(a,c,n,.073,dark,lit);
 }
 function leg(x,y,u,h,r=.064,c=metal,z=.47,lit=false){
   beam([x*W,y*H,z],[u*W,h*H,z],r,c,lit);
 }
 function topHat(y,r,c){
   profile([[-r,y],[r,y],[r*.24,y+.534],[-r*.24,y+.534]],c,.5,.78,metal);
   box(0,y,2*r+.055,.107,dark,.5,.78,c);
 }
 const foot=.45;
 for(const s of S)hanger(s*W*foot,.36);
 box(0,.43,1.22,.223,tiles,.5,.67,metal);
 switch(design){
 case 'camera':
   box(-.184,1.249,1.157,1.277,accent,.48,.549,wall);
   box(-.184,1.249,1.01,1.127,dark,.48,.597);
   for(const s of S){
     const x=-.178+s*.318,r=min(.65,W*.303);
     dial(x,2.34,r,metal,.48,false,12);
     dial(x,2.34,r*.81,accent,.58,true,12);
     for(let j=0;j<4;j++){
       const t=j*PI/2;
       dial(x+r*cos(t)*.435/W,2.34+r*sin(t)*.435/H,.232*r,dark,.672,false,6);
     }
   }
   profile([[.32,1.09],[.816,.662],[.816,1.839],[.32,1.424]],wall,.48,.433,accent);
   box(.834,1.248,.086,1.25,ivory,.48,.552,flash,true);
   for(let i=0;i<3;i++)lamp(-.453+i*.295,1.226,.195,.547,i===1?light:flash,.816);
   break;
 case 'shake':
 case 'cup':{
   const cup=design==='cup',h=cup?1.89:2.32,r=W*(cup?.55:.403);
   lathe(0,.5,r,.412,[[.45,0],[.475,.91,dark],[.649,1,metal],[.704,.581,wall],[h-.205,.922,accent],[h-.11,1,ivory],[h,.98,light,true],[h,.841,ivory],[h,0,0x562536]],12);
   if(cup){
     for(let i=0;i<6;i++){
       const side=j=>[r*.721+.587*sin(j*PI/6),1.311+.417*cos(j*PI/6),.5];
       beam(side(i),side(i+1),.095,accent);
     }
     for(const s of S)for(let i=0;i<3;i++)leg(s*.151+.044*(i%2),h+.18+.285*i,s*.151+.044*(1-i%2),h+.465+.285*i,.037,ivory,.48,true);
   }else{
     lathe(0,.494,r,.362,[[h,.833],[h+.271,.75,ivory],[h+.554,.215,ivory],[h+.572,0,ivory]],10);
     leg(.139,h,.289,3.292,.082,flash,.49,true);
     leg(.289,3.292,.56,3.464,.082,flash,.49,true);
     dial(-.082,2.89,.184,0xff3839,.56,true,8);
   }
   break;
 }
 case 'piano':
   box(0,1.159,1.765,1.117,dark);
   for(let j=-4;j<=4;j++){
     box(j*.188,1.133,.168,.965,ivory,.633,.121);
     if(j<4&&j%4!==1)box(j*.188+.091,1.34,.105,.55,dark,.741,.078);
   }
   for(const s of S){
     const x=s*.346,y=2.124+s*.193;
     dial(x,y,.258,flash,.48,true);
     leg(x+.086,y,x+.086,y+.96,.062,flash,.48,true);
   }
   leg(-.26,2.903,.432,3.289,.098,flash,.48,true);
   break;
 case 'rollers':
 case 'tanks':
 case 'stacks':
 case 'bamboo':{
   const stack=design==='stacks',reed=design==='bamboo';
   for(let j=-1;j<=1;j++){
     const x=j*W*.526,h=stack?2.69-j*.64:reed?2.87-sin(j*2)*.493:2.212+abs(j)*.436;
     const r=W*(stack?.141:reed?.066:.228);
     lathe(x,.49,r,.336,[[.356,0],[.442,1,metal],[.59,.938,dark],[h*.485,.917,wall],[h*.52,1,light,true],[h*.558,.917,metal],[h-.29,stack?.706:.92,accent],[h-.239,.971,metal],[h-.083,.965,dark],[h,.803,metal],[h,0,stack?flash:tiles,stack]],8);
     if(reed)for(const s of S)profile([[x/W,h-.547],[x/W+s*.268,h-.28],[x/W+s*.177,h-.61]],accent,.765,.036);
   }
   break;
 }
 case 'tank':
 case 'beacon':
 case 'spire':
 case 'lookout':{
   const beacon=design==='beacon',base=beacon?.413:.56;
   lathe(0,.49,W,.447,[[.47,0],[.481,base,dark],[1.304,base*.88,wall],[1.4,base*.9,accent],[1.915,base*.759,wall],[2.075,base*1.254,metal],[2.229,base*1.254,dark],[2.78,base*1.11,beacon?flash:light,true],[2.909,base*1.25,metal],[2.987,base*1.26,accent],[design==='spire'?3.947:3.366,0,tiles]],design==='lookout'?6:10,3);
   if(design!=='spire')leg(.077,2.936,.077,3.71,.047,metal);
   if(beacon)lamp(.07,3.71,.106,.15,flash,.546);
   break;
 }
 case 'wings':
   for(const s of S)for(let j=0;j<3;j++)
     profile([[s*.127,1.446+j*.312],[s*(.66+j*.143),1.71+j*.534],[s*(.73+j*.133),2.027+j*.534],[s*.127,1.692+j*.312]],j===1?ivory:accent,.533,.247,metal);
   box(0,1.33,.174,1.692,wall);
   dial(0,1.961,.61,dark);dial(0,1.961,.514,accent,.723,true);
   dial(0,1.961,.276,ivory,.816);
   break;
 case 'truss':
 case 'tower':
 case 'gantry':
 case 'tram':
 case 'press':{
   const tall=design==='tower',tram=design==='tram',height=tall?3.606:tram?3.09:2.703;
   const m=design==='gantry'?.617:tall?.489:.749;
   for(const s of S){
     const x=m*s;
     if(tall)profile([[x-.147,.34],[x+.147,.34],[x*.7+.095,height],[x*.7-.095,height]],accent,.5,.631,wall);
     else{
       box(x,height/2+.205,.151,height-.41,wall,.465,.595,metal);
       lamp(x,height/2+.242,.041,height-.81,light,.79);
       leg(x,.433,x*.598,.43,.105,dark);
     }
     if(design==='truss'||tall)leg(x,.486,-x*(tall?.7:1),height-.148,.074,s===1?light:metal,.507);
   }
   box(0,height,tall?1.14:1.908,.352,accent,.48,.636,metal);
   lamp(0,height,.853,.07,light,.83);
   if(design==='press'){
     box(0,2.123,.426,.849,metal);
     box(0,1.583,.961,.378,accent,.48,.514,wall);
     box(0,.792,1.054,.372,wall,.48,.63,metal);
     lamp(0,1.194,.721,.086,flash,.659);
   }else if(tram){
     box(0,2.558,.153,.784,metal);
     profile([[-.49,1.311],[-.371,.986],[.368,.986],[.49,1.311],[.49,2.184],[.369,2.31],[-.364,2.31],[-.49,2.18]],accent,.511,.633,wall);
     for(const s of S){
       box(0,1.793,.905,.747,dark,.511+s*.34,.051);
       for(let i=-1;i<=1;i++)lamp(i*.264,1.788,.213,.55,light,.511+s*.392);
     }
   }else if(design==='gantry'){
     box(.302,2.031,.046,1.41,metal);
     profile([[.193,1.587],[.423,1.587],[.351,1.209],[.254,1.209]],accent,.5,.441);
     leg(.302,1.266,.31,.921,.074,metal);leg(.31,.921,.199,1.034,.074,metal);
   }
   break;
 }
 case 'gate':
 case 'bell':
 case 'arc':
 case 'gable':
 case 'saw':
 case 'peaks':{
   const span=design==='saw'?3:design==='peaks'?2:1;
   for(let i=0;i<span;i++){
     const a=.951/span,u=2*a*(i-span/2+.5);
     const gable=design==='saw'?u-a*.801:u;
     const y=design==='saw'?1.461:design==='arc'?1.723:design==='peaks'?1.267:2.03;
     const peak=y+(design==='saw'?.846:design==='peaks'?1.273+i*.667:1.109);
     for(const s of S){
       const x=u+s*a;
       box(u+s*a*.806,y*.5+.238,.12/span,y-.373,accent,.493,.546,wall);
       panel([x*W,y*H,.104],[gable*W,peak*H,.104],[gable*W,peak*H,.902],[x*W,y*H,.902],design==='peaks'?0xe6f6ff:tiles);
       leg(x,y,gable,peak,.085,metal,.91);
     }
     box(u,y,2*a,.179,accent,.494,.584,wall);
     if(design==='bell'){
       lathe(0,.514,W*.43,.36,[[.64,0],[.66,1,metal],[.81,.99,dark],[.91,.83,metal],[1.526,.785,wall],[1.709,.53,metal],[1.793,0,metal]],10);
       leg(0,1.722,0,2.093,.082,metal);
     }else if(design==='gate'){
       box(0,y+.421,1.531,.14,accent,.492,.364,metal);
       lamp(0,y-.153,.36,.495,flash,.776);
     }else{
       profile([[u-a*.78,.523],[u+a*.78,.523],[u+a*.78,y],[gable,peak],[u-a*.78,y]],wall,.5,.441,dark);
       for(const s of S)lamp(u+a*.374*s,y-.404,.509*a,.423,light,.757);
     }
   }
   break;
 }
 case 'moon':
 case 'fan':
 case 'portal':
 case 'eclipse':
 case 'radar':{
   const r=min(W*.868,1.39),y=1.58+r*.348;
   const ring=(i,radius,z)=>{
     const t=i*PI/9;
     return [radius*cos(t),y*H+radius*sin(t),z];
   };
   const planet=design==='eclipse',fan=design==='fan',dish=design==='radar';
   if(planet||fan)dial(0,y,r*.87,dark,.416,false,16);
   for(let j=0;j<18;j++){
     const inner=(fan?.795:.879)*r;
     const n=t=>dish?.436+.311*cos(t*PI/9):.614;
     const a=ring(j,r,n(j)),b=ring(j+1,r,n(j+1));
     panel(a,b,ring(j+1,r,.191),ring(j,r,.191),wall);
     panel(a,b,ring(j+1,inner,n(j+1)),ring(j,inner,n(j)),j%6?accent:metal);
     if(dish)triangle(p(...a),p(...b),p(0,y*H,.167),j%3?tiles:accent);
     if(fan&&j%3===0){
       panel(ring(j,inner,.59),ring(j+1,inner,.59),ring(j+2,r*.211,.587),ring(j+1,r*.211,.587),metal);
     }
     if(!fan)beam(a,b,.042,planet?flash:light,true);
   }
   if(design==='moon'){
     const c=ring(2,r*.842,.51),u=c[0]/W;
     leg(u,y+.111,u,c[1]/H,.024,metal);
     box(u,y+.11,.16,.428,flash,.493,.37,accent,true);
     leg(u,y-.129,u,y-.432,.044,metal);
   }
   if(design==='portal'||fan||planet||dish)dial(0,y,r*.225,dish?flash:light,.724,true,8);
   if(planet||design==='portal')for(const s of S)leg(s*.484,.493,s*.717,3.369,.083,accent,.322);
   break;
 }
 case 'fish':
   profile([[-.69,1.481],[-.332,.893],[.274,1.01],[.872,1.714],[.426,2.298],[-.041,2.309]],accent,.475,.582,tiles);
   profile([[-.552,1.468],[-.958,2.18],[-.927,.697]],metal,.49,.445,wall);
   profile([[-.268,2.13],[-.356,2.925],[.465,2.154]],wall,.454,.236,metal);
   for(const s of S){
     dial(.467,1.895,.182,ivory,.48+s*.336,true,8);
     dial(.467,1.895,.093,dark,.48+s*.416,false,8);
     for(let i=-1;i<=1;i++)
       leg(i*.183-.17,1.443,i*.183+.014,1.877,.053,ivory,.48+s*.312);
     leg(s*.271,.47,s*.271,1.242,.065,metal,.484);
   }
   break;
 case 'medic':
   box(0,1.81,.441,2.678,accent,.513,.551,wall);
   box(0,1.81,1.435,.837,accent,.513,.565,wall);
   for(const e of S){
     lamp(0,1.81,.272,2.316,0xff4e32,.513+e*.314);
     lamp(0,1.81,1.258,.479,0xff4e32,.513+e*.316);
   }
   break;
 case 'crystal':
   for(let j=-1;j<=1;j++){
     const x=j*.462,high=j===0?3.733:2.411;
     const a=[x*W,.412,.48],b=[(x-.217)*W,high*.715,.494],c=[(x+.213)*W,high*.715,.494],e=[x*W,high,.49];
     for(const s of S){
       const q=[x*W,high*.714,.5+.387*s];
       for(const [u,v,color] of [[a,b,tiles],[a,c,wall],[e,c,accent],[e,b,light]])
         triangle(p(...u),p(...v),p(...q),color,color===light);
     }
   }
   break;
 default:
   return false;
 }
 return true;
}
