// 雨の未来都市
(() => {
  'use strict';
  const { layer, R, mod, sky } = Scenes.kit;

  // 雨の未来都市。高台から谷間の街を見下ろす
  function neonCity() {
    return (W, H, r) => {
      const bg = layer(W, H);
      R(bg, 0, 0, W, H, '#221A50'); sky(bg, W, 0, H * .7, ['#0B0A2A', '#24195A', '#6A2F86', '#D8568E']);
      const signs = [], C = ['#FF3F8E', '#35C8F5', '#FFD23F', '#8E5CF0', '#4FE0B0'];
      for (const [n, base, hh, c, lit, bw] of [[11, .7, .46, '#38246E', .25, 20], [8, .84, .56, '#221A50', .36, 26]]) for (let i = 0; i < n; i++) {
        const x = i / n * W - 8 + r() * 6, mid = Math.abs(x + 9 - W / 2) / (W / 2), h = H * hh * (.35 + mid * .55 + r() * .16), y = H * base - h, w = bw * (.8 + r() * .5);
        R(bg, x, y, w, H, c); R(bg, x + w * .3, y - 5, w * .4, 5, c); R(bg, x + w * .5, y - 13, 1, 9, c); R(bg, x, y, 1, h, '#7A4AA8');
        for (let a = x + 3; a < x + w - 2; a += 4) for (let b = y + 5; b < H * base; b += 5) if (r() < lit) R(bg, a, b, 2, 2, r() < .7 ? '#FFC98A' : '#8FE4FF');
        if (r() < .75) signs.push([x + w * (r() < .5 ? .1 : .6), y + h * (.12 + r() * .3), 5 + r() * 3, 15 + r() * 19, C[Math.floor(r() * 5)], r() * 9]);
      }
      const f = layer(W, H), gy = Math.round(H * .87);   // 手前の屋上
      R(f, 0, gy, W, H, '#100D2C'); R(f, 0, gy, W, 2, '#5A3F98'); for (let x = 0; x < W; x += 13) R(f, x, gy - 17, 2, 17, '#241C50'); R(f, 0, gy - 18, W, 2, '#4A3A88'); R(f, 0, gy - 9, W, 1, '#342A68');
      for (let i = 0; i < 34; i++) R(f, r() * W, gy + 5 + r() * 24, 7 + r() * 20, 1, ['#4A2A78', '#2A4A88', '#7A2A68'][i % 3]);
      R(f, W * .06, gy - 34, 23, 34, '#1C1740'); R(f, W * .06, gy - 34, 23, 2, '#5A3F98'); for (let i = 0; i < 4; i++) R(f, W * .06 + 4, gy - 27 + i * 5, 15, 2, '#0C0A22');   // 室外機
      const x = Math.round(W * .64), y = gy + 9;   // 傘の人と、ついてくる小さなロボット
      R(f, x - 3, y - 19, 8, 14, '#3F6FA8'); R(f, x - 3, y - 19, 2, 14, '#28487A'); R(f, x - 2, y - 5, 3, 6, '#1C1838'); R(f, x + 2, y - 5, 3, 6, '#1C1838'); R(f, x - 2, y - 26, 7, 7, '#3A2A3A'); R(f, x - 4, y - 20, 10, 2, '#FFB04D');
      R(f, x + 6, y - 33, 1, 20, '#D8D0F0');
      for (let i = -13; i <= 13; i++) { const h = Math.sqrt(1 - (i / 13.6) ** 2) * 10; R(f, x + 5 + i, y - 31 - h, 1, h, Math.abs(i) % 9 < 1 ? '#C8E8F0' : '#8FD8E8'); }
      const drops = Array.from({ length: 90 }, () => [r() * W, r() * H, 130 + r() * 90]), cars = Array.from({ length: 7 }, (_, i) => [r() * W * 1.4, H * (.34 + i * .055), (i % 2 ? -1 : 1) * (9 + r() * 15), C[i % 5]]);
      return (g, t) => {
        g.drawImage(bg.canvas, 0, 0);
        for (const [a, b, w, h, c, p] of signs) { const on = Math.sin(t * 7 + p) + Math.sin(t * 2.3 + p) > -1.7; g.globalAlpha = on ? .22 : .06; R(g, a - 4, b - 4, w + 8, h + 8, c); g.globalAlpha = on ? 1 : .35; R(g, a, b, w, h, c); for (let k = 3; k < h - 3; k += 5) { R(g, a + 1.5, b + k, w - 3, 1, '#FFFDF6'); if (k % 2) R(g, a + w / 2, b + k, 1, 3, '#FFFDF6'); } g.globalAlpha = 1; }
        for (const [a, b, v, c] of cars) { const q = mod(a + t * v, W * 1.4) - W * .2, d = v > 0 ? 1 : -1; R(g, q, b, 8, 3, '#1B1540'); R(g, q + 2, b - 2, 4, 2, c); R(g, q + (d > 0 ? 8 : -2), b + 1, 2, 1, '#FFF6D0'); R(g, q + (d > 0 ? -1 : 8), b + 1, 1, 1, '#FF3B4E'); }
        for (let i = 0; i < 3; i++) { g.globalAlpha = .13; R(g, 0, H * (.6 + i * .07) + Math.sin(t * .3 + i) * 3, W, 9, '#FF9CC4'); } g.globalAlpha = 1;
        g.drawImage(f.canvas, 0, 0);
        const bx = x - 21, by = y - 9 + Math.abs(Math.sin(t * 3)) * -2; R(g, bx, by, 11, 8, '#E8E4F4'); R(g, bx, by + 6, 11, 2, '#A8A0C8'); R(g, bx + 5, by - 4, 1, 4, '#A8A0C8'); R(g, bx + 4, by - 6, 3, 2, Math.sin(t * 4) > 0 ? '#FFD23F' : '#B8862A'); R(g, bx + 6, by + 2, 2, 2, '#1B1838'); R(g, bx + 9, by + 2, 1, 2, '#1B1838'); R(g, bx + 2, y - 1, 2, 2, '#A8A0C8'); R(g, bx + 7, y - 1, 2, 2, '#A8A0C8');
        g.globalAlpha = .45; for (const [a, b, v] of drops) R(g, mod(a - t * v * .12, W), mod(b + t * v, H), 1, 6, '#B8D0FF'); g.globalAlpha = 1;
      };
    };
  }

  Scenes.add('neonCity', { title: '雨の未来都市', when: ['all-night', 'all-midnight'], make: neonCity() });
})();
