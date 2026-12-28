// 雲海のクジラ
(() => {
  'use strict';
  const { BAYER, layer, R, mod, sky, disc, puff, stars } = Scenes.kit;

  // 雲海を泳ぐクジラと小さな飛行船
  function skyWhale() {
    return (W, H, r) => {
      const bg = layer(W, H), pal = ['#7A5C9E', '#B884B0', '#F0B0B4', '#FFDCC4', '#FFF6E6'];
      sky(bg, W, 0, H, ['#2B3A86', '#6C6FC0', '#E79BB5', '#FFD3A8']); stars(bg, W, H * .28, 34, r);
      bg.globalAlpha = .25; disc(bg, W * .2, H * .56, 25, '#FFF1B8'); bg.globalAlpha = 1; disc(bg, W * .2, H * .56, 15, '#FFF6D8');
      const bank = (y, n, s, p) => { const c = layer(W * 2, H); R(c, 0, y + s * .7, W * 2, H, p[3]); for (let i = 0; i < n * 3; i++) { const row = Math.floor(i / n), x = r() * W * 2, R0 = Math.round(s * (.6 + r() * .7)), Y = y + r() * s * .7 + row * s * .95; for (const o of [-2 * W, 0, 2 * W]) if (x + o > -40 && x + o < 2 * W + 40) puff(c, x + o, Y, R0, p); } return c; };
      const far = bank(H * .7, 60, 11, ['#8C78B4', '#B495BE', '#DDB0C0', '#F4CFC8']), near = bank(H * .86, 46, 19, pal);
      const loop = (g, c, x) => { const o = -Math.round(mod(x, W * 2)); g.drawImage(c.canvas, o, 0); g.drawImage(c.canvas, o + W * 2, 0); };
      const birds = Array.from({ length: 7 }, (_, i) => [i * 7 + r() * 4, Math.abs(i - 3) * 4 + r() * 3, r() * 6]);
      return (g, t) => {
        g.drawImage(bg.canvas, 0, 0); loop(g, far, t * 2);
        const L = 124, x0 = W * .5 - L / 2 + Math.sin(t * .13) * 9, y0 = H * .36 + Math.sin(t * .5) * 4;
        for (let i = 0; i < L; i++) {   // 頭は右、尾は左
          const q = i / L, up = q < .28 ? 2 + q * 34 : 11.5 + 9 * Math.sin((q - .28) / .72 * Math.PI * .86), dn = q < .28 ? 1 + q * 28 : 8.8 + 15 * Math.sin((q - .28) / .72 * Math.PI * .92);
          const w = Math.sin(t * 1.1 - q * 3) * (1 - q) * 9, end = q > .94 ? Math.sqrt(Math.max(0, 1 - ((q - .94) / .06) ** 2)) : 1, a = y0 - up * end + w, b = y0 + dn * end + w;
          for (let y = Math.round(a); y < b; y++) { const k = (y - a) / (b - a), e = k + (BAYER[(y & 3) * 4 + (i & 3)] - .5) * .16; R(g, x0 + i, y, 1, 1, e < .16 ? '#7FA0E0' : e < .4 ? '#4F66B8' : e < .64 ? '#38458F' : (q > .4 && i % 5 === 0) ? '#A98FB4' : '#EBD3D8'); }
        }
        const tw = Math.sin(t * 1.1) * 9;
        for (let i = 0; i < 25; i++) for (const s of [-1, 1]) { const h = 7 * Math.sin((i + 3) / 28 * Math.PI); R(g, x0 + 4 - i * .72, y0 + tw + s * i * .8 - h / 2 - 3, 2, h, s < 0 ? '#5F78C8' : '#38458F'); }
        for (let i = 0; i < 30; i++) { const h = 8 * Math.sin((i + 4) / 34 * Math.PI); R(g, x0 + 84 - i * .8, y0 + 13 + i * (.75 + Math.sin(t * 1.1) * .22), 3, h, '#2E3878'); }
        R(g, x0 + 105, y0 + 1, 4, 3, '#FFFDF6'); R(g, x0 + 107, y0 + 1, 2, 3, '#1B1838');
        for (const [a, b, p] of birds) { const x = W * .1 + a + Math.sin(t * .2) * 9, y = H * .17 + b, f = Math.sin(t * 6 + p) > 0 ? 1 : -1; R(g, x, y, 2, 1, '#2B2A5E'); R(g, x - 2, y - f, 2, 1, '#2B2A5E'); R(g, x + 2, y - f, 2, 1, '#2B2A5E'); }
        const ax = W * .77 + Math.sin(t * .3) * 5, ay = H * .69 + Math.sin(t * .8) * 2;   // 飛行船
        for (let i = -13; i <= 13; i++) { const h = Math.sqrt(1 - (i / 13.5) ** 2) * 6; R(g, ax + i, ay - h, 1, h * 2, (i + 13) % 8 < 4 ? '#E0504F' : '#FFF1DC'); R(g, ax + i, ay + h * .3, 1, h * .7, (i + 13) % 8 < 4 ? '#A8324A' : '#DDB8B0'); }
        R(g, ax - 5, ay + 8, 10, 4, '#5B3A3E'); R(g, ax - 3, ay + 9, 2, 2, '#FFD978'); R(g, ax + 1, ay + 9, 2, 2, '#FFD978'); R(g, ax - 16, ay - 5, 4, 4, '#A8324A'); R(g, ax - 16, ay + 2, 4, 4, '#A8324A');
        loop(g, near, t * 6);
      };
    };
  }

  Scenes.add('skyWhale', { title: '雲海のクジラ', when: ['all-evening'], make: skyWhale() });
})();
