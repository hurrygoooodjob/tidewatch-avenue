// Per-building programme. Pairs are ordered by priority on each occupied floor.
// These two queries also work in the common navigation / collision simulations.
function venueBrief(d){
 const names={
  餐吧:'小酒馆 调饮台 卡座 bar booth coffee palm',
  影院:'电影宫 票务厅 放映间 ticket popcorn projector seats',
  海景酒店:'度假酒店 礼宾厅 海景房 bell luggage bed palm',
  洗车房:'泡沫洗车 冲洗间 擦车区 brush drum tires tools',
  公寓:'复层住宅 客厅 卧室 sofa piano bed archive',
  乐器行:'乐器工坊 琴房 试听厅 piano guitar sofa seats',
  车库:'改装工坊 检修架 零件间 tires tools drum bench',
  钟楼:'报时台 齿轮间 司钟室 gear archive clock bell',
  加油站:'燃料补给 泵岛 便利店 pump tires coffee tools',
  咖啡馆:'烘焙工坊 吧台 休憩区 coffee sofa bar piano',
  缆车站:'索道总站 候车厅 绞盘间 cable turnstile winch signals',
  北锚塔:'北锚碇 锚链间 测力台 winch tools gear meter',
  南锚塔:'南锚碇 张拉台 监测厅 gear winch signals console',
  引航室:'水道引航 舵轮房 海图室 helm chart radio bench',
  赛艇坞:'划艇基地 船架区 桨库 boat oars bench drum',
  信号亭:'航道指挥 灯号室 呼叫台 signals radio radar console',
  茶楼:'水榭茶社 品茗间 茶叶库 tea scroll archive bench',
  藏经阁:'典藏书院 藏书廊 抄经室 archive scroll sutra incense',
  钟亭:'晨钟阁 铜钟堂 击钟台 gong incense bell scroll',
  大殿:'香云殿 供奉堂 礼乐阁 incense gong scroll tea',
  回廊:'古画陈列 屏风廊 题跋室 scroll bench archive sutra',
  听雨轩:'琴社 听雨厅 抚琴阁 zither bamboo tea scroll',
  鱼灯亭:'花灯作坊 彩灯坊 竹篾间 lantern bamboo scroll tea',
  山门:'迎客堂 祈愿亭 入山处 gong lantern bench incense',
  竹舍:'林间小筑 竹园 茶室 bamboo tea sutra lantern',
  铸模间:'精密铸造 浇铸线 质检台 mold ingot benchpress tools',
  熔炉:'高温车间 熔炼间 耐火库 furnace ingot crucible valve',
  高炉顶:'高炉操作 送风室 观火台 turbine crucible furnace console',
  锻压房:'重型锻造 锻台 冲压线 benchpress ingot mold tools',
  风机台:'鼓风车间 风机房 检修区 turbine meter drum tools',
  冷炼房:'低温精炼 冷却室 温控台 cryo valve meter pump',
  仓库:'备料库 备件架 周转区 crates drum tools ingot',
  重吊间:'重力起吊 吊装区 起重机房 winch crates crane meter',
  渔市:'海鲜市场 鲜鱼档 冰库 fish crates drum bench',
  船屋:'摆渡船坞 修船间 领航台 boat oars helm chart',
  灯楼:'航道灯塔 供电室 灯室 dynamo drum beacon radio',
  西码头:'码头货运 卷扬台 系缆处 crane oars winch crates',
  修船棚:'木艇工坊 造船台 拆装区 tools boat oars winch',
  卸货棚:'货运中转 理货处 检斤台 crates fish winch luggage',
  冷库:'冷链仓库 冰鲜区 制冷间 fish cryo crates meter',
  港务厅:'海事局 航线厅 调度室 chart radio helm sofa',
  救援站:'山地救援 急救室 储备站 medic bed radio luggage',
  登山营地:'雪峰驿站 登山仓 暖炉间 skis luggage stove bed',
  气象台:'气象中心 测风站 预报台 weather radio radar chart',
  北机库:'航空维修 机身工位 发动机间 aircraft tools turbine radar',
  南机库:'飞行试验 飞行平台 试车台 rotor aircraft radar crates',
  塔台:'空中管制 雷达间 指挥台 radar radio console signals',
  水闸:'闸门调节 闸轮间 水位台 valve meter console gear',
  抽水站:'提水车间 水泵间 压力室 pump valve meter turbine',
  电站:'变电车间 发电间 配电室 dynamo gear coil meter',
  主控塔:'调度中心 监控厅 调度台 console meter chart radio',
  升压站:'高压变电 线圈区 继保室 coil dynamo console valve',
  东舱:'生态实验 温室区 供氧间 garden cryo console medic',
  跃迁舱:'跃迁研究 折跃环 星图室 portal cryo planet console',
  日蚀舱:'日蚀研究 遮光室 记录站 planet telescope console bench',
  信标塔:'星际通讯 发射厅 接收室 beacon coil radar signals',
  西北舱:'轨道医学 休眠室 检查站 cryo medic garden bed',
  西舱:'样品仓 生物标本 回收区 garden crates cryo tools',
  导航舱:'星航调度 航路台 轨道室 chart planet radar radio',
  动力舱:'推进系统 反应室 推进器 coil turbine dynamo tools',
  南舱:'补给舱 货架区 储藏室 luggage garden crates bench',
  观测舱:'深空观测 探测间 天文台 radar planet telescope console'
 };
 const [name,a,b,...types]=names[d.name].split(' ');
 return {name,rooms:[a,b],types};
}
function venueSize(type){
 // Width along u, footprint along v, height above the local floor, metres.
 return ({
  bar:[1.7,.56,1.75],booth:[1.55,.84,1.12],coffee:[1.38,.69,1.52],palm:[.88,.79,1.88],
  ticket:[1.6,.73,2.09],popcorn:[.85,.63,1.78],projector:[1.19,.63,1.59],seats:[1.72,.66,1.14],
  bell:[1.49,.7,1.24],luggage:[1.01,.67,1.47],bed:[1.92,.99,1.03],brush:[1.16,.82,2.07],
  drum:[1.24,.71,1.15],tires:[1.41,.8,1.39],tools:[1.38,.48,1.67],sofa:[1.85,.85,1.07],
  piano:[1.64,.72,1.41],guitar:[1.11,.51,1.5],archive:[1.55,.5,2.05],gear:[1.44,.76,1.6],
  clock:[.89,.52,2.1],pump:[1.27,.75,1.73],cable:[1.67,.86,1.95],turnstile:[.97,.7,1.22],
  winch:[1.35,.81,1.26],signals:[.98,.49,1.87],bench:[1.5,.58,.88],meter:[1.5,.6,1.71],
  console:[1.62,.76,1.69],helm:[1.36,.7,1.59],chart:[1.56,.86,1.23],radio:[1.12,.49,1.51],
  boat:[1.94,.92,1.63],oars:[.93,.45,1.77],radar:[1.22,.69,1.69],tea:[1.39,.79,.94],
  scroll:[1.55,.46,1.87],sutra:[1.44,.69,1.29],incense:[1.01,.82,1.51],gong:[1.38,.69,1.85],
  zither:[1.64,.55,.86],bamboo:[1.16,.52,1.85],lantern:[1.1,.62,1.81],mold:[1.55,.77,1.46],
  ingot:[1.26,.74,.86],benchpress:[1.2,.78,1.83],furnace:[1.35,.82,1.94],crucible:[1.15,.96,1.29],
  turbine:[1.53,.82,1.59],valve:[1.39,.69,1.34],cryo:[1.17,.72,1.92],crates:[1.42,.74,1.34],
  crane:[1.42,.73,1.96],fish:[1.48,.76,1.03],dynamo:[1.25,.76,1.71],beacon:[.98,.76,1.95],
  medic:[1.28,.62,1.78],skis:[1.21,.5,1.91],stove:[1.06,.79,1.79],weather:[1.09,.79,1.79],
  aircraft:[2.08,1.19,1.43],rotor:[2.11,1.18,1.5],coil:[1.15,.73,1.87],garden:[1.43,.81,1.66],
  portal:[1.88,.75,1.94],planet:[1.42,.98,1.72],telescope:[1.46,.86,1.6]
 })[type];
}

// All ornaments are instanced together with the door and window trim. The
// footprint stays in local metres even when the building faces a side street.
function dressVenue(k,w,d,r){
 const batch=roomStudio(k,w).batch;
 for(const furniture of r.furnishings)venueModel(k,w,d,r,batch,furniture);
}
function venueModel(k,w,d,r,batch,item){
 const {type,u,v,y,width:W,height:H,depth:D}=item;
 const s=item.dir<0?-1:1,theta=r.rot+(s<0?Math.PI:0);
 const {PI,min,sin,cos}=Math,T=k.T,E=new T.Euler(),q=new T.Quaternion(),both=[-1,1],M=min(W,H),N=min(W,D);
 const ink=0x1d1a2e,blue=0x345584,sky=0x53bbcb,green=0x33977b,mint=0x8cffff,
       wood=0x683236,oak=0xbb7140,black=0x0d1624,ivory=0xffedc3,white=0xe8effe,
       red=0xd12e33,pink=0xff8284,honey=0xffb848,silver=0x9baec2,slate=0x3e5069,navy=0x293653,
       lime=0x96d754,gold=0xe8a243,violet=0xb08aff,flame=0xff6339,cyan=0x39fac9;
 const {accent,rim}=r.palette,uniform=[green,blue,red,sky,oak][d.id%5];
 const to=(x,h,z)=>r.at(u+s*x*W,y+h*H,v+s*z*D).toArray();
 function box(x,h,z,a,b,t,c,lit=false,roll=0,tilt=0){
   q.setFromEuler(E.set(tilt,theta,roll,'YXZ'));
   k.box(...to(x,h,z),a*W,b*H,t*D,c,lit,q,0,0,batch);
 }
 function gem(x,h,z,a,b,t,c,lit=false){
   if(Math.abs(sin(theta))>.5)k.ball(...to(x,h,z),t*D,b*H,a*W,c,lit,batch);
   else k.ball(...to(x,h,z),a*W,b*H,t*D,c,lit,batch);
 }
 const line=(a,b,R,c,l=false)=>k.rod(...to(...a),...to(...b),R*M,c,l,batch);
 const disk=(x,h,z,R,t,c,l=false)=>line([x,h,z-t/2],[x,h,z+t/2],R,c,l);
 const pipe=(x,h,z,R,t,c,l=false)=>{
   const radius=min(R*N,W*(.5-Math.abs(x)),D*(.5-Math.abs(z)));
   k.cyl(...to(x,h,z),radius,radius,t*H,c,l,0,0,0,batch);
 };
 function ring(x,h,z,R,thick,c,light=false,n=14){
   const point=a=>[x+cos(a)*R*M/W,h+sin(a)*R*M/H,z];
   for(let j=0;j<n;j++)line(point(j*PI*2/n),point((j+1)*PI*2/n),thick,c,light);
 }
 function base(h=.11,c=navy){
   box(0,h/2,0,.93,h,.9,c);box(0,h,.01,.97,.025,.93,rim);
 }
 function table(h=.6,c=wood){
   for(const x of both)for(const z of both)box(x*.41,h/2,z*.35,.068,h,.13,c);
   box(0,h-.09,0,.87,.122,.76,c);box(0,h-.01,0,.98,.062,.94,oak);
   box(0,h-.017,.478,.96,.02,.015,gold);
 }
 function face(x,h,z,a,b,c=navy){
   box(x,h,z,a,b,.049,c);
   for(const e of both)box(x,h+e*(b/2-.014),z+.029,a,.017,.013,rim);
 }
 function tag(txt,x,h,z,a,b,c=honey){
   if(typeof document==='undefined')return;
   k.sign(...to(x,h,z),a*W,b*H,txt,c,theta,batch);
 }
 function buttons(h,n=6,z=.46){
   for(let j=0;j<n;j++){
     const x=(j-(n-1)/2)*.77/n;
     box(x,h,z,.5/n,.048,.049,[mint,honey,flame,cyan][j%4],true);
   }
 }
 function bottle(x,h,z,size,c){
   pipe(x,h+size*.34,z,.071,size*.68,c);
   pipe(x,h+size*.81,z,.034,size*.28,c);
   pipe(x,h+size*.96,z,.04,size*.06,honey);
   pipe(x,h+size*.34,z,.076,size*.18,ivory);
 }
 function lamp(x,h,z,size=.27){
   pipe(x,h+size*.46,z,.021,size*.92,gold);
   pipe(x,h+.025,z,.107,.051,wood);
   pipe(x,h+size*.82,z,.139,size*.36,honey,true);
   for(const t of [.64,.99])pipe(x,h+size*t,z,.15,.017,gold);
 }
 function sunwheel(x,h,z,R,n,blades,c){
   for(let j=0;j<n;j++){
     const angle=j*2*PI/n;
     const pos=(a,radius)=>[x+cos(a)*radius*R*M/W,h+sin(a)*radius*R*M/H,z];
     line(pos(angle,.18),pos(angle+blades,.95),R*(blades?.083:.046),c);
   }
   disk(x,h,z+.037,.22*R,.123,gold);
   disk(x,h,z+.12,.093*R,.062,honey,true);
 }
 function paintedPot(x,h,z){
   pipe(x,h+.07,z,.19,.14,red);
   for(const top of [.018,.125])pipe(x,h+top,z,.204,.022,gold);
 }
 switch(type){
 case 'ticket':
   box(0,.232,0,.94,.464,.78,red);
   for(let j=-4;j<=4;j++)box(j*.1,.23,.405,.016,.348,.04,gold);
   box(0,.478,0,.994,.046,.921,oak);box(0,.493,.46,.99,.011,.018,ivory,true);
   for(const a of both)for(const b of both)pipe(.426*a,.699,.35*b,.042,.422,gold);
   box(0,.891,0,.982,.183,.9,red);box(0,.98,0,.994,.036,.98,gold);
   for(const z of both)for(let j=-5;j<=5;j++)gem(j*.083,.975,z*.485,.029,.021,.034,honey,true);
   tag('售 票',0,.891,.454,.69,.14);
   box(.25,.551,.174,.19,.103,.246,ink);
   box(.25,.569,.305,.139,.046,.028,cyan,true);
   for(let j=0;j<4;j++)box(-.213,.506+j*.01,.088,.146,.011,.19,j%2?red:ivory);
   break;
 case 'popcorn':
   base(.38,red);face(0,.212,.453,.81,.157);tag('POP',0,.212,.49,.675,.117);
   for(const a of both)for(const b of both)pipe(a*.428,.635,b*.392,.031,.493,gold);
   for(let i=0;i<29;i++){
     const a=(i*7%17-8)*.045,b=(i*31%29-14)*.024;
     gem(a,.434+.106*(1-a*a*4-b*b*3)+(i%5)*.012,b,.144,.07,.179,i%3?honey:ivory);
   }
   pipe(0,.757,0,.298,.124,silver);pipe(0,.82,0,.353,.027,gold);
   box(0,.904,0,.975,.175,.922,red);
   for(let j=-4;j<=4;j++)box(.102*j,.905,0,.047,.178,.956,ivory);
   break;
 case 'projector':
   table(.35,navy);box(0,.543,-.03,.67,.328,.699,slate);
   for(const a of both){
     disk(a*.226,.817,.073,.212,.424,ink);disk(a*.226,.817,.301,.185,.036,silver);
     for(let j=0;j<5;j++)disk(a*.226+.104*cos(j*PI*.4),.817+.104*M/H*sin(j*PI*.4),.332,.054,.031,ink);
     disk(a*.226,.817,.354,.039,.076,gold);
   }
   disk(-.069,.554,.357,.104,.173,ink);disk(-.069,.554,.457,.082,.031,honey,true);
   for(let j=0;j<3;j++)box(.177,.476+.061*j,.328,.18,.021,.023,ink);
   break;
 case 'sofa':case 'booth':case 'seats':case 'bench':{
   const cushion=type==='seats'?red:type==='bench'?oak:type==='booth'?sky:uniform;
   const n=type==='seats'?3:2;
   for(const a of both)for(const b of both)box(a*.402,.123,b*.277,.072,.246,.09,ink);
   box(0,.296,0,.96,.13,.78,wood);
   for(let j=0;j<n;j++){
     const x=(j+.5)/n*.87-.435;
     box(x,.418,.098,.85/n,.16,.74,cushion);
     box(x,.694,-.28,.85/n,.588,.207,cushion,false,0,-.092);
     box(x,.913,-.138,.76/n,.053,.056,ivory);
   }
   for(let i=0;i<=n;i++)if(i===0||i===n||type==='seats'){
     const x=(i/n-.5)*.91;
     box(x,.479,.041,.061,.38,.768,ink);box(x,.678,.041,.078,.052,.78,oak);
   }
   if(type==='sofa')for(const a of both)box(a*.306,.67,.035,.179,.285,.23,a<0?pink:ivory,false,a*.23);
   if(type==='booth'){pipe(0,.633,.367,.061,.367,slate);box(0,.82,.345,.54,.052,.288,ivory)}
   break;
 }
 case 'bar':case 'archive':case 'medic':{
   box(0,.51,-.411,.977,.976,.116,type==='medic'?ivory:wood);
   for(const a of both)box(a*.465,.5,0,.064,1,.944,type==='medic'?white:oak);
   for(let row=0;row<=4;row++)box(0,.047+row*.232,0,.94,.044,.962,row===4?gold:type==='medic'?silver:oak);
   const books=type==='archive',n=books?9:6;
   for(let j=0;j<n;j++)for(let i=0;i<4;i++){
     if(!books&&j===4&&i%2||type==='medic'&&i>1)continue;
     const x=.825*((j+.5)/n-.5),seed=(i*11+j*7+d.id)%19,h=.151+(seed%8)*.006;
     const c=[red,green,blue,ivory,oak,sky,ink,honey][seed%8];
     const y=.069+i*.232;
     if(books){
       box(x,y+h/2,.007,.751/n,h,.587,c);
       box(x,y+.043,.312,.562/n,.014,.033,ivory);
       if(!(seed%3))box(x,y+h-.035,.312,.562/n,.018,.033,gold);
     }else bottle(x,y,0,h,type==='medic'?white:c);
   }
   if(type==='medic'){
     box(0,.75,.421,.871,.445,.078,white);
     box(0,.75,.474,.316,.062,.031,red);box(0,.75,.476,.088,.25,.031,red);
   }
   break;
 }
 case 'coffee':case 'bell':case 'tea':case 'sutra':case 'zither':{
   const tea=type==='tea',h=type==='coffee'?.59:tea?.477:type==='zither'?.667:.694;
   table(h);
   if(type==='coffee'){
     box(-.089,.826,-.176,.596,.296,.522,red);
     for(const m of [-.27,-.069,.119]){
       disk(m,.867,.101,.048,.071,silver);disk(m,.867,.142,.037,.022,ivory);
       pipe(m,.759,.176,.04,.12,ink);pipe(m,.664,.211,.074,.077,white);
     }
     for(let i=0;i<4;i++)pipe(.329,.654+i*.068,.077,.108,.065,white);
   }else if(type==='bell'){
     pipe(.228,.75,.141,.191,.043,gold);gem(.228,.809,.141,.142,.144,.292,honey);
     pipe(.228,.907,.141,.047,.065,gold);box(-.118,.744,.184,.28,.03,.32,ivory);
     lamp(-.342,h+.031,-.164,.27);
   }else if(tea){
     gem(0,.711,0,.29,.315,.46,green);pipe(0,.873,0,.134,.062,ivory);
     pipe(0,.931,0,.056,.069,gold);line([.088,.707,0],[.218,.856,0],.044,green);
     for(const m of [-.276,.276])for(const t of [-.218,.218]){
       pipe(m,.61,t,.092,.196,ivory);pipe(m,.711,t,.084,.013,oak);
     }
   }else if(type==='sutra'){
     lamp(-.362,h+.031,-.155,.26);
     box(.017,.741,0,.446,.036,.606,ivory);
     for(const a of both)line([.25*a,.761,-.351],[.25*a,.761,.351],.024,oak);
     for(let j=0;j<6;j++)box(-.158+j*.064,.762,0,.012,.008,.22+(j%3)*.088,ink);
     pipe(.36,.81,-.12,.085,.15,wood);
     for(let j=-1;j<=1;j++)line([.36,.859,-.12],[.36+.059*j,.986,-.12],.009,ink);
   }else{
     box(0,.782,0,.885,.143,.672,wood);
     for(const a of both)box(a*.363,.891,0,.023,.127,.635,gold);
     for(let j=-3;j<=3;j++)line([-.404,.928,.084*j],[.404,.928,.084*j],.007,ivory);
   }
   break;
 }
 case 'bed':
   base(.28,wood);box(0,.465,0,.904,.351,.918,ivory);box(-.067,.621,0,.721,.178,.963,sky);
   box(.393,.74,0,.149,.22,.71,white);box(.466,.496,0,.055,.992,.97,oak);
   for(let j=0;j<4;j++)box(-.37+j*.04,.717,0,.02,.019,.968,j%2?blue:ivory);
   break;
 case 'piano':
   box(0,.51,-.206,.956,.982,.547,ink);
   for(const a of both)box(a*.426,.271,.254,.081,.541,.129,wood);
   box(0,.55,.21,.965,.129,.555,wood);
   for(let i=0;i<23;i++){
     const x=(i-11)*.039;
     box(x,.618,.304,.036,.047,.336,ivory);
     if(![2,6].includes(i%7))box(x+.019,.664,.24,.022,.067,.21,black);
   }
   face(0,.81,.079,.478,.259,ivory);
   for(let i=-2;i<=2;i++)box(0,.809+i*.029,.11,.413,.009,.02,ink);
   break;
 case 'guitar':case 'oars':case 'skis':{
   base(.098,wood);
   for(let j=-1;j<=1;j++){
     const x=j*.281,c=[flame,sky,honey][j+1];
     if(type==='guitar'){
       gem(x,.294,0,.302,.324,.532,c);gem(x,.429,0,.197,.232,.421,c);
       box(x,.665,0,.058,.51,.146,wood);box(x,.941,0,.077,.111,.204,c);disk(x,.367,.248,.057,.09,ink);
     }else if(type==='oars'){
       pipe(x,.571,0,.054,.81,oak);box(x,.248,0,.196,.269,.193,c);
       box(x,.199,0,.197,.053,.209,ivory);
     }else{
       for(const a of both){
         box(x+a*.06,.541,0,.097,.867,.14,c);
         box(x+a*.06,.94,.056,.097,.088,.169,c,false,0,.4);
         box(x+a*.06,.471,.142,.091,.151,.184,ink);
       }
     }
   }
   break;
 }


 case 'cable':
   base(.083,ink);
   box(0,.283,0,.935,.35,.881,red);
   box(0,.537,0,.876,.366,.821,0x225572);
   for(const a of both){
     box(a*.445,.539,0,.039,.38,.889,red);
     for(const z of both)box(a*.158,.54,z*.419,.026,.354,.049,ivory);
     box(0,.252,a*.448,.85,.056,.021,ivory);
     box(0,.554,a*.437,.824,.037,.015,sky);
     disk(a*.329,.164,.458,.046,.031,honey,true);
   }
   box(0,.735,0,.985,.102,.948,ivory);
   line([0,.78,0],[.095,.948,0],.039,slate);
   line([-.455,.946,0],[.455,.946,0],.019,silver);
   for(const x of [-.016,.209])disk(x,.926,0,.062,.184,ink);
   break;
 case 'turnstile':
   base(.075);box(-.308,.531,0,.311,.912,.659,silver);
   box(-.308,.98,0,.328,.04,.684,sky);
   box(-.308,.72,.333,.248,.22,.04,ink);
   for(const a of both)box(-.311+a*.039,.747,.362,.121,.025,.059,cyan,true,-a*.637);
   for(let j=0;j<3;j++)line([-.156,.6,0],[.352,.587+.287*cos(j*PI*2/3),.38*sin(j*PI*2/3)],.029,silver);
   break;
 case 'gear':case 'helm':case 'winch':case 'turbine':case 'clock':case 'valve':{
   const wheel=type==='helm',winch=type==='winch',fan=type==='turbine',clock=type==='clock',gear=type==='gear';
   const R=wheel?.31:winch?.342:fan?.397:.368,mid=clock?.74:.55;
   const border=gear||winch?gold:fan?silver:wheel?oak:clock?ivory:red;
   base(.115,wheel||clock?wood:slate);
   if(clock){
     box(0,.496,-.083,.83,.985,.617,wood);disk(0,mid,.236,.382,.174,ivory);
     for(let j=0;j<12;j++)disk(.283*sin(j*PI/6),mid+.283*M/H*cos(j*PI/6),.332,.026,.021,ink);
     line([0,mid,.359],[.164,mid+.132*M/H,.36],.017,wood);
     line([0,mid,.382],[-.143,mid+.017,.382],.029,wood);
     line([0,.554,.277],[0,.22,.277],.026,gold);disk(0,.225,.315,.133,.141,gold);
   }else{
     if(fan||winch){
       disk(0,mid,-.09,R+.049,.67,navy);disk(0,mid,.26,R,.08,ink);
     }else{
       box(0,.338,-.153,.204,.563,.364,wheel?wood:slate);
       if(type==='valve')line([-.446,.52,-.07],[.446,.52,-.07],.152,sky);
     }
     if(winch)for(let j=0;j<7;j++)ring(0,mid,.074+j*.041,.141+.028*j,.023,oak,false,10);
     else sunwheel(0,mid,.315,R,fan?12:8,fan?.418:0,border);
     if(gear||wheel)for(let j=0;j<(gear?14:8);j++){
       const t=j*2*PI/(gear?14:8);
       line([cos(t)*R*M/W,mid+sin(t)*R*M/H,.304],[cos(t)*.438*M/W,mid+sin(t)*.438*M/H,.304],gear?.041:.023,border);
     }
   }
   ring(0,mid,.334,R,.034,clock?gold:border);
   break;
 }
 case 'signals':case 'beacon':case 'weather':{
   base(.116);pipe(0,.492,0,.122,.756,silver);
   if(type==='signals'){
     box(0,.61,0,.476,.725,.553,ink);
     for(let j=-1;j<=1;j++)disk(0,.604+j*.224,.311,.17,.241,[cyan,honey,flame][j+1],true);
   }else if(type==='beacon'){
     for(let j=0;j<4;j++)pipe(0,.152+j*.119,0,.391-j*.04,.119,j%2?ivory:red);
     pipe(0,.727,0,.32,.231,honey,true);
     for(let j=0;j<6;j++)line([.271*cos(j*PI/3),.601,.334*sin(j*PI/3)],[.271*cos(j*PI/3),.852,.334*sin(j*PI/3)],.016,wood);
     pipe(0,.864,0,.416,.066,red);pipe(0,.936,0,.229,.084,red);
   }else{
     for(let j=0;j<3;j++){
       const x=.362*cos(j*PI*2/3),z=.335*sin(j*PI*2/3);
       line([0,.894,0],[x,.894,z],.018,slate);gem(x,.894,z,.207,.126,.238,flame);
     }
     face(0,.349,.241,.6,.246);buttons(.334,4,.281);
   }
   break;
 }
 case 'chart':case 'console':case 'radar':case 'radio':case 'meter':{
   const chart=type==='chart',radar=type==='radar',dial=type==='meter',radio=type==='radio';
   const h=chart?.725:.447;
   base(.134);box(0,h*.559,0,.866,h*.935,.833,slate);
   box(0,h,0,.96,.067,.95,silver);buttons(h-.103,8,.433);
   if(chart){
     box(0,.765,0,.847,.017,.782,w===7?ink:blue);
     for(let j=-3;j<=3;j++){
       box(.107*j,.78,0,.005,.009,.767,sky);box(0,.78,j*.107,.84,.009,.009,sky);
     }
     for(let j=0;j<8;j++){
       const x=(j-3.5)*.093,z=sin(j*1.21)*.224;
       if(w===7)box(x,.843,z,.063,.107+j*.019,.127,j%3?blue:gold);
       else gem(x,.809,z,.081,.068,.142,green);
       if(j)line([x-.093,.867,sin((j-1)*1.21)*.224],[x,.867,z],.009,honey,true);
     }
     for(const a of both)pipe(a*.399,.871,.337,.027,.201,gold);
   }else if(radar){
     disk(0,.744,0,.313,.329,ink);ring(0,.744,.184,.304,.027,silver);
     for(const R of [.109,.201,.268])ring(0,.744,.173,R,.006,cyan,true,12);
     line([0,.744,.206],[.229,.876,.206],.007,cyan,true);
     disk(-.145,.742,.19,.025,.028,flame,true);
   }else if(dial||radio){
     box(0,.736,-.077,.849,.499,.618,navy);
     for(const x of [-.22,.22]){
       if(dial){
         disk(x,.781,.253,.157,.068,silver);disk(x,.781,.294,.134,.024,ivory);
         line([x,.778,.314],[x+.072,.842,.314],.011,red);
       }else{
         for(let j=0;j<5;j++)box(x,.79+j*.034,.248,.332,.017,.033,black);
         disk(x,.69,.263,.053,.106,gold);
       }
       box(x,.577,.254,.301,.059,.051,x>0?honey:mint,true);
     }
   }else{
     for(let j=-1;j<=1;j++){
       const x=j*.303;
       box(x,.76,-.148,.289,.393,.21,ink);face(x,.751,-.029,.262,.301,0x083855);
       for(let a=-2;a<=2;a++)box(x+a*.044,.766+.056*sin(a*2+j),.015,.03,.047,.022,j===1?cyan:honey,true);
       for(let b=0;b<3;b++)box(x,.492,.069+b*.094,.221,.022,.056,ink);
     }
   }
   break;
 }
 case 'mold':case 'benchpress':case 'crane':{
   base(.119);
   const cast=type==='mold',hoist=type==='crane';
   for(const a of both){
     pipe(a*.402,.496,0,.071,.83,silver);
     for(let j=0;j<4;j++)pipe(a*.402,.243+j*.098,0,.078,.047,gold);
   }
   box(0,.909,0,.981,.156,.867,oak);
   if(hoist){
     disk(0,.831,.08,.111,.474,ink);
     line([0,.813,0],[0,.49,0],.018,gold);
     for(let j=0;j<6;j++){
       const point=t=>[.122*cos(PI*.5+t*.729),.403+.086*sin(PI*.5+t*.729),0];
       line(point(j),point(j+1),.026,honey);
     }
     box(0,.224,0,.427,.179,.613,slate);
   }else{
     box(0,.724,0,.22,.28,.52,ink);box(0,.602,0,.542,.124,.716,silver);
     box(0,.233,0,.668,.216,.742,slate);box(0,.362,0,.574,.063,.692,ink);
     if(cast){
       pipe(0,.418,0,.258,.111,flame,true);pipe(0,.478,0,.134,.044,gold,true);
       for(const a of both)box(a*.239,.463,0,.071,.123,.628,silver);
     }else box(0,.421,0,.21,.071,.477,honey,true);
     buttons(.233,4,.389);
   }
   break;
 }
 case 'furnace':case 'stove':case 'crucible':{
   base(.122);const open=type==='crucible';
   pipe(0,.437,0,.433,.643,ink);
   for(const h of [.176,.688,.757])pipe(0,h,0,.465,.053,oak);
   if(open){
     pipe(0,.791,0,.411,.064,flame,true);
     for(let j=-2;j<3;j++)gem(j*.121,.839,0,.113,.133+.06*sin(j),.152,honey,true);
   }else{
     box(0,.423,.367,.464,.292,.22,red);box(0,.423,.479,.404,.241,.018,flame,true);
     for(let j=-2;j<=2;j++)box(j*.088,.42,.491,.031,.274,.017,ink);
     pipe(0,.875,0,.241,.25,slate);
   }
   break;
 }
 case 'drum':case 'pump':case 'brush':case 'dynamo':case 'coil':case 'cryo':{
   const spin=type==='brush',coil=type==='coil',cryo=type==='cryo',dynamo=type==='dynamo';
   base(.066);
   for(const a of both){
     const x=a*.241;
     pipe(x,.514,0,.303,.848,cryo?sky:spin?ink:slate);
     if(type==='pump'){
       box(x,.693,.009,.395,.527,.713,red);
       face(x,.793,.35,.337,.187,ink);
       for(let j=-1;j<2;j++)box(x+j*.09,.791,.391,.058,.054,.039,cyan,true);
       pipe(x,.401,0,.279,.579,ivory);
     }else if(cryo){
       box(x,.526,.289,.242,.584,.054,blue);box(x,.526,.321,.161,.534,.025,mint,true);
     }else if(coil||dynamo||spin){
       for(let j=0;j<9;j++)pipe(x,.192+j*.08,0,.346,.054,spin?j%2?pink:sky:coil?gold:silver);
       if(coil)gem(x,.914,0,.271,.135,.447,violet,true);
       if(dynamo)box(x,.526,.379,.079,.677,.059,mint,true);
     }else{
       pipe(x,.481,0,.321,.414,a>0?oak:blue);pipe(x,.492,0,.338,.091,ivory);
     }
     for(const h of [.114,.904])pipe(x,h,0,.344,.098,ink);
   }
   break;
 }


 case 'scroll':
   base(.091,wood);
   for(let j=-1;j<=1;j++){
     const x=.323*j;
     box(x,.542,0,.298,.902,.178,wood);
     box(x,.553,.098,.264,.754,.033,ivory);
     for(const a of both)pipe(x+a*.142,.523,.163,.043,.933,gold);
     for(const h of [.163,.912])box(x,h,.161,.278,.021,.022,red);
     disk(x+.044,.78,.155,.054,.022,red);
     for(let i=-3;i<=3;i++)box(x+i*.034,.343+.037*sin(i*2+j),.153,.036,.245+.081*sin(i*2+j),.018,i<1?green:blue);
     for(const z of both)box(x,.063,z*.191,.087,.094,.524,oak);
   }
   break;
 case 'incense':
   base(.149,wood);
   for(const a of both)for(const b of both)pipe(a*.193,.266,b*.147,.047,.255,gold);
   gem(0,.434,0,.711,.391,.748,green);
   for(let j=0;j<3;j++)pipe(0,.537+.046*j,0,.347+j*.032,.033,gold);
   pipe(0,.631,0,.304,.027,ivory);
   for(let j=-2;j<3;j++){
     line([j*.031,.632,0],[j*.081,.964,0],.011,red);gem(j*.081,.962,0,.035,.042,.051,honey,true);
   }
   break;
 case 'gong':case 'lantern':
   base(.067,wood);
   for(const a of both)pipe(a*.413,.5,0,.073,.923,red);
   box(0,.957,0,.978,.069,.38,wood);
   for(const a of both)box(0,.958+a*.027,0,.975,.016,.409,gold);
   if(type==='gong'){
     for(const a of both)line([a*.156,.92,0],[a*.129,.721,0],.014,ink);
     disk(0,.512,0,.358,.373,gold);disk(0,.512,.2,.309,.056,wood);
     disk(0,.512,.256,.24,.075,oak);gem(0,.512,.339,.237,.187,.258,gold);
   }else{
     for(const x of [-.167,.167]){
       const h=x>0?.539:.72;
       line([x,.927,0],[x,h,0],.012,ink);gem(x,h,0,.321,.348,.491,x>0?flame:honey,true);
       for(const m of both)pipe(x,h+.141*m,0,.148,.048,wood);
       pipe(x,h-.251,0,.027,.181,red);
     }
   }
   break;
 case 'garden':case 'bamboo':case 'palm':
   if(type==='palm')paintedPot(0,0,0);
   else{
     base(.185,wood);box(0,.202,0,.888,.072,.744,green);
     if(type==='garden'){
       for(const a of both)pipe(a*.443,.55,-.313,.033,.835,silver);
       box(0,.95,0,.946,.066,.806,slate);box(0,.907,0,.91,.041,.712,cyan,true);
     }
   }
   for(let i=-1;i<=1;i++){
     const x=type==='palm'?0:i*.283,h=.734+.101*sin(i*2+d.id);
     pipe(x,h/2,0,.041,h,type==='palm'?oak:green);
     for(let j=0;j<5;j++){
       const a=(i+j*2.19),X=x+cos(a)*(type==='palm'?.31:.124),Y=h-.078*j,Z=.307*sin(a);
       line([x,Y,0],[X,Y+.065,Z],.012,green);
       gem(X,Y+.085,Z,.146,.09,.223,j%2?green:lime);
     }
   }
   break;
 case 'ingot':case 'crates':case 'luggage':case 'tools':{
   const bars=type==='ingot',casebag=type==='luggage',tools=type==='tools';
   base(.102,tools?navy:wood);
   if(tools){
     box(0,.331,0,.946,.459,.873,red);box(0,.782,-.349,.89,.435,.117,navy);
     for(let j=0;j<3;j++)box(0,.2+j*.132,.446,.716,.031,.056,silver);
     for(let j=-3;j<=3;j++){
       const x=j*.118;
       box(x,.772,-.251,.022,.282,.079,silver);
       if(j%2===0)box(x,.667,-.218,.059,.131,.121,honey);
       else disk(x,.891,-.226,.046,.102,silver);
     }
   }else for(let j=0;j<(bars?3:2);j++){
     const n=bars?4-j:j===0?2:1,H=bars?.274:casebag?.358:.423;
     for(let t=0;t<n;t++){
       const x=(t-(n-1)/2)*(bars?.236:.467),h=.123+(j+.5)*H,a=bars?.212:.451;
       box(x,h,0,a,H-.024,.808,bars?gold:casebag?[sky,red,oak][j+t]:oak);
       for(const m of both){
         box(x+m*a*.319,h,0,.021,H,.824,bars?oak:casebag?ivory:wood);
         if(!bars)box(x,h+H*m*.39,.422,a,.053,.039,wood);
       }
       if(casebag)box(x,h+H*.541,0,.144,.062,.208,gold);
       else if(!bars)line([x-.166,h-.142,.441],[x+.167,h+.142,.441],.028,wood);
     }
   }
   break;
 }
 case 'tires':
   base(.126);
   for(const a of both)for(let i=0;i<(a>0?4:3);i++){
     const x=a*.237,h=.226+i*.214;
     pipe(x,h,0,.389,.206,black);pipe(x,h+.031,0,.391,.023,slate);
     pipe(x,h+.106,0,.244,.015,silver);pipe(x,h+.119,0,.144,.018,ink);
   }
   break;
 case 'fish':
   table(.586);
   box(0,.698,0,.926,.176,.879,white);
   for(let j=-2;j<3;j++){
     const x=j*.172;
     gem(x,.809,0,.136,.179,.594,j%2?sky:pink);
     gem(x,.841,-.341,.159,.113,.184,blue);disk(x,.841,.262,.019,.031,ink);
   }
   break;
 case 'boat':
   base(.107,wood);
   for(let i=0;i<4;i++)box(0,.134+i*.057,0,.511+.12*i,.064,.41+.117*i,[ink,green,ivory,oak][i]);
   pipe(-.069,.619,0,.027,.748,wood);
   for(let a of both){
     const span=a===1?.41:.292;
     for(let j=0;j<10;j++){
       const width=span*(1-j*.093);
       box(-.069+a*(width*.5+.021),.384+.058*j,0,width,.061,.14,j===2?(a>0?red:blue):a>0?ivory:honey);
     }
   }
   box(.009,.963,0,.156,.068,.073,red);
   break;
 case 'rotor':case 'aircraft':
   base(.117);
   if(type==='rotor'){
     for(const a of both){
       line([a*.109,.178,-.38],[a*.109,.178,.38],.022,ink);
       line([a*.109,.178,0],[0,.419,0],.019,silver);
     }
     gem(0,.491,0,.491,.492,.582,red);gem(.119,.537,.081,.291,.293,.511,blue);
     line([-.104,.467,0],[-.435,.592,0],.04,red);
     pipe(0,.74,0,.041,.336,slate);
     box(0,.91,0,.947,.033,.152,ink);disk(-.407,.591,0,.103,.071,white);
   }else{
     for(const a of both){
       line([0,.492,0],[a*.146,.23,.115],.023,silver);disk(a*.146,.217,.115,.067,.124,black);
       box(a*.279,.489,-.037,.42,.055,.319,white,false,a*.13);
       disk(a*.267,.447,.073,.08,.414,red);disk(a*.267,.447,.29,.052,.032,ink);
       box(a*.438,.538,-.037,.066,.061,.307,red);
     }
     gem(0,.583,0,.25,.332,.954,ivory);gem(0,.704,.091,.163,.211,.342,blue);
     box(0,.744,-.352,.045,.417,.196,red);box(0,.625,-.34,.355,.049,.203,white);
     disk(0,.558,.406,.076,.148,gold);line([-.101,.459,.461],[.101,.651,.461],.018,ink);
   }
   break;
 case 'portal':case 'planet':case 'telescope':{
   const gate=type==='portal',scope=type==='telescope';
   base(.111);pipe(0,.148,0,.35,.097,slate);
   if(scope){
     for(let j=0;j<3;j++)line([.291*cos(j*2*PI/3),.12,.319*sin(j*2*PI/3)],[0,.569,0],.024,gold);
     line([-.294,.491,.239],[.321,.834,-.284],.091,ivory);
     line([.244,.793,-.224],[.336,.844,-.301],.128,sky);
     line([-.285,.496,.232],[-.363,.453,.297],.049,navy);
   }else if(gate){
     ring(0,.547,0,.405,.044,slate,false,24);ring(0,.547,.124,.365,.014,cyan,true,24);
     for(let j=0;j<12;j++){
       const a=j*PI/6;
       box(.405*M/W*cos(a),.547+.405*M/H*sin(a),0,.066,.037,.764,j%3===0?gold:violet,true,a);
     }
     gem(0,.558,0,.231,.412,.387,violet,true);gem(0,.541,.171,.146,.294,.22,white,true);
   }else{
     gem(0,.574,0,.477,.462,.679,violet,true);
     ring(0,.566,0,.394,.017,gold);disk(.316,.766,0,.066,.121,honey,true);
     for(let j=0;j<20;j++){
       const p=a=>[.404*cos(a),.569+.097*cos(a),.384*sin(a)];
       line(p(j*PI/10),p((j+1)*PI/10),.011,mint,true);
     }
   }
   break;
 }
 default:throw Error('未知室内陈设 '+type);
 }
}
