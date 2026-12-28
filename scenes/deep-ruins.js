// 海底の都
(() => {
  'use strict';
  const { BAYER, layer, R, mod, sky, disc, fall, flakes } = Scenes.kit;

  // 海底に眠る都と潜水艇
  function deepRuins() {
    return (W, H, r) => {
      const bg = layer(W, H), fl = Math.round(H * .82);
      sky(bg, W, 0, H, ['#3FC0D0', '#1F80B0', '#174F8C', '#0E2458']);
      const col = (g, x, y, w, h, c, d, broken) => { R(g, x, y, w, h, c); for (let i = 2; i < w; i += 3) R(g, x + i, y + 4, 1, h - 4, d); if (broken) for (let i = 0; i < w; i++) R(g, x + i, y - 2 - r() * 5, 1, 6, c); else { R(g, x - 2, y - 3, w + 4, 4, c); R(g, x - 2, y, w + 4, 1, d); } };
      for (let i = 0; i < 9; i++) { const w = 13 + r() * 13, h = H * (.13 + r() * .24), x = i * W / 8.5 - 7; R(bg, x, fl - h, w, h, '#1F5F94'); if (i % 3 === 1) disc(bg, x + w / 2, fl - h, w / 2, '#1F5F94'); else for (let k = 0; k < 8; k++) R(bg, x + k * w / 16, fl - h - k, w - k * w / 8, 1, '#1F5F94'); for (let k = 0; k < 3; k++) R(bg, x + w / 2 - 1, fl - h + 8 + k * 11, 3, 5, '#174878'); }
      const tx = W * .33, ty = fl - H * .25, tw = W * .47;   // 神殿
      for (let i = 0; i < 12; i++) R(bg, tx - 5 + i * tw / 25, ty - i, tw + 10 - i * tw / 12.5, 1, i < 2 ? '#4FA8B8' : '#2F7FA0'); R(bg, tx - 5, ty, tw + 10, 6, '#4FA8B8'); R(bg, tx, ty + 6, tw, H * .25, '#123A6E'); for (let i = 0; i < 5; i++) col(bg, tx + 2 + i * (tw - 11) / 4, ty + 9, 8, H * .25 - 9, '#3F94AC', '#2A7090', false); for (let i = 0; i < 3; i++) R(bg, tx - 5 - i * 4, fl - 3 + i * 3, tw + 10 + i * 8, 3, '#4FA8B8');
      disc(bg, tx + tw / 2, ty + 25, 5, '#FFF1B8'); bg.globalAlpha = .2; disc(bg, tx + tw / 2, ty + 25, 16, '#FFF1B8'); bg.globalAlpha = 1;
      for (let y = fl; y < H; y++) for (let x = 0; x < W; x++) if (y > fl + 5 + Math.sin(x * .06) * 4) R(bg, x, y, 1, 1, (y - fl) / (H - fl) + (BAYER[(y & 3) * 4 + (x & 3)] - .5) * .5 < .3 + Math.sin(x * .11) * .1 ? '#3A7898' : '#22507E');
      const f = layer(W, H); col(f, 5, H * .55, 15, H * .5, '#1C3F70', '#12305A', true); col(f, W - 27, H * .7, 17, H * .4, '#1C3F70', '#12305A', true);
      for (const [x, c, d] of [[34, '#E8608A', '#A83A70'], [W * .6, '#FFA05A', '#C8603F'], [W * .83, '#A878E0', '#6A48A8']]) for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * .3, l = 9 + r() * 9; for (let k = 0; k < l; k++) R(f, x + Math.cos(a) * k, H - 6 + Math.sin(a) * k, 3, 2, k > l * .6 ? c : d); disc(f, x + Math.cos(a) * l, H - 6 + Math.sin(a) * l, 2, c); }
      const weed = Array.from({ length: 15 }, () => [r() * W, 15 + r() * 30, r() * 6]), fish = Array.from({ length: 34 }, () => [r() * 44, r() * 26, r() * 6]), bub = flakes(24, W, H, r, -13, 0, 4);
      return (g, t) => {
        g.drawImage(bg.canvas, 0, 0);
        g.globalAlpha = .09; for (let i = 0; i < 6; i++) { const x = W * (i / 5) + Math.sin(t * .3 + i) * 9; for (let y = 0; y < fl; y += 1) R(g, x - y * .3, y, 7 + y * .09, 1, '#E8FFF6'); } g.globalAlpha = 1;
        for (const [a, b, p] of fish) { const q = t * 6, x = mod(q + a, W * 1.5) - W * .25, y = H * .23 + b + Math.sin(t * .9 + a * .1) * 6; R(g, x, y, 4, 2, '#FFD978'); R(g, x - 2, y + (Math.sin(t * 9 + p) > 0 ? -1 : 0), 2, 3, '#E8A040'); }
        const mx = W * .13 + Math.sin(t * .15) * 6, my = H * .3 + Math.sin(t * .4) * 5;   // 大きなエイ
        for (let i = -24; i <= 24; i++) { const k = 1 - Math.abs(i) / 24, y = my + Math.sin(t * 1.7) * (1 - k) * 9; R(g, mx + i, y - k * 9, 1, k * 13 + 1, k > .6 ? '#1E4F86' : '#163C70'); } for (let i = 0; i < 26; i++) R(g, mx + Math.sin(i * .2 + t) * 1.5, my + 4 + i, 1, 1, '#163C70');
        const x = W * .71 + Math.sin(t * .22) * 13, y = H * .42 + Math.sin(t * .7) * 4;   // 潜水艇
        g.globalAlpha = .17; for (let i = 0; i < 74; i++) R(g, x - 17 - i, y + i * .38 - i * .17, 1, 3 + i * .37, '#FFF6C8'); g.globalAlpha = 1;
        for (let i = -17; i <= 17; i++) { const h = Math.sqrt(1 - (i / 17.8) ** 2) * 9; R(g, x + i, y - h, 1, h * 2, '#FFC23F'); R(g, x + i, y + h * .3, 1, h * .7, '#D8862A'); } R(g, x - 5, y - 14, 11, 6, '#FFC23F'); R(g, x + 1, y - 19, 2, 6, '#D8862A'); R(g, x - 2, y - 20, 4, 2, '#D8862A');
        for (const a of [-9, 0, 9]) { disc(g, x + a, y - 1, 3.2, '#8A4A3A'); disc(g, x + a, y - 1, 2.2, '#C8F4FF'); } const s = Math.abs(Math.sin(t * 9)) * 6; R(g, x + 18, y - s, 2, s * 2 + 1, '#8A4A3A'); R(g, x - 19, y - 1, 3, 4, '#FFF6C8');
        for (const [a, l, p] of weed) for (let k = 0; k < l; k++) R(g, a + Math.sin(t * 1.1 + p + k * .12) * k * .13, H - k, 2, 1, k > l * .6 ? '#5FC898' : '#2A7A78');
        g.drawImage(f.canvas, 0, 0); g.globalAlpha = .7; fall(bub, W, H, t, (a, b, p) => { R(g, a, b, p.z > .6 ? 3 : 2, p.z > .6 ? 3 : 2, '#A8ECF4'); R(g, a, b, 1, 1, '#FFFFFF'); }); g.globalAlpha = 1;
      };
    };
  }

  Scenes.add('deepRuins', { title: '海底の都', when: ['all-morning', 'all-noon'], make: deepRuins() });
})();
