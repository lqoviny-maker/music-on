// 森の古い図書館
(() => {
  'use strict';
  const { layer, R, sky, puff, fall, flakes, person, bush, GREEN } = Scenes.kit;

  function forestLibrary() { return (W, H, r) => {
    const bg = layer(W, H), fl = Math.round(H * .8); sky(bg, W, 0, fl, ['#2F2A3E', '#4A3A44', '#5E4A44']);
    const B = ['#C8505A', '#E8A84A', '#4F8FA8', '#6FA868', '#8A6AB0', '#E8D8B8', '#B86A48'];
    const shelf = (x, w) => { R(bg, x, 0, w, fl, '#4A3030'); for (let y = 5; y < fl - 6; y += 19) { R(bg, x + 3, y, w - 6, 16, '#241A28'); for (let a = x + 4; a < x + w - 6;) { const bw = 2 + Math.floor(r() * 3), h = 9 + r() * 6; if (r() < .88) { R(bg, a, y + 16 - h, bw, h, B[Math.floor(r() * 7)]); R(bg, a, y + 19 - h, bw, 1, '#FFF1D0'); } a += bw + (r() < .1 ? 3 : 0); } R(bg, x, y + 16, w, 3, '#7A5040'); } };
    shelf(0, W * .27); shelf(W * .73, W * .28);
    const wx = W * .34, ww = W * .32; for (let y = 0; y < H * .5; y++) { const w = y < 26 ? Math.sqrt(Math.max(0, 676 - (26 - y) ** 2)) / 26 * ww / 2 : ww / 2; R(bg, wx + ww / 2 - w, H * .08 + y, w * 2, 1, y % 23 < 1 ? '#4A3030' : '#C8E8B8'); } for (let i = 0; i < 26; i++) puff(bg, wx + 5 + r() * (ww - 10), H * (.28 + r() * .28), 4 + Math.round(r() * 4), ['#6FAE78', '#98CC8A', '#C8E8A8']); for (const k of [.33, .66]) R(bg, wx + ww * k, H * .1, 2, H * .48, '#4A3030');
    sky(bg, W, fl, H, ['#7A5444', '#4A3038']); for (let y = fl + 4; y < H; y += 8) R(bg, 0, y, W, 1, '#3E2A34');
    const tx = W * .3; for (let y = 0; y < fl + 6; y++) { const w = 5 + Math.sin(y * .06) * 1.6 + (y / fl) ** 5 * 13; R(bg, tx - w + Math.sin(y * .035) * 5, y, w * 2, 1, '#5A4238'); R(bg, tx - w + Math.sin(y * .035) * 5, y, 3, 1, '#86684E'); } bush(bg, r, tx, 26, 104, 32, 12, GREEN, 26);
    const lx = W * .82; R(bg, lx - 9, fl - 62, 2, 66, '#B8804E'); R(bg, lx + 5, fl - 62, 2, 66, '#B8804E'); for (let y = 0; y < 60; y += 8) R(bg, lx - 9, fl - 56 + y, 15, 2, '#D89A5E');
    person(bg, W * .58, H * .9, '#E8E0D0', '#6A4A3A'); R(bg, W * .58 + 2, H * .9 - 9, 6, 4, '#C8505A'); for (const [a, n] of [[.44, 4], [.68, 6]]) for (let i = 0; i < n; i++) R(bg, W * a + (i % 2) * 2, H * .9 - i * 4, 15, 3, B[(i * 3 + n) % 7]);
    const d = flakes(30, W, H, r, 5, -2, 9), leaf = flakes(6, W, H, r, 10, 3, 14);
    return (g, t) => { g.drawImage(bg.canvas, 0, 0); g.globalAlpha = .11 + .02 * Math.sin(t); for (let y = Math.round(H * .1); y < H; y++) R(g, W * .36 + (y - H * .1) * .34, y, W * .24 + y * .1, 1, '#FFFBD0'); g.globalAlpha = 1; fall(d, W, H, t, (x, y, p) => { if (Math.sin(t + p.p) > 0) R(g, x, y, 1, 1, '#FFFBD0'); }); fall(leaf, W, H, t, (x, y) => R(g, x, y, 3, 2, '#A8DC78')); };
  }; }

  Scenes.add('forestLibrary', { title: '森の古い図書館', when: ['all-morning', 'all-noon'], make: forestLibrary() });
})();
