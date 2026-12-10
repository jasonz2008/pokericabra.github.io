(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const field = $('field');
  const ctx = field.getContext('2d');
  const tee = {x:205,y:217};
  const quota = 10;
  const atlas = new Image();
  const turf = new Image();
  const ground = document.createElement('canvas');
  ground.width = field.width;
  ground.height = field.height;
  let zh = /^(zh|zh-hans|zh-cn)$/i.test(new URLSearchParams(location.search).get('lang') ||
    (document.referrer.includes('/zh/') ? 'zh' : navigator.language));
  let state = 'ready', paused = false, loaded = false;
  let health, spawned, kills, elapsed, nextSpawn, towerReady, shotReady, chargeStart, angle, shotPose, flash;
  let walkers, balls, impacts;
  let frame = 0, last = 0, previousCount = -1;
  const t = (en,cn) => zh ? cn : en;
  const running = () => state === 'aim' || state === 'power';
  const power = () => 1 - Math.abs((elapsed - chargeStart) % 1.8 / 0.9 - 1);
  const count = () => quota - spawned + walkers.length;

  function reset() {
    paused = false; health = 4; spawned = 0; kills = 0; elapsed = 0;
    nextSpawn = 0; towerReady = 0; shotReady = 0; chargeStart = 0; angle = 0; shotPose = 0; flash = 0;
    walkers = []; balls = []; impacts = []; previousCount = -1;
  }
  function updateText() {
    document.documentElement.lang = zh ? 'zh-Hans' : 'en';
    $('language').textContent = zh ? 'English' : '中文';
    $('back').href = (zh ? '/zh/' : '/') + '#fore-of-the-dead';
    $('back').textContent = t('← Portfolio','← 作品集');
    $('subtitle').textContent = t('Clubhouse siege','会所守卫战');
    $('baseLabel').textContent = t('Clubhouse','会所耐久');
    $('waveLabel').textContent = t('Wave','波次');
    $('leftLabel').textContent = t('Horde left','剩余丧尸');
    $('keys').textContent = t('Aim with the pointer or ↑ ↓. Tap the course or press Space to lock your aim, then again to swing.',
      '移动指针或按 ↑ ↓ 瞄准。点球场或按空格锁定方向，再点或按一次挥杆。');
    field.setAttribute('aria-label', $('keys').textContent);
    $('pause').hidden = !running();
    $('pause').textContent = t(paused ? 'Resume' : 'Pause',paused ? '继续' : '暂停');
    let title, hint, action;
    if (paused) {
      title = t('Wave paused','波次已暂停'); hint = t('The horde will wait here.','丧尸会停在原地。'); action=t('Resume wave','继续防守');
    } else if (state === 'ready') {
      title=t('Defend the Clubhouse','守住会所'); hint=t('Ten walkers are coming from the cursed hole. Your ball turret covers the final approach.','十只丧尸将从诅咒球洞出现。高尔夫球炮会协助守住会所的入口。'); action=t('Start wave','开始防守');
    } else if (state === 'aim') {
      title=t('Line up the shot','瞄准丧尸'); hint=t('Point at a walker to line up the dotted guide. Lock the direction when you’re ready.','将虚线指向一只丧尸，准备好后锁定方向。'); action=t('Lock aim','锁定方向');
    } else if (state === 'power') {
      title=t('Time your swing','把握挥杆时机'); hint=t('Swing when the white marker reaches gold. A perfect shot can hit two walkers.','白色指针进入金色区域时挥杆。完美击球能穿透两只丧尸。'); action=t('Swing club','挥杆');
    } else {
      const won=state==='won';
      title=won ? t('Clubhouse defended','会所守住了') : t('Clubhouse overrun','会所失守');
      hint=t(`Stopped ${kills} of ${quota} walkers. Clubhouse integrity ${health}/4.`,`拦截了 ${kills}/${quota} 只丧尸。会所剩余耐久 ${health}/4。`); action=t('Play again','再来一局');
    }
    $('phase').textContent=title; $('hint').textContent=hint; $('swing').textContent=action;
    $('needle').parentElement.style.visibility=state==='power'?'visible':'hidden';
    $('health').textContent=health+' / 4'; $('left').textContent=count();
    $('swing').disabled=!loaded;
  }
  function sprite(context,rect,x,y,w,h,mirror=false) {
    const left = Math.round(x-w/2), top = Math.round(y-h);
    context.save();
    if(mirror){context.translate(left+w,top);context.scale(-1,1);}
    context.drawImage(atlas,...rect,mirror?0:left,mirror?0:top,w,h);
    context.restore();
  }
  function makeCourse() {
    const c=ground.getContext('2d');
    c.fillStyle=c.createPattern(turf,'repeat'); c.fillRect(0,0,800,400);
    c.fillStyle='rgba(31,46,29,.30)'; c.fillRect(0,0,800,400);
    c.fillStyle='rgba(168,174,92,.28)'; c.beginPath();c.ellipse(407,207,328,80,0,0,Math.PI*2);c.fill();
    const shade=c.createRadialGradient(365,195,105,365,195,470);
    shade.addColorStop(0,'rgba(10,20,20,0)');shade.addColorStop(1,'rgba(12,25,18,.60)');
    c.fillStyle=shade;c.fillRect(0,0,800,400);
    for (let i=0;i<32;i++) {
      const top=i<18, x=(i*(top?53:61))%850-15, y=top ? 38+(i*17)%46 : 399+(i*11)%38;
      sprite(c,[(i%4)*62,136,62,89],x,y,57+(i%3)*8,75+(i%3)*10);
    }
    sprite(c,[0,242,112,68],732,228,76,46);
    sprite(c,[256,0,155,140],98,250,153,138);
    sprite(c,[256,146,105,95],145,296,60,54);
  }
  function draw() {
    if (!loaded) return;
    ctx.drawImage(ground,0,0);
    if(running() && !paused) {
      ctx.save();ctx.setLineDash([6,7]);ctx.beginPath();ctx.moveTo(tee.x,tee.y);
      ctx.lineTo(tee.x+Math.cos(angle)*520,tee.y+Math.sin(angle)*520);
      ctx.strokeStyle=state==='power'?'#f7d092':'#e3e4bd';ctx.lineWidth=2;ctx.stroke();ctx.restore();
    }
    const pose=shotPose>0?2: state==='power'?1:0;
    sprite(ctx,[pose*74,0,74,68],tee.x-8,tee.y+10,67,62);
    if(state==='ready') {
      sprite(ctx,[0,72,38,61],706,204,31,49,true);
      sprite(ctx,[38,72,38,61],733,219,31,49,true);
    }
    for (const w of walkers) {
      const stride=Math.floor(elapsed*5+w.lane)%3;
      sprite(ctx,[stride*38,72,38,61],w.x,w.y+11,31,49,true);
    }
    for (const b of balls) {
      ctx.beginPath();ctx.moveTo(b.x-b.vx*.022,b.y-b.vy*.022);ctx.lineTo(b.x,b.y);
      ctx.strokeStyle=b.pierce>1?'#ffdd8a':'#f4f0cf';ctx.lineWidth=2.8;ctx.stroke();
      ctx.beginPath();ctx.arc(b.x,b.y,3.6,0,Math.PI*2);ctx.fillStyle='#fffce9';ctx.fill();
    }
    for (const hit of impacts) {
      ctx.beginPath();ctx.arc(hit.x,hit.y,4+(0.25-hit.time)*48,0,Math.PI*2);ctx.strokeStyle='#ffdc8d';ctx.globalAlpha=hit.time*4;ctx.lineWidth=2;ctx.stroke();ctx.globalAlpha=1;
    }
    if(flash>0){ctx.fillStyle='rgba(166,52,27,'+Math.min(.22,flash)+')';ctx.fillRect(0,0,800,400);}
    $('needle').style.left=(state==='power'?power()*99:0)+'%';
  }
  function launch(x,y,a,speed,pierce) {
    balls.push({x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,pierce});
  }
  function step(dt) {
    elapsed+=dt; shotPose=Math.max(0,shotPose-dt); flash=Math.max(0,flash-dt);
    if(spawned<quota && elapsed>=nextSpawn) {
      walkers.push({x:730,y:211,lane:[0,1,-1,.52,-.52][spawned%5],pace:19+(spawned%3)*2});
      spawned++;nextSpawn=elapsed+2.5;
    }
    for(const w of walkers) {
      w.x-=w.pace*dt; w.y=217+Math.sin((730-w.x)/620*Math.PI)*w.lane*78;
    }
    const threat=walkers.find(w=>w.x<311);
    if(threat && elapsed>=towerReady) {
      launch(145,265,Math.atan2(threat.y-265,threat.x-145),650,1);towerReady=elapsed+5;
    }
    for(const b of balls) {
      const dx=b.vx*dt,dy=b.vy*dt;
      for(const w of walkers) {
        const u=Math.max(0,Math.min(1,((w.x-b.x)*dx+(w.y-b.y)*dy)/(dx*dx+dy*dy||1)));
        if(!w.hit && Math.hypot(b.x+dx*u-w.x,b.y+dy*u-w.y)<18) {
          w.hit=true;kills++;impacts.push({x:w.x,y:w.y,time:.25});if(--b.pierce===0)break;
        }
      }
      b.x+=dx;b.y+=dy;
    }
    balls=balls.filter(b=>b.pierce>0 && b.x<805 && b.x>-5 && b.y>-5 && b.y<405);
    for(const w of walkers) if(!w.hit && w.x<=115) {w.hit=true; health=Math.max(0,health-1);flash=.25;}
    walkers=walkers.filter(w=>!w.hit);
    impacts=impacts.filter(hit=>(hit.time-=dt)>0);
    if(!health || count()===0) {state=health?'won':'lost';updateText();}
    if(previousCount!==count()) {previousCount=count();$('left').textContent=count();$('health').textContent=health+' / 4';}
  }
  function tick(now) {
    frame=0;
    if(!running() || paused) return;
    step(Math.min(.05,(now-last)/1000)); last=now;draw();
    if(running())frame=requestAnimationFrame(tick);
  }
  function animate() {cancelAnimationFrame(frame);last=performance.now();frame=requestAnimationFrame(tick);}
  function pause() {if(!running())return; paused=!paused;updateText();if(!paused)animate();else cancelAnimationFrame(frame);}
  function action() {
    if(!loaded)return;
    if(paused){pause();return;}
    if(!running()) {reset();state='aim';animate();}
    else if(state==='aim'){if(elapsed<shotReady)return;state='power';chargeStart=elapsed;}
    else {
      const p=power();launch(tee.x,tee.y,angle,350+p*420,p>=.76&&p<=.95?2:1);
      shotPose=.26;shotReady=elapsed+.28;state='aim';
    }
    updateText();draw();
  }
  function point(event) {
    if(state!=='aim'||paused)return;
    const box=field.getBoundingClientRect();
    const x=(event.clientX-box.left)*800/box.width,y=(event.clientY-box.top)*400/box.height;
    angle=Math.max(-1.15,Math.min(1.15,Math.atan2(y-tee.y,Math.max(10,x-tee.x))));
  }
  field.addEventListener('pointermove',point);
  field.addEventListener('pointerdown',e=>{if(!running()||paused)return;point(e);action();field.focus({preventScroll:true});});
  document.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.target.closest('a'))return;
    if(e.code==='Space' && !e.repeat && (running() || state==='ready') && (!e.target.closest('button') || e.target===$('swing'))){e.preventDefault();action();}
    if((e.key==='ArrowUp'||e.key==='ArrowDown') && state==='aim'&&!paused){e.preventDefault();angle=Math.max(-1.15,Math.min(1.15,angle+(e.key==='ArrowDown'?.035:-.035)));}
    if(e.key==='Escape'&&!e.repeat)pause();
  });
  $('swing').addEventListener('click',action);$('pause').addEventListener('click',pause);
  $('language').addEventListener('click',()=>{zh=!zh;updateText();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden && running() && !paused)pause();});
  reset();updateText();
  atlas.src='course.webp';turf.src='grass.webp';
  Promise.all([atlas.decode(),turf.decode()]).then(()=>{loaded=true;makeCourse();draw();updateText();}).catch(()=>{
    $('hint').textContent=t('The course artwork could not be loaded. Reload to try again.','球场素材载入失败，请刷新后再试。');
  });
})();
