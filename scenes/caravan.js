// 双子の月と隊商
(() => {
  'use strict';
  const { BAYER, layer, R, mod, sky, disc, sprite, stars, roofTri } = Scenes.kit;

  function caravan() { return (W, H, r) => {
    const bg = layer(W, H); sky(bg, W, 0, H * .7, ['#141A4A', '#3A2F78', '#9A5490', '#F0926E']); stars(bg, W, H * .45, 110, r); disc(bg, W * .7, H * .2, 17, '#FFE8C8'); disc(bg, W * .7 + 5, H * .2 + 4, 13, '#EBC8B0'); disc(bg, W * .7, H * .2, 5, '#FFF3DC'); disc(bg, W * .5, H * .31, 7, '#B8D8E8'); disc(bg, W * .5 + 3, H * .31 + 1, 5, '#88A8C8');
    for (const [x, w, h, d] of [[13, 9, 21, 1], [25, 15, 30, 1], [44, 6, 44, 0], [54, 19, 24, 1], [77, 6, 35, 0], [87, 11, 17, 1]]) { R(bg, x, H * .55 - h, w, h + 22, '#8A5088'); R(bg, x + w * .65, H * .55 - h, w * .35, h + 22, '#74427E'); if (d) disc(bg, x + w / 2, H * .55 - h, w / 2, '#8A5088'); else roofTri(bg, x + w / 2, H * .55 - h - 9, w + 4, 9, '#A85A80'); R(bg, x + w / 2, H * .55 - h - (d ? w / 2 + 4 : 11), 1, 4, '#FFD978'); for (let k = 0; k < 2; k++) R(bg, x + w / 2 - 1, H * .55 - h + 7 + k * 9, 2, 4, '#FFD08A'); }
    const dune = (y, a, f, p, c1, c2) => { for (let x = 0; x < W; x++) { const q = Math.sin(x / f + p), top = H * y - q * a; for (let Y = Math.round(top); Y < H; Y++) { const lit = Math.cos(x / f + p) * .42, k = (Y - top) / 60 + .12 + (BAYER[(Y & 3) * 4 + (x & 3)] - .5) * .4 - lit; R(bg, x, Y, 1, 1, k < .1 ? c1 : c2); } } };
    dune(.62, 11, 37, 1, '#D8806A', '#A85A74'); dune(.73, 15, 52, 3.2, '#F0A070', '#B0607A'); dune(.9, 13, 60, .4, '#FFC080', '#C87468');
    const CAMEL = ['...............oo.', '..............oooo', '.....oo...oo..ook.', '....oooo.oooo.oo..', '...ooooooooooooo..', '..oooooooooooooo..', '.ooooooooooooo....', '.o.ooooooooooo....'];
    return (g, t) => { g.drawImage(bg.canvas, 0, 0); for (let i = 0; i < 5; i++) { const x = mod(W * .9 - i * 33 + t * 3, W + 60) - 40, y = H * .77 - Math.sin((x + 9) / 52 + 3.2) * 9, f = Math.floor(t * 3 + i) % 2; sprite(g, x, y - 13, CAMEL, { o: '#4A2A50', k: '#4A2A50' }); for (const [a, b] of [[2, f], [5, 1 - f], [10, f], [13, 1 - f]]) R(g, x + a + b, y - 5, 1, 6, '#4A2A50'); if (i % 2 === 0) { R(g, x + 6, y - 15, 5, 6, ['#E8505A', '#35A8C8', '#FFD23F'][i / 2]); R(g, x + 7, y - 18, 3, 3, '#3A2040'); } else R(g, x + 5, y - 11, 7, 5, '#8A3A60'); }
      for (let i = 0; i < 26; i++) { g.globalAlpha = .4; R(g, mod(i * 41 + t * 22, W + 20) - 10, H * (.7 + (i * 7 % 28) / 100), 5, 1, '#FFE0B0'); } g.globalAlpha = 1; };
  }; }

  Scenes.add('caravan', { title: '双子の月と隊商', when: ['all-evening'], make: caravan() });
})();
