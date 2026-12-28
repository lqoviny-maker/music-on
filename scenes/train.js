// 電車の窓・夕焼けの電車・雪国の電車
(() => {
  'use strict';
  const { TAU, layer, R, mod, sky, disc, fall, flakes } = Scenes.kit;

  function train(look) {
    const L = {
      day: { sky: ['#4FA8EC', '#9AD6F5', '#E8F6F8'], far: '#8FB6CE', mid: ['#6D8FA8', '#8A7F9A', '#7FA39A'], near: '#4E8F56', win: '#DDF0FF', wall: ['#E9E2D0', '#CFC5B0'], seat: ['#3E7F62', '#59A07D'] },
      evening: { sky: ['#5A4B9C', '#D9688C', '#FF9A62', '#FFDC8A'], far: '#A75F8A', mid: ['#5A3F78', '#6A3F6C', '#4A3A74'], near: '#33265A', win: '#FFE08A', wall: ['#C99B88', '#A2746F'], seat: ['#7A3350', '#9C4A62'] },
      snow: { sky: ['#93B2D0', '#C3D6E5', '#EEF4F8'], far: '#B8CBDC', mid: ['#8797AE', '#988FA3', '#7E93A8'], near: '#EAF2F8', win: '#FFE9A8', wall: ['#E4DCCB', '#C6BBA8'], seat: ['#35557F', '#4C71A0'], snow: true }
    }[look];
    return (W, H, r) => {
      const TW = W * 2, x0 = 9, x1 = W - 9, y0 = Math.round(H * .17), y1 = Math.round(H * .72), bg = layer(W, H);
      sky(bg, W, 0, y1, L.sky);
      if (look === 'evening') { bg.globalAlpha = .3; disc(bg, W * .3, H * .5, 22, '#FFF0A8'); bg.globalAlpha = 1; disc(bg, W * .3, H * .5, 15, '#FFF6C8'); }
      const far = layer(TW, H), mid = layer(TW, H), near = layer(TW, H);
      for (let x = 0; x < TW; x++) R(far, x, H * .53 - Math.abs(Math.sin(x / TW * Math.PI * 3)) * H * .11 - Math.abs(Math.sin(x / TW * Math.PI * 7)) * 5, 1, H, L.far);
      for (let x = 0; x < TW - 12;) { const w = 14 + r() * 20, h = 13 + r() * r() * 55, y = H * .64 - h, c = L.mid[Math.floor(r() * 3)]; R(mid, x, y, w, h + 40, c); if (h < 30) for (let k = 0; k < 6; k++) R(mid, x - 2 + k * 1.5, y - k, w + 4 - k * 3, 1, L.snow ? '#FFFFFF' : L.near); else if (L.snow) R(mid, x, y - 2, w, 2, '#FFFFFF'); for (let a = x + 3; a < x + w - 3; a += 5) for (let b = y + 4; b < H * .64; b += 6) if (r() < .55) R(mid, a, b, 2, 3, L.win); x += w + r() * 7; }
      for (let x = 0; x < TW; x++) R(near, x, H * .67 - Math.abs(Math.sin(x / TW * Math.PI * 14)) * 4, 1, H, L.near);
      for (let i = 0; i < 4; i++) { const x = i * TW / 4 + 20; R(near, x, 0, 3, H, '#3E3A5E'); R(near, x - 14, H * .24, 30, 2, '#3E3A5E'); }
      for (let x = 0; x < TW; x++) R(near, x, H * .27 + Math.abs(Math.sin(x / TW * Math.PI * 4)) * 7, 1, 1, '#3E3A5E');
      const inside = layer(W, H);
      sky(inside, W, 0, H, [L.wall[0], L.wall[0], L.wall[1]]);
      inside.clearRect(x0, y0, x1 - x0, y1 - y0);
      for (const [a, c] of [[4, '#8B8AA6'], [2, '#D7D9E6']]) { R(inside, x0 - a, y0 - a, x1 - x0 + a * 2, a, c); R(inside, x0 - a, y1, x1 - x0 + a * 2, a, c); R(inside, x0 - a, y0, a, y1 - y0, c); R(inside, x1, y0, a, y1 - y0, c); }
      R(inside, W / 2 - 3, y0, 6, y1 - y0, '#8B8AA6'); R(inside, W / 2 - 2, y0, 2, y1 - y0, '#D7D9E6');
      R(inside, 0, H * .8, W, H, L.seat[0]); R(inside, 0, H * .8, W, 3, L.seat[1]);
      for (let x = 8; x < W; x += 9) for (let y = H * .83; y < H; y += 8) R(inside, x + (Math.round(y / 8) % 2) * 4, y, 2, 2, L.seat[1]);
      for (let i = 1; i < 4; i++) R(inside, W * i / 4, H * .8, 1, H, '#00000033');
      R(inside, 0, H * .055, W, 3, '#C6C8D8'); R(inside, 0, H * .055 + 3, W, 1, '#77758F');
      const ps = flakes(46, W, H, r, 18, -70);
      const loop = (g, c, x) => { const o = -Math.round(mod(x, TW)); g.drawImage(c.canvas, o, 0); g.drawImage(c.canvas, o + TW, 0); };
      return (g, t) => {
        g.drawImage(bg.canvas, 0, 0); loop(g, far, t * 5); loop(g, mid, t * 26); loop(g, near, t * 95);
        if (L.snow) fall(ps, W, H, t, (x, y) => R(g, x, y, 2, 1, '#FFFFFF'));
        g.globalAlpha = .1; for (let y = y0; y < y1; y++) { R(g, W * .2 + (y1 - y) * .5, y, 13, 1, '#FFFFFF'); R(g, W * .2 + 19 + (y1 - y) * .5, y, 5, 1, '#FFFFFF'); } g.globalAlpha = 1;
        g.drawImage(inside.canvas, 0, Math.sin(t * 9) > .93 ? 1 : 0);
        for (let i = 0; i < 5; i++) {   // つり革
          const x = W * (i + .5) / 5, s = Math.sin(t * 1.7 + i * .25) * 3.4, h = H * .1;
          for (let k = 0; k < h; k++) R(g, x + s * k / h - 1, H * .06 + k, 3, 1, '#F6F1E4');
          for (let q = 0; q < TAU; q += .12) R(g, x + s * 1.2 + Math.cos(q) * 6, H * .06 + h + 6 + Math.sin(q) * 6, 2, 2, q > Math.PI ? '#FFFFFF' : '#D3CDE0');
        }
      };
    };
  }

  Scenes.add('trainDay', { title: '電車の窓', when: ['spring-morning', 'spring-noon', 'summer-morning', 'summer-noon', 'autumn-morning', 'autumn-noon'], make: train('day') });
  Scenes.add('trainEvening', { title: '夕焼けの電車', when: ['all-evening'], make: train('evening') });
  Scenes.add('trainSnow', { title: '雪国の電車', when: ['winter-morning', 'winter-noon'], make: train('snow') });
})();
