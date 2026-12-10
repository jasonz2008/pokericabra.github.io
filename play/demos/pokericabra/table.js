(() => {
  'use strict';
  const slug = document.documentElement.dataset.game;
  const trainee = slug === 'pokericabra-trainee';
  const gameName = trainee ? 'Pokericabra Trainee' : 'Pokericabra';
  const params = new URLSearchParams(location.search);
  let chinese = (params.get('lang') || (document.referrer.includes('/zh/') ? 'zh' : navigator.language)).startsWith('zh');
  const t = (en, zh) => chinese ? zh : en;
  const cols = 6, rows = 7, monsterHP = 180;
  const royals = [[11, 10], [2, 14], [13, 12]];
  const faceNames = ['2','3','4','5','6','7','8','9','10','J','Q','K','A'];
  const suits = ['♥','♦','♣','♠'];
  const handNames = [
    ['High card','高牌'], ['Pair','一对'], ['Two pair','两对'], ['Three of a kind','三条'],
    ['Flush','同花'], ['Straight','顺子'], ['Full house','葫芦'], ['Four of a kind','四条'],
    ['Straight flush','同花顺'], ['Royal flush','皇家同花顺']
  ];
  const pay = [[7.5,1.25],[8,1.5],[15,1.5],[22.5,2.25],[22.5,3],[26.25,3],[30,3.75],[63.75,7.5],[120,18],[250,45]];
  const state = {};
  const $ = id => document.getElementById(id);
  const emptyRow = () => Array(cols).fill(null);
  const card = (rank,suit) => ({rank,suit});
  const cardLabel = c => faceNames[c.rank-2] + suits[c.suit];

  function buildTable() {
    $('game').innerHTML = `
      <nav><a id="back"></a><button type="button" class="text-btn" id="language"></button></nav>
      <div class="title"><h1>${gameName}</h1><span id="mode"></span></div>
      <div class="table">
        <section class="notes" aria-labelledby="opponent">
          <div class="encounter"><div class="creature"><img src="./encounter.webp" width="100" height="100" alt=""></div>
            <div class="line"><h2 id="opponent"></h2><span class="amount" id="amount"></span></div>
            <div class="meter"><i id="meter"></i></div><p class="guidance" id="guide"></p>
          </div>
          <div class="next"><span id="next-label"></span><div class="preview" id="preview"></div><strong id="stock"></strong></div>
          <p class="feedback" aria-live="polite" id="feedback"></p>
          <div class="goal-actions" id="result" hidden><button class="control" id="replay"></button><a id="store"></a></div>
        </section>
        <section class="stage" aria-label="Game board">
          <div class="frame"><div class="board" id="board" role="img"></div></div>
          <div class="controls" id="controls">
            <button type="button" class="control move" data-do="left">←</button>
            <button type="button" class="control move" data-do="right">→</button>
            <button type="button" class="control" data-do="rotate">↻ <span class="ctrl-label" id="rotate"></span></button>
            <button type="button" class="control drop" data-do="drop" id="drop"></button>
          </div>
          <div class="keys"><p id="key-guide"></p><button type="button" class="text-btn" id="restart"></button><button type="button" class="text-btn" id="pause" ${trainee?'hidden':''}></button></div>
        </section>
      </div>`;
    for (let i=0;i<rows*cols;i++) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      $('board').append(cell);
    }
    $('controls').addEventListener('click', e => {
      const button = e.target.closest('button');
      if (button) act(button.dataset.do);
    });
    $('language').onclick = () => {
      chinese = !chinese;
      const url = new URL(location.href);
      url.searchParams.set('lang',chinese ? 'zh' : 'en');
      history.replaceState(null,'',url);
      translate();
      draw();
    };
    $('restart').onclick = $('replay').onclick = reset;
    $('pause').onclick = () => act('pause');
  }

  function translate() {
    document.documentElement.lang = chinese ? 'zh-Hans' : 'en';
    document.title = gameName + t(' · Browser demo',' · 网页试玩');
    $('mode').textContent = t('Browser demo','网页试玩');
    $('language').textContent = t('中文','English');
    $('back').textContent = t('← Games','← 游戏作品');
    $('back').href = (chinese ? '/zh/' : '/') + '#' + slug;
    $('opponent').textContent = trainee ? t('Sproutback','芽背团') : t('Woodland slime','林地史莱姆');
    $('guide').textContent = trainee
      ? t('Rotate each pair flat and fill one row with all six hearts to rescue Sproutback.', '把三组红心牌旋转成横排，填满同一行，救出芽背团。')
      : t('Fill a row of six cards to attack. Your best five-card hand determines the damage.', '排满六张牌即可攻击，伤害取决于这一行最强的五张牌型。');
    $('next-label').textContent = t('Next','下一组');
    $('rotate').textContent = t('Rotate','旋转');
    $('drop').textContent = t('Drop ↓','落下 ↓');
    $('key-guide').textContent = t('← → move · ↑ rotate · ↓ drop','← → 移动 · ↑ 旋转 · ↓ 落下');
    $('restart').textContent = t('Restart','重新开始');
    $('replay').textContent = t('Play again','再玩一次');
    $('store').textContent = trainee ? 'Google Play ↗' : 'Steam ↗';
    $('store').href = trainee ? 'https://play.google.com/store/apps/details?id=com.pokericabra.trainee' : 'https://store.steampowered.com/app/4027440/Pokericabra/';
    document.querySelector('.stage').setAttribute('aria-label',t('Game board','游戏棋盘'));
    for (const [index,label] of [t('Move left','左移'),t('Move right','右移'),t('Rotate piece','旋转牌组'),t('Drop piece','落下牌组')].entries()) {
      $('controls').children[index].setAttribute('aria-label',label);
    }
  }

  function shuffle(cards) {
    for (let i=cards.length-1;i>0;i--) {
      const j=Math.floor(Math.random()*(i+1));
      [cards[i],cards[j]]=[cards[j],cards[i]];
    }
    return cards;
  }

  function reset() {
    state.board = Array.from({length:rows},emptyRow);
    state.hp = monsterHP;
    state.placed = 0;
    state.done = '';
    state.clears = [];
    state.paused = false;
    state.started = false;
    if (trainee) {
      state.queue = royals.map(pair => pair.map(rank => card(rank,0)));
    } else {
      state.board[rows-1] = [card(12,0),card(12,3),null,null,card(7,1),card(4,2)];
      const opener = [card(13,1),card(12,2)];
      const used = new Set([...state.board[rows-1].filter(Boolean),...opener].map(cardLabel));
      const bag = [];
      for (let s=0;s<4;s++) for (let r=2;r<=14;r++) if (!used.has(cardLabel(card(r,s)))) bag.push(card(r,s));
      shuffle(bag);
      state.queue = [opener];
      for (const size of [2,2,2,3,1,2,2,3,1,2,2,2,3,1]) state.queue.push(bag.splice(0,size));
    }
    spawn();
    draw();
  }
  function spawn() {
    state.piece = state.queue.shift();
    if (!state.piece) { state.done = 'empty'; return; }
    state.orientation = trainee ? 1 : 0;
    state.x = 2;
    state.y = 0;
    state.lastFall = performance.now();
    if (!fits(state.x,0,state.orientation)) state.done = 'stack';
  }

  function offsets(orientation) {
    const size = state.piece.length;
    return state.piece.map((_, i) => {
      const position = orientation >= 2 ? size - 1 - i : i;
      return orientation % 2 ? [0,position] : [position,0];
    });
  }
  function fits(x,y,orientation) {
    return offsets(orientation).every(([dx,dy]) => {
      const col = x+dx, row=y+dy;
      return col>=0 && col<cols && row>=0 && row<rows && !state.board[row][col];
    });
  }
  function landing() {
    let y=state.y;
    while (fits(state.x,y+1,state.orientation)) y++;
    return y;
  }

  // A cleared row contains six cards. Evaluate each possible five-card hand.
  function five(cards) {
    const ranks = cards.map(c=>c.rank).sort((a,b)=>a-b);
    const counts = new Map();
    for (const rank of ranks) counts.set(rank,(counts.get(rank)||0)+1);
    const groups = [...counts].sort((a,b)=>b[1]-a[1] || b[0]-a[0]);
    const flush = cards.every(c=>c.suit===cards[0].suit);
    const straight = counts.size===5 && (ranks[4]-ranks[0]===4 || ranks.join(',')==='2,3,4,5,14');
    let type = 0;
    let scoring = ranks;
    if (straight && flush) type = ranks[0]===10 ? 9 : 8;
    else if (groups[0][1]===4) { type=7; scoring=Array(4).fill(groups[0][0]); }
    else if (groups[0][1]===3 && groups[1][1]===2) type=6;
    else if (straight) type=5;
    else if (flush) type=4;
    else if (groups[0][1]===3) { type=3; scoring=Array(3).fill(groups[0][0]); }
    else if (groups[1][1]===2) { type=2; scoring=[groups[0][0],groups[0][0],groups[1][0],groups[1][0]]; }
    else if (groups[0][1]===2) { type=1; scoring=Array(2).fill(groups[0][0]); }
    else scoring=[ranks[4]];
    const chips = scoring.reduce((total,r)=>total+(r===14?11:Math.min(r,10)),0);
    return {type, damage:Math.round((pay[type][0]+chips)*pay[type][1])};
  }
  function scoreRow(row) {
    const strength = hand => trainee && (hand.type===4 || hand.type===5) ? 9-hand.type : hand.type;
    return row.map((_,index) => five(row.filter((_,i)=>i!==index)))
      .sort((a,b)=>strength(b)-strength(a) || b.damage-a.damage)[0];
  }
  function place() {
    const y = landing();
    offsets(state.orientation).forEach(([dx,dy],i)=>{state.board[y+dy][state.x+dx]=state.piece[i];});
    state.placed++;
    const completed = state.board.filter(row=>row.every(Boolean));
    if (completed.length) {
      state.clears=completed.map(scoreRow);
      state.hp=Math.max(0,state.hp-state.clears.reduce((total,hand)=>total+hand.damage,0));
      state.board=state.board.filter(row=>row.some(c=>!c));
      while (state.board.length<rows) state.board.unshift(emptyRow());
      if (trainee || !state.hp) state.done='win';
    }
    if (!state.done) spawn();
  }

  function act(action) {
    if (state.done) return;
    if (action==='pause') {
      state.paused=!state.paused;
      state.lastFall=performance.now();
    } else {
      if (state.paused) return;
      state.started=true;
      if (action==='drop') place();
      else if (action==='rotate') {
        const orientation=(state.orientation+1)%4;
        for (const kick of [0,-1,1,-2,2]) if (fits(state.x+kick,state.y,orientation)) {
          state.x+=kick; state.orientation=orientation; break;
        }
      } else {
        const dx=action==='left'?-1:1;
        if (fits(state.x+dx,state.y,state.orientation)) state.x+=dx;
      }
    }
    draw();
  }

  function tile(c,variant='') {
    const span = document.createElement('span');
    span.className = ('tile '+variant).trim();
    span.style.backgroundPosition = ((c.rank-2)/12*100)+'% '+(c.suit/3*100)+'%';
    span.dataset.suit = suits[c.suit];
    span.setAttribute('aria-label',cardLabel(c));
    return span;
  }
  function draw() {
    const cells = $('board').children;
    for (let y=0;y<rows;y++) for (let x=0;x<cols;x++) {
      const cell=cells[y*cols+x], c=state.board[y][x];
      cell.replaceChildren(...(c ? [tile(c)] : []));
    }
    if (!state.done) {
      const ghostY=landing();
      offsets(state.orientation).forEach(([dx,dy],i)=>{
        if (ghostY!==state.y) cells[(ghostY+dy)*cols+state.x+dx].append(tile(state.piece[i],'ghost'));
        cells[(state.y+dy)*cols+state.x+dx].append(tile(state.piece[i],'active'));
      });
    }
    const boardLabel = t('Six-column card board','六列卡牌棋盘') + (state.done ? '' :
      ' · '+state.piece.map(cardLabel).join(' ')+' · '+t('column ','第 ')+(state.x+1)+t('',' 列'));
    $('board').setAttribute('aria-label',boardLabel);
    $('preview').replaceChildren(...(state.queue[0] || []).map(c=>tile(c)));
    $('stock').textContent = trainee ? state.placed+' / 3' : state.queue.length+t(' pieces left',' 组待发');
    $('amount').textContent = trainee ? t('Rescue 01','救援 01') : state.hp+' / '+monsterHP;
    $('meter').style.width = 100*(trainee?state.placed/3:state.hp/monsterHP)+'%';
    const descriptions = state.clears.map(h=>t(...handNames[h.type])+(trainee?'':' · '+h.damage+t(' damage',' 伤害')));
    let message = descriptions.join(' + ');
    if (state.done==='win') message += trainee ? t(' · Sproutback rescued!',' · 救出芽背团！') : t(' · Slime defeated!',' · 史莱姆已击败！');
    else if (state.done) message = state.done==='stack' ? t('The stack reached the top.','牌堆已到顶。') :
      (trainee ? t('Cards spent. Fit all three pairs across one row and try again.','牌组已用完。再试一次，把三组牌并排放入同一行。') : t('Deck exhausted. Try for a stronger hand.','牌堆已用完。再试一次，组成更强的牌型。'));
    else if (state.paused) message = t('Battle paused.','战斗已暂停。');
    else if (!message && trainee) message = [t('First pair · rotate, move left, then drop.','第一组 · 旋转，移到左侧，再落下。'),t('Second pair · lay it along the right edge.','第二组 · 横放到最右侧。'),t('Final pair · fill the gap in the middle.','最后一组 · 填入中间空位。')][state.placed];
    else if (!message) message = state.placed ? t('Fill the open spaces to complete a row.','补齐空位，完成一行。') :
      t('Drop the queen into the center gap for three of a kind.','把 Q 落入中间空位，组成三条。');
    if ($('feedback').textContent!==message) $('feedback').textContent=message;
    $('result').hidden=!state.done;
    $('pause').hidden=trainee || Boolean(state.done);
    $('restart').hidden=Boolean(state.done);
    $('pause').textContent = state.paused ? t('Resume','继续') : t('Pause','暂停');
    for (const button of $('controls').children) button.disabled=Boolean(state.done || state.paused);
  }

  buildTable();
  translate();
  reset();
  document.addEventListener('keydown',event=>{
    if (event.ctrlKey || event.altKey || event.metaKey) return;
    const action = {ArrowLeft:'left',ArrowRight:'right',ArrowUp:'rotate',ArrowDown:'drop'}[event.key];
    if (!action || state.done) return;
    event.preventDefault();
    if (!event.repeat || action==='left' || action==='right') act(action);
  });
  if (!trainee) {
    setInterval(()=>{
      if (document.hidden || !state.started || state.paused || state.done) return;
      if (performance.now()-state.lastFall<1100) return;
      state.lastFall=performance.now();
      if (fits(state.x,state.y+1,state.orientation)) state.y++;
      else place();
      draw();
    },200);
    document.addEventListener('visibilitychange',()=>{state.lastFall=performance.now();});
  }
})();
