// Waves 2 and 3 use the existing street switch. The gate reads the same
// approach curve as movement and the tactical map. Water pulses follow a
// live egg carrier rather than a fixed world position.
const bgLive=m=>!m.dead&&!m.falling&&!m.dummy&&!m.hunt;
const bgCocoon=m=>bgLive(m)&&m.hatch&&!m.sealed;
const bgFloor=m=>m.p.y-terrainY(episode,m.p.x,m.p.z);
const bgInWater=m=>dist(m.p,relay.tower)<=18.3&&bgFloor(m)<=2.45;
const bgFoot=m=>m.p.clone().add(new V(0,.06,0));
function bgNotice(msg,duration=1.3){
 g.bg.notice=msg;g.bg.until=g.t+duration;
}
function bgDeploy(m,slot){
 if(slot===1)g.bg={notice:'',until:0,stored:0,parries:0,crashes:0,seals:0,echoes:0};
 if(episode===2&&m.type==='racer'){
   const route=m.approach;
   m.bgLane=['北','东','东','南','南','西','西','北'][route.sector];
   m.bgBrake=0;m.bgPerfect=false;
   // Locate the actual contact point on this lane, including curved ramps.
   for(let s=Math.max(0,route.total-16);s<route.total;s+=.14){
     const p=approachPoint(route,s);
     if(dist(p,relay.tower)<=9.22&&p.y-terrainY(episode,p.x,p.z)<1){
       const ahead=approachPoint(route,s+.14),length=dist(ahead,p)||1;
       m.bgLine=Object.assign(p,{dx:(ahead.x-p.x)/length,dz:(ahead.z-p.z)/length});
       m.bgGate=s;break;
     }
   }
 }else if(episode===3&&m.hatch){
   m.bgRoof=m.approach.kind==='roof';
   m.bgBrood=0;m.bgPeriod=slot===1?6.6:m.bgRoof?6.2:5.65;
   if(m.bgRoof){
     // Hold on the roof for a visible wind-up before dropping into the garden.
     m.root=1.85;
     magic.field(bgFoot(m),'seed',1.13,1.78);
     sfx('incoming',m.p,.64);
   }
   if(g.bg.stored>g.t)bgEcho(m);
 }
}
function bgCanParry(m){
 return m.boost>0&&!m.freeze&&!m.lift&&!m.root&&m.bgLine&&
   m.cursor>=m.bgGate-4.4&&dist(m.p,relay.tower)>=6.36&&bgFloor(m)<1;
}
function bgMove(m,dt){
 if(episode===2&&m.type==='racer'){
   if(m.bgRecoil>0){
     // Roll backwards on the lane, never cut through a pier or a handrail.
     const back=Math.min(m.bgRecoil,dt*11,m.cursor);
     m.bgRecoil-=back;m.cursor-=back;
     m.p.copy(approachPoint(m.approach,m.cursor));
     if(!m.cursor)m.bgRecoil=0;
   }
   m.bgPerfect=g.gridAt<=g.t&&!!bgCanParry(m);
   m.bgBrake=m.bgLine&&(!m.dashed||m.boost>0)?clamp(1-(m.bgGate-m.cursor)/7,0,1):0;
   if(m.bgPerfect&&!m.bgWarned){
     m.bgWarned=true;
     magic.field(new V(m.bgLine.x,m.bgLine.y+.08,m.bgLine.z),'spark',1.08,1.06);
     sfx('incoming',m.p,.48);
   }
 }else if(episode===3&&m.hatch&&!m.sealed){
   m.bgBrood=Math.min(1,m.bgBrood+dt/m.bgPeriod);
   if(m.bgBrood>.72&&!m.bgWarned){
     m.bgWarned=true;magic.field(bgFoot(m),'seed',.87,.91);sfx('incoming',m.p,.58);
   }
   // An unsealed carrier also splits when shot. Set hatch to false after
   // the timed release so killing the empty shell cannot spawn a second pair.
   if(m.bgBrood>=1&&bgFloor(m)<1){
     splitBrood(m);m.hatch=false;m.bgBrood=0;m.bgOpened=true;
     bgNotice('卵舱孵化  ·  '+relativeBearing(m.p)+'清理幼体');
   }
 }
}
function bgTrigger(){
 if(episode===2){
   for(const m of mobs)if(bgLive(m)&&m.type==='racer'&&bgCanParry(m)){
     m.bgArmed=g.gridUsed;m.bgPerfect=false;
   }
 }else{
   for(const side of [-1,1])magic.field(new V(side*3.08,.08,postZ[3]),'tower',1.24,.72);
 }
}
function bgRebound(m){
 const start=mid(m),to=approachPoint(m.approach,m.cursor-2.72);
 m.bgRecoil=Math.min(2.72,m.cursor);m.tagged=true;g.bg.parries++;
 magic.line(start,to.clone().add(new V(0,m.size,0)),'spark',.23);
 magic.field(bgFoot(m),'spark',1.48,.45);
 let hits=0;
 for(const v of mobs){
   if(v===m||!bgLive(v)||bgFloor(v)>1||dist(v.p,to)>3.4||!clearLine(start,mid(v)))continue;
   v.root=Math.max(v.root,1.4);v.boost=0;
   magic.line(start,mid(v),'spark',.22);damage(v,62,'device');
   hits++;g.bg.crashes++;g.deviceHits++;
 }
 textAt(start,hits?'连撞 × '+hits:'弹回','#ffe17c');
 bgNotice(m.bgLane+'桥升闸弹回  ·  '+(hits?'连撞 × '+hits:'趁机集火'));
 sfx('perfect',m.p,.72);
}
function bgSeal(m){
 m.sealed=true;m.bgBrood=0;m.tagged=true;
 magic.field(bgFoot(m),'shield',1.15,.72);
 feedback.sparks(mid(m),0x74faff,9);
}
function bgEcho(m){
 g.bg.stored=0;g.bg.echoes++;g.deviceHits++;
 // A second spray falls vertically onto the next carrier, including one
 // above the street jets. It never shoots through a building.
 const pt=mid(m);
 magic.line(pt.clone().add(new V(0,3.3,0)),pt,'tower',.41);
 bgSeal(m);m.bgEcho=true;m.slow=2.4;
 textAt(pt,'连锁封舱','#87ffe8');sfx('hydrant',pt,.62);
 bgNotice('连锁封舱  ·  '+relativeBearing(m.p)+'集火',1.55);
}
function bgTool(m){
 if(!bgLive(m))return true;
 if(episode===2){
   const range=dist(m.p,relay.tower);
   if(range<6.36||range>9.22||bgFloor(m)>1)return true;
   m.trapped=g.gridUsed;g.deviceHits++;
   const perfect=m.bgArmed===g.gridUsed;
   if(m.bgLine){
     const gates=g.bg.gates??=[];
     g.bg.gates=gates.filter(q=>q.until>g.t);
     g.bg.gates.push({...m.bgLine,until:Math.min(g.gridUntil,g.t+1.8),armed:perfect});
   }
   m.boost=0;m.dashed=true;m.bgPerfect=false;m.bgBrake=0;
   m.root=Math.max(m.root,perfect?2.5:1.65);
   if(perfect)bgRebound(m);
   else if(g.bg.until<=g.t)bgNotice('路障截停  ·  '+relativeBearing(m.p)+'集火',.95);
   feedback.sparks(mid(m),0xffbd59,8);sfx('metal',m.p);
   damage(m,perfect?103:48,'device');
 }else{
   if(!bgInWater(m))return true;
   m.trapped=g.gridUsed;g.deviceHits++;
   m.slow=Math.max(m.slow,2.5);
   if(m.hatch&&!m.sealed){
     g.bg.seals++;bgSeal(m);
     textAt(mid(m),'水幕封舱','#82ffe3');
     bgNotice('水幕封舱  ·  击破引水',1.36);
   }
   damage(m,m.hatch?72:m.young?58:25,'device');
 }
 return true;
}
function bgKill(m){
 if(episode!==3||!m.hatch||!m.sealed||m.bgEcho||!g.running||g.ending)return;
 // One relay per directly sealed carrier. A transferred seal cannot create
 // an endless chain. Store a short charge if the next wave hasn't spawned.
 let next=null;
 for(const v of mobs)if(v!==m&&bgCocoon(v)&&(!next||v.bgBrood>next.bgBrood))next=v;
 magic.burst(mid(m),'tower',1.08);
 if(next){bgEcho(next);return}
 if(districtRaids[3].slice(g.sent).some(row=>row[1]==='hive')){
   g.bg.stored=g.t+4.8;
   bgNotice('水脉蓄满  ·  下一舱自动封闭',1.28);
 }
}
function bgOrder(){
 if(!g.bg)return '';
 if(g.bg.until>g.t)return g.bg.notice;
 const ready=g.gridAt<=g.t;
 if(episode===2){
   let lead=null;
   for(const m of mobs)if(bgLive(m)&&m.type==='racer'&&!m.freeze&&m.boost>0&&
      (!lead||Number(m.bgPerfect)>Number(lead.bgPerfect)||
       m.bgPerfect===lead.bgPerfect&&threatDistance(m)<threatDistance(lead)))lead=m;
   if(!lead||g.elapsed<1.7)return '';
   if(ready&&lead.bgPerfect)return lead.bgLane+'桥冲刺  ·  X 弹回';
   if(!cellFull())return lead.bgLane+'桥冲刺  ·  '+relativeBearing(lead.p);
   return '';
 }
 let first=null;
 for(const m of mobs)if(bgCocoon(m)&&(!first||m.bgBrood>first.bgBrood))first=m;
 if(!first)return g.bg.stored>g.t?'水脉待发  ·  '+(g.bg.stored-g.t).toFixed(1)+'s':'';
 const direction=first.bgRoof&&bgFloor(first)>2.45?'藏经阁顶':relativeBearing(first.p);
 if(ready&&bgInWater(first))return direction+'卵舱  ·  X 封舱';
 if(first.bgBrood>.57)return direction+'孵化  ·  '+((1-first.bgBrood)*first.bgPeriod).toFixed(1)+'s';
 return direction+'卵舱  ·  '+(ready?'等待入水':'水幕充能中');
}
function bgStatus(m){
 if(m.bgPerfect&&g.gridAt<=g.t&&!m.freeze)return '可弹回';
 if(m.bgRecoil>0)return '弹回';
 if(m.bgOpened)return '空舱';
 if(m.hatch&&!m.sealed)return m.bgBrood>.72?'即将孵化':'卵舱';
 return '';
}
