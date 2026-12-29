// 音楽の雰囲気を色と形で表した、オリジナルのポスター5枚（顔・ロゴ・ジャケットは使わない）
(() => {
  'use strict';
  const { layer, R, sky, disc, ell, mod, line, glow, stars, trap, TAU, BAYER } = Scenes.kit;
  // 加算でうすい光を重ねる
  const light = (g, work) => { g.globalCompositeOperation = 'lighter'; work(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; };

  // 夜を走る：一点から流れてくる光の筋
  const nightDrive = () => (W, H, r) => {
    const m = Math.min(W, H), vx = W * .6, vy = H * .46, bg = layer(W, H), hz = Math.round(vy);
    sky(bg, W, 0, hz, ['#04061A', '#081236', '#0F2C66', '#2A78A8']); stars(bg, W, hz * .6, 40, r);
    sky(bg, W, hz, H, ['#123A66', '#0A1638', '#050818']);
    for (const [q, a] of [[.5, .1], [.32, .16], [.18, .3]]) { bg.globalAlpha = a; ell(bg, vx, vy, m * q * 1.7, m * q * .5, '#7AE8FF'); } bg.globalAlpha = 1;
    // 遠くのビル
    for (let i = 0; i < 44; i++) { const x = W * i / 43, d = Math.abs(x - vx) / W, h = (3 + r() * 9 + d * 34) * m / 187, w = W / 40; R(bg, x, vy - h, w, h, '#061028'); for (let y = vy - h + 2; y < vy - 2; y += 4) if (r() > .6) R(bg, x + 1 + r() * 2, y, 1, 1, r() > .7 ? '#FFD8A0' : '#6AC8F0'); }
    trap(bg, vy, H, vx - 1, vx + 1, vx - W * 1.1, vx + W * .8, '#060A1E');
    const rays = Array.from({ length: 74 }, (_, i) => { const red = i % 3 === 0, a = red ? .12 + r() * .75 : Math.PI - .1 - r() * .95; return { a, v: (red ? -.16 : .22) * (.6 + r() * .8), p: r(), w: .5 + r(), c: red ? ['#FF3A5A', '#FF7A6A', '#C81E4A'][i % 9 / 3 | 0] : ['#E8FCFF', '#7AE8FF', '#3AA8F0'][i % 3] }; });
    const lamps = [0, .25, .5, .75], S = Math.hypot(W, H);
    return (g, t) => {
      g.drawImage(bg.canvas, 0, 0);
      for (let i = 0; i < 9; i++) { const k = mod(i / 9 + t * .35, 1) ** 2.6, y = vy + (H - vy) * k; R(g, vx - W * .15 * k - 1, y, 1 + k * 5, 1 + k * 16, '#8AB8D8'); }
      light(g, () => { for (const q of rays) { const z = mod(q.p + t * q.v, 1), d0 = z ** 3 * S, d1 = (z + .09) ** 3 * S, c = Math.cos(q.a), s = Math.sin(q.a) * .62; g.globalAlpha = Math.min(1, z * 2.2) * .8; line(g, vx + c * d0, vy + s * d0, vx + c * d1, vy + s * d1, q.c, Math.max(1, q.w * z * 3.4 * m / 187)); }
        for (const p of lamps) { const z = mod(p + t * .3, 1) ** 2.4, x = vx + W * .95 * z, y = vy - H * .75 * z; g.globalAlpha = .9; R(g, x - 13 * z, y, 2 + 24 * z, 1 + 3 * z, '#FFE8B8'); glow(g, x, y, 3 + 30 * z, '#FFC878', .18); } });
      // 前を走る車
      const x = vx - W * .05 + Math.sin(t * .4) * 2, y = vy + H * .2, u = m / 187; g.globalAlpha = .6; ell(g, x, y + 7 * u, 21 * u, 3 * u, '#02030C'); g.globalAlpha = 1; for (let i = 0; i < 9 * u; i++) R(g, x - (10 + i / u * .55) * u, y - 11 * u + i, (20 + i / u * 1.1) * u, 1, i < 2 * u ? '#1E3A62' : '#0C1C3C'); R(g, x - 18 * u, y - 3 * u, 36 * u, 9 * u, '#060E24'); R(g, x - 18 * u, y - 3 * u, 36 * u, 1, '#3A6A9A'); light(g, () => { for (const d of [-1, 1]) { glow(g, x + d * 13 * u, y + u, 11 * u, '#FF2A4A', .28); R(g, x + d * 13 * u - 4 * u, y, 8 * u, 2.4 * u, '#FF5A6A'); g.globalAlpha = .25; for (let i = 0; i < 26 * u; i += 2) R(g, x + d * (13 + i * .1) * u - 3 * u + Math.sin(t * 3 + i) * 1.5, y + 9 * u + i, 6 * u, 1, '#FF3A5A'); g.globalAlpha = 1; } });
    };
  };

  // 銀の月：黒い空に浮かぶ金属の球と、7本の光
  const chromeMoon = () => (W, H, r) => {
    const m = Math.min(W, H), cx = W * .6, cy = H * .39, q = Math.round(m * .27), hz = Math.round(H * .76), bg = layer(W, H), ball = layer(q * 2 + 2, q * 2 + 2);
    sky(bg, W, 0, hz, ['#030308', '#0A0A18', '#1C1A34', '#4A4870']); stars(bg, W, hz, 90, r, ['#FFFFFF', '#A8B8E0', '#5A5A88']); sky(bg, W, hz, H, ['#2A2A48', '#0A0A16', '#040408']);
    for (let i = 1; i < 12; i++) { const y = hz + (H - hz) * (i / 12) ** 2; R(bg, 0, y, W, 1, '#4A4C78'); } for (let i = -14; i < 15; i++) line(bg, cx + i * W * .035, hz, cx + i * W * .24, H, '#34365C');
    // 金属の映りこみ：横に走る明暗の帯
    const tone = ['#F8FAFF', '#C8D0E8', '#8A90B8', '#4A4C78', '#1A1A30', '#0A0A14', '#5A5C90', '#D8D0F4'];
    for (let y = -q; y <= q; y++) for (let x = -q; x <= q; x++) { const d = x * x + y * y; if (d > q * q) continue; const z = Math.sqrt(1 - d / (q * q)), n = y / q / (.35 + z * .75) + Math.sin(x / q * 2.4) * .16, k = (n + 1.35) * 2.5 + (BAYER[(y & 3) * 4 + (x & 3)] - .5) * .8; R(ball, q + x, q + y, 1, 1, tone[Math.max(0, Math.min(7, Math.floor(k)))]); }
    disc(ball, q - q * .38, q - q * .5, q * .1, '#FFFFFF'); ell(ball, q - q * .1, q - q * .68, q * .25, q * .06, '#FFFFFF');
    const dust = Array.from({ length: 60 }, () => [r() * TAU, 1.35 + r() * .5, r()]);
    return (g, t) => {
      g.drawImage(bg.canvas, 0, 0);
      light(g, () => { for (let i = -3; i <= 3; i++) { const a = i * .21 + Math.sin(t * .35 + i) * .04; g.globalAlpha = .1 + .05 * Math.sin(t * 1.1 + i * 1.8); const x1 = cx + Math.sin(a) * H * 1.3, w = m * .035; for (let y = 0; y < hz; y += 1) { const k = 1 - y / hz, x = cx + i * m * .13 + (x1 - cx) * k * .8; R(g, x - w * (.5 + k), y, w * (1 + k * 2), 1, i % 2 ? '#B8A8FF' : '#A8D8FF'); } } g.globalAlpha = 1; for (const [k, a] of [[1.7, .05], [1.35, .09], [1.14, .16]]) glow(g, cx, cy, q * k, '#B8C0FF', a); });
      const ring = (front) => { for (const [a0, k, p] of dust) { const a = a0 + t * .25, z = Math.sin(a); if (z > 0 !== front) continue; const x = cx + Math.cos(a) * q * k, y = cy + z * q * k * .22 - Math.cos(a) * q * .28; R(g, x, y, p > .8 ? 2 : 1, 1, p > .5 ? '#FFFFFF' : '#A8A0F0'); } for (let i = 0; i < 260; i++) { const a = i / 260 * TAU, z = Math.sin(a); if (z > 0 !== front) continue; for (const k of [1.5, 1.56]) R(g, cx + Math.cos(a) * q * k, cy + z * q * k * .22 - Math.cos(a) * q * .28, 1, 1, front ? '#E8ECFF' : '#6A6A9A'); } };
      ring(false); g.drawImage(ball.canvas, Math.round(cx - q), Math.round(cy - q)); ring(true);
      const sw = mod(t * .16, 1.6) * q * 2 - q; g.save(); g.beginPath(); g.arc(cx, cy, q - 1, 0, TAU); g.clip(); g.globalAlpha = .16; for (let y = -q; y < q; y++) R(g, cx + sw - y * .5, cy + y, q * .12, 1, '#FFFFFF'); g.restore(); g.globalAlpha = 1;
      const f = .8 + .2 * Math.sin(t * 2), fx = cx + q * .72, fy = cy - q * .7; light(g, () => { glow(g, fx, fy, q * .42 * f, '#C8D8FF', .3); g.globalAlpha = 1; R(g, fx - q * .55 * f, fy, q * 1.1 * f, 1, '#FFFFFF'); R(g, fx, fy - q * .55 * f, 1, q * 1.1 * f, '#FFFFFF'); disc(g, fx, fy, 2, '#FFFFFF'); });
      for (let y = hz + 2; y < H; y += 2) { const k = (y - hz) / (H - hz), w = q * (1.5 - k * .5) * (.6 + .4 * Math.sin(y * 1.3 + t * 1.5)); g.globalAlpha = .5 * (1 - k); R(g, cx - w / 2 + Math.sin(t + y) * 2, y, w, 1, k < .3 ? '#D8DCFF' : '#8A8CC0'); } g.globalAlpha = 1;
    };
  };

  // 深い波：光を囲んで渦になる魚の群れと、音の波の海底
  const deepWave = () => (W, H, r) => {
    const m = Math.min(W, H), cx = W * .6, cy = H * .37, bg = layer(W, H); sky(bg, W, 0, H, ['#0C4A66', '#083450', '#06203C', '#040E22', '#02060F']);
    for (const [k, a] of [[.95, .06], [.7, .09], [.48, .13], [.3, .2], [.17, .35]]) { bg.globalAlpha = a; ell(bg, cx, cy, m * k, m * k * .72, '#5AD8E0'); } bg.globalAlpha = 1; ell(bg, cx, cy, m * .1, m * .075, '#D8FFF8');
    const fish = Array.from({ length: Math.round(W * H / 72) }, () => { const k = r(); return { a: r() * TAU, k: .24 + k ** .8 * .72, v: .34 - k * .2, z: r(), w: r() * TAU }; }).sort((a, b) => a.k - b.k);
    return (g, t) => {
      g.drawImage(bg.canvas, 0, 0);
      light(g, () => { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + t * .05; g.globalAlpha = .05 + .025 * Math.sin(t + i * 2); for (let d = m * .1; d < m * 1.1; d += 1) R(g, cx + Math.cos(a) * d - d * .05, cy + Math.sin(a) * d * .8, d * .1 + 1, 1, '#A8FFF0'); } });
      for (const f of fish) { const a = f.a + t * f.v, k = f.k + Math.sin(a * 3 + f.w * .2 + t * .3) * .045, x = cx + Math.cos(a) * m * k, y = cy + Math.sin(a) * m * k * .74, near = f.k, l = (1.5 + near * 6) * (.7 + f.z * .5) * m / 187, dx = -Math.sin(a), dy = Math.cos(a) * .74, lit = Math.sin(a * 2 + t * .8 + f.w * .15) > .78; const c = lit ? '#C8FFF4' : near < .42 ? '#2A7A90' : near < .68 ? '#0C3450' : '#051526'; line(g, x - dx * l, y - dy * l, x + dx * l, y + dy * l, c, Math.max(1, l * .4)); if (l > 3) R(g, x - dx * l * 1.4 - 1, y - dy * l * 1.4 - 1, 2, 3, c); }
      // 音の波
      for (let j = 0; j < 7; j++) { const y0 = H * (.8 + j * .035); for (let x = 0; x < W; x += 1) { const e = Math.exp(-(((x - cx) / (W * .34)) ** 2)), y = y0 - Math.abs(Math.sin(x * .19 + j * 1.7 + t * 1.3) * Math.sin(x * .071 - t * .9 + j)) * e * H * .11; R(g, x, y, 1, H * .035 + 2, '#020812'); R(g, x, y, 1, 1, ['#8AFFF0', '#4AD0D8', '#2A94B0', '#1C6A8C', '#144C6C', '#0E3450', '#0A2238'][j]); } }
    };
  };

  // 五色の光：嵐の海へ降りてくる、5本の光の帯
  const fiveLights = () => (W, H, r) => {
    const m = Math.min(W, H), ex = W * .6, ey = H * .2, hz = Math.round(H * .68), bg = layer(W, H); sky(bg, W, 0, hz, ['#0A0C1C', '#161A30', '#2A3048', '#5A6276']);
    // 渦を巻く雲
    const cl = ['#0C0E1E', '#181C32', '#262C46', '#3A425E', '#59627E']; for (let i = 0; i < 1500; i++) { const k = r() ** .7, a = r() * TAU, sp = a + k * 5.2, x = ex + Math.cos(a) * W * (.1 + k * .95), y = ey + Math.sin(a) * H * (.04 + k * .3), n = Math.sin(sp * 2) * .5 + .5; bg.globalAlpha = .55; ell(bg, x, y, (3 + k * 15) * m / 187, (1 + k * 3.4) * m / 187, cl[Math.max(0, Math.min(4, Math.floor(n * 3 + (1 - k) * 2.4)))]); } bg.globalAlpha = 1;
    ell(bg, ex, ey, W * .085, H * .026, '#E8ECF8'); ell(bg, ex, ey - 1, W * .06, H * .016, '#FFFFFF');
    sky(bg, W, hz, H, ['#2A3448', '#121A2E', '#060A16']);
    const C = ['#E84A50', '#3A8AE8', '#4AC078', '#F0C840', '#A06AE0'], rain = Array.from({ length: 80 }, () => [r() * W * 1.2, r() * H, 3 + r() * 6]);
    return (g, t) => {
      g.drawImage(bg.canvas, 0, 0); const fl = mod(t, 7), on = fl < .12 || fl > .22 && fl < .3; if (on) { g.globalAlpha = .22; R(g, 0, 0, W, hz, '#C8D8FF'); g.globalAlpha = 1; let x = W * .2, y = H * .16; while (y < hz) { const a = x + (Math.sin(y * 7.3) * 11 + 1) * m / 187, b = y + 8; line(g, x, y, a, b, '#FFFFFF', 1.6); x = a; y = b; } }
      // 帯：ねじれながら落ち、海面で広がる
      light(g, () => { for (let i = 0; i < 5; i++) for (let y = Math.round(ey); y < hz; y++) { const k = (y - ey) / (hz - ey), tw = Math.sin(k * 5.4 + t * .55 + i * TAU / 5), x = ex + tw * m * (.05 + .1 * Math.sin(k * Math.PI)) + (i - 2) * m * .105 * k ** 2, w = m * (.012 + .02 * k) * (1.3 + Math.cos(k * 5.4 + t * .55 + i * TAU / 5)); g.globalAlpha = .16; R(g, x - w * 1.7, y, w * 4.4, 1, C[i]); g.globalAlpha = .72; R(g, x, y, w, 1, C[i]); g.globalAlpha = .55; R(g, x + w * .3, y, 1, 1, '#FFFFFF'); } });
      // 荒れた海
      for (let j = 0; j < 9; j++) { const k = j / 8, y0 = hz + (H - hz) * k ** 1.3, A = (2 + k * 15) * m / 187; for (let x = 0; x < W; x++) { const f = .085 - k * .05, p = x * f + t * (.6 + k * .3) + j * 2.1, s = Math.sin(p + Math.sin(p) * .55) * .62 + Math.sin(x * f * 2.3 - t * .5 + j * 4) * .26, y = y0 - s * A; R(g, x, y, 1, H - y, ['#22304A', '#1E2A44', '#1A253E', '#162036', '#121B30', '#0F172A', '#0C1222', '#090E1C', '#060A14'][j]); if (s > .3) R(g, x, y, 1, (s - .2) * (1 + k * 3.4), j < 3 ? '#5A6C88' : '#98A8BE'); if (s > .62 && (x * 7 + j * 3) % 5 < 3) R(g, x, y - 1, 1, 1, '#E0E8F4'); const i = Math.round((x - ex) / (m * .105) + 2), near = Math.abs(x - ex - (i - 2) * m * .105); if (i >= 0 && i < 5 && near < m * .034 * (1 + k) && Math.sin(x * 3.1 + j * 5 + t * 3) > -.2) { g.globalAlpha = .75 * (1 - k * .75); R(g, x, y + 1, 1, 1 + k * 2, C[i]); g.globalAlpha = 1; } } }
      g.globalAlpha = .28; for (const [x, y, l] of rain) { const b = mod(y + t * 210, H + 20) - 10, a = mod(x - t * 40, W * 1.2) - W * .1; line(g, a, b, a - l * .25, b + l, '#B8C8E0'); } g.globalAlpha = 1;
    };
  };

  // 赤い部屋：網点の太陽と、階段の上のマイク
  const redRoom = () => (W, H, r) => {
    const m = Math.min(W, H), cx = W * .6, cy = H * .42, q = m * .4, bg = layer(W, H), fg = layer(W, H); R(bg, 0, 0, W, H, '#12090C');
    for (let i = 0; i < W * H / 26; i++) R(bg, r() * W, r() * H, 1 + r() * 3, 1, r() > .5 ? '#1E1014' : '#0C0608');
    // 破れたポスターの帯
    for (const [y, h, c, d] of [[.05, .1, '#E8DCC8', 1], [.7, .075, '#D8C8B0', -1]]) for (let x = 0; x < W; x++) { const a = H * y + x * .07 * d + Math.sin(x * .13) * 1.3 + (r() > .8 ? 1 : 0), b = a + H * h + Math.sin(x * .09 + 2) * 2.2 + (r() > .7 ? 1 : 0); R(bg, x, a, 1, b - a, c); R(bg, x, b - 1, 1, 1, '#A8947C'); R(bg, x, a + (b - a) * .3, 1, (b - a) * .4, d > 0 ? '#C8382C' : '#1C1014'); }
    // 階段と、上に立つマイクスタンド
    const st = 7, top = cy + q * .62; for (let i = 0; i < st; i++) { const w = m * (.34 + i * .19), y = top + i * (H - top) / st; R(fg, cx - w / 2, y, w, H, ['#1C1216', '#181014', '#140C10', '#100A0D', '#0D080A', '#0A0608', '#080506'][i]); R(fg, cx - w / 2, y, w, 1, '#F05A34'); R(fg, cx - w / 2, y + 1, w * .3, 1, '#7A2A20'); }
    const u = m / 187, sy = top; R(fg, cx - 12 * u, sy - 2 * u, 24 * u, 2 * u, '#0A0608'); line(fg, cx, sy, cx, sy - 66 * u, '#0A0608', 2 * u); line(fg, cx - 9 * u, sy - 58 * u, cx + 14 * u, sy - 76 * u, '#0A0608', 2 * u); disc(fg, cx, sy - 65 * u, 2.4 * u, '#0A0608'); ell(fg, cx + 17 * u, sy - 79 * u, 6 * u, 5 * u, '#0A0608'); for (let i = -1; i < 2; i++) R(fg, cx + 13 * u, sy - (79 - i * 3) * u, 8 * u, 1, '#6A2A24'); for (let i = 0; i < 40; i++) { const k = i / 40; R(fg, cx + (-9 - Math.sin(k * 3.1) * 13) * u, sy - 58 * u + k * 58 * u, 1.6 * u, 2 * u, '#0A0608'); }
    const out = layer(W, H), step = Math.max(3, Math.round(m / 46));
    return (g, t) => {
      out.drawImage(bg.canvas, 0, 0); const beat = .92 + .08 * Math.abs(Math.sin(t * 1.9)) ** 3;
      for (let j = -Math.ceil(q * 1.3 / step); j <= q * 1.3 / step; j++) for (let i = -Math.ceil(q * 1.3 / step); i <= q * 1.3 / step; i++) { const x = (i + (j & 1) * .5) * step, y = j * step * .87, d = Math.hypot(x, y) / q / beat; if (d > 1.25) continue; const k = d < .82 ? 1 : Math.max(0, 1 - (d - .82) / .43), w = step * (.35 + k * .95) * (d < .82 ? 1 : k); if (w < .8) continue; const c = y / q < -.35 ? '#FF7A3A' : y / q < .2 ? '#F0482C' : '#C82A2C'; if (w >= step) R(out, cx + x - step / 2, cy + y - step / 2, step + 1, step + 1, c); else disc(out, cx + x, cy + y, w / 2, c); }
      out.drawImage(fg.canvas, 0, 0); g.drawImage(out.canvas, 0, 0);
      // ときどき横にずれる
      const n = Math.floor(t * 6); if (mod(n, 17) < 3) for (let i = 0; i < 4; i++) { const y = Math.floor(H * mod(n * .37 + i * .29, .9)), h = 2 + mod(n * 3 + i * 5, 9), d = (mod(n + i, 2) ? 1 : -1) * (3 + mod(n * 7 + i * 3, 9)); g.drawImage(out.canvas, 0, y, W, h, d, y, W, h); }
      g.globalAlpha = .13; for (let y = 0; y < H; y += 3) R(g, 0, y, W, 1, '#000000'); g.globalAlpha = 1;
    };
  };

  // アーティスト名（表記ゆれも）と絵の対応。増やすときは、ここに1行足す
  Scenes.posters = {
    posterDrive: ['スーパーカー', 'SUPERCAR'],
    posterChrome: ['XG'],
    posterWave: ['サカナクション', 'sakanaction'],
    posterStorm: ['嵐', 'ARASHI'],
    posterRed: ['Vaundy', 'バウンディ']
  };
  Scenes.add('posterDrive', { title: '夜を走る光', when: [], make: nightDrive() });
  Scenes.add('posterChrome', { title: '銀の月と7本の光', when: [], make: chromeMoon() });
  Scenes.add('posterWave', { title: '深い海の音の波', when: [], make: deepWave() });
  Scenes.add('posterStorm', { title: '嵐の海と五色の光', when: [], make: fiveLights() });
  Scenes.add('posterRed', { title: '赤い部屋のマイク', when: [], make: redRoom() });
})();
