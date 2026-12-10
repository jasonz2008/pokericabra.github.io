'use strict';
const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
const fromPortfolio = document.referrer && new URL(document.referrer).origin === location.origin;
let zh = params.has('lang') ? params.get('lang').startsWith('zh') : fromPortfolio ? new URL(document.referrer).pathname.startsWith('/zh/') : navigator.language.startsWith('zh');
const tr = (en, cn) => zh ? cn : en;

// Founding five base stats from the King's Ford battle configuration.
const roster = [
  {name:['Brannok','布兰诺克'], hp:880, atk:35, armor:28, range:27, speed:33, interval:1.1},
  {name:['Fenna','芬娜'], hp:490, atk:51, armor:5, range:97, speed:40, interval:1},
  {name:['Pyrelle','派蕾尔'], hp:460, atk:39, armor:3, range:83, speed:35, interval:1.3},
  {name:['Dusk','达斯克'], hp:550, atk:62, armor:8, range:25, speed:49, interval:.9},
  {name:['Tolliver','托利弗'], hp:540, atk:25, armor:6, range:85, speed:35, interval:1.3}
];
const orders = {
  haste:{label:['Haste','疾速'],detail:['Speed up allies','提高我方攻速'],cooldown:18},
  wombo:{label:['Wombo combo','连招'],detail:['Stun a cluster','范围伤害与眩晕'],cooldown:25},
  focus:{label:['Focus fire','专注'],detail:['Amplify focus damage','提高集火伤害'],cooldown:16}
};
const unitName = u => tr(...roster[u.hero].name);
const orderButtons = [...document.querySelectorAll('.order')];
let team, state, elapsed, targetId, readyAt, hasteUntil, focusUntil, timer, victory;
let note;

function reset() {
  clearInterval(timer);
  state='ready'; elapsed=0; targetId=5; readyAt={haste:0,wombo:0,focus:0}; hasteUntil=0; focusUntil=0; note=null;
  $('battlefield').replaceChildren();
  $('target').replaceChildren();
  team = Array.from({length:10}, (_, id) => {
    const hero=id%5, foe=id>=5;
    const el=document.createElement(foe?'button':'div');
    el.className='unit'+(foe?' foe':'');
    const sprite=document.createElement('span');
    sprite.className='sprite'; sprite.style.backgroundPosition=(hero*25)+'% 0';
    const bar=document.createElement('span'); bar.className='health';
    const fill=document.createElement('i'); bar.append(fill); el.append(sprite,bar);
    if(foe){
      el.type='button'; el.addEventListener('click',()=>selectTarget(id));
      $('target').add(new Option('',String(id)));
    }
    $('battlefield').append(el);
    return {id,hero,foe,x:foe?85-(hero%2)*5:15+(hero%2)*5,y:20+hero*14,
      hp:roster[hero].hp,swing:.3+hero*.15,stunned:0,hit:0,el,fill};
  });
  render();
}
function selectTarget(id) {
  if(!team[id]?.foe || team[id].hp<=0 || state==='over') return;
  targetId=id; render();
}
function damage(target, amount) {
  target.hp=Math.max(0,target.hp-amount*(100/(100+roster[target.hero].armor)));
  target.hit=elapsed+.18;
}
function cast(key) {
  if(state!=='battle' || elapsed<readyAt[key]) return;
  const target=team[targetId];
  if(!target || target.hp<=0) return;
  readyAt[key]=elapsed+orders[key].cooldown;
  if(key==='haste') hasteUntil=elapsed+6;
  if(key==='focus') focusUntil=elapsed+6;
  if(key==='wombo'){
    for(const unit of team.filter(u=>u.foe && u.hp>0 && distance(u,target)<22)){
      damage(unit,165); unit.stunned=elapsed+1.7;
    }
  }
  note=orders[key].label;
  checkBattle(); render();
}
// The board uses percentages horizontally and vertically; y is shorter on screen.
const distance=(a,b)=>Math.hypot(a.x-b.x,(a.y-b.y)*.62);
function tick() {
  elapsed+=.15;
  for(const u of team){
    if(u.hp<=0 || u.stunned>elapsed) continue;
    const hero=roster[u.hero];
    const targets=team.filter(t=>t.foe!==u.foe && t.hp>0);
    if(!targets.length) break;
    const focused=team[targetId];
    const target=!u.foe && focused.hp>0 ? focused : targets.reduce((a,b)=>distance(u,a)<distance(u,b)?a:b);
    const gap=distance(u,target);
    if(gap>hero.range*.20+3){
      const step=Math.min(1,hero.speed*.032/Math.max(.01,gap));
      u.x+=(target.x-u.x)*step; u.y+=(target.y-u.y)*step;
    }else if(u.swing<=elapsed){
      let attack = hero.atk * (.92+Math.random()*.16);
      if(!u.foe && focusUntil>elapsed) attack*=1.3;
      damage(target,attack);
      if(u.hero===4){
        const allies=team.filter(t=>t.foe===u.foe && t.hp>0);
        const patient=allies.reduce((a,b)=>a.hp/roster[a.hero].hp<b.hp/roster[b.hero].hp?a:b);
        patient.hp=Math.min(roster[patient.hero].hp,patient.hp+27);
      }
      u.swing=elapsed+hero.interval/(!u.foe && hasteUntil>elapsed?1.65:1);
    }
  }
  checkBattle(); render();
}
function checkBattle(){
  const ours=team.filter(u=>!u.foe && u.hp>0), theirs=team.filter(u=>u.foe && u.hp>0);
  if(!ours.length || !theirs.length || elapsed>=45){
    clearInterval(timer);
    victory=ours.reduce((n,u)=>n+u.hp,0)>=theirs.reduce((n,u)=>n+u.hp,0);
    state='over';
  }else if(team[targetId].hp<=0) targetId=theirs[0].id;
}
function startOrPause(){
  if(state==='over'){reset();return;}
  if(state==='battle'){state='paused';clearInterval(timer);}
  else {state='battle';timer=setInterval(tick,150);}
  render();
}
function localize(){
  document.documentElement.lang=zh?'zh-Hans':'en';
  $('back').textContent=tr('← Portfolio','← 作品集');
  $('back').href=(zh?'/zh/':'/')+'#moba-auto-battler';
  $('lang').textContent=zh?'English':'中文';
  for(const el of document.querySelectorAll('[data-en]')) el.textContent=zh?el.dataset.zh:el.dataset.en;
  $('battlefield').setAttribute('aria-label',tr('King’s Ford battlefield','王渡战场'));
}
function render(){
  $('phase').textContent=state==='ready'?tr('Command the river fight','指挥河道遭遇战'):state==='over'?(victory?tr('Victory','胜利'):tr('Defeat','落败')):state==='paused'?tr('Match paused','比赛暂停'):tr('Battle in progress','战斗进行中');
  const hint= state==='ready'?tr('Choose an enemy to focus. Win by eliminating the rivals or holding more total health at the final whistle.','选择一名敌人集火。全歼敌队或在倒计时结束时保有更多总生命值即可获胜。'):
    state==='over'?tr('The skirmish is over. Try a different first target.','遭遇战已结束。下一局可以尝试不同的首要目标。'):
    state==='paused'?tr('Resume when you’re ready.','准备好后继续比赛。'):note?tr('Last command · ','上一道指令 · ')+tr(...note):tr('Your heroes attack automatically. Time your three orders.','英雄会自动攻击。选择合适时机下达指令。');
  if($('hint').textContent!==hint) $('hint').textContent=hint;
  $('start').textContent=state==='ready'?tr('Start battle','开始战斗'):state==='over'?tr('Play again','再来一局'):state==='paused'?tr('Resume','继续'):tr('Pause','暂停');
  $('time').textContent='0:'+String(Math.max(0,Math.ceil(45-elapsed))).padStart(2,'0');
  $('ally').textContent=team.filter(u=>!u.foe && u.hp>0).length;
  $('enemy').textContent=team.filter(u=>u.foe && u.hp>0).length;
  for(const u of team){
    u.el.style.left=u.x+'%'; u.el.style.top=u.y+'%'; u.el.style.zIndex=Math.floor(u.y);
    u.el.classList.toggle('dead',u.hp<=0); u.el.classList.toggle('hit',u.hit>elapsed);
    u.fill.style.width=Math.round(100*u.hp/roster[u.hero].hp)+'%';
    if(u.foe){
      u.el.classList.toggle('selected',u.id===targetId && u.hp>0);
      u.el.setAttribute('aria-pressed',String(u.id===targetId)); u.el.setAttribute('aria-label',tr('Focus ','集火 ')+unitName(u));
      const option=$('target').options[u.hero]; option.textContent=unitName(u); option.disabled=u.hp<=0;
    }
  }
  $('target').value=String(targetId); $('target').disabled=state==='over';
  for(const b of orderButtons){
    const key=b.dataset.order, left=Math.max(0,Math.ceil(readyAt[key]-elapsed));
    b.disabled=state!=='battle' || left>0;
    b.querySelector('span').textContent=tr(...orders[key].label);
    b.querySelector('small').textContent=left?left+tr('s cooldown','秒冷却'):tr(...orders[key].detail);
  }
}
$('target').addEventListener('change',e=>selectTarget(Number(e.target.value)));
$('start').addEventListener('click',startOrPause);
$('lang').addEventListener('click',()=>{zh=!zh;localize();render();});
orderButtons.forEach(b=>b.addEventListener('click',()=>cast(b.dataset.order)));
document.addEventListener('keydown',e=>{
  if(e.repeat || e.altKey || e.ctrlKey || e.metaKey || e.target.tagName==='SELECT')return;
  const b=orderButtons[Number(e.key)-1];
  if(b)cast(b.dataset.order);
});
document.addEventListener('visibilitychange',()=>{if(document.hidden && state==='battle')startOrPause();});
localize();reset();
