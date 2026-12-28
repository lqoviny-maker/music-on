// 海の鳥居と朝日
(() => {
  'use strict';
  const { layer, R, mod, sky, disc, ridge, person } = Scenes.kit;

  function toriiSea() { return (W, H, r) => {
    const bg = layer(W, H), sea = Math.round(H * .56), cx = W * .5; sky(bg, W, 0, sea, ['#5A8AD0', '#A8B8E0', '#FFC8C0', '#FFE8B8']); disc(bg, cx, sea - 11, 23, '#FFF6D0'); ridge(bg, W, 0, () => 0, '#000'); for (let x = 0; x < W; x++) { const y = sea - 9 - Math.abs(Math.sin(x * .021 + 1)) * 17 * (Math.abs(x - cx) > 30 ? 1 : .15); R(bg, x, y, 1, sea - y, '#9A98C8'); } sky(bg, W, sea, H, ['#FFD0B0', '#C0A0C8', '#5A78B8', '#34508E']);
    const w = 41, y0 = H * .24, y1 = H * .7, C = '#E0503A', D = '#A8323A'; for (const s of [-1, 1]) { for (let y = y0; y < y1; y++) R(bg, cx + s * (w - 6 + (y - y0) * .06) - 4, y, 8, 1, C), R(bg, cx + s * (w - 6 + (y - y0) * .06) + 1, y, 3, 1, D); R(bg, cx + s * (w + 9) - 2, H * .52, 5, H * .17, C); R(bg, cx + s * (w + 2) - 9, H * .56, 18, 4, D); R(bg, cx + s * (w + 9) - 3, H * .67, 7, 6, '#4A3040'); R(bg, cx + s * (w + 3) - 6, y1 - 5, 12, 8, '#4A3040'); }
    for (let x = -w - 19; x <= w + 19; x++) { const u = (Math.abs(x) / (w + 19)) ** 3 * 8; R(bg, cx + x, y0 - 9 - u, 1, 5, '#3A2C40'); R(bg, cx + x, y0 - 4 - u, 1, 6, Math.abs(x) < w + 16 ? C : '#3A2C40'); } R(bg, cx - w - 7, y0 + 19, w * 2 + 14, 6, C); R(bg, cx - w - 7, y0 + 23, w * 2 + 14, 2, D); R(bg, cx - 6, y0 + 3, 12, 16, '#3A2C40'); R(bg, cx - 4, y0 + 5, 8, 12, '#FFD978');
    const gl = Array.from({ length: 80 }, () => [r(), r(), r() * 9]);
    return (g, t) => { g.drawImage(bg.canvas, 0, 0); for (let y = 0; y < H * .28; y += 1) { const q = Math.sin(y * .5 + t * 2) * 2; if (Math.sin(y * .8 + t * 1.5) > -.3) { g.globalAlpha = .5; for (const s of [-1, 1]) R(g, cx + s * (w - 3) - 4 + q, y1 + 3 + y, 8, 1, '#B84A54'); g.globalAlpha = .4; R(g, cx - 12 + q * 2 - y * .1, sea + y * 1.6, 24 + y * .2, 1, '#FFF6D0'); g.globalAlpha = 1; } } for (const [a, b, p] of gl) if (Math.sin(t * 1.5 + p) > .2) R(g, a * W, sea + 2 + b * b * (H - sea), 2 + b * 9, 1, '#FFF1DC'); const x = mod(t * 3, W + 40) - 20; R(g, x, sea + 21, 17, 3, '#3A3050'); R(g, x + 2, sea + 24, 13, 1, '#3A3050'); person(g, x + 11, sea + 21, '#4A6AA0'); for (let i = 0; i < 15; i++) R(g, x + 9 - i * .4, sea + 9 + i, 1, 1, '#8A6A58'); for (let i = 0; i < 4; i++) { const a = W * .16 + i * 13 + Math.sin(t * .2) * 11, b = H * .15 + (i % 2) * 6, u = Math.sin(t * 4 + i) > 0 ? 1 : -1; R(g, a, b, 2, 1, '#FFFFFF'); R(g, a - 3, b - u, 3, 1, '#FFFFFF'); R(g, a + 2, b - u, 3, 1, '#FFFFFF'); } };
  }; }

  Scenes.add('toriiSea', { title: '海の鳥居と朝日', when: ['all-morning'], make: toriiSea() });
})();
