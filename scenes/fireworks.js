// 花火大会
(() => {
  'use strict';
  const { TAU, layer, R, mod, sky, disc, stars } = Scenes.kit;

  function fireworks() {
    return (W, H, r) => {
      const bg = layer(W, H), hz = Math.round(H * .76);
      sky(bg, W, 0, hz, ['#070A26', '#11163F', '#2A2560', '#51306F']); stars(bg, W, hz * .7, 50, r);
      for (let x = 0; x < W; x += 8) { const h = 4 + r() * 13; R(bg, x, hz - h, 9, h, '#15153A'); for (let y = hz - h + 2; y < hz - 1; y += 3) if (r() < .5) R(bg, x + 2 + r() * 4, y, 1, 1, '#FFD978'); }
      sky(bg, W, hz, H, ['#2A2560', '#0D1030']);
      const front = layer(W, H);
      for (let i = 0; i < 17; i++) { const x = i * W / 16 - 4 + r() * 5, s = 5 + r() * 2, y = H - 9 - r() * 9; disc(front, x, y, s, '#070719'); R(front, x - s - 2, y + s - 1, s * 2 + 5, 30, '#070719'); if (r() < .4) disc(front, x + 2, y - s, 3, '#070719'); }
      const shots = Array.from({ length: 5 }, (_, i) => ({ at: i * 1.15, x: .16 + r() * .68, y: .14 + r() * .26, big: .7 + r() * .5, c: [['#FF3F8E', '#FFC3DA'], ['#FFD23F', '#FFF6D0'], ['#35C8F5', '#D8F6FF'], ['#8E5CF0', '#DCC8FF'], ['#4FD66E', '#E0FFD8']][i] }));
      return (g, t) => {
        g.drawImage(bg.canvas, 0, 0);
        for (const s of shots) {
          const n = Math.floor((t + s.at) / 5.75), q = mod(t + s.at, 5.75), X = mod(s.x + n * .37, .74) + .13, x = X * W, y = s.y * H;
          if (q < 1) { const Y = hz - (hz - y) * (1 - (1 - q) ** 2); for (let k = 0; k < 9; k++) R(g, x + Math.sin(k + q * 20) * .6, Y + k * 2, 1, 2, k < 3 ? '#FFF6D0' : '#B98A5A'); continue; }
          const a = q - 1; if (a > 2.9) continue;
          const rad = W * .27 * s.big * (1 - Math.exp(-a * 2.6));
          if (a < .22) { g.globalAlpha = .16; R(g, 0, 0, W, hz, s.c[1]); g.globalAlpha = 1; }
          for (let ring = 1; ring <= 4; ring++) for (let k = 0, m = 8 + ring * 7; k < m; k++) {
            const u = k / m * TAU + ring * .3, d = rad * ring / 4;
            if (a > 1.6 && (k * 7 + ring * 3 + Math.floor(t * 9)) % 4 < (a - 1.6) * 3) continue;
            for (let e = 0; e < 3; e++) { const D = d - e * 3 * Math.max(0, 1 - a * .5), px = x + Math.cos(u) * D, py = y + Math.sin(u) * D + a * a * 5; if (D > 0) { R(g, px, py, e ? 1 : 2, e ? 1 : 2, s.c[ring > 2 ? 0 : 1]); if (!e && k % 2) { g.globalAlpha = .3; R(g, px + Math.sin(t * 5 + k) * 2, hz + (hz - py) * .24 + 3, 3, 1, s.c[0]); g.globalAlpha = 1; } } }
          }
        }
        g.drawImage(front.canvas, 0, 0);
      };
    };
  }

  Scenes.add('fireworks', { title: '花火大会', when: ['summer-night'], make: fireworks() });
})();
