// 天空の城（青空・夕焼け）
(() => {
  'use strict';
  const { layer, R, sky, disc, mod, line, bush, roofTri, ell, stars, glow } = Scenes.kit;

  const castle = (mode) => (W, H, r) => {
    const eve = mode === 'evening', back = layer(W, H), bg = layer(W, H), s = Math.min(W / 187, H / 253), cx = W * .52, gy = Math.round(H * .56);
    sky(back, W, 0, H, eve ? ['#2A2468', '#6A3A90', '#D8608A', '#FF9A6A', '#FFD890'] : ['#1A6AD0', '#3A98EA', '#7CC8F4', '#C8ECF8']);
    if (eve) stars(back, W, H * .25, 26, r); disc(back, W * .16, H * (eve ? .72 : .13), 13 * s, eve ? '#FFF1B8' : '#FFFBE0');
    const cl = eve ? ['#8A4A88', '#D0688A', '#FF9E7E', '#FFDCA8'] : ['#A0C8E8', '#D0E8F8', '#F4FBFF', '#FFFFFF'];
    for (let i = 0; i < 6; i++) bush(back, r, W * (i * .22 - .04), H * (.98 + r() * .04), 46 * s, H * .15, 15 * s, cl, 11);
    // 浮かぶ岩：下へいくほど細くとがる
    const rock = (x, y, w, h, seed) => { for (let j = 0; j < h; j++) { const k = j / h, q = (1 - k) ** .75 * w / 2 * (1 + .1 * Math.sin(j * .5 + seed) + .03 * Math.sin(j * 1.3)), o = Math.sin(j * .13 + seed) * w * .05; for (let i = -q; i < q; i++) { const u = i / q, n = Math.sin(i * .55 + seed) * .35 + Math.sin(j * .3 + i * .2) * .3; R(bg, x + i + o, y + j, 1, 1, ['#D8C0B0', '#B09A9A', '#8A7C94', '#625A80', '#443F68'][Math.max(0, Math.min(4, Math.floor(1.6 + u * 1.7 + n + k)))]); } } for (let i = -w / 2; i < w / 2; i++) { R(bg, x + i, y - 1, 1, 3 + (Math.sin(i * .9) + 1) * 2.2 * s, '#5FB060'); R(bg, x + i, y - 2, 1, 2, '#A0E080'); } };
    rock(W * .14, H * .43, 30 * s, 30 * s, 3); rock(W * .9, H * .5, 26 * s, 28 * s, 6); rock(cx, gy, 128 * s, 84 * s, 1);
    // 石橋でつながる小島
    for (let i = 0; i <= 40; i++) { const k = i / 40, x = W * .2 + (cx - 60 * s - W * .2) * k, y = H * .43 + (gy - H * .43) * k - Math.sin(k * Math.PI) * 9 * s; R(bg, x, y, 3, 4 * s, '#E0D8E0'); R(bg, x, y + 4 * s, 3, 1, '#8A84A8'); if (i % 5 === 0) R(bg, x, y - 4 * s, 2, 5 * s, '#C8C0D0'); }
    // 城
    const win = [], flags = [], tow = (x, w, h, roof, by = gy) => { x = cx + x * s; w *= s; h *= s; const y = by - h; R(bg, x - w / 2, y, w, h, '#F4EEF0'); R(bg, x + w * .12, y, w * .38, h, '#C4BCD4'); R(bg, x - w / 2, y, 1, h, '#FFFFFF'); R(bg, x - w / 2 - 2, y, w + 4, 3 * s, '#FFFFFF'); R(bg, x - w / 2 - 1, y + 3 * s, w + 2, 1, '#A8A0C0'); if (roof) { const rh = roof * s; roofTri(bg, x, y - rh, w + 5 * s, rh, '#1F8A86'); for (let i = 0; i < rh; i++) R(bg, x - (w + 5 * s) / 2 * (i / rh), y - rh + i, (w + 5 * s) / 2 * (i / rh) * .7, 1, '#5CCFBA'); flags.push([x, y - rh, w > 13 * s]); R(bg, x - w / 2 - 2, y - 1, w + 4, 1.4, '#F0C050'); } else for (let i = 0; i < w; i += 4 * s) R(bg, x - w / 2 + i, y - 3 * s, 2 * s, 3 * s, '#F4EEF0'); for (let q = y + 9 * s; q < by - 9 * s; q += 13 * s) win.push([x - 1, q]); };
    tow(0, 24, 92, 34); tow(-17, 13, 70, 24); tow(18, 12, 78, 22); tow(-33, 15, 50, 26); tow(35, 14, 56, 24);
    const wy = gy - 28 * s; R(bg, cx - 50 * s, wy, 100 * s, 28 * s, '#E8E0EA'); R(bg, cx - 50 * s, wy + 20 * s, 100 * s, 8 * s, '#CFC6D8'); for (let i = 0; i < 20; i++) R(bg, cx - 50 * s + i * 5 * s, wy - 3 * s, 3 * s, 4 * s, '#F8F4F8'); for (let y = wy + 5 * s; y < gy - 3; y += 6 * s) for (let x = -46; x < 46; x += 12) R(bg, cx + (x + (y | 0) % 2 * 5) * s, y, 5 * s, 1, '#CFC6D8');
    tow(-50, 13, 38, 18); tow(51, 13, 42, 19); tow(-13, 11, 40, 13); tow(13, 11, 40, 13);
    ell(bg, cx, gy - 13 * s, 7 * s, 8 * s, '#6A4A5A'); R(bg, cx - 7 * s, gy - 13 * s, 15 * s, 13 * s, '#6A4A5A'); for (let i = -6; i < 7; i += 3) R(bg, cx + i * s, gy - 17 * s, 1, 17 * s, '#3A2A44');
    bush(bg, r, cx - 38 * s, gy + 1, 26 * s, 5 * s, 4 * s, ['#2F7A54', '#4FA45C', '#8AD070'], 9); bush(bg, r, cx + 34 * s, gy + 1, 30 * s, 5 * s, 4 * s, ['#2F7A54', '#4FA45C', '#8AD070'], 9);
    R(bg, W * .14 - 5 * s, H * .43 - 17 * s, 10 * s, 17 * s, '#F4EEF0'); R(bg, W * .14 + 1, H * .43 - 17 * s, 4 * s, 17 * s, '#C4BCD4'); roofTri(bg, W * .14, H * .43 - 29 * s, 15 * s, 12 * s, '#D85A6A'); win.push([W * .14 - 1, H * .43 - 11 * s]); bush(bg, r, W * .9, H * .5, 14 * s, 10 * s, 5 * s, ['#C8608A', '#F090B0', '#FFD0DC'], 8);
    const ob = layer(W, H); ob.drawImage(bg.canvas, 0, 0); if (eve) { ob.globalCompositeOperation = 'source-atop'; ob.globalAlpha = .4; R(ob, 0, 0, W, H, '#8A3A7A'); ob.globalAlpha = 1; ob.globalCompositeOperation = 'source-over'; }
    const band = Array.from({ length: 12 }, (_, i) => { const c = layer(70, 34); bush(c, r, 35, 28, 44, 12, 9, cl, 9); return { c: c.canvas, x: i * W * .17 + r() * 20, y: H * (i < 4 ? .1 + r() * .2 : .74 + r() * .2), v: 1.5 + r() * 3 }; });
    return (g, t) => {
      g.drawImage(back.canvas, 0, 0); const dy = Math.round(Math.sin(t * .5) * 2);
      const cloud = (b) => g.drawImage(b.c, Math.round(mod(b.x + t * b.v, W + 80) - 75), Math.round(b.y)); band.slice(0, 7).forEach(cloud);
      g.save(); g.translate(0, dy); g.drawImage(ob.canvas, 0, 0);
      for (const [k, h, w] of [[-.4, .26, 8], [.41, .32, 7]]) { const x = cx + k * 128 * s, y = gy + 1; for (let j = 0; j < H * h; j += 2) { const f = j / (H * h); g.globalAlpha = .85 * (1 - f); R(g, x - w * s / 2 - f * 3, y + j, w * s + f * 6, 2, mod(j - t * 40, 14) < 5 ? '#FFFFFF' : eve ? '#F4B8D0' : '#A8E0F8'); } g.globalAlpha = 1; }
      for (const [x, y] of win) { if (eve) glow(g, x + 1, y + 2, 5, '#FFC860', .22); R(g, x, y, 3 * s, 5 * s, eve ? '#FFE08A' : '#5A78B8'); }
      for (const [x, y, big] of flags) { const n = big ? 11 : 7; R(g, x, y - 9 * s, 1, 10 * s, '#8A7CA0'); for (let i = 0; i < n * s; i++) R(g, x + 1 + i, y - 9 * s + Math.sin(t * 5 - i * .6) * 1.1, 1, 4 * s, i % 4 < 2 ? '#F0506A' : '#FF8090'); }
      g.restore();
      // 気球と鳥
      const bx = W * .82 + Math.sin(t * .13) * 12, by = H * .17 + Math.sin(t * .4) * 5, q = 12 * s; for (let y = -q; y <= q * 1.25; y++) { const w = y < 0 ? Math.sqrt(q * q - y * y) : q * (1 - (y / (q * 1.4)) ** 1.6); for (let i = 0; i < 5; i++) R(g, bx - w + i * w * .4, by + y, w * .4 + 1, 1, ['#F0506A', '#FFF1D8', '#F0506A', '#FFE0C0', '#C83A5A'][i]); } line(g, bx - 4 * s, by + q * 1.2, bx - 3 * s, by + q * 1.7, '#6A4A5A'); line(g, bx + 4 * s, by + q * 1.2, bx + 3 * s, by + q * 1.7, '#6A4A5A'); R(g, bx - 4 * s, by + q * 1.7, 8 * s, 5 * s, '#A86A48');
      for (let i = 0; i < 7; i++) { const x = mod(t * 8 + i * 9 + (i % 2) * 5, W + 80) - 30, y = H * .07 + Math.abs(i - 3) * 5 + Math.sin(t + i), f = Math.sin(t * 6 + i) * 2; line(g, x - 3, y - f, x, y, '#FFFFFF'); line(g, x, y, x + 3, y - f, '#FFFFFF'); }
      band.slice(7).forEach(cloud);
    };
  };
  Scenes.add('skyCastleDay', { title: '天空の城', when: ['all-morning', 'all-noon', 'spring-morning', 'autumn-noon'], make: castle('day') });
  Scenes.add('skyCastleEvening', { title: '夕焼けの天空の城', when: ['all-evening', 'spring-evening'], make: castle('evening') });
})();
