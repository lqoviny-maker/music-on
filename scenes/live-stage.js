// ライブハウス
(() => {
  'use strict';
  const { layer, R, mod, sky, disc, sprite } = Scenes.kit;

  // 開演前のライブハウス。客席の後ろから見る
  function liveStage() {
    return (W, H, r) => {
      const bg = layer(W, H), st = Math.round(H * .64);
      sky(bg, W, 0, st, ['#0A0820', '#1C1240', '#3A1C5A']); for (let x = 0; x < W; x += 7) R(bg, x, H * .1, 3, st - H * .1, '#24164A');
      R(bg, 0, 0, W, H * .05, '#07061A'); for (const y of [.075, .12]) R(bg, 0, H * y, W, 2, '#5A5488'); for (let x = 0; x < W; x += 9) for (let k = 0; k < 9; k++) R(bg, x + k, H * .08 + (x / 9 % 2 ? k : 9 - k), 1, 1, '#5A5488');
      for (const x of [W * .06, W * .8]) { for (let i = 0; i < 3; i++) { R(bg, x, st - 25 * (i + 1), 27, 24, '#0C0A20'); R(bg, x, st - 25 * (i + 1), 27, 1, '#4A4478'); disc(bg, x + 13, st - 25 * i - 12, 8, '#26204A'); disc(bg, x + 13, st - 25 * i - 12, 3, '#4A4478'); } }
      const cx = W * .5, dy = st - 7;   // ドラム
      R(bg, cx - 34, st - 7, 68, 7, '#2A2050'); disc(bg, cx, dy - 13, 14, '#E8E4F4'); disc(bg, cx, dy - 13, 11.5, '#D8485E'); sprite(bg, cx - 4, dy - 17, ['....####', '....#..#', '....#..#', '.####.##', '####.###', '.##...#.'], { '#': '#FFFDF6' });
      for (const [a, b, w] of [[-29, -20, 15], [15, -20, 15], [-17, -37, 14], [4, -37, 14]]) { R(bg, cx + a, dy + b, w, 11, '#B83A58'); R(bg, cx + a, dy + b, w, 2, '#F0ECFA'); }
      for (const [a, b] of [[-43, -39], [27, -42]]) { R(bg, cx + a, dy + b, 17, 2, '#FFD23F'); R(bg, cx + a + 8, dy + b, 1, -b, '#8A84B0'); }
      const gt = (x, c, d) => { R(bg, x - 1, st - 47, 3, 29, '#8A5A3E'); R(bg, x - 2, st - 52, 5, 6, '#C88A58'); disc(bg, x, st - 20, 6, c); disc(bg, x, st - 11, 8, c); R(bg, x - 3, st - 13, 7, 2, '#FFFDF6'); R(bg, x + 3, st - 18, 2, 13, d); R(bg, x - 7, st - 2, 15, 2, '#8A84B0'); };
      gt(W * .27, '#35A8D8', '#1C6A98'); gt(W * .73, '#4FB878', '#2A7A54');
      R(bg, cx - 1, st - 49, 1, 49, '#C8C4E0'); R(bg, cx - 8, st - 49, 9, 1, '#C8C4E0'); disc(bg, cx - 9, st - 49, 2.4, '#F0ECFA'); R(bg, cx - 7, st - 1, 14, 2, '#C8C4E0');
      R(bg, 0, st, W, H * .055, '#5A3A4E'); R(bg, 0, st, W, 2, '#B87A78'); R(bg, 0, st + H * .055, W, H, '#0C0920');
      for (let x = 6; x < W; x += 26) { R(bg, x, st - 5, 13, 5, '#0C0A20'); }
      const heads = Array.from({ length: 30 }, (_, i) => { const row = Math.floor(i / 10); return { x: (i % 10 + (row % 2) * .5) * W / 9.5 + r() * 5 - 5, y: H * (.79 + row * .075), s: 6 + row * 2.4, p: r() * 6, up: r() < .3, c: ['#1C1440', '#130E30', '#090718'][row], k: r() < .4 }; });
      const L = [[.12, '#FF3F8E'], [.32, '#8E5CF0'], [.5, '#FFD23F'], [.68, '#35C8F5'], [.88, '#FF3F8E']];
      return (g, t) => {
        g.drawImage(bg.canvas, 0, 0);
        L.forEach(([a, c], i) => { const x = W * a, tx = W * (.5 + Math.sin(t * .6 + i * 1.3) * .42); g.globalAlpha = .17 + .06 * Math.sin(t * 2 + i); for (let y = H * .13; y < st + 4; y++) { const k = (y - H * .13) / (st - H * .13), w = 4 + k * 29; R(g, x + (tx - x) * k - w / 2, y, w, 1, c); } g.globalAlpha = 1; R(g, x - 5, H * .1, 10, 7, '#0C0A20'); R(g, x - 3, H * .13, 6, 3, '#FFFDF6'); });
        for (let i = 0; i < 26; i++) { const x = mod(i * 37 + t * 3, W), y = H * .3 + mod(i * 53 - t * 2, H * .32); g.globalAlpha = .4; R(g, x, y, 1, 1, '#FFFDF6'); } g.globalAlpha = 1;
        for (const h of heads) { const y = h.y + Math.abs(Math.sin(t * 2.4 + h.p)) * -3; if (h.up) { R(g, h.x + h.s * .5, y - h.s * 2.1, 3, h.s * 2.4, h.c); if (h.k) { R(g, h.x + h.s * .5, y - h.s * 3.1, 2, h.s, L[Math.floor(h.p) % 5][1]); g.globalAlpha = .25; disc(g, h.x + h.s * .5, y - h.s * 2.7, 5, L[Math.floor(h.p) % 5][1]); g.globalAlpha = 1; } } disc(g, h.x, y, h.s, h.c); R(g, h.x - h.s * 1.35, y + h.s, h.s * 2.7, H, h.c); }
      };
    };
  }

  Scenes.add('liveStage', { title: 'ライブハウス', when: ['all-night', 'all-midnight'], make: liveStage() });
})();
