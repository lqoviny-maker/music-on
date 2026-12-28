// 月夜の竹林
(() => {
  'use strict';
  const { layer, R, mod, sky, disc, fall, flakes, glow, person, bush, GREEN } = Scenes.kit;

  function bamboo() { return (W, H, r) => {
    const bg = layer(W, H); sky(bg, W, 0, H, ['#0E2A3A', '#1F5A5A', '#6AAE78', '#C8E098']); disc(bg, W * .5, H * .26, 21, '#FFFBE0'); bg.globalAlpha = .2; disc(bg, W * .5, H * .26, 34, '#FFFBE0'); bg.globalAlpha = 1;
    const stalk = (g, x, w, c, d, e) => { for (let y = -2; y < H; y++) { const X = x + Math.sin(y * .008 + x) * 3; R(g, X, y, w, 1, c); R(g, X + w * .65, y, w * .35, 1, d); if ((y + Math.round(x) * 7) % 25 < 1) { R(g, X - 1, y, w + 2, 1, e); } } };
    for (let i = 0; i < 24; i++) { const x = r() * W; if (Math.abs(x - W / 2) > 9) stalk(bg, x, 3, '#3F8A6A', '#2F7460', '#6AB080'); } for (let y = Math.round(H * .62); y < H; y++) { const k = (y - H * .62) / (H * .38), w = 6 + k * W * .3; R(bg, 0, y, W, 1, '#1F4A40'); R(bg, W / 2 - w, y, w * 2, 1, mod(y / (1 + k * 2), 5) < 1 ? '#8A9A88' : '#B8C4A8'); }
    for (const x of [4, 17, 38, W - 47, W - 26, W - 11]) stalk(bg, x, 8, '#4FA868', '#2A6E50', '#A8E088');
    const lan = (x, y, s) => { R(bg, x - 5 * s, y - 3 * s, 10 * s, 3 * s, '#6A7A78'); R(bg, x - 2 * s, y - 14 * s, 4 * s, 12 * s, '#8A9A92'); R(bg, x - 5 * s, y - 17 * s, 10 * s, 3 * s, '#6A7A78'); R(bg, x - 4 * s, y - 24 * s, 8 * s, 7 * s, '#8A9A92'); R(bg, x - 2 * s, y - 23 * s, 4 * s, 5 * s, '#FFE08A'); for (let i = 0; i < 5 * s; i++) R(bg, x - 8 * s + i * 1.4, y - 24 * s - i, 16 * s - i * 2.8, 1, '#5A6A6A'); return [x, y - 20 * s, s]; };
    const L = [lan(W * .37, H * .7, .8), lan(W * .64, H * .7, .8), lan(W * .23, H * .85, 1.4), lan(W * .78, H * .85, 1.4)]; bush(bg, r, 10, H, 70, 9, 9, GREEN, 10); bush(bg, r, W - 10, H, 70, 9, 9, GREEN, 10); person(bg, W * .5, H * .79, '#C8485A', '#1E1A2A'); R(bg, W * .5 - 7, H * .79 - 19, 15, 2, '#E8C888'); R(bg, W * .5 - 4, H * .79 - 21, 9, 2, '#E8C888');
    const lf = flakes(20, W, H, r, 12, 5, 12), bug = flakes(16, W, H * .5, r, 0, 2, 15);
    return (g, t) => { g.drawImage(bg.canvas, 0, 0); for (const [x, y, s] of L) glow(g, x, y, (13 + Math.sin(t * 3 + x)) * s, '#FFD978', .17); for (let i = 0; i < 26; i++) { const x = mod(i * 47, W + 20) - 10, y = (i * 29) % (H * .24), q = Math.sin(t * .9 + i) * 2; for (let k = 0; k < 7; k++) R(g, x + k * (i % 2 ? 1 : -1) + q, y + k * .6, 2, 1, i % 3 ? '#2F7A54' : '#7AC878'); } fall(lf, W, H, t, (a, b, p) => R(g, a, b, 4, 1, p.z > .5 ? '#D8E888' : '#8AC878')); fall(bug, W, H * .5, t, (a, b, p) => { if (Math.sin(t * 1.7 + p.p) > 0) { R(g, a, b + H * .45, 2, 2, '#E8FF9A'); } }); };
  }; }

  Scenes.add('bamboo', { title: '月夜の竹林', when: ['all-night', 'all-midnight'], make: bamboo() });
})();
