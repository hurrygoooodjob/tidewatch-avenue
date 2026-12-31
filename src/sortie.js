let mixLevel=.72,previousMix=.72;
const channelVolumes=Object.fromEntries(tideChannels.map(k=>[k,80]));
function showVolume(){
 const menu=byId('mixPart'),choice=menu.value,range=byId('volume');
 range.value=choice==='master'?Math.round(mixLevel*100):channelVolumes[choice];
 range.setAttribute('aria-label',menu.selectedOptions[0].textContent);
 setText(byId('mixValue'),range.value+'%');
}
function saveAudio(){
 if(mixLevel>0)previousMix=mixLevel;
 systemAudio.volume(mixLevel);
 systemAudio.balance(channelVolumes);
 showVolume();byId('soft').checked=lowFlash;
 byId('speaker').setAttribute('aria-pressed',mixLevel>0?'true':'false');
 try{localStorage.setItem('tidewatch.v03',JSON.stringify({mixLevel,previousMix,lowFlash,channelVolumes}))}catch{}
}
function toggleSound(){
 if(mixLevel>0){previousMix=mixLevel;mixLevel=0}else mixLevel=previousMix||.72;
 saveAudio();if(mixLevel)sfx('switch');
}
function initSortie(){
 try{
   const pref=JSON.parse(localStorage.getItem('tidewatch.v03')||'{}');
   if(Number.isFinite(pref.mixLevel))mixLevel=clamp(pref.mixLevel,0,1);
   for(const k of tideChannels)if(Number.isFinite(pref.channelVolumes?.[k]))channelVolumes[k]=clamp(Math.round(pref.channelVolumes[k]),0,100);
   previousMix=Number.isFinite(pref.previousMix)&&pref.previousMix>0?Math.min(1,pref.previousMix):.72;lowFlash=!!pref.lowFlash;
 }catch{}
 saveAudio();
 const wake=()=>{if(!paused){systemAudio.pause(false);systemAudio.unlock()}};
 for(const e of ['keydown','pointerdown'])document.addEventListener(e,wake,true);
 window.addEventListener('blur',()=>systemAudio.pause(true));
 window.addEventListener('focus',()=>{if(!paused)systemAudio.pause(false)});
 byId('speaker').onclick=toggleSound;
 byId('mixPart').onchange=()=>{showVolume();sfx('uiDial')};
 byId('volume').oninput=e=>{
   const choice=byId('mixPart').value;
   if(choice==='master')mixLevel=+e.target.value/100;
   else channelVolumes[choice]=+e.target.value;
   saveAudio();
 };
 byId('soft').onchange=e=>{lowFlash=e.target.checked;saveAudio()};
 makePicker();
 byId('other').onclick=()=>selectEpisode(episode);
 byId('nextWave').onclick=()=>{
   if(g.end==='win'&&episode<8)selectEpisode(episode+1,true,{active,gold:g.gold,ranks:team.map(h=>h.ranks.slice())});
 };
 byId('grid').onclick=activateGrid;
 byId('mark').onclick=requestFrost;
}
function relativeBearing(p){
 const dx=p.x-player().p.x,dz=p.z-player().p.z;
 const angle=Math.atan2(dx,-dz)-yaw;
 const index=(Math.round(angle/(Math.PI/4))%8+8)%8;
 return ['正前方','右前方','右侧','右后方','身后','左后方','左侧','左前方'][index];
}
function openingCue(){
 if(g.elapsed>4.4&&g.elapsed<7.2)return '命中敌人 · 队友对其伤害 +25%';
 if(g.elapsed>=17.8&&g.elapsed<19.5)return '南巷来敌  ·  准备回防';
 if(g.elapsed>=19.5&&g.elapsed<34){
   const south=mobs.find(m=>m.flanker&&!m.dead&&m.root<=0);
   if(south){
     const inGrid=Math.abs(dist(south.p,relay.tower)-8)<=2;
     if(inGrid&&g.gridAt<=g.t)return phoneMode?'南巷重甲  ·  点路口电网':'南巷重甲  ·  X 截停';
     if(threatDistance(south)>5)return '南巷重甲  ·  '+relativeBearing(south.p);
   }
 }
 if(g.elapsed>7.2&&g.gridAt<=g.t&&mobs.some(m=>!m.dead&&!m.hunt&&Math.abs(dist(m.p,relay.tower)-9)<1.9))return '敌人入网 · X 截停';
 return '';
}
function carrierCue(b){
 const order=b.order;
 if(!order){
   if(b.counterUntil>g.t&&!b.m.dead)return '核心破绽  ·  伤害 +25%  '+(b.counterUntil-g.t).toFixed(1)+'s';
   return '';
 }
 const cannonReady=g.gridAt<=g.t;
 let action;
 if(order.type==='drone')action='放飞增援  ·  击毁发射巢';
 else if(order.type==='dash'){
   if(cannonReady)action=phoneMode?'冲刺  ·  闪避或轨道炮':'冲刺  ·  C 闪避或 X 打断';
   else action=b.s.phase===1?'冲刺  ·  拆引擎或闪避':'冲刺  ·  横向闪避';
 }else if(cannonReady)action=phoneMode?'吸能  ·  轨道炮打断':'吸能  ·  X 打断';
 else action='吸能  ·  冰光打断';
 return action+'  '+Math.max(0,order.at-g.t).toFixed(1)+'s';
}
function missionUI(){
 const training=!!drill||!!dodgePractice,intro=!g.running&&!training,ship=episode===8&&encounter;
 byId('brand').hidden=byId('sorties').hidden=!intro;
 byId('status').hidden=!g.running;
 byId('top').hidden=intro;
 const map=districts[episode];
 setText(byId('scenery'),map.name);
 setText(byId('forecast'),map.weather+'  ·  '+map.route);
 for(let i=1;i<=8;i++){
   const el=byId('wave'+i),v=String(episode===i);
   if(el.getAttribute('aria-pressed')!==v)el.setAttribute('aria-pressed',v);
 }
 byId('field').hidden=!g.running||!!g.ending||topView;
 byId('mark').hidden=active===1;
 setText(byId('gridLabel'),chapter().tool+(cellFull()?' '+Math.ceil(g.gridUntil-g.t)+'s':g.gridAt>g.t?' · '+Math.ceil(g.gridAt-g.t)+'s':''));
 byId('grid').classList.toggle('charging',!cellFull()&&g.gridAt>g.t);
 setText(byId('startTitle'),training?'开战 · '+chapters[practiceOrigin?.episode||episode].name:'开战 · '+chapter().name);
 byId('grid').classList.toggle('live',cellFull());
 let urgent='';
 if(g.running&&!g.ending){
   if(ship)urgent=carrierCue(ship);
   else if(episode===1)urgent=openingCue();
   else urgent=streetOrder();
 }
 byId('orders').hidden=!urgent||topView;
 if(urgent)setText(byId('orders'),touchHint(urgent));
 if(intro)return;
 const total=(districtRaids[episode]||firstRaid).length;
 const extra=mobs.filter(m=>!m.dead&&m.young&&!m.hunt).length;
 const cleared=Math.max(0,g.sent-mobs.filter(m=>!m.dummy&&!m.dead&&!m.young&&!m.hunt).length);
 let fraction=cleared/total;
 const stage=ship?.s,armor=ship&&stage.phase===1;
 if(ship)fraction=armor?(stage.left+stage.right)/2:stage.health;
 setText(byId('place'),training?'训练场':episode+' · '+districts[episode].name);
 setText(byId('wave'),training?(drill?'冰光练习':'精准闪避  × '+dodgePractice.score):ship?(stage.dead?'母机击破':stage.land<1&&!armor?'迫降中':shipPhase[stage.phase])+'  '+Math.ceil(100*fraction)+'%':chapter().name+'  '+cleared+'/'+total+(extra?' +'+extra:''));
 const bar=byId('missionBar');bar.hidden=training;bar.firstChild.style.width=fraction*100+'%';
 bar.classList.toggle('armor',!!armor);bar.classList.toggle('core',!!ship&&!armor);
}
const progressKey='tidewatch.v06.cleared';
let victories=0;
function markClear(){
 victories|=1<<episode;
 try{localStorage.setItem(progressKey,String(victories))}catch{}
 byId('wave'+episode).classList.add('cleared');
}
function makePicker(){
 try{victories=Number(localStorage.getItem(progressKey))||0}catch{}
 for(let i=1;i<=8;i++){
   const el=document.createElement('button'),c=chapters[i];
   el.className='cw-button'+(victories&(1<<i)?' cleared':'');el.id='wave'+i;
   el.title='强度 '+i+'/8 · '+c.name+' · '+districts[i].weather+' / '+c.tool;
   el.setAttribute('aria-label','第 '+i+' 波 '+districts[i].name+' '+c.name+' 强度 '+i+'/8');el.style.setProperty('--accent',c.tint);
   el.innerHTML='<small>'+i+'</small>'+badge(i)+'<span>'+districts[i].name+'</span>';
   el.onclick=()=>selectEpisode(i);
   byId('sorties').append(el);
 }
}
// Compact hand-pixelled route markers, rendered at native proportions.
const crests=[null,
 ['.......a....g..','....a..w..agwg.','..a..awwa..ag..','...wa..a..aw...','...aawawaaca...','.a...cwwwc...a.','aawwawwwwwawwaa','.a...cwwwc...a.','...aawawaaca...','...wa..a..aw...','..a..awwa..a...','....a..w..a....','.......a.......'],
 ['...............','........aaa....','.......aawwac..','...ccccacccaa..','.aaawwwwwc..a..','.....gaaaaaa...','..aa..rccgaaa..','.gaag...aaccca.','gacccgaagacccga','acawacccacawaca','cacccacccacccac','.caaac...caaac.','..ccc.....ccc..'],
 ['...............','......aaa......','....aacwwca....','...awacaaacwa..','a..cacaccacac.a','aa.acccaaacca.a','acaacaaaaacaaac','accacaawaaaccca','.accacrrrcacca.','..caccccccaca..','.aca.aaaaa.aca.','.a..cc...cc..a.','...aa.....aa...'],
 ['......ggg......','...gggawaggg...','.ggaaaaaaaaagg.','.gacccaaacccag.','.gacacawacacag.','.gacawwwawacag.','.gaaaawwwaaaag.','..gacccacccag..','..gacccacccag..','...gaacacaag...','....gaaaaag....','.....ggagg.....','.......g.......'],
 ['...............','a.............a','ca.....a.....ac','.ca...awa...ac.','.caaaawwwaaaac.','..acacaaacaca..','..caacrrrcaac..','...caaaaaaac...','..aaacaaacaaa..','.ac..ccacc..ca.','a......a......a','.......c.......','.......a.......'],
 ['....aaa........','....cwwa.......','.....cwwa......','...a..cwwa..a..','...caaccccaac..','.aaacaacaaacaa.','.acacgggggcaca.','ac.accrwrcca.ca','..caacrrrcaac..','.ac.caaagac.ca.','ac.ac.ccc.ca.ca','a..a.......a..a','...c.......c...'],
 ['.......g.......','..g...gwg...g..','..gg.gawag.gg..','..gaggaaaggag..','a..ggggggggg..a','aacccawwwacccaa','.acaacawacaaca.','..aaccaaccaac..','..cacgggggcac..','.aa..caawac.aa.','a.....cac....ca','.......a.......','.......g.......'],
 ['...............','a.............a','ga....aaa....ag','ggaa.agggga.aag','ccagagaaagagacc','cgcacgcrcgacagc','gagccgrwrgccgag','gcgcagcrcgacgcg','.ca..gaaag..ac.','..g...ggg...g..','..r...ara...r..','.......r.......','...............']
];
function badge(i){
 const paths={a:chapters[i].tint,c:['','#478ac0','#985233','#27827a','#3563a0','#724ac4','#a43b36','#7548b2','#af4c45'][i],w:'#fffde1',g:'#ffcb6b',r:'#ff544b'};
 let svg='<svg viewBox="0 0 15 13" shape-rendering="crispEdges" aria-hidden="true">';
 for(const [id,color] of Object.entries(paths)){
   let path='';
   crests[i].forEach((line,y)=>{for(let x=0;x<line.length;x++)if(line[x]===id)path+='M'+x+' '+y+'h1v1h-1z'});
   if(path)svg+='<path fill="'+color+'" d="'+path+'"/>';
 }
 return svg+'</svg>';
}
