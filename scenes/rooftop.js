// 屋上の洗濯物
(() => {
  'use strict';
  const { layer, R, sky, disc, person, bush, GREEN } = Scenes.kit;

  function rooftop() { return (W, H, r) => {
    const bg = layer(W, H), gy = Math.round(H * .74); sky(bg, W, 0, gy, ['#2878D8', '#5AB0F0', '#B8E4F8']); bush(bg, r, W * .74, gy - 36, 100, 66, 17, ['#8FB8E0', '#C8E0F4', '#F4FBFF', '#FFFFFF'], 34); for (let i = 0; i < 14; i++) { const w = 11 + r() * 15, h = 14 + r() * 34, x = i * W / 13 - 7; R(bg, x, gy - h, w, h, ['#A8B8D0', '#B8C8DC', '#98A8C4'][i % 3]); for (let a = x + 2; a < x + w - 2; a += 4) for (let b = gy - h + 4; b < gy; b += 6) R(bg, a, b, 2, 2, '#D8E8F4'); }
    R(bg, 0, gy, W, H, '#B8B0B4'); R(bg, 0, gy, W, 5, '#D8D0D0'); for (let x = 0; x < W; x += 6) R(bg, x, gy - 21, 1, 21, '#5A8AA0'); R(bg, 0, gy - 22, W, 2, '#5A8AA0'); R(bg, 0, gy - 11, W, 1, '#5A8AA0'); for (let y = gy + 18; y < H; y += 17) R(bg, 0, y, W, 1, '#9A9298'); for (let i = 0; i < 9; i++) R(bg, i * 26 - (H - gy) * .1, gy + 5, 1, H, '#9A9298');
    const tx = W * .15; for (const x of [-13, 11]) R(bg, tx + x, gy - 34, 3, 40, '#7A6A78'); R(bg, tx - 17, gy - 64, 35, 31, '#E8E0D8'); R(bg, tx + 6, gy - 64, 12, 31, '#C0B4B8'); for (let i = 0; i < 6; i++) R(bg, tx - 17 + i * 2.4, gy - 65 - i, 35 - i * 4.8, 1, '#C05A5A'); R(bg, tx - 1, gy - 34, 2, 40, '#7A6A78'); for (const x of [W * .32, W * .94]) R(bg, x, gy - 34, 2, 74, '#8A8A98'); R(bg, W * .8, H * .92, 27, 11, '#C8784E'); bush(bg, r, W * .8 + 13, H * .92, 24, 8, 5, GREEN, 9); for (let i = 0; i < 4; i++) disc(bg, W * .8 + 5 + i * 6, H * .9 - i % 2 * 4, 2, ['#FF7A8E', '#FFD23F'][i % 2]); person(bg, W * .24, H * .95, '#FFFDF6', '#4A342E'); R(bg, W * .24 + 5, H * .95 - 6, 12, 7, '#E8B868');
    const cl = [['#FFFFFF', 34, 25], ['#FF9CA8', 15, 15], ['#FFE08A', 15, 15], ['#8FD0F0', 21, 20], ['#FFFFFF', 15, 16]];
    return (g, t) => { g.drawImage(bg.canvas, 0, 0); const a = W * .33, b = W * .94, Y = (x) => gy - 32 + Math.sin((x - a) / (b - a) * Math.PI) * 5; for (let x = a; x < b; x++) R(g, x, Y(x), 1, 1, '#5A5A70'); let x = a + 5; cl.forEach(([c, w, h], i) => { for (let k = 0; k < w; k++) { const q = Math.sin(t * 2.2 - k * .24 + i), top = Y(x + k); for (let y = 0; y < h; y++) R(g, x + k + Math.sin(t * 1.5 + i) * y * .16, top + y + q * y * .07, 1.5, 1.2, q > .45 ? '#FFFFFF' : q < -.5 ? '#A8B4D0' : c); } x += w + 5; }); const px = W * .4 + Math.sin(t * .3) * 13, py = H * .13 + Math.sin(t * .5) * 5; R(g, px, py, 17, 1, '#FFFFFF'); R(g, px + 5, py - 1, 8, 3, '#FFFFFF'); };
  }; }

  Scenes.add('rooftop', { title: '屋上の洗濯物', when: ['all-morning', 'all-noon'], make: rooftop() });
})();
