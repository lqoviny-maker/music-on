// 満月と1隻の小舟（静かな海・夜桜）
(() => {
  'use strict';
  const { layer, R, sky, disc, mod, glow, stars, bush, flakes, fall, line } = Scenes.kit;

  const boat = (mode) => (W, H, r) => {
    const sk = mode === 'sakura', bg = layer(W, H), s = Math.min(W / 187, H / 253), hz = Math.round(H * .56), mx = W * .52, my = H * .3, q = 45 * s;
    sky(bg, W, 0, hz, sk ? ['#140E3A', '#3A2468', '#7A4A90', '#C88AA8'] : ['#060A28', '#10225A', '#2A5490', '#7AA8C0']); stars(bg, W, H * .42, 90, r);
    for (const [k, a] of [[2.1, .05], [1.7, .07], [1.35, .1], [1.15, .14]]) { bg.globalAlpha = a; disc(bg, mx, my, q * k, '#FFF1C8'); } bg.globalAlpha = 1;
    for (let y = -q; y <= q; y++) for (let x = -q; x <= q; x++) { const d = (x * x + y * y) / (q * q); if (d > 1) continue; const m = Math.sin(x * .11 + 1) + Math.sin(y * .13 + x * .05) + Math.sin((x - y) * .07 + 2) > .95; R(bg, mx + x, my + y, 1, 1, d > .82 && (x + y & 1) ? '#F4DCA0' : m ? (x + y & 1 ? '#EBD5A0' : '#F4E2B4') : '#FFF8DC'); }
    for (const [x, y, c] of [[-.3, .35, 5], [.38, -.38, 4], [.15, .6, 3], [-.5, -.2, 3]]) { disc(bg, mx + x * q, my + y * q, c * s, '#E4CC94'); disc(bg, mx + x * q + 1, my + y * q + 1, c * s - 1, '#F8EAC0'); }
    for (let x = 0; x < W; x++) { const a = (Math.sin(x * .03 + 1) * 8 + Math.sin(x * .09) * 3 + 12) * s; R(bg, x, hz - a, 1, a, sk ? '#4A3070' : '#1A3A6A'); }
    sky(bg, W, hz, H, sk ? ['#9A6A9A', '#4A3478', '#1E1648', '#120C30'] : ['#5A8AB0', '#1F4A88', '#0E2558', '#081434']);
    if (sk) for (const [x, n] of [[.02, 26], [.98, 22]]) { line(bg, W * x, H * .3, W * (x < .5 ? .3 : .72), H * .05, '#2A1838', 5 * s); line(bg, W * x, H * .15, W * (x < .5 ? .2 : .85), H * .22, '#2A1838', 3 * s); bush(bg, r, W * (x < .5 ? .1 : .9), H * .19, W * .42, H * .2, 11 * s, ['#8A4A88', '#D080B0', '#FFB8D4', '#FFE4EE'], n); }
    const pet = flakes(sk ? 34 : 0, W, H, r, 9, 5, 9), spark = Array.from({ length: 90 }, () => [r(), r(), r() * 6]);
    return (g, t) => {
      g.drawImage(bg.canvas, 0, 0);
      // 月の光の道
      for (let y = hz; y < H; y += 2) { const k = (y - hz) / (H - hz), w = (18 + k * 40) * s; for (let i = -3; i <= 3; i++) { const o = Math.sin(t * 1.4 + y * .6 + i * 2.1), l = w * .32 * (.45 + .55 * o); if (l > 1) { g.globalAlpha = (.95 - Math.abs(i) * .22) * (1 - k * .5); R(g, mx + i * w * .3 + Math.sin(t * .8 + y * .3) * 3 - l / 2, y, l, 1, Math.abs(i) < 2 ? '#FFF6D0' : '#F0D8A8'); } } } g.globalAlpha = 1;
      for (const [x, y, p] of spark) { const a = Math.sin(t * 1.5 + p * 3); if (a > .3) { g.globalAlpha = a * .5; R(g, x * W, hz + 3 + y * (H - hz), 2 + y * 7, 1, sk ? '#E8B8E0' : '#A8D0F0'); } } g.globalAlpha = 1;
      // 小舟
      const x = W * .46 + Math.sin(t * .12) * 10, b = Math.sin(t * 1.1) * 1.4, y = H * .76 + b, tl = Math.sin(t * 1.1 + 1) * .05, D = sk ? '#1A0E30' : '#0A1230'; g.globalAlpha = .5; for (let i = 0; i < 16; i++) R(g, x - (32 - i * 1.6) * s + Math.sin(t * 2.2 + i) * 2.5, y + 7 * s + i * 2, (64 - i * 3.2) * s, 1, D); g.globalAlpha = 1;
      for (let i = -36; i <= 36; i++) { const u = i / 36, up = u * u * u * u * 9 + u * u * 3, d = 9 * (1 - u ** 4) + 1; R(g, x + i * s, y - up * s + i * tl, 1.6, d * s, D); R(g, x + i * s, y - up * s + i * tl, 1.6, 1, '#FFE8B0'); }
      // 船頭とランタン
      const px = x + 11 * s, py = y - 1; R(g, px - 5 * s, py - 15 * s, 10 * s, 15 * s, D); disc(g, px, py - 19 * s, 4 * s, D); for (let i = 0; i < 5; i++) R(g, px - (2 + i * 1.9) * s, py - (25 - i) * s, (4 + i * 3.8) * s, 1.4, D); R(g, px - 8 * s, py - 20 * s, 7 * s, 1, '#FFE8B0'); R(g, px - 5 * s, py - 15 * s, 1, 14 * s, '#FFD890'); const sw = Math.sin(t * .9) * 5; line(g, px - 3 * s, py - 24 * s, px + (22 + sw) * s, py + 22 * s, D, 1.6);
      const lx = x - 26 * s, ly = y - 16 * s + Math.sin(t * 1.6); line(g, x - 30 * s, y - 5 * s, x - 30 * s, y - 24 * s, D); line(g, x - 30 * s, y - 24 * s, lx, y - 24 * s, D); glow(g, lx, ly, 24 * s, '#FFB04D', .16); glow(g, lx, ly, 10 * s, '#FFD88A', .35); R(g, lx - 2 * s, ly - 4 * s, 5 * s, 7 * s, '#FFE8A0'); R(g, lx - 3 * s, ly - 5 * s, 7 * s, 1, D); R(g, lx - 3 * s, ly + 3 * s, 7 * s, 1, D);
      for (let i = 0; i < 8; i++) { g.globalAlpha = .5 - i * .05; R(g, lx - 4 + Math.sin(t * 2 + i * 1.7) * 3, y + 9 * s + i * 4, 9 - i * .6, 1, '#FFC060'); } g.globalAlpha = 1;
      fall(pet, W, H, t, (a, c, k) => R(g, a, c, 2, k.z > .5 ? 2 : 1, k.z > .7 ? '#FFE4EE' : '#FFB8D4'));
    };
  };
  Scenes.add('moonBoat', { title: '満月と小舟', when: ['all-night', 'autumn-night', 'autumn-midnight', 'winter-midnight'], make: boat('sea') });
  Scenes.add('moonBoatSakura', { title: '夜桜と月の小舟', when: ['spring-night', 'spring-midnight'], make: boat('sakura') });
})();
