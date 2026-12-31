// The score is written in phrases. Movement, enemies and carrier state drive
// the arrangement. Web Audio, not the render loop, keeps time within a phrase.
function measureBattle(){
 let last=-1,wave=0,stage=0,level=0,hold=0,kills=0,life=12,burst=0,clearedAt=null,wasRunning=false;
 function reset(){
   last=-1;wave=stage=level=hold=kills=burst=0;life=12;clearedAt=null;wasRunning=false;
 }
 function sample(w,t,running,actors,hero,remaining,base,downs,shots,carrier){
   const phase=running&&carrier&&!carrier.m.dummy?carrier.s.phase:0;
   if(wave!==w||t<last)reset();
   if(last>=0&&t-last<.095&&running===wasRunning&&(!phase||stage===phase+1))return;
   const dt=last<0?.1:Math.min(.4,t-last);
   wave=w;last=t;wasRunning=running;
   if(!running){
     stage=level=0;
     return {wave,stage,level};
   }
   let n=0,closest=Infinity,near=0,winding=0;
   for(const m of actors){
     if(m.dead||m.dummy||m.type==='boss')continue;
     n++;closest=Math.min(closest,remaining(m));
     if(m.p.distanceToSquared(hero.p)<42)near++;
     if(m.wind&&m.freeze<=0)winding++;
   }
   // Brief impact of a leak / chain of kills. Low base health alone must
   // never hold the climax after the last attackers have been repelled.
   burst=Math.min(.43,burst*Math.exp(-dt/1.65)+Math.max(0,life-base)*.29+Math.max(0,downs-kills)*.095);
   life=base;kills=downs;
   const urgency=Math.max(0,Math.min(1,(12-closest)/8));
   let threat=Math.min(.43,n*.091)+Math.min(.24,near*.11)+urgency*.49+
      Math.min(.29,winding*.15+shots*.145)+burst+(n&&base<=4?.15:0);
   if(closest<4.8)threat=Math.max(.96,threat);
   if(phase)threat=Math.max(threat,.31+.14*phase+(carrier.rush?.35:0)+(carrier.order?.18+.15*carrier.s.wind:0));
   threat=Math.min(1,threat);
   level+=(threat-level)*(1-Math.exp(-dt/(threat>level?.36:1.1)));
   if(n||shots||phase)clearedAt=null;
   else if(clearedAt===null)clearedAt=t;
   if(phase)stage=phase+1; // 2 = airborne, 3 = ground, 4 = overdrive
   else if(clearedAt!==null&&t-clearedAt>1.8)stage=0;
   else if(level>.62||closest<4.8){stage=2;hold=t+2.65}
   else if(!stage||stage===2&&level<.39&&t>=hold)stage=1;
   const phaseTime=phase?Math.max(0,t-carrier.phaseAt):0;
   return {wave,stage,level,phaseTime};
 }
 return {sample,reset};
}

// The web build keeps only one compressed cue in flight. Selecting a
// different map cancels a stale request, without holding up the game.
let pendingTrack=null;
function districtMusic(wave){
 const inline=document.getElementById('score-'+wave);
 if(inline){
   const raw=inline.textContent.trim();
   return (typeof Uint8Array.fromBase64==='function'?Uint8Array.fromBase64(raw):Uint8Array.from(atob(raw),c=>c.charCodeAt(0))).buffer;
 }
 if(pendingTrack?.wave===wave)return pendingTrack.result;
 pendingTrack?.abort.abort();
 const abort=new AbortController(),track={wave,abort};
 pendingTrack=track;
 const url='music/'+String(wave).padStart(2,'0')+'.mp3';
 const timer=setTimeout(()=>abort.abort(),18000);
 track.result=fetch(url,{signal:abort.signal}).then(response=>{
   if(!response.ok)throw Error('music '+response.status);
   return response.arrayBuffer();
 }).finally(()=>clearTimeout(timer));
 track.result.catch(()=>{if(pendingTrack===track)pendingTrack=null});
 return track.result;
}
function makeCityScore(ctx,bus){
 const color=ctx.createBiquadFilter(),drive=ctx.createGain();
 color.type='lowpass';color.Q.value=-2;drive.gain.value=1;
 color.connect(drive);drive.connect(bus);
 let wanted=null,loaded=null,loading=false,failed=0,voice=null,closed=false;
 let lastLevel=-1,paused=false,rest=null,retryAfter=0;
 // Small de-click windows protect the seams from MP3 ringing. Only the
 // current map is decoded. A late decode cannot bring back a previous map.
 async function service(){
   if(closed||!wanted||loading||(failed===wanted.wave&&ctx.currentTime<retryAfter))return;
   if(loaded?.wave===wanted.wave){play();return}
   const wave=wanted.wave;
   loading=true;loaded=null;
   try{
     const bytes=await districtMusic(wave);
     if(closed||wanted?.wave!==wave)return;
     // decodeAudioData detaches its argument. Retain the small compressed
     // copy for retry and for returning to a map after a rapid switch.
     const music=await ctx.decodeAudioData(bytes.slice(0));
     if(closed||wanted?.wave!==wave)return;
     const sheet=scoreSheet[wave],cuts=sheet.marks.map(t=>Math.round(t*music.sampleRate));
     if(music.duration<sheet.marks.at(-1)-.1)throw Error('short score');
     for(let c=0;c<music.numberOfChannels;c++){
       const d=music.getChannelData(c),fade=Math.round(.006*music.sampleRate);
       for(const cut of cuts){
         const point=Math.min(d.length,cut);
         for(let j=0;j<fade;j++){
           const v=Math.sin(Math.PI*j/(2*fade));
           if(point+j<d.length)d[point+j]*=v;
           if(point>j)d[point-1-j]*=v;
         }
       }
     }
     loaded={wave,music,sheet};failed=0;
   }catch(e){
     if(!closed&&wanted?.wave===wave&&!(e.name==='AbortError'&&pendingTrack?.wave===wave)){
       failed=wave;retryAfter=ctx.currentTime+8;
       console.warn('背景音乐暂不可用',wave,e.message);
     }
   }finally{
     loading=false;
     if(!closed&&wanted&&failed!==wanted.wave)service();
   }
 }
 function fadeOut(at,seconds){
   if(!voice)return;
   const {node,fade,start}=voice;
   voice=null;
   const p=fade.gain;
   if(start>=at){p.cancelScheduledValues(ctx.currentTime);p.value=0}
   else{
     if(p.cancelAndHoldAtTime)p.cancelAndHoldAtTime(at);
     else{const v=p.value;p.cancelScheduledValues(at);p.setValueAtTime(v,at)}
     p.linearRampToValueAtTime(0,at+seconds);
   }
   node.stop(at+seconds+.014);
 }
 function play(){
   if(!wanted||closed||paused||wanted.wave!==loaded?.wave)return;
   const {wave,stage}=wanted,now=ctx.currentTime;
   if(voice?.stage===stage&&voice.wave===wave)return;
   const {music,sheet:{marks,gains}}=loaded;
   const boss=wave===8,arrival=boss&&stage===2&&!rest;
   let at=now+.012,offset=arrival?marks[1]:marks[stage],fadeTime=stage===0?.46:.19;
   if(rest&&rest.stage===stage&&rest.wave===wave){
     offset=rest.offset;fadeTime=.045;
   }else if(boss&&stage>0){
     // The first horn only ever plays on launch. A wing break and core
     // overload take precedence even if the previous phrase is unfinished.
     const elapsed=wanted.phaseTime||0;
     if(elapsed>.25){
       // The battle continues while decoding. Late audio joins the current
       // phrase instead of replaying a launch several seconds after takeoff.
       const loopStart=marks[stage],loopEnd=marks[stage+1];
       offset+=elapsed;
       if(offset>=loopEnd)offset=loopStart+(offset-loopStart)%(loopEnd-loopStart);
       fadeTime=.11;
     }else{
       at+=arrival?.055:.035;
       fadeTime=arrival?.028:.068;
     }
   }else if(voice&&voice.wave===wave&&voice.stage>0&&stage>0){
     const beat=marks[1]/32;
     const phase=(at-voice.start+voice.offset)%beat;
     at+=beat-phase;
     // Keep the beat's position within the 8-bar phrase across changes.
     const bars=Math.round((at-voice.start+voice.offset)/beat);
     offset+=((bars%32)+32)%32*beat;
     fadeTime=stage===2?.19:.43;
   }
   rest=null;
   fadeOut(arrival?now:at,arrival?.1:fadeTime);
   const node=ctx.createBufferSource(),fade=ctx.createGain(),trim=ctx.createGain();
   node.buffer=music;node.loop=true;
   node.loopStart=marks[stage];node.loopEnd=Math.min(music.duration,marks[stage+1]);
   if(offset>=node.loopEnd)offset=node.loopStart;
   trim.gain.value=gains[stage];
   if(boss&&stage===2&&offset<marks[2]){
     trim.gain.value=gains[1];
     trim.gain.setTargetAtTime(gains[2],at+marks[2]-offset-.12,.065);
   }
   fade.gain.setValueAtTime(0,now);
   fade.gain.setValueAtTime(0,at);fade.gain.linearRampToValueAtTime(1,at+fadeTime);
   node.connect(trim);trim.connect(fade);fade.connect(color);
   node.onended=()=>{node.disconnect();trim.disconnect();fade.disconnect()};
   node.start(at,offset);
   voice={wave,stage,node,fade,start:at,offset};
 }
 function update(next){
   if(closed)return;
   const change=!wanted||wanted.wave!==next.wave||wanted.stage!==next.stage;
   if(wanted&&wanted.wave!==next.wave){fadeOut(ctx.currentTime,.24);rest=null}
   wanted=next;
   if(change||Math.abs(next.level-lastLevel)>.025){
     lastLevel=next.level;
     const t=ctx.currentTime,idle=!next.stage,power=next.level;
     color.frequency.setTargetAtTime(idle?10800:4600+power*11400,t,.16);
     const lift=next.wave===8?(idle?1.14:1.48):(idle?1:1.12);
     drive.gain.setTargetAtTime(lift*(idle?1:.93+.25*power),t,.125);
   }
   if(!paused&&(change||failed===next.wave&&ctx.currentTime>=retryAfter))service();
 }
 function pause(flag){
   if(paused===flag||closed)return;
   paused=flag;
   if(flag&&voice){
     const {start,offset,wave,stage,node}=voice;
     let time=offset+Math.max(0,ctx.currentTime-start);
     if(time>=node.loopEnd)time=node.loopStart+(time-node.loopStart)%(node.loopEnd-node.loopStart);
     rest={wave,stage,offset:time};fadeOut(ctx.currentTime,.02);
   }else if(!flag)service();
 }
 function stop(seconds=.16){
   wanted=rest=null;lastLevel=-1;fadeOut(ctx.currentTime,seconds);
 }
 function dispose(){closed=true;stop(.01);loaded=null;drive.disconnect();color.disconnect()}
 return {update,pause,stop,dispose};
}
