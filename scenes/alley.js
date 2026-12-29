// 近未来の路地裏（夕方・雨の夜）
(() => {
  'use strict';
  const { layer, R, sky, disc, glow, mod, line, chochin, flakes, fall, sprite, ell } = Scenes.kit;
  const GLYPH = [['###', '..#', '.#.', '#..'], ['#.#', '###', '#.#', '#.#'], ['###', '#.#', '#.#', '###'], ['.#.', '###', '.#.', '#.#'], ['#..', '##.', '#.#', '#..'], ['##.', '..#', '#.#', '.##']];

  const alley = (mode) => (W, H, r) => {
    const bg = layer(W, H), night = mode === 'night', far = H * .62, s = H / 253, signs = [], lamps = [];
    sky(bg, W, 0, Math.round(far), night ? ['#0C0A2A', '#1E1650', '#4A2470', '#8A3A88'] : ['#3A3A88', '#8A4A98', '#E8707A', '#FFB870', '#FFE0A0']);
    // 奥の高層ビルと高架
    const cool = night ? ['#2A2060', '#3A2A78'] : ['#7A5A98', '#9A6A9A'];
    for (let i = 0; i < 9; i++) { const x = W * (.24 + i * .06), h = H * (.2 + r() * .26), w = W * .055; R(bg, x, far - h, w, h, cool[i % 2]); if (i % 3 === 1) R(bg, x + w / 2, far - h - 12 * s, 1, 12 * s, cool[0]); for (let y = far - h + 4; y < far - 4; y += 4) for (let q = x + 2; q < x + w - 2; q += 3) if (r() > .55) R(bg, q, y, 1, 2, night ? ['#FFD88A', '#7AE8FF'][r() * 2 | 0] : '#FFE8B0'); }
    const railY = H * .4; R(bg, W * .2, railY, W * .6, 3, night ? '#15103A' : '#4A3A70'); for (const k of [.36, .62]) R(bg, W * k, railY, 3, far - railY, night ? '#15103A' : '#4A3A70');
    // 道
    sky(bg, W, Math.round(far) - 2, H, night ? ['#4A2A70', '#241A4C', '#120E2C'] : ['#B0707A', '#6A4A70', '#3A2E54']);
    for (let i = 1; i < 9; i++) { const y = far + (H - far) * (i / 9) ** 1.7; R(bg, 0, y, W, 1, night ? '#1A143C' : '#54406A'); }
    R(bg, W * .5 - 1, far, 2, H, night ? '#1A143C' : '#54406A');
    // 左右の建物を、奥から手前へ重ねる
    const wall = night ? ['#3A2A64', '#33245A', '#2C1F50', '#261A46', '#20163C', '#181030'] : ['#8A5A7E', '#7C5074', '#6E476A', '#5F3E60', '#503556', '#3E2A48'];
    const warm = ['#FFD88A', '#FFB04D', '#FFE8B8'], neon = ['#FF4F9A', '#35D8F5', '#FFD23F', '#7CF0A8', '#B08CFF'];
    for (let d = 5; d >= 0; d--) for (const side of [-1, 1]) {
      const k = d / 5, e = W * (.07 + .33 * k ** .85), gy = H * (1.02 - .39 * k ** .6), top = H * (-.08 + .3 * k) + (side > 0 ? 9 : 0) * s, z = (1 - k * .62) * s, X = (x) => side < 0 ? x : W - x, box = (x, y, w, h, c) => R(bg, side < 0 ? x : W - x - w, y, w, h, c), c = wall[5 - d];
      box(0, top, e, gy - top, c); box(0, top, e + 3 * z, 3 * z, wall[Math.min(5, 6 - d)]); box(e - 1, top, 1, gy - top, night ? '#5A4088' : '#C88088');
      // 窓・室外機・配管
      for (let y = top + 14 * z; y < gy - 58 * z; y += 24 * z) { const on = r() > .35; box(e - 13 * z, y, 9 * z, 13 * z, '#1A1230'); box(e - 12 * z, y + 1, 7 * z, 11 * z, on ? warm[r() * 3 | 0] : '#4A4A80'); box(e - 9 * z, y, 1, 13 * z, '#1A1230'); if (r() > .5) { box(e - 14 * z, y + 14 * z, 12 * z, 6 * z, night ? '#4A4478' : '#A89098'); box(e - 11 * z, y + 15 * z, 4 * z, 4 * z, '#2A2448'); } }
      box(e - 3 * z, top, 1, gy - top, night ? '#4A3A78' : '#A06A78');
      // 店の入口：のれんと瓦のひさし
      const sy = gy - 44 * z; box(0, sy, e + 7 * z, 4 * z, night ? '#4A3468' : '#7A4A5A'); for (let x = 0; x < e + 6 * z; x += 3) box(x, sy + 4 * z, 2, 1, night ? '#2A1C48' : '#5A3448'); box(e - 15 * z, sy + 5 * z, 13 * z, 39 * z, '#FFC870'); box(e - 15 * z, sy + 5 * z, 13 * z, 11 * z, ['#C8384A', '#2F5A9A', '#3A7A5A'][(d + (side > 0)) % 3]); for (let i = 1; i < 3; i++) box(e - (15 - i * 4.3) * z, sy + 9 * z, 1, 7 * z, '#FFC870'); box(e - 9 * z, sy + 16 * z, 1, 28 * z, '#6A3A3A');
      if (d < 5) { const n = 2 + (r() > .5), sw = 13 * z, x = X(e + 9 * z); signs.push({ x: x - sw / 2, y: top + (26 + r() * 40) * z + H * .05, w: sw, h: (n * 13 + 5) * z, n, z, c: neon[(d * 2 + (side > 0 ? 1 : 0)) % 5], p: r() * 9, g: [0, 1, 2].map(() => r() * 6 | 0), wall: X(e) }); }
      if (d % 2 === (side > 0 ? 1 : 0)) lamps.push([X(e + 5 * z), sy + 13 * z, Math.max(3, 5.5 * z)]);
      if (d < 3) { const px = X(e + 4 * z); for (let i = 0; i < 9; i++) disc(bg, px + (r() - .5) * 12 * z, gy - (9 + r() * 10) * z, 2.4 * z, ['#2F6A54', '#4F9A64', '#7CC07A'][r() * 3 | 0]); R(bg, px - 4 * z, gy - 8 * z, 9 * z, 8 * z, '#A8604A'); }
    }
    for (let i = 0; i < 7; i++) { const y0 = H * (.06 + i * .045), y1 = H * (.03 + r() * .3), sag = (8 + r() * 14) * s; for (let x = 0; x < W; x++) { const k = x / W; R(bg, x, y0 + (y1 - y0) * k + Math.sin(k * Math.PI) * sag, 1, 1, '#120C28'); } }
    const rain = flakes(night ? 70 : 0, W, H, r, 190, -14, 0), dust = flakes(night ? 0 : 16, W, H, r, -5, 2, 6);
    const cat = ['k...k', 'kkkkk', 'kykyk', 'kkkkk', '.kkk.', '.kkkk', 'kkkkk', 'kkkkk'];
    return (g, t) => {
      g.drawImage(bg.canvas, 0, 0);
      const tx = mod(t * 26, W * 2.4) - W * .9; g.save(); g.beginPath(); g.rect(W * .37, 0, W * .27, H); g.clip(); R(g, tx, railY - 8 * s, W * .55, 7 * s, night ? '#6A7AB8' : '#F0D8C8'); for (let i = 0; i < 9; i++) R(g, tx + 4 + i * W * .06, railY - 6 * s, W * .035, 3 * s, '#FFF1B8'); g.restore();
      for (const q of signs) {
        const on = Math.sin(t * 7 + q.p) + Math.sin(t * 2.3 + q.p) > -1.75, a = on ? 1 : .35;
        line(g, q.wall, q.y + 3, q.x + q.w / 2, q.y + 3, '#120C28'); glow(g, q.x + q.w / 2, q.y + q.h / 2, q.h * .75, q.c, .13 * a);
        R(g, q.x - 1, q.y - 1, q.w + 2, q.h + 2, q.c); R(g, q.x, q.y, q.w, q.h, '#1A1034'); g.globalAlpha = a;
        const u = Math.max(1, Math.round(q.w / 5)); for (let i = 0; i < q.n; i++) GLYPH[q.g[i]].forEach((row, j) => { for (let x = 0; x < 3; x++) if (row[x] === '#') R(g, q.x + (q.w - 3 * u) / 2 + x * u, q.y + 3 * q.z + i * 13 * q.z + j * u, u, u, q.c); });
        g.globalAlpha = .16 * a; const ry = Math.min(H - 8, far + (q.y + q.h) * .22 + q.z * 40); for (let i = 0; i < 12; i++) R(g, q.x + Math.sin(t * 2 + i) * 2, ry + i * 3, q.w, 1, q.c); g.globalAlpha = 1;
      }
      for (const [x, y, z] of lamps) chochin(g, x, y + Math.sin(t + x) * .6, z);
      // 光の看板（ホログラム）の金魚
      const hx = W * .5 + Math.sin(t * .5) * 9, hy = H * .27 + Math.sin(t * .9) * 4, fl = Math.cos(t * .5) > 0 ? 1 : -1; glow(g, hx, hy, 22 * s, '#35D8F5', .12); g.globalAlpha = .85; ell(g, hx, hy, 9 * s, 5 * s, '#FF7A6A'); ell(g, hx + fl * 2, hy - 1, 6 * s, 3 * s, '#FFB0A0'); for (let i = 0; i < 9; i++) R(g, hx - fl * (8 + i) * s, hy - i * .6 * s + Math.sin(t * 5 + i * .5) * 1.5, 1.5, (2 + i * 1.2) * s, i % 3 ? '#FF9A8A' : '#FFE0D8'); R(g, hx + fl * 6 * s, hy - 2, 1, 2, '#1A1034'); g.globalAlpha = .2; for (let y = hy - 12; y < hy + 12; y += 3) R(g, hx - 20, y, 40, 1, '#35D8F5'); g.globalAlpha = 1;
      // 傘の人とねこ
      const px = W * .5 + Math.sin(t * .15) * 5, py = H * .82, b = Math.sin(t * 4) > 0; R(g, px - 3, py - 5, 2, 5 - b, '#1A1230'); R(g, px + 1, py - 5, 2, 4 + b, '#1A1230'); R(g, px - 5, py - 20, 10, 16, '#2E3A78'); R(g, px + 3, py - 20, 2, 16, '#4A5AA8'); if (night) { for (let i = 0; i < 10; i++) R(g, px - i * 1.5 - 1, py - 38 + i, i * 3 + 3, 1, i > 7 ? '#C8304A' : '#F0506A'); R(g, px, py - 29, 1, 10, '#E8E0F0'); } else { ell(g, px, py - 24, 4, 4, '#2A1C34'); }
      sprite(g, W * .27, H * .93 - 8, cat, { k: '#120C24', y: '#FFE08A' }); for (let i = 0; i < 6; i++) R(g, W * .27 + 5 + i * .7, H * .93 - 1 - i + Math.sin(t * 2 + i * .5), 1, 1, '#120C24');
      g.globalAlpha = .35; fall(rain, W, H, t, (x, y) => R(g, x, y, 1, 6, '#B8D8FF')); if (night) for (let i = 0; i < 14; i++) { const k = mod(t * 2 + i * .37, 1); g.globalAlpha = .5 * (1 - k); const x = mod(i * 53 + Math.floor(t * 2 + i * .37) * 31, W), y = H * (.72 + mod(i * .17, .27)); R(g, x - k * 5, y, k * 10, 1, '#C8D8FF'); }
      g.globalAlpha = .5; fall(dust, W, H, t, (x, y) => R(g, x, y, 1, 1, '#FFF1B8')); g.globalAlpha = 1;
    };
  };
  Scenes.add('alleyEvening', { title: '近未来の路地裏・夕暮れ', when: ['all-evening', 'autumn-evening'], make: alley('evening') });
  Scenes.add('alleyNight', { title: '近未来の路地裏・雨の夜', when: ['all-night', 'all-midnight'], make: alley('night') });
})();
