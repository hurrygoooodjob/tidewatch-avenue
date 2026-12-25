// All sounds are synthesised locally. Bake layers into one short mono sample per effect
// so a crowd of hits only needs one spatialised source per audible event.
function makeTideSound(){
 const tau=Math.PI*2,rate=32000;
 const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
 const finite=n=>Number.isFinite(n)?n:0;
 const sounds=new Map(),voices=new Set(),last=new Map();
 const priority=new Map(Object.entries({
   prime:.42,ice:.32,freeze:.36,charge:.93,beam:.46,combo:.55,perfect:.28,
   breach:.43,boss:.65,alarm:.42,dash:.33,break:.31,crash:.48,blackout:.64,restore:.52,win:1,lose:1
 }));
 const detail=new Set(['hit','armor','kill']);
 let ctx=null,master,world,action,quietUntil=0,paused=false,disposed=false,level=.8,sleepTimer;
 let switchGuard=null;
 const uiVoices=new Set();
 let px=0,py=0,pz=0,rightX=1,rightZ=0;

 // Filtered noise is the transient, air and mechanical texture. Short pitch
 // drops give the weapon mass. Frequency glides and tails are sample-accurate.
 function bake(name){
   let size=0;
   const parts=[];
   function layer(start,duration,hz,end,level,attack,decay,q){
     const offset=Math.round(start*rate),n=Math.round(duration*rate);
     size=Math.max(size,offset+n);
     parts.push(out=>{
       const attackFrames=Math.max(1,attack*rate);
       const tail=Math.min(n*.28,rate*.025),fall=Math.exp(-decay/n);
       let v=level,phase=0,f=hz*tau/rate;
       const glide=q?1:Math.pow(end/hz,1/n);
       const alpha=q?Math.sin(f)/(2*q):0,b0=alpha/(1+alpha);
       const a1=2*Math.cos(f)/(1+alpha),a2=(1-alpha)/(1+alpha);
       let x1=0,x2=0,y1=0,y2=0;
       if(q)v/=Math.sqrt(b0);
       for(let i=0;i<n;i++){
         let sample;
         if(q){
           const x=Math.random()*2-1;
           sample=b0*(x-x2)+a1*y1-a2*y2;
           x2=x1;x1=x;y2=y1;y1=sample;
         }else{
           sample=Math.sin(phase);
           phase+=f;f*=glide;
         }
         out[offset+i]+=sample*v*Math.min(1,i/attackFrames,(n-1-i)/tail);
         if(i>=attackFrames)v*=fall;
       }
     });
   }
   const tone=(t,d,hz,end,g,a=.003,k=4)=>layer(t,d,hz,end,g,a,k,0);
   const air=(t,d,hz,q,g,a=.002,k=4)=>layer(t,d,hz,0,g,a,k,q);
   function body(t,g,hz=168){
     tone(t,.072,hz,hz*.41,g,.002,2.4);
     tone(t+.042,.215,hz*.51,hz*.31,g*.45,.018,3.9);
     air(t,.145,hz*1.9,1.2,g*.48);
   }
   function latch(t,g){
     air(t,.032,1850,1.8,g,.0007);
     tone(t,.026,672,377,g*.71,.0005);
     air(t+.018,.044,3140,2.6,g*.5,.001);
   }
   function glass(t,g,base=920){
     for(const [delay,ratio] of [[0,1],[.014,1.41],[.036,2.13],[.063,1.72],[.105,2.59]]){
       tone(t+delay,.38/ratio,base*ratio,base*ratio*.958,g/ratio,.0015,5);
       air(t+delay,.039,base*ratio*1.3,3,g*.54);
     }
   }
   function wash(t,d,g){
     air(t,d,390,.84,g,d*.25,2.5);
     air(t+.09*d,d*.69,1350,1.3,g*.56,d*.27,2.4);
   }
   switch(name){
     // A damped mechanism and a fine glass edge, all shorter than a tap.
     // Navigation sounds use a directional sweep, never a looping tone.
     case 'uiTap':
       air(0,.027,2230,1.1,.15,.0005);tone(.001,.056,590,348,.165,.001,3.3);break;
     case 'uiDial':
       air(0,.019,2860,1.9,.15,.0005);tone(0,.027,1110,844,.19,.0006,3);break;
     case 'uiOpen':
       latch(0,.092);tone(.005,.119,395,778,.109,.002,3.1);air(.011,.123,1292,1.8,.047,.033);break;
     case 'uiClose':
       air(0,.054,1356,1.8,.10,.001);tone(0,.115,547,231,.141,.003,3);latch(.04,.063);break;
     case 'uiView':
       air(0,.055,1721,1.12,.089,.001);tone(0,.076,490,296,.104,.001);
       air(.008,.151,532,1.05,.099,.03);latch(.069,.062);break;
     case 'uiMap':
       latch(0,.106);tone(.006,.144,368,468,.148,.002);tone(.022,.122,1064,1001,.071,.002);break;
     case 'uiStart':
       latch(0,.132);tone(0,.152,227,86,.215,.002,3);air(.02,.222,931,1.12,.096,.045);
       tone(.042,.189,435,1037,.112,.028,3.5);break;
     case 'uiRaise':
       latch(0,.105);tone(.005,.126,664,1230,.139,.003,2.9);
       tone(.037,.196,1614,1490,.076,.0015,3.1);air(.023,.126,3264,1.6,.042);break;
     case 'uiHold':
       air(0,.039,2630,2.3,.14,.0008);tone(.002,.083,698,903,.175,.004,2.7);break;
     case 'uiNo':
       tone(0,.079,231,121,.195,.002,3);air(0,.067,708,2.3,.091);latch(.033,.059);break;
     case 'uiCall':
       latch(0,.094);tone(.008,.091,855,914,.115,.002,2.7);air(.012,.085,2780,3,.056);break;
     case 'bootStone':
       tone(.003,.108,163,81,.147,.003);air(.001,.079,381,.85,.12);air(.016,.089,1682,1.7,.059);break;
     case 'bootWood':
       tone(.002,.123,249,172,.16,.002);air(0,.067,735,1.9,.126);tone(.012,.077,499,355,.054);break;
     case 'bootMetal':
       tone(.001,.152,281,218,.128,.002);air(0,.071,1120,1.33,.112);tone(.006,.162,1496,1421,.05,.002);break;
     case 'bootSnow':
       tone(.003,.107,151,72,.117,.004);air(.002,.086,720,.78,.103);air(.014,.113,2390,1.3,.098,.015);break;
     case 'bootWet':
       tone(.004,.11,149,69,.125,.002);air(.002,.128,1140,.9,.136,.006);air(.033,.109,2307,1.7,.062);break;
     case 'pulsePop':
       body(0,.191,235);air(.005,.179,1104,1.35,.132);glass(.035,.091,1150);break;
     case 'pane':glass(.008,.109,1780);air(.009,.181,3910,1.2,.144);break;
     case 'metal':tone(.009,.18,783,595,.136,.002);tone(.012,.1,1823,1498,.09,.002);body(.005,.16,102);break;
     case 'chip':air(.007,.076,2030,1.4,.29);air(.051,.104,1367,1.2,.084);break;
     case 'barrier':body(0,.24,134);latch(.06,.13);latch(.18,.16);body(.24,.32,94);air(.043,.214,442,2,.15);break;
     case 'motor':tone(.01,.51,119,403,.141,.035);air(.05,.58,591,2,.132);tone(.23,.34,435,192,.074,.064);break;
     case 'hatch':latch(0,.13);latch(.055,.1);air(.022,.21,2057,1.9,.153);tone(.075,.15,529,238,.138);break;
     case 'hydrant':body(0,.12,161);air(.02,.85,1800,.67,.188,.13);air(.38,.63,1056,1.2,.137,.14);break;
     case 'emp':tone(.002,.22,125,872,.23,.045);tone(.16,.57,897,57,.19,.02);air(.14,.34,1461,2,.16);break;
     case 'searchlight':latch(.01,.2);tone(.04,.38,62,289,.18,.08);air(.08,.45,1646,1.75,.144,.04);break;
     case 'launch':body(0,.21,145);air(.03,.54,457,.97,.182,.04);tone(.08,.59,850,238,.075,.02);break;
     case 'flak':for(let i=0;i<4;i++){body(.09*i,.143,197);air(.09*i,.12,1076,2,.155)}break;
     case 'overload':tone(.004,.41,255,48,.237,.006);air(.005,.49,575,.75,.232);for(let i=0;i<7;i++)air(.064*i,.076,3121,2,.095);break;
     case 'injury':
       body(0,.3,85);air(.006,.25,243,.9,.23);latch(.022,.122);break;
     case 'incoming':
       air(0,.36,620,1.6,.141,.084);tone(.05,.34,243,756,.139,.08);break;
     case 'grid':
       latch(0,.172);air(.023,.353,1714,3,.126);tone(.02,.36,55,109,.19,.04);tone(.09,.43,143,129,.121,.07);break;
     case 'splash':air(.005,.161,820,.72,.22);tone(.026,.083,1190,1690,.071,.004);break;
     case 'pistol':
     case 'rifle':{
       const rifle=name==='rifle',power=rifle?.78:1;
       latch(0,.099*power);
       air(.003,.062,rifle?2110:1540,1.16,.32*power,.0008,4.6);
       air(.004,.143,rifle?780:538,.86,.21*power,.0017,3.6);
       body(.005,.35*power,rifle?211:168);
       tone(.004,.081,rifle?983:796,rifle?230:145,.124*power,.001,4.3);
       if(rifle){
         air(.018,.245,1855,2.7,.063,.029);
         tone(.024,.179,1330,817,.065,.005);
         tone(.031,.142,1867,1121,.037,.007);
       }
       // Slide returns after the pressure front. Pavement and facade reflections.
       latch(rifle?.061:.085,.095*power);
       air(.052,.26,468,.82,.094*power,.006);
       air(.094,.29,861,.97,.058*power,.011);
       break;
     }
     case 'bat':wash(0,.205,.178);tone(.009,.146,370,90,.147,.043,2.4);break;
     case 'hit':
       // Stagger the hit tick just behind the muzzle transient, even at point blank.
       air(.022,.066,2210,1.2,.228,.001);tone(.023,.071,1350,762,.217,.001,3.2);
       tone(.036,.074,363,190,.157);break;
     case 'armor':
       latch(.018,.173);air(.017,.102,681,1.8,.142);
       tone(.021,.194,795,748,.144);tone(.029,.12,1341,1168,.118);break;
     case 'kill':
       air(0,.135,1080,.78,.139);body(.002,.183);
       tone(.021,.132,492,776,.126);tone(.066,.21,1160,916,.086);break;
     case 'bind':
       air(0,.154,862,1.46,.172);tone(0,.19,806,224,.14);
       tone(.018,.224,1392,436,.072);latch(.062,.072);break;
     case 'shield':
       wash(0,.42,.106);tone(.016,.363,211,451,.124,.026,2.2);
       tone(.044,.359,485,894,.066,.06,2.5);break;
     case 'seed':
       tone(0,.19,255,759,.134,.008,2.9);tone(.061,.293,883,531,.074,.03);
       air(0,.331,868,1.4,.097,.039);break;
     case 'wind':
       wash(0,.49,.117);wash(.113,.344,.061);tone(.074,.347,385,86,.091,.07);break;
     case 'prime':
       // Two short radio chirps give the crew's advance cue its own cadence.
       for(const t of [0,.163]){
         tone(t,.097,974,1049,.166,.006,1.8);
         tone(t,.082,1463,1575,.059,.006,2.5);
         air(t,.065,1925,2.5,.049);
       }
       break;
     case 'ice':
       body(0,.238,203);air(.004,.263,1540,1.1,.175);
       tone(.007,.317,1420,283,.166,.004,3.7);
       tone(.009,.332,2072,354,.086,.004,4.6);wash(.04,.4,.114);break;
     case 'freeze':
       air(0,.123,2240,.95,.205,.001);body(.004,.178,222);
       glass(.003,.149,1031);glass(.153,.076,736);air(.01,.46,1450,1.2,.083);break;
     case 'charge':
       // Rises over the actual one-second charge. Leave a short gap for the beam attack.
       tone(0,.978,126,641,.089,.87,4);
       tone(.103,.862,269,1304,.055,.74,6);
       air(0,.97,447,1.8,.082,.79,5);
       air(.341,.608,1462,2.1,.049,.532,5);
       latch(.883,.107);break;
     case 'beam':
       body(.003,.32,189);air(0,.27,1240,.77,.218,.0017,3.7);
       tone(.003,.401,762,105,.205,.003,3.8);
       tone(.005,.355,1481,162,.095,.002,4.6);
       air(.03,.593,371,.88,.139,.08);air(.061,.594,1900,1.9,.057,.047);break;
     case 'combo':
       // Offset the reward so the beam and the fracture can be distinguished.
       glass(.082,.154,790);tone(.144,.392,434,851,.124,.014,3.2);
       tone(.167,.415,934,1679,.078,.017,3.8);wash(.098,.51,.091);break;
     case 'roll':wash(0,.297,.15);air(.088,.169,221,.79,.121);latch(.228,.066);break;
     case 'perfect':
       air(0,.127,1234,1.3,.155);tone(.018,.284,1260,314,.17);
       glass(.063,.103,1173);break;
     case 'jump':wash(0,.215,.109);tone(0,.118,122,211,.087,.009);break;
     case 'land':body(0,.185,130);air(.021,.126,723,.88,.089);latch(.051,.048);break;
     case 'switch':latch(0,.117);latch(.079,.092);air(.009,.148,591,.86,.081,.035);break;
     case 'breach':
       for(const t of [0,.215]){tone(t,.179,542,301,.162,.008,1.66);tone(t,.157,1087,631,.065,.008,2.5)}
       break;
     case 'boss':
       body(0,.201,110);tone(0,1.25,167,72,.121,.173,2.8);
       tone(.013,1.28,252,100,.083,.201,3.6);air(.047,1.32,270,2.1,.103,.218);break;
     case 'alarm':
       for(const t of [0,.15,.3]){tone(t,.109,577,731,.126,.006,1.22);tone(t,.093,1155,1471,.044,.006,1.5)}
       break;
     case 'drone':
       air(0,.283,549,2.3,.119,.051);tone(.005,.265,216,485,.084,.044,2.4);
       tone(.011,.303,423,914,.049,.061,2.9);break;
     case 'dash':wash(0,.42,.203);tone(.003,.292,139,429,.152,.069,2.2);latch(.086,.09);break;
     case 'break':
       body(0,.207,187);air(0,.105,1670,.91,.228);latch(.064,.141);
       glass(.018,.105,582);glass(.188,.053,931);break;
     case 'crash':
       body(0,.32,133);body(.144,.214,103);air(.004,.84,422,.72,.233,.045,3.7);
       air(.139,.653,1506,1,.127);glass(.086,.074,676);latch(.382,.095);break;
     case 'blackout':
       latch(0,.184);latch(.077,.123);air(.06,.32,376,.81,.119);
       tone(.033,.826,472,43,.142,.02,2.7);tone(.042,.696,955,91,.061,.012,4);break;
     case 'restore':
       latch(0,.153);tone(.025,.631,73,407,.132,.083,2.3);
       air(.045,.727,618,.92,.124,.145);glass(.289,.086,995);break;
     case 'win':
       body(0,.179);wash(.033,.77,.138);glass(.137,.119,736);glass(.279,.104,1033);
       tone(.079,.93,241,504,.109,.123,3.4);tone(.108,.869,488,997,.071,.134,3.1);break;
     case 'lose':
       body(0,.232,114);air(.056,.99,307,1.33,.132,.097);
       tone(.03,1.04,286,63,.151,.048,2.8);tone(.013,.893,422,86,.073,.044,3.1);break;
     default:return null;
   }
   const buffer=ctx.createBuffer(1,size,rate),out=buffer.getChannelData(0);
   for(const draw of parts)draw(out);
   for(let i=0;i<size;i++)out[i]=out[i]/Math.sqrt(1+out[i]*out[i]);
   return buffer;
 }

 // Quiet, independent swells on either side of the boulevard. Shared looping
 // noise with two incommensurate modulation rates avoids a repeating wave cue.
 function shore(){
   const sea=ctx.createBuffer(1,rate*3,rate),data=sea.getChannelData(0);
   for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
   for(const [offset,hz,pan,speed,amount] of [[0,205,-.58,.113,.049],[1.21,353,.66,.081,.031],[.51,1425,-.16,.154,.007]]){
     const noise=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),g=ctx.createGain();
     const tide=ctx.createOscillator(),depth=ctx.createGain();
     noise.buffer=sea;noise.loop=true;
     filter.type='lowpass';filter.frequency.value=hz;filter.Q.value=-1;
     g.gain.value=amount;tide.frequency.value=speed;depth.gain.value=amount*.48;
     tide.connect(depth);depth.connect(g.gain);
     noise.connect(filter);filter.connect(g);
     if(ctx.createStereoPanner){
       const p=ctx.createStereoPanner();p.pan.value=pan;g.connect(p);p.connect(action);
     }else g.connect(action);
     tide.start();noise.start(0,offset);
   }
 }
 function setup(){
   master=ctx.createGain();master.gain.value=level;
   // Pause only the battlefield bus. Menu sounds still pass through the same
   // volume, compressor and safety limiter, including in the settings sheet.
   world=ctx.createGain();world.gain.value=paused?0:1;world.connect(master);
   action=ctx.createGain();action.connect(world);
   const guard=ctx.createDynamicsCompressor();
   guard.threshold.value=-9;guard.knee.value=6;guard.ratio.value=9;
   guard.attack.value=.003;guard.release.value=.156;
   const rumble=ctx.createBiquadFilter();rumble.type='highpass';rumble.frequency.value=39;
   master.connect(rumble);rumble.connect(guard);
   // Reserve headroom when the last part breaks at the exact instant of a combo.
   if(ctx.createWaveShaper){
     const pad=ctx.createGain(),limit=ctx.createWaveShaper();
     pad.gain.value=.5;
     limit.curve=Float32Array.from({length:4097},(_,i)=>{
       const v=i/1024-2;
       return Math.abs(v)<.7?v:Math.sign(v)*(.7+.255*Math.tanh((Math.abs(v)-.7)/.255));
     });
     guard.connect(pad);pad.connect(limit);limit.connect(ctx.destination);
   }else guard.connect(ctx.destination);
   shore();
 }
 function unlock(interactive=false){
   if(disposed)return;
   try{
     if(!ctx){
       const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;
       if(!Audio)return;
       ctx=new Audio({latencyHint:'interactive'});
       setup();
     }
     if((!paused||interactive)&&ctx.state!=='running')return ctx.resume()?.catch(()=>{});
   }catch{dispose()}
 }
 function adjust(param,value,time,instant){
   if(instant)param.value=value;
   else if(Math.abs(value-param.value)>Math.max(.001,Math.abs(value)*.005))param.setTargetAtTime(value,time,.022);
 }
 function locate(v,instant=false){
   const {pos,gain,pan,filter,amount,important,confirm}=v;
   const x=pos.x-px,y=pos.y-py,z=pos.z-pz,d=Math.hypot(x,y,z);
   const scale=Math.max(2,d),side=(x*rightX+z*rightZ)/scale;
   const rear=Math.max(0,(z*rightX-x*rightZ)/scale);
   const attenuation=1/Math.sqrt(1+(Math.max(0,d-1.55)/6.1)**2);
   const floor=important?.58:confirm?.68:.062;
   const time=ctx.currentTime;
   adjust(gain.gain,amount*(floor+(1-floor)*attenuation),time,instant);
   if(pan)adjust(pan.pan,side*(confirm?.38:.86),time,instant);
   adjust(filter.frequency,Math.max(important?3400:1460,14200/(1+d*.078+rear*3.8)),time,instant);
 }
 function listen(position,yaw){
   if(disposed||!position)return;
   px=finite(position.x);py=finite(position.y);pz=finite(position.z);
   rightX=Math.cos(finite(yaw));rightZ=Math.sin(finite(yaw));
   for(const v of voices)if(v.pos)locate(v);
 }
 function duck(seconds){
   const t=ctx.currentTime,until=t+seconds;
   if(until<=quietUntil)return;
   quietUntil=until;
   const g=action.gain;
   g.cancelScheduledValues(t);
   g.setTargetAtTime(.39,t,.009);
   g.setTargetAtTime(1,until,.089);
 }
 function play(name,pos=null,strength=1){
   if(disposed||level<=0||!Number.isFinite(strength)||strength<=0||typeof name!=='string')return;
   const ui=name.startsWith('ui');
   if(ui)unlock(true);
   if(!ctx||(paused&&!ui))return;
   const now=ctx.currentTime,important=priority.has(name),confirm=detail.has(name);
   const key=name+(pos?'@':'');
   if(name==='switch'&&switchGuard!==null)return;
   const gap=ui?(name==='uiDial'?.09:0):important?.085:confirm?.045:.029;
   if(now-(last.get(key)??-1)<gap||!ui&&voices.size-uiVoices.size>=(important?38:27))return;
   let buffer=sounds.get(name);
   if(!buffer){
     buffer=bake(name);if(!buffer)return;
     sounds.set(name,buffer);
   }
   last.set(key,now);
   if(ui){
     // A selection already acknowledged here should not ALSO play the old
     // generic switch sound when its command executes during the same tap.
     clearTimeout(switchGuard);
     switchGuard=setTimeout(()=>{switchGuard=null},0);
     // Keep each new click responsive even during a burst of key presses.
     // Fade the oldest tail instead of discarding the newest command.
     if(uiVoices.size>=6){
       const old=uiVoices.values().next().value;
       old.gain.gain.setTargetAtTime(0,now,.002);
       old.source.stop(now+.012);
       uiVoices.delete(old);voices.delete(old);
     }
     if(paused)sleepAfterTail();
   }
   if(important)duck(priority.get(name));
   const source=ctx.createBufferSource(),gain=ctx.createGain();
   const v={source,gain,important,confirm,amount:clamp(strength,0,1.6)};
   source.buffer=buffer;
   if(!important)source.playbackRate.value=.962+Math.random()*.076;
   source.connect(gain);
   let output=gain;
   if(pos){
     v.pos={x:finite(pos.x),y:finite(pos.y),z:finite(pos.z)};
     v.filter=ctx.createBiquadFilter();v.filter.type='lowpass';v.filter.Q.value=-3;
     output.connect(v.filter);output=v.filter;
     if(ctx.createStereoPanner){v.pan=ctx.createStereoPanner();output.connect(v.pan);output=v.pan}
     locate(v,true);
   }else gain.gain.value=v.amount;
   output.connect(ui?master:important||confirm?world:action);
   voices.add(v);
   if(ui)uiVoices.add(v);
   source.onended=()=>{if(ui)uiVoices.delete(v);voices.delete(v);source.disconnect();output.disconnect()};
   source.start();
 }
 function volume(n){
   if(!Number.isFinite(n)||disposed)return;
   if(level===0&&n>0){
     // A fast mute/unmute pair straddles two different commands, even if
     // the browser has not yet dispatched the previous guard's timer.
     clearTimeout(switchGuard);switchGuard=null;
     last.delete('switch');last.delete('uiDial');
   }
   level=clamp(n,0,1);
   if(ctx)master.gain.setTargetAtTime(level,ctx.currentTime,.011);
 }
 function sleepAfterTail(){
   clearTimeout(sleepTimer);
   sleepTimer=setTimeout(()=>{if(paused&&ctx)ctx.suspend()?.catch(()=>{})},350);
 }
 function pause(flag){
   if(disposed||paused===!!flag)return;
   paused=!!flag;
   if(!ctx)return;
   clearTimeout(sleepTimer);
   world.gain.setTargetAtTime(paused?0:1,ctx.currentTime,.005);
   if(paused)sleepAfterTail();else unlock();
 }
 function dispose(){
   if(disposed)return;
   disposed=true;clearTimeout(sleepTimer);clearTimeout(switchGuard);
   uiVoices.clear();voices.clear();sounds.clear();last.clear();
   if(ctx){try{ctx.close()?.catch(()=>{})}catch{}ctx=null}
   master=world=action=null;
 }
 return {unlock,play,listen,pause,volume,dispose};
}
