// プレイヤーの風景。画像は使わず、ドット絵をその場で描いて動かす
(() => {
  'use strict';
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((n) => (n + .5) / 16);
  const TAU = Math.PI * 2;
  const rnd = (seed) => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const layer = (W, H) => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c.getContext('2d'); };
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

  /* ---------- 入道雲 ---------- */
  function cumulus(look) {
    const L = {
      morning: { sky: ['#6FB6E8', '#A9DCF2', '#FFE9C9', '#FFD3B0'], cloud: ['#C99BB5', '#E9B9C0', '#FFDCC8', '#FFF3DE', '#FFFDF6'], sea: ['#7FC4D8', '#3F8FB8'], glint: '#FFF3DE', hill: ['#2F6B57', '#4A9468', '#7BC27A'] },
      noon: { sky: ['#0F5FC9', '#1F86E5', '#46B2F5', '#9FE2FF'], cloud: ['#6F9BCB', '#A3C8E8', '#D5ECFA', '#F6FCFF', '#FFFFFF'], sea: ['#2FA5D8', '#0F62A8'], glint: '#E8FBFF', hill: ['#1F6B45', '#3E9B4F', '#8AD05A'] },
      evening: { sky: ['#3B2F78', '#8E4B9A', '#F0708A', '#FFB765'], cloud: ['#5A3F86', '#94508F', '#E0707F', '#FFA873', '#FFE2A0'], sea: ['#D9708A', '#4B3A80'], glint: '#FFE2A0', hill: ['#231B4A', '#33265F', '#4B3576'] }
    }[look];
    return (W, H, r) => {
      const bg = layer(W, H), sea = Math.round(H * .74);
      sky(bg, W, 0, sea, L.sky);
      const cw = W + 60, cloud = layer(cw, H), cx = cw * .56;
      const P = [];
      for (let i = 0; i < 70; i++) {   // 下は広く、上へ細く積み上がる
        const k = i / 70, spread = (1 - k) ** .7 * W * .46 + 9, y = sea - 6 - k * H * .56;
        P.push([cx + (r() - .5) * 2 * spread * (.55 + r() * .45), y + (r() - .5) * 12, 8 + (1 - k) * 9 + r() * 9]);
      }
      for (let i = 0; i < 7; i++) P.push([cx + (r() - .5) * W * .5, sea - H * .58 + r() * 9, 10 + r() * 9]);   // 上のかなとこ
      P.sort((a, b) => a[1] - b[1]);
      for (const p of P) puff(cloud, p[0], p[1], Math.round(p[2]), L.cloud);
      for (let i = 0; i < 16; i++) puff(cloud, r() * cw, sea - 2 + r() * 4, 4 + Math.round(r() * 5), L.cloud);
      const front = layer(W, H);
      sky(front, W, sea, Math.round(H * .9), L.sea);
      R(front, 0, sea, W, 1, L.glint);
      for (let x = 0; x < W; x++) {
        const y = H * .9 - Math.sin(x / W * 3 + .3) * H * .055;
        for (let Y = Math.round(y); Y < H; Y++) R(front, x, Y, 1, 1, L.hill[Y < y + 2 ? 2 : (Y - y) / 16 + (r() - .5) * .8 > .8 ? 0 : 1]);
        if (r() < .5) R(front, x, y - 1 - r() * 3, 1, 3, L.hill[2]);
      }
      const px = Math.round(W * .82), py = H * .52;   // 電柱
      R(front, px, py, 3, H * .4, L.hill[0]); R(front, px - 7, py + 5, 17, 2, L.hill[0]); R(front, px - 5, py + 12, 13, 2, L.hill[0]);
      for (const [a, b] of [[-7, 5], [9, 5], [-5, 12]]) for (let x = 0; x < px + a; x++) R(front, x, py + b + Math.sin(x / (px + a) * Math.PI) * 9 - 1, 1, 1, L.hill[0]);
      const glints = Array.from({ length: 40 }, () => [r() * W, sea + 3 + r() * (H * .13), r() * 9]);
      return (g, t) => {
        g.drawImage(bg.canvas, 0, 0);
        g.drawImage(cloud.canvas, -30 + Math.round(Math.sin(t / 40) * 28), 0);
        const x = W + 40 - mod(t * 5, W + 180), y = H * .13 + x * .05;   // ひこうき雲
        for (let i = 6; i < 70; i++) if (i < 45 || i % 2) R(g, x + i, y + i * .05, 1, i < 34 ? 2 : 1, '#FFFFFF');
        R(g, x, y, 6, 2, '#FFFFFF'); R(g, x + 2, y - 2, 2, 5, '#E3ECF5');
        g.drawImage(front.canvas, 0, 0);
        for (const [a, b, p] of glints) if (Math.sin(t * 2 + p) > .2) R(g, a, b, 3 + (p % 3), 1, L.glint);
      };
    };
  }

  /* ---------- 雪道の柴犬と小学生 ---------- */
  const KID = ['...yyyyy...', '..yyyyyyy..', '.yyyyyyyyy.', '..hhhsss...', '..hhsssks..', '..hhsssss..', '...rrrrr...', '.RRbbbbb...', 'RRRbbbbbb..', 'RRRbbbbbbb.', 'RRRbbbbb.g.', 'RRRbbbbb...', '.RRbbbbb...', '...nnnnn...', '...nnnnn...'];
  const LEGS = [['...nn.nn...', '..kk...kk..', '..www..www.'], ['....nnn....', '....kkk....', '....wwww...'], ['...nn.nn...', '...kk.kk...', '...www.www.'], ['....nnn....', '....kkk....', '....wwww...']];
  const DOG = ['.oo.........o.o...', 'owwo........ooo...', 'o.oo.......ooooo..', '..oo.......okoko..', '..oooooooooooowwwk', '..ooooooooooowwww.', '..oooooooooorrwo..', '..owwooooooowww...', '...wwwwwwwwwww....'];
  const PAWS = [['..oo.o...o.oo.....', '..o...o.o...o.....', '.ww..ww.ww..ww....'], ['...oo.....oo......', '...oo.....oo......', '...ww.....ww......'], ['..o.oo..oo..o.....', '..o..o.o...oo.....', '..ww.wwww..ww.....'], ['...oo.....oo......', '...oo.....oo......', '...ww.....ww......']];
  function snowWalk(look) {
    const night = look === 'night', L = {
      day: { sky: ['#8FB4D6', '#B9D2E6', '#E3EDF3'], far: '#A8BFD4', roof: '#F4F9FD', wall: ['#8C7B8E', '#A58C82', '#7889A3'], ground: ['#F7FBFE', '#DCE8F2', '#B9CDE0'], win: '#5E7290', pole: '#5C647C' },
      evening: { sky: ['#54478C', '#B8688F', '#FFB58A'], far: '#8B6596', roof: '#FFE3D6', wall: ['#5D4A78', '#74506F', '#4C4A7C'], ground: ['#FFE6DB', '#E6BFCB', '#AD8DB6'], win: '#FFD978', pole: '#3F3565' },
      night: { sky: ['#0E1233', '#1D2454', '#36407C'], far: '#27305F', roof: '#A9B8E0', wall: ['#2A2C57', '#352F56', '#232B50'], ground: ['#B4C3E8', '#8494C6', '#56659C'], win: '#FFD978', pole: '#191B3C' }
    }[look];
    return (W, H, r) => {
      const bg = layer(W, H), gy = Math.round(H * .74), TW = W * 2;
      sky(bg, W, 0, gy, L.sky);
      if (night) stars(bg, W, H * .3, 30, r);
      for (let x = 0; x < W; x++) R(bg, x, gy - H * .22 - Math.sin(x / 26) * 9 - Math.sin(x / 9) * 3, 1, H * .3, L.far);
      const town = layer(TW, H);
      for (let x = 0, i = 0; x < TW - 30; i++) {
        const w = 38 + r() * 26, h = 30 + r() * 22, y = gy - h, wall = L.wall[i % 3];
        R(town, x, y, w, h, wall);
        for (let k = 0; k < 9; k++) R(town, x - 4 + k * 1.6, y - k, w + 8 - k * 3.2, 1, k < 1 ? L.ground[2] : L.roof);
        for (let a = x + 6; a < x + w - 11; a += 15) { const lit = L.win === '#FFD978' ? r() < .7 : false; R(town, a, y + 8, 9, 9, L.pole); R(town, a + 1, y + 9, 7, 7, lit ? L.win : '#5E7290'); R(town, a + 4, y + 9, 1, 7, L.pole); R(town, a - 1, y + 17, 11, 2, L.roof); }
        R(town, x + w * .4, gy - 15, 9, 15, L.pole);
        x += w + 5 + r() * 14;
      }
      for (let x = 0; x < TW; x += 5) { R(town, x, gy - 9, 4, 9, L.wall[2]); R(town, x, gy - 11, 5, 3, L.roof); }
      const poles = layer(TW, H);
      for (let i = 0; i < 2; i++) {
        const x = 40 + i * W, y = H * .2;
        R(poles, x, y, 4, gy - y + 5, L.pole); R(poles, x - 9, y + 6, 22, 2, L.pole); R(poles, x - 9, y + 4, 22, 2, L.roof); R(poles, x - 6, y + 14, 16, 2, L.pole); R(poles, x + 5, y + 18, 6, 9, L.pole);
        for (const b of [6, 14]) for (let k = 0; k < W; k++) R(poles, mod(x + k, TW), y + b + Math.sin(k / W * Math.PI) * 12, 1, 1, L.pole);
        if (night) { R(poles, x + 4, y + 34, 9, 2, L.pole); R(poles, x + 10, y + 36, 5, 2, '#FFF1B8'); }
      }
      const ground = layer(TW, H);
      sky(ground, TW, gy, H, [L.ground[1], L.ground[0], L.ground[0], L.ground[2]]);
      for (let i = 0; i < 90; i++) R(ground, r() * TW, gy + 6 + r() * (H - gy), 4 + r() * 12, 1, L.ground[1 + (r() < .4)]);
      const far = flakes(50, W, H, r, 14, -5), near = flakes(26, W, H, r, 30, -12);
      const loop = (g, c, x) => { const o = -Math.round(mod(x, TW)); g.drawImage(c.canvas, o, 0); g.drawImage(c.canvas, o + TW, 0); };
      const kid = { y: '#FFD23F', h: '#3A2A34', s: '#FFD9B8', k: '#2E2A5E', r: '#FFFDF6', R: '#E0314F', b: '#3C6FD0', g: '#FFFDF6', n: '#2E3A6B', w: '#8A4B32' };
      const dog = { o: '#D98840', w: '#FFF6E6', k: '#2E2A34', r: '#E0314F' };
      return (g, t) => {
        g.drawImage(bg.canvas, 0, 0);
        fall(far, W, H, t, (x, y) => R(g, x, y, 1, 1, '#FFFFFF'));
        loop(g, town, t * 11); loop(g, ground, t * 18); loop(g, poles, t * 18);
        if (night) for (let i = 0; i < 2; i++) {   // 街灯の光
          const x = mod(40 + i * W - t * 18 + 60, TW) - 60 + 12, y = H * .2 + 38;
          g.globalAlpha = .13; for (let k = 0; k < gy - y + 14; k += 2) R(g, x - k * .42, y + k, k * .84 + 4, 2, '#FFE9A0'); g.globalAlpha = 1;
        }
        const f = Math.floor(t * 5) % 4, y = Math.round(H * .885), bob = f % 2, x = Math.round(W * .3), big = 2;
        g.save(); g.translate(x, y); g.scale(big, big);
        g.globalAlpha = .25; R(g, 0, 1, 11, 1, '#2E2A5E'); R(g, 21, 1, 14, 1, '#2E2A5E'); g.globalAlpha = 1;
        sprite(g, 0, -17 - bob, KID, kid); sprite(g, 0, -2, LEGS[f], kid);
        for (let i = 0; i < 23; i++) R(g, 9 + i, -7 + Math.sin(i / 22 * Math.PI) * 3 - bob + i / 22 * 2, 1, 1, '#E0314F');   // リード
        sprite(g, 20, -11 - (1 - bob), DOG, dog); sprite(g, 20, -2, PAWS[f], dog);
        g.restore();
        fall(near, W, H, t, (a, b) => R(g, a, b, 2, 2, '#FFFFFF'));
      };
    };
  }

  /* ---------- 深夜の首都高（車内から） ---------- */
  function highway() {
    return (W, H, r) => {
      const bg = layer(W, H), hz = Math.round(H * .5), cx = W * .54;
      sky(bg, W, 0, hz, ['#070A22', '#131544', '#2B2466', '#5B3277']);
      stars(bg, W, hz * .5, 26, r);
      disc(bg, W * .2, H * .14, 7, '#FFF1B8'); disc(bg, W * .2 + 3, H * .14 - 2, 6, '#0B0E2C');
      const lights = [];
      for (const [n, c, w, hh] of [[16, '#1B1B4B', 13, .3], [13, '#121238', 17, .23]]) for (let i = 0; i < n; i++) {
        const x = i / n * (W + 20) - 10 + r() * 6, h = H * hh * (.35 + r() * .75), bw = w + r() * 9;
        R(bg, x, hz - h, bw, h, c);
        for (let a = x + 2; a < x + bw - 2; a += 3) for (let b = hz - h + 3; b < hz - 2; b += 4) if (r() < .42) R(bg, a, b, 1.6, 2, ['#FFD978', '#FFEFC0', '#8FD8FF', '#FF9CC4'][Math.floor(r() * r() * 4)]);
        if (h > H * .19) { R(bg, x + bw / 2, hz - h - 5, 1, 5, c); lights.push([x + bw / 2, hz - h - 6, r() * 3]); }
      }
      const tx = W * .75, th = H * .34;   // 東京タワー
      for (let y = 0; y < th; y++) {
        const w = 1 + (y / th) ** 2.3 * 17, Y = hz - th + y, c = Math.floor(y / 9) % 2 ? '#FFE3C2' : '#FF6B3D';
        if (y < th * .3) R(bg, tx - w / 2, Y, w + 1, 1, c);
        else { R(bg, tx - w, Y, 2.4, 1, c); R(bg, tx + w - 1, Y, 2.4, 1, c); if (y % 6 === 0) R(bg, tx - w, Y, w * 2, 1, '#FF8F4D'); const z = w * 2 * mod(y, 12) / 12; R(bg, tx - w + z, Y, 1, 1, '#FFB070'); R(bg, tx + w - z, Y, 1, 1, '#FFB070'); }
      }
      R(bg, tx - 5, hz - th * .5, 12, 4, '#FFF1B8'); R(bg, tx - 2, hz - th * .77, 6, 3, '#FFF1B8'); lights.push([tx, hz - th - 1, 0]);
      const car = layer(W, H), K = '#0A0A1C', D = '#1A1938';   // 車内
      for (let y = 0; y < H * .8; y++) { const e = Math.max(0, 15 - y * .13); R(car, 0, y, e, 1, K); R(car, W - e, y, e, 1, K); }
      R(car, 0, 0, W, 6, K); R(car, W * .4, 5, 38, 11, K); R(car, W * .4 + 2, 6, 34, 7, '#2A2C62'); R(car, W * .4 + 6, 9, 3, 2, '#FFF1B8'); R(car, W * .4 + 14, 9, 3, 2, '#FFF1B8');
      for (let x = 0; x < W; x++) { const y = H * .8 - Math.sin(x / W * Math.PI) * 7; R(car, x, y, 1, H, K); R(car, x, y, 1, 2, D); }
      const sx = W * .73, sy = H * 1.0;   // ハンドルと計器（右ハンドル）
      R(car, sx - 30, H * .815, 60, 19, '#11112B');
      for (const [a, c] of [[-15, '#35C8F5'], [15, '#FF9CC4']]) for (let k = 0; k < 26; k++) { const q = Math.PI * (.85 + k / 25 * 1.3); R(car, sx + a + Math.cos(q) * 9, H * .87 + Math.sin(q) * 8, 1, 1, c); }
      for (let q = 0; q < TAU; q += .008) for (let k = 0; k < 6; k++) R(car, sx + Math.cos(q) * (40 - k), sy + Math.sin(q) * (31 - k * .8), 1, 1, k < 1 ? '#34325E' : '#1D1B3A');
      R(car, sx - 36, sy - 3, 72, 9, '#1D1B3A');
      R(car, W * .22, H * .85, 44, 22, '#11112B'); R(car, W * .22 + 1, H * .85 + 1, 42, 20, '#1E2E5C');   // オーディオ画面
      return (g, t) => {
        g.drawImage(bg.canvas, 0, 0);
        for (const [x, y, p] of lights) if (mod(t + p, 2.4) < 1.2) R(g, x, y, 2, 2, '#FF3B4E');
        for (let y = hz; y < H * .82; y++) {   // 道路
          const k = (y - hz + 1) / (H * .82 - hz), z = 1 / k, w = W * .95 * k;
          R(g, 0, y, W, 1, '#0D0E2A'); R(g, cx - w, y, w * 2, 1, mod(z * 3 + t * 9, 6) < 3 ? '#23244A' : '#262850');
          const on = mod(z * 2.2 + t * 6, 2) < 1;
          if (on) { R(g, cx - w * .33, y, Math.max(1, 4 * k), 1, '#F4F1FF'); R(g, cx + w * .33, y, Math.max(1, 4 * k), 1, '#F4F1FF'); }
          R(g, cx - w * .97, y, Math.max(1, 3 * k), 1, '#FFD23F'); R(g, cx + w * .95, y, Math.max(1, 3 * k), 1, '#FFD23F');
          R(g, cx - w - 7 * k, y - 14 * k, Math.max(1, 6 * k), 14 * k + 1, '#3D3C6E'); R(g, cx + w, y - 14 * k, Math.max(1, 6 * k), 14 * k + 1, '#3D3C6E');
        }
        for (let i = 7; i >= 0; i--) {   // 流れる街灯
          const k = 1 / (1 + mod(i - t * 1.6, 8) * 1.5), y = hz + (H * .82 - hz) * k, h = H * .75 * k;
          for (const s of [-1, 1]) {
            const x = cx + s * W * 1.02 * k;
            R(g, x, y - h, Math.max(1, 3 * k), h, '#4A4980'); R(g, Math.min(x, x - s * 17 * k), y - h, 17 * k + 1, Math.max(1, 2 * k), '#4A4980');
            g.globalAlpha = .28; disc(g, x - s * 17 * k, y - h + 2 * k, 9 * k + 1, '#FFB04D'); g.globalAlpha = 1;
            R(g, x - s * 17 * k - 3 * k, y - h, Math.max(1, 7 * k), Math.max(1, 3 * k), '#FFE9A0');
          }
        }
        for (const [o, l, c] of [[0, -.02, '#C93A55'], [1.7, -.64, '#7A83C8']]) {   // 前を走る車
          const k = .2 + .05 * Math.sin(t * .4 + o), x = cx + W * .95 * k * l, y = hz + (H * .82 - hz) * k, w = 74 * k;
          R(g, x - w / 2, y - w * .52, w, w * .46, c); R(g, x - w * .36, y - w * .85, w * .72, w * .36, '#1A1A40'); R(g, x - w * .42, y - w * .1, w * .2, w * .14, K); R(g, x + w * .22, y - w * .1, w * .2, w * .14, K);
          g.globalAlpha = .35; disc(g, x - w * .38, y - w * .32, w * .17, '#FF3B4E'); disc(g, x + w * .38, y - w * .32, w * .17, '#FF3B4E'); g.globalAlpha = 1;
          R(g, x - w * .46, y - w * .38, w * .2, w * .12, '#FF5C68'); R(g, x + w * .26, y - w * .38, w * .2, w * .12, '#FF5C68');
        }
        g.drawImage(car.canvas, 0, 0);
        const q = -2.2 + Math.sin(t * .7) * .12;
        for (let k = 0; k < 7; k++) { R(g, sx - 15 + Math.cos(q) * k, H * .87 + Math.sin(q) * k, 1, 1, '#FFFDF6'); R(g, sx + 15 + Math.cos(q + .8) * k, H * .87 + Math.sin(q + .8) * k, 1, 1, '#FFFDF6'); }
        for (let i = 0; i < 9; i++) { const h = 3 + Math.abs(Math.sin(t * 3 + i * 1.7) + Math.sin(t * 5.1 + i)) * 6; R(g, W * .22 + 5 + i * 4, H * .85 + 19 - h, 3, h, ['#35C8F5', '#8E5CF0', '#FF3F8E'][i % 3]); }
      };
    };
  }

  /* ---------- 川沿いの並木（桜・銀杏・紅葉） ---------- */
  function avenue(look) {
    const L = {
      sakuraDay: { sky: ['#6FBDF0', '#A8DCF6', '#E3F5FB'], leaf: ['#D9759F', '#F29CBE', '#FFC3DA', '#FFE6F0'], trunk: '#6B4454', river: ['#8FD0E8', '#5BA3CC'], bank: ['#5FA35C', '#8CCB6B'], petal: ['#FFC3DA', '#FFE6F0'] },
      sakuraEve: { sky: ['#7A5AA8', '#E48AA5', '#FFCBA0'], leaf: ['#A8527F', '#D9759F', '#FFA8B8', '#FFDCC8'], trunk: '#4A2F4E', river: ['#F0A0A8', '#8466A8'], bank: ['#4F6B62', '#7F8F68'], petal: ['#FFC3DA', '#FFE6D8'] },
      sakuraNight: { sky: ['#0C1036', '#1C1D55', '#40306F'], leaf: ['#7A3F78', '#B65C93', '#EE8DB6', '#FFD0E0'], trunk: '#23183A', river: ['#38346F', '#15173F'], bank: ['#1E3340', '#2F4A48'], petal: ['#FFC3DA', '#EE8DB6'], lantern: true },
      ginkgo: { sky: ['#4E9FE0', '#8FCBF0', '#DDF0F5'], leaf: ['#B87A18', '#E0A420', '#FFCB3A', '#FFEB8A'], trunk: '#5A4238', river: ['#8CC0D8', '#5088B0'], bank: ['#C79A3A', '#E8C050'], petal: ['#FFCB3A', '#FFEB8A'] },
      maple: { sky: ['#8FA8D8', '#D8C8DC', '#FFE3C2'], leaf: ['#8E2430', '#C83C30', '#EE6A38', '#FFA552'], trunk: '#432C30', river: ['#B8B8D0', '#6F80A8'], bank: ['#9A5A38', '#C88045'], petal: ['#EE6A38', '#C83C30', '#FFA552'] }
    }[look];
    return (W, H, r) => {
      const bg = layer(W, H), hz = Math.round(H * .54), cx = W * .5;
      sky(bg, W, 0, hz, L.sky);
      if (L.lantern) { stars(bg, W, H * .3, 40, r); disc(bg, W * .5, H * .15, 9, '#FFF1B8'); }
      const fuji = H * .2, fw = W * .42;   // 遠くの山
      for (let y = 0; y < fuji; y++) { const w = 7 + (y / fuji) ** 1.35 * fw; R(bg, cx - w, hz - fuji + y, w * 2, 1, y < fuji * .3 + Math.sin(y * 9) ? '#F4F8FF' : L.lantern ? '#2C2C66' : '#7F97C4'); }
      for (let x = 0; x < W; x++) if (Math.abs(x - cx) < fw) for (let y = 0; y < 4; y++) R(bg, x, hz - fuji * .7 + (Math.sin(x * .9) + 1) * 3 + y, Math.abs(x - cx) < 9 + fw * .19 ? 1 : 0, 1, L.lantern ? '#2C2C66' : '#7F97C4');
      sky(bg, W, hz, H, L.river);
      for (let y = hz; y < H; y++) { const k = (y - hz) / (H - hz), w = 7 + k * W * .36; for (const s of [0, 1]) { const x = s ? cx + w : 0; R(bg, x, y, s ? W : cx - w, 1, L.bank[0]); R(bg, s ? x : cx - w - 2 - k * 3, y, 2 + k * 3, 1, L.bank[1]); } }
      const petal = (g, x, y) => R(g, x, y, 1, 1, L.petal[0]);
      for (let i = 0; i < 240; i++) petal(bg, r() * W, hz + 6 + r() * (H - hz));
      const lamps = [];
      for (let i = 0; i < 6; i++) {   // 奥から手前へ木を並べる
        const k = .16 + (i / 5) ** 1.5 * .84;
        for (const s of [-1, 1]) {
          const x = cx + s * (12 + k * W * .5), y = hz + k * (H - hz) * .74, h = H * .4 * k + 7, tw = Math.max(1, 9 * k);
          for (let q = 0; q < h; q++) R(bg, x - tw / 2 - s * (q / h) ** 2 * 9 * k, y - q, tw * (1 - q / h * .45), 1, L.trunk);
          const n = Math.round(12 + k * 16), P = [];
          for (let j = 0; j < n; j++) P.push([x - s * 11 * k + (r() - .5) * W * .56 * k, y - h - (r() - .35) * H * .27 * k, 4 + k * 11 * (.6 + r() * .6)]);
          P.sort((a, b) => a[1] - b[1]);
          for (const p of P) puff(bg, p[0], p[1], Math.round(p[2]), L.leaf);
          if (L.lantern) lamps.push([x - s * 16 * k, y - h * .5, Math.max(2, 6 * k), i]);
        }
      }
      if (L.lantern) lamps.forEach(([x, y, s]) => { R(bg, x - 1, y - s * 3, 1, s * 2, L.trunk); });
      const ps = flakes(48, W, H, r, 13, 9, 14), wave = Array.from({ length: 30 }, () => [r(), r(), r() * 9]);
      return (g, t) => {
        g.drawImage(bg.canvas, 0, 0);
        for (const [a, b, p] of wave) { const k = b * b, y = hz + 4 + k * (H - hz - 6), w = 7 + k * W * .34; if (Math.sin(t * 1.4 + p) > .1) R(g, cx - w + 3 + a * w * 1.6, y, 3 + k * 9, 1, '#FFFFFF'); }
        for (const [x, y, s, i] of lamps) { g.globalAlpha = .22 + .05 * Math.sin(t * 2 + i); disc(g, x, y, s * 2.3, '#FFB04D'); g.globalAlpha = 1; R(g, x - s * .6, y - s, s * 1.3, s * 2, '#FF7A55'); R(g, x - s * .3, y - s * .6, s * .7, s * 1.2, '#FFE3A0'); }
        fall(ps, W, H, t, (x, y, p) => R(g, x, y, Math.sin(t * 4 + p.p) > 0 ? 3 : 2, Math.sin(t * 4 + p.p) > 0 ? 2 : 3, L.petal[Math.floor(p.z * L.petal.length)]));
      };
    };
  }

  /* ---------- 花火 ---------- */
  function fireworks() {
    return (W, H, r) => {
      const bg = layer(W, H), hz = Math.round(H * .76);
      sky(bg, W, 0, hz, ['#070A26', '#11163F', '#2A2560', '#51306F']); stars(bg, W, hz * .7, 50, r);
      for (let x = 0; x < W; x += 8) { const h = 4 + r() * 13; R(bg, x, hz - h, 9, h, '#15153A'); for (let y = hz - h + 2; y < hz - 1; y += 3) if (r() < .5) R(bg, x + 2 + r() * 4, y, 1, 1, '#FFD978'); }
      sky(bg, W, hz, H, ['#2A2560', '#0D1030']);
      const front = layer(W, H);
      for (let i = 0; i < 17; i++) { const x = i * W / 16 - 4 + r() * 5, s = 5 + r() * 2, y = H - 9 - r() * 9; disc(front, x, y, s, '#070719'); R(front, x - s - 2, y + s - 1, s * 2 + 5, 30, '#070719'); if (r() < .4) disc(front, x + 2, y - s, 3, '#070719'); }
      const shots = Array.from({ length: 5 }, (_, i) => ({ at: i * 1.15, x: .16 + r() * .68, y: .14 + r() * .26, big: .7 + r() * .5, c: [['#FF3F8E', '#FFC3DA'], ['#FFD23F', '#FFF6D0'], ['#35C8F5', '#D8F6FF'], ['#8E5CF0', '#DCC8FF'], ['#4FD66E', '#E0FFD8']][i] }));
      return (g, t) => {
        g.drawImage(bg.canvas, 0, 0);
        for (const s of shots) {
          const n = Math.floor((t + s.at) / 5.75), q = mod(t + s.at, 5.75), X = mod(s.x + n * .37, .74) + .13, x = X * W, y = s.y * H;
          if (q < 1) { const Y = hz - (hz - y) * (1 - (1 - q) ** 2); for (let k = 0; k < 9; k++) R(g, x + Math.sin(k + q * 20) * .6, Y + k * 2, 1, 2, k < 3 ? '#FFF6D0' : '#B98A5A'); continue; }
          const a = q - 1; if (a > 2.9) continue;
          const rad = W * .27 * s.big * (1 - Math.exp(-a * 2.6));
          if (a < .22) { g.globalAlpha = .16; R(g, 0, 0, W, hz, s.c[1]); g.globalAlpha = 1; }
          for (let ring = 1; ring <= 4; ring++) for (let k = 0, m = 8 + ring * 7; k < m; k++) {
            const u = k / m * TAU + ring * .3, d = rad * ring / 4;
            if (a > 1.6 && (k * 7 + ring * 3 + Math.floor(t * 9)) % 4 < (a - 1.6) * 3) continue;
            for (let e = 0; e < 3; e++) { const D = d - e * 3 * Math.max(0, 1 - a * .5), px = x + Math.cos(u) * D, py = y + Math.sin(u) * D + a * a * 5; if (D > 0) { R(g, px, py, e ? 1 : 2, e ? 1 : 2, s.c[ring > 2 ? 0 : 1]); if (!e && k % 2) { g.globalAlpha = .3; R(g, px + Math.sin(t * 5 + k) * 2, hz + (hz - py) * .24 + 3, 3, 1, s.c[0]); g.globalAlpha = 1; } } }
          }
        }
        g.drawImage(front.canvas, 0, 0);
      };
    };
  }

  /* ---------- すすき野（夕焼けと赤とんぼ・満月） ---------- */
  function susuki(look) {
    const eve = look === 'evening', L = eve ? { sky: ['#5B4A9A', '#C9608C', '#FF8E5E', '#FFD27A'], hill: ['#8A4A7A', '#5C3468'], grass: ['#3E2450', '#7A4A50', '#C98A58'], head: ['#FFE3B0', '#E8B080'] }
      : { sky: ['#0A1030', '#18204F', '#33386F', '#5F5C8E'], hill: ['#2C3266', '#1C2150'], grass: ['#0D1230', '#1E2650', '#3C4678'], head: ['#E8ECFF', '#A3ACD8'] };
    return (W, H, r) => {
      const bg = layer(W, H);
      sky(bg, W, 0, H * .8, L.sky);
      if (!eve) stars(bg, W, H * .6, 70, r);
      const mx = W * .6, my = eve ? H * .52 : H * .27, mr = eve ? 27 : 31;
      bg.globalAlpha = .18; disc(bg, mx, my, mr + 13, '#FFF1B8'); disc(bg, mx, my, mr + 6, '#FFF1B8'); bg.globalAlpha = 1;
      disc(bg, mx, my, mr, eve ? '#FFF0A8' : '#FFF6D0');
      if (!eve) for (const [a, b, s] of [[-10, -7, 7], [6, 3, 9], [-7, 13, 5], [14, -13, 4]]) disc(bg, mx + a, my + b, s, '#EBDDA8');
      for (const [y, a, f, c] of [[.66, 15, 31, L.hill[0]], [.74, 10, 19, L.hill[1]]]) for (let x = 0; x < W; x++) R(bg, x, H * y - Math.sin(x / f + y * 9) * a, 1, H, c);
      const blades = Array.from({ length: 74 }, (_, i) => { const k = i / 74; return { x: r() * (W + 20) - 10, y: H + 2, h: H * (.17 + k * .22) * (.7 + r() * .5), p: r() * 3, k }; });
      const fly = Array.from({ length: 6 }, () => [r() * W, H * (.18 + r() * .4), r() * 9, r() < .5]), bug = flakes(16, W, H * .4, r, 0, 2, 12);
      return (g, t) => {
        g.drawImage(bg.canvas, 0, 0);
        for (const [y, h, s] of [[.3, 5, 2.2], [.42, 4, 1.4]]) for (let i = 0; i < 2; i++) { const x = mod(t * s + i * W * .8 + y * 200, W * 1.6) - W * .4; g.globalAlpha = eve ? .75 : .35; R(g, x, H * y, 62, h - 1, L.head[1]); R(g, x + 11, H * y - 3, 34, 3, L.head[0]); g.globalAlpha = 1; }
        for (const b of blades) {
          const sway = Math.sin(t * 1.1 + b.x * .035) * 5 + Math.sin(t * 2.3 + b.p) * 2, lean = 9 + b.k * 7;
          const at = (q) => [b.x + (lean + sway) * q ** 2.2, b.y - b.h * q + q ** 4 * 6], c = L.grass[Math.min(2, Math.floor(b.k * 3))];
          for (let q = 0; q < 1; q += 1 / b.h) { const [x, y] = at(q); R(g, x, y, 1, 1, c); }
          for (let q = .72; q < 1.12; q += .022) { const [x, y] = at(q), w = 3 * Math.sin((q - .72) / .4 * Math.PI) + 1; R(g, x - w / 2, y, w + 1, 1, L.head[Math.floor(q * 90) % 2]); }
        }
        if (eve) for (const [a, b, p, f] of fly) {
          const x = mod(a + t * (f ? 9 : -7) + Math.sin(t + p) * 13, W + 24) - 12, y = b + Math.sin(t * 1.7 + p) * 9, d = f ? 1 : -1;
          R(g, x - (d > 0 ? 8 : 0), y, 9, 1, '#D8263C'); R(g, x + d, y - 1, 2, 3, '#8E1428'); const w = Math.floor(t * 14 + p) % 2; g.globalAlpha = .8; R(g, x - 3, y - 5 + w, 2, 5 - w, '#FFF3E0'); R(g, x + (d > 0 ? 0 : 2), y - 4 + w, 2, 4 - w, '#FFF3E0'); g.globalAlpha = 1;
        } else fall(bug, W, H * .4, t, (x, y, p) => { if (Math.sin(t * 1.6 + p.p) > .1) R(g, x, y + H * .55, 2, 2, '#D8FF8A'); });
      };
    };
  }

  /* ---------- 電車の窓 ---------- */
  function train(look) {
    const L = {
      day: { sky: ['#4FA8EC', '#9AD6F5', '#E8F6F8'], far: '#8FB6CE', mid: ['#6D8FA8', '#8A7F9A', '#7FA39A'], near: '#4E8F56', win: '#DDF0FF', wall: ['#E9E2D0', '#CFC5B0'], seat: ['#3E7F62', '#59A07D'] },
      evening: { sky: ['#5A4B9C', '#D9688C', '#FF9A62', '#FFDC8A'], far: '#A75F8A', mid: ['#5A3F78', '#6A3F6C', '#4A3A74'], near: '#33265A', win: '#FFE08A', wall: ['#C99B88', '#A2746F'], seat: ['#7A3350', '#9C4A62'] },
      snow: { sky: ['#93B2D0', '#C3D6E5', '#EEF4F8'], far: '#B8CBDC', mid: ['#8797AE', '#988FA3', '#7E93A8'], near: '#EAF2F8', win: '#FFE9A8', wall: ['#E4DCCB', '#C6BBA8'], seat: ['#35557F', '#4C71A0'], snow: true }
    }[look];
    return (W, H, r) => {
      const TW = W * 2, x0 = 9, x1 = W - 9, y0 = Math.round(H * .17), y1 = Math.round(H * .72), bg = layer(W, H);
      sky(bg, W, 0, y1, L.sky);
      if (look === 'evening') { bg.globalAlpha = .3; disc(bg, W * .3, H * .5, 22, '#FFF0A8'); bg.globalAlpha = 1; disc(bg, W * .3, H * .5, 15, '#FFF6C8'); }
      const far = layer(TW, H), mid = layer(TW, H), near = layer(TW, H);
      for (let x = 0; x < TW; x++) R(far, x, H * .53 - Math.abs(Math.sin(x / TW * Math.PI * 3)) * H * .11 - Math.abs(Math.sin(x / TW * Math.PI * 7)) * 5, 1, H, L.far);
      for (let x = 0; x < TW - 12;) { const w = 14 + r() * 20, h = 13 + r() * r() * 55, y = H * .64 - h, c = L.mid[Math.floor(r() * 3)]; R(mid, x, y, w, h + 40, c); if (h < 30) for (let k = 0; k < 6; k++) R(mid, x - 2 + k * 1.5, y - k, w + 4 - k * 3, 1, L.snow ? '#FFFFFF' : L.near); else if (L.snow) R(mid, x, y - 2, w, 2, '#FFFFFF'); for (let a = x + 3; a < x + w - 3; a += 5) for (let b = y + 4; b < H * .64; b += 6) if (r() < .55) R(mid, a, b, 2, 3, L.win); x += w + r() * 7; }
      for (let x = 0; x < TW; x++) R(near, x, H * .67 - Math.abs(Math.sin(x / TW * Math.PI * 14)) * 4, 1, H, L.near);
      for (let i = 0; i < 4; i++) { const x = i * TW / 4 + 20; R(near, x, 0, 3, H, '#3E3A5E'); R(near, x - 14, H * .24, 30, 2, '#3E3A5E'); }
      for (let x = 0; x < TW; x++) R(near, x, H * .27 + Math.abs(Math.sin(x / TW * Math.PI * 4)) * 7, 1, 1, '#3E3A5E');
      const inside = layer(W, H);
      sky(inside, W, 0, H, [L.wall[0], L.wall[0], L.wall[1]]);
      inside.clearRect(x0, y0, x1 - x0, y1 - y0);
      for (const [a, c] of [[4, '#8B8AA6'], [2, '#D7D9E6']]) { R(inside, x0 - a, y0 - a, x1 - x0 + a * 2, a, c); R(inside, x0 - a, y1, x1 - x0 + a * 2, a, c); R(inside, x0 - a, y0, a, y1 - y0, c); R(inside, x1, y0, a, y1 - y0, c); }
      R(inside, W / 2 - 3, y0, 6, y1 - y0, '#8B8AA6'); R(inside, W / 2 - 2, y0, 2, y1 - y0, '#D7D9E6');
      R(inside, 0, H * .8, W, H, L.seat[0]); R(inside, 0, H * .8, W, 3, L.seat[1]);
      for (let x = 8; x < W; x += 9) for (let y = H * .83; y < H; y += 8) R(inside, x + (Math.round(y / 8) % 2) * 4, y, 2, 2, L.seat[1]);
      for (let i = 1; i < 4; i++) R(inside, W * i / 4, H * .8, 1, H, '#00000033');
      R(inside, 0, H * .055, W, 3, '#C6C8D8'); R(inside, 0, H * .055 + 3, W, 1, '#77758F');
      const ps = flakes(46, W, H, r, 18, -70);
      const loop = (g, c, x) => { const o = -Math.round(mod(x, TW)); g.drawImage(c.canvas, o, 0); g.drawImage(c.canvas, o + TW, 0); };
      return (g, t) => {
        g.drawImage(bg.canvas, 0, 0); loop(g, far, t * 5); loop(g, mid, t * 26); loop(g, near, t * 95);
        if (L.snow) fall(ps, W, H, t, (x, y) => R(g, x, y, 2, 1, '#FFFFFF'));
        g.globalAlpha = .1; for (let y = y0; y < y1; y++) { R(g, W * .2 + (y1 - y) * .5, y, 13, 1, '#FFFFFF'); R(g, W * .2 + 19 + (y1 - y) * .5, y, 5, 1, '#FFFFFF'); } g.globalAlpha = 1;
        g.drawImage(inside.canvas, 0, Math.sin(t * 9) > .93 ? 1 : 0);
        for (let i = 0; i < 5; i++) {   // つり革
          const x = W * (i + .5) / 5, s = Math.sin(t * 1.7 + i * .25) * 3.4, h = H * .1;
          for (let k = 0; k < h; k++) R(g, x + s * k / h - 1, H * .06 + k, 3, 1, '#F6F1E4');
          for (let q = 0; q < TAU; q += .12) R(g, x + s * 1.2 + Math.cos(q) * 6, H * .06 + h + 6 + Math.sin(q) * 6, 2, 2, q > Math.PI ? '#FFFFFF' : '#D3CDE0');
        }
      };
    };
  }

  /* ---------- 雨の窓辺 ---------- */
  function rain() {
    return (W, H, r) => {
      const bg = layer(W, H), sill = Math.round(H * .8);
      sky(bg, W, 0, sill, ['#10183F', '#1F2A5C', '#3C3A78', '#5E4480']);
      for (let i = 0; i < 13; i++) { const x = i * W / 12 - 9, h = H * (.18 + r() * .36); R(bg, x, sill - h, 17, h, i % 2 ? '#1B2150' : '#232A60'); }
      const glow = Array.from({ length: 30 }, () => ({ x: r() * W, y: H * (.34 + r() * .42), s: 3 + r() * 8, c: ['#FFB04D', '#FF6B8E', '#35C8F5', '#FFE08A', '#8E5CF0'][Math.floor(r() * 5)], p: r() * 9 }));
      const front = layer(W, H), wood = ['#7A4B3A', '#935E46', '#5B362E'];
      R(front, 0, sill, W, H, wood[0]); R(front, 0, sill, W, 3, wood[1]); for (let i = 0; i < 26; i++) R(front, r() * W, sill + 6 + r() * 40, 10 + r() * 30, 1, wood[2]);
      for (const x of [0, W / 2 - 3, W - 6]) { R(front, x, 0, 6, sill, wood[0]); R(front, x, 0, 2, sill, wood[1]); }
      R(front, 0, 0, W, 6, wood[0]); R(front, 0, H * .3, W, 4, wood[0]); R(front, 0, H * .3, W, 1, wood[1]);
      const cx = Math.round(W * .7), cy = sill + 4;   // マグカップ
      R(front, cx - 13, cy - 19, 27, 24, '#FFFDF6'); R(front, cx + 8, cy - 19, 6, 24, '#D9CFE0'); R(front, cx - 13, cy - 10, 27, 5, '#FF3F8E'); R(front, cx - 11, cy - 19, 23, 3, '#5A3428');
      R(front, cx + 14, cy - 14, 7, 3, '#FFFDF6'); R(front, cx + 18, cy - 14, 3, 13, '#FFFDF6'); R(front, cx + 14, cy - 3, 7, 3, '#FFFDF6');
      const bk = W * .1; for (const [i, c, w] of [[0, '#35C8F5', 46], [1, '#FFD23F', 40], [2, '#8E5CF0', 43]]) { R(front, bk + i * 2, cy + 1 - i * 6, w, 6, c); R(front, bk + i * 2, cy + 2 - i * 6, w - 3, 4, '#FFF6E6'); R(front, bk + i * 2, cy + 1 - i * 6, 5, 6, c); }
      const drops = Array.from({ length: 64 }, () => ({ x: r() * W, y: r() * sill, v: 90 + r() * 70 })), beads = Array.from({ length: 24 }, () => ({ x: r() * W, p: r() * 60, v: 5 + r() * 9 })), still = Array.from({ length: 90 }, () => [r() * W, r() * sill]);
      return (g, t) => {
        g.drawImage(bg.canvas, 0, 0);
        for (const b of glow) { g.globalAlpha = .26 + .08 * Math.sin(t + b.p); disc(g, b.x, b.y, b.s, b.c); g.globalAlpha = .4; disc(g, b.x, b.y, b.s * .5, b.c); }
        g.globalAlpha = .4; for (const d of drops) R(g, d.x, mod(d.y + t * d.v, sill), 1, 6, '#A9C4F0');
        g.globalAlpha = .7; for (const [x, y] of still) R(g, x, y, 1, 2, '#C8DCFF');
        for (const b of beads) { const y = mod(b.p * 9 + t * b.v * (1 + Math.sin(t * .8 + b.p) * .7), sill + 30) - 10, x = b.x + Math.round(Math.sin(y / 14 + b.p) * 2); g.globalAlpha = .3; R(g, x, y - 24, 1, 24, '#C8DCFF'); g.globalAlpha = .95; R(g, x - 1, y, 3, 4, '#E8F2FF'); }
        g.globalAlpha = 1; g.drawImage(front.canvas, 0, 0);
        for (let i = 0; i < 26; i++) { const k = i / 26; g.globalAlpha = .55 * (1 - k); R(g, cx - 4 + Math.sin(t * 1.5 + k * 6) * 4 * k, cy - 22 - i * 1.6, 2, 2, '#FFFFFF'); R(g, cx + 4 + Math.sin(t * 1.3 + k * 5 + 2) * 4 * k, cy - 21 - i * 1.4, 2, 2, '#FFFFFF'); } g.globalAlpha = 1;
      };
    };
  }

  /* ---------- こたつと猫 ---------- */
  const CAT = ['..k..k..........', '..kk.kk.........', '..kkkkkk........', '.kkwkkwkkkkkk...', '.kkkppkkkkkkkkk.', '..wwwwkkkkkkkkkk', '..wwwkkkkkkkkkkk', '.wwwwwkkkkkkkkkk', '.wwwwwwwkkkkkkk.'];
  function kotatsu() {
    return (W, H, r) => {
      const bg = layer(W, H), fl = Math.round(H * .66);
      sky(bg, W, 0, fl, ['#5A3B4A', '#7A4F52']); R(bg, 0, fl, W, H, '#9A7A4A');
      for (let y = fl; y < H; y += 3) R(bg, 0, y, W, 1, '#8A6B3E'); for (const x of [W * .33, W * .8]) R(bg, x, fl, 3, H, '#3F3A34');
      R(bg, 0, fl - 4, W, 4, '#3F2A2E');
      const wx = Math.round(W * .13), wy = Math.round(H * .12), ww = Math.round(W * .52), wh = Math.round(H * .38);
      R(bg, wx - 4, wy - 4, ww + 8, wh + 8, '#3F2A2E');
      const out = layer(ww, wh); sky(out, ww, 0, wh, ['#0E1438', '#26305F', '#4A4F86']);
      for (let i = 0; i < 6; i++) { const x = i * ww / 5 - 9, h = wh * (.22 + r() * .3); R(out, x, wh - h, 18, h, '#1A2048'); R(out, x, wh - h - 3, 18, 3, '#C8D4F0'); if (r() < .7) R(out, x + 5, wh - h + 6, 4, 5, '#FFD978'); }
      R(out, 0, wh - 5, ww, 5, '#DCE6FA');
      const lx = Math.round(W * .84), ly = Math.round(H * .3);   // ランプと棚
      R(bg, lx - 13, H * .44, 26, fl - H * .44, '#54353A'); R(bg, lx - 13, H * .44, 26, 3, '#6E474A'); for (const [i, c] of ['#35C8F5', '#FFD23F', '#FF3F8E', '#4FD66E', '#8E5CF0'].entries()) R(bg, lx - 11 + i * 4, H * .5, 3, 17, c); R(bg, lx - 13, H * .5 + 17, 26, 2, '#6E474A');
      R(bg, lx - 1, ly + 9, 3, H * .44 - ly - 9, '#E8D8B8');
      const front = layer(W, H), kx = W * .5, ky = H * .72, kw = W * .7;
      for (let y = 0; y < H * .2; y++) { const w = kw * .84 + y * 1.1; for (let x = Math.round(kx - w / 2); x < kx + w / 2; x++) R(front, x, ky + 5 + y, 1, 1, ((x >> 3) + (y >> 3)) % 2 ? '#C93A55' : ((x >> 3) % 2 ? '#E86A70' : '#A82A48')); }
      R(front, kx - kw / 2, ky, kw, 6, '#B87A4A'); R(front, kx - kw / 2, ky, kw, 2, '#D99A62');
      for (const [a, b] of [[0, 0], [9, 0], [4, -7]]) { disc(front, kx - 26 + a, ky - 5 + b, 4.5, '#FF9A2E'); R(front, kx - 28 + a, ky - 7 + b, 2, 2, '#FFC878'); R(front, kx - 26 + a, ky - 10 + b, 2, 1, '#4FA04A'); }
      R(front, kx + 24, ky - 10, 11, 10, '#5F8FA8'); R(front, kx + 24, ky - 10, 11, 2, '#A8CCD8');
      const ps = flakes(44, ww, wh, r, 13, -3);
      return (g, t) => {
        g.drawImage(bg.canvas, 0, 0);
        g.save(); g.beginPath(); g.rect(wx, wy, ww, wh); g.clip(); g.drawImage(out.canvas, wx, wy); fall(ps, ww, wh, t, (x, y, p) => R(g, wx + x, wy + y, p.z > .5 ? 2 : 1, p.z > .5 ? 2 : 1, '#FFFFFF')); g.restore();
        R(g, wx + ww / 2 - 2, wy, 4, wh, '#3F2A2E'); R(g, wx, wy + wh * .5, ww, 3, '#3F2A2E');
        g.globalAlpha = .13 + .01 * Math.sin(t * 3); disc(g, lx, ly, 46, '#FFD978'); disc(g, lx, ly, 27, '#FFD978'); g.globalAlpha = 1;
        for (let y = 0; y < 15; y++) R(g, lx - 6 - y * .5, ly - 6 + y, 13 + y, 1, y < 13 ? '#FFE9A8' : '#E8B860');
        g.drawImage(front.canvas, 0, 0);
        const br = Math.sin(t * 1.3) > 0 ? 1 : 0, x = Math.round(kx - 6), y = Math.round(ky - 18);
        g.save(); g.translate(x, y); g.scale(2, 2); g.translate(0, 0); sprite(g, 0, br * .5, CAT, { k: '#E8954A', w: '#FFF3E0', p: '#FF8FA8' }); R(g, 2, 3 + br * .5, 2, 1, '#5A2E20'); R(g, 5, 3 + br * .5, 2, 1, '#5A2E20'); g.restore();
        for (let k = 0; k < 16; k++) R(g, x + 30 + k * .7, y + 15 - Math.sin(k / 15 * 2.2) * (5 + Math.sin(t * 1.9) * 5), 3, 3, k > 12 ? '#FFF3E0' : '#D97F38');
        for (let i = 0; i < 3; i++) { const q = mod(t * .35 + i / 3, 1); g.globalAlpha = 1 - q; const zx = x + 2 - q * 11, zy = y - 5 - q * 24, s = 1 + Math.round(q * 1.4); R(g, zx, zy, 4 * s, s, '#FFFDF6'); R(g, zx + 2 * s, zy + s, s, s, '#FFFDF6'); R(g, zx + s, zy + 2 * s, s, s, '#FFFDF6'); R(g, zx, zy + 3 * s, 4 * s, s, '#FFFDF6'); } g.globalAlpha = 1;
        for (let i = 0; i < 14; i++) { g.globalAlpha = .4 * (1 - i / 14); R(g, kx + 28 + Math.sin(t * 1.6 + i * .4) * 2, ky - 13 - i * 1.6, 2, 2, '#FFFFFF'); } g.globalAlpha = 1;
      };
    };
  }

  /* ---------- 星空のキャンプ ---------- */
  function camp() {
    return (W, H, r) => {
      const bg = layer(W, H), gy = Math.round(H * .78);
      sky(bg, W, 0, gy, ['#050820', '#0E1440', '#232560', '#4A3A7C']);
      for (let i = 0; i < 1500; i++) { const q = r(), a = q * (W + H * .6), s = (r() + r() + r() - 1.5) * 44; const x = a * .72 - 12 + s * .6, y = H * .78 - a * .62 + s * .7; if (y < gy) { bg.globalAlpha = .25 + r() * .6; R(bg, x, y, 1, 1, ['#C8B8FF', '#FFFDF6', '#8FA8F0', '#FF9CC4'][Math.floor(r() * 4)]); } } bg.globalAlpha = 1;
      stars(bg, W, gy, 130, r);
      for (const [y, a, f, c] of [[.66, 22, 23, '#1B1E4C'], [.73, 12, 13, '#12143A']]) for (let x = 0; x < W; x++) R(bg, x, H * y - Math.abs(Math.sin(x / f + y * 7)) * a, 1, H, c);
      R(bg, 0, gy, W, H, '#0F1F2E'); for (let i = 0; i < 160; i++) R(bg, r() * W, gy + r() * (H - gy), 1, 3, '#1C3644');
      for (let i = 0; i < 9; i++) { const x = r() < .5 ? r() * W * .17 : W * (.86 + r() * .16), h = 34 + r() * 34; for (let y = 0; y < h; y++) { const w = (y % 11) * .55 + y / h * 9 + 1; R(bg, x - w, gy + 5 - h + y, w * 2, 1, '#0A0D26'); } }
      const tx = W * .4, ty = gy + H * .07, tw = 70, th = 42;
      const fx = Math.round(W * .74), fy = Math.round(gy + H * .1), tw2 = Array.from({ length: 26 }, () => [r() * W, r() * gy * .7, r() * 9]), sp = flakes(14, 24, 60, r, -22, 0, 5);
      return (g, t) => {
        g.drawImage(bg.canvas, 0, 0);
        for (const [x, y, p] of tw2) if (Math.sin(t * 2 + p) > .4) { R(g, x - 1, y, 3, 1, '#FFFDF6'); R(g, x, y - 1, 1, 3, '#FFFDF6'); }
        const q = mod(t, 7); if (q < .8) for (let i = 0; i < 26; i++) { g.globalAlpha = 1 - i / 26; const n = Math.floor(t / 7), x = W * (.95 - mod(n * .31, .5)) - q * 130 + i * 1.6, y = H * .06 + mod(n * 17, 30) + q * 62 - i * .76; R(g, x, y, 2, 1, '#FFFFFF'); } g.globalAlpha = 1;
        const f = .5 + .5 * Math.sin(t * 9) * Math.sin(t * 5.3);
        g.globalAlpha = .12 + f * .04; disc(g, fx, fy - 5, 46, '#FF9A3E'); disc(g, fx, fy - 5, 27, '#FFB04D'); g.globalAlpha = 1;
        for (let y = 0; y < th; y++) { const w = y / th * tw / 2; R(g, tx - w, ty - th + y, w * 2, 1, '#FFB84D'); R(g, tx + w * .15, ty - th + y, w * .85, 1, '#E8852E'); const e = Math.max(0, (y - 10) / th * 15); R(g, tx - w * .3 - e, ty - th + y, e * 1.5, 1, '#FFF1B8'); R(g, tx - w - 1, ty - th + y, 2, 1, '#FFE3A0'); }
        R(g, fx - 11, fy + 1, 22, 3, '#5B362E'); R(g, fx - 8, fy - 1, 16, 2, '#7A4B3A');
        for (let i = 0; i < 13; i++) { const u = (i - 6) / 6, h = (1 - u * u) * (15 + 6 * Math.sin(t * 11 + i * 1.9)); R(g, fx + i * 1.6 - 10, fy - h, 2, h, '#FF6B3D'); R(g, fx + i * 1.6 - 10, fy - h * .66, 2, h * .66, '#FFB04D'); R(g, fx + i * 1.6 - 10, fy - h * .32, 2, h * .32, '#FFF1B8'); }
        fall(sp, 24, 60, t, (x, y) => R(g, fx - 12 + x, fy - 62 + y, 1, 1, '#FFB04D'));
      };
    };
  }

  const ALL = {
    cloudMorning: ['朝の海と入道雲', cumulus('morning')], cloudNoon: ['青空と巨大な入道雲', cumulus('noon')], cloudEvening: ['夕焼けの入道雲', cumulus('evening')],
    snowDay: ['雪道の柴犬と小学生', snowWalk('day')], snowEvening: ['雪の帰り道', snowWalk('evening')], snowNight: ['街灯と雪の散歩', snowWalk('night')],
    highway: ['深夜の首都高', highway()], sakuraDay: ['川沿いの桜並木', avenue('sakuraDay')], sakuraEvening: ['夕暮れの桜', avenue('sakuraEve')], sakuraNight: ['夜桜とちょうちん', avenue('sakuraNight')],
    ginkgo: ['銀杏並木', avenue('ginkgo')], maple: ['紅葉の川', avenue('maple')], fireworks: ['花火大会', fireworks()],
    dragonfly: ['すすきと赤とんぼ', susuki('evening')], moon: ['すすきと満月', susuki('night')],
    trainDay: ['電車の窓', train('day')], trainEvening: ['夕焼けの電車', train('evening')], trainSnow: ['雪国の電車', train('snow')],
    rain: ['雨の窓辺', rain()], kotatsu: ['こたつと猫', kotatsu()], camp: ['星空のキャンプ', camp()]
  };
  //          朝                              昼                             夕方                               夜                          深夜
  const TABLE = {
    spring: [['sakuraDay', 'trainDay'], ['sakuraDay', 'trainDay', 'cloudNoon'], ['sakuraEvening', 'trainEvening'], ['sakuraNight', 'rain'], ['highway', 'camp', 'sakuraNight']],
    summer: [['cloudMorning', 'trainDay'], ['cloudNoon', 'trainDay'], ['cloudEvening', 'trainEvening'], ['fireworks', 'camp', 'rain'], ['highway', 'camp', 'rain']],
    autumn: [['maple', 'trainDay'], ['ginkgo', 'maple', 'trainDay'], ['dragonfly', 'trainEvening'], ['moon', 'rain'], ['highway', 'moon', 'camp']],
    winter: [['snowDay', 'trainSnow'], ['snowDay', 'trainSnow'], ['snowEvening', 'trainEvening'], ['snowNight', 'kotatsu'], ['highway', 'kotatsu', 'snowNight', 'camp']]
  };
  // 今の季節・時間帯に合う景色を先頭に、残りを後ろに並べる
  function choices(date = new Date()) {
    const now = TABLE[['winter', 'spring', 'summer', 'autumn'][Math.floor((date.getMonth() + 1) % 12 / 3)]][Mix.slot(date).band];
    return { now, all: [...now, ...Object.keys(ALL).filter((k) => !now.includes(k))] };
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
    const frame = () => { if (draw) { g.globalAlpha = 1; draw(g, performance.now() / 1000); } };
    const build = () => { draw = ALL[name][1](W, H, rnd(name.length * 7919 + name.charCodeAt(0))); };
    return {
      show(next) { const resized = size(); if (next !== name || resized || !draw) { name = next; build(); } frame(); },
      play() { clearInterval(timer); if (!still.matches) timer = setInterval(() => { if (!document.hidden) { if (size()) build(); frame(); } }, 80); },
      stop() { clearInterval(timer); timer = null; },
      label: () => ALL[name]?.[0] || '', name: () => name
    };
  }
  // プレイリストの画像用に、小さく描いた1枚を作る
  const made = new Map();
  function thumb(name) {
    if (!ALL[name]) name = 'highway';
    if (!made.has(name)) {
      const c = layer(144, 144), draw = ALL[name][1](144, 144, rnd(name.length * 7919 + name.charCodeAt(0)));
      draw(c, 12.4);
      made.set(name, c.canvas.toDataURL());
    }
    return made.get(name);
  }
  window.Scenes = { thumb, title: (n) => ALL[n][0], player, choices, names: Object.keys(ALL) };
})();
