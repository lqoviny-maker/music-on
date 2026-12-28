// 空に浮かぶ村
(() => {
  'use strict';
  const { layer, R, mod, sky, puff } = Scenes.kit;

  // 空に浮かぶ島と風車の村
  function floatIsle() {
    return (W, H, r) => {
      const bg = layer(W, H), CL = ['#8FB8E0', '#C0DCF2', '#EAF6FC', '#FFFFFF'];
      sky(bg, W, 0, H, ['#1F7AC8', '#4FB0EA', '#A8E0F4', '#F4FBF2']);
      const isle = (w, d) => {
        const c = layer(w + 24, d + 64), cx = (w + 24) / 2, y0 = 58;
        for (let x = -w / 2; x < w / 2; x++) { const q = x / (w / 2), h = (1 - q * q) ** .8 * d * (.72 + .28 * Math.sin(x * .23) + .16 * Math.sin(x * .7)); for (let y = 0; y < h; y++) R(c, cx + x, y0 + y, 1, 1, y < 4 + Math.sin(x * .9) * 1.3 ? (y < 2 ? '#B8E070' : '#5FAE58') : Math.sin(x * .31 + y * .17) + Math.sin(y * .34) > .5 ? '#B08468' : (q > .15 ? '#5F4560' : '#86604F')); }
        return { c, cx, y0 };
      };
      const A = isle(Math.round(W * .66), H * .25), B = isle(48, 25), D = isle(32, 17), tree = (o, x, s) => { R(o.c, o.cx + x - 1, o.y0 - s, 2, s, '#6E4A44'); for (let i = 0; i < 5; i++) puff(o.c, o.cx + x + (r() - .5) * s, o.y0 - s - r() * s * .6, Math.round(s * .55), ['#2F7A54', '#4FA860', '#8AD070']); };
      const house = (o, x, w, roof) => { R(o.c, o.cx + x, o.y0 - 11, w, 12, '#FFF1DC'); R(o.c, o.cx + x + w * .7, o.y0 - 11, w * .3, 12, '#D8BFB0'); for (let i = 0; i < 7; i++) R(o.c, o.cx + x - 2 + i * w / 15, o.y0 - 12 - i, w + 4 - i * w / 7.5, 1, roof); R(o.c, o.cx + x + 3, o.y0 - 7, 3, 4, '#5A8AC0'); R(o.c, o.cx + x + w * .55, o.y0 - 7, 3, 8, '#7A4A44'); };
      tree(A, -55, 11); house(A, -44, 17, '#E0605A'); house(A, -23, 14, '#4F7AC0'); tree(A, 38, 13); tree(A, 51, 9); house(A, 22, 13, '#E8A040'); tree(B, -11, 8); house(B, 0, 13, '#E0605A'); tree(D, 2, 9);
      for (let y = 0; y < 34; y++) { const w = 5 + y * .14; R(A.c, A.cx + 7 - w, A.y0 - 34 + y, w * 2, 1, '#FFF6E6'); R(A.c, A.cx + 7 + w * .3, A.y0 - 34 + y, w * .7, 1, '#D8C4B8'); } for (let i = 0; i < 6; i++) R(A.c, A.cx + 1 + i, A.y0 - 35 - i, 12 - i * 2, 1, '#8A5A98'); R(A.c, A.cx + 5, A.y0 - 8, 5, 8, '#7A4A44');
      const clouds = [[.12, 9, 1.6], [.55, 7, 2.6], [.83, 15, 4.5]].map(([y, s, v]) => { const c = layer(90, 60); for (let i = 0; i < 13; i++) puff(c, 14 + r() * 60, 32 + (r() - .5) * 9, Math.round(s * (.6 + r() * .5)), CL); return [c, y, v, r() * W]; });
      const low = layer(W, H); for (let i = 0; i < 44; i++) puff(low, r() * W, H * .97 + r() * 9, 8 + Math.round(r() * 11), CL);
      return (g, t) => {
        g.drawImage(bg.canvas, 0, 0);
        for (const [c, y, v, p] of clouds.slice(0, 2)) g.drawImage(c.canvas, Math.round(mod(p + t * v, W + 100) - 90), Math.round(H * y - 20));
        const ya = Math.round(H * .4 + Math.sin(t * .5) * 3), yb = Math.round(H * .17 + Math.sin(t * .6 + 2) * 3), yd = Math.round(H * .69 + Math.sin(t * .7 + 4) * 3), ax = W * .5 - A.cx + 4;
        g.drawImage(B.c.canvas, Math.round(W * .08), yb - 45); g.drawImage(D.c.canvas, Math.round(W * .73), yd - 45);
        const wx = ax + A.cx + 47, wy = ya + A.y0 - 45;   // 滝
        g.drawImage(A.c.canvas, Math.round(ax), ya - 45);
        for (let y = 0; y < H * .42; y++) { g.globalAlpha = Math.max(0, .9 - y / (H * .45)); R(g, wx - y * .02, wy + 2 + y, 5 + y * .06, 1, mod(y - t * 40, 9) < 5 ? '#E8FAFF' : '#8FD8F0'); } g.globalAlpha = 1;
        const mx = ax + A.cx + 7, my = ya + A.y0 - 45 - 33;   // 風車の羽根
        for (let k = 0; k < 4; k++) { const a = t * .7 + k * Math.PI / 2; for (let d = 2; d < 25; d++) { R(g, mx + Math.cos(a) * d, my + Math.sin(a) * d, 1, 1, '#7A4A44'); if (d > 6) for (let e = 1; e < 6; e++) R(g, mx + Math.cos(a) * d - Math.sin(a) * e, my + Math.sin(a) * d + Math.cos(a) * e, 1, 1, d % 5 < 1 ? '#D8A878' : '#FFF9EC'); } } R(g, mx - 1, my - 1, 3, 3, '#5A3A44');
        const bx = W * .24 + Math.sin(t * .25) * 9, by = H * .69 + Math.sin(t * .6) * 4;   // 気球
        for (let y = -13; y < 14; y++) { const w = y < 4 ? Math.sqrt(Math.max(0, 169 - y * y)) : 12.4 - (y - 4) * .95; for (let x = -w; x < w; x++) R(g, bx + x, by + y, 1, 1, Math.floor((x / w + 1) * 2.5) % 2 ? '#FFFDF2' : (x > w * .4 ? '#D85A78' : '#FF8FA8')); } R(g, bx - 3, by + 14, 1, 6, '#7A4A44'); R(g, bx + 3, by + 14, 1, 6, '#7A4A44'); R(g, bx - 4, by + 19, 8, 6, '#A8704E');
        g.drawImage(low.canvas, 0, 0); { const [c, y, v, p] = clouds[2]; g.drawImage(c.canvas, Math.round(mod(p + t * v, W + 100) - 90), Math.round(H * y - 20)); }
      };
    };
  }

  Scenes.add('floatIsle', { title: '空に浮かぶ村', when: ['all-morning', 'all-noon'], make: floatIsle() });
})();
