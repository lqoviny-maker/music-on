// 雨の紫陽花と石段
(() => {
  'use strict';
  const { layer, R, sky, disc, mod, bush, flakes, fall, ell } = Scenes.kit;

  const hydrangea = () => (W, H, r) => {
    const bg = layer(W, H), s = Math.min(W / 187, H / 253), top = H * .4; sky(bg, W, 0, Math.round(H * .5), ['#8AA8B8', '#B0CCD0', '#DCECE4']); for (let k = 0; k < 3; k++) bush(bg, r, W * .5, H * (.34 + k * .08), W * 1.2, H * .27, (13 + k * 2) * s, [['#7AA8A0', '#94BEB0', '#B0D4C0'], ['#4A8478', '#68A08A', '#90C0A0'], ['#2A6458', '#42846A', '#74B084']][k], 34);
    sky(bg, W, Math.round(top), H, ['#4F9A70', '#2F7E58', '#1F5A48']);
    // 鳥居
    const cx = W * .5, ty = H * .2; for (const d of [-1, 1]) { R(bg, cx + d * 21 * s - 3 * s, ty + 9 * s, 6 * s, top - ty - 4 * s, '#D8483A'); R(bg, cx + d * 21 * s - 3 * s, ty + 9 * s, 2 * s, top - ty - 4 * s, '#F47A5A'); R(bg, cx + d * 21 * s - 4 * s, top - 1 * s, 8 * s, 5 * s, '#2A2430'); } for (let x = -34; x <= 34; x++) { const u = (x / 34) ** 2 * 4; R(bg, cx + x * s, ty - u * s, s + 1, 4 * s, '#2A3040'); R(bg, cx + x * s, ty + (4 - u) * s, s + 1, 4 * s, '#D8483A'); } R(bg, cx - 27 * s, ty + 18 * s, 54 * s, 5 * s, '#D8483A'); R(bg, cx - 27 * s, ty + 18 * s, 54 * s, 1.4, '#F47A5A'); R(bg, cx - 4 * s, ty + 7 * s, 8 * s, 12 * s, '#2A3040'); R(bg, cx - 3 * s, ty + 8 * s, 6 * s, 10 * s, '#E8C870');
    // 石段
    const n = 13; for (let i = 0; i < n; i++) { const k = i / n, k2 = (i + 1) / n, y = top + (H - top) * k ** 1.35, y2 = top + (H - top) * k2 ** 1.35, w = (20 + k * 44) * s; R(bg, cx - w, y, w * 2, y2 - y + 1, '#8A9AA4'); R(bg, cx - w, y, w * 2, (y2 - y) * .45, '#C0CCD0'); R(bg, cx - w, y, w * 2, 1, '#E8F0F0'); for (let q = 0; q < 5; q++) R(bg, cx - w + r() * w * 2, y + (y2 - y) * .5, 1, (y2 - y) * .5, '#6A7A88'); for (let q = 0; q < 6; q++) R(bg, cx - w + (q < 3 ? r() * 9 : w * 2 - r() * 11), y + (y2 - y) * .4, 4, 2, '#5A9A68'); }
    // 紫陽花：葉の上に、小さな花の集まりを置く
    const flower = (x, y, q, c) => { disc(bg, x + 1, y + 2, q, c[0]); disc(bg, x, y, q, c[1]); for (let i = 0; i < q * q * .55; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * q * .92, fx = x + Math.cos(a) * d, fy = y + Math.sin(a) * d, lit = fx - x + (fy - y) * 1.4 < 0; R(bg, fx - 1, fy, 3, 1, c[lit ? 3 : 2]); R(bg, fx, fy - 1, 1, 3, c[lit ? 3 : 2]); R(bg, fx, fy, 1, 1, '#FFFBD8'); } }; const C = [['#2F4A98', '#4A6AC8', '#7A98E8', '#B8D0FF'], ['#5A3A98', '#7E58C8', '#A888E8', '#DCC8FF'], ['#983A7A', '#C860A0', '#F090C0', '#FFD0E4'], ['#2F7A9A', '#4AA0C0', '#80CCE0', '#D0F4F8']];
    for (let i = 0; i < 9; i++) { const k = i / 8, y = top + 12 * s + (H - top) * k * .98, e = (22 + k * 42) * s; for (const d of [-1, 1]) { const mx = cx + d * (e + W * .22); bush(bg, r, mx, y + 6 * s, W * .4, 19 * s, (5 + k * 5) * s, ['#1F5A48', '#2F7E58', '#62B070'], 15); for (let j = 0; j < 4; j++) flower(cx + d * (e + (6 + j * 17 + r() * 9) * (.6 + k * .6) * s), y - r() * 15 * s, (4.5 + k * 6) * s, C[(i + j + (d > 0 ? 2 : 0)) % 4]); } }
    const rain = flakes(80, W, H, r, 170, -10, 0);
    return (g, t) => {
      g.drawImage(bg.canvas, 0, 0);
      const x = cx + 6 * s, y = H * .75 + Math.abs(Math.sin(t * 1.4)) * -1; ell(g, x, H * .755, 13 * s, 2 * s, '#6A7A88'); for (const d of [-1, 1]) { R(g, x + d * 4 * s - 2 * s, y - 13 * s, 4 * s, 9 * s, '#FFDCC4'); R(g, x + d * 4 * s - 2.5 * s, y - 7 * s, 5 * s, 8 * s, '#FFD23F'); } for (let i = 0; i < 28; i++) R(g, x - (8 + i * .16) * s, y - (40 - i) * s, (16 + i * .32) * s, s + 1, i % 9 === 8 ? '#D89A2A' : '#FFD23F'); R(g, x - 8 * s, y - 40 * s, 2, 27 * s, '#FFF0A0'); R(g, x - 5 * s, y - 34 * s, 10 * s, 13 * s, '#D0484A'); R(g, x - 5 * s, y - 34 * s, 10 * s, 2 * s, '#F07A6A');
      const uy = y - 58 * s, q = 24 * s; for (let i = 0; i < q * .72; i++) { const w = Math.sqrt(1 - ((q * .72 - i) / (q * .72)) ** 2) * q; for (let k = -3; k < 3; k++) R(g, x + k * w / 3, uy + i, w / 3 + 1, 1, k % 2 ? '#F4FBFF' : '#5AC0E0'); } R(g, x - q, uy + q * .72, q * 2, 1.6, '#3A90B8'); R(g, x, uy - 3 * s, 2, 4 * s, '#3A5A78'); R(g, x - 4 * s, uy + q * .72 + 1, 8 * s, 4 * s, '#3A2A38');
      for (let i = 0; i < 6; i++) { const k = mod(t * 1.3 + i / 6, 1); R(g, x + (i % 2 ? 1 : -1) * q * (.98 - (i >> 1) * .3), uy + q * .75 + k * k * 40 * s, 1, 3, '#E8FBFF'); }
      g.globalAlpha = .5; fall(rain, W, H, t, (a, b) => R(g, a, b, 1, 6, '#F4FFFF')); for (let i = 0; i < 16; i++) { const f = t * 1.8 + i * .31, k = mod(f, 1), a = cx + Math.sin(Math.floor(f) * 3.7 + i * 5) * 34 * s, b = H * (.6 + mod(i * .137, .38)); g.globalAlpha = .7 * (1 - k); R(g, a - k * 4, b, k * 8, 1, '#FFFFFF'); } g.globalAlpha = 1;
      const sx = W * .13 + mod(t * .5, 12), sy = H * .885; R(g, sx, sy, 11, 2, '#E8D0A0'); disc(g, sx + 4, sy - 3, 3, '#B07A50'); R(g, sx + 3, sy - 4, 2, 2, '#E0B080'); R(g, sx + 10, sy - 3, 1, 4, '#E8D0A0');
    };
  };
  Scenes.add('hydrangea', { title: '雨の紫陽花と石段', when: ['summer-morning', 'summer-noon'], make: hydrangea() });
})();
