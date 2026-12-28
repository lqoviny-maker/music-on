// こたつと猫
(() => {
  'use strict';
  const { layer, R, mod, sky, disc, sprite, fall, flakes } = Scenes.kit;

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

  Scenes.add('kotatsu', { title: 'こたつと猫', when: ['winter-night', 'winter-midnight'], make: kotatsu() });
})();
