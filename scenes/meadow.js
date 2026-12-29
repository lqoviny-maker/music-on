// 雄大な野原と夕焼け（四季）
(() => {
  'use strict';
  const { layer, R, sky, disc, mod, line, ell, bush, flakes, fall, person } = Scenes.kit;
  const SET = {
    spring: { sky: ['#5A5AB8', '#B07AC0', '#FF9AA0', '#FFD0A0', '#FFF0C0'], cl: ['#9A70B0', '#E090B0', '#FFC0B0', '#FFE8D0'], hill: ['#8A78A8', '#6A9A78', '#5AA060'], grass: ['#3A7A50', '#5AA858', '#9AD468'], flower: ['#FFFFFF', '#FFB0D0', '#FFE070'], tree: ['#B0609A', '#F09AC0', '#FFD8E4'] },
    summer: { sky: ['#2A3A98', '#8A4AA0', '#F0607A', '#FF9A50', '#FFE080'], cl: ['#7A3A8A', '#D05078', '#FF8A60', '#FFD080'], hill: ['#6A4A88', '#3A6A68', '#2F7A54'], grass: ['#1F5A44', '#3A8A4A', '#8AC850'], flower: ['#FFF0A0', '#FF8A5A'], tree: ['#1F4A44', '#2F7A50', '#7AB850'] },
    autumn: { sky: ['#3A2A70', '#8A3A70', '#E0583A', '#FF9A3A', '#FFD870'], cl: ['#6A2A60', '#B84050', '#F07A40', '#FFC060'], hill: ['#6A3A68', '#8A5048', '#A86A38'], grass: ['#8A4A2A', '#D08A30', '#FFD060'], flower: ['#FFF0C0', '#F0603A'], tree: ['#8A2A2A', '#D0502A', '#FF9A40'] },
    winter: { sky: ['#3A4488', '#7A6AA8', '#D88AA8', '#FFB898', '#FFE4C0'], cl: ['#7A6AA0', '#B88AB0', '#F0B0B0', '#FFE0D0'], hill: ['#8A88B8', '#A8A4CC', '#C8BCDC'], grass: ['#9A94C8', '#D8C8E4', '#FFF0F0'], flower: [], tree: ['#7A78B0', '#D0C8E8', '#FFFFFF'] }
  };
  const meadow = (season) => (W, H, r) => {
    const P = SET[season], bg = layer(W, H), s = Math.min(W / 187, H / 253), hz = Math.round(H * .56), sx = W * .34, sy = hz - 9 * s, wi = season === 'winter';
    sky(bg, W, 0, hz + 6, P.sky); for (const [q, a] of [[70, .09], [48, .12], [31, .18]]) { bg.globalAlpha = a; disc(bg, sx, sy, q * s, '#FFF6C0'); } bg.globalAlpha = 1; disc(bg, sx, sy, 19 * s, '#FFFBE0');
    // たなびく雲：下側が夕日で光る
    for (let i = 0; i < 15; i++) { const y = H * (.04 + r() * .4), x = r() * W, n = 6 + r() * 8 | 0, big = 1 - y / hz; for (let j = 0; j < n; j++) { const a = x + (j - n / 2) * 11 * s, b = y + Math.sin(j * 1.3 + i) * 2, w = (9 + r() * 8) * s, h = (2 + big * 5 * Math.sin((j + .5) / n * Math.PI)) * s; ell(bg, a, b - 1, w, h, P.cl[big > .5 ? 0 : 1]); ell(bg, a, b + h * .35, w * .9, h * .6, P.cl[2]); ell(bg, a - 2, b + h * .75, w * .7, Math.max(1, h * .28), P.cl[3]); } }
    // かさなる丘
    for (let k = 0; k < 3; k++) for (let x = 0; x < W; x++) { const y = hz + (k * 13 - 10 + Math.sin(x * (.021 + k * .006) + k * 2.2) * (9 - k)) * s; R(bg, x, y, 1, H, P.hill[k]); R(bg, x, y, 1, 1.4, k ? P.grass[2] : P.cl[3]); if (k && (x * 7 % 11) < 3) R(bg, x, y - 2 * s, 1, 3 * s, P.hill[k]); }
    const gy = (x) => hz + (28 + Math.sin(x * .016 + 2.4) * 12) * s; for (let x = 0; x < W; x++) { const y = gy(x); R(bg, x, y, 1, H, P.grass[0]); }
    const gr = layer(W, H); for (let j = 0; j < 19; j++) { const k = j / 18, y0 = 28 * s + k * k * (H - hz - 28 * s); for (let x = 0; x < W; x += 1) if (r() > .3 - k * .1) { const y = gy(x) + y0 - 28 * s + r() * 5, lit = 1 - Math.min(1, Math.abs(x - sx) / (W * .62) + k * .5), c = P.grass[r() < .25 + lit * .65 ? (r() < lit * .8 ? 2 : 1) : 0]; R(gr, x, y, 1, wi ? 1.6 : 2 + k * 9 * r() * s, c); } } bg.drawImage(gr.canvas, 0, 0);
    // 小道
    for (let y = gy(W * .6); y < H; y++) { const k = (y - gy(W * .6)) / (H - gy(W * .6)), x = W * (.62 - Math.sin(k * 3.3) * .13 + k * .02), w = (1.5 + k * k * 36) * s; R(bg, x - w / 2, y, w, 1, wi ? '#B8B0D8' : { spring: '#D8B890', summer: '#B88A68', autumn: '#C88850' }[season]); R(bg, x - w / 2, y, w * .3, 1, wi ? '#D8CCE8' : '#F0D0A0'); }
    // 大きな木
    const tx = W * .8, tb = gy(tx) + 9 * s; for (let i = 0; i < 46 * s; i++) { const w = (8 + 9 * (1 - i / (46 * s)) ** 4) * s; R(bg, tx - w / 2, tb - i, w, 1, '#4A2A3A'); R(bg, tx - w / 2, tb - i, 2, 1, '#C07850'); } for (const [a, b] of [[-24, -62], [22, -66], [-6, -80]]) line(bg, tx, tb - 38 * s, tx + a * s, tb + b * s, '#4A2A3A', 3 * s); bush(bg, r, tx, tb - 46 * s, 66 * s, 40 * s, 12 * s, P.tree, wi ? 13 : 30); if (!wi) for (let i = 0; i < 25; i++) R(bg, tx + (r() - .65) * 62 * s, tb - (42 + r() * 48) * s, 2, 1, P.cl[3]);
    bg.globalAlpha = .35; ell(bg, tx + 24 * s, tb + 4 * s, 34 * s, 4 * s, '#2A1C48'); bg.globalAlpha = 1;
    const px = W * .53, py = gy(px) + 17 * s; const blades = Array.from({ length: wi ? 34 : 210 }, () => { const k = r() ** .6; return [r() * W, H * .74 + k * H * .3, (7 + k * 22) * s, r() * 3 | 0, r() * 6, r()]; }).sort((a, b) => a[1] - b[1]);
    const sus = season === 'autumn', fk = season === 'spring' ? flakes(24, W, H, r, 7, 9, 9) : wi ? flakes(46, W, H, r, 11, 4, 8) : sus ? flakes(16, W, H, r, 10, 13, 9) : flakes(16, W, H * .5, r, -4, 3, 9);
    return (g, t) => {
      g.drawImage(bg.canvas, 0, 0);
      if (!wi) for (let i = 0; i < 90; i++) { const x = mod(i * 47, W), y = gy(x) + (i * 13 % 60) * s, a = Math.sin(t * 1.4 - x * .05 + y * .04); if (a > .55) R(g, x, y, 4, 1, P.grass[2]); }
      person(g, px, py, wi ? '#E0504A' : '#F4F0F4', '#3A2438', 0); R(g, px + 5, py - 6, 1, 6, '#5A3A4A'); for (let i = 0; i < 4; i++) { R(g, px + 5 + i, py - 6, 1, 1, '#5A3A4A'); } const dg = ['k......', 'kk....k', 'kkkkkk.', '.kkkkk.', '.k...k.']; Scenes.kit.sprite(g, px + 7, py - 5, dg, { k: '#C8803A' }, true);
      for (let i = 0; i < 9; i++) { const x = mod(t * 5 + i * 11, W + 90) - 40, y = H * .24 - Math.abs(i - 4) * -5 * s + Math.sin(t * .7 + i) * 2, f = Math.sin(t * 5 + i) * 2; line(g, x - 3, y - f, x, y, '#3A2448'); line(g, x, y, x + 3, y - f, '#3A2448'); }
      for (const [x, y, h, c, p, z] of blades) { const b = Math.sin(t * 1.3 - x * .035 + p * .25) * h * .16 + h * .08; for (let i = 0; i < h; i++) { const u = i / h; R(g, x + b * u * u, y - i, u < .5 && h > 14 ? 2 : 1, 1, u > .7 ? P.grass[2] : P.grass[c === 0 ? 0 : 1]); } if (sus && z > .45) for (let i = 0; i < 9 * s; i++) R(g, x + b + i * .5 + b * i * .05, y - h - i + i * i * .04, 2 + (i % 2), 1.4, i % 3 ? '#FFF0C8' : '#F0C890'); else if (P.flower.length && z > .74) { const f = P.flower[c % P.flower.length], a = x + b, q = y - h; R(g, a - 1, q, 4, 2, f); R(g, a, q - 1, 2, 4, f); R(g, a, q, 2, 2, f === '#FFE070' ? '#F0903A' : '#FFD040'); } }
      fall(fk, W, H, t, (x, y, q) => { if (season === 'summer') { g.globalAlpha = .5 + .5 * Math.sin(t * 2 + q.p); R(g, x, y + H * .5, 1, 1, '#FFF6A0'); g.globalAlpha = 1; } else R(g, x, y, q.z > .5 ? 2 : 1, wi && q.z > .5 ? 2 : 1, wi ? '#FFFFFF' : sus ? '#FF8A3A' : '#FFD8E8'); });
    };
  };
  Scenes.add('meadowSpring', { title: '春の野原と夕焼け', when: ['spring-evening'], make: meadow('spring') });
  Scenes.add('meadowSummer', { title: '夏の野原と夕焼け', when: ['summer-evening'], make: meadow('summer') });
  Scenes.add('meadowAutumn', { title: '秋の野原と夕焼け', when: ['autumn-evening'], make: meadow('autumn') });
  Scenes.add('meadowWinter', { title: '雪原と夕焼け', when: ['winter-evening'], make: meadow('winter') });
})();
