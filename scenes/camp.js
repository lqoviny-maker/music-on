// 星空のキャンプ
(() => {
  'use strict';
  const { layer, R, mod, sky, disc, stars, fall, flakes } = Scenes.kit;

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

  Scenes.add('camp', { title: '星空のキャンプ', when: ['all-midnight', 'summer-night'], make: camp() });
})();
