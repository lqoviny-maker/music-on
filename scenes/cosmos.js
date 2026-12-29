// 満天の星と宇宙（青・すみれ色）
(() => {
  'use strict';
  const { layer, R, sky, disc, mod, glow, ell, person } = Scenes.kit;

  const cosmos = (mode) => (W, H, r) => {
    const v = mode === 'violet', bg = layer(W, H), s = Math.min(W / 187, H / 253), hz = Math.round(H * .72);
    sky(bg, W, 0, hz, v ? ['#0C0628', '#24104E', '#5A2480', '#B04A98', '#F0909A'] : ['#040618', '#0A1440', '#143078', '#2A68A8', '#7AC8D0']);
    // 天の川：ななめの帯に星を散らす
    const mw = v ? ['#5A2A88', '#8A3EA0', '#C860B0', '#FFA0C8', '#FFE8F0'] : ['#1A3A88', '#2A5AB0', '#5A7AD8', '#A8A0F0', '#F0F0FF'], gauss = () => (r() + r() + r() - 1.5) / 1.5;
    for (let i = 0; i < W * H * .16; i++) { const y = r() * hz, c = W * (.95 - y / hz * .85), q = gauss(), x = c + q * W * .34, d = Math.abs(q), dark = Math.sin(y * .06 + x * .05) + Math.sin(y * .13 - x * .04) > 1.05 && d < .35; if (!dark) { bg.globalAlpha = .6; R(bg, x, y, r() > .85 ? 2 : 1, 1, mw[Math.max(0, Math.min(4, Math.floor((1 - d * 1.5) * 3.4 + r() * 1.3)))]); } } bg.globalAlpha = 1;
    for (let i = 0; i < 260; i++) R(bg, r() * W, r() ** 1.3 * hz, 1, 1, ['#FFFFFF', '#B5EEFF', '#FFE8B8', '#C8B8FF'][r() * 4 | 0]);
    // 輪のある惑星
    const px = W * .25, py = H * .2, q = 21 * s, pc = v ? ['#FFE0A8', '#F0A878', '#C86A78', '#7A3A70'] : ['#FFD8C0', '#E89AA0', '#A860A0', '#54387E'];
    const ring = (front) => { for (let a = 0; a < 360; a += .7) { const c = Math.cos(a / 57.3), z = Math.sin(a / 57.3); if ((z > 0) !== front) continue; for (const k of [1.45, 1.55, 1.65, 1.85, 1.95]) { const x = c * q * k, y = z * q * k * .26; R(bg, px + x * .95 + y * .3, py + y - x * .3, 1, 1, k > 1.7 ? pc[1] : pc[0]); } } };
    ring(false); for (let y = -q; y <= q; y++) for (let x = -q; x <= q; x++) if (x * x + y * y <= q * q) { const l = (x * .7 + y * .7) / q + Math.sin((y + x * .3) * .7) * .22 + ((x + y) & 1) * .12; R(bg, px + x, py + y, 1, 1, pc[l < -.35 ? 0 : l < .2 ? 1 : l < .7 ? 2 : 3]); } ring(true); disc(bg, W * .47, H * .1, 4 * s, '#C8D8F0'); disc(bg, W * .47 + 1, H * .1 + 1, 3 * s, '#8A98C8');
    // 地平線の町明かりと山、鏡のような水面
    for (let x = 0; x < W; x++) { const h = (9 + Math.sin(x * .045) * 6 + Math.sin(x * .13) * 3) * s; R(bg, x, hz - h, 1, h, v ? '#2A1650' : '#0C1E48'); } for (let i = 0; i < 26; i++) R(bg, W * (.5 + r() * .5), hz - 2 - r() * 3, 1, 1, '#FFD88A');
    bg.save(); bg.translate(0, hz * 2); bg.scale(1, -1); bg.globalAlpha = .62; bg.drawImage(bg.canvas, 0, hz - (H - hz), W, H - hz, 0, hz - (H - hz), W, H - hz); bg.restore(); bg.globalAlpha = .3; R(bg, 0, hz, W, H - hz, v ? '#1A0A40' : '#04102E'); bg.globalAlpha = 1; R(bg, 0, hz, W, 1, v ? '#FFB8C0' : '#A8E8E8');
    const tw = Array.from({ length: 36 }, () => [r() * W, r() * hz * .9, r() * 9]);
    return (g, t) => {
      g.drawImage(bg.canvas, 0, 0);
      for (const [x, y, p] of tw) { const a = Math.sin(t * 1.8 + p); if (a > 0) { g.globalAlpha = a; R(g, x - 1, y, 3, 1, '#FFFFFF'); R(g, x, y - 1, 1, 3, '#FFFFFF'); if (a > .9) { R(g, x - 2, y, 5, 1, '#C8E8FF'); R(g, x, y - 2, 1, 5, '#C8E8FF'); } } } g.globalAlpha = 1;
      for (let k = 0; k < 2; k++) { const c = mod(t / 7 + k * .55, 1) * 7, n = Math.floor(t / 7 + k * .55); if (c < 1) { const x0 = W * mod(n * .37 + k * .5, .8) + W * .2, y0 = H * mod(n * .23, .25); for (let i = 0; i < 26; i++) { g.globalAlpha = Math.max(0, (1 - i / 26) * Math.sin(c * Math.PI)); const x = x0 - (c * 90 - i) * s, y = y0 + (c * 90 - i) * .55 * s; R(g, x, y, 2, 1, '#FFFFFF'); } } } g.globalAlpha = 1;
      const x = W * .64, y = hz + 15 * s; for (let i = 0; i < 4; i++) { const k = mod(t * .25 + i / 4, 1); g.globalAlpha = .4 * (1 - k); const w = 6 + k * 40; for (let a = 0; a < 60; a++) R(g, x + Math.cos(a / 9.55) * w, y + Math.sin(a / 9.55) * w * .18, 1, 1, '#E0F0FF'); }
      g.save(); g.translate(0, y * 2); g.scale(1, -1); g.globalAlpha = .4; person(g, x, y, '#E8A03A', '#1A1030'); g.restore(); g.globalAlpha = 1; person(g, x, y, '#FFC04A', '#1A1030'); R(g, x + 4, y - 9, 3, 1, '#FFD9B8'); glow(g, x + 8, y - 5, 9, '#FFD88A', .25); R(g, x + 7, y - 8, 3, 5, '#FFF1B8'); R(g, x + 7, y - 9, 3, 1, '#4A3A50');
    };
  };
  Scenes.add('cosmosBlue', { title: '満天の星と宇宙', when: ['all-midnight', 'winter-night', 'winter-midnight', 'autumn-midnight'], make: cosmos('blue') });
  Scenes.add('cosmosViolet', { title: 'すみれ色の宇宙', when: ['all-night', 'spring-night', 'summer-night'], make: cosmos('violet') });
})();
