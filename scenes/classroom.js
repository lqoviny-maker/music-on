// 放課後の教室
(() => {
  'use strict';
  const { layer, R, mod, sky, disc, fall, flakes } = Scenes.kit;

  // 放課後の教室。風でカーテンがふくらむ
  function classroom() {
    return (W, H, r) => {
      const bg = layer(W, H), fl = Math.round(H * .66), x0 = W * .3, y0 = H * .15, y1 = H * .52;
      sky(bg, W, 0, H * .56, ['#7A6AC0', '#F08A98', '#FFC98A', '#FFE9B8']); disc(bg, W * .66, H * .42, 13, '#FFF9DC');
      for (let x = 0; x < W; x++) R(bg, x, H * .47 - Math.abs(Math.sin(x * .05)) * 7, 1, 40, '#9A6A98'); for (let i = 0; i < 12; i++) { const h = 6 + r() * 16; R(bg, x0 + i * 13, H * .52 - h, 9, h, '#7A5088'); }
      const f = layer(W, H); sky(f, W, 0, fl, ['#C89078', '#E8B08A']); f.clearRect(x0, y0, W, y1 - y0);
      for (let k = 0; k < 4; k++) R(f, x0 + k * W * .23, y0, 4, y1 - y0, '#6E4A52'); R(f, x0, y0 - 4, W, 5, '#6E4A52'); R(f, x0, y1, W, 6, '#8A5A55'); R(f, x0, y0 + 22, W, 2, '#6E4A52');
      R(f, 0, H * .17, W * .22, H * .28, '#6E4A3E'); R(f, 0, H * .18, W * .21, H * .26, '#2F5A4C'); R(f, 5, H * .25, 21, 1, '#A8D0B8'); R(f, 5, H * .29, 14, 1, '#A8D0B8'); R(f, 9, H * .33, 19, 1, '#A8D0B8');
      R(f, W * .225, H * .09, 11, 11, '#FFF6E6'); R(f, W * .225 + 5, H * .09 + 2, 1, 4, '#4A3040'); R(f, W * .225 + 5, H * .09 + 5, 3, 1, '#4A3040');
      sky(f, W, fl, H, ['#B8704E', '#8A4E44']); for (let i = -8; i < 9; i++) for (let y = fl; y < H; y++) { const k = (y - fl) / (H - fl); R(f, W * .45 + i * (16 + k * 24), y, 1, 1, '#7A4440'); }
      for (let k = 0; k < 3; k++) for (let y = fl; y < H; y++) { const q = (y - fl) / (H - fl), a = x0 + k * W * .23 + 6 - q * 50, w = W * .19 + q * 13; f.globalAlpha = .34; R(f, a, y, w, 1, '#FFD890'); } f.globalAlpha = 1;
      const desk = (x, y, s) => { const w = 30 * s, d = 8 * s; R(f, x + 2, y + d, 2 * s, 19 * s, '#5A4458'); R(f, x + w - 4, y + d, 2 * s, 19 * s, '#5A4458'); R(f, x, y, w, d, '#E8A868'); R(f, x, y, w, 2, '#FFD8A0'); R(f, x, y + d - 1, w, 3 * s, '#9A5E48'); R(f, x + 6 * s, y + 13 * s, w - 12 * s, 9 * s, '#C07A54'); };
      for (const [row, s] of [[0, .72], [1, .98], [2, 1.35]]) for (let c = 0; c < 4; c++) desk(W * .04 + c * W * .27 * (.8 + s * .28) - row * 13, fl + 2 + [0, 17, 44][row], s);
      R(f, W * .33, fl + 11, 13, 7, '#4A6AB0'); R(f, W * .33 + 1, fl + 9, 11, 2, '#FFF6E6'); R(f, W * .69, fl + 40, 9, 3, '#FF7A8E'); R(f, W * .7, fl + 38, 11, 2, '#FFF6E6');   // 本
      const dust = flakes(34, W, H * .8, r, -2, 2, 12), pl = Array.from({ length: 5 }, () => [r() * 9, r() * .2]);
      return (g, t) => {
        g.drawImage(bg.canvas, 0, 0);
        for (let i = 0; i < 5; i++) { const x = mod(W * .5 + i * 11 + t * 4, W * 1.3) - W * .1, y = H * .27 + Math.abs(i - 2) * 4, u = Math.sin(t * 7 + i) > 0 ? 1 : 0; R(g, x, y, 1, 1, '#5A3A68'); R(g, x - 2, y - u, 2, 1, '#5A3A68'); R(g, x + 1, y - u, 2, 1, '#5A3A68'); }
        g.drawImage(f.canvas, 0, 0);
        for (const [cx, w] of [[x0 + 2, 27], [x0 + W * .46, 25]]) for (let i = 0; i < w; i++) for (let y = Math.round(y0); y < y1 + 11; y++) {   // カーテン
          const k = (y - y0) / (y1 - y0), puffed = Math.sin(k * 2.6) * (7 + Math.sin(t * .9 + cx) * 7), x = cx + i * (1 + puffed / 40) - puffed * .5 + Math.sin(t * 1.4 + k * 3) * k * 3, fold = Math.sin(i * .75 + k * 1.5 + t * .5); g.globalAlpha = .9; R(g, x, y, 2, 1, fold > .35 ? '#FFFDF2' : fold > -.4 ? '#FFE8D0' : '#E8B8A8'); }
        g.globalAlpha = .8; fall(dust, W, H * .8, t, (x, y, p) => { if (Math.sin(t + p.p) > 0) R(g, x, y, 1, 1, '#FFF6D0'); }); g.globalAlpha = 1;
      };
    };
  }

  Scenes.add('classroom', { title: '放課後の教室', when: ['all-evening'], make: classroom() });
})();
