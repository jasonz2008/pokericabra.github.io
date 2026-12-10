(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const t = (en,cn) => zh ? cn : en;
  const cap = {ideas:3,planning:6,production:10};
  let zh=/^(zh|zh-hans|zh-cn)$/i.test(new URLSearchParams(location.search).get('lang') ||
    (document.referrer.includes('/zh/')?'zh':navigator.language));
  let phase, progress, fatigue, bugs, cash, totalBugs, gross, buyers, rating, count;
  let message, lastWork, lastCool, pressedKey, keyTimer;
  function reset() {
    phase='ideas';progress=0;fatigue=0;bugs=0;cash=500;totalBugs=0;gross=0;buyers=0;rating=0;count=0;message=null;
    lastWork=lastCool=Date.now();$('price').value='5';
  }
  function render() {
    const live=phase!=='sold', testing=phase==='testing';
    document.documentElement.lang=zh?'zh-Hans':'en';
    $('lang').textContent=zh?'English':'中文';
    $('back').href=(zh?'/zh/':'/')+'#indie-game-dev-clicker';
    $('back').textContent=t('← Portfolio','← 作品集');
    $('kicker').textContent=t('Hometown Garage','家乡车库');
    $('room').alt=t('Developer at the computer in the original garage studio','开发者坐在车库工作室的电脑前');
    $('walletLabel').textContent=t('Studio cash','工作室资金');$('wallet').textContent='$'+cash;
    $('bugLabel').textContent=t('Bugs','缺陷');$('bugs').textContent=bugs;
    const stage={
      ideas:[t('At your desk','回到工位'),t('Your first release','你的首款游戏'),
        t('Gather three ideas at the keyboard to start a paddle game. Setting up the project costs $100.','敲键盘收集三个点子，立项开发挡板游戏。立项需要 $100。'),t('Tap for an idea','敲键盘获取点子'),t('Ideas','点子')],
      planning:[t('01 / Planning','01 / 策划'),t('Sketch the paddle game','设计挡板游戏'),
        t('Type to plan the controls and scoring. Take a break to keep fatigue down.','敲键盘设计操作和计分规则。有空休息一下，降低疲劳。'),t('Work on the design','编写设计稿'),t('Design','设计进度')],
      production:[t('02 / Production','02 / 制作'),t('Build the first version','制作首个版本'),
        t('Type to implement the game. Working above 55% fatigue can introduce bugs.','敲键盘编写游戏。疲劳超过 55% 时，工作可能产生缺陷。'),t('Write code','编写代码'),t('Implementation','制作进度')],
      testing:[t('03 / Post-production','03 / 后期'),t('Test your build','测试游戏'),
        t('Fix bugs at the keyboard or launch now. Price and remaining bugs affect your first sales.','敲键盘修复缺陷，也可以立即发布。售价和遗留缺陷会影响首批销量。'),bugs?t('Fix one bug','修复一个缺陷'):t('Build is clean','测试已通过'),t('Bugs fixed','已修复')],
      sold:[t('Release report','发行报告'),t('Your game is live!','你的游戏上线了！'),
        t(`Player rating ${rating}/10. You sold ${buyers} copies and earned $${gross}.`,`玩家评分 ${rating}/10，首批售出 ${buyers} 份，收入 $${gross}。`),t('Start a new run','重新开始试玩'),t('Released','已发布')]
    }[phase];
    for(const [i,id] of ['stage','title','instruction','work','progressLabel'].entries())$(id).textContent=stage[i];
    const max=testing?Math.max(1,totalBugs):cap[phase]||1;
    const done=testing?totalBugs-bugs:live?progress:1;
    $('progress').max=max;$('progress').value=done;$('count').textContent=done+' / '+max;
    $('fatigueLabel').textContent=t('Fatigue','疲劳');$('fatigue').value=fatigue;$('strain').textContent=fatigue+'%';
    $('priceRow').hidden=!testing;$('priceLabel').textContent=t('Launch price','售价');
    $('rest').hidden=!['planning','production'].includes(phase);$('rest').disabled=!fatigue || cash<10;
    $('rest').textContent=t('Take a break · $10','休息一下 · $10');
    $('release').hidden=!testing;$('release').textContent=t('Release game','发布游戏');$('work').disabled=testing&&!bugs;
    $('guide').textContent=t('Tap the spacebar on screen, press Space or type A–Z to work. Fatigue eases when you stop typing.','点屏幕空格键、按实体空格或输入 A–Z 即可工作。停止输入一会儿，疲劳会自然消退。');
    const messages={
      idea:t('A new idea went into your notebook.','新点子已记入笔记本。'),start:t('Project opened. Studio cash −$100.','项目已建立，工作室资金 −$100。'),
      production:t('Design locked. Your game is ready for production.','设计完成，可以开始制作了。'), bug:t('A bug slipped into the build.','新版本出现了一个缺陷。'),
      testing:t('The build is ready for testing.','版本已完成，可以测试了。'),fixed:t('One bug fixed.','修复了一个缺陷。'),rest:t('Back from a break. Fatigue −45.','休息归来，疲劳 −45。')
    };
    $('feedback').textContent=messages[message]||'';
  }
  function work() {
    if(phase==='sold'){reset();render();return;}
    if(phase==='testing'&&!bugs)return;
    lastWork=lastCool=Date.now(); message=null;
    const key=$('work').parentElement.querySelectorAll('.keystrip i')[count++%7];
    clearTimeout(keyTimer);pressedKey?.classList.remove('down');key.classList.add('down');pressedKey=key;
    keyTimer=setTimeout(()=>key.classList.remove('down'),115);
    if(phase==='ideas') {
      progress++;message='idea';
      if(progress>=cap.ideas){phase='planning';progress=0;cash-=100;message='start';}
    } else if(phase==='testing') {bugs--;message='fixed';}
    else {
      progress++;fatigue=Math.min(100,fatigue+(phase==='planning'?6:8));
      if(phase==='production' && fatigue>55 && progress%3===0){bugs++;message='bug';}
      if(progress===cap[phase]) {
        if(phase==='planning'){phase='production';message='production';}
        else {phase='testing';bugs++;totalBugs=bugs;message='testing';}
        progress=0;
      }
    }
    render();
  }
  $('work').addEventListener('click',work);
  $('rest').addEventListener('click',()=>{
    if(cash<10 || !fatigue || !['planning','production'].includes(phase))return;
    cash-=10;fatigue=Math.max(0,fatigue-45);message='rest';render();
  });
  $('release').addEventListener('click',()=>{
    if(phase!=='testing')return;
    const price=Number($('price').value);
    rating=Math.max(2,9-bugs);buyers=Math.round((42+rating*8)*({3:1.45,5:1,8:.55}[price]));
    gross=price*buyers;cash+=gross;phase='sold';message=null;render();$('work').focus();
  });
  $('lang').addEventListener('click',()=>{zh=!zh;render();});
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.repeat||e.target.closest('select,a'))return;
    if(phase==='sold')return;
    if(e.code==='Space' && e.target.closest('button') && e.target!==$('work'))return;
    if(e.code==='Space'||/^[a-z]$/i.test(e.key)){e.preventDefault();work();}
  });
  setInterval(()=>{
    const now=Date.now();
    if(!document.hidden && ['planning','production'].includes(phase) && fatigue && now-lastWork>1600 && now-lastCool>=1000){
      fatigue=Math.max(0,fatigue-3);lastCool=now;
      $('fatigue').value=fatigue;$('strain').textContent=fatigue+'%';$('rest').disabled=!fatigue||cash<10;
    }
  },500);
  reset();render();
})();
