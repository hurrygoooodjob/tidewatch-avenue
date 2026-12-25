// Generate a static, offline level picker from the same wall & furniture geometry as the game.
const fs=require('node:fs'),path=require('node:path'),T=require('./vendor/three.module.min.js');
const read=name=>fs.readFileSync(path.join(__dirname,'src',name+'.js'),'utf8');
const geometry=['height','routes','rooms','layout','venues','jump'].map(f=>read(f).split('function dressVenue')[0]).join('\n');
const districtSource=read('terrain').split('function sampleProfile')[0];
const {districts,rooms}=Function('T','const V=T.Vector3,clamp=T.MathUtils.clamp,dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);let episode=1;\n'+districtSource+'\n'+geometry+'\ninitRooms();return {districts,rooms:districts.slice(1).flatMap((_,i)=>decks(i+1).map(d=>d.room).filter(Boolean))}')(T);
const words=Object.fromEntries(('bar 吧台 booth 卡座 coffee 咖啡机 ticket 售票亭 popcorn 爆米花机 projector 放映机 seats 观众席 bell 桌铃 luggage 行李架 bed 床 palm 棕榈盆栽 brush 洗车刷 drum 油桶 tools 工具架 sofa 沙发 piano 钢琴 archive 书柜 guitar 吉他 tires 轮胎 gear 齿轮 clock 钟面 pump 加油泵 cable 缆车 turnstile 闸机 winch 卷扬机 signals 信号灯 meter 仪表台 helm 舵轮 chart 图台 bench 工作台 console 控制台 boat 帆船 oars 船桨 radio 电台 tea 茶桌 scroll 卷轴 sutra 经卷 incense 香炉 gong 铜锣 zither 古琴 bamboo 翠竹 lantern 灯笼 mold 铸模 ingot 金属锭 benchpress 压机 furnace 熔炉 crucible 坩埚 valve 阀门 turbine 涡轮 cryo 冷冻舱 crates 货箱 crane 吊机 fish 鱼摊 dynamo 发电机 beacon 灯塔灯具 medic 医疗箱 skis 雪板 stove 暖炉 weather 测风仪 radar 雷达 aircraft 飞机 rotor 旋翼 coil 线圈 garden 种植架 portal 跃迁环 planet 星球仪 telescope 望远镜').match(/[a-z]+ [^ ]+/g).map(p=>p.split(' ')));
function building(r){
 const {w,d,W,D}=r;
 const link='index.html?wave='+w+'&amp;building='+(d.id+1)+'&amp;room=';
 function level({i,title}){
   const fixed=n=>Number(n.toFixed(3));
   const rect=(x,y,a,b,c)=>'<rect x="'+fixed(x)+'" y="'+fixed(y)+'" width="'+fixed(a)+'" height="'+fixed(b)+'" fill="'+c+'"/>';
   let map=rect(-W/2,-D/2,W,D,'#192e40');
   for(const s of r.solids){
     if(s.level!==i||!['partition','fitting','wall'].includes(s.part)||s.b>r.levels[i]+1.68||s.t<r.levels[i]+.67&&s.part==='wall')continue;
     map+=rect(s.u0,s.v0,s.u1-s.u0,s.v1-s.v0,s.part==='wall'?'#fcdeb4':s.part==='partition'?'#b48a65':'#6695ae');
   }
   for(const f of r.flights)if(f.i<=i){
     const col=f.i===i?'#ffbf5c':'#96a2b4';
     for(let j=0;j<8;j++)map+=rect(f.u-.42*r.sw,-r.run+j*r.run/4,.84*r.sw,r.run/7,col);
     map+='<path fill="'+col+'" transform="translate('+f.u+' '+(f.i===i?f.from:f.to)+') scale(1 '+Math.sign(f.i===i?f.from:f.to)+')" d="M-.22 .53 L0 .22 L.22 .53Z"/>';
   }
   if(!i)for(const side of [-1,1])map+=rect(-r.door,side*D/2-.08,r.door*2,.16,side>0?'#55f3c6':'#ff8959');
   for(const f of r.windows.filter(f=>f.i===i)){
     const s=f.face==='front'||f.face==='right'?1:-1;
     map+=['left','right'].includes(f.face)?rect(s*W/2-.049,-f.half,.098,2*f.half,'#69d6ff'):rect(-f.half,s*D/2-.049,2*f.half,.098,'#69d6ff');
   }
   const pieces=Array.from(new Set(r.furnishings.filter(p=>p.i===i).map(p=>words[p.type]||p.type))).join(' · ');
   return '<a class="plan" href="'+link+(i?'window':'hall')+'" aria-label="进入'+d.name+title+'"><div><b>'+(i+1)+'F</b> '+title+' <em>↗</em></div><svg aria-hidden="true" viewBox="'+[-W/2-.32,-D/2-.32,W+.64,D+.64].map(fixed).join(' ')+'">'+map+'</svg><small>'+pieces+'</small></a>';
 }
 return '<article data-wave="'+w+'" data-n="'+r.rooms.length+'"><header><strong>'+d.name+'</strong><a href="'+link+'entry">门前 ↗</a></header><section>'+r.rooms.map(level).join('')+'</section></article>';
}
const cards=rooms.map(building);
const nav=districts.slice(1).map((d,i)=>'<button aria-pressed="false" data-w="'+(i+1)+'">0'+(i+1)+' '+d.name+'</button>').join('');
const html=`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>潮汐大道 · 楼层图</title>
<style>
*{box-sizing:border-box}body{margin:auto;padding:24px max(18px,3vw);max-width:1660px;font:16px/1.55 system-ui,sans-serif;color:#ffe3b3;background:#0e1322}h1{font-size:26px;letter-spacing:2px;margin:0}header,nav,aside{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px}nav,aside{justify-content:flex-start}nav{margin:22px 0 14px}aside{font-size:14px;color:#c9d1dd;gap:6px 16px;margin-bottom:20px}small{display:block;color:#b6c7d5;font-size:13px}button,a{font:inherit;color:inherit;cursor:pointer;text-decoration:none}button{background:#192539;border:1px solid #786245;padding:6px 11px;border-radius:2px;font-size:15px}button[aria-pressed=true],button:hover{color:#9dffec;background:#133e46;border-color:#67ddc8}a{color:#9ce3da;font-size:14px}a:hover{color:white}label{margin-left:auto;cursor:pointer;color:#ffe4b9}input{accent-color:#64e7c8}
main{display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(min(318px,100%),1fr))}article{background:#191e2e;border:1px solid #806747}article header{padding:10px 15px;border-bottom:1px solid #584732}strong{font-size:18px}section{display:flex}a.plan{flex:1;min-width:0;display:block;color:#eed5ad;padding:12px;text-align:center;font-size:15px}a.plan+a{border-left:1px solid #394156}a.plan:hover{background:#1f3444;color:white;outline:1px solid #68ddc6}em,b{color:#80ead6;font-size:14px;font-style:normal}svg{display:block;margin:12px auto;width:100%;height:174px}output{color:#9af7da}footer{margin-top:26px;color:#acbacc;font-size:14px}
</style>
<header><h1>潮汐大道　/　楼层图</h1><output></output></header>
<nav>${nav}</nav>
<aside><span style="color:#55f3c6">━ 前门</span><span style="color:#ff8959">━ 后门</span><span style="color:#69d6ff">━ 窗户</span><span style="color:#ffbf5c">▤ 上行楼梯</span><span style="color:#a1aebe">▤ 下行楼梯</span><span style="color:#87b6cf">■ 家具</span><label><input type="checkbox"> 只看双层楼</label></aside>
<main>${cards.join('')}</main>
<footer>点楼层进入房间，点门前从街道出发。按 Y 练习包抄，二楼窗边出现提示后按空格翻窗。地图按各楼比例缩放，图下方朝向前门。</footer>
<script>
const buttons=[...document.querySelectorAll('button')],filter=document.querySelector('input');
function render(){
 const p=new URLSearchParams(location.hash.slice(1)),w=Math.max(1,Math.min(8,parseInt(p.get('wave'))||1));filter.checked=p.has('upper');
 let count=0;
 for(const button of buttons)button.setAttribute('aria-pressed',+button.dataset.w===w);
 for(const item of document.querySelectorAll('article')){
   item.hidden=+item.dataset.wave!==w||(filter.checked&&item.dataset.n!=='2');if(!item.hidden)count++;
 }
 document.querySelector('output').textContent='本关 '+count+' 栋　·　点楼层直接试玩';
}
const change=w=>location.hash='wave='+w+(filter.checked?'&upper':'');
for(const button of buttons)button.onclick=()=>change(button.dataset.w);
filter.onchange=()=>change(document.querySelector('[aria-pressed=true]').dataset.w);
window.onhashchange=render;render();
</script></html>`;
fs.writeFileSync(path.join(__dirname,'楼层图.html'),html);
console.log(cards.length+' buildings');
