// Party slots are stable. The combat kit retains its index from the wetland build.
const chosen=[0,1,3];
function chooseTeam(){
 if(g.running)return;
 clearShot();drill=null;previewWide=true;previewOrbit=0;hoverRoof=null;active=0;drag=null;g.combos=0;
 document.body.classList.remove('training');
 g.gold=Math.max(chapter().gold,checkpoint?.gold||0);
 team=roster.map((h,i)=>{
   h.id=i;h.floor=0;
   h.p.copy(spawnPoint(i));bound(h.p);h.home.copy(h.p);
   h.hp=h.max;h.dead=0;h.skill='';h.ranks=chapter().ranks.map((base,j)=>Math.max(base,checkpoint?.ranks?.[i]?.[j]||0));h.shotPulse=0;
   h.dir=Math.atan2(-h.p.x,h.p.z+6.35);
   return h;
 });
 for(const key in held)held[key]=false;
 active=checkpoint?.active||0;drawTeam();setupBar(active);practice();center();render(g.t,0);overlay();
}
function regroup(){
 if(g.running||paused||exitPractice())return;
 syncPerchLink(null);chooseTeam();leaveAtlas();render(g.t,0);overlay();
}
function bootSquad(){
 byId('reform').onclick=regroup;
 newSession(episode);
}
