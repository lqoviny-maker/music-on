// 蝶の舞う温室
(() => {
  'use strict';
  const { layer, R, sky, disc, fall, flakes, bush, GREEN } = Scenes.kit;

  function greenhouse() { return (W, H, r) => {
    const bg = layer(W, H), fl = Math.round(H * .78), cx = W / 2; sky(bg, W, 0, fl, ['#A8E0F0', '#D8F4F0', '#F4FBE0']); bush(bg, r, cx, fl - 9, W, 46, 13, ['#A8D8B8', '#C8E8C0', '#E0F4D0'], 40); sky(bg, W, fl, H, ['#D8C8A8', '#A89078']); for (let y = fl; y < H; y++) { const k = (y - fl) / (H - fl); for (let i = -5; i <= 5; i++) R(bg, cx + i * (13 + k * 26), y, 1, 1, '#B8A488'); } for (let i = 1; i < 5; i++) R(bg, 0, fl + i * i * 3, W, 1, '#B8A488');
    const F = '#F8FCFA', arch = (w, y0, h) => { for (let a = 0; a <= Math.PI; a += .008) R(bg, cx - Math.cos(a) * w, y0 - Math.sin(a) * h, 2, 2, F); }; for (const [w, h] of [[W * .49, H * .37], [W * .3, H * .26], [W * .15, H * .17]]) { arch(w, H * .4, h); R(bg, cx - w, H * .4, 2, fl - H * .4, F); R(bg, cx + w, H * .4, 2, fl - H * .4, F); } for (let i = 0; i < 9; i++) { const a = i / 8 * Math.PI; for (let k = 0; k < 1; k += .008) R(bg, cx - Math.cos(a) * W * (.15 + .34 * k), H * .4 - Math.sin(a) * H * (.17 + .2 * k), 1, 1, F); } for (const y of [.4, .56]) R(bg, 0, H * y, W, 2, F);
    const palm = (x, y, h, s) => { for (let k = 0; k < h; k++) R(bg, x + Math.sin(k * .05) * 4 - 2, y - k, 4, 1, k % 4 < 1 ? '#6A4A3A' : '#9A7050'); const X = x + Math.sin(h * .05) * 4; for (let i = 0; i < 9; i++) { const a = -Math.PI * (.02 + i / 8 * .96); for (let k = 0; k < s; k++) { const px = X + Math.cos(a) * k, py = y - h + Math.sin(a) * k * .6 + k * k * .017; R(bg, px, py, 2, 4 + Math.sin(k / s * Math.PI) * 3, k % 3 ? '#4FA868' : '#2F7A54'); } } }; palm(W * .17, fl + 7, 82, 32); palm(W * .87, fl + 9, 64, 27); bush(bg, r, 11, H * .96, 60, 28, 11, GREEN, 18); bush(bg, r, W - 8, H * .96, 60, 28, 11, GREEN, 18); for (let i = 0; i < 26; i++) { const s = i % 2 ? r() * 34 : W - r() * 34; disc(bg, s, H * (.8 + r() * .17), 2.4, ['#FF7AA8', '#FFD23F', '#FFFFFF', '#B79BFF'][i % 4]); }
    R(bg, cx - 21, H * .865, 42, 3, '#FFFDF6'); R(bg, cx - 2, H * .865, 4, 22, '#D8D0D8'); R(bg, cx - 9, H * .865 - 7, 9, 7, '#8FC8D8'); R(bg, cx - 1, H * .865 - 5, 4, 3, '#8FC8D8'); R(bg, cx + 9, H * .865 - 5, 6, 5, '#FFFDF6'); R(bg, cx + 8, H * .865 - 1, 8, 1, '#D8A8B8');
    const bf = Array.from({ length: 8 }, (_, i) => [r() * W, H * (.45 + r() * .4), r() * 9, ['#FFB04D', '#8E9CFF', '#FF7AA8', '#FFFFFF'][i % 4]]), d = flakes(24, W, H, r, -4, 2, 9);
    return (g, t) => { g.drawImage(bg.canvas, 0, 0); g.globalAlpha = .12; for (let i = 0; i < 3; i++) for (let y = 0; y < H; y++) R(g, W * (.24 + i * .3) - y * .24, y, 17 + y * .06, 1, '#FFFFFF'); g.globalAlpha = 1; for (const [a, b, p, c] of bf) { const x = a + Math.sin(t * .5 + p) * 24, y = b + Math.sin(t * .9 + p * 2) * 13, w = Math.floor(t * 9 + p) % 2 ? 4 : 2; R(g, x - w, y - 3, w, 4, c); R(g, x + 1, y - 3, w, 4, c); R(g, x - w + 1, y + 1, w - 1, 2, c); R(g, x + 1, y + 1, w - 1, 2, c); R(g, x, y - 2, 1, 5, '#4A3040'); } fall(d, W, H, t, (x, y) => R(g, x, y, 1, 1, '#FFFFFF')); };
  }; }

  Scenes.add('greenhouse', { title: '蝶の舞う温室', when: ['all-morning', 'all-noon'], make: greenhouse() });
})();
