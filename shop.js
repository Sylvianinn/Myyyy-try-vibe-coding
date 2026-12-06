(function () {
  'use strict';
  const CATS = [
    { id: 'orange', name: '布丁', breed: '橘猫', pose: 'sleep', activity: '在椅子上睡觉', dish: '凤凰奶糊', note: '把呼噜，煮成奶香。' },
    { id: 'white', name: '米饭', breed: '白猫', pose: 'play', activity: '在地板上玩球', dish: '杏仁露', note: '玩够了球，就来煮甜甜。' },
    { id: 'tabby', name: '麦麦', breed: '狸花猫', pose: 'window', activity: '在窗台看风景', dish: '红糖木薯糖水', note: '等一朵云，也等一位客人。' },
    { id: 'black', name: '芝麻', breed: '黑猫', pose: 'stretch', activity: '在地毯上伸懒腰', dish: '黑芝麻糊', note: '伸完这个懒腰，就开工。' },
    { id: 'maine', name: '团团', breed: '缅因猫', pose: 'cashier', activity: '在柜台认真看电脑', dish: '椰香芋圆碗', note: '今天的账本，又多了一份甜。' }
  ];
  const STATES = Object.freeze({ ENTRANCE: 'entrance', SCENE: 'scene', DIALOG: 'dialog', COOKING: 'cooking', COMPLETE: 'complete', REVIEW: 'review', DIY: 'diy' });
  const ALLOWED = {
    entrance: ['scene', 'diy'], scene: ['entrance', 'dialog', 'diy'], dialog: ['dialog', 'scene', 'cooking', 'diy', 'entrance'],
    cooking: ['scene', 'diy', 'complete'], complete: ['review', 'scene', 'diy', 'entrance'], review: ['scene', 'diy', 'entrance'], diy: ['scene', 'entrance', 'cooking']
  };
  const $ = id => document.getElementById(id);
  const page = document.body.dataset.shopPage;
  const params = new URLSearchParams(location.search);
  let state = STATES.ENTRANCE;
  let selected = CATS.find(c => c.id === params.get('cat')) || CATS[0];
  let frame = 0, doorTimer = 0, toastTimer = 0, lastTrigger = null, making = false;
  let cookingOrigin = 'scene', completed = null, draft = { base: 'coco', items: {} };
  let activeView = 'entrance';
  function setState(next) {
    if (!ALLOWED[state].includes(next)) return false;
    state = next;
    document.body.dataset.state = state;
    return true;
  }
  document.body.dataset.state = state;
  function chrome() {
    $('shop-header').innerHTML = '<a class="shop-brand" href="#entrance" aria-label="猫咪糖水屋，回到店门口"><span class="brand-mark" aria-hidden="true">' + '<svg viewBox="0 0 40 40"><path d="M11 21q-3-7 3-7q4-7 9-1q8-1 6 7q8 9-3 12q-6-3-11 0q-11-2-4-11Z" fill="currentColor"/><ellipse cx="8" cy="13" rx="3" ry="4" fill="currentColor"/><ellipse cx="15" cy="7" rx="3" ry="4" fill="currentColor"/><ellipse cx="25" cy="7" rx="3" ry="4" fill="currentColor"/><ellipse cx="33" cy="14" rx="3" ry="4" fill="currentColor"/></svg></span><span>猫咪糖水屋<small>A LITTLE SWEET, A LITTLE MEOW</small></span></a><nav aria-label="主导航"><a href="#scene"' + (page === 'scene' ? ' aria-current="page"' : '') + '>小店日常</a><a href="#diy">自由搭配</a><span class="open-status"><i></i> 慢慢来，今天也营业</span></nav>';
    $('shop-footer').innerHTML = '<span>一间小店，五位小猫师傅。</span><span>把日子过甜一点。<i aria-hidden="true"> ♡</i></span>';
  }
  function toast(message) {
    clearTimeout(toastTimer);
    $('shop-toast').textContent = message;
    $('shop-toast').classList.add('show');
    toastTimer = setTimeout(() => $('shop-toast').classList.remove('show'), 2600);
  }
  function entrance() {
    $('view-entrance').innerHTML = '<section class="entrance-layout"><div class="entrance-copy"><p class="eyebrow">巷口那家，有猫的小店</p><h1>推开门，<br>遇见一点<em>甜。</em></h1><p class="intro-text">午后的阳光正好。<br>小猫们在店里，各自忙着可爱。<br>进来坐坐，让它们为你煮一碗糖水。</p><a class="primary-button enter-link" href="#scene">推门进店 <span aria-hidden="true">↗</span></a><p class="handwritten">叮铃——它们等你好久啦。</p></div><div class="storefront"><div class="shop-sign"><span>猫咪糖水屋</span><small>慢慢煮 · 日日甜</small></div><div class="awning" aria-hidden="true"></div><div class="door-frame"><div class="behind-door" aria-hidden="true"><span class="door-glow"></span>' + ShopArt.cat('white', 'play') + '</div><a class="door enter-link" href="#scene" aria-label="推开木门，进入猫咪糖水屋"><div class="door-leaf door-left"><span class="door-glass"></span><span class="door-bottom"></span><i class="door-handle"></i></div><div class="door-leaf door-right"><span class="door-glass"></span><span class="door-bottom"></span><i class="door-handle"></i><span class="door-open-sign">营业中<small>欢迎你呀</small></span></div><span class="door-hint">轻轻推门 <b>→</b></span></a></div><div class="entry-plant" aria-hidden="true">' + ShopArt.prop('plant') + '</div><div class="entry-board" aria-hidden="true"><small>今日推荐</small><span>小猫的<br>拿手糖水</span><i>♡</i></div><div class="doorstep" aria-hidden="true"></div></div></section><div class="entrance-notes"><span>五只猫，五种小日常</span><span>点点猫咪 · 收获一碗甜</span><span>不着急，慢慢逛</span></div>';
    document.querySelectorAll('.enter-link').forEach(link => link.addEventListener('click', e => {
      e.preventDefault();
      if (document.body.classList.contains('door-opening')) return;
      document.body.classList.add('door-opening');
      document.querySelectorAll('.enter-link').forEach(el => el.setAttribute('aria-disabled', 'true'));
      $('shop-announcement').textContent = '叮铃，门打开了，欢迎来到猫咪糖水屋。';
      doorTimer = setTimeout(() => { navigate('scene'); }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 80 : 1150);
    }));
  }
  function prop(name, extra) { return '<div class="scene-prop prop-' + name + (extra ? ' ' + extra : '') + '" aria-hidden="true">' + ShopArt.prop(name) + '</div>'; }
  function scene() {
    $('view-scene').innerHTML = '<section id="scene-page"><div class="scene-heading"><div><p class="eyebrow">猫咪糖水屋 · 午后日常</p><h1>小猫都在，各忙各的。</h1><p>找到喜欢的猫咪，轻轻点一下。今天的甜，就交给它吧。</p></div><div class="scene-note"><span aria-hidden="true">☼</span> 阳光正好，适合发呆</div></div><div class="scene-frame"><div class="scene-corner">SLOW DAYS, SWEET MOMENTS</div><div class="shop-world" id="shop-world" role="group" aria-label="动态糖水店：五只猫咪分散在不同位置，点击任意一只开始对话"><div class="wall-panels" aria-hidden="true"></div><div class="wood-floor" aria-hidden="true"></div><div class="sunbeam" aria-hidden="true"></div><div class="wall-clock" aria-hidden="true"><i></i></div><div class="wall-picture" aria-hidden="true"><span>一碗甜<br>慢慢来</span><i>✿</i></div><div class="pendant" aria-hidden="true"><i></i></div>' + prop('window') + prop('shelf') + prop('display') + prop('chair') + prop('plant') + prop('bed') + prop('rug') + prop('counter') + '<div class="counter-note" aria-hidden="true">今日也要好好吃饭</div>' + CATS.map(c => '<button class="scene-cat character-' + c.pose + '" data-cat="' + c.id + '" aria-label="' + c.name + '，' + c.activity + '，擅长' + c.dish + '" aria-haspopup="dialog" aria-expanded="false"><span class="cat-hover">点我聊聊 ♡</span>' + ShopArt.cat(c.id, c.pose) + '<span class="cat-name">' + c.name + '<small>' + c.activity.replace('在', '') + '</small></span></button>').join('') + prop('laptop') + '<span class="floating-dust dust-one" aria-hidden="true"></span><span class="floating-dust dust-two" aria-hidden="true"></span><span class="floating-dust dust-three" aria-hidden="true"></span></div><div class="scene-bottom"><span><i aria-hidden="true">✦</i> 点击猫咪本体，和小猫师傅说说话</span><button id="motion-toggle" aria-pressed="false">暂停小动画 <span aria-hidden="true">Ⅱ</span></button></div></div><div class="scene-afterword"><span class="handwritten">有人打盹，有人玩耍。都有一碗甜，想做给你。</span><a href="#diy">想自己搭配？去小料台 ↗</a></div></section><section class="cat-dialog" id="cat-dialog" role="dialog" aria-modal="false" aria-labelledby="dialog-name" aria-describedby="dialog-speech" hidden></section><section class="cooking-overlay" id="cooking-overlay" role="dialog" aria-modal="true" aria-labelledby="cooking-title" hidden></section>';
    document.querySelectorAll('.scene-cat').forEach(button => button.addEventListener('click', () => openDialog(button.dataset.cat, button)));
    document.addEventListener('click', e => {
      if (state === STATES.DIALOG && !e.target.closest('.cat-dialog,.scene-cat')) closeDialog(false);
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && state === STATES.DIALOG) closeDialog(true);
      else if (e.key === 'Escape' && state === STATES.COOKING) cancelCooking();
    });
    window.addEventListener('resize', positionDialog);
    window.addEventListener('scroll', positionDialog, { passive: true });
    $('motion-toggle').addEventListener('click', function () {
      const paused = document.body.classList.toggle('motion-paused');
      this.setAttribute('aria-pressed', String(paused));
      this.innerHTML = paused ? '继续小动画 <span aria-hidden="true">▷</span>' : '暂停小动画 <span aria-hidden="true">Ⅱ</span>';
    });
  }
  function openDialog(id, trigger) {
    if (state !== STATES.SCENE && state !== STATES.DIALOG) return;
    selected = CATS.find(c => c.id === id);
    lastTrigger = trigger;
    setState(STATES.DIALOG);
    document.querySelectorAll('.scene-cat').forEach(button => button.setAttribute('aria-expanded', String(button === trigger)));
    $('cat-dialog').innerHTML = '<button class="dialog-close" id="close-dialog" aria-label="关闭猫咪对话">×</button><div class="dialog-heading"><span class="dialog-cat-art">' + ShopArt.cat(selected.id, 'serve') + '</span><div><span class="dialog-kicker">' + selected.breed + '小师傅</span><h2 id="dialog-name">' + selected.name + '</h2><p>拿手甜点 · <strong>' + selected.dish + '</strong></p></div></div><p class="dialog-speech" id="dialog-speech">喵嗷嗷～人类，你要我帮你制作' + selected.dish + '吗？我做的很好吃哟！</p><div class="dialog-actions"><button class="primary-button" id="say-yes">要哇要哇，谢谢小猫师傅</button><button class="secondary-button" id="say-no">不用啦我好饱，谢谢小猫师傅</button></div>';
    $('cat-dialog').hidden = false;
    positionDialog();
    $('close-dialog').addEventListener('click', () => closeDialog(true));
    $('say-no').addEventListener('click', () => { const name = selected.name; closeDialog(true); toast(name + '：喵～那下次再来呀'); });
    $('say-yes').addEventListener('click', () => startCooking('scene'));
    $('say-yes').focus({ preventScroll: true });
  }
  function positionDialog() {
    if (state !== STATES.DIALOG || !lastTrigger) return;
    const card = $('cat-dialog');
    if (innerWidth <= 640) { card.style.left = ''; card.style.top = ''; return; }
    const r = lastTrigger.getBoundingClientRect(), w = card.offsetWidth, h = card.offsetHeight;
    let left = r.right + 16;
    if (left + w > innerWidth - 18) left = r.left - w - 16;
    card.style.left = Math.max(18, Math.min(left, innerWidth - w - 18)) + 'px';
    card.style.top = Math.max(18, Math.min(r.top - 30, innerHeight - h - 18)) + 'px';
  }
  function closeDialog(restoreFocus) {
    if (state !== STATES.DIALOG) return;
    $('cat-dialog').hidden = true;
    document.querySelectorAll('.scene-cat').forEach(button => button.setAttribute('aria-expanded', 'false'));
    setState(STATES.SCENE);
    if (restoreFocus && lastTrigger) lastTrigger.focus({ preventScroll: true });
  }
  function startCooking(origin = 'scene') {
    if ((state !== STATES.DIALOG && state !== STATES.DIY) || making) return;
    cookingOrigin = origin;
    making = true;
    $('cat-dialog').hidden = true;
    document.querySelectorAll('.scene-cat').forEach(button => button.setAttribute('aria-expanded', 'false'));
    setState(STATES.COOKING);
    $('view-scene').inert = true;
    $('view-diy').inert = true;
    $('shop-header').inert = true;
    $('cooking-overlay').innerHTML = '<div class="cooking-card"><p class="eyebrow">小火慢煮 · 一点点心意</p><div class="cooking-illustration"><span class="cooking-cat">' + ShopArt.cat(selected.id, 'serve') + '</span><div class="little-pot"><i class="steam steam-a"></i><i class="steam steam-b"></i><i class="steam steam-c"></i><span class="pot-lid"></span><span class="pot-body"><b>♡</b></span><span class="pot-handle"></span><i class="cooking-spoon"></i></div></div><h2 id="cooking-title">' + selected.name + '精心制作中……</h2><p>' + (origin === 'diy' ? '你的专属糖水' : selected.dish) + '的香气，正在慢慢飘出来。</p><div class="making-status"><span id="making-step">温热底料</span><span id="making-percent">0%</span></div><div class="making-track" role="progressbar" aria-label="甜品制作进度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" id="making-progress"><span id="making-fill"></span></div><small>别着急，这一碗马上就好。</small><button class="cancel-cooking" id="cancel-cooking">取消，回到小店</button></div>';
    $('cooking-overlay').hidden = false;
    $('cancel-cooking').addEventListener('click', cancelCooking);
    $('cancel-cooking').focus({ preventScroll: true });
    const started = performance.now();
    let previous = -1;
    function tick(now) {
      if (state !== STATES.COOKING || !making) return;
      const ratio = Math.min(1, (now - started) / 3000), percent = Math.floor(ratio * 100);
      $('making-fill').style.transform = 'scaleX(' + ratio + ')';
      if (percent !== previous) {
        $('making-percent').textContent = percent + '%';
        $('making-progress').setAttribute('aria-valuenow', String(percent));
        $('making-step').textContent = percent < 33 ? '温热底料' : percent < 76 ? '轻轻搅拌' : '盛进小碗';
        previous = percent;
      }
      if (ratio < 1) frame = requestAnimationFrame(tick);
      else {
        making = false;
        completed = { cat: selected.id, mode: cookingOrigin, base: draft.base, items: { ...draft.items } };
        releaseCooking();
        navigate('complete');
      }
    }
    frame = requestAnimationFrame(tick);
  }
  function cancelCooking() {
    if (state !== STATES.COOKING) return;
    cancelAnimationFrame(frame);
    making = false;
    setState(cookingOrigin);
    releaseCooking();
    if (cookingOrigin === 'diy') $('diy-cook').focus({ preventScroll: true });
    else if (lastTrigger) lastTrigger.focus({ preventScroll: true });
  }
  function served() {
    selected = CATS.find(c => c.id === completed.cat) || CATS[0];
    const dish = completed.mode === 'diy' ? '我的专属糖水' : selected.dish;
    const illustration = completed.mode === 'diy' ? ShopArt.flatten(CatArt.bowl(completed.base, completed.items)) : ShopArt.dessert(selected.id);
    document.title = selected.name + '的' + dish + ' · 猫咪糖水屋';
    $('view-complete').innerHTML = '<section class="served-page"><a href="#scene" class="back-to-shop">← 回小店，看看大家</a><div class="served-layout"><div class="served-picture" role="img" aria-label="' + selected.name + '站在刚做好的' + dish + '旁边，摇着尾巴等你品尝"><div class="served-sun" aria-hidden="true"></div><span class="served-handwritten" aria-hidden="true">为你，认真煮的一碗。</span><div class="served-cat">' + ShopArt.cat(selected.id, 'serve') + '</div><div class="served-table" aria-hidden="true"></div><div class="served-dessert">' + illustration + '</div><span class="served-badge">小猫<br>手作</span><div id="love-burst" class="love-burst" aria-hidden="true"></div></div><div class="served-copy"><p class="eyebrow">叮，你的甜品好啦</p><h1>' + dish + '</h1><p class="served-message">' + selected.name + '做好啦！快尝尝我做的' + dish + '吧～</p><div class="dessert-receipt"><div><span>今日小师傅</span><strong>' + selected.name + ' · ' + selected.breed + '</strong></div><div><span>这一碗心意</span><strong>' + selected.note + '</strong></div><div><span>秘密配方</span><strong>一点耐心，很多很多喜欢</strong></div></div><p class="expectation">看，尾巴已经藏不住期待了。</p><button class="primary-button review-button" id="give-review">给好评 <span aria-hidden="true">☆</span></button><div class="review-feedback" id="review-feedback" role="status" aria-live="polite" hidden><div class="review-stars" aria-hidden="true"><span>★</span><span>★</span><span>★</span><span>★</span><span>★</span></div><p>谢谢你的好评，喵嗷嗷～</p><small>' + selected.name + '今天的开心，已经满格啦。</small></div><a class="another-cat" href="#scene">再去和别的小猫说说话 ↗</a></div></div></section>';
    $('give-review').addEventListener('click', function () {
      if (state !== STATES.COMPLETE) return;
      setState(STATES.REVIEW);
      history.replaceState(null, '', '#review');
      this.textContent = '已送出好评 ♡';
      this.disabled = true;
      $('review-feedback').hidden = false;
      $('love-burst').innerHTML = Array.from({ length: 9 }, (_, i) => '<span style="--i:' + i + ';--x:' + (i * 24 - 96) + 'px;--turn:' + (i * 13 - 50) + 'deg">' + (i % 2 ? '♡' : '✦') + '</span>').join('');
      $('shop-announcement').textContent = '谢谢你的好评，喵嗷嗷～';
    });
  }
  // The same document owns every view, including DIY. History records view changes only.
  function releaseCooking() {
    $('cooking-overlay').hidden = true;
    $('view-scene').inert = false;
    $('view-diy').inert = false;
    $('shop-header').inert = false;
  }
  function showView(view) {
    activeView = view;
    document.querySelectorAll('[data-view]').forEach(el => { el.hidden = el.dataset.view !== view; });
    document.querySelectorAll('#shop-header nav a').forEach(a => {
      if (a.hash === '#' + view) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    document.body.classList.remove('door-opening');
    document.querySelectorAll('.enter-link').forEach(el => el.removeAttribute('aria-disabled'));
    document.title = ({ entrance: '推门进店', scene: '小店日常', diy: '自由搭配', complete: '甜品做好啦' }[view]) + ' · 猫咪糖水屋';
  }
  function navigate(target, fromHistory = false) {
    if (!['entrance', 'scene', 'diy', 'complete', 'review'].includes(target)) target = 'scene';
    clearTimeout(doorTimer);
    cancelAnimationFrame(frame);
    making = false;
    releaseCooking();
    $('cat-dialog').hidden = true;
    document.querySelectorAll('.scene-cat').forEach(b => b.setAttribute('aria-expanded', 'false'));
    if ((target === 'complete' || target === 'review') && !completed) target = 'scene';
    const view = target === 'review' ? 'complete' : target;
    // Browser Back may restore any stable view, independent of transient dialogue/cooking.
    if (fromHistory) { state = target; document.body.dataset.state = state; }
    else if (state !== target && !setState(target)) return;
    if (view === 'complete') {
      served();
      if (target === 'review') {
        $('give-review').disabled = true;
        $('give-review').textContent = '已送出好评 ♡';
        $('review-feedback').hidden = false;
      }
    }
    if (view === 'diy') renderDIY();
    showView(view);
    if (!fromHistory && location.hash !== '#' + target) history.pushState(null, '', '#' + target);
    else if (fromHistory && location.hash !== '#' + target) history.replaceState(null, '', '#' + target);
    window.scrollTo(0, 0);
    $('shop-main').focus({ preventScroll: true });
  }
  const BASES = [{ id: 'coco', name: '椰奶底' }, { id: 'tea', name: '奶茶底' }, { id: 'brown', name: '红糖水底' }];
  const INGREDIENTS = [{ id: 'tofu', name: '豆腐花' }, { id: 'taro', name: '芋圆' }, { id: 'sago', name: '西米露' }, { id: 'chia', name: '奇亚籽' }, { id: 'coconut', name: '椰子脆' }, { id: 'hawthorn', name: '山楂' }, { id: 'jujube', name: '红枣片' }, { id: 'tapioca', name: '木薯圆' }];
  function diy() {
    $('view-diy').innerHTML = '<section class="comic-diy"><a href="#scene" class="back-to-shop">← 回店里看看</a><p class="eyebrow">今日配方 · 由你决定</p><h1>这一碗，自己来！</h1><p class="diy-intro">选个底，把喜欢的小料拖进碗里。小猫师傅帮你煮。</p><div class="diy-layout"><section class="diy-pantry"><h2>01 / 选一个糖水底</h2><div id="diy-bases" class="diy-bases"></div><h2>02 / 抓几块喜欢的</h2><div class="diy-tiles" id="diy-tiles">' + INGREDIENTS.map(i => '<button class="diy-tile" data-ingredient="' + i.id + '" aria-label="抓起' + i.name + '，拖到碗中">' + ShopArt.flatten(CatArt.ingredient(i.id)) + '<span>' + i.name + '</span></button>').join('') + '</div><p class="diy-help">按住小方块，拖进碗里。每种最多 3 份。<br>键盘：回车抓起 → Tab 到碗里 → 回车放下。</p></section><section class="diy-bowl-panel"><div class="diy-companion" id="diy-companion"></div><div id="diy-drop" class="diy-drop" tabindex="0" role="button" aria-label="放料框，按回车放下小料"><div id="diy-bowl"></div><span>把小料拖到这里 ↓</span></div><div id="diy-chips" class="diy-chips" aria-label="已加入的小料"></div><div class="diy-controls"><button class="primary-button" id="diy-cook">搭配好了，开始煮 →</button><button class="diy-clear" id="diy-clear">清空小料</button></div></section></div></section>';
    $('diy-bases').addEventListener('click', e => { const b = e.target.closest('[data-base]'); if (b) { draft.base = b.dataset.base; renderDIY(); } });
    $('diy-chips').addEventListener('click', e => { const b = e.target.closest('[data-remove]'); if (b) { if (--draft.items[b.dataset.remove] <= 0) delete draft.items[b.dataset.remove]; renderDIY(); } });
    $('diy-clear').addEventListener('click', () => { draft.items = {}; renderDIY(); });
    $('diy-cook').addEventListener('click', () => startCooking('diy'));
    setupDIYDrag();
  }
  function renderDIY() {
    $('diy-bases').innerHTML = BASES.map(b => '<button data-base="' + b.id + '" aria-pressed="' + (draft.base === b.id) + '">' + b.name + '</button>').join('');
    $('diy-bowl').innerHTML = ShopArt.flatten(CatArt.bowl(draft.base, draft.items));
    $('diy-companion').innerHTML = ShopArt.cat(selected.id, 'serve') + '<span>' + selected.name + '：慢慢放，我陪你。</span>';
    $('diy-chips').innerHTML = Object.entries(draft.items).map(([id, count]) => '<span>' + INGREDIENTS.find(i => i.id === id).name + ' ×' + count + '<button data-remove="' + id + '" aria-label="移除一份' + INGREDIENTS.find(i => i.id === id).name + '">×</button></span>').join('');
  }
  function setupDIYDrag() {
    let drag = null, ghost = null, scrollFrame = 0, keyItem = null;
    const zone = $('diy-drop');
    const inside = (x, y) => { const r = zone.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; };
    function cleanup() {
      if (drag) { try { drag.tile.releasePointerCapture(drag.id); } catch (_) {} drag.tile.classList.remove('dragging'); }
      drag = null; ghost?.remove(); ghost = null; cancelAnimationFrame(scrollFrame); zone.classList.remove('drag-over');
    }
    function clearKey() { keyItem = null; document.querySelectorAll('.diy-tile').forEach(b => b.classList.remove('picked')); }
    function add(id) { if ((draft.items[id] || 0) >= 3) { toast('已经放了三份，试试别的小料吧。'); return; } draft.items[id] = (draft.items[id] || 0) + 1; renderDIY(); toast(INGREDIENTS.find(i => i.id === id).name + '落进碗里啦！'); }
    function scroll() {
      if (!drag || !drag.moved) return;
      if (drag.y < 65) window.scrollBy(0, -Math.max(2, (65 - drag.y) / 6));
      if (drag.y > innerHeight - 65) window.scrollBy(0, Math.max(2, (drag.y - innerHeight + 65) / 6));
      zone.classList.toggle('drag-over', inside(drag.x, drag.y));
      scrollFrame = requestAnimationFrame(scroll);
    }
    $('diy-tiles').addEventListener('pointerdown', e => {
      const tile = e.target.closest('[data-ingredient]'); if (!tile || e.button !== 0 || !e.isPrimary) return;
      cleanup(); clearKey(); drag = { id: e.pointerId, item: tile.dataset.ingredient, tile, x: e.clientX, y: e.clientY, startX: e.clientX, startY: e.clientY, moved: false }; tile.setPointerCapture(e.pointerId);
    });
    document.addEventListener('pointermove', e => {
      if (!drag || drag.id !== e.pointerId) return;
      drag.x = e.clientX; drag.y = e.clientY;
      if (!drag.moved && Math.hypot(drag.x - drag.startX, drag.y - drag.startY) < 5) return;
      if (!drag.moved) { drag.moved = true; ghost = document.createElement('div'); ghost.className = 'diy-ghost'; ghost.innerHTML = ShopArt.flatten(CatArt.ingredient(drag.item)); ghost.setAttribute('aria-hidden', 'true'); document.body.append(ghost); drag.tile.classList.add('dragging'); scrollFrame = requestAnimationFrame(scroll); }
      ghost.style.left = drag.x + 'px'; ghost.style.top = drag.y + 'px';
      zone.classList.toggle('drag-over', inside(drag.x, drag.y));
    });
    document.addEventListener('pointerup', e => { if (!drag || drag.id !== e.pointerId) return; const id = drag.item, put = drag.moved && inside(e.clientX, e.clientY); cleanup(); if (put) add(id); else toast('按住小方块，拖进碗里吧。'); });
    document.addEventListener('pointercancel', cleanup); window.addEventListener('blur', cleanup);
    $('diy-tiles').addEventListener('keydown', e => { if (!['Enter', ' '].includes(e.key)) return; const tile = e.target.closest('[data-ingredient]'); if (!tile) return; e.preventDefault(); clearKey(); keyItem = tile.dataset.ingredient; tile.classList.add('picked'); toast('抓好啦，Tab 到放料框，再按回车。'); });
    zone.addEventListener('keydown', e => { if (!['Enter', ' '].includes(e.key)) return; e.preventDefault(); if (keyItem) { add(keyItem); clearKey(); } });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') { cleanup(); clearKey(); } });
    window.addEventListener('hashchange', () => { cleanup(); clearKey(); });
  }
  chrome();
  $('shop-main').innerHTML = '<div id="view-entrance" data-view="entrance"></div><div id="view-scene" data-view="scene" hidden></div><div id="view-diy" data-view="diy" hidden></div><div id="view-complete" data-view="complete" hidden></div>';
  entrance(); scene(); diy();
  // Overlays are siblings of the views, so they work for both scene and DIY.
  document.body.append($('cat-dialog'), $('cooking-overlay'));
  document.addEventListener('click', e => {
    const link = e.target.closest('a[href^="#"]');
    if (!link || link.classList.contains('enter-link') || !['#entrance', '#scene', '#diy', '#complete', '#review'].includes(link.hash)) return;
    e.preventDefault(); if (state === STATES.COOKING) cancelCooking(); navigate(link.hash.slice(1));
  });
  window.addEventListener('hashchange', () => navigate(location.hash.slice(1), true));
  const initial = location.hash.slice(1) || (page === 'entrance' ? 'entrance' : page === 'diy' ? 'diy' : 'scene');
  navigate(initial, true);
  window.addEventListener('pagehide', () => { cancelAnimationFrame(frame); clearTimeout(doorTimer); clearTimeout(toastTimer); });
  window.addEventListener('pageshow', e => { if (e.persisted) navigate(activeView, true); });
})();
