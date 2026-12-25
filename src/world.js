function buildRelay(scene,glow){
 const T=THREE,pi=Math.PI;
const stone=new T.BoxGeometry(),shard=new T.OctahedronGeometry();
function part(root,x,y,z,w,h,d,c,lit=false,geo=stone){
 const mat=lit?new T.MeshBasicMaterial({color:c}):new T.MeshPhongMaterial({color:c,flatShading:true,shininess:15});
 const m=new T.Mesh(geo,mat);m.castShadow=!lit;m.receiveShadow=!lit;m.position.set(x,y,z);m.scale.set(w,h,d);root.add(m);return m;
}
const post=new T.Group();scene.add(post);post.position.z=8;
for(const [r,h,y,col] of [[1.93,.32,.16,0x23233c],[1.59,.18,.38,0x3caaac],[1.39,.44,.63,0x20314a],[.95,.28,.86,0xc9d9ed]])
 part(post,0,y,0,1,1,1,col,false,new T.CylinderGeometry(r*.94,r,h,8));
for(let i=0;i<4;i++){
 const a=i*pi/2+.79,x=Math.cos(a)*.89,z=Math.sin(a)*.89;
 part(post,x,1.39,z,.32,1.79,.32,0x2a3151).rotation.y=-a;
 part(post,x,2.31,z,.3,.12,.3,0x81ffee,true);
}
const core=part(post,0,2,0,.78,1.32,.78,0x55fffd,true,shard);glow(post,0,2,0,0x1df5ff,5,.81);

 return {post,tower:new T.Vector3(0,2,8),update(t){core.rotation.y=t;core.position.y=2+.08*Math.sin(2*t)}};
}