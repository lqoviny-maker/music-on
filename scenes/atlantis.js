// アトランティスの古代都市（昼・夜）
(() => {
  'use strict';
  const { layer, R, sky, disc, glow, mod, line, ell, trap, flakes, fall, roofTri, bush } = Scenes.kit;

  const atlantis = (mode) => (W, H, r) => {
    const bg = layer(W, H), night = mode === 'night', s = Math.min(W / 187, H / 253), gy = Math.round(H * .8);
    sky(bg, W, 0, H, night ? ['#0E2A6A', '#0C1E58', '#0A1444', '#142A5A'] : ['#7AF0F0', '#35C0E0', '#1F88C8', '#1A5CA4', '#2A78A8']);
    const tone = night ? [['#142C62', '#1A3670'], ['#1E4078', '#2A5490'], ['#3A6494', '#5A88B0', '#8AB8CC']] : [['#2A80B8', '#348CC0'], ['#4AA0C4', '#6AB8CC'], ['#B8C8A8', '#E0E0BC', '#FFF6D8']];
    const lights = [];
    // 遠くの塔と水道橋
    const tower = (x, base, w, h, c, cap, dome) => { R(bg, x - w / 2, base - h, w, h, c[0]); R(bg, x - w / 2, base - h, w * .4, h, c[1]); R(bg, x - w / 2 - 2, base - h, w + 4, 3, c[1]); if (dome) { ell(bg, x, base - h, w * .45, w * .5, cap); R(bg, x, base - h - w * .5 - 6, 1, 7, cap); } else roofTri(bg, x, base - h - w * .8, w + 4, w * .8, cap); for (let y = base - h + 8; y < base - 8; y += 9) if (r() > .3) lights.push([x + (r() - .5) * w * .4, y]); };
    for (let i = 0; i < 9; i++) tower(W * (i * .125 + r() * .03), gy, (10 + r() * 8) * s, H * (.2 + r() * .26), tone[0], tone[0][1], i % 2);
    const ay = H * .56; for (let x = -4; x < W; x += 22 * s) { R(bg, x, ay, 5 * s, gy - ay, tone[1][0]); for (let i = 0; i < 17 * s; i++) R(bg, x + 5 * s + i, ay, 1, 5 * s + (1 - Math.sin((i + .5) / (17 * s) * Math.PI)) * 8 * s, tone[1][0]); } R(bg, 0, ay - 4 * s, W, 5 * s, tone[1][1]);
    for (const [k, h, d] of [[.1, .4, 1], [.28, .3, 0], [.74, .33, 0], [.91, .43, 1]]) tower(W * k, gy, 20 * s, H * h, tone[1], night ? '#C8A050' : '#F0C860', d);
    // 中央の神殿
    const [sh, mid, hi] = tone[2], cx = W * .5, w = 106 * s, top = H * .47, base = H * .74, gold = night ? '#E0B050' : '#FFD060';
    ell(bg, cx, top - 15 * s, 25 * s, 25 * s, night ? '#A87838' : '#E0A840'); ell(bg, cx - 4 * s, top - 18 * s, 18 * s, 19 * s, gold); ell(bg, cx - 9 * s, top - 25 * s, 6 * s, 7 * s, '#FFF0B0'); R(bg, cx - 1, top - 52 * s, 3, 14 * s, gold);
    roofTri(bg, cx, top - 20 * s, w + 14 * s, 20 * s, mid); roofTri(bg, cx, top - 14 * s, w - 16 * s, 13 * s, sh); disc(bg, cx, top - 6 * s, 4 * s, gold); R(bg, cx - w / 2 - 6 * s, top, w + 12 * s, 7 * s, hi); R(bg, cx - w / 2 - 4 * s, top + 7 * s, w + 8 * s, 2, sh);
    R(bg, cx - w / 2, top + 9 * s, w, base - top - 9 * s, night ? '#14285A' : '#3A6A8A'); R(bg, cx - 9 * s, top + 18 * s, 18 * s, base - top - 18 * s, night ? '#0A1840' : '#1F4A70');
    for (let i = 0; i < 8; i++) { const x = cx - w / 2 + i * (w - 8 * s) / 7; R(bg, x, top + 9 * s, 8 * s, base - top - 9 * s, mid); R(bg, x, top + 9 * s, 2 * s, base - top, hi); R(bg, x + 6 * s, top + 9 * s, 2 * s, base - top - 9 * s, sh); R(bg, x - 1, top + 9 * s, 8 * s + 2, 3 * s, hi); }
    for (let i = 0; i < 6; i++) { const q = w + (12 + i * 11) * s, y = base + i * 4 * s; R(bg, cx - q / 2, y, q, 4 * s, i % 2 ? mid : hi); R(bg, cx - q / 2, y + 3 * s, q, 1, sh); }
    for (let i = lights.length - 1; i >= 0; i--) if (Math.abs(lights[i][0] - cx) < w / 2 + 16 * s && lights[i][1] > top - 42 * s) lights.splice(i, 1);   // 神殿に隠れる明かり
    // 海底と折れた柱・サンゴ
    const fy = Math.round(base + 23 * s); sky(bg, W, fy, H, night ? ['#2A4A74', '#14284E'] : ['#E0D8A8', '#8AB0A0', '#4A8A98']); for (let i = 0; i < 60; i++) R(bg, r() * W, fy + r() * (H - fy), 2 + r() * 4, 1, night ? '#3A5E88' : '#F4ECC0');
    trap(bg, fy, H, cx - 16 * s, cx + 16 * s, cx - 44 * s, cx + 44 * s, night ? '#3A5E88' : '#F4E8C0'); for (let i = 0; i < 6; i++) { const y = fy + (H - fy) * (i / 6) ** 1.5; R(bg, cx - 44 * s, y, 88 * s, 1, night ? '#2A4A74' : '#C8C8A0'); }
    const col = (x, y, h) => { R(bg, x - 9 * s, y - h, 18 * s, h, mid); for (let i = 0; i < 4; i++) R(bg, x - 9 * s + i * 5 * s, y - h, 2 * s, h, i < 2 ? hi : sh); R(bg, x - 12 * s, y - 5 * s, 24 * s, 6 * s, mid); for (let i = 0; i < 9; i++) R(bg, x - 9 * s + i * 2 * s, y - h - r() * 5 * s, 2 * s, 6 * s, mid); };
    col(W * .1, H * .95, H * .3); col(W * .93, H * .97, H * .2);
    const coral = [['#A83A6A', '#E0607A', '#FF9A8A'], ['#6A3AA8', '#9A60E0', '#D0A0FF'], ['#B8602A', '#F09040', '#FFD070']]; for (let i = 0; i < 9; i++) { const x = i < 5 ? W * (.0 + i * .065) : W * (.72 + (i - 5) * .085); bush(bg, r, x, H * (.96 + r() * .04), 13 * s, 17 * s, 4 * s, coral[i % 3], 8); }
    const bub = flakes(24, W, H, r, -16, 0, 4), sch = Array.from({ length: 22 }, () => [r() * 44, r() * 22, r() * 6]), weeds = Array.from({ length: 14 }, (_, i) => [i < 7 ? r() * W * .27 : W * (.75 + r() * .25), (14 + r() * 26) * s, r() * 6]);
    const jelly = Array.from({ length: 6 }, (_, i) => [r() * W, H * (.08 + r() * .42), (4 + r() * 5) * s, r() * 6]);
    return (g, t) => {
      g.drawImage(bg.canvas, 0, 0);
      if (!night) for (let i = 0; i < 6; i++) { g.globalAlpha = .07 + .05 * Math.sin(t * .6 + i * 1.7); const x = W * (.02 + i * .19) + Math.sin(t * .2 + i) * 8; trap(g, 0, H * .85, x, x + 9, x - 40, x + 4, '#FFFFFF'); }
      g.globalAlpha = 1;
      for (const [x, y] of lights) { if (night) glow(g, x, y + 1, 4, '#7AF0E0', .12); g.globalAlpha = night ? .7 + .3 * Math.sin(t + x) : .35; R(g, x, y, 2, 3, night ? '#A8FFF0' : '#E8FFF8'); } g.globalAlpha = 1;
      const p = .8 + .2 * Math.sin(t * 1.6); glow(g, cx, base - 14 * s, 20 * s, '#6AFFE8', (night ? .34 : .2) * p); for (let i = 0; i < 9; i++) R(g, cx - Math.min(i, 8 - i) * .8 * s, base - (22 - i * 1.8) * s, Math.min(i, 8 - i) * 1.6 * s + 1, 2 * s, i < 4 ? '#E8FFFC' : '#5AE8E0');
      for (const [x, h, q] of weeds) for (let i = 0; i < h; i += 2) R(g, x + Math.sin(t * .9 + q + i * .12) * i * .14, H - 4 - i, 2, 2, i % 6 ? '#2F9A7A' : '#6AD0A0');
      const fx = mod(t * 9, W + 90) - 60; for (const [x, y, q] of sch) { const a = fx + x, b = H * .33 + y + Math.sin(t * 1.6 + q) * 3; R(g, a, b, 4, 2, night ? '#8AB8E8' : '#FFE07A'); R(g, a - 2, b + (Math.sin(t * 9 + q) > 0 ? 0 : 1), 2, 1, night ? '#5A88C0' : '#F0A840'); }
      // エイ
      const mx = W + 40 - mod(t * 7 + W * .45, W + 90), my = H * .16 + Math.sin(t * .4) * 8, fw = Math.sin(t * 1.7), mc = night ? '#2A5088' : '#24608E'; for (let i = -19; i <= 19; i++) { const a = Math.abs(i); R(g, mx + i * s, my + (a * .12 + fw * a * a * .02) * s, 2, Math.max(1, (12 - a * .58) * s), mc); if (a < 12) R(g, mx + i * s, my + (a * .12 + fw * a * a * .02) * s, 2, 1, night ? '#5A88C0' : '#5AA0C8'); } line(g, mx + 4 * s, my + 8 * s, mx + 26 * s, my + (17 + fw * 3) * s, mc);
      if (night) for (const [x0, y0, z, q] of jelly) { const x = x0 + Math.sin(t * .3 + q) * 8, y = y0 + Math.sin(t * .5 + q) * 7, o = 1 + Math.sin(t * 2 + q) * .12; glow(g, x, y, z * 2.6, '#C88CFF', .16); g.globalAlpha = .85; for (let i = 0; i < z; i++) R(g, x - Math.sqrt(1 - ((z - i) / (z + 1)) ** 2) * z * o, y - z + i, Math.sqrt(1 - ((z - i) / (z + 1)) ** 2) * z * o * 2, 1, i < z * .4 ? '#F4D8FF' : '#C89CFF'); for (let k = -2; k <= 2; k++) for (let i = 0; i < z * 2; i += 2) R(g, x + k * z * .4 + Math.sin(t * 2 + i * .5 + k) * 1.4, y + i, 1, 2, '#D8B0FF'); g.globalAlpha = 1; }
      g.globalAlpha = .6; fall(bub, W, H, t, (x, y, q) => { R(g, x, y, q.z > .6 ? 2 : 1, q.z > .6 ? 2 : 1, '#E8FFFF'); }); g.globalAlpha = 1;
    };
  };
  Scenes.add('atlantisDay', { title: 'アトランティスの古代都市', when: ['all-morning', 'all-noon', 'summer-noon'], make: atlantis('day') });
  Scenes.add('atlantisNight', { title: '夜のアトランティス', when: ['all-night', 'all-midnight', 'summer-midnight'], make: atlantis('night') });
})();
