// 真夏の踏切と赤い自販機（昼・夕方・夜）
(() => {
  'use strict';
  const { layer, R, sky, disc, mod, glow, stars, bush, line, trap, ell } = Scenes.kit;

  const crossing = (mode) => (W, H, r) => {
    const noon = mode === 'noon', night = mode === 'night', back = layer(W, H), bg = layer(W, H), s = Math.min(W / 187, H / 253), hz = Math.round(H * .56), ty = Math.round(H * .67);
    sky(back, W, 0, hz, noon ? ['#1466D0', '#3A98EA', '#8AD0F4', '#D8F2F8'] : night ? ['#0A0E34', '#1A2A66', '#3A5090'] : ['#3A2A78', '#A84A88', '#FF7A5A', '#FFC070']); if (night) { stars(back, W, hz, 90, r); } else disc(back, W * (noon ? .12 : .3), H * (noon ? .1 : .46), (noon ? 11 : 17) * s, noon ? '#FFFBE0' : '#FFF0B0');
    const cl = noon ? ['#8ABCE0', '#C0DFF2', '#EEF8FF', '#FFFFFF'] : night ? ['#1E2E68', '#2E4080', '#465A9C', '#6478B4'] : ['#7A3A80', '#C85A82', '#FF8E70', '#FFCC90'];
    bush(back, r, W * .68, hz + 3, W * .5, H * .16, 15 * s, cl, 26); bush(back, r, W * .72, hz - H * .12, W * .32, H * .2, 14 * s, cl, 22); bush(back, r, W * .16, hz + 3, W * .3, H * .08, 9 * s, cl, 12);
    // 海と山、畑
    R(bg, 0, hz - 6 * s, W, 8 * s, '#3A8AD8'); for (let i = 0; i < 24; i++) R(bg, r() * W, hz - 5 * s + r() * 6 * s, 5, 1, '#A8E0F8'); for (let x = 0; x < W * .46; x++) { const h = (17 * Math.cos(x / (W * .46) * 1.57) + Math.sin(x * .2) * 1.2) * s; R(bg, x, hz + 2 - h, 1, h, '#4A9A78'); R(bg, x, hz + 2 - h * .5, 1, h * .5, '#3A8464'); }
    sky(bg, W, hz + 2, H, ['#9ADC70', '#5FB858', '#3A9448']); for (let y = hz + 4; y < H; y += 2) for (let x = r() * 6; x < W; x += 4 + r() * 9) R(bg, x, y, 1, 1 + (y - hz) * .03, r() > .5 ? '#B8EC88' : '#3F9A50');
    // 道と線路
    trap(bg, hz + 3, H, W * .47, W * .55, W * .14, W * .92, '#B4B0BC'); trap(bg, hz + 3, H, W * .47, W * .475, W * .14, W * .17, '#F4F0F0'); trap(bg, hz + 3, H, W * .545, W * .55, W * .89, W * .92, '#F4F0F0'); for (let i = 0; i < 90; i++) { const y = hz + 5 + r() * (H - hz); R(bg, W * (.3 + r() * .4), y, 3, 1, '#A09CAA'); }
    R(bg, 0, ty, W, 15 * s, '#A08C84'); for (let i = 0; i < 160; i++) R(bg, r() * W, ty + r() * 15 * s, 2, 1, ['#C4B0A4', '#7A6A6C'][r() * 2 | 0]); for (let x = 2; x < W; x += 9 * s) R(bg, x, ty + 1, 5 * s, 13 * s, '#6A5050'); trap(bg, ty - 1, ty + 16 * s, W * .4, W * .625, W * .33, W * .7, '#8A8490'); for (const k of [3, 10]) { R(bg, 0, ty + k * s, W, 2, '#D8D0D0'); R(bg, 0, ty + k * s + 2, W, 1, '#5A4A50'); }
    // 電柱と電線
    for (const [k, h, y] of [[.36, .3, .6], [.84, .5, .7]]) { const x = W * k; R(bg, x, H * (y - h), 3 * s * (h * 2), H * h, '#8A8088'); R(bg, x - 9 * s * h * 2, H * (y - h) + 5, 20 * s * h * 2, 2, '#6A6070'); }
    for (let j = 0; j < 3; j++) for (let x = 0; x < W; x++) { const k = x / W, y = H * (.17 + j * .022) + Math.sin(mod(k * 1.9 + .3, 1) * Math.PI) * 9 * s + (.5 - Math.abs(k - .84)) * -8; R(bg, x, y, 1, 1, '#3A3448'); }
    const front = layer(W, H);   // 電車より手前のもの
    // 赤い自販機
    const vx = W * .05, vw = 47 * s, vh = 88 * s, vy = H * .93 - vh; R(front, vx + 4, vy + vh, vw + 7, 4 * s, '#2F6A44'); R(front, vx + vw, vy + 3, 7 * s, vh - 3, '#A81E30'); R(front, vx, vy, vw, vh, '#E8303E'); R(front, vx, vy, vw, 3 * s, '#FF7A78'); R(front, vx, vy, 2, vh, '#FF7A78'); R(front, vx + 5 * s, vy + 7 * s, vw - 10 * s, 40 * s, '#F4FBFF');
    const can = ['#35A0E8', '#FFD23F', '#4FC070', '#F08A3A', '#B070E0', '#FFFFFF', '#E85A78']; for (let j = 0; j < 3; j++) { R(front, vx + 5 * s, vy + (19 + j * 13.3) * s, vw - 10 * s, 1.6, '#B8C8D8'); for (let i = 0; i < 6; i++) { const x = vx + (7.5 + i * 5.6) * s, c = can[(i * 3 + j * 2) % 7]; R(front, x, vy + (10.4 + j * 13.3) * s, 4 * s, 8.4 * s, c === '#FFFFFF' ? '#90D8F0' : c); R(front, x, vy + (10.4 + j * 13.3) * s, 1, 8 * s, '#FFFFFF'); R(front, x + 1, vy + (20.6 + j * 13.3) * s, 2 * s, 1, j < 1 || i < 4 ? '#3A8AE0' : '#E84A4A'); } }
    R(front, vx + 6 * s, vy + 52 * s, 19 * s, 11 * s, '#C82434'); R(front, vx + 32 * s, vy + 51 * s, 8 * s, 12 * s, '#3A2A3A'); R(front, vx + 34 * s, vy + 53 * s, 4 * s, 1.6, '#FFD23F'); R(front, vx + 7 * s, vy + 68 * s, 30 * s, 12 * s, '#2A1C2A'); R(front, vx + 7 * s, vy + 68 * s, 30 * s, 3 * s, '#6A5A6A'); R(front, vx + vw + 9 * s, vy + vh - 23 * s, 13 * s, 24 * s, '#4A8AC8'); R(front, vx + vw + 9 * s, vy + vh - 23 * s, 13 * s, 5 * s, '#2F5F98'); ell(front, vx + vw + 15 * s, vy + vh - 15 * s, 3 * s, 2 * s, '#1A2A4A');
    // ひまわり
    for (const [x, h] of [[.965, 47], [.89, 34], [.02, 0]]) if (h) { const X = W * x, Y = H - h * s; R(front, X, Y, 2, H, '#3A8A44'); ell(front, X - 5 * s, Y + 17 * s, 5 * s, 2 * s, '#5FB850'); ell(front, X + 6 * s, Y + 24 * s, 5 * s, 2 * s, '#4AA048'); for (let i = 0; i < 12; i++) disc(front, X + Math.cos(i * .524) * 7 * s, Y + Math.sin(i * .524) * 7 * s, 2.4 * s, i % 2 ? '#FFD23F' : '#FFB020'); disc(front, X, Y, 5 * s, '#7A4A2A'); disc(front, X - 1, Y - 1, 2 * s, '#A86A38'); }
    // 踏切
    const cx = W * .76, cb = H * .85, ct = cb - 92 * s; for (let y = ct; y < cb; y++) R(front, cx, y, 5 * s, 1, Math.floor((y - ct) / (9 * s)) % 2 ? '#2A2430' : '#FFCF2A'); R(front, cx - 3 * s, cb, 11 * s, 4 * s, '#8A8490'); line(front, cx - 12 * s, ct - 2, cx + 17 * s, ct + 17 * s, '#2A2430', 7 * s); line(front, cx + 17 * s, ct - 2, cx - 12 * s, ct + 17 * s, '#2A2430', 7 * s); line(front, cx - 12 * s, ct - 2, cx + 17 * s, ct + 17 * s, '#FFCF2A', 5 * s); line(front, cx + 17 * s, ct - 2, cx - 12 * s, ct + 17 * s, '#FFCF2A', 5 * s); R(front, cx - 11 * s, ct + 29 * s, 27 * s, 11 * s, '#2A2430');
    const dim = (from) => { const o = layer(W, H); o.drawImage(from.canvas, 0, 0); if (!noon) { o.globalCompositeOperation = 'source-atop'; o.globalAlpha = night ? .62 : .34; R(o, 0, 0, W, H, night ? '#101A50' : '#8A2A5A'); o.globalAlpha = 1; o.globalCompositeOperation = 'source-over'; } return o; };
    const base = dim(bg), near = dim(front), keep = (x, y, w, h, a) => { near.save(); near.beginPath(); near.rect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); near.clip(); near.globalAlpha = a; near.drawImage(front.canvas, 0, 0); near.restore(); };
    if (!noon) { keep(vx, vy, vw, vh, .55); keep(vx + 5 * s, vy + 7 * s, vw - 10 * s, 40 * s, 1); }   // 自販機だけ明るく残す
    return (g, t) => {
      g.drawImage(back.canvas, 0, 0); g.drawImage(base.canvas, 0, 0);
      const c = mod(t + 3, 20), ring = c < 12, down = c < 1.6 ? c / 1.6 : c < 10.6 ? 1 : Math.max(0, 1 - (c - 10.6) / 1.4);
      // 電車（2両）
      const len = W * 1.5, x = W * 1.1 - (c - 3) / 6 * (len + W * 1.3), h = 42 * s, y = ty + 9 * s - h; if (c > 2.5 && c < 10) { const C = noon ? ['#F8F0E0', '#E8603A', '#4A5A78', '#8AD0F0'] : night ? ['#6A78A8', '#6A3A58', '#1A2248', '#FFE8A0'] : ['#E8B0A0', '#C04A50', '#4A3A60', '#FFE0A0']; for (let k = 0; k < 2; k++) { const a = x + k * len / 2, l = len / 2 - 3; R(g, a, y, l, h - 5 * s, C[0]); R(g, a + 3, y - 3 * s, l - 6, 3 * s, C[2]); R(g, a, y + h * .54, l, 6 * s, C[1]); R(g, a, y + h - 8 * s, l, 4 * s, C[2]); for (let i = 0; i < 9; i++) { R(g, a + l * (.03 + i * .108), y + h * .14, l * .08, h * .32, i % 4 === 2 ? C[2] : C[3]); if (i % 4 === 2) R(g, a + l * (.04 + i * .108), y + h * .17, l * .06, h * .28, C[3]); } for (let i = 0; i < 4; i++) disc(g, a + l * [.12, .22, .78, .88][i], y + h - 2 * s, 4 * s, '#2A2438'); } }
      g.drawImage(near.canvas, 0, 0);
      // しゃ断機と警報灯
      const ang = (1 - down) * 1.35, bx = cx - 2 * s, by = cb - 24 * s, L = 74 * s; for (let i = 0; i < L; i += 1) R(g, bx - Math.cos(ang) * i, by - Math.sin(ang) * i, 2, 3 * s, Math.floor(i / (9 * s)) % 2 ? '#2A2430' : '#FFD84A'); R(g, cx - 4 * s, by - 5 * s, 13 * s, 13 * s, noon ? '#D8D0D8' : '#6A5A88');
      for (const k of [0, 1]) { const on = ring && Math.floor(t * 2.4) % 2 === k, a = cx + (-5 + k * 15) * s, b = ct + 34.5 * s; if (on) glow(g, a, b, 15 * s, '#FF3A3A', .24); disc(g, a, b, 4 * s, on ? '#FF5A50' : '#6A1A2A'); if (on) disc(g, a - 1, b - 1, 1.6 * s, '#FFE0D8'); }
      if (!noon) { glow(g, vx + vw / 2, vy + 28 * s, night ? 62 * s : 42 * s, '#E8F8FF', night ? .13 : .08); g.globalAlpha = night ? .16 : .07; trap(g, vy + vh, H, vx, vx + vw, vx - 8, vx + vw + 30 * s, '#FFFFFF'); g.globalAlpha = 1; if (night) for (let i = 0; i < 5; i++) R(g, vx + vw / 2 + Math.sin(t * 3 + i * 2) * 25 * s, vy + 16 * s + Math.cos(t * 4 + i) * 17 * s, 1, 1, '#FFFFFF'); }
      if (noon) for (let x = 0; x < W; x += 3) { g.globalAlpha = .16; R(g, x, hz + 6 + Math.sin(t * 3 + x * .3) * 2, 2, 7, '#FFFFFF'); } g.globalAlpha = 1;
    };
  };
  Scenes.add('crossingNoon', { title: '真夏の踏切と赤い自販機', when: ['summer-morning', 'summer-noon'], make: crossing('noon') });
  Scenes.add('crossingEvening', { title: '夕暮れの踏切と自販機', when: ['summer-evening'], make: crossing('evening') });
  Scenes.add('crossingNight', { title: '夜の踏切と自販機', when: ['summer-night', 'summer-midnight'], make: crossing('night') });
})();
