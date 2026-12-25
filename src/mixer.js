// All six levels are independent of the legacy master mute / volume.
// Keep the dry player centred. The two street walls return a broader, darker
// version, while menu sounds bypass the street and survive a paused game.
const tideChannels=['self','field','cue','air','ui','music'];
function makeCityMix(ctx,world,master){
 const gain=(value=1)=>{const v=ctx.createGain();v.gain.value=value;return v};
 const filter=(type,hz)=>{
   const f=ctx.createBiquadFilter();f.type=type;f.frequency.value=hz;f.Q.value=-3;return f;
 };
 const smooth=(p,v,t=.045)=>p.setTargetAtTime(v,ctx.currentTime,t);
 const bus={},level={},dip={},until={};
 for(const key of tideChannels){
   const v=gain();bus[key]=v;level[key]=gain();dip[key]=gain();until[key]=0;
   v.connect(level[key]);level[key].connect(dip[key]);
 }
 const outdoors=filter('lowpass',11000);
 dip.air.connect(outdoors);outdoors.connect(world);
 const closeTone=filter('lowpass',17000);
 dip.self.connect(closeTone);closeTone.connect(world);
 dip.field.connect(world);dip.cue.connect(world);dip.ui.connect(master);dip.music.connect(world);
 bus.air.gain.value=.5;
 const air=makeDistrictAir(ctx,bus.air);
 // Only in-world sounds feed this high-passed reflection bus. Different
 // arrival times on the two sides keep the transient located in the centre.
 const reflections=filter('highpass',155);
 const send=(input,v)=>{const s=gain(v);input.connect(s);s.connect(reflections);return s};
 const near=send(closeTone,.66);
 send(dip.field,.57);send(dip.cue,.21);
 const taps=[];
 for(const [pan,room] of [[-.73,true],[.68,true],[-.81,false],[.77,false]]){
   const left=pan<0;
   const tap=ctx.createDelay(.25);
   tap.delayTime.value=room?(left?.014:.025):(left?.073:.117);
   const color=filter('lowpass',room?4700:left?2460:3480);
   const tail=gain(room?.46:.29),out=gain(0);
   reflections.connect(tap);tap.connect(color);
   color.connect(tail);tail.connect(tap);color.connect(out);
   if(ctx.createStereoPanner){
     const p=ctx.createStereoPanner();p.pan.value=pan;out.connect(p);p.connect(world);
   }else out.connect(world);
   taps.push({room,level:out.gain,left});
 }
 let district=0,stage='',first=true,airGain=1,ended=false;
 // Fixed-length delay lines avoid a pitch wobble when crossing thresholds.
 function place(wave,where,eye,t){
   if(district===wave&&stage===where&&first===eye)return;
   if(district!==wave)air.set(wave,t);
   district=wave;stage=where;first=eye;
   const inside=where==='room',open=where==='roof',map=where==='atlas';
   const canyon=[0,1,.59,.87,1.06,.52,.48,.81,1.15][wave]||1;
   smooth(outdoors.frequency,inside?1050:map?6200:11800,.105);
   airGain=(inside?.25:open?.79:map?.51:.66)*(wave===8?.64:1);
   smooth(bus.air.gain,ended?0:airGain,.12);
   smooth(closeTone.frequency,eye?17000:6750);
   smooth(near.gain,eye?.7:1.02);
   smooth(bus.self.gain,eye?.96:.82);
   for(const tap of taps){
     const early=inside?.45:open?.043:.135;
     const late=inside?.055:open?.113:.27*canyon;
     smooth(tap.level,(tap.room?early:late)*(tap.left?1:.86),.068);
   }
 }
 function setLevels(settings,instant=false){
   for(const key of tideChannels){
     const target=(settings[key]??80)/80;
     if(instant)level[key].gain.value=target;
     else smooth(level[key].gain,target,.012);
   }
 }
 // Letting a cue through lowers competing channels only. A short second
 // event may never prematurely release a longer hold from a cast or alarm.
 function lower(key,amount,duration){
   const t=ctx.currentTime,p=dip[key].gain;
   if(t+duration<=until[key])return;
   until[key]=t+duration;
   if(p.cancelAndHoldAtTime)p.cancelAndHoldAtTime(t);
   else {const v=p.value;p.cancelScheduledValues(t);p.setValueAtTime(v,t)}
   p.setTargetAtTime(amount,t,.012);
   p.setTargetAtTime(1,until[key],.135);
 }
 function focus(name,seconds){
   if(name==='boss'){
     // Let the entrance horn stand clear of idle jets. No reduction on
     // the alert bus, so the first drone telegraph is still distinct.
     lower('air',.18,2.65);lower('field',.32,2.15);lower('ui',.35,.32);
     return;
   }
   lower('field',.48,seconds);
   lower('air',.52,seconds);
   lower('music',['incoming','alarm','breach','prime','combo','dash'].includes(name)?.59:.81,seconds);
   if(name!=='charge'&&name!=='beam')lower('self',.76,Math.min(.32,seconds));
 }
 function clearDips(){
   const now=ctx.currentTime;
   for(const key of ['air','field','self','music','ui']){
     const p=dip[key].gain;
     p.cancelScheduledValues(now);p.setTargetAtTime(1,now,.05);
     until[key]=0;
   }
 }
 function finish(value){
   if(ended===value)return;
   ended=value;smooth(bus.air.gain,value?0:airGain,.15);
 }
 return {bus,place,focus,setLevels,finish,clearDips,dispose(){
   air.dispose();reflections.disconnect();
   for(const k of tideChannels){bus[k].disconnect();dip[k].disconnect()}
 }};
}
