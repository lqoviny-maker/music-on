// 時計塔の街
(() => {
  'use strict';
  const { TAU, layer, R, sky, disc, stars } = Scenes.kit;

  function clockTown() { return (W, H, r) => {
    const bg = layer(W, H); R(bg, 0, 0, W, H, '#8A6A88'); sky(bg, W, 0, H * .8, ['#28346E', '#6A5AA0', '#E08A90', '#FFD0A0']); stars(bg, W, H * .2, 30, r);
    const house = (x, y, w, h, c, k) => { R(bg, x, y, w, H, c); R(bg, x + w * .7, y, w * .3, H, k); const rh = w * .55; for (let i = 0; i < rh; i++) R(bg, x - 2 + i * (w + 4) / 2 / rh, y - i, (w + 4) * (1 - i / rh), 1, i < 2 ? '#5A3050' : k === '#8A6A88' ? '#A85A6A' : '#6A4A80'); for (let a = x + 4; a < x + w - 5; a += 8) for (let b = y + 6; b < y + h; b += 11) R(bg, a, b, 4, 6, r() < .55 ? '#FFE08A' : '#5A4A78'); if (r() < .6) R(bg, x + w * .7, y - rh * .9, 4, 9, '#5A3050'); };
    for (let i = 0; i < 9; i++) house(i * W / 8.4 - 9, H * (.64 + r() * .05), 21, 40, '#9A7AA0', '#7A5A90');
    const cx = W * .56, ty = H * .2; R(bg, cx - 17, ty, 34, H, '#D8A898'); R(bg, cx + 6, ty, 11, H, '#A87888'); for (let y = ty + 6; y < H * .7; y += 7) for (let x = cx - 16 + (y / 7 % 2) * 4; x < cx + 14; x += 8) R(bg, x, y, 4, 1, '#B88890'); R(bg, cx - 21, ty + 42, 42, 4, '#8A5A78'); R(bg, cx - 21, ty - 3, 42, 5, '#8A5A78'); for (let i = 0; i < 34; i++) R(bg, cx - 19 + i * .56, ty - 3 - i, 38 - i * 1.12, 1, i % 6 < 1 ? '#3A5A80' : '#4A7898'); R(bg, cx - 1, ty - 47, 2, 12, '#FFD23F'); disc(bg, cx, ty + 22, 15, '#8A5A78'); disc(bg, cx, ty + 22, 13, '#FFF6D8'); for (let i = 0; i < 12; i++) R(bg, cx + Math.sin(i * TAU / 12) * 11, ty + 22 - Math.cos(i * TAU / 12) * 11, 1.5, 1.5, '#5A3050'); for (let i = 0; i < 3; i++) R(bg, cx - 4, ty + 54 + i * 21, 8, 11, '#FFE08A');
    for (let i = 0; i < 7; i++) house(i * W / 6 - 13, H * (.78 + r() * .07), 30, 50, i % 2 ? '#C8988A' : '#E0B898', '#8A6A88');
    const birds = Array.from({ length: 9 }, () => [r() * 60, r() * 26, r() * 6]);
    return (g, t) => { g.drawImage(bg.canvas, 0, 0); for (const [a, l, c] of [[t * .1, 10, '#5A3050'], [t * .1 / 12 + 1, 6, '#C03A50']]) for (let d = 0; d < l; d += .5) R(g, cx + Math.sin(a) * d, ty + 22 - Math.cos(a) * d, 1.6, 1.6, c); for (const [a, b, p] of birds) { const q = t * .25, x = cx + Math.cos(q) * W * .4 + a - 30, y = H * .16 + Math.sin(q * 2) * 9 + b, f = Math.sin(t * 9 + p) > 0 ? 1 : -1; R(g, x, y, 2, 1, '#FFFDF6'); R(g, x - 2, y - f, 2, 1, '#FFFDF6'); R(g, x + 2, y - f, 2, 1, '#FFFDF6'); } for (let k = 0; k < 2; k++) for (let i = 0; i < 15; i++) { g.globalAlpha = .4 * (1 - i / 15); disc(g, W * (.16 + k * .7) + Math.sin(t * .6 + i * .3) * 3 + i * .9, H * .7 - i * 3, 1.5 + i * .2, '#FFF1E6'); } g.globalAlpha = 1; };
  }; }

  Scenes.add('clockTown', { title: '時計塔の街', when: ['all-evening'], make: clockTown() });
})();
