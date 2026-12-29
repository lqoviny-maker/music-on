// 菜の花畑と一両電車
(() => {
  'use strict';
  const { layer, R, sky, disc, mod, bush, line, flakes, fall } = Scenes.kit;

  const canola = () => (W, H, r) => {
    const bg = layer(W, H), front = layer(W, H), s = Math.min(W / 187, H / 253), hz = Math.round(H * .46), ty = H * .56; sky(bg, W, 0, hz, ['#4A9AE0', '#90CCF4', '#E4F4F0']); for (const [x, y] of [[.72, .15], [.35, .27]]) bush(bg, r, W * x, H * y, 46 * s, 14 * s, 9 * s, ['#B8D4EC', '#E0F0F8', '#FFFFFF'], 12);
    for (let x = 0; x < W; x++) { const h = Math.max(0, 1 - Math.abs(x - W * .64) / (W * .5)) ** 1.15 * 62 * s + 9 * s; R(bg, x, hz - h, 1, h, '#7A9CC8'); const c = Math.max(0, h - 40 * s) * (1 + Math.sin(x * .9) * .3); R(bg, x, hz - h, 1, c, '#FFFFFF'); const q = (12 + Math.sin(x * .05) * 6) * s; R(bg, x, hz - q, 1, q + 4, '#5A9A78'); } for (let i = 0; i < 9; i++) bush(bg, r, W * (.02 + i * .12), hz + 3, 9 * s, 6 * s, 5 * s, i % 3 ? ['#3F8A5A', '#62B068', '#9AD480'] : ['#D080A8', '#F4B0C8', '#FFE4EC'], 6);
    const field = (g, y0, y1, n) => { for (let y = Math.round(y0); y < y1; y++) R(g, 0, y, W, 1, '#7AB040'); for (let i = 0; i < n; i++) { const k = r(), y = y0 + k * (y1 - y0), z = 1 + (y - hz) / (H - hz) * 3 * s; if (r() > .72) R(g, r() * W, y, 1, z * 2, '#4F9040'); else { const x = r() * W, c = ['#FFE03A', '#FFD01F', '#FFF080', '#F0B820'][r() * 4 | 0]; R(g, x, y, z, z * .8, c); } } };
    field(bg, hz + 3, ty + 1, 1500); R(bg, 0, ty, W, 6 * s, '#A08E84'); for (let x = 0; x < W; x += 6 * s) R(bg, x, ty + 1, 3 * s, 4 * s, '#6A5454'); R(bg, 0, ty + 1, W, 1.4, '#E0D8D8'); field(front, ty + 6 * s, H, 5200);
    // 手前の桜の枝
    line(front, W + 4, H * .04, W * .5, H * .1, '#5A3A40', 5 * s); line(front, W * .8, H * .07, W * .66, H * .2, '#5A3A40', 3 * s); bush(front, r, W * .82, H * .13, W * .5, H * .13, 9 * s, ['#D07AA8', '#F4A8C8', '#FFD0E0', '#FFF0F4'], 26);
    for (let k = 0; k < 7; k++) for (let i = 0; i < 6; i++) { const x = W * (k * .17 - .03) + (r() - .5) * 12 * s, y = H - (12 + r() * 40) * s; line(front, x, H, x, y, '#5A9A40', 2); for (let j = 0; j < 7; j++) { const a = x + (r() - .5) * 13 * s, b = y + (r() - .5) * 10 * s; R(front, a - 1, b, 4 * s, 2 * s, '#FFE03A'); R(front, a, b - 1, 2 * s, 4 * s, '#FFE03A'); R(front, a, b, 1.4 * s, 1.4 * s, '#F0A020'); } }
    const pet = flakes(26, W, H, r, 9, 7, 9), bf = [[.3, .74, '#FFFFFF'], [.62, .82, '#FFFFFF'], [.18, .88, '#A8D8FF']];
    return (g, t) => {
      g.drawImage(bg.canvas, 0, 0); const l = 92 * s, h = 30 * s, x = mod(t * 17 + W * .1, W + l * 2.4) - l * 1.2, y = ty + 3 * s - h; R(g, x + 3, y - 2 * s, l - 6, 3 * s, '#8A8A98'); R(g, x, y, l, h - 4 * s, '#FFF4E0'); R(g, x, y + h * .5, l, h * .37, '#E8703A'); R(g, x, y + h * .5, l, 1.4, '#FFFFFF'); for (let i = 0; i < 8; i++) { const d = i === 1 || i === 6; R(g, x + l * (.03 + i * .12), y + h * (d ? .12 : .16), l * .1, h * (d ? .7 : .28), d ? '#D8A080' : '#6AA8C8'); R(g, x + l * (.04 + i * .12), y + h * .18, l * .04, h * .24, '#C0E8F4'); } for (const k of [.12, .24, .76, .88]) disc(g, x + l * k, y + h - 1, 3 * s, '#3A3440'); R(g, x + l - 2, y + h * .6, 2, 3, '#FFF6C0'); line(g, x + l * .45, y - 2 * s, x + l * .5, y - 8 * s, '#4A4A58'); line(g, x + l * .5, y - 8 * s, x + l * .55, y - 2 * s, '#4A4A58');
      for (const k of [.12, .5, .88]) { R(g, W * k, ty - 42 * s, 2, 43 * s, '#7A7078'); R(g, W * k, ty - 38 * s, 9 * s, 1, '#7A7078'); } R(g, 0, ty - 36 * s, W, 1, '#6A6A78');
      g.drawImage(front.canvas, 0, 0); for (let i = 0; i < 60; i++) { const a = mod(i * 37.7, W), b = ty + 9 * s + mod(i * 23.3, H - ty - 9 * s); if (Math.sin(t * 1.5 - a * .05 + b * .03) > .5) R(g, a, b, 5, 1, '#FFFBB0'); }
      bf.forEach(([a, b, c], i) => { const X = W * a + Math.sin(t * .5 + i * 2) * 24, Y = H * b + Math.sin(t * 1.3 + i) * 9, f = Math.abs(Math.sin(t * 9 + i)) * 4 + 1; R(g, X - f, Y - 2, f, 4, c); R(g, X + 1, Y - 2, f, 4, c); R(g, X, Y - 2, 1, 5, '#4A3A40'); }); fall(pet, W, H, t, (a, b, q) => R(g, a, b, 2, q.z > .5 ? 2 : 1, q.z > .5 ? '#FFFFFF' : '#FFC0D8'));
    };
  };
  Scenes.add('canola', { title: '菜の花畑と一両電車', when: ['spring-morning', 'spring-noon'], make: canola() });
})();
