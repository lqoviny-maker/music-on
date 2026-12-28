// 夜の屋台
(() => {
  'use strict';
  const { layer, R, sky, disc, stars, glow, person, chochin } = Scenes.kit;

  function yatai() { return (W, H, r) => {
    const bg = layer(W, H), gy = Math.round(H * .8); R(bg, 0, 0, W, H, '#1C1C50'); sky(bg, W, 0, H * .7, ['#0A0E30', '#1C1C50', '#3A2A60']); stars(bg, W, H * .25, 26, r); for (let i = 0; i < 9; i++) { const w = 20 + r() * 12, h = H * (.28 + r() * .3), x = i * W / 8 - 11; R(bg, x, gy - h, w, h, i % 2 ? '#1A1A44' : '#222252'); for (let a = x + 3; a < x + w - 3; a += 5) for (let b = gy - h + 5; b < gy - 7; b += 7) if (r() < .22) R(bg, a, b, 2, 3, '#C8A868'); }
    sky(bg, W, gy, H, ['#3A3460', '#1C1A3C']); const x0 = W * .16, w = W * .68, y0 = H * .4; bg.globalAlpha = .18; for (let i = 0; i < 34; i++) R(bg, x0 - i, gy + i, w + i * 2, 1, '#FFB04D'); bg.globalAlpha = 1;
    for (let i = 0; i < 17; i++) R(bg, x0 - 9 + i * .55, y0 - 17 + (17 - i) - 17 + 17, 1, 1, '#000'); for (let i = 0; i < 18; i++) R(bg, x0 - 11 + (17 - i) * .8, y0 - 18 + i, w + 22 - (17 - i) * 1.6, 1, i % 6 < 1 ? '#7A2A38' : '#A83A44'); R(bg, x0, y0, w, H * .42, '#6A3F38'); R(bg, x0 + 4, y0, w - 8, H * .23, '#FFD890'); for (let i = 0; i < 3; i++) { R(bg, x0 + 8, y0 + 21 + i * 0, w - 16, 2, '#A86A48'); } for (let i = 0; i < 9; i++) R(bg, x0 + 13 + i * 7, y0 + 13, 4, 8, ['#FFFDF6', '#C8505A', '#5A8AB0'][i % 3]); person(bg, x0 + w * .62, y0 + H * .25, '#FFFDF6', '#FFFDF6', 0, 1.6); R(bg, x0 + w * .62 - 5, y0 + H * .25 - 24, 12, 2, '#E0505A');
    R(bg, x0 - 5, y0 + H * .22, w + 10, 5, '#D8985E'); R(bg, x0, y0 + H * .22 + 5, w, H * .18 - 5, '#8A5040'); for (let x = x0; x < x0 + w; x += 11) R(bg, x, y0 + H * .22 + 5, 1, H * .18 - 5, '#5A3030'); R(bg, x0 + w * .2, y0 + H * .22 - 13, 19, 13, '#9AA4B8'); R(bg, x0 + w * .2, y0 + H * .22 - 13, 19, 2, '#D8E0EC'); for (const k of [.42, .84]) { R(bg, x0 + w * k, y0 + H * .22 - 5, 11, 5, '#E0505A'); R(bg, x0 + w * k - 1, y0 + H * .22 - 6, 13, 2, '#FFF6E6'); } for (const x of [x0 + 11, x0 + w - 13]) { disc(bg, x, gy + 2, 8, '#2A2030'); disc(bg, x, gy + 2, 5, '#8A6048'); }
    for (const [k, c, h] of [[.27, '#3F6090', '#2A2030'], [.52, '#7A5A90', '#4A342E']]) { const x = x0 + w * k; R(bg, x - 6, gy - 3, 13, 3, '#C88A58'); R(bg, x - 5, gy, 2, 12, '#7A4A40'); R(bg, x + 4, gy, 2, 12, '#7A4A40'); R(bg, x - 6, gy - 19, 13, 17, c); disc(bg, x, gy - 24, 5.5, h); }
    const rain = [];
    return (g, t) => { g.drawImage(bg.canvas, 0, 0); for (let i = 0; i < 6; i++) { const x = x0 + 3 + i * (w - 6) / 6, s = Math.sin(t * 1.3 + i * .5) * 1.3; for (let y = 0; y < 19; y++) R(g, x + s * y / 19, y0 + y, (w - 6) / 6 - 1.5, 1, i % 2 ? '#C83A44' : '#D8505A'); disc(g, x + (w - 6) / 12 + s * .6, y0 + 9, 4, '#FFF1DC'); } chochin(g, x0 - 9 + Math.sin(t) * .8, y0 + 13, 8); chochin(g, x0 + w + 9 + Math.sin(t + 1) * .8, y0 + 13, 8); for (let i = 0; i < 30; i++) { const k = i / 30; g.globalAlpha = .4 * (1 - k); disc(g, x0 + w * .2 + 9 + Math.sin(t * 1.2 + k * 6) * 7 * k, y0 + H * .22 - 15 - i * 3.2, 2 + k * 5, '#FFFDF6'); } g.globalAlpha = 1; glow(g, x0 + w / 2, y0 + 30, 62 + Math.sin(t * 2), '#FFB04D', .06); };
  }; }

  Scenes.add('yatai', { title: '夜の屋台', when: ['all-night', 'all-midnight'], make: yatai() });
})();
