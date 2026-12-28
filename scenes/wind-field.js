// 風車の草原と羊
(() => {
  'use strict';
  const { TAU, layer, R, mod, sky, disc, ridge, bush } = Scenes.kit;

  function windField() { return (W, H, r) => {
    const bg = layer(W, H); sky(bg, W, 0, H * .7, ['#3F98E8', '#8FD0F8', '#EAF8F4']); for (const [y, a, f, p, c] of [[.56, 9, 40, 0, '#8AC8A8'], [.64, 13, 57, 2, '#6AB878'], [.74, 11, 48, 4.4, '#5AA858']]) ridge(bg, W, H, (x) => H * y - Math.sin(x / f + p) * a, c); for (let y = Math.round(H * .72); y < H; y++) for (let x = 0; x < W; x++) if (r() < .06) R(bg, x, y, 1, 2, r() < .5 ? '#8AD070' : '#3F8A4E'); for (let i = 0; i < 40; i++) R(bg, r() * W, H * (.82 + r() * .18), 2, 2, ['#FFFFFF', '#FFD23F', '#FF9CC4'][i % 3]);
    for (let k = 0; k < 50; k++) { const q = k / 50; R(bg, W * .52 + Math.sin(q * 5) * 19 * q - q * 10, H * (.68 + q * .32), 4 + q * 19, H * .008 + 1, '#E0C898'); } const T = [[.18, .27, .5], [.45, .19, .72], [.8, .1, 1]].map(([x, y, s]) => { const h = H * (.74 - y); for (let i = 0; i < h; i++) { const w = (1.4 + i / h * 2.6) * s; R(bg, W * x - w, H * y + i, w * 2, 1, '#FFFFFF'); R(bg, W * x + w * .2, H * y + i, w * .8, 1, '#C8D4E4'); } return [W * x, H * y, s]; });
    const S = Array.from({ length: 8 }, (_, i) => [W * (.06 + i * .125), H * (.8 + (i * 5 % 7) * .022), r() * 9, i % 3]); const cl = [[.16, 9, 3], [.36, 7, 2]].map(([y, s, v]) => { const c = layer(80, 44); bush(c, r, 40, 30, 52, 11, s, ['#A8D0EC', '#D8EEF8', '#FFFFFF'], 13); return [c, y, v, r() * W]; });
    return (g, t) => { g.drawImage(bg.canvas, 0, 0); for (const [c, y, v, p] of cl) g.drawImage(c.canvas, Math.round(mod(p + t * v, W + 90) - 80), Math.round(H * y - 26)); for (const [x, y, s] of T) { for (let k = 0; k < 3; k++) { const a = t * (.9 - s * .25) + k * TAU / 3 + x; for (let d = 0; d < 44 * s; d += .6) { const w = (1 - d / (44 * s)) * 3 * s + 1; R(g, x + Math.cos(a) * d, y + Math.sin(a) * d, w, w, '#FFFFFF'); } } disc(g, x, y, 2.6 * s, '#D8E0EC'); } for (const [x, y, p, f] of S) { const e = Math.sin(t * .7 + p) > .2 ? 2 : 0; for (const [a, b] of [[0, 0], [4, -2], [8, 0], [4, 1]]) disc(g, x + a, y + b, 3.6, a === 4 && b < 0 ? '#FFFFFF' : '#F0EAE4'); const h = f ? 12 : -4; R(g, x + h - 1, y - 2 + e, 4, 4, '#4A4050'); R(g, x + 1, y + 4, 1, 4, '#4A4050'); R(g, x + 7, y + 4, 1, 4, '#4A4050'); } };
  }; }

  Scenes.add('windField', { title: '風車の草原と羊', when: ['all-morning', 'all-noon'], make: windField() });
})();
