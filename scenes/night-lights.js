// 暗い空間に光と金属が浮かぶ、近未来の風景12枚
(() => {
  'use strict';
  const { layer, R, sky, disc, ell, mod, line, glow, stars, trap, TAU, BAYER } = Scenes.kit;
  const light = (g, work) => { g.save(); g.globalCompositeOperation = 'lighter'; work(); g.restore(); g.globalAlpha = 1; };
  const METAL = ['#0A0A14', '#1C1C32', '#3A3C64', '#6A6E9C', '#A4A8D0', '#D8DCF4', '#FFFFFF'];
  const metal = (v, x, y) => METAL[Math.max(0, Math.min(6, Math.floor(v * 6.6 + (BAYER[(y & 3) * 4 + (x & 3)] - .5) * .9)))];
  const shade = (a, x, y, c) => { const n = c.length; return c[Math.max(0, Math.min(n - 1, Math.floor(a * n + (BAYER[(y & 3) * 4 + (x & 3)] - .5) * .9)))]; };

  // 1. 光の輪が続くトンネル
  const tunnel = () => (W, H, r) => {
    const m = Math.min(W, H), S = Math.hypot(W, H), cx = W * .57, cy = H * .44, bg = layer(W, H), u = m / 187;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const d = Math.hypot(x - cx, (y - cy) * 1.1) / S; R(bg, x, y, 1, 1, shade(1 - Math.min(1, d * 1.7), x, y, ['#03040E', '#050818', '#081030', '#0E1C50', '#1C3E88', '#4A90D0', '#D8F8FF'])); }
    const st = Array.from({ length: 46 }, () => [Math.PI * (1 + r()) + (r() - .5) * .5, r(), .3 + r() * .5, ['#6AE8FF', '#B08CFF', '#FF6AB8', '#FFFFFF'][r() * 4 | 0]]);
    return (g, t) => {
      g.drawImage(bg.canvas, 0, 0); const fl = (q) => cy + q * .5;
      trap(g, cy + m * .02, H, cx - m * .035, cx + m * .035, cx - (H - cy) * 1.9, cx + (H - cy) * 1.9, '#050716');
      light(g, () => {
        for (let y = Math.round(cy + m * .02); y < H; y++) { const k = (y - cy) / (H - cy), w = (y - cy) * 1.9; g.globalAlpha = Math.min(1, (1 - k) ** 5 * 1.1 + (Math.sin(y * 1.7 + t * 4) > .5 ? .05 : 0)); R(g, cx - w, y, w * 2, 1, k < .16 ? '#C8ECFF' : '#3A78C8'); }
        for (const [a, p, v, c] of st) { const z = mod(p + t * v, 1), d0 = z ** 3 * S, d1 = (z + .07) ** 3 * S; g.globalAlpha = z * .55; line(g, cx + Math.cos(a) * d0, cy + Math.sin(a) * d0, cx + Math.cos(a) * d1, cy + Math.sin(a) * d1, c, Math.max(1, z * 2.4 * u)); }
        for (let i = 0; i < 11; i++) { const z = mod(i / 11 + t * .13, 1), q = m * .045 + z ** 2.7 * S * .85, c = ['#5AE8FF', '#5AE8FF', '#B08CFF', '#FF5AB0'][i % 4], w = Math.max(1, z ** 2 * 7 * u), n = Math.ceil(q / 3) + 14; for (const [k, a] of [[w * 3.4, .13], [w, .95]]) { g.globalAlpha = a * Math.min(1, z * 5); let px, py; for (let j = 0; j <= n; j++) { const b = Math.PI * .84 + j / n * Math.PI * 1.32, x = cx + Math.cos(b) * q, y = Math.min(cy + Math.sin(b) * q, fl(q)); if (j) line(g, px, py, x, y, c, k); px = x; py = y; } }
          g.globalAlpha = .3 * z; for (let j = 0; j < 9 * u; j++) R(g, cx - q * .85 + Math.sin(j * 2 + t * 3) * 3, fl(q) + j * (1 + z * 2), q * 1.7 * (1 - j / (12 * u)), 1, c); }
        for (const [k, a] of [[.2, .16], [.12, .3], [.06, .7]]) glow(g, cx, cy, m * k, '#D8F8FF', a); });
      for (let i = 0; i < 7; i++) { const k = mod(i / 7 + t * .5, 1) ** 2.5, y = cy + m * .02 + (H - cy) * k; R(g, cx - 1 - k * 3, y, 1 + k * 6, 1 + k * 18, '#C8F0FF'); }
    };
  };

  // 2. 夜の滑走路と、飛び立つ機体
  const runway = () => (W, H, r) => {
    const m = Math.min(W, H), u = m / 187, cx = W * .57, hz = Math.round(H * .52), bg = layer(W, H); sky(bg, W, 0, hz, ['#05051A', '#0E0E38', '#2A1E60', '#6A3A80', '#D8688A']); stars(bg, W, hz * .7, 60, r); sky(bg, W, hz, H, ['#1A1838', '#0A0A1C', '#04040C']);
    for (let x = 0; x < W; x++) R(bg, x, hz - (3 + Math.sin(x * .05) * 2 + Math.sin(x * .17)) * u, 1, 9 * u, '#0C0A22'); for (let i = 0; i < 60; i++) R(bg, r() * W, hz - r() * 3 * u, 1, 1, ['#FFD8A0', '#FF9A7A', '#A8D8FF'][r() * 3 | 0]);
    trap(bg, hz + 2, H, cx - 3 * u, cx + 3 * u, cx - W * .52, cx + W * .52, '#0A0A18'); const tx = cx - W * .3; R(bg, tx, hz - 26 * u, 3 * u, 24 * u, '#0C0A22'); trap(bg, hz - 34 * u, hz - 26 * u, tx - 6 * u, tx + 9 * u, tx - 3 * u, tx + 6 * u, '#0C0A22'); R(bg, tx - 5 * u, hz - 32 * u, 13 * u, 2 * u, '#FFE0A0');
    return (g, t) => {
      g.drawImage(bg.canvas, 0, 0);
      light(g, () => { for (let i = 0; i < 17; i++) { const k = mod(i / 17 + t * .09, 1) ** 2.7, y = hz + 3 + (H - hz) * k, q = 1 + k * 5 * u; for (const [e, c, f] of [[.56, '#5AB8FF', 1], [.44, '#FFFFFF', .7], [.8, '#5AFFB8', .8]]) for (const d of [-1, 1]) { const x = cx + d * W * e * k + d * 3 * u; g.globalAlpha = .9; ell(g, x, y, q * f, q * f * .6, c); glow(g, x, y, q * 3, c, .16); g.globalAlpha = .22; R(g, x - q * .4, y + q, Math.max(1, q * .8), q * 6, c); } }
        const seq = mod(t * 1.7, 1); for (let i = 0; i < 9; i++) { const k = (i / 9) ** 2, on = Math.abs(1 - i / 9 - seq) < .13; const y = hz + 4 + (H - hz) * k; g.globalAlpha = on ? 1 : .35; R(g, cx - (1 + k * 5 * u), y, 2 + k * 10 * u, 1 + k * 7 * u, on ? '#FFFFFF' : '#6A7AB8'); } });
      // 機体（正面から見上げる）
      const x = cx + Math.sin(t * .3) * 2, y = H * .27 + Math.sin(t * .5) * 2, B = '#07071A'; for (let i = 0; i < 62 * u; i++) for (const d of [-1, 1]) R(g, x + d * i, y + 4 * u - i * .17, 1, Math.max(1, (4.5 - i / u * .055) * u), B); for (const d of [-1, 1]) { ell(g, x + d * 21 * u, y + 5 * u, 4.4 * u, 4.4 * u, B); ell(g, x + d * 21 * u, y + 5 * u, 2.6 * u, 2.6 * u, '#3A3A6A'); for (let i = 0; i < 17 * u; i++) R(g, x + d * i, y - 7 * u - i * .1, 1, 1.6 * u, B); } ell(g, x, y, 7.5 * u, 8 * u, B); for (let i = 0; i < 20 * u; i++) R(g, x - (1 + i * .07), y - 26 * u + i, 2 + i * .14, 1, B); R(g, x - 4 * u, y - 4 * u, 8 * u, 1.6 * u, '#8AB8F0'); line(g, x - 60 * u, y - 6 * u, x - 8 * u, y + 2 * u, '#4A4A8A'); line(g, x + 60 * u, y - 6 * u, x + 8 * u, y + 2 * u, '#C87AA0');
      light(g, () => { for (const d of [-1, 1]) { glow(g, x + d * 9 * u, y + 5 * u, 13 * u, '#FFF6D8', .24); disc(g, x + d * 9 * u, y + 5 * u, 2 * u, '#FFFFFF'); g.globalAlpha = .1; for (let j = 0; j < H * .26; j++) R(g, x + d * 9 * u - 2 * u - j * .12, y + 6 * u + j, 4 * u + j * .24, 1, '#FFF6D8'); } if (mod(t, 1.2) < .16) glow(g, x, y + 8 * u, 9 * u, '#FF3A4A', .6); glow(g, x - 62 * u, y - 7 * u, 4 * u, '#FF3A4A', .6); glow(g, x + 62 * u, y - 7 * u, 4 * u, '#4AFF9A', .6); });
    };
  };

  // 3. 黒い太陽
  const eclipse = () => (W, H, r) => {
    const m = Math.min(W, H), u = m / 187, cx = W * .58, cy = H * .35, q = m * .2, hz = Math.round(H * .74), bg = layer(W, H); sky(bg, W, 0, hz, ['#02030A', '#060A1C', '#0E1838', '#24406A']); stars(bg, W, hz * .9, 110, r); sky(bg, W, hz, H, ['#16284A', '#080E20', '#03050C']);
    const fil = Array.from({ length: 150 }, (_, i) => [i / 150 * TAU, .25 + r() ** 2 * 1.5, r() * 9]);
    const rock = layer(W, H); for (let x = 0; x < W; x++) { const h = Math.max(0, 15 - Math.abs(x - W * .3) / u * .42) * u; if (h > 0) R(rock, x, hz + 7 * u - h + Math.sin(x * .6) * 1.2, 1, h + 3, '#03040A'); }
    return (g, t) => {
      g.drawImage(bg.canvas, 0, 0);
      light(g, () => { for (const [k, a] of [[2.6, .05], [2, .07], [1.55, .11], [1.25, .2]]) glow(g, cx, cy, q * k, '#9AC8FF', a); for (const [a, l, p] of fil) { const L = q * (1 + l * (.55 + .16 * Math.sin(t * .7 + p)) * (1 + .7 * Math.cos(a * 2 + .5) ** 2)), n = Math.ceil(L - q); for (let i = 0; i < n; i += 1) { const k = i / n, b = a + Math.sin(k * 2 + p) * .1; g.globalAlpha = (1 - k) ** 1.5 * .5; R(g, cx + Math.cos(b) * (q + i), cy + Math.sin(b) * (q + i), 1, 1, k < .3 ? '#FFFFFF' : '#A8D0FF'); } } });
      disc(g, cx, cy, q, '#010208'); for (let i = 0; i < 300; i++) { const a = i / 300 * TAU; R(g, cx + Math.cos(a) * q, cy + Math.sin(a) * q, 1, 1, '#E8F4FF'); } const f = .85 + .15 * Math.sin(t * 1.4), fx = cx + q * .74, fy = cy - q * .68; light(g, () => { glow(g, fx, fy, 24 * u * f, '#D8ECFF', .28); glow(g, fx, fy, 8 * u, '#FFFFFF', .9); g.globalAlpha = 1; R(g, fx - 36 * u * f, fy, 72 * u * f, 1, '#FFFFFF'); });
      for (let y = hz; y < H; y += 2) { const k = (y - hz) / (H - hz); for (let i = -4; i < 5; i++) { const w = (q * .4 + k * 26 * u) * (.5 + .5 * Math.sin(t * 1.2 + y * .9 + i * 2.3)); if (w > 1) { g.globalAlpha = (.75 - Math.abs(i) * .14) * (1 - k * .6); R(g, cx + i * (q * .36 + k * 12 * u) - w / 2, y, w, 1, Math.abs(i) < 2 ? '#E0F0FF' : '#6A9AD0'); } } } g.globalAlpha = 1;
      g.drawImage(rock.canvas, 0, 0); const x = W * .3, y = hz - 7 * u; R(g, x - 3 * u, y - 22 * u, 6 * u, 23 * u, '#03040A'); disc(g, x, y - 26 * u, 3.4 * u, '#03040A'); for (let i = 0; i < 15 * u; i++) R(g, x - 3 * u - i * .5 + Math.sin(t * 2 - i * .3) * i * .05, y - 20 * u + i, 3, 1, '#03040A'); R(g, x + 3 * u, y - 21 * u, 1, 20 * u, '#8AB0E0');
    };
  };

  // 4. 夜の惑星を見下ろす
  const orbit = () => (W, H, r) => {
    const m = Math.min(W, H), u = m / 187, q = Math.max(W, H) * 1.05, cx = W * .46, cy = H * .56 + q, bg = layer(W, H); R(bg, 0, 0, W, H, '#02030A'); stars(bg, W, H, 170, r, ['#FFFFFF', '#A8C8FF', '#5A6A98']);
    for (let i = 0; i < 420; i++) { const x = r() * W, y = H * .4 - x * .3 + (r() + r() - 1) * 34 * u; bg.globalAlpha = .5; R(bg, x, y, 1, 1, ['#4A3A88', '#3A5AA8', '#8A7AD0'][r() * 3 | 0]); } bg.globalAlpha = 1;
    for (let x = 0; x < W; x++) { const y0 = Math.round(cy - Math.sqrt(q * q - (x - cx) ** 2)); for (let y = y0 - 13 * u; y < H; y++) { const d = (y - y0) / u; if (d < 0) { bg.globalAlpha = (1 + d / 13) ** 2 * .8; R(bg, x, y, 1, 1, d > -4 ? '#7AE8FF' : '#2A6AE0'); bg.globalAlpha = 1; } else R(bg, x, y, 1, 1, d < 1.5 ? '#D8FCFF' : shade(1 - Math.min(1, d / 34), x, y | 0, ['#04081A', '#06102A', '#0A1C44', '#14407A', '#2A80B8'])); } }
    // 街の明かり
    const city = []; for (let c = 0; c < 15; c++) { const x0 = r() * W, y0 = H * .64 + r() * H * .36, n = 26 + r() * 50; for (let i = 0; i < n; i++) { const a = r() * TAU, d = r() ** 2 * 26 * u, x = x0 + Math.cos(a) * d * 1.5, y = y0 + Math.sin(a) * d * .6; if (y > cy - Math.sqrt(Math.max(0, q * q - (x - cx) ** 2)) + 5 * u) { R(bg, x, y, 1, 1, d < 7 * u ? '#FFF0C0' : ['#FFC060', '#E08A3A', '#B86A3A'][r() * 3 | 0]); if (r() > .93) city.push([x, y]); } } const x1 = r() * W, y1 = H * .7 + r() * H * .3; for (let i = 0; i < 30; i++) if (r() > .35) R(bg, x0 + (x1 - x0) * i / 30, y0 + (y1 - y0) * i / 30, 1, 1, '#8A5A3A'); }
    return (g, t) => {
      g.drawImage(bg.canvas, 0, 0); light(g, () => { for (const [x, y] of city) { g.globalAlpha = .4 + .4 * Math.sin(t * 2 + x); R(g, x - 1, y, 3, 1, '#FFE8A8'); }
        for (let x = 0; x < W; x++) { const y = cy - Math.sqrt(q * q - (x - cx) ** 2) + 9 * u, h = (9 + 7 * Math.sin(x * .06 + t * .5) + 4 * Math.sin(x * .15 - t * .8)) * u, e = Math.exp(-(((x - W * .28) / (W * .24)) ** 2)); for (let i = 0; i < h * e; i++) { g.globalAlpha = .34 * (1 - i / h) * e; R(g, x, y - i, 1, 1, i < h * .4 ? '#5AFFC0' : '#7A8AFF'); } }
        const sx = W * .84, sy = cy - Math.sqrt(q * q - (sx - cx) ** 2); for (const [k, a] of [[46, .08], [28, .14], [13, .34], [5, .9]]) glow(g, sx, sy, k * u, '#E0F4FF', a); g.globalAlpha = 1; R(g, sx - 60 * u, sy, 120 * u, 1, '#FFFFFF'); });
      // 人工衛星
      const x = W * .62 + Math.sin(t * .12) * 7, y = H * .27 + Math.cos(t * .15) * 4, a = -.38, P = (i, j) => [x + (i * Math.cos(a) - j * Math.sin(a)) * u, y + (i * Math.sin(a) + j * Math.cos(a)) * u], quad = (i0, j0, i1, j1, f) => { for (let i = i0; i < i1; i += .5 / u) for (let j = j0; j < j1; j += .5 / u) R(g, ...P(i, j), 1, 1, f(i, j)); }; const sw = mod(t * .25, 1) * 110 - 55; quad(-46, -1, 46, 1, () => '#8A90B8'); for (const d of [-1, 1]) quad(d < 0 ? -46 : 13, -9, d < 0 ? -13 : 46, 9, (i, j) => mod(i, 8) < 1 || mod(j + 9, 6) < 1 ? '#C8D0F0' : Math.abs(i - sw - j) < 4 ? '#A8E0FF' : j < 0 ? '#2A4AA8' : '#1A2A6A'); quad(-8, -10, 8, 11, (i, j) => metal(.9 - (i + 8) / 20 - (j > 6 ? .2 : 0), i | 0, j | 0)); ell(g, ...P(0, 17), 9 * u, 4 * u, '#D8DCF4'); ell(g, ...P(0, 16), 6 * u, 2 * u, '#4A4C78'); if (mod(t, 2) < .2) light(g, () => glow(g, ...P(0, -11), 8 * u, '#FF4A5A', .7));
    };
  };

  // 5. 見上げるガラスの塔
  const towers = () => (W, H, r) => {
    const m = Math.min(W, H), S = Math.hypot(W, H), u = m / 187, cx = W * .57, cy = H * .37, bg = layer(W, H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) R(bg, x, y, 1, 1, shade(1 - Math.min(1, Math.hypot(x - cx, y - cy) / (m * .62)), x, y, ['#0A0A26', '#141440', '#2A2A70', '#4A5AA8', '#8AB0E0']));
    const B = []; let a = .1; while (a < TAU + .02) { const w = .34 + r() * .3; B.push([a, Math.min(a + w, TAU + .1), m * (.13 + r() * .14), r() * 3 | 0]); a += w + (r() > .6 ? .09 : .015); }
    const wins = []; for (const [a0, a1, ri, c] of B) { const mid = (a0 + a1) / 2; for (let d = ri; d < S * .95; d += 1.1) { const n = Math.ceil((a1 - a0) * d / 1.1); for (let i = 0; i < n; i++) { const k = i / n, b = a0 + (a1 - a0) * k, face = k < .62, f = (d - ri) / S; R(bg, cx + Math.cos(b) * d, cy + Math.sin(b) * d, 2, 2, face ? ['#0E1638', '#121236', '#0C1A3A'][c] : ['#070A20', '#08081E', '#060C20'][c]); } }
      for (let z = 1; z < 40; z++) { const d = ri * 1.09 ** z; if (d > S) break; const n = 7; for (let i = 0; i < n; i++) { const b = a0 + (a1 - a0) * (i + .5) / n * .62; if (r() > .46) continue; const c2 = r() > .9 ? '#FFFFFF' : [['#FFD890', '#C88A4A'], ['#8AD0F8', '#3A78B8'], ['#A8B0F0', '#5A5AB0']][c][r() * 2 | 0], s = Math.max(1, d * .034), l = d * .055, x = cx + Math.cos(b) * d, y = cy + Math.sin(b) * d; if (x < -6 || y < -6 || x > W + 6 || y > H + 6) continue; line(bg, x, y, x + Math.cos(b) * l, y + Math.sin(b) * l, c2, s); if (r() > .94) wins.push([x, y, b, l, s]); } }
      for (const [b, c2] of [[a0, '#7AB8F0'], [a0 + (a1 - a0) * .62, '#4A6AB0']]) line(bg, cx + Math.cos(b) * ri, cy + Math.sin(b) * ri, cx + Math.cos(b) * S, cy + Math.sin(b) * S, c2); const k0 = [cx + Math.cos(a0) * ri, cy + Math.sin(a0) * ri], k1 = [cx + Math.cos(a1) * ri, cy + Math.sin(a1) * ri]; line(bg, ...k0, ...k1, '#C8E8FF'); }
    return (g, t) => {
      g.drawImage(bg.canvas, 0, 0); for (const [x, y, b, l, s] of wins) if (Math.sin(t * 1.3 + x * 3) > .2) line(g, x, y, x + Math.cos(b) * l, y + Math.sin(b) * l, '#0A0E28', s);
      light(g, () => { B.forEach(([a0], i) => { if (i % 2) return; const z = mod(t * .16 + i * .23, 1), d = B[i][2] + (i % 4 ? 1 - z : z) ** 2 * S * .8; glow(g, cx + Math.cos(a0) * d, cy + Math.sin(a0) * d, (2 + d * .035), i % 4 ? '#FF5AA8' : '#5AE8FF', .6); g.globalAlpha = .5; line(g, cx + Math.cos(a0) * d * .82, cy + Math.sin(a0) * d * .82, cx + Math.cos(a0) * d, cy + Math.sin(a0) * d, i % 4 ? '#FF5AA8' : '#5AE8FF', 1 + d * .012); });
        const b = Math.sin(t * .35) * .8 - 1.9; for (let d = 0; d < S * .8; d += 1) { g.globalAlpha = .09 * (1 - d / S); const w = 2 + d * .16; line(g, cx + Math.cos(b) * d - Math.sin(b) * w, cy + Math.sin(b) * d + Math.cos(b) * w, cx + Math.cos(b) * d + Math.sin(b) * w, cy + Math.sin(b) * d - Math.cos(b) * w, '#A8E0FF'); } });
      const hx = cx + Math.cos(t * .4) * m * .05, hy = cy + Math.sin(t * .4) * m * .03; R(g, hx - 3 * u, hy - u, 7 * u, 2 * u, '#05061A'); const p = mod(t * 9, 1) * 7 * u; R(g, hx - p, hy - 2 * u, p * 2, 1, '#05061A'); if (mod(t, 1) < .2) glow(g, hx, hy, 4 * u, '#FF4A5A', .8);
    };
  };

  // 6. ブラックホール
  const blackhole = () => (W, H, r) => {
    const m = Math.min(W, H), u = m / 187, cx = W * .56, cy = H * .42, q = m * .155, bg = layer(W, H); sky(bg, W, 0, H, ['#020208', '#070614', '#0E0A22', '#070614', '#020208']); stars(bg, W, H, 150, r, ['#FFFFFF', '#FFD8B0', '#8A8AC8']);
    const P = Array.from({ length: Math.round(m * 11) }, () => { const k = 1.35 + r() ** 1.5 * 2.3; return [r() * TAU, k, .9 / k ** 1.3, r()]; }), C = ['#FFFFFF', '#FFF0C8', '#FFC870', '#F0863A', '#A8482E', '#5A2430'], tilt = -.16;
    return (g, t) => {
      g.drawImage(bg.canvas, 0, 0); light(g, () => { for (const [k, a] of [[3.2, .04], [2.4, .06], [1.7, .1]]) glow(g, cx, cy, q * k, '#FFA050', a); });
      const dot = (x, y, k, z, s) => { const c = Math.min(5, Math.max(0, Math.floor((k - 1.3) * 2.1 + z * 1.2 + s))); R(g, cx + x * Math.cos(tilt) - y * Math.sin(tilt), cy + x * Math.sin(tilt) + y * Math.cos(tilt), z < .1 ? 3 : 2, 1, C[c]); };
      for (const [a0, k, v, z] of P) { const a = a0 + t * v, c = Math.cos(a), s = Math.sin(a), dop = c * 1.1; if (s < 0) { const e = 1.06 + (k - 1.35) * .26; dot(c * q * e * (1 + (k - 1.35) * .1), s * q * e, k, z, dop); if (z > .55) dot(c * q * 1.05, -s * q * (1.02 + (k - 1.35) * .07), k + 1, z, dop + 1); } }
      disc(g, cx, cy, q * .985, '#000004'); for (let i = 0; i < 260; i++) { const a = i / 260 * TAU; g.globalAlpha = .8; R(g, cx + Math.cos(a) * q, cy + Math.sin(a) * q, 1, 1, '#FFE8B8'); } g.globalAlpha = 1;
      for (const [a0, k, v, z] of P) { const a = a0 + t * v, c = Math.cos(a), s = Math.sin(a); if (s >= 0) dot(c * q * k, s * q * k * .13 + (z - .5) * 1.4, k, z, c * 1.1); else if (Math.abs(c * k) > 1.05) dot(c * q * k, s * q * k * .13, k, z, c * 1.1 + .3); }
      light(g, () => { g.globalAlpha = .3; ell(g, cx - q * 1.2, cy + q * .2, q * 1.6, 2 * u, '#FFE0A0'); });
      const sx = W * .2 + Math.sin(t * .2) * 5, sy = H * .8; for (let i = 0; i < 17 * u; i++) R(g, sx + i, sy - i * .32 - (3 - i / u * .1) * u, 1, Math.max(1, (6 - i / u * .3) * u), i < 3 * u ? '#6A6E9C' : '#A4A8D0'); light(g, () => { for (let i = 0; i < 30 * u; i++) { g.globalAlpha = .6 * (1 - i / (30 * u)); R(g, sx - i, sy + i * .32 - u, 1, 2 * u, '#7AD8FF'); } glow(g, sx, sy, 5 * u, '#C8F4FF', .6); });
    };
  };

  // 7. 水面に並ぶ光の門
  const gates = () => (W, H, r) => {
    const m = Math.min(W, H), u = m / 187, cx = W * .57, hz = Math.round(H * .56), bg = layer(W, H); sky(bg, W, 0, hz, ['#04030E', '#0C0824', '#24124A', '#5A2470', '#C85A98']); stars(bg, W, hz * .7, 70, r); sky(bg, W, hz, H, ['#6A2A70', '#1E1040', '#0A061C', '#04030E']); for (let x = 0; x < W; x++) R(bg, x, hz - (5 + Math.sin(x * .04 + 2) * 4 + Math.sin(x * .13) * 1.5) * u, 1, (5 + Math.sin(x * .04 + 2) * 4 + Math.sin(x * .13) * 1.5) * u, '#140A2E');
    disc(bg, cx, hz - 11 * u, 13 * u, '#FFE8F0'); R(bg, cx - 16 * u, hz, 32 * u, 14 * u, '#5A2468'); const spark = Array.from({ length: 70 }, () => [r(), r(), r() * 9]);
    return (g, t) => {
      g.drawImage(bg.canvas, 0, 0); for (const [x, y, p] of spark) { const a = Math.sin(t * 1.7 + p); if (a > .2) { g.globalAlpha = a * .5; R(g, x * W, hz + 2 + y * (H - hz), 2 + y * 9, 1, '#E89AD8'); } } g.globalAlpha = 1;
      const G = Array.from({ length: 7 }, (_, i) => [.22 + mod(i / 7 + t * .045, 1) * .78, i]).sort((a, b) => a[0] - b[0]);
      for (const [z, i] of G) { const k = .035 + z ** 2.6 * 1.25, w = m * .62 * k, h = m * 1.02 * k, b = hz + (H - hz) * k * .72, c = ['#5AE8FF', '#7A9CFF', '#B07AFF', '#FF6AC0'][i % 4], th = Math.max(1, k * 7 * u), fade = Math.min(1, (z - .22) * 9) * (z > .9 ? (1 - z) * 10 : 1); g.globalAlpha = fade; for (const d of [-1, 1]) R(g, cx + d * w - th * (d < 0 ? 1.6 : .1), b - h, th * 1.6, h, '#0C0820');
        light(g, () => { for (const [q, a] of [[th * 4, .12], [th, 1]]) { g.globalAlpha = a * fade; for (const d of [-1, 1]) R(g, cx + d * w - q / 2, b - h - q / 2, q, h + q / 2, c); R(g, cx - w, b - h - q / 2, w * 2, q, c); } g.globalAlpha = .9 * fade; for (const d of [-1, 1]) R(g, cx + d * w, b - h, 1, h, '#FFFFFF');
          for (let j = 0; j < h * .8; j += 1) { const o = Math.sin(t * 2 + j * .45 + i) * (1 + j * .035); g.globalAlpha = .42 * (1 - j / (h * .8)) * fade; if (b + j > H || k < .12) break; for (const d of [-1, 1]) if (j % 3) R(g, cx + d * w - th / 2 + o, b + j, th, 1, c); } }); g.globalAlpha = 1; }
      const x = cx, y = hz + (H - hz) * .2; R(g, x - 2 * u, y - 13 * u, 4 * u, 13 * u, '#07041A'); disc(g, x, y - 15 * u, 2.3 * u, '#07041A'); g.globalAlpha = .5; R(g, x - 2 * u, y, 4 * u, 11 * u, '#07041A'); g.globalAlpha = 1;
    };
  };

  // 8. 銀色の海
  const silverSea = () => (W, H, r) => {
    const m = Math.min(W, H), u = m / 187, cx = W * .58, hz = Math.round(H * .46), bg = layer(W, H); sky(bg, W, 0, hz, ['#030308', '#0A0A1C', '#1A1C3E', '#4A5088']); stars(bg, W, hz, 100, r); const q = 25 * u, my = hz - 34 * u; for (let y = -q; y <= q; y++) for (let x = -q; x <= q; x++) if (x * x + y * y < q * q && x * x * 1 + (y * 1) ** 2 > 0) { const l = .74 - (x + y) / q * .26 - ((Math.sin(x * .3) + Math.sin(y * .34 + x * .1)) > 1.1 ? .22 : 0); R(bg, cx + x, my + y, 1, 1, metal(l, x & 3, y & 3)); }
    const rows = []; for (let y = hz; y < H; y++) { const k = (y - hz) / (H - hz); rows.push([y, 1 / (k + .045)]); }
    return (g, t) => {
      g.drawImage(bg.canvas, 0, 0); light(g, () => { for (const [k, a] of [[2.2, .07], [1.6, .1], [1.25, .14]]) glow(g, cx, my, q * k, '#B8C0FF', a); });
      for (const [y, z] of rows) { let run = 0, last = null; for (let x = 0; x <= W; x++) { let c = null; if (x < W) { const X = (x - cx) / m * z * 1.9, Z = z * 2.6, h = Math.sin(X * 1.1 + Math.sin(Z * .7 + t * .35) * 1.4 + t * .3) + Math.sin(Z * 1.7 - X * .6 - t * .8) * .8 + Math.sin(X * 2.3 + Z * 2.1 + t * .6) * .3 + Math.sin(x * .11 / u + y * .34 / u + Math.sin(y * .2 + t) + t * .9) * .34 + Math.sin(x * .06 / u - y * .5 / u - t * 1.2) * .28, path = Math.exp(-(((x - cx) / (m * (.1 + (y - hz) / (H - hz) * .3))) ** 2)); c = metal(.33 + h * .19 + path * (.22 + h * .13), x, y); } if (c !== last) { if (last) R(g, run, y, x - run, 1, last); run = x; last = c; } } }
      light(g, () => { for (const [k, c, a] of [[-.36, '#5AE8FF', .5], [.27, '#B08CFF', .4]]) { const x = cx + m * k; for (const [w, o] of [[9, .07], [4, .14], [1, .9]]) { g.globalAlpha = o * (.8 + .2 * Math.sin(t * 2 + k)); R(g, x - w * u / 2, 0, Math.max(1, w * u), hz, c); } glow(g, x, hz, 9 * u, c, .3); for (let y = hz; y < H * .8; y += 2) { g.globalAlpha = .5 * (1 - (y - hz) / (H * .8 - hz)); R(g, x - 3 * u + Math.sin(t * 2 + y * .7) * (1 + (y - hz) * .09), y, 6 * u, 1, c); } } });
    };
  };

  // 9. 光の吊り橋
  const bridge = () => (W, H, r) => {
    const m = Math.min(W, H), u = m / 187, cx = W * .57, hz = Math.round(H * .56), bg = layer(W, H); sky(bg, W, 0, hz, ['#04061A', '#0A1440', '#1A3070', '#3A6AA8', '#8AC0D8']); stars(bg, W, hz * .6, 70, r); sky(bg, W, hz, H, ['#1C4070', '#0A1C40', '#040A1C']);
    for (let i = 0; i < 50; i++) { const x = W * i / 49, d = Math.abs(x - cx) / W, h = (4 + r() * 10 + d * 24) * u; R(bg, x, hz - h, W / 44, h, '#0A1838'); for (let y = hz - h + 2; y < hz; y += 3) if (r() > .5) { const c = ['#FFD890', '#8AD8FF', '#FF9AB0'][r() * 3 | 0]; R(bg, x + 1, y, 1, 1, c); bg.globalAlpha = .4; R(bg, x + 1, hz + (hz - y) * 1.4 + 2, 1, 3, c); bg.globalAlpha = 1; } }
    const py = (k) => hz + (H - hz) * 1.1 * k, wd = (k) => W * .5 * k + 1.5 * u; trap(bg, hz, H, cx - 1, cx + 1, cx - wd(.91), cx + wd(.91), '#080C20');
    // 主塔とケーブル（奥から手前へ）
    const T = [.045, .13, .42], top = (k) => py(k) - H * 1.3 * k ** .82, posts = []; T.forEach((k, i) => { const w = wd(k), th = Math.max(1.6, 17 * k * u), y0 = top(k), y1 = py(k), n = T[i + 1] || 1.3; for (const d of [-1, 1]) for (let j = 0; j <= 46; j++) { const f = j / 46, z = 1 / ((1 - f) / k + f / n), y = py(z) - H * 1.3 * z ** .82 * (1 - .82 * (1 - (2 * f - 1) ** 2)), x = cx + d * wd(z); posts.push([x, y, z, i, f, d]); } });
    posts.sort((a, b) => a[2] - b[2]); posts.forEach(([x, y, z], i) => { if (i % 2 === 0) line(bg, x, y, x, py(z), '#3A5A90', 1); }); for (let i = 0; i < 3; i++) for (const d of [-1, 1]) { const L = posts.filter((p) => p[3] === i && p[5] === d).sort((a, b) => a[4] - b[4]); for (let j = 1; j < L.length; j++) line(bg, L[j - 1][0], L[j - 1][1], L[j][0], L[j][1], '#8AB8E8', Math.max(1, L[j][2] * 6 * u)); }
    for (const k of T) { const w = wd(k), th = Math.max(1.6, 17 * k * u), y0 = top(k), y1 = py(k); for (const d of [-1, 1]) { R(bg, cx + d * w - th / 2, y0, th, y1 - y0, '#1A2A58'); R(bg, cx + d * w - th / 2, y0, Math.max(1, th * .3), y1 - y0, '#6A9AD8'); } for (const f of [.02, .34, .6]) { R(bg, cx - w, y0 + (y1 - y0) * f, w * 2, th * .8, '#1A2A58'); R(bg, cx - w, y0 + (y1 - y0) * f, w * 2, 1, '#8AC0F0'); } }
    const rays = Array.from({ length: 40 }, (_, i) => [i % 2 ? .12 + r() * .62 : -.12 - r() * .62, r(), .14 + r() * .16, i % 2]);
    return (g, t) => {
      g.drawImage(bg.canvas, 0, 0); light(g, () => { for (const [e, p, v, away] of rays) { const z = mod(p + (away ? -1 : 1) * t * v, 1), a = z ** 2.4 * .92, b = (z + .1) ** 2.4 * .92; g.globalAlpha = .85 * Math.min(1, z * 4); line(g, cx + e * wd(a), py(a), cx + e * wd(b), py(b), away ? '#FF4A5A' : '#FFF0D0', Math.max(1, a * 5 * u)); }
        posts.forEach(([x, y, z], i) => { if (i % 3) return; const on = .6 + .4 * Math.sin(t * 1.5 + i); glow(g, x, y, 1 + z * 9 * u, '#D8F0FF', .3 * on); g.globalAlpha = on; R(g, x, y, 1 + z * 3, 1 + z * 3, '#FFFFFF'); }); for (const k of T) if (mod(t, 1.8) < .9) for (const d of [-1, 1]) glow(g, cx + d * wd(k), top(k) - 2, 2 + k * 16 * u, '#FF4A5A', .5); glow(g, cx, hz, 12 * u, '#E8F8FF', .3); });
    };
  };

  // 10. 夜を裂く列車
  const nightTrain = () => (W, H, r) => {
    const m = Math.min(W, H), u = m / 187, vx = W * .8, vy = H * .43, hz = Math.round(vy), bg = layer(W, H); sky(bg, W, 0, hz, ['#06041A', '#140E40', '#3A2470', '#8A4A98']); stars(bg, W, hz * .8, 80, r); disc(bg, W * .3, H * .14, 13 * u, '#F0E8FF'); disc(bg, W * .3 + 4 * u, H * .14 - 3 * u, 11 * u, '#140E40'); for (let x = 0; x < W; x++) { const h = (17 + Math.sin(x * .035) * 11 + Math.abs(Math.sin(x * .1)) * 7) * u; R(bg, x, hz - h, 1, h, '#120A30'); } sky(bg, W, hz, H, ['#2A1A50', '#0E0A26', '#050412']);
    const X = (z) => vx + (-W * .06 - vx) * z, top = (z) => vy + (H * .3 - vy) * z, bot = (z) => vy + (H * .82 - vy) * z, body = layer(W, H);
    for (let x = Math.floor(-4); x < vx; x++) { const z = (x - vx) / (-W * .06 - vx), a = top(z), b = bot(z), h = b - a; for (let y = Math.round(a); y < b; y++) { const f = (y - a) / h; if (x >= 0) R(body, x, y, 1, 1, metal(f < .14 ? .35 + f * 3.4 : f < .56 ? .16 : f < .62 ? .9 : .62 - (f - .62) * 1.3, x, y)); } }
    const rays = Array.from({ length: 34 }, () => [.86 + r() * .5, r(), .3 + r() * .4, ['#5AE8FF', '#FF5AA8', '#FFFFFF', '#B08CFF'][r() * 4 | 0]]);
    return (g, t) => {
      g.drawImage(bg.canvas, 0, 0); light(g, () => { for (const [f, p, v, c] of rays) { const z = mod(p + t * v, 1), a = z ** 2.6 * 1.3, b = (z + .12) ** 2.6 * 1.3, Y = (k) => vy + (H * .82 - vy) * k * f * 1.15 + 2; g.globalAlpha = .6 * z; line(g, X(a) + a * W * .5 * (f - .7), Y(a), X(b) + b * W * .5 * (f - .7), Y(b), c, Math.max(1, z * 2.6 * u)); } });
      g.drawImage(body.canvas, 0, 0); const car = mod(t * .9, 1); for (let i = 1; i < 60; i++) { const s = (i + car * 0) * .19 + mod(t * 1.1, .19), z = 1 / (1 + (6 - s) * 1.15); if (s > 6 || z > 1.1 || z < .02) continue; const z2 = 1 / (1 + (6 - s + .13) * 1.15), x0 = X(z), x1 = X(z2), door = i % 9 === 0; for (let x = Math.floor(x0); x < x1; x++) { const k = (x - vx) / (-W * .06 - vx), a = top(k), h = bot(k) - a; if (door) { R(g, x, a + h * .1, 1, h * .8, '#1C1C32'); continue; } R(g, x, a + h * .2, 1, h * .3, '#FFF0C8'); R(g, x, a + h * .2, 1, Math.max(1, h * .03), '#FFFFFF'); if ((i * 7) % 5 < 2 && x > x0 + (x1 - x0) * .4 && x < x0 + (x1 - x0) * .75) R(g, x, a + h * .33, 1, h * .17, '#3A2A58'); } }
      light(g, () => { for (let x = 0; x < vx - 2; x++) { const k = (x - vx) / (-W * .06 - vx), a = top(k), b = bot(k); g.globalAlpha = .9; R(g, x, a + (b - a) * .6, 1, Math.max(1, k * 2 * u), '#5AE8FF'); g.globalAlpha = .1; R(g, x, a + (b - a) * .56, 1, Math.max(1, k * 9 * u), '#5AE8FF'); for (let j = 0; j < (b - a) * .45; j += 2) { g.globalAlpha = .3 * (1 - j / ((b - a) * .45)); if (Math.sin(x * .9 + j * 2 + t * 5) > .1) R(g, x, b + 3 + j, 1, 1, j % 4 ? '#FFD8A0' : '#5AE8FF'); } } glow(g, vx, vy, 9 * u, '#FFE8F8', .3); });
      const f = mod(t * .7, 1) ** 2.6 * 1.6; if (f > .02) { const x = X(f) - f * W * .08, y0 = top(f) - f * H * .12; R(g, x, y0, Math.max(1, f * 5 * u), H, '#050412'); }
    };
  };

  // 11. 浮かぶ銀の結晶
  const crystal = () => (W, H, r) => {
    const m = Math.min(W, H), u = m / 187, cx = W * .58, cy = H * .4, hz = Math.round(H * .77), bg = layer(W, H); sky(bg, W, 0, hz, ['#02040C', '#04101E', '#082838', '#1A5A68']); stars(bg, W, hz, 80, r); sky(bg, W, hz, H, ['#0E3A48', '#041420', '#02060C']); for (let i = 1; i < 12; i++) R(bg, 0, hz + (H - hz) * (i / 12) ** 2, W, 1, '#1A5A68'); for (let i = -12; i < 13; i++) line(bg, cx + i * W * .04, hz, cx + i * W * .26, H, '#123E4C');
    const bits = Array.from({ length: 26 }, () => [r() * TAU, .7 + r() * .9, (r() - .5) * 1.5, 1 + r() * 2.6, r() * 6]);
    return (g, t) => {
      g.drawImage(bg.canvas, 0, 0); const y0 = cy + Math.sin(t * .8) * 3, h = m * .36, q = m * .17, n = 5, rot = t * .35;
      light(g, () => { for (const [w, a] of [[30, .06], [16, .1], [6, .2]]) { g.globalAlpha = a; R(g, cx - w * u / 2, 0, w * u, hz, '#7AFFF0'); } g.globalAlpha = 1; for (const [k, a] of [[2.4, .07], [1.7, .1]]) glow(g, cx, y0, m * .2 * k, '#5AE8E0', a); });
      const bit = (front) => { for (const [a0, d, y, s, p] of bits) { const a = a0 + t * .22; if (Math.sin(a) > 0 !== front) continue; const x = cx + Math.cos(a) * m * .33 * d, b = y0 + y * h * .62 + Math.sin(t + p) * 2; for (let j = -s * u; j <= s * u; j++) { const w = (s * u - Math.abs(j)) * .6; R(g, x - w, b + j, w + 1, 1, front ? '#D8FFFA' : '#2A7A80'); R(g, x, b + j, w, 1, front ? '#4AA8A8' : '#164A54'); } } }; bit(false);
      // 上下にとがった五角柱
      const V = Array.from({ length: n }, (_, i) => rot + i / n * TAU); for (let i = 0; i < n; i++) { const a = V[i], b = V[(i + 1) % n], mid = a + Math.PI / n; if (Math.sin(mid) < -.05) continue; const ax = Math.cos(a) * q, bx = Math.cos(b) * q, l = .5 + .5 * Math.cos(mid - 2.2); for (let y = -h; y < h; y++) { const f = y < 0 ? Math.min(1, (y + h) / (h * .62)) : Math.min(1, (h - y) / (h * .8)), x1 = Math.min(ax, bx) * f, x2 = Math.max(ax, bx) * f; for (let x = Math.round(x1); x <= x2; x++) { const band = Math.sin((y + x * .5) / h * 7 + mid * 3 + t * .6) * .18, v = .2 + l * .62 + band + (y < 0 ? .1 : -.08); R(g, cx + x, y0 + y, 1, 1, ['#03141C', '#0A3440', '#1A6A74', '#4AB0B0', '#9AE8E0', '#E0FFFA', '#FFFFFF'][Math.max(0, Math.min(6, Math.floor(v * 6.4 + (BAYER[((y & 3) * 4) + (x & 3)] - .5) * .9)))]); } } line(g, cx + ax * .02, y0 - h, cx + ax, y0 - h * .38, '#E0FFFA'); line(g, cx + ax, y0 - h * .38, cx + ax, y0 + h * .2, '#E0FFFA'); line(g, cx + ax, y0 + h * .2, cx, y0 + h, '#7AD8D0'); }
      bit(true); const f = .6 + .4 * Math.sin(t * 1.7); light(g, () => { glow(g, cx, y0 - h, 12 * u * f, '#E0FFFA', .5); R(g, cx - 26 * u * f, y0 - h, 52 * u * f, 1, '#FFFFFF'); for (let i = 0; i < 3; i++) { const k = mod(t * .3 + i / 3, 1), w = k * W * .55; g.globalAlpha = .7 * (1 - k); for (let a = 0; a < 140; a++) R(g, cx + Math.cos(a / 140 * TAU) * w, hz + (H - hz) * .3 + Math.sin(a / 140 * TAU) * w * .16, 2, 1, '#7AFFF0'); } });
    };
  };

  // 12. 月面のハイウェイ
  const moonRoad = () => (W, H, r) => {
    const m = Math.min(W, H), u = m / 187, hz = Math.round(H * .55), bg = layer(W, H), ex = W * .6, ey = H * .27, q = Math.round(m * .2); R(bg, 0, 0, W, H, '#020208'); stars(bg, W, hz, 150, r);
    for (const [k, a] of [[1.5, .06], [1.25, .12], [1.1, .22]]) glow(bg, ex, ey, q * k, '#5AA8FF', a); for (let y = -q; y <= q; y++) for (let x = -q; x <= q; x++) { const d = (x * x + y * y) / (q * q); if (d > 1) continue; const l = 1 - Math.max(0, (x * .75 + y * .55) / q + .28), land = Math.sin(x * .13 / u + 1) + Math.sin(y * .17 / u + x * .06 / u) + Math.sin((x - y) * .09 / u + 2) > .75, cloud = Math.sin(x * .09 / u + y * .3 / u) + Math.sin(y * .22 / u - x * .05 / u + 1) > 1.15; R(bg, ex + x, ey + y, 1, 1, l < .32 ? (land && (x * 7 + y * 13) % 9 === 0 ? '#C8904A' : '#050A1C') : shade(l * .8 + (d > .88 ? .15 : 0), x & 3, y & 3, cloud ? ['#2A3A5A', '#8AA0C8', '#E8F4FF', '#FFFFFF'] : land ? ['#0A2A2A', '#1A5A4A', '#4A9A6A', '#8AC88A'] : ['#061440', '#0E3A88', '#2A78D0', '#6AC0F8'])); }
    for (let x = 0; x < W; x++) { const h = (13 + Math.sin(x * .03 + 1) * 11 + Math.abs(Math.sin(x * .08)) * 9) * u; for (let y = hz - h; y < hz + 2; y++) R(bg, x, y, 1, 1, metal(.5 - (y - hz + h) / h * .34 + (Math.cos(x * .08) > 0 ? .1 : -.1), x, y | 0)); }
    for (let y = hz; y < H; y++) for (let x = 0; x < W; x++) { const k = (y - hz) / (H - hz); R(bg, x, y, 1, 1, metal(.4 - k * .2 + Math.sin(x * .05 / (k + .2) + y * .2) * .05, x, y)); } for (let i = 0; i < 26; i++) { const k = r(), y = hz + 3 + k ** 1.4 * (H - hz), x = r() * W, w = (3 + k * 19) * u * (.5 + r() * .6); ell(bg, x, y, w, w * .3, '#1C1C32'); ell(bg, x + w * .08, y + w * .1, w * .84, w * .2, '#6A6E9C'); ell(bg, x, y - 1, w * .8, w * .2, '#0E0E1E'); }
    const C = (k) => W * (.53 + Math.sin(k ** .6 * 4.4 + .3) * .17 * (1 - k * .35)), wd = (k) => (1.2 + k ** 1.25 * 66) * u, Y = (k) => hz + 1 + k ** 1.6 * (H - hz); for (let i = 0; i < 900; i++) { const k = i / 900; R(bg, C(k) - wd(k), Y(k), wd(k) * 2, 2, '#0A0A18'); R(bg, C(k) - wd(k), Y(k), Math.max(1, wd(k) * .05), 2, '#C8CCF0'); R(bg, C(k) + wd(k), Y(k), Math.max(1, wd(k) * .05), 2, '#C8CCF0'); }
    return (g, t) => {
      g.drawImage(bg.canvas, 0, 0); for (let i = 0; i < 12; i++) { const k = mod(i / 12 + t * .06, 1); for (let j = 0; j < 6; j++) { const z = Math.min(1, k + j * .006); R(g, C(z) - wd(z) * .03, Y(z), Math.max(1, wd(z) * .06), Math.max(1, k * 4), '#8A90C0'); } }
      light(g, () => { for (let i = 0; i < 16; i++) { const k = (i + .5) / 16; for (const d of [-1, 1]) { const x = C(k) + d * wd(k) * 1.12, y = Y(k), on = Math.abs(mod(t * .5, 1) - k) < .1; glow(g, x, y - k * 9 * u, 1 + k * 9 * u, d < 0 ? '#5AE8FF' : '#FF5AA8', on ? .5 : .2); g.globalAlpha = 1; R(g, x, y - k * 9 * u, 1 + k * 2, 1 + k * 3, '#FFFFFF'); g.globalAlpha = .5; R(g, x, y - k * 8 * u, 1, k * 9 * u, d < 0 ? '#5AE8FF' : '#FF5AA8'); } }
        for (const [p, v, away] of [[.1, .07, 1], [.55, .09, 0], [.8, .06, 1]]) { const k = away ? 1 - mod(p + t * v, 1) : mod(p + t * v, 1), x = C(k) + (away ? .5 : -.5) * wd(k), y = Y(k) - k * 5 * u; for (const d of [-1, 1]) { glow(g, x + d * wd(k) * .16, y, 1 + k * 10 * u, away ? '#FF3A4A' : '#FFF4D8', .4); g.globalAlpha = 1; R(g, x + d * wd(k) * .16 - k * 2 * u, y, 1 + k * 4 * u, 1 + k * 2 * u, away ? '#FF8A8A' : '#FFFFFF'); } } });
    };
  };

  const night = ['all-night', 'all-midnight'], dusk = ['all-evening', 'all-night', 'all-midnight'];
  Scenes.add('neonTunnel', { title: '光の輪のトンネル', when: dusk, make: tunnel() });
  Scenes.add('nightRunway', { title: '夜の滑走路', when: dusk, make: runway() });
  Scenes.add('eclipse', { title: '黒い太陽', when: night, make: eclipse() });
  Scenes.add('orbit', { title: '夜の惑星と人工衛星', when: night, make: orbit() });
  Scenes.add('glassTowers', { title: '見上げるガラスの塔', when: dusk, make: towers() });
  Scenes.add('blackhole', { title: 'ブラックホール', when: night, make: blackhole() });
  Scenes.add('lightGates', { title: '水面に並ぶ光の門', when: dusk, make: gates() });
  Scenes.add('silverSea', { title: '銀色の海', when: night, make: silverSea() });
  Scenes.add('lightBridge', { title: '光の吊り橋', when: dusk, make: bridge() });
  Scenes.add('nightTrain', { title: '夜を裂く列車', when: dusk, make: nightTrain() });
  Scenes.add('silverCrystal', { title: '浮かぶ銀の結晶', when: night, make: crystal() });
  Scenes.add('moonRoad', { title: '月面のハイウェイ', when: night, make: moonRoad() });
})();
