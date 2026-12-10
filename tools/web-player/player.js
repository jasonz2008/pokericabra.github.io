(() => {
  'use strict';
  const game = JSON.parse(document.getElementById('game-config').textContent);
  const byId = id => document.getElementById(id);
  const requested = new URLSearchParams(location.search).get('lang');
  const chinese = requested ? requested === 'zh' : navigator.language.startsWith('zh');
  const label = (en, zh) => chinese ? zh : en;
  const state = byId('state');
  const progress = byId('progress');
  const bytes = byId('bytes');
  const retry = byId('retry');
  document.documentElement.lang = chinese ? 'zh-Hans' : 'en';
  byId('return').href = (chinese ? '/zh/#' : '/#') + game.id;
  byId('back-label').textContent = label('Portfolio', '作品集');
  progress.setAttribute('aria-label', label('Download progress', '下载进度'));
  retry.textContent = label('Try again', '重新加载');
  retry.addEventListener('click', () => location.reload());
  const total = game.runtimeBytes + game.packBytes;
  let received = 0;
  function updateProgress(amount) {
    received = Math.min(total, received + amount);
    progress.value = received / total;
    bytes.textContent = (received / 1e6).toFixed(1) + ' / ' + (total / 1e6).toFixed(1) + ' MB';
  }

  async function download(url) {
    const response = await fetch(url);
    if (!response.ok || !response.body) throw new Error('HTTP ' + response.status + ' (' + url + ')');
    const stream = response.body.pipeThrough(new TransformStream({
      transform(chunk, controller) {
        updateProgress(chunk.byteLength);
        controller.enqueue(chunk);
      }
    }));
    const file = await new Response(stream).blob();
    // A host can also send Content-Encoding: gzip, in which case fetch already decoded it.
    const prefix = new Uint8Array(await file.slice(0, 2).arrayBuffer());
    return prefix[0] === 31 && prefix[1] === 139
      ? file.stream().pipeThrough(new DecompressionStream('gzip')) : file.stream();
  }

  async function launch() {
    state.textContent = label('Loading game…', '正在加载游戏…');
    updateProgress(0);
    if (typeof Engine === 'undefined' || !window.DecompressionStream || Engine.getMissingFeatures({threads:false}).length) {
      throw new Error(label('Open the demo in a browser with WebGL 2 and WebAssembly enabled.', '请使用已启用 WebGL 2 和 WebAssembly 的浏览器试玩。'));
    }
    const engine = new Engine({executable:'index', canvas:byId('canvas'), canvasResizePolicy:2, focusCanvas:true});
    const loadRuntime = async () => {
      const wasm = await download(game.runtime + '.wasm.gz');
      await Engine.load(game.runtime, 0, new Response(wasm, {headers:{'Content-Type':'application/wasm'}}));
      await engine.init(game.runtime);
    };
    const loadPack = async () => {
      const pack = await download(game.pack);
      await engine.preloadFile(await new Response(pack).arrayBuffer(), 'index.pck');
    };
    await Promise.all([loadRuntime(), loadPack()]);
    state.textContent = label('Starting game…', '正在启动游戏…');
    await engine.start({args:['--main-pack','index.pck','--language',chinese?'zh':'en',...game.args]});
    requestAnimationFrame(() => requestAnimationFrame(() => {
      byId('boot').remove();
      byId('canvas').focus({preventScroll:true});
    }));
  }
  launch().catch(error => {
    console.error(error);
    state.textContent = error.message?.includes('WebGL') ? error.message : label('The game could not load. Check your connection and try again.', '游戏加载失败，请检查网络后重试。');
    retry.hidden = false;
    bytes.textContent = '';
  });
})();
