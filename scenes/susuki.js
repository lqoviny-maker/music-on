// すすきと赤とんぼ・すすきと満月
(() => {
  'use strict';
  const { layer, R, mod, sky, disc, stars, fall, flakes } = Scenes.kit;

  function susuki(look) {
    const eve = look === 'evening', L = eve ? { sky: ['#5B4A9A', '#C9608C', '#FF8E5E', '#FFD27A'], hill: ['#8A4A7A', '#5C3468'], grass: ['#3E2450', '#7A4A50', '#C98A58'], head: ['#FFE3B0', '#E8B080'] }
      : { sky: ['#0A1030', '#18204F', '#33386F', '#5F5C8E'], hill: ['#2C3266', '#1C2150'], grass: ['#0D1230', '#1E2650', '#3C4678'], head: ['#E8ECFF', '#A3ACD8'] };
    return (W, H, r) => {
      const bg = layer(W, H);
      sky(bg, W, 0, H * .8, L.sky);
      if (!eve) stars(bg, W, H * .6, 70, r);
      const mx = W * .6, my = eve ? H * .52 : H * .27, mr = eve ? 27 : 31;
      bg.globalAlpha = .18; disc(bg, mx, my, mr + 13, '#FFF1B8'); disc(bg, mx, my, mr + 6, '#FFF1B8'); bg.globalAlpha = 1;
      disc(bg, mx, my, mr, eve ? '#FFF0A8' : '#FFF6D0');
      if (!eve) for (const [a, b, s] of [[-10, -7, 7], [6, 3, 9], [-7, 13, 5], [14, -13, 4]]) disc(bg, mx + a, my + b, s, '#EBDDA8');
      for (const [y, a, f, c] of [[.66, 15, 31, L.hill[0]], [.74, 10, 19, L.hill[1]]]) for (let x = 0; x < W; x++) R(bg, x, H * y - Math.sin(x / f + y * 9) * a, 1, H, c);
      const blades = Array.from({ length: 74 }, (_, i) => { const k = i / 74; return { x: r() * (W + 20) - 10, y: H + 2, h: H * (.17 + k * .22) * (.7 + r() * .5), p: r() * 3, k }; });
      const fly = Array.from({ length: 6 }, () => [r() * W, H * (.18 + r() * .4), r() * 9, r() < .5]), bug = flakes(16, W, H * .4, r, 0, 2, 12);
      return (g, t) => {
        g.drawImage(bg.canvas, 0, 0);
        for (const [y, h, s] of [[.3, 5, 2.2], [.42, 4, 1.4]]) for (let i = 0; i < 2; i++) { const x = mod(t * s + i * W * .8 + y * 200, W * 1.6) - W * .4; g.globalAlpha = eve ? .75 : .35; R(g, x, H * y, 62, h - 1, L.head[1]); R(g, x + 11, H * y - 3, 34, 3, L.head[0]); g.globalAlpha = 1; }
        for (const b of blades) {
          const sway = Math.sin(t * 1.1 + b.x * .035) * 5 + Math.sin(t * 2.3 + b.p) * 2, lean = 9 + b.k * 7;
          const at = (q) => [b.x + (lean + sway) * q ** 2.2, b.y - b.h * q + q ** 4 * 6], c = L.grass[Math.min(2, Math.floor(b.k * 3))];
          for (let q = 0; q < 1; q += 1 / b.h) { const [x, y] = at(q); R(g, x, y, 1, 1, c); }
          for (let q = .72; q < 1.12; q += .022) { const [x, y] = at(q), w = 3 * Math.sin((q - .72) / .4 * Math.PI) + 1; R(g, x - w / 2, y, w + 1, 1, L.head[Math.floor(q * 90) % 2]); }
        }
        if (eve) for (const [a, b, p, f] of fly) {
          const x = mod(a + t * (f ? 9 : -7) + Math.sin(t + p) * 13, W + 24) - 12, y = b + Math.sin(t * 1.7 + p) * 9, d = f ? 1 : -1;
          R(g, x - (d > 0 ? 8 : 0), y, 9, 1, '#D8263C'); R(g, x + d, y - 1, 2, 3, '#8E1428'); const w = Math.floor(t * 14 + p) % 2; g.globalAlpha = .8; R(g, x - 3, y - 5 + w, 2, 5 - w, '#FFF3E0'); R(g, x + (d > 0 ? 0 : 2), y - 4 + w, 2, 4 - w, '#FFF3E0'); g.globalAlpha = 1;
        } else fall(bug, W, H * .4, t, (x, y, p) => { if (Math.sin(t * 1.6 + p.p) > .1) R(g, x, y + H * .55, 2, 2, '#D8FF8A'); });
      };
    };
  }

  Scenes.add('dragonfly', { title: 'すすきと赤とんぼ', when: ['autumn-evening'], make: susuki('evening') });
  Scenes.add('moon', { title: 'すすきと満月', when: ['autumn-night', 'autumn-midnight'], make: susuki('night') });
})();
