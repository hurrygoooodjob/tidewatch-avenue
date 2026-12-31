// UI state is independent from the camera and the physics simulation.
// Buttons keep their original handlers in every layout, including touch.
let menuOpen=false,quietMode=false,helpPage='moves',shownTip=null;
let lastScreen='',welcomeEnd=0;
const touchScreen=matchMedia('(pointer:coarse)');
const onDrill=()=>!!(drill||dodgePractice);
function setMenu(open){
 menuOpen=!!open&&!g.running&&!paused&&!topView&&!onDrill();
 if(menuOpen){clearInputs();if(quietMode)setQuiet(false)}
 document.body.classList.toggle('menuOpen',menuOpen);
 byId('brand').setAttribute('aria-expanded',String(menuOpen));
 if(menuOpen)byId('planner').scrollTop=0;
 hideFieldTip();
}
function setQuiet(on){
 if(on&&menuOpen)setMenu(false);
 quietMode=on;
 document.body.classList.toggle('quiet',on);
 byId('quiet').setAttribute('aria-pressed',String(on));
 const msg=on?'显示界面':'精简界面';
 byId('quiet').title=msg+' (N)';
 byId('quiet').setAttribute('aria-label',msg);
 hideFieldTip();
}
// Match the DOM plates on the independent marker canvas.
const solidPlates=matchMedia('(prefers-reduced-transparency:reduce)');
function mapPlate(x,y,w,h){
 ctx.save();
 const fill=ctx.createLinearGradient(x,y,x+w,y+h);
 fill.addColorStop(0,'#1a344ab0');fill.addColorStop(1,'#061425a4');
 ctx.fillStyle=solidPlates.matches?'#0b1627f7':fill;
 ctx.shadowColor='#03091c60';ctx.shadowBlur=9;ctx.shadowOffsetY=4;
 ctx.beginPath();
 if(ctx.roundRect)ctx.roundRect(x+.5,y+.5,w-1,h-1,5);
 else ctx.rect(x+.5,y+.5,w-1,h-1);
 ctx.fill();ctx.shadowColor='transparent';ctx.strokeStyle='#ffeac369';ctx.lineWidth=1;ctx.stroke();
 ctx.restore();
}
function radarBox(indoor){
 if(topView||inAtlas()||paused||quietMode||menuOpen||onDrill()||g.ending||(!phoneMode&&height<334))return null;
 // A single corner is shared by the outdoor radar and the floor plan.
 const h=player();
 if(indoor!==!!(!h.jump&&roomAt(h.p)))return null;
 if(phoneMode)return phoneRadar();
 const small=width<720||height<545;
 const s=small?Math.min(90,Math.max(72,Math.round(width*.21))):Math.min(120,Math.round(width*.118));
 const margin=small?10:Math.max(14,Math.min(23,width*.016));
 const lower=!eye&&width<=700&&height>480;
 return {s,x:width-s-margin,y:lower?92:small?54:margin+46};
}
function hideFieldTip(){
 byId('fieldTip').hidden=true;shownTip=null;
}
function describeSkill(el){
 const j=[...byId('skills').children].indexOf(el);
 if(j<0)return;
 const h=player(),level=h.ranks[j]+1;
 const fee=level>=4?'已满级':'U + '+skillKey(j)+' 升级 · '+level*6+' 金币';
 const msg=byId('fieldTip');
 msg.innerHTML='<b>'+kitNames[h.job][j+1]+'　'+level+' 级</b><span>'+descriptions[h.job][j]+'</span><small>'+fee+'</small>';
 shownTip=el;msg.hidden=false;
}
function paintHelp(){
 const role=player().job,keys=walking();
 for(const b of byId('helpTabs').children)b.setAttribute('aria-pressed',String(b.dataset.page===helpPage));
 const prefs=helpPage==='prefs';
 byId('tweak').hidden=!prefs;
 byId('mix').hidden=!prefs||configOpen||!!g.end;
 byId('help').hidden=prefs;
 if(prefs)return;
 const line=(key,title)=>'<p><b>'+key+'</b><span>'+title+'</span></p>';
 byId('help').scrollTop=0;
 const localHint={
   2:'看黄线，冲刺时升闸可把疾轮弹回后车。提前升闸只能截停。',
   3:'击破水幕封住的蓝色卵舱可引水封住下一只。趁紫条未满，贴近挥击也能单独封舱。',
   4:'侧击或登高可绕过正盾。正面射到盾甲烧红，或等两盾并场，再放脉冲。',
   6:'屋顶射中蓄力炮手可停炮。地面等炮弹升空再拦截，能反击炮位。',
   7:'打掉链核可反噬护卫，变金时效果更强。高压过载能同时切断所有修复链。'
 }[episode];
 const advice=localHint?line((phoneMode?'':'X · ')+chapter().tool,localHint):'';
 if(phoneMode){
   const castHelp=pressCast?'轻点立即施放':'按住拖动预瞄，松手施放，滑到「取消」再松手可撤回';
   byId('help').innerHTML=helpPage==='kit'?
     '<h2>'+kitNames[role][0]+'　·　角色技能</h2>'+
     descriptions[role].map((d,i)=>line(kitNames[role][i+1],d)).join('')+
     line('协同集火','亲手命中后队友伤害提高 25%，母机本体除外')+
     line('金币旁的 ＋','点一下，再点亮起的技能升级。点空白处退出')+
     line('精准闪避','在提示变金的 0.24 秒内闪避，反击伤害提高 50%'):
     advice+line('移动摇杆','轻推慢走，推远加速，松手停下')+
     line('右侧滑动','环顾四周，点「对敌」找目标')+
     line('射击 / 近战','按住连续攻击，同时拖动可跟枪')+
     line('四个技能',castHelp)+
     line('跳跃 / 闪避','靠窗跳出，推摇杆指定闪避方向')+
     line('队员 / 冰援','点头像切人，点冰援请求冷冻弹')+
     line('俯瞰 / 视角','按住右上小地图俯瞰，点相机切换视角')+
     line('技能升级','点金币旁的 ＋，再点技能')+
     line('按键布局','在触控设置中拖动按键、调整大小与不透明度');
   return;
 }
 const help=keys?line('W A S D','跟随视角移动，松开停止')+line('移动鼠标','人物和视角一起转向，按住 Alt 操作界面')+line('右键','选中准星下的敌人，对空处按右键取消')+line('左键 / I','按住连续攻击，移动鼠标跟枪'):line('方向键 / 右键点地','移动，右键点敌人追击')+line('左键','按住攻击并拖动转向');
 byId('help').innerHTML=helpPage==='kit'?
  '<h2>'+kitNames[role][0]+'　'+(pressCast?'按下施法':keys?'按住预瞄，松开施法，B 取消':'按住预瞄，松开施法，右键取消')+'</h2>'+
  descriptions[role].map((d,i)=>line(skillKey(i)+'　'+kitNames[role][i+1],d)).join('')+
  line('协同集火','亲手命中后，敌人血条两端亮起青光，队友对它的伤害提高 25%。母机本体除外')+
  line('U + 技能键','消耗金币升级，也可以点击技能上的加号')+
  line('G / X','请求冷冻弹 / 启动'+chapter().tool)+
  line('C / 鼠标中键','受击前 0.24 秒内翻滚，伤害提高 50%，持续 2.5 秒')+
  line('空中',role>=2?'攻击触发落地重击，冷却 2.4 秒':'可以施法，光束蓄力时方向锁定'):
  advice+help+line('V','切换第一人称和第三人称')+line('Z','第三人称下切换人物位置（左、中、右）')+
  line('1 2 3 / F',keys?'切换队员 / 优先对准选中目标':'切换队员 / 对准可见敌人')+
  line('空格 / J / C','跳跃或翻窗 / 跳到推荐屋顶 / 翻滚')+line('L / K','上楼 / 下楼或出门，移动可中断')+
  line('Tab / N / M','按住俯瞰 / 精简界面 / 静音')+line('O / B','战前选关与部署 / 归位或退出练习')+
  line('T / H / Y','冰光练习 / 闪避练习 / 楼内包抄')+line('Enter / Esc','开始战斗 / 暂停或返回');
}
function initUI(){
 const bind=(id,fn)=>byId(id).addEventListener('click',fn);
 bind('brand',()=>setMenu(!menuOpen));
 bind('dismiss',()=>setMenu(false));
 bind('quiet',()=>setQuiet(!quietMode));
 bind('leavePractice',()=>exitPractice());
 bind('againPractice',()=>retryPractice());
 bind('helpTabs',e=>{
   const page=e.target.closest('button')?.dataset.page;
   if(page){helpPage=page;paintHelp()}
 });
 bind('planner',e=>{if(e.target.closest('button'))setMenu(false)});
 document.addEventListener('pointerdown',e=>{
   if(!menuOpen||e.target.closest('#brand,#planner'))return;
   setMenu(false);
   if(e.target===canvas){e.preventDefault();e.stopPropagation()}
 },true);
 document.addEventListener('keydown',e=>{
   if(e.isComposing||e.metaKey||e.altKey||e.ctrlKey)return;
   if(paused){
     if(e.code==='Tab'){
       const items=[...byId('sheet').querySelectorAll('button,input,select')].filter(el=>!el.disabled&&el.getClientRects().length);
       if(!items.length)return;
       const i=items.indexOf(document.activeElement);
       if(i<0||(!e.shiftKey&&i===items.length-1)||(e.shiftKey&&i===0)){
         e.preventDefault();(e.shiftKey?items.at(-1):items[0]).focus()
       }
     }
     return;
   }
   if(menuOpen&&e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();setMenu(false);return}
   if(e.code==='KeyN'||e.code==='KeyO'){
     e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;
     if(e.code==='KeyN')setQuiet(!quietMode);
     else if(!g.running&&!onDrill())setMenu(!menuOpen);
     return;
   }
   if(menuOpen&&!e.repeat)setMenu(false);
   if(!inAtlas()&&['KeyW','KeyA','KeyS','KeyD','ArrowLeft','ArrowRight','KeyI','KeyL'].includes(e.code))welcomeEnd=0;
   hideFieldTip();
 },true);
 byId('skills').addEventListener('pointerover',e=>{
   const el=e.target.closest('button');
   if(el&&e.pointerType==='mouse'&&!document.pointerLockElement&&!primed)describeSkill(el);
 });
 for(const ev of ['pointerout','pointerdown'])byId('skills').addEventListener(ev,hideFieldTip);
 window.addEventListener('blur',()=>{setMenu(false);hideFieldTip()});
}
function syncUI(){
 const bird=inAtlas(),training=onDrill(),playing=g.running;
 const screen=episode+'-'+(playing?'battle':training?'practice':bird?'map':'walk');
 if(screen!==lastScreen){
   setMenu(false);lastScreen=screen;
   welcomeEnd=g.t+4.2;
   helpPage='moves';
   setText(byId('brief'),'强度 '+episode+'/8　·　'+chapter().name+'　·　'+chapter().tool);
   byId('begin').title='第 '+episode+' 波　'+touchHint(chapter().tip);
   const gauge=byId('strain');
   gauge.style.setProperty('--risk',episode<=2?'#84ffe5':episode<=5?'#ffdb86':'#ff9879');
   gauge.setAttribute('aria-label','强度 '+episode+'/8');
   gauge.innerHTML='<b>强度</b>'+Array.from({length:8},(_,i)=>'<i style="height:'+(6+i)+'px" class="'+(i<episode?'lit':'')+'"></i>').join('');
 }
 syncPhone();
 const body=document.body.classList;
 body.toggle('practising',training);
 body.toggle('compactGround',!bird&&byId('floors').hidden&&byId('altitude').textContent==='地面');
 body.toggle('inAction',!!(primed||player().charge||mouseDown||held.KeyI));
 byId('practiceTools').hidden=!training||playing||topView;
 byId('againPractice').hidden=!!drill&&!drill.result;
 byId('planner').hidden=playing||topView||training;
 if(menuOpen&&(playing||training||topView))setMenu(false);
 if(shownTip&&(!shownTip.isConnected||primed||topView||document.pointerLockElement))hideFieldTip();
 const hint=byId('shortHelp');
 hint.hidden=bird||training||playing||topView||quietMode||menuOpen||g.t>welcomeEnd||!!primed||!!byId('hint').textContent;
 if(!hint.hidden)setText(hint,phoneMode?'左侧移动 · 右侧滑动转向':walking()?'移动鼠标转向　·　右键选敌　·　左键攻击　·　V 切换视角':'右键点地移动　·　方向键移动　·　V 切换视角');
 if(bird)setText(byId('mapHelp'),phoneMode?'拖动旋转 · 轻点屋顶':'拖动旋转 · 点击屋顶');
}
