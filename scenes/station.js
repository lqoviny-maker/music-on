// 星の見える観測室
(() => {
  'use strict';
  const { BAYER, layer, R, mod, disc, stars } = Scenes.kit;

  // 観測ステーションの大きな窓
  function station() {
    return (W, H, r) => {
      const bg = layer(W, H), K = '#171A3A', M = '#2C3160', E = '#4A5290';
      R(bg, 0, 0, W, H, '#05071C');
      for (let i = 0; i < 700; i++) { const x = r() * W, y = H * .5 - (x - W / 2) * .35 + (r() + r() - 1) * 66; bg.globalAlpha = .2 + r() * .5; R(bg, x, y, 1, 1, ['#5A4AA8', '#8E5CF0', '#35608F', '#FF9CC4'][Math.floor(r() * 4)]); } bg.globalAlpha = 1;
      stars(bg, W, H, 150, r);
      const px = W * .6, py = H * .38, pr = W * .235, ring = (front) => {
        for (let y = -34; y <= 34; y++) for (let x = -90; x <= 90; x++) { const a = -.32, u = x * Math.cos(a) + y * Math.sin(a), v = -x * Math.sin(a) + y * Math.cos(a), d = Math.hypot(u, v * 3.9) / pr; if (d > 1.28 && d < 1.88 && (v > 0) === front && !(d > 1.58 && d < 1.63)) R(bg, px + x, py + y, 1, 1, d < 1.42 ? '#8E7AB8' : d < 1.58 ? '#E8C8C0' : '#B79BC8'); }
      };
      ring(false);
      for (let y = -pr; y <= pr; y++) for (let x = -pr; x <= pr; x++) if (x * x + y * y <= pr * pr) { const X = Math.round(px + x), Y = Math.round(py + y), b = Math.sin((y + x * .32) * .21 + Math.sin(x * .07) * .8), l = (-x * .7 - y * .6) / pr + (BAYER[(Y & 3) * 4 + (X & 3)] - .5) * .45; R(bg, X, Y, 1, 1, l < -.45 ? '#3A2458' : l < -.05 ? (b > 0 ? '#8A4A7A' : '#6E3A70') : l < .5 ? (b > 0 ? '#E08A7A' : '#C06A7E') : (b > 0 ? '#FFD0A0' : '#F0A088')); }
      ring(true); disc(bg, W * .2, H * .2, 7, '#B8C8E8'); disc(bg, W * .2 + 2, H * .2 + 1, 5, '#8496C4');
      const f = layer(W, H), top = H * .06, bot = H * .68;
      R(f, 0, 0, W, top, K); R(f, 0, bot, W, H, K); R(f, 0, top, W, 2, E); R(f, 0, bot - 2, W, 3, E);
      for (const x of [.0, .335, .665, .965]) { R(f, W * x, 0, W * .035, bot, M); R(f, W * x, 0, 2, bot, E); for (let y = 12; y < bot; y += 22) R(f, W * x + 3, y, 2, 2, '#7F8AC8'); }
      for (let y = Math.round(bot + 2); y < H; y++) { const k = (y - bot) / (H - bot); R(f, 0, y, W, 1, k < .1 ? '#222650' : '#1C2046'); for (let i = -7; i <= 7; i++) R(f, W / 2 + i * W * (.11 + k * .1), y, 1, 1, '#2F356A'); }
      const dx = W * .56, dy = H * .82;   // 机と人（後ろ姿）
      R(f, dx - 8, dy, 74, 5, '#5C66A8'); R(f, dx - 8, dy, 74, 1, '#8F9ADC'); R(f, dx - 3, dy + 5, 4, 30, M); R(f, dx + 56, dy + 5, 4, 30, M);
      R(f, dx + 16, dy - 17, 26, 16, '#0E1230'); R(f, dx + 17, dy - 16, 24, 13, '#1D4A66'); R(f, dx + 27, dy - 2, 4, 2, M);
      R(f, dx + 50, dy - 6, 6, 6, '#E8E4F4'); R(f, dx + 52, dy - 9, 2, 3, '#E8E4F4');
      const qx = W * .17, qy = H * .85;   // 鉢植え
      R(f, qx - 9, qy, 19, 13, '#C86A52'); R(f, qx - 11, qy - 2, 23, 4, '#E08A68'); R(f, qx - 9, qy + 9, 19, 4, '#8E4440');
      const leaf = Array.from({ length: 11 }, (_, i) => [(i - 5) / 5, 17 + r() * 15, r() * 5]);
      const sx = W * .4, sy = H * .84;
      R(f, sx - 8, sy + 14, 17, 14, '#38407A'); R(f, sx - 2, sy + 26, 5, 9, M); R(f, sx - 9, sy + 34, 19, 2, M);
      R(f, sx - 7, sy, 15, 17, '#E8A03A'); R(f, sx - 7, sy, 3, 17, '#B87428'); R(f, sx + 6, sy + 4, 9, 4, '#E8A03A'); R(f, sx + 14, sy + 3, 3, 4, '#FFD9B8');
      disc(f, sx, sy - 6, 6.4, '#5A3A4A'); R(f, sx - 6, sy - 6, 13, 6, '#5A3A4A'); R(f, sx - 1, sy - 1, 4, 2, '#FFD9B8'); R(f, sx - 8, sy - 8, 2, 6, '#35C8F5'); R(f, sx + 7, sy - 8, 2, 6, '#35C8F5'); R(f, sx - 6, sy - 14, 13, 2, '#35C8F5');
      return (g, t) => {
        g.drawImage(bg.canvas, 0, 0);
        const x = mod(t * 4, W + 60) - 30, y = H * .57 - x * .09;   // 小さな探査船
        R(g, x, y, 9, 3, '#E8ECFF'); R(g, x + 9, y + 1, 2, 1, '#35C8F5'); R(g, x + 2, y - 3, 3, 9, '#8F9ADC'); for (let i = 1; i < 11; i++) { g.globalAlpha = 1 - i / 11; R(g, x - i, y + 1, 1, 1, '#FFB04D'); } g.globalAlpha = 1;
        g.drawImage(f.canvas, 0, 0);
        for (let i = 0; i < 20; i++) R(g, dx + 19 + i, dy - 10 + Math.sin(t * 3 + i * .6) * 3, 1, 1, '#7DF0D8');
        for (const [a, h, p] of leaf) for (let q = 0; q < 1; q += .05) { const w = 3 * Math.sin(q * Math.PI) + 1; R(g, qx + a * 15 * q ** 1.4 + Math.sin(t + p) * q * 1.5, qy - 2 - h * q + a * a * 9 * q * q, w, 2, q > .6 ? '#8BE09A' : '#3F9E6A'); }
        for (let i = 0; i < 6; i++) if (Math.sin(t * 2 + i * 2.1) > 0) R(g, 12 + i * 8, H * .03, 3, 2, ['#FF3F8E', '#35C8F5', '#FFD23F'][i % 3]);
      };
    };
  }

  Scenes.add('station', { title: '星の見える観測室', when: ['all-night', 'all-midnight'], make: station() });
})();
