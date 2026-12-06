(function () {
  'use strict';
  const oldCat = ShopArt.cat, oldProp = ShopArt.prop;
  const boxes = {
    sleep: { x: 24, y: 48, w: 194, h: 106 },
    play: { x: 8, y: 12, w: 203, h: 154 },
    window: { x: 34, y: 2, w: 173, h: 173 },
    stretch: { x: 5, y: 5, w: 227, h: 170 },
    cashier: { x: 35, y: 0, w: 175, h: 177 },
    serve: { x: 8, y: 4, w: 221, h: 176 }
  };
  function image(src, rect) {
    return '<image href="' + src + '" x="' + rect.x + '" y="' + rect.y + '" width="' + rect.w + '" height="' + rect.h + '" preserveAspectRatio="xMidYMid meet"/>';
  }
  ShopArt.cat = function (id, pose) {
    const data = PaintedCats[(pose === 'serve' ? 'serve-' : 'idle-') + id];
    if (!data) return oldCat(id, pose);
    const box = boxes[pose] || boxes.serve;
    const scale = Math.min(box.w / data.width, box.h / data.height);
    const rect = { x: box.x + (box.w - data.width * scale) / 2, y: box.y + box.h - data.height * scale, w: data.width * scale, h: data.height * scale };
    let parts = image(data.body || data.src, rect);
    if (data.part) {
      const cls = data.partKind === 'paw' ? 'painterly-paw play-paw' : 'painterly-tail ' + (pose === 'serve' ? 'happy-tail' : 'window-tail');
      const origin = (rect.x + data.origin[0] * scale) + 'px ' + (rect.y + data.origin[1] * scale) + 'px';
      parts += '<g class="' + cls + '" style="transform-origin:' + origin + '">' + image(data.part, rect) + '</g>';
    }
    let accessory = '';
    if (pose === 'sleep') accessory = '<g class="sleep-z" fill="#ad9071" font-family="Georgia,serif"><text x="151" y="44" font-size="15">z</text><text x="174" y="29" font-size="20">Z</text><text x="198" y="12" font-size="14">z</text></g>';
    if (pose === 'play') accessory = '<g class="painterly-ball rolling-ball"><circle cx="217" cy="165" r="14" fill="#c78e79" stroke="#a7795e" stroke-width="1.5"/><path d="M206 157q18 4 21 20m-22-11q12 4 25-5m-20-9q-1 15 8 26" fill="none" stroke="#e8c5ac" stroke-width="1.4"/></g>';
    return '<svg viewBox="0 0 240 190" class="cat-drawing cat-' + pose + ' painted-cat" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg"><g class="painterly-body">' + parts + '</g>' + accessory + '</svg>';
  };
  ShopArt.prop = function (name) {
    if (name === 'chair') return '<img class="painted-chair" src="' + PaintedCats.chair.src + '" alt="" draggable="false">';
    return oldProp(name);
  };
})();
