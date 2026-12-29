// 風景の土台：ドット絵の描画部品、風景の登録、時間と季節での選択、画面での再生
(() => {
  'use strict';
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((n) => (n + .5) / 16);
  const TAU = Math.PI * 2;
  const rnd = (seed) => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  let soft = false;   // 画面が消えていても描けるよう、GPUを使わずに描く
  const layer = (W, H) => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c.getContext('2d', soft ? { willReadFrequently: true } : undefined); };
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const mod = (a, b) => (a % b + b) % b;

  // 色の帯を、網点でなめらかにつなぐ
  function sky(g, W, y0, y1, colors) {
    const n = colors.length - 1;
    for (let y = y0; y < y1; y++) {
      const f = (y - y0) / Math.max(1, y1 - y0 - 1) * n, i = Math.min(n - 1, Math.floor(f)), k = f - i;
      R(g, 0, y, W, 1, colors[i]);
      g.fillStyle = colors[i + 1];
      for (let x = 0; x < W; x++) if (k > BAYER[(y & 3) * 4 + (x & 3)]) g.fillRect(x, y, 1, 1);
    }
  }
  function disc(g, cx, cy, r, c) {
    g.fillStyle = c;
    for (let y = -Math.ceil(r); y <= r; y++) { const w = Math.floor(Math.sqrt(Math.max(0, r * r - y * y))); if (w > 0) g.fillRect(Math.round(cx) - w, Math.round(cy) + y, w * 2 + 1, 1); }
  }
  // 光の当たり方を4段階で塗り分けた丸（雲・木の葉のかたまり）
  function puff(g, cx, cy, r, pal, lx = -.5, ly = -.75) {
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
      const d = x * x + y * y;
      if (d > r * r) continue;
      const X = Math.round(cx + x), Y = Math.round(cy + y), z = Math.sqrt(1 - d / (r * r));
      const l = (x / r * lx + y / r * ly + z * .55 + .55) / 1.6 * (pal.length - .2) + (BAYER[(Y & 3) * 4 + (X & 3)] - .5) * .7;
      g.fillStyle = pal[Math.max(0, Math.min(pal.length - 1, Math.floor(l)))];
      g.fillRect(X, Y, 1, 1);
    }
  }
  function sprite(g, x, y, rows, cm, flip) {
    rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) { const c = cm[row[i]]; if (c) R(g, x + (flip ? row.length - 1 - i : i), y + j, 1, 1, c); } });
  }
  const stars = (g, W, H, n, r, colors = ['#FFFDF6', '#B5EEFF', '#8F8AC8']) => { for (let i = 0; i < n; i++) R(g, r() * W, r() * H, 1, 1, colors[Math.floor(r() * colors.length)]); };
  function fall(list, W, H, t, draw) { for (const p of list) draw(mod(p.x + Math.sin(t * p.s + p.p) * p.a + t * p.vx, W + 10) - 5, mod(p.y + t * p.vy, H + 10) - 5, p); }
  const flakes = (n, W, H, r, vy, vx = 0, a = 6) => Array.from({ length: n }, () => ({ x: r() * W, y: r() * H, s: .5 + r(), p: r() * TAU, a: r() * a, vy: vy * (.6 + r() * .8), vx: vx * (.6 + r() * .8), z: r() }));

  /* ---------- 風景の部品 ---------- */
  const glow = (g, x, y, s, c, a = .2) => { g.globalAlpha = a; disc(g, x, y, s, c); g.globalAlpha = a * .9; disc(g, x, y, s * .55, c); g.globalAlpha = 1; };
  const ridge = (g, W, H, f, c) => { for (let x = 0; x < W; x++) R(g, x, f(x), 1, H, c); };
  const roofTri = (g, x, y, w, h, c) => { for (let i = 0; i < h; i++) R(g, x - w / 2 * (i / h), y + i, w * (i / h) + 1, 1, c); };
  function person(g, x, y, c, hair = '#3A2A3A', step = 0, s = 1) {   // 足元が y
    R(g, x - 2 * s, y - 4 * s, 2 * s, (4 - (step > 0)) * s, '#2A2844'); R(g, x + s, y - 4 * s, 2 * s, (4 - (step < 0)) * s, '#2A2844');
    R(g, x - 3 * s, y - 11 * s, 7 * s, 7 * s, c); R(g, x - 2 * s, y - 16 * s, 5 * s, 5 * s, '#FFD9B8'); R(g, x - 3 * s, y - 17 * s, 7 * s, 3 * s, hair); R(g, x - 3 * s, y - 17 * s, 2 * s, 5 * s, hair);
  }
  function bush(g, r, x, y, w, h, s, pal, n) { const L = Array.from({ length: n }, () => [x + (r() - .5) * w, y - r() * h, Math.max(2, Math.round(s * (.6 + r() * .6)))]).sort((a, b) => a[1] - b[1]); for (const p of L) puff(g, p[0], p[1], p[2], pal); }
  const GREEN = ['#1F5A48', '#2F8054', '#5FB060', '#A8DC78'];
  const chochin = (g, x, y, s, c = '#FF6B4A') => { glow(g, x, y, s * 2.6, '#FFB04D', .16); for (let i = -s; i <= s; i++) { const w = Math.sqrt(1 - (i / (s + .6)) ** 2) * s * .85; R(g, x - w, y + i, w * 2 + 1, 1, i % 3 ? c : '#C8402F'); } R(g, x - s * .4, y - s - 1, s * .8 + 1, 2, '#2A2030'); R(g, x - s * .4, y + s, s * .8 + 1, 2, '#2A2030'); };

  // だ円・ななめの線・台形
  function ell(g, cx, cy, rx, ry, c) { g.fillStyle = c; for (let y = -Math.floor(ry); y <= ry; y++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y / (ry + .5)) ** 2))); g.fillRect(Math.round(cx) - w, Math.round(cy) + y, w * 2 + 1, 1); } }
  function line(g, x0, y0, x1, y1, c, w = 1) { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) R(g, x0 + (x1 - x0) * i / n - (w - 1) / 2, y0 + (y1 - y0) * i / n - (w - 1) / 2, w, w, c); }
  function trap(g, y0, y1, l0, r0, l1, r1, c) { for (let y = Math.round(y0); y < y1; y++) { const k = (y - y0) / (y1 - y0), a = l0 + (l1 - l0) * k; R(g, a, y, r0 + (r1 - r0) * k - a, 1, c); } }

  /* ---------- 登録と選択 ---------- */
  const ALL = new Map();
  const SEASONS = ['winter', 'spring', 'summer', 'autumn'], TIMES = ['morning', 'noon', 'evening', 'night', 'midnight'];
  function add(key, scene) { ALL.set(key, scene); }
  // 今の季節・時間に合う風景を先頭に、残りを後ろに並べる
  function choices(date = new Date()) {
    const season = SEASONS[Math.floor((date.getMonth() + 1) % 12 / 3)], time = TIMES[Mix.slot(date).band];
    const pick = (tag) => [...ALL.keys()].filter((k) => ALL.get(k).when.includes(tag));
    const seasonal = pick(`${season}-${time}`), always = pick(`all-${time}`).filter((k) => !seasonal.includes(k));
    const now = [...seasonal, ...always];
    return { seasonal, always, all: [...now, ...[...ALL.keys()].filter((k) => !now.includes(k))] };
  }
  const seed = (name) => rnd(name.length * 7919 + name.charCodeAt(0));

  // プレイリストの画像用に、小さく描いた1枚を作る
  const made = new Map();
  function thumb(name) {
    if (!ALL.has(name)) name = 'highway';
    if (!ALL.has(name)) return '';
    if (!made.has(name)) {
      const c = layer(144, 144);
      ALL.get(name).make(144, 144, seed(name))(c, 12.4);
      made.set(name, c.canvas.toDataURL());
    }
    return made.get(name);
  }

  // ロック画面用：正方形の絵を1コマずつ画像にする。描けなかったときは空を返す
  function filmstrip(name, size = 150, zoom = 4) {
    const quiet = (work) => { soft = true; try { return work(); } catch (e) { console.error(name, e); return ''; } finally { soft = false; } };
    return quiet(() => {
      const small = layer(size, size), big = layer(size * zoom, size * zoom), draw = ALL.get(name).make(size, size, seed(name));
      big.imageSmoothingEnabled = false;
      return (t) => quiet(() => {
        small.globalAlpha = 1;
        draw(small, t);
        if (!small.getImageData(size >> 1, size >> 1, 1, 1).data[3]) return '';
        big.drawImage(small.canvas, 0, 0, size * zoom, size * zoom);
        return big.canvas.toDataURL();
      });
    }) || (() => '');
  }

  // 画面に貼り付けて動かす。1ドット＝画面の2px
  function player(canvas) {
    const g = canvas.getContext('2d'), still = matchMedia('(prefers-reduced-motion: reduce)');
    let name = null, draw = null, W = 0, H = 0, timer = null;
    const size = () => {
      const w = Math.max(80, Math.round(canvas.clientWidth / 2)), h = Math.max(80, Math.round(canvas.clientHeight / 2));
      if (w === W && h === H) return false;
      canvas.width = W = w; canvas.height = H = h;
      return true;
    };
    // 描けない風景があったら、首都高に切り替える
    const safe = (work) => { try { work(); } catch (e) { console.error(name, e); if (name !== 'highway') { name = 'highway'; build(); } } };
    const frame = () => { if (draw) safe(() => { g.globalAlpha = 1; draw(g, performance.now() / 1000); }); };
    const build = () => safe(() => { if (!ALL.has(name)) { draw = null; return; } draw = ALL.get(name).make(W, H, seed(name)); });
    return {
      show(next) { const resized = size(); if (next !== name || resized || !draw) { name = next; build(); } frame(); },
      play() { clearInterval(timer); if (!still.matches) timer = setInterval(() => { if (!document.hidden) { if (size()) build(); frame(); } }, 80); },
      stop() { clearInterval(timer); timer = null; },
      label: () => ALL.get(name)?.title || '', name: () => name
    };
  }
  window.Scenes = {
    add, player, choices, thumb, filmstrip,
    title: (name) => ALL.get(name).title,
    get names() { return [...ALL.keys()]; },
    // 夕方から深夜の、落ち着いた風景（ランキング用）
    get moody() { return [...ALL.keys()].filter((k) => ALL.get(k).when.length && ALL.get(k).when.every((w) => /evening|night/.test(w)) && !['dinoValley', 'unicornNight', 'treeHouse', 'kotatsu', 'festival', 'arcade'].includes(k)); },
    kit: { BAYER, TAU, rnd, layer, R, mod, sky, disc, puff, sprite, stars, fall, flakes, glow, ridge, roofTri, person, bush, GREEN, chochin, ell, line, trap }
  };
})();
