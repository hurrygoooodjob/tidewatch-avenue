const byId=id=>document.getElementById(id);
const kitNames=[
 ['星灯枪手','缚光','折光盾','星涡','昼耀'],
 ['霜弦射手','连射','冰扇','寒雾','冷冻弹'],
 ['铜锤卫士','震击','铁壁','跃击','崩山'],
 ['岚羽击手','风刺','回岚','穿云','风眼'],
 ['熔晶骑士','重劈','熔甲','坠星','裂地'],
 ['夜莲刺客','飞刃','莲印','瞬袭','绽夜']
];
const keys4=['Q','W','E','R'];
const descriptions=[
 ['光弹束缚前两名敌人','护盾飞出折返，保护沿途队友','减速光球，再按一次引爆','蓄力一秒，光柱贯穿整条直线'],
 ['冷冻步枪连续射出三发','扇面射出五发冰弹','在落点铺开减速寒雾','冷冻弹冻结首个目标及附近敌人'],
 ['猛击面前的敌人','为周围队友提供厚盾','跳至目标地点震开敌人','猛砸地面，定住周围敌人'],
 ['球棍向前打出三次风击，并减速敌人','获得护盾，将身边的敌人卷向自己','向前突进，短暂定住沿途敌人','召出龙卷，聚拢并击飞敌群'],
 ['挥动重剑，劈砍面前的扇形区域','获得护盾，灼烧近身敌人','跃向目标，落地时震住敌群','撕开一道持续三秒的熔岩裂缝'],
 ['投出穿透飞刃，附加莲印','在落点布阵，为敌人挂印并减速','突袭目标，对带印敌人造成额外伤害','引爆范围内的莲印，造成高额伤害']
];
function icon(i){
 const colors=['#ffc947','#36efd9','#db8bff','#ffb235','#53f3ff','#78bcff','#6d9cff','#30dafa','#ff8257','#ffce69','#fb9860','#ff5536','#7affbc','#94ffe6','#89e2bc','#47efcb','#fb7934','#ffb93b','#ff824f','#fa4a2a','#ad7cff','#ea91ff','#c199ff','#fb67fd'];
 const paths=[
 '<path d="M7 34L33 8M11 42L43 12M21 44L44 21"/><circle cx="31" cy="19" r="8"/><path d="M30 6L33 17L44 20L33 22L30 32L28 22L18 20L28 17Z" fill="white"/>',
 '<path d="M24 5Q31 12 40 12Q41 32 24 43Q7 32 8 12Q18 11 24 5Z"/><path d="M24 11V36Q35 28 35 16Z" fill="#eaffdc"/><path d="M14 16L18 27"/>',
 '<ellipse cx="24" cy="25" rx="21" ry="7" transform="rotate(-32 24 25)"/><circle cx="24" cy="25" r="13"/><path d="M22 18L26 23L32 24L25 28L24 34L20 28L16 25L21 23Z" fill="white"/>',
 '<path d="M4 43L25 20L42 6L28 27Z" fill="#fff4bb"/><path d="M8 30L23 16M18 40L36 21M19 5L24 17L17 17M31 29L35 39M9 13L17 16"/><circle cx="25" cy="22" r="9"/>',
 '<path d="M9 41L35 6L34 16L27 12L35 6M20 42L42 14L41 24L35 20L42 14M7 30L24 7L23 16L17 12L24 7"/>',
 '<path d="M23 41L7 13L14 16L7 13V21M24 40V5L19 11L24 5L29 11M25 41L41 13L34 16L41 13V21M11 37Q24 22 37 37"/>',
 '<path d="M24 4V44M7 14L41 34M7 34L41 14M17 10L24 16L31 10M17 38L24 32L31 38M9 23L17 20L15 13M39 23L31 20L33 13"/>',
 '<path d="M5 43L27 13L42 6L37 22Z" fill="currentColor"/><path d="M10 31L12 18L23 17L24 7M17 39L30 37L31 26L41 24"/>',
 '<path d="M9 40L28 18M6 19L21 4L42 23L30 36Z" fill="currentColor"/><path d="M13 14L35 33"/>',
 '<path d="M8 12L24 5L40 12L39 30L24 43L9 30Z"/><path d="M15 30V16H33V30M24 13V34M11 23H37"/>',
 '<path d="M4 38Q10 2 36 13L42 20M26 21L42 20L37 5M11 35H39M30 29L39 35L30 42"/>',
 '<path d="M3 24L19 30L11 6L27 24L41 11L34 31L45 26L33 39H14Z" fill="currentColor"/><path d="M18 34L26 29L32 34"/>',
 '<path d="M5 32L22 10L18 20L5 32M11 39L31 9L37 5L33 15ZM25 38L42 17L38 27Z" fill="currentColor"/>',
 '<path d="M5 19H28C43 19 33 3 27 13M8 24H37C45 24 45 12 39 14M5 29H27C39 29 32 42 26 37"/><circle cx="16" cy="37" r="3"/>',
 '<path d="M6 40L26 17L14 15L42 6L33 34L31 22Z" fill="currentColor"/><path d="M5 32L16 21M18 40L29 29"/>',
 '<ellipse cx="24" cy="12" rx="17" ry="6"/><path d="M8 14Q34 20 36 13Q31 28 19 31L23 41L11 33L17 27L27 22L12 22Z" fill="currentColor"/><path d="M5 24L13 27M35 24L29 31"/>',
 '<path d="M8 41L18 31L12 25L19 26L34 6L42 5L41 15L22 29L24 36L18 32Z" fill="currentColor"/><path d="M27 34Q41 31 43 20M28 39Q40 36 43 27"/>',
 '<path d="M24 5L40 13L37 31L24 43L11 31L8 13Z"/><path d="M22 34Q10 28 20 17L21 23L28 11L27 21L33 18Q36 28 22 34Z" fill="currentColor"/>',
 '<path d="M39 6L12 25L8 34L15 40L25 38Z" fill="currentColor"/><path d="M19 12L8 21M37 25L29 39M14 27L22 27L25 34"/>',
 '<path d="M27 5L10 23L23 23L14 43L40 19L27 19Z" fill="currentColor"/><path d="M5 35L11 31M32 35L41 38M38 12L43 9"/>',
 '<path d="M39 5Q31 27 23 24Q23 32 7 42Q11 22 21 23Q21 14 39 5Z" fill="currentColor"/><circle cx="23" cy="24" r="4"/><path d="M13 26Q5 8 24 7M34 20Q41 39 20 40"/>',
 '<path d="M24 38Q11 24 24 6Q37 24 24 38Z" fill="currentColor"/><path d="M24 38Q7 35 6 15Q18 18 24 38Q30 18 42 15Q41 35 24 38Z"/>',
 '<path d="M8 36L18 20H28L40 8L31 28H22Z" fill="currentColor"/><path d="M6 29L18 13M17 39L34 34M15 7L12 17L5 16M42 28L33 40"/>',
 '<path d="M24 5L30 19L42 12L35 28L43 31L24 42L5 31L13 28L6 12L18 19Z" fill="currentColor"/><path d="M24 16L30 28L24 36L18 28Z" fill="#fff5ff"/>'

 ];
 return '<svg viewBox="0 0 48 48" style="color:'+colors[i]+'" aria-hidden="true"><path fill="currentColor" opacity=".16" d="M4 0H44L48 4V44L44 48H4L0 44V4Z"/><path fill="currentColor" opacity=".27" d="M4 27L25 4L44 25L24 44Z"/><g fill="none" stroke="#fff4da" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round">'+paths[i]+'</g></svg>';
}
byId('lifeIcon').innerHTML='<svg viewBox="0 0 16 16"><path fill="#ef6544" d="M1 3H3V1H7V3H9V1H13V3H15V9H13V11H11V13H9V15H7V13H5V11H3V9H1Z"/><path fill="#ffd1ad" d="M3 4H6V6H3Z"/></svg>';
byId('goldIcon').innerHTML='<svg viewBox="0 0 16 16"><path fill="#f6ab36" d="M2 4H4V2H12V4H14V12H12V14H4V12H2Z"/><path fill="#ffe57c" d="M4 5H6V3H11V5H6V10H4Z"/><path fill="#a85823" d="M7 6H10V10H7Z"/></svg>';
byId('track').innerHTML='<i></i>'.repeat(8);
const emblems=[2,7,8,15,13,21];
function drawTeam(){
 byId('party').innerHTML=team.map(({job},i)=>{const names=kitNames[job];return '<button class="cw-button" title="接管'+names[0]+'"><kbd>'+(i+1)+'</kbd>'+icon(emblems[job])+'<div class="name"><span>'+names[0]+'</span><div class="health"><i></i></div></div></button>'}).join('');
}
function setupBar(slot){
 const i=team[slot].job;
 byId('skills').innerHTML=keys4.map((k,j)=>'<button class="cw-button" data-tip="'+descriptions[i][j]+'">'+icon(i*4+j)+'<kbd class="'+(skillKey(j).length>1?'longKey':'')+'">'+skillKey(j)+'</kbd><span class="cd"></span><span class="rank"></span><span class="spell">'+kitNames[i][j+1]+'</span><b class="level"></b></button>').join('');
 Array.from(byId('party').children).forEach((el,j)=>el.classList.toggle('chosen',slot===j));
 if(phoneMode)padEditor.bindSkills();
}
function setText(el,v){if(el.textContent!==String(v))el.textContent=v}
function drawBar(g,players,selected,topView,first){
 const h=players[selected];
 byId('framing').hidden=topView||first;
 setText(byId('mode'),topView?'战术全局':first?'第一人称':'第三人称');
 setText(byId('life'),g.life);setText(byId('gold'),g.gold);
 setText(byId('wave'),g.rest>0?'下波 '+Math.ceil(g.rest)+' 秒':'第 '+g.wave+' / 8 波');
 byId('intro').hidden=g.running;
 document.body.classList.toggle('pre',!g.running);document.body.classList.toggle('surveying',topView);
 for(let i=0;i<8;i++){
   const n=i<g.wave-1||i===g.wave-1&&(g.rest>0||g.end==='win')?'done':i===g.wave-1?'now':'';
   const node=byId('track').children[i];if(node.className!==n)node.className=n;
 }
 for(let j=0;j<4;j++){
   const btn=byId('skills').children[j],again=h.zone&&j===2;
   const cost=6+6*h.ranks[j],buy=h.ranks[j]<3&&g.gold>=cost;
   setText(btn.querySelector('.cd'),again?'':h.cds[j]>.01?(h.cds[j]<1?Math.max(.1,h.cds[j]).toFixed(1):Math.ceil(h.cds[j])):'');
   setText(btn.querySelector('.spell'),again?'引爆':kitNames[h.job][j+1]);
   setText(btn.querySelector('.rank'),buy?'+'+cost:'');
   btn.classList.toggle('afford',buy);
   btn.classList.toggle('secondCast',!!again);
   const label=(phoneMode?'':skillKey(j)+' ')+(again?'引爆':kitNames[h.job][j+1])+' · '+(h.ranks[j]+1)+' 级'+(buy?' · 可用 '+cost+' 金币升级':'');
   if(btn.getAttribute('aria-label')!==label)btn.setAttribute('aria-label',label);
   setText(btn.querySelector('.level'),'◆'.repeat(h.ranks[j]+1));
 }
 players.forEach((p,i)=>{const node=byId('party').children[i];node.querySelector('i').style.width=Math.max(0,p.hp/p.max*100)+'%';node.style.opacity=p.dead?'.55':'1'});
 const charge=h.charge;
 byId('load').hidden=!charge;
 if(charge)byId('hold').style.width=(1-charge.time)*100+'%';
 byId('reticle').hidden=topView;
}
function panel(g,slot,paused){
 byId('veil').hidden=!paused;if(!paused){byId('hudLayer').inert=false;return}
 const over=!!g.end;
 setText(byId('summary'),districts[episode].name+'  ·  第 '+g.wave+' 波  ·  击退 '+g.kills+'  ·  冰光连携 '+g.combos);
 setText(byId('title'),over?g.end==='win'?(episode===8?'母机击破':'守塔成功'):'防线失守':'守塔暂停');
 byId('resume').hidden=over;
 byId('normalPause').hidden=over;byId('mix').hidden=over||configOpen;
 byId('report').hidden=!over;
 if(over){
   const rows=[['防线',g.life+'/12'],['用时',Math.ceil(g.elapsed)+' 秒'],['亲手连携',g.assists],['精准闪避',stats.perfect],episode===8?['连携打断',g.interrupts]:[chapter().tool,g.deviceHits+' 次命中']];
   byId('report').innerHTML=rows.map(([a,b])=>'<span>'+a+'<b>'+b+'</b></span>').join('');
   if(g.end==='loss'){
     const guide=document.createElement('p');
     guide.textContent=episode===1?'先打重甲，侧翼入网后开电网。命中可让队友多打 25% 伤害。':touchHint(chapter().tip);
     byId('report').appendChild(guide);
   }
   if(g.end==='win'&&episode<8)byId('report').insertAdjacentHTML('beforeend','<p>继续保留金币和技能等级，防线恢复至 12 点</p>');
 }
 setText(byId('other'),'返回选关');
 byId('nextWave').hidden=!(g.end==='win'&&episode<8);
 if(!byId('nextWave').hidden)setText(byId('nextWave'),'下一波 · '+districts[episode+1].name);
 setText(byId('resume'),g.running?'继续守塔':drill||dodgePractice?'继续练习':'返回游戏');
 setText(byId('reset'),over?'再战本关':g.running?'重新开始':'重置部署');
 if(!over)setText(byId('title'),g.running?'守塔暂停':drill||dodgePractice?'练习暂停':'战前准备');
 byId('sheet').scrollTop=0;
 byId('hudLayer').inert=true;
 setMenu(false);
 paintHelp();
}
