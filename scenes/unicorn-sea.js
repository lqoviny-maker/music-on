// 真っ青な海を泳ぐユニコーン（昼・月夜）
(() => {
  'use strict';
  const { layer, R, sky, disc, mod, line, bush, ell, trap, flakes, fall, stars, glow } = Scenes.kit;

  const unicorn = (mode) => (W, H, r) => {
    const night = mode === 'night', bg = layer(W, H), s = Math.min(W / 187, H / 220), sea = Math.round(H * .4);
    sky(bg, W, 0, sea, night ? ['#0E1048', '#1E2A78', '#4A5AB0'] : ['#1F7FE0', '#5AB8F4', '#D0F2FA']);
    if (night) { stars(bg, W, sea * .9, 70, r); disc(bg, W * .2, H * .13, 14 * s, '#FFF6D0'); disc(bg, W * .2 + 4, H * .13 - 2, 3, '#F0DCA8'); } else { disc(bg, W * .85, H * .08, 10 * s, '#FFFBE0'); for (let i = 0; i < 4; i++) bush(bg, r, W * (.05 + i * .3), sea + 2, 34 * s, H * .13, 11 * s, ['#A8D0EC', '#D8EEF8', '#F8FDFF', '#FFFFFF'], 10); }
    sky(bg, W, sea, H, night ? ['#3A64C0', '#1F3A98', '#12206A', '#0A1244'] : ['#4AD8F0', '#1FA0E8', '#1468D0', '#0E3EA0', '#0A2A7A']);
    for (let i = 0; i < 9; i++) bush(bg, r, W * (i * .125), H + 4, 18 * s, (9 + (i % 3) * 9) * s, 5 * s, [['#8A2A6A', '#D04A80', '#FF8AA0'], ['#5A3AA0', '#8A60D8', '#C8A0FF'], ['#B85A2A', '#F08A4A', '#FFC880']][i % 3], 9);
    const bub = flakes(26, W, H - sea, r, -14, 0, 4), fish = Array.from({ length: 16 }, () => [r() * W * 1.3, r(), r() * 6, r() * 3 | 0]);
    const wh = night ? ['#8A98D8', '#C0CCF4', '#EEF2FF'] : ['#9ABCE4', '#DCEBFA', '#FFFFFF'], hair = ['#FF9AC8', '#FFD08A', '#A8F0D0', '#9AC8FF', '#D0A8FF'];
    return (g, t) => {
      g.drawImage(bg.canvas, 0, 0);
      const wave = (x) => Math.sin(x * .05 + t * 1.3) * 2.4 + Math.sin(x * .11 - t * .9) * 1.4;
      for (let i = 0; i < 6; i++) { g.globalAlpha = (night ? .05 : .09) + .04 * Math.sin(t * .7 + i * 2); const x = W * (.1 + i * .18) + Math.sin(t * .25 + i) * 7; trap(g, sea + 3, H, x, x + 10, x - 45, x - 5, '#FFFFFF'); } g.globalAlpha = 1;
      for (const [x, k, p, c] of fish) { const dir = c === 1 ? -1 : 1, a = mod(x + dir * t * (6 + c * 3), W * 1.3) - W * .15, b = sea + 24 + k * (H - sea - 46) + Math.sin(t + p) * 3, q = ['#FFD23F', '#FF8AA8', '#7AF0E8'][c]; ell(g, a, b, 3, 1.6, q); R(g, a - dir * 5, b - 1 + (Math.sin(t * 8 + p) > 0), 2, 3, q); }
      const X = W * .47, Y = H * .5 + Math.sin(t * 1.3) * 3, tilt = Math.sin(t * 1.3 + .6) * 1.2, P = (x, y) => [X + x * s, Y + (y + x * .02 * tilt) * s], el = (x, y, a, b, c) => ell(g, ...P(x, y), a * s, b * s, c);
      // しっぽ・足
      for (let k = 0; k < 9; k++) for (let i = 0; i < 46; i++) { const f = i / 46; R(g, X + (-34 - i * .95) * s, Y + (-5 + k * .9 - 4 * Math.sin(f * 2.6) + f * k * 1.5 + Math.sin(t * 2.2 - i * .12 + k * .15) * f * 6) * s, 2, 2, hair[(k + (i > 28)) % 5]); }
      const leg = (hx, hy, ph, c) => { const a = Math.sin(t * 3 + ph) * .75, b = a * .4 + (Math.cos(t * 3 + ph) > 0 ? .9 : .35) * -1, x1 = hx + Math.sin(a) * 19, y1 = hy + Math.cos(a) * 19, x2 = x1 + Math.sin(a + b) * 18, y2 = y1 + Math.cos(a + b) * 18; for (let i = 0; i <= 10; i++) el(hx + (x1 - hx) * i / 10, hy + (y1 - hy) * i / 10, 4.6 - i * .22, 4.6 - i * .22, c); for (let i = 0; i <= 10; i++) el(x1 + (x2 - x1) * i / 10, y1 + (y2 - y1) * i / 10, 2.3, 2.3, c); el(x2, y2, 3, 2.6, '#F0C050'); };
      leg(-24, 9, 0, wh[0]); leg(23, 9, 2, wh[0]);
      // 胴
      el(-22, 1, 17, 14.5, wh[0]); el(0, 2, 27, 12.5, wh[0]); el(22, 0, 15, 14, wh[0]); el(-22, -1.5, 16, 12.5, wh[1]); el(0, 0, 27, 10.5, wh[1]); el(22, -2, 14, 12.5, wh[1]); el(-22, -6, 12, 6.5, wh[2]); el(0, -4, 25, 5, wh[2]); el(22, -6, 10, 7, wh[2]);
      leg(-20, 9, 3.4, wh[1]); leg(27, 8, 5.2, wh[1]);
      // 首・頭
      for (let i = 0; i <= 16; i++) { const f = i / 16; el(26 + f * 15, -7 - f * 29, 10.5 - f * 4.5, 8.5 - f * 2.5, wh[1]); } for (let i = 0; i <= 16; i++) { const f = i / 16; el(23.5 + f * 15, -8 - f * 29, 6.5 - f * 3, 6 - f * 2, wh[2]); }
      for (let i = 0; i <= 12; i++) { const f = i / 12; el(41 + f * 17, -38 + f * 9, 7 - f * 2.8, 6.6 - f * 2.5, wh[1]); el(41 + f * 16, -39.5 + f * 9, 5.4 - f * 2.6, 4 - f * 1.8, wh[2]); } el(58.5, -28, 3, 2.6, night ? '#A8A8E0' : '#F4C8D0'); R(g, ...P(60, -29.5), 1, 1, '#6A5A8A');
      R(g, ...P(46, -40), 2.4 * s, 3.4 * s, '#2A2A5A'); R(g, ...P(46, -40), 1, 1, '#FFFFFF'); el(48, -33.5, 2, 1.2, '#FFB8C8');
      for (let i = 0; i < 8; i++) { const [a, b] = P(37 - i * .1 + Math.abs(i - 4) * .2, -52 + i); R(g, a, b, Math.min(i, 8 - i) * 1.1 * s + 1, 1.3 * s + 1, i > 2 ? wh[2] : wh[1]); }
      for (let i = 0; i < 22; i++) { const [a, b] = P(45 + i * .55, -44 - i * .95); R(g, a, b, Math.max(1, (3.4 - i * .13) * s), 2, i % 4 < 2 ? '#FFE48A' : '#F0B040'); } const tw = .5 + .5 * Math.sin(t * 3), [hx, hy] = P(57, -65); glow(g, hx, hy, 9 * s, '#FFF6C0', .22 * tw); R(g, hx - 3 * tw, hy, 6 * tw + 1, 1, '#FFFFFF'); R(g, hx, hy - 3 * tw, 1, 6 * tw + 1, '#FFFFFF');
      // たてがみ
      for (let k = 0; k < 13; k++) { const f = k / 12, x0 = 40 - f * 22, y0 = -46 + f * 32; for (let i = 0; i < 24 - k * .4; i++) { const [a, b] = P(x0 - i * .85, y0 + i * .25 + Math.sin(t * 2.4 - i * .2 + k * .35) * i * .16 + i * i * .01); R(g, a, b, 2, 2.4, hair[(k + (i > 14)) % 5]); } } for (let i = 0; i < 9; i++) R(g, ...P(43 + i * .5, -47 + i * .9 + Math.sin(t * 2.4 + i * .3) * .4), 3, 2, hair[i % 3]);
      // 水面
      for (let x = 0; x < W; x++) { const y = sea + wave(x); g.globalAlpha = .42; R(g, x, y + 1, 1, H * .055, night ? '#4A74D0' : '#4AD8F0'); g.globalAlpha = 1; R(g, x, y, 1, 1.6, '#FFFFFF'); if (mod(x + t * 6, 23) < 9) R(g, x, y + 5, 1, 1, '#C8F8FF'); }
      for (let i = 0; i < 16; i++) { const k = mod(t * .8 + i / 16, 1), d = i % 2 ? 1 : -1, x = X + (33 + d * (6 + k * 20)) * s, y = sea - Math.sin(k * Math.PI) * (7 + i % 4 * 3) * s; R(g, x, y, 2, 2, '#FFFFFF'); }
      if (night) for (let i = 0; i < 9; i++) { g.globalAlpha = .6; R(g, W * .2 - 9 + Math.sin(t * 1.5 + i * 2) * 5, sea + 4 + i * 5, 18 - i, 1, '#FFF6D0'); }
      g.globalAlpha = .7; fall(bub, W, H - sea, t, (x, y, q) => { if (y > 4) R(g, x, sea + y, q.z > .6 ? 2 : 1, q.z > .6 ? 2 : 1, '#E8FFFF'); }); g.globalAlpha = 1;
    };
  };
  Scenes.add('unicornDay', { title: '真っ青な海のユニコーン', when: ['all-morning', 'all-noon', 'summer-morning', 'summer-noon'], make: unicorn('day') });
  Scenes.add('unicornNight', { title: '月夜の海のユニコーン', when: ['spring-midnight', 'summer-midnight', 'all-midnight'], make: unicorn('night') });
})();
