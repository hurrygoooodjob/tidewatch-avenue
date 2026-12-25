function shoulderBlocked(p){
 if(p.z< -23||p.z>30||Math.abs(p.x)>26||p.y<surfaceY(p.x,p.z)+.23)return true;
 return middleWave()&&Math.abs(p.z-postZ[episode])<1&&Math.abs(Math.abs(p.x)-3.08)<.95&&p.y<3.52;
}
function bound(v,origin=null){
 v.x=clamp(v.x,-25,25);v.z=clamp(v.z,-22,29);
 function avoid(x,z,r){
   let dx=v.x-x,dz=v.z-z;
   if(dx*dx+dz*dz>=r*r)return;
   if(!dx&&!dz){dx=origin?.x-x||0;dz=origin?.z-z||-1}
   const u=r/Math.hypot(dx,dz);
   v.x=x+u*dx;v.z=z+u*dz;
 }
 if(v.y<1.1)avoid(0,8,2.02);
 if(middleWave()&&v.y<2.7)avoid(v.x<0?-3.08:3.08,postZ[episode],.8);
 return v;
}
// Resolve against the face just crossed. Moving tangentially along a wall
// must still be possible, including while rolling into an inside corner.
function wallSlide(p,old){
 for(const d of decks()){
   if(p.y>=d.h-.105||p.x<d.x0-.19||p.x>d.x1+.19||p.z<d.z0-.19||p.z>d.z1+.19)continue;
   if(old.x<d.x0)p.x=d.x0-.191;
   else if(old.x>d.x1)p.x=d.x1+.191;
   else if(old.z<d.z0)p.z=d.z0-.191;
   else if(old.z>d.z1)p.z=d.z1+.191;
   else p.y=d.h;
 }
}
