// オーロラと山小屋
(() => {
  'use strict';
  const { layer, R, sky, disc, stars, fall, flakes } = Scenes.kit;

  function aurora() { return (W, H, r) => {
    const bg = layer(W, H), gy = H * .7; sky(bg, W, 0, gy, ['#050A28', '#0C1C48', '#1A3A68']); stars(bg, W, gy, 130, r); const f = layer(W, H);
    for (let i = 0; i < 6; i++) { const x = i * W / 5 - 5, h = 26 + r() * 32, w = 34 + r() * 16; for (let y = 0; y < h; y++) { const q = y / h * w; R(f, x - q, gy - h + y + 2, q * 2 + 1, 1, '#22386E'); if (y < h * .5) R(f, x - q, gy - h + y + 2, q * .9 + Math.sin(y) * 2, 1, '#A8C4E8'); } } sky(f, W, Math.round(gy), H, ['#8FB0DC', '#C8DCF4', '#E8F2FC']); for (let i = 0; i < 30; i++) R(f, r() * W, gy + 9 + r() * 50, 9 + r() * 18, 1, '#98B4DC');
    for (let i = 0; i < 11; i++) { const x = i < 6 ? r() * W * .3 : W * (.84 + r() * .16), h = 24 + r() * 20, y0 = gy + 8 + r() * 9; for (let y = 0; y < h; y++) { const w = (y % 8) * .6 + y / h * 7 + 1; R(f, x - w, y0 - h + y, w * 2, 1, y % 8 < 3 ? '#D8E8F8' : '#1C4A5A'); } }
    const x = W * .56, y = gy + 22; R(f, x - 21, y - 19, 42, 21, '#7A4A3E'); for (let i = 0; i < 5; i++) R(f, x - 21, y - 16 + i * 4, 42, 1, '#5A342E'); for (let i = 0; i < 16; i++) R(f, x - 26 + i * 1.5, y - 19 - i, 52 - i * 3, 1, '#F4FAFF'); R(f, x + 9, y - 37, 6, 13, '#8A6A68'); R(f, x + 8, y - 39, 8, 3, '#F4FAFF'); R(f, x - 14, y - 13, 9, 8, '#FFE08A'); R(f, x - 10, y - 13, 1, 8, '#5A342E'); R(f, x + 3, y - 14, 8, 16, '#4A2A28'); f.globalAlpha = .3; for (let i = 0; i < 14; i++) R(f, x - 17 - i * .5, y + 3 + i, 14 + i, 1, '#FFE08A'); f.globalAlpha = 1; R(f, x - 41, y - 5, 5, 7, '#FFFFFF'); disc(f, x - 39, y - 8, 3, '#FFFFFF'); disc(f, x - 39, y - 1, 5, '#FFFFFF'); R(f, x - 41, y - 12, 5, 2, '#E0404A'); R(f, x - 40, y - 9, 1, 1, '#1B1838'); R(f, x - 38, y - 9, 1, 1, '#1B1838');
    const sn = flakes(30, W, H, r, 7, -2);
    return (g, t) => { g.drawImage(bg.canvas, 0, 0); for (const [b, h, c1, c2, p] of [[.16, .3, '#4FF0B0', '#35B8D8', 0], [.1, .26, '#8E7CFF', '#FF7AC8', 2]]) for (let x = 0; x < W; x += 2) { const y = H * b + Math.sin(x * .035 + t * .25 + p) * 15 + Math.sin(x * .09 - t * .4 + p) * 5, L = H * h * (.7 + .3 * Math.sin(x * .13 + t * .7 + p)); for (let k = 0; k < 9; k++) { g.globalAlpha = .33 * (1 - k / 9) * (.75 + .25 * Math.sin(x * .3 + t)); R(g, x, y + k * L / 9, 2, L / 9 + 1, k < 4 ? c1 : c2); } } g.globalAlpha = 1; g.drawImage(f.canvas, 0, 0); for (let i = 0; i < 17; i++) { g.globalAlpha = .45 * (1 - i / 17); disc(g, x + 12 + Math.sin(t * .5 + i * .25) * 3 + i * .5, y - 41 - i * 2.6, 1.6 + i * .17, '#D8E8F8'); } g.globalAlpha = 1; fall(sn, W, H, t, (a, b) => R(g, a, b, 1, 1, '#FFFFFF')); };
  }; }

  Scenes.add('aurora', { title: 'オーロラと山小屋', when: ['winter-night', 'winter-midnight'], make: aurora() });
})();
