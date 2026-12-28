// 雨の窓辺
(() => {
  'use strict';
  const { layer, R, mod, sky, disc, glow } = Scenes.kit;

  function rain() {
    return (W, H, r) => {
      const bg = layer(W, H), sill = Math.round(H * .8);
      sky(bg, W, 0, sill, ['#10183F', '#1F2A5C', '#3C3A78', '#5E4480']);
      for (let i = 0; i < 13; i++) { const x = i * W / 12 - 9, h = H * (.18 + r() * .36); R(bg, x, sill - h, 17, h, i % 2 ? '#1B2150' : '#232A60'); }
      const glow = Array.from({ length: 30 }, () => ({ x: r() * W, y: H * (.34 + r() * .42), s: 3 + r() * 8, c: ['#FFB04D', '#FF6B8E', '#35C8F5', '#FFE08A', '#8E5CF0'][Math.floor(r() * 5)], p: r() * 9 }));
      const front = layer(W, H), wood = ['#7A4B3A', '#935E46', '#5B362E'];
      R(front, 0, sill, W, H, wood[0]); R(front, 0, sill, W, 3, wood[1]); for (let i = 0; i < 26; i++) R(front, r() * W, sill + 6 + r() * 40, 10 + r() * 30, 1, wood[2]);
      for (const x of [0, W / 2 - 3, W - 6]) { R(front, x, 0, 6, sill, wood[0]); R(front, x, 0, 2, sill, wood[1]); }
      R(front, 0, 0, W, 6, wood[0]); R(front, 0, H * .3, W, 4, wood[0]); R(front, 0, H * .3, W, 1, wood[1]);
      const cx = Math.round(W * .7), cy = sill + 4;   // マグカップ
      R(front, cx - 13, cy - 19, 27, 24, '#FFFDF6'); R(front, cx + 8, cy - 19, 6, 24, '#D9CFE0'); R(front, cx - 13, cy - 10, 27, 5, '#FF3F8E'); R(front, cx - 11, cy - 19, 23, 3, '#5A3428');
      R(front, cx + 14, cy - 14, 7, 3, '#FFFDF6'); R(front, cx + 18, cy - 14, 3, 13, '#FFFDF6'); R(front, cx + 14, cy - 3, 7, 3, '#FFFDF6');
      const bk = W * .1; for (const [i, c, w] of [[0, '#35C8F5', 46], [1, '#FFD23F', 40], [2, '#8E5CF0', 43]]) { R(front, bk + i * 2, cy + 1 - i * 6, w, 6, c); R(front, bk + i * 2, cy + 2 - i * 6, w - 3, 4, '#FFF6E6'); R(front, bk + i * 2, cy + 1 - i * 6, 5, 6, c); }
      const drops = Array.from({ length: 64 }, () => ({ x: r() * W, y: r() * sill, v: 90 + r() * 70 })), beads = Array.from({ length: 24 }, () => ({ x: r() * W, p: r() * 60, v: 5 + r() * 9 })), still = Array.from({ length: 90 }, () => [r() * W, r() * sill]);
      return (g, t) => {
        g.drawImage(bg.canvas, 0, 0);
        for (const b of glow) { g.globalAlpha = .26 + .08 * Math.sin(t + b.p); disc(g, b.x, b.y, b.s, b.c); g.globalAlpha = .4; disc(g, b.x, b.y, b.s * .5, b.c); }
        g.globalAlpha = .4; for (const d of drops) R(g, d.x, mod(d.y + t * d.v, sill), 1, 6, '#A9C4F0');
        g.globalAlpha = .7; for (const [x, y] of still) R(g, x, y, 1, 2, '#C8DCFF');
        for (const b of beads) { const y = mod(b.p * 9 + t * b.v * (1 + Math.sin(t * .8 + b.p) * .7), sill + 30) - 10, x = b.x + Math.round(Math.sin(y / 14 + b.p) * 2); g.globalAlpha = .3; R(g, x, y - 24, 1, 24, '#C8DCFF'); g.globalAlpha = .95; R(g, x - 1, y, 3, 4, '#E8F2FF'); }
        g.globalAlpha = 1; g.drawImage(front.canvas, 0, 0);
        for (let i = 0; i < 26; i++) { const k = i / 26; g.globalAlpha = .55 * (1 - k); R(g, cx - 4 + Math.sin(t * 1.5 + k * 6) * 4 * k, cy - 22 - i * 1.6, 2, 2, '#FFFFFF'); R(g, cx + 4 + Math.sin(t * 1.3 + k * 5 + 2) * 4 * k, cy - 21 - i * 1.4, 2, 2, '#FFFFFF'); } g.globalAlpha = 1;
      };
    };
  }

  Scenes.add('rain', { title: '雨の窓辺', when: ['spring-night', 'summer-night', 'autumn-night', 'summer-midnight'], make: rain() });
})();
