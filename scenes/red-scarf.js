// しとしと降る雪と赤いマフラーの女子高生（朝・夕方・夜）
(() => {
  'use strict';
  const { layer, R, sky, disc, mod, glow, line, ell, roofTri, flakes, fall, puff } = Scenes.kit;

  const scarf = (mode) => (W, H, r) => {
    const night = mode === 'night', eve = mode === 'evening', bg = layer(W, H), s = Math.min(W / 187, H / 253), hz = Math.round(H * .55), gy = Math.round(H * .8);
    sky(bg, W, 0, hz + 20, night ? ['#10163E', '#24306A', '#4A5490'] : eve ? ['#4A4488', '#A86A9A', '#F0A090', '#FFD8B0'] : ['#A8C0DC', '#CCDCEC', '#F0F4F8']);
    // 遠くの山と、川向こうの家
    const mt = night ? ['#33407A', '#4A5A94'] : eve ? ['#8A6A9C', '#C090B0'] : ['#A4B8D0', '#D8E4F0']; for (let x = 0; x < W; x++) { const h = (44 + Math.sin(x * .035 + 1) * 20 + Math.sin(x * .1) * 5) * s; R(bg, x, hz - h, 1, h, mt[0]); R(bg, x, hz - h, 1, (9 + Math.sin(x * .7) * 5) * s, mt[1]); }
    const lit = []; for (let i = 0; i < 8; i++) { const x = W * (i * .135 - .02), w = (22 + r() * 9) * s, h = (13 + r() * 12) * s, c = night ? ['#2A2C5C', '#343868', '#3E3A66'][i % 3] : eve ? ['#7A5478', '#8A5E74', '#6A5480'][i % 3] : ['#8A8498', '#A08E90', '#7A8CA4'][i % 3]; R(bg, x, hz - h, w, h + 5, c); for (let j = 0; j < 8 * s; j++) R(bg, x - 3 + j * .9, hz - h - j, w + 6 - j * 1.8, 1, night ? '#A8B4DC' : eve ? '#F4D0D0' : '#FFFFFF'); for (let q = 0; q < 2; q++) lit.push([x + (5 + q * 9) * s, hz - h + 5 * s]); }
    // 川と欄干
    sky(bg, W, hz + 4, gy, night ? ['#2A3A78', '#1A2658'] : eve ? ['#D89AA0', '#7A6A9C'] : ['#A8C4DC', '#7A9CC0']); for (let i = 0; i < 50; i++) R(bg, r() * W, hz + 8 + r() * (gy - hz), 5 + r() * 9, 1, night ? '#4A5A98' : eve ? '#FFD0B8' : '#D8E8F4');
    const rail = night ? '#141A40' : eve ? '#4A3A64' : '#5A6A88', sn = night ? ['#C0CCF0', '#8A9AD0'] : eve ? ['#FFECE8', '#C8A8C8'] : ['#FFFFFF', '#C8D8E8'];
    for (let x = 4; x < W; x += 10 * s) R(bg, x, gy - 34 * s, 2 * s, 34 * s, rail); R(bg, 0, gy - 37 * s, W, 4 * s, rail); R(bg, 0, gy - 9 * s, W, 2 * s, rail); for (let x = 0; x < W; x++) R(bg, x, gy - (39 + Math.sin(x * .3) * .8 + Math.sin(x * .07)) * s, 1, 3 * s, sn[0]);
    sky(bg, W, gy, H, [sn[0], sn[0], sn[1]]); for (let i = 0; i < 46; i++) R(bg, r() * W, gy + 2 + r() * (H - gy), 3 + r() * 6, 1, sn[1]); for (let i = 0; i < 9; i++) { const y = gy + 6 + i * i * .8 * s, x = W * (.42 - i * .035) + (i % 2) * 7 * s; ell(bg, x, y, 2.6 * s + i * .1, 1.2 * s, sn[1]); }
    // 街灯と雪をかぶった木
    const lx = W * .83, ly = H * .24; R(bg, lx, ly, 3 * s, gy - ly + 6, '#2A2C4C'); R(bg, lx - 2 * s, gy - 4 * s, 7 * s, 10 * s, '#2A2C4C'); line(bg, lx, ly, lx - 14 * s, ly - 5 * s, '#2A2C4C', 2 * s); R(bg, lx - 21 * s, ly - 7 * s, 13 * s, 3 * s, '#2A2C4C'); R(bg, lx - 21 * s, ly - 9 * s, 13 * s, 2 * s, sn[0]); R(bg, lx - 19 * s, ly - 4 * s, 9 * s, 3 * s, night || eve ? '#FFF1B8' : '#E8ECF0');
    const tree = (x, y, x2, y2, w, d) => { line(bg, x, y, x2, y2, night ? '#1A1C40' : '#4A3E54', w); line(bg, x, y - w * .6, x2, y2 - w * .6, sn[0], Math.max(1, w * .35)); if (d) for (let i = 0; i < 3; i++) { const k = .45 + i * .25, a = x + (x2 - x) * k, b = y + (y2 - y) * k; tree(a, b, a + (x2 - x) * .4 + (r() - .3) * 16 * s, b + (y2 - y) * .32 + (r() - .5) * 22 * s, w * .55, d - 1); } }; tree(-6, H * .34, W * .34, H * .08, 6 * s, 2); tree(-6, H * .17, W * .22, H * .02, 4 * s, 1);
    // 女の子（うしろ姿）
    const cx = W * .44, fy = gy + 13 * s, co = night ? ['#1E2650', '#2C386C', '#4A5A98'] : ['#26305C', '#364478', '#5468A0'], X = (x) => cx + x * s, Y = (y) => fy - y * s, B = (x, y, w, h, c) => R(bg, X(x), Y(y), w * s, h * s, c);
    ell(bg, cx + 5 * s, fy + 1, 20 * s, 3 * s, sn[1]); for (const x of [-8, 2]) { B(x, 31, 7, 26, '#2A2438'); B(x + 1, 31, 1.6, 24, '#443C58'); B(x - 1, 8, 9, 8, '#5A3A30'); B(x - 1, 8, 9, 1.6, '#8A5E48'); B(x - 1, 1, 9, 1.4, '#2A1C20'); }
    for (let i = 0; i < 12; i++) R(bg, X(-13 - i * .35), Y(43 - i), (26 + i * .7) * s, s + 1, i % 1 ? 0 : '#5A5F78'); for (let i = -13; i < 14; i += 4) line(bg, X(i), Y(43), X(i * 1.3), Y(32), '#3C405C');
    for (let i = 0; i < 46; i++) { const w = i < 7 ? 19 + i * 1.3 : 28 + (i - 7) * .1; R(bg, X(-w / 2), Y(83 - i), w * s, s + 1, co[1]); R(bg, X(w / 2 - 6), Y(83 - i), 6 * s, s + 1, co[0]); R(bg, X(-w / 2), Y(83 - i), 1.6, s + 1, co[2]); } B(-.5, 62, 1, 25, co[0]); B(-9, 58, 18, 2.6, co[0]); disc(bg, X(-5), Y(57), 1, '#E8C870'); disc(bg, X(5), Y(57), 1, '#E8C870');
    for (const d of [-1, 1]) for (let i = 0; i < 34; i++) R(bg, X(d * (13 + Math.min(i, 8) * .35) - 3), Y(80 - i), 6.4 * s, s + 1, d < 0 ? co[1] : co[0]); B(-18.5, 47, 6, 5, '#F0E8EC'); B(12.6, 47, 6, 5, '#D8CCD8');
    // かばん
    B(14, 42, 17, 13, '#5A3428'); B(14, 42, 17, 2, '#8A5A42'); B(20, 38, 4, 3, '#E8C870'); line(bg, X(17), Y(42), X(16), Y(48), '#3A2018', 1.4); line(bg, X(27), Y(42), X(17), Y(48), '#3A2018', 1.4);
    // 頭と長い髪
    ell(bg, X(0), Y(99), 11 * s, 12 * s, '#2E2030'); ell(bg, X(8.5), Y(97), 4 * s, 6 * s, '#FFE0D0'); ell(bg, X(-1), Y(99), 11 * s, 12.4 * s, '#2E2030'); for (let i = 0; i < 15; i++) R(bg, X(-9 + Math.sin(i * .2)), Y(105 - Math.abs(i - 7) * .25), 0, 0, '#5A4460'); for (let i = 0; i < 13; i++) R(bg, X(-7 + i), Y(106 - Math.abs(i - 5) * .35), s + 1, 1.8 * s, '#6E5670');
    const fl = flakes(64, W, H, r, 13, 3, 9), big = flakes(13, W, H, r, 21, 5, 13), hairs = Array.from({ length: 21 }, (_, i) => [-10 + i, 36 + Math.sin(i * 1.3) * 3 + (i > 3 && i < 17 ? 4 : 0)]);
    return (g, t) => {
      g.drawImage(bg.canvas, 0, 0); for (const [x, y] of lit) { if (night || eve) { glow(g, x + 2, y + 2, 7 * s, '#FFC860', .16); R(g, x, y, 4 * s, 5 * s, '#FFE08A'); R(g, x - 1, hz + 9 + Math.sin(t + x) * 1, 5 * s, 9 * s * (.8 + .2 * Math.sin(t * 2 + x)), night ? '#6A6A90' : '#F8C8A8'); } else R(g, x, y, 4 * s, 5 * s, '#E8EEF4'); }
      if (night || eve) { const a = lx - 15 * s, b = ly - 2 * s; for (let k = 0; k < 3; k++) glow(g, a, b, (13 + k * 14) * s, '#FFE8A8', night ? .12 : .07); g.globalAlpha = night ? .1 : .05; for (let y = b; y < gy + 14 * s; y++) { const q = 5 * s + (y - b) * .27; R(g, a - q, y, q * 2, 1, '#FFF1B8'); } g.globalAlpha = 1; }
      const P = (x, y) => [X(x), Y(y)], wind = (i, p) => Math.sin(t * 1.5 - i * .13 + p) * i * .09;
      for (const [x, l] of hairs) for (let i = 0; i < l; i++) { const k = 1 - Math.max(0, i - l + 7) / 14; R(g, ...P(x * k + wind(i, x * .05) * .5, 95 - i), s + 1, s + 1, (x + 10) % 5 === 1 ? '#5A4460' : (x + 10) % 5 === 4 ? '#221626' : '#33243A'); }
      // マフラー：首に巻いた分と、風になびく端
      for (let k = 0; k < 2; k++) for (let i = 0; i < 42 - k * 12; i++) { const a = 8 + i * .93, b = 85 - k * 4 - i * (.22 + k * .2) + Math.sin(t * 2 - i * .16 + k) * i * .12; R(g, X(a), Y(b), 1.4 * s + 1, 8 * s, i > 36 - k * 12 ? (i % 2 ? '#F0505A' : '#A81E34') : k ? '#B8243A' : '#E0344A'); if (!k) { R(g, X(a), Y(b), 1.4 * s + 1, 1.4, '#FF7A7A'); R(g, X(a), Y(b - 5), 1.4 * s + 1, 1, '#B8243A'); } if (i === 30 - k * 12) R(g, X(a), Y(b), 2 * s, 8 * s, '#FFE0D8'); }
      ell(g, X(0), Y(84.5), 13.5 * s, 6 * s, '#B8243A'); ell(g, X(-.5), Y(85.8), 13 * s, 4.8 * s, '#E0344A'); for (let i = -11; i < 11; i++) R(g, X(i), Y(89.5 - (1 - (i / 12) ** 2) * -1.2 - 1.4), s + 1, 1.2, '#FF7A7A'); for (let i = -10; i < 12; i++) R(g, X(i), Y(85 - (1 - (i / 12) ** 2) * 2.4), s + 1, 1, '#B8243A');
      // 白い息
      const k = mod(t / 3.6, 1); if (k < .6) for (let i = 0; i < 4; i++) { g.globalAlpha = .4 * (1 - k / .6); disc(g, X(15 + k * 26 + i * 3), Y(94 + k * 13 + i % 2 * 3), (1.5 + k * 6) * s, '#FFFFFF'); } g.globalAlpha = 1;
      const fc = night ? '#E8F0FF' : eve ? '#FFF4F0' : '#FFFFFF'; fall(fl, W, H, t, (x, y, p) => { R(g, x, y, p.z > .6 ? 2 : 1, p.z > .6 ? 2 : 1, mode === 'morning' && y < hz ? (p.z > .4 ? '#FFFFFF' : '#90A8C8') : fc); }); fall(big, W, H, t, (x, y) => { R(g, x - 1, y, 4, 2, fc); R(g, x, y - 1, 2, 4, fc); });
    };
  };
  Scenes.add('scarfMorning', { title: '雪の朝と赤いマフラー', when: ['winter-morning', 'winter-noon'], make: scarf('morning') });
  Scenes.add('scarfEvening', { title: '雪の夕暮れと赤いマフラー', when: ['winter-evening'], make: scarf('evening') });
  Scenes.add('scarfNight', { title: '街灯の雪と赤いマフラー', when: ['winter-night'], make: scarf('night') });
})();
