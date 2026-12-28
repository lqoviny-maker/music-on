// 岬の灯台と竜
(() => {
  'use strict';
  const { BAYER, layer, R, sky, disc, stars } = Scenes.kit;

  // 岬の灯台と、夕空を渡る竜
  function lighthouse() {
    return (W, H, r) => {
      const bg = layer(W, H), sea = Math.round(H * .68);
      sky(bg, W, 0, sea, ['#1E2A5E', '#4B4A98', '#C86A98', '#FFB07A', '#FFE0A8']); stars(bg, W, H * .22, 34, r);
      for (let i = 0; i < 9; i++) { const y = H * (.25 + i * .045), x = r() * W; R(bg, x, y, 26 + r() * 44, 2, i < 4 ? '#8A5FA8' : '#FFCBA0'); R(bg, x + 9, y - 2, 20, 2, i < 4 ? '#A878B8' : '#FFE0C0'); }
      sky(bg, W, sea, H, ['#F09A88', '#6A5AA0', '#2C3270']);
      for (let i = 0; i < 4; i++) { const x = W * (.04 + i * .1), h = 5 + r() * 13; for (let y = 0; y < h; y++) R(bg, x - y * .8, sea - h + y, 4 + y * 1.7, 1, '#7A5A90'); }
      const f = layer(W, H), edge = (y) => W * .53 + (y - H * .6) * -.5 + Math.sin(y * .33) * 3 + Math.sin(y * .11) * 5;   // 崖
      for (let y = Math.round(H * .6); y < H; y++) for (let x = Math.max(0, Math.round(edge(y))); x < W; x++) { const top = H * .6 + Math.sin(x * .05) * 3 + (x - W * .53) * -.03; if (y < top) continue; const d = y - top; R(f, x, y, 1, 1, d < 5 + Math.sin(x * .8) * 1.5 ? (d < 2 ? '#A8C86A' : '#5F8F58') : (x < edge(y) + 5 + Math.sin(y * .5) * 3 ? '#B87C80' : Math.sin(y * .55 + Math.sin(x * .09) * 2.2 + Math.sin(x * .31) * .7) + (BAYER[(y & 3) * 4 + (x & 3)] - .5) * .9 > .72 - (x < edge(y) + 26 ? .5 : 0) ? '#7A5570' : '#523A60')); }
      const lx = Math.round(W * .76), by = Math.round(H * .6), lh = Math.round(H * .37);
      for (let y = 0; y < lh; y++) { const w = 6 + y / lh * 5, c = Math.floor(y / lh * 5) % 2; R(f, lx - w, by - lh + y, w * 2, 1, c ? '#E0605A' : '#FFF6E6'); R(f, lx + w * .3, by - lh + y, w * .7, 1, c ? '#A83F52' : '#D8BFC4'); }
      R(f, lx - 9, by - lh - 2, 18, 3, '#4A3A60'); R(f, lx - 5, by - lh - 13, 10, 11, '#FFF1B8'); R(f, lx - 6, by - lh - 13, 1, 11, '#4A3A60'); R(f, lx + 5, by - lh - 13, 1, 11, '#4A3A60'); for (let i = 0; i < 7; i++) R(f, lx - 7 + i, by - lh - 14 - i, 14 - i * 2, 1, '#C04A55');
      R(f, lx - 3, by - 9, 6, 10, '#5B3A4A'); R(f, lx - 2, by - lh * .5, 4, 5, '#FFD978');
      R(f, lx + 13, by - 13, 25, 15, '#F4E4D8'); for (let i = 0; i < 9; i++) R(f, lx + 10 + i * 1.3, by - 14 - i, 31 - i * 2.6, 1, '#5A5A98'); R(f, lx + 18, by - 8, 5, 5, '#FFD978'); R(f, lx + 28, by - 8, 5, 5, '#FFD978');
      R(f, lx - 26, by - 6, 4, 6, '#3A5A98'); disc(f, lx - 24, by - 8, 2, '#4A2F3E'); R(f, lx - 21, by - 7, 4, 1, '#FFD9B8');   // 手を振る人
      const glint = Array.from({ length: 50 }, () => [r() * W, sea + 2 + r() * (H - sea), r() * 9]);
      return (g, t) => {
        g.drawImage(bg.canvas, 0, 0);
        for (const [x, y, p] of glint) if (Math.sin(t * 1.6 + p) > .1) R(g, x, y, 3 + (y - sea) * .1, 1, '#FFDCB8');
        const a = Math.sin(t * .4) * .5 + Math.PI + .25; g.globalAlpha = .2; for (let d = 6; d < W; d += 1) { const w = d * .12; R(g, lx + Math.cos(a) * d, by - lh - 7 + Math.sin(a) * d * .45 - w / 2, 2, w, '#FFF1B8'); } g.globalAlpha = 1;
        const X = W * .36 + Math.sin(t * .22) * 16, Y = H * .25 + Math.sin(t * .6) * 5, fl = Math.sin(t * 2.6);   // 竜
        for (let i = 0; i < 60; i++) { const q = i / 60, x = X - 42 + i * 1.2, y = Y + Math.sin(q * 5 - t * 1.6) * 6 * (1 - q * .5), h = q < .5 ? 1 + q * 11 : 6.5 - (q - .5) * 6; R(g, x, y - h / 2, 2, h, '#2F7A7A'); R(g, x, y + h * .1, 2, h * .4, '#A8DCB0'); if (i % 5 === 0) R(g, x, y - h / 2 - 2, 2, 2, '#FFB04D'); }
        const hx = X + 30, hy = Y + Math.sin(5 - t * 1.6) * 3; R(g, hx, hy - 4, 9, 7, '#2F7A7A'); R(g, hx + 7, hy - 1, 7, 4, '#3F9A8E'); R(g, hx + 5, hy - 3, 2, 2, '#FFF1B8'); R(g, hx - 4, hy - 8, 5, 2, '#FFE0A8'); R(g, hx - 1, hy - 6, 3, 2, '#FFE0A8');
        for (const [ox, dk, c1, c2] of [[4, -5, '#1F5A66', '#2A6A72'], [0, 0, '#2F8A86', '#5AB8A0']]) for (let i = 0; i < 34; i++) { const q = i / 34, x = X - 2 + ox - i * .75, y = Y - 2 + dk * q - Math.sin(q * 1.7) * (25 * fl + 11), h = 15 * Math.sin(q * Math.PI * .8 + .5) + Math.abs(Math.sin(q * 9.5)) * 4; R(g, x, y, 1, h, i % 9 < 1 ? c1 : c2); R(g, x, y, 1, 2, c1); }
        g.drawImage(f.canvas, 0, 0);
        for (let i = 0; i < 40; i++) { const y = H * .8 + i * .9, x = edge(y); if (y < H && Math.sin(t * 2 + i) > 0) R(g, x - 5, y, 5, 1, '#FFF1E6'); }
      };
    };
  }

  Scenes.add('lighthouse', { title: '岬の灯台と竜', when: ['all-evening'], make: lighthouse() });
})();
