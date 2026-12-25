// The eight dioramas share one strip of raw noise. Short, slow control
// signals drive the filters, passing sounds and weather on the audio clock.
// Neither the game loop nor a timer has to schedule individual raindrops.
function makeDistrictAir(ctx,destination){
 const tau=2*Math.PI,sr=ctx.sampleRate;
 const raw=ctx.createBuffer(1,Math.ceil(sr*2.71),sr),samples=raw.getChannelData(0);
 let seed=7919;
 for(let i=0;i<samples.length;i++){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   samples[i]=seed/2147483648-1;
 }
 const graphs=new Set();
 let current=null,closed=false;
 const swell=(t,start,span)=>t>start&&t<start+span?Math.sin(Math.PI*(t-start)/span)**2:0;
 const decay=(t,fall,attack=.012)=>t<0?0:Math.min(1,t/attack)*Math.exp(-t/fall);
 function set(wave,elapsedSeconds=0){
   if(closed||current?.wave===wave||!Number.isInteger(wave)||wave<1||wave>8)return;
   const now=ctx.currentTime,clock=Number.isFinite(elapsedSeconds)?Math.max(0,elapsedSeconds):0;
   if(current){
     current.bus.gain.setTargetAtTime(0,now,.046);
     for(const src of current.sources)src.stop(now+.29);
   }
   const bus=ctx.createGain(),sources=[];
   const graph={wave,bus,sources};
   graphs.add(graph);current=graph;
   bus.gain.value=0;bus.gain.setTargetAtTime(1,now,.077);bus.connect(destination);
   let tap=0;
   function begin(src,offset=0){
     sources.push(src);src.start(now,offset);
   }
   // About 100 control samples per second for slow envelopes. Their playback
   // rate gives the exact period, even when the game clock is already running.
   function curve(param,period,fn,hz=100){
     const n=Math.round(period*hz),buffer=ctx.createBuffer(1,n,8000);
     const data=buffer.getChannelData(0);
     for(let i=0;i<n;i++)data[i]=fn(period*i/n);
     const src=ctx.createBufferSource();src.buffer=buffer;src.loop=true;
     src.playbackRate.value=buffer.duration/period;
     param.value=0;src.connect(param);begin(src,(clock%period)*src.playbackRate.value);
   }
   function emit(input,pan,gain,period,shape,hz){
     const amp=ctx.createGain();input.connect(amp);
     if(shape)curve(amp.gain,period,t=>gain*shape(t),hz);
     else amp.gain.value=gain;
     if(ctx.createStereoPanner&&pan!==0){
       const stereo=ctx.createStereoPanner();
       if(typeof pan==='function')curve(stereo.pan,period,pan,32);
       else stereo.pan.value=pan;
       amp.connect(stereo);stereo.connect(bus);
     }else amp.connect(bus);
   }
   // Unit white noise has variance 1/3. Compensate the bandpass energy so
   // moving a layer from low surf to fine rain doesn't change its loudness.
   function band(freq,q,pan,rms,period,shape,hz){
     const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter();
     const alpha=Math.sin(tau*freq/sr)/(2*q);
     filter.type='bandpass';filter.frequency.value=freq;filter.Q.value=q;
     src.buffer=raw;src.loop=true;src.loopEnd=2.7-.103*tap;
     src.connect(filter);
     emit(filter,pan,rms*Math.sqrt(3*(1+alpha)/alpha),period,shape,hz);
     begin(src,++tap*.263%src.loopEnd);
     return filter;
   }
   function motor(freq,pan,peak,period,shape,hz){
     const rotor=ctx.createOscillator();rotor.frequency.value=freq;
     emit(rotor,pan,peak,period,shape,hz);
     sources.push(rotor);rotor.start(now);
     return rotor;
   }
   // Opposite, decorrelated sides with different swell periods. Keep space
   // between them for the close, dry sound of the player's own weapon.
   function bed(freq,q,rms,depth,period){
     for(const side of [-1,1]){
       const p=period+side*.94;
       band(freq*(1+side*.115),q,side*.78,rms,p,t=>{
         const a=tau*t/p;
         return 1+depth*(.69*Math.sin(a*2+side)+.31*Math.sin(a*5));
       });
     }
   }
   switch(wave){
     case 1:{ // Wet pavement, distant tyre spray and the 17-second elevated tram.
       bed(260,.74,.018,.41,12.4);
       band(1530,.85,.45,.013,8.8,t=>.29+.73*swell(t,.45,3.7)+.3*swell(t,5.4,3));
       const pass=t=>swell(t,.16,6.2),pan=t=>.86*Math.sin(tau*(t-3.23)/17);
       band(123,2.5,pan,.032,17,pass);
       band(690,3.2,pan,.028,17,t=>pass(t)*(.17+decay(t%.63,.106)+.78*decay(t%.63-.16,.073)));
       // The leading bogie squeals on the curve, then recedes.
       const rail=band(1310,46,pan,.014,17,t=>swell(t,.88,1.32)+.4*swell(t,2.3,1.11));
       curve(rail.frequency,17,t=>1030+268*swell(t,.63,3.47)+7*Math.sin(tau*98*t/17),91);
       break;
     }
     case 2:{ // Spindrift and resonant, wind-loaded bridge stays.
       bed(388,1.14,.019,.64,10.9);
       band(147,.89,-.3,.012);
       const creak=t=>swell(t,.74,.47)+.45*swell(t,1.34,.24)+.68*swell(t,7.4,.49);
       const cable=band(289,39,-.73,.044,13.4,creak);
       curve(cable.frequency,13.4,t=>247+97*creak(t)+5*Math.sin(tau*7.2*t));
       const stay=band(563,44,.44,.023,11.9,t=>swell(t,.05,5.9)+.66*swell(t,7.7,3.9));
       curve(stay.frequency,11.9,t=>522+98*swell(t,.05,5.95)+64*swell(t,7.68,4.12));
       band(2240,.9,-.66,.009,7.3,t=>.33+.67*swell(t,1.4,4.1));
       break;
     }
     case 3:{ // Fine courtyard rain, runoff and drops hitting two tiled eaves.
       bed(1640,.94,.011,.38,12.7);
       band(394,.87,0,.014);
       // Two brief, irregular bird calls above the courtyard rain.
       const bird=t=>swell(t,.86,.174)+.87*swell(t,1.082,.123)+.61*swell(t,4.12,.197)+.37*swell(t,4.48,.087);
       const birdVoice=motor(2000,-.51,.046,15.1,bird,330);
       curve(birdVoice.frequency,15.1,t=>2350+1160*bird(t+.031)+144*Math.sin(tau*12*t),330);
       for(const side of [-1,1]){
         const p=side<0?6.23:8.69;
         const times=side<0?[.36,1.63,1.82,3.24,5.43]:[.84,2.59,4.11,4.46,5.07,7.7];
         const drip=t=>{let a=0;for(const at of times)a+=decay(t-at,.043,.004);return a};
         const drop=motor(840,side*.65,.066,p,drip,360);
         curve(drop.frequency,p,t=>872+side*168+116*Math.sin(tau*t*3/p)-393*drip(t),360);
         band(2583,1.36,side*.71,.018,p,drip,360);
       }
       break;
     }
     case 4:{ // The furnace breathes behind a pneumatic vent and distant forge.
       bed(159,.78,.022,.47,9.27);
       band(928,.9,.51,.017,7.83,t=>.49+.76*swell(t,.51,1.22)+.66*swell(t,3.85,2.7));
       const hammer=(t,d)=>decay(t-.88,d)+.78*decay(t-1.38,d)+.86*decay(t-4.91,d)+.61*decay(t-8.67,d);
       band(214,1.2,-.46,.035,10.9,t=>hammer(t,.16));
       band(1236,4.3,-.46,.018,10.9,t=>hammer(t,.071));
       motor(422,-.27,.041,10.9,t=>hammer(t-.04,.34));
       motor(1084,-.42,.025,10.9,t=>hammer(t-.018,.192));
       band(2910,1.7,-.56,.028,10.9,t=>hammer(t,.052),240);
       break;
     }
     case 5:{ // Breakwater wash, receding foam and a low foghorn across the bay.
       bed(237,.71,.018,.84,14.71);
       band(1190,.85,-.35,.016,8.6,t=>.24+.78*swell(t,.14,3.45)+.63*swell(t,4.66,3.9));
       const horn=t=>swell(t,.7,2.91)+.56*swell(t,4.3,1.72);
       motor(146.8,.32,.044,18.84,horn);
       motor(295.4,.23,.019,18.84,horn);
       const gull=t=>swell(t,.29,.52)+.6*swell(t,1.11,.411)+.48*swell(t,8.7,.67);
       const call=band(1150,61,-.68,.026,16.1,gull,158);
       curve(call.frequency,16.1,t=>851+575*gull(t+.105)+28*Math.sin(tau*8*t),235);
       break;
     }
     case 6:{ // Blowing powder, crosswinds and a departing turbine.
       bed(486,2.15,.015,.82,9.88);
       band(1740,1.27,-.42,.012,8.7,t=>.34+.8*swell(t,.3,2.85)+.62*swell(t,4.16,3.91));
       const fly=t=>swell(t,0,8.44),pan=t=>.86*Math.cos(tau*t/16.9);
       band(121,.86,pan,.043,16.9,fly);
       const engine=band(824,34,pan,.021,16.9,fly);
       const turbine=motor(188,pan,.038,16.9,fly);
       const speed=t=>1-.27*Math.tanh((t-3.93)*1.92);
       curve(engine.frequency,16.9,t=>753*speed(t));
       curve(turbine.frequency,16.9,t=>201*speed(t));
       break;
     }
     case 7:{ // Two banks of rushing water. Thunder follows each distant flash by .45 s.
       bed(311,.71,.019,.35,11.66);
       band(2160,.74,.15,.012);
       const rumble=t=>decay(t,.92,.06)+.56*decay(t-.33,.74,.093)+.35*decay(t-.94,.8,.16);
       const pan=t=>.55*Math.cos(tau*(t-2.1)/12.6);
       band(96,1.3,pan,.057,12.6,t=>rumble((t+10.5)%12.6)+.82*rumble((t+4.2)%12.6));
       band(504,1.1,pan,.033,12.6,t=>decay((t+10.5)%6.3,.243,.018));
       band(859,1.7,pan,.038,12.6,t=>decay((t+10.5)%6.3,.063,.004)+.48*decay((t+10.33)%6.3,.073),340);
       break;
     }
     case 8:{ // Orbital ventilation, slowly beating rotors and cycling airlocks.
       bed(197,2.11,.016,.32,17.13);
       motor(94.4,-.21,.019);
       motor(95.19,.33,.017,12.27,t=>.79+.17*Math.sin(tau*t/12.27));
       band(532,8.2,.21,.011,9.18,t=>.52+.63*swell(t,.47,5.3));
       band(1625,1.3,-.52,.021,10.42,t=>.12+decay(t-1.25,.69,.063)+.86*decay(t-6.3,.41,.095));
       const servo=t=>swell(t,.56,.73)+swell(t,5.67,.63);
       const actuator=band(563,24,-.55,.028,10.42,servo);
       curve(actuator.frequency,10.42,t=>265+244*servo(t+.13));
       band(239,1.29,-.52,.056,10.42,t=>decay(t-1.19,.093)+decay(t-6.26,.089));
       break;
     }
   }
   sources[0].onended=()=>{bus.disconnect();graphs.delete(graph)};
 }
 function dispose(){
   if(closed)return;
   closed=true;
   for(const graph of graphs){
     graph.bus.disconnect();
     for(const src of graph.sources){src.onended=null;src.stop()}
   }
   graphs.clear();current=null;
 }
 return {set,dispose};
}
