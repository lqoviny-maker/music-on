// 朝霧の湖（紅葉・雪）
(() => {
  'use strict';
  const { layer, R, sky, disc, mod, bush, line, flakes, fall, ell, sprite } = Scenes.kit;

  const lake = (mode) => (W, H, r) => {
    const wi = mode === 'winter', bg = layer(W, H), s = Math.min(W / 187, H / 253), hz = Math.round(H * .54);
    sky(bg, W, 0, hz, wi ? ['#6A98D0', '#B0CCE8', '#F4E4E4', '#FFE8C8'] : ['#5A90C0', '#A8C4D0', '#FFDCB0', '#FFE8B8']); disc(bg, W * .62, H * .27, 12 * s, '#FFFBE8');
    for (let x = 0; x < W; x++) { const p = 1 - Math.abs(x - W * .42) / (W * .46), h = Math.max(0, p) * 96 * s + Math.sin(x * .19) * 3 + Math.sin(x * .43) * 2 + 14 * s, y = hz - h; R(bg, x, y, 1, h, x < W * .42 + Math.sin(x) * 2 ? '#8AA0C4' : '#6A80AC'); const c = Math.max(0, h - (wi ? 34 : 66) * s) * (.8 + Math.sin(x * .8) * .2); R(bg, x, y, 1, c, x < W * .42 + (x % 5) ? '#FFFFFF' : '#C0D0E8'); }
    for (let k = 0; k < 2; k++) for (let i = 0; i < 30; i++) { const x = W * i / 29 + (r() - .5) * 7, h = (15 + r() * 19 + k * 5) * s, b = hz + 1; for (let j = 0; j < h; j++) { const w = (j / h * 6 * (.65 + (j * .3 % 1) * .5)) * s; R(bg, x - w, b - h + j, w * 2 + 1, 1, wi ? (j % 5 < 2 ? '#F0F6FF' : ['#6A88A8', '#48688C'][k]) : [['#8A8A7A', '#6A7A60'], ['#B8582F', '#E08A38', '#3F6A54']][k][(i * 3) % (k + 2)]); } }
    // 湖に映す
    bg.save(); bg.translate(0, hz * 2); bg.scale(1, -1); bg.drawImage(bg.canvas, 0, hz - (H - hz), W, H - hz, 0, hz - (H - hz), W, H - hz); bg.restore(); bg.globalAlpha = .32; sky(bg, W, hz, H, ['#A8C8D8', '#3A6A98']); bg.globalAlpha = 1;
    // 手前の木と桟橋
    const lf = wi ? ['#A8B8D8', '#E0EAF8', '#FFFFFF'] : ['#A82F2A', '#E0602A', '#FFB040']; line(bg, -5, H * .32, W * .42, H * .06, '#4A2E34', 6 * s); line(bg, W * .12, H * .24, W * .32, H * .21, '#4A2E34', 3 * s); bush(bg, r, W * .16, H * .17, W * .56, H * .17, (wi ? 6 : 9) * s, lf, wi ? 16 : 32);
    for (let i = 0; i < 12; i++) { const k = i / 12, y = H * (.8 + k * .22), w = (17 + k * 24) * s, x = W * (.8 + k * .02); R(bg, x - w, y, w * 2, (3 + k * 5) * s, wi ? '#F0F4FF' : i % 2 ? '#9A6A50' : '#B08060'); R(bg, x - w, y + (3 + k * 5) * s - 1, w * 2, 1, '#5A3A38'); } for (const d of [-1, 1]) for (const k of [0, .55]) R(bg, W * .8 + d * (17 + k * 24) * s - 2 * s, H * (.77 + k * .22), 4 * s, 22 * s, '#6A4440');
    const mist = Array.from({ length: 9 }, (_, i) => [r() * W, hz + (i - 3) * 6 * s, (40 + r() * 45) * s, (3 + r() * 4) * s, 2 + r() * 4]), fk = flakes(wi ? 44 : 15, W, H, r, wi ? 10 : 9, wi ? 2 : 5, 10);
    return (g, t) => {
      g.drawImage(bg.canvas, 0, 0); for (let i = 0; i < 34; i++) { const y = hz + 5 + (i / 34) ** 1.3 * (H - hz), x = mod(i * 61 + Math.sin(t * .5 + i) * 9, W); g.globalAlpha = .45 + .25 * Math.sin(t * 1.3 + i); R(g, x, y, 8 + i * .7, 1, i % 3 ? '#D8ECF4' : '#FFF0D0'); }
      for (const [x, y, w, h, v] of mist) { g.globalAlpha = .26; ell(g, mod(x + t * v, W + w * 2) - w, y, w, h, '#FFFFFF'); ell(g, mod(x + t * v, W + w * 2) - w * .8, y - h * .5, w * .6, h * .8, '#FFFFFF'); } g.globalAlpha = 1;
      // 白鳥
      const S = ['..ww...........', '.kwww..........', 'oo.ww..........', '...ww..........', '...ww....www...', '...wwwwwwwwwww.', '...wwwwwwwwwww.', '....wwwwwwwww..', '.....sssssss...']; for (const [k, y, v] of [[.75, .66, 2], [.3, .72, 2.6]]) { const x = W * k - mod(t * v, W * 1.2), a = x < -20 ? x + W * 1.2 : x, b = H * y + Math.sin(t + k * 9) * .8; g.globalAlpha = .35; for (let i = 0; i < 4; i++) R(g, a + 2 - i * 2, b + 10 + i * 2, 13 + i * 4, 1, '#FFFFFF'); g.globalAlpha = 1; sprite(g, a, b, S, { w: '#FFFFFF', k: '#2A2A3A', o: '#F09030', s: '#B8CCE0' }); }
      fall(fk, W, H, t, (x, y, q) => R(g, x, y, q.z > .5 ? 2 : 1, wi ? (q.z > .5 ? 2 : 1) : 2, wi ? '#FFFFFF' : ['#E0502A', '#FFB040'][q.z * 2 | 0]));
    };
  };
  Scenes.add('mistLakeAutumn', { title: '朝霧の湖と紅葉', when: ['autumn-morning', 'autumn-noon'], make: lake('autumn') });
  Scenes.add('mistLakeWinter', { title: '雪の朝の湖', when: ['winter-morning', 'winter-noon'], make: lake('winter') });
})();
