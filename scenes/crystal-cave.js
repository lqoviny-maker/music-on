// 水晶の洞窟
(() => {
  'use strict';
  const { layer, R, sky, fall, flakes, glow, person } = Scenes.kit;

  function crystalCave() { return (W, H, r) => {
    const bg = layer(W, H), wy = Math.round(H * .7); sky(bg, W, 0, wy, ['#160F38', '#2A1F62', '#3F4A98', '#3A8AB0']); glow(bg, W * .5, H * .46, 60, '#7AF0F0', .16);
    const top = (x, k) => H * (.05 + Math.abs(x / W * 2 - 1) ** 2.2 * (.2 + k * .16)) + Math.abs(Math.sin(x * (.13 + k * .05) + k)) * (17 - k * 6) + Math.sin(x * .05 + k) * 5, side = (y, k) => W * (.17 - k * .06) + Math.sin(y * .07 + k * 2) * 6 + Math.sin(y * .19) * 2.5 + ((y - H * .42) / H) ** 2 * W * .32;
    for (const [c, k, e] of [['#241A54', 0, '#3A2F80'], ['#140D32', 1, '#2A1F5C']]) { for (let x = 0; x < W; x++) { R(bg, x, 0, 1, top(x, k), c); R(bg, x, top(x, k) - 1, 1, 1, e); } for (let y = 0; y < wy; y++) { const w = side(y, k); R(bg, 0, y, w, 1, c); R(bg, W - w, y, w, 1, c); R(bg, w, y, 1, 1, e); R(bg, W - w, y, 1, 1, e); } }
    const cry = [], crystal = (x, y, a, l, w, i) => { const P = [['#2A7AC8', '#5AC8F0', '#D8FFFF'], ['#7A3AB8', '#C078F0', '#FFE0FF'], ['#1F9A98', '#5AE8C8', '#E8FFE8']][i]; for (let k = 0; k < l; k += .5) { const q = k / l, h = q > .75 ? w * (1 - q) * 4 : w, X = x + Math.cos(a) * k, Y = y + Math.sin(a) * k; R(bg, X - h / 2, Y, h, 1.5, P[1]); R(bg, X + h * .12, Y, h * .38, 1.5, P[0]); R(bg, X - h * .3, Y, 1, 1.5, P[2]); } cry.push([x + Math.cos(a) * l * .6, y + Math.sin(a) * l * .6, l * .5, P[1], r() * 6]); };
    for (const [x, y] of [[.05, .74], [.17, .76], [.93, .75], [.8, .77]]) for (let i = 0; i < 5; i++) crystal(W * x + (i - 2) * 6, H * y, -Math.PI / 2 + (i - 2) * .24, 16 + r() * 36, 5 + r() * 5, Math.floor(r() * 3)); for (const x of [.24, .31, .43, .6, .68, .78]) crystal(W * x, top(W * x, 0) - 5, Math.PI / 2 + (r() - .5) * .25, 14 + r() * 19, 4 + r() * 3, Math.floor(r() * 3)); sky(bg, W, wy, H, ['#3FB0C0', '#2A5A9A', '#16184A']);
    const refl = layer(W, H - wy); refl.save(); refl.scale(1, -1); refl.drawImage(bg.canvas, 0, wy - (H - wy), W, H - wy, 0, -(H - wy), W, H - wy); refl.restore(); const mo = flakes(26, W, H, r, -4, 1, 8);
    return (g, t) => { g.drawImage(bg.canvas, 0, 0); g.globalAlpha = .4; for (let y = 0; y < H - wy; y++) g.drawImage(refl.canvas, 0, y, W, 1, Math.round(Math.sin(y * .5 + t * 2) * 1.6), wy + y, W, 1); g.globalAlpha = 1; for (const [x, y, s, c, p] of cry) glow(g, x, y, s, c, .07 + .05 * Math.sin(t * 1.4 + p)); const x = W * .46 + Math.sin(t * .25) * 11, y = H * .8 + Math.sin(t) * 1; for (let i = 0; i < 6; i++) R(g, x - 21 + i * 1.6, y + i, 42 - i * 3.2, 1, i < 1 ? '#D8985E' : '#7A4A40'); person(g, x - 5, y + 2, '#E8A03A', '#3A2A3A'); for (let i = 0; i < 26; i++) R(g, x - 9 - i * .5, y - 13 + i, 1, 1, '#A87848'); R(g, x + 13, y - 11, 1, 11, '#7A4A40'); R(g, x + 11, y - 15, 5, 5, '#FFF1B8'); glow(g, x + 13, y - 13, 15 + Math.sin(t * 3), '#FFD978', .2); fall(mo, W, H, t, (a, b, p) => { if (Math.sin(t * 1.5 + p.p) > .2) R(g, a, b, 1, 1, '#D8FFFF'); }); };
  }; }

  Scenes.add('crystalCave', { title: '水晶の洞窟', when: ['all-night', 'all-midnight'], make: crystalCave() });
})();
