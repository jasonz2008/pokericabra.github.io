'use strict';
const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
const fromPortfolio = document.referrer && new URL(document.referrer).origin === location.origin;
let zh = params.has('lang') ? params.get('lang').startsWith('zh') : fromPortfolio ? new URL(document.referrer).pathname.startsWith('/zh/') : navigator.language.startsWith('zh');
const tr = (en, cn) => zh ? cn : en;
const schedule = [
  {clock:'15:24', place:['Side lane','边线'], point:[75,83], headline:['Hold the wave or rotate?','收线，还是支援？']},
  {clock:'23:48', place:['Dragon pit','小龙坑'], point:[63,67], headline:['No eyes on their jungler','敌方打野失去视野']},
  {clock:'32:06', place:['Home Nexus','己方基地'], point:[12,87], headline:['Both bases are open','双方基地均已暴露']}
];
let step, energy, home, away, momentum, last, mode, won;
function start(){
  step=0;energy=82;home=8;away=6;momentum=0;last=null;mode='call';won=false;render();
}
function localLine(key){
  return callText['decision.'+fixture[step].id+'.'+key][zh?1:0].replace('{location}',tr(...schedule[step].place));
}
function choose(option) {
  if(mode!=='call')return;
  energy=Math.max(0,Math.min(100,energy+option.energy));
  const success=Math.random()<option.chance;
  const result=success?option.good:option.bad;
  home+=result[0]; away+=result[1];
  momentum+=success?option.gain:option.loss;
  last={option,success};
  mode='recap';render();
}
function advance(){
  if(mode==='report'){start();return;}
  if(mode!=='recap')return;
  if(step===fixture.length-1){
    // A successful backdoor ends immediately. Otherwise the final push uses accumulated pressure.
    won=(last.option.terminal && last.success) || Math.random()<Math.min(.92,Math.max(.08,.5+momentum*1.6));
    mode='report';
  }else{step++;last=null;mode='call';}
  render();
}
function nextButton(label,act) {
  const b=document.createElement('button');b.type='button';b.className='next';b.textContent=label;
  b.addEventListener('click',act);return b;
}
function render(){
  document.documentElement.lang=zh?'zh-Hans':'en';
  $('back').textContent=tr('← Portfolio','← 作品集');$('back').href=(zh?'/zh/':'/')+'#one-more-game';
  $('lang').textContent=zh?'English':'中文';
  $('league').textContent=tr('Legends of League','众人联盟');
  $('format').textContent=tr('Regional league','区域联赛');$('role').textContent=tr('Mid lane','中单');$('champ').textContent=tr('Smoke Ninja','烟雾忍者');
  $('score').textContent=home+' – '+away;$('energy-label').textContent=tr('Energy','精力');$('energy-val').textContent=energy;
  $('energy').value=energy;$('clock').textContent=mode==='report' && !(last.option.terminal && last.success)?'35:10':schedule[step].clock;
  $('where').textContent=tr(...schedule[step].place);
  $('mark').style.left=schedule[step].point[0]+'%';$('mark').style.top=schedule[step].point[1]+'%';
  const actions=$('actions');actions.replaceChildren();
  $('progress').textContent=mode==='report'?tr('Full time','终场'):tr('Match call ','临场抉择 ')+(step+1)+' / '+fixture.length;
  if(mode==='report'){
    $('title').textContent=won?tr('Victory over Eastbound','战胜 EASTBOUND'):tr('Eastbound takes the match','EASTBOUND 拿下比赛');
    $('story').textContent=last.option.terminal && last.success?localLine(last.option.id+'.good'):
      won?tr('Your team clears the last wave, wins the next push and breaks the enemy Nexus.','队伍清掉最后一波兵，随后抱团反推，摧毁了敌方基地。'):
      tr('Eastbound regroups for a final push. The wave reaches your doors and the Nexus goes down.','EASTBOUND 再度集结，带着兵线冲上高地，摧毁了你的基地。');
    actions.append(nextButton(tr('Play the fixture again','重赛这场对局'),advance));
  }else if(mode==='recap'){
    $('title').textContent=tr('Match feed','战况播报');
    $('story').textContent=localLine(last.option.id+(last.success?'.good':'.bad'));
    actions.append(nextButton(step===fixture.length-1?tr('View the result','查看赛果'):tr('Next match event','下一条战况'),advance));
  }else{
    $('title').textContent=tr(...schedule[step].headline);
    $('story').textContent=localLine('context');
    for(const opt of fixture[step].options){
      const b=document.createElement('button');b.type='button';b.className='choice';
      const label=document.createElement('span');label.textContent=localLine('choice.'+opt.id);
      const cost=document.createElement('small');cost.textContent=(opt.energy>0?'+':'')+opt.energy+tr(' ENG',' 精力');
      b.append(label,cost);b.addEventListener('click',()=>choose(opt));actions.append(b);
    }
  }
}
$('lang').addEventListener('click',()=>{zh=!zh;render();});
start();
