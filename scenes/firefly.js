// 蛍の小川
(() => {
  'use strict';
  const { layer, R, sky, disc, mod, glow, line, bush, stars, person } = Scenes.kit;

  const firefly = () => (W, H, r) => {
    const bg = layer(W, H), s = Math.min(W / 187, H / 253), hz = Math.round(H * .46); sky(bg, W, 0, hz, ['#061434', '#0E2C58', '#1F5A78']); stars(bg, W, hz * .8, 110, r); disc(bg, W * .76, H * .11, 9 * s, '#FFF6D0'); disc(bg, W * .76 + 5 * s, H * .11 - 2 * s, 8 * s, '#0A2048');
    for (let x = 0; x < W; x++) { R(bg, x, hz - (22 + Math.sin(x * .04) * 11) * s, 1, H, '#0C2848'); R(bg, x, hz - (7 + Math.sin(x * .07 + 2) * 6) * s, 1, H, '#0E3440'); } bush(bg, r, W * .1, hz + 4, W * .5, 36 * s, 12 * s, ['#082430', '#0E3A3C', '#1A5A4C'], 22); bush(bg, r, W * .92, hz + 4, W * .4, 46 * s, 13 * s, ['#082430', '#0E3A3C', '#1A5A4C'], 22);
    sky(bg, W, hz, H, ['#12444A', '#0E3440', '#0A2430']); const mid = (y) => W * (.52 + Math.sin((y - hz) / (H - hz) * 3.6) * .13), half = (y) => (9 + ((y - hz) / (H - hz)) ** 1.4 * 62) * s; for (let y = hz + 2; y < H; y++) { const k = (y - hz) / (H - hz); R(bg, mid(y) - half(y) - 2, y, half(y) * 2 + 4, 1, '#1F6A5A'); R(bg, mid(y) - half(y), y, half(y) * 2, 1, k < .3 ? '#2A6A8A' : (y & 1) ? '#164A70' : '#1A5478'); }
    // 木の橋と、ゆかたの二人
    const by = hz + 19 * s, x0 = W * .27, x1 = W * .77; for (let x = x0; x < x1; x++) { const u = (x - x0) / (x1 - x0), a = by - Math.sin(u * Math.PI) * 13 * s; R(bg, x, a, 1, 5 * s, '#8A4A3A'); R(bg, x, a, 1, 1, '#D08A5A'); R(bg, x, a - 11 * s, 1, 2, '#B85A44'); if (Math.floor(x - x0) % Math.round(11 * s) < 2) R(bg, x, a - 13 * s, 1, 14 * s, '#8A3A34'); }
    person(bg, W * .49, by - 13 * s, '#4A6AC8', '#141020'); person(bg, W * .56, by - 13 * s, '#F090B0', '#141020'); for (let x = x0; x < x1; x++) { const u = (x - x0) / (x1 - x0), a = by - Math.sin(u * Math.PI) * 13 * s; R(bg, x, a - 7 * s, 1, 1.4, '#C86A4A'); }
    for (let i = 0; i < 420; i++) { const y = hz + 7 + r() ** .7 * (H - hz), d = r() > .5 ? 1 : -1, x = mid(y) + d * (half(y) + 2 + r() * W * .5), k = (y - hz) / (H - hz); line(bg, x, y, x + (r() - .5) * 6, y - (3 + k * 16) * s, ['#0E3A3C', '#1A5A4C', '#2F8A5C'][r() * 3 | 0]); } for (const [x, y] of [[.27, .82], [.8, .78], [.7, .95]]) { disc(bg, W * x, H * y, 7 * s, '#3A5A6A'); disc(bg, W * x - 2, H * y - 2, 4 * s, '#5A8090'); }
    const flies = Array.from({ length: 46 }, () => [r() * W, H * (.36 + r() * .6), r() * 6, .3 + r() * .5, 1 + r() * 1.6]), reeds = Array.from({ length: 26 }, (_, i) => [i < 13 ? r() * W * .26 : W * (.8 + r() * .2), (34 + r() * 44) * s, r() * 6]);
    return (g, t) => {
      g.drawImage(bg.canvas, 0, 0); for (let i = 0; i < 46; i++) { const y = hz + 5 + mod(i * 7.3 + t * 5, H - hz - 5), w = half(y), x = mid(y) + Math.sin(i * 9.1) * w * .7; g.globalAlpha = .4 + .3 * Math.sin(t * 2 + i); R(g, x, y, 3 + w * .14, 1, i % 4 ? '#6AB0D0' : '#F0FFB0'); } g.globalAlpha = 1;
      for (const [x, h, p] of reeds) for (let i = 0; i < h; i++) R(g, x + Math.sin(t * .8 + p) * (i / h) ** 2 * 5 + (i / h) ** 2 * 7, H - i, i < h * .5 ? 2 : 1, 1, i > h * .8 ? '#3A9A6A' : '#0A2C30');
      for (const [x0, y0, p, v, z] of flies) { const a = Math.max(0, Math.sin(t * 1.1 + p)) ** .7, x = x0 + Math.sin(t * v + p) * 14 + Math.sin(t * v * 2.3) * 4, y = y0 + Math.cos(t * v * .8 + p) * 9; if (a < .05) continue; glow(g, x, y, 7 * z * s, '#A8F060', .16 * a); glow(g, x, y, 3.4 * z * s, '#D8FF80', .3 * a); g.globalAlpha = a; R(g, x, y, z > 1.8 ? 2 : 1, z > 1.8 ? 2 : 1, '#FBFFD8'); g.globalAlpha = 1; }
    };
  };
  Scenes.add('firefly', { title: '蛍の小川', when: ['summer-night', 'summer-midnight'], make: firefly() });
})();
