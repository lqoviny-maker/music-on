// お祭りの夜
(() => {
  'use strict';
  const { layer, R, sky, disc, stars, roofTri, person, bush, chochin } = Scenes.kit;

  function festival() { return (W, H, r) => {
    const bg = layer(W, H), gy = Math.round(H * .8), cx = W * .5; sky(bg, W, 0, gy, ['#0C1038', '#2A2060', '#5A2F70', '#3A2450']); stars(bg, W, H * .3, 40, r); bush(bg, r, 14, H * .5, 80, 70, 17, ['#0E1A34', '#16284A', '#1E365A'], 24); bush(bg, r, W - 12, H * .5, 80, 70, 17, ['#0E1A34', '#16284A', '#1E365A'], 24);
    for (let i = 0; i < 26; i++) { const k = i / 26; R(bg, cx - 10 - k * 28, H * .47 + i * 2.6, 20 + k * 56, 3, i % 2 ? '#7A6A88' : '#5A4A70'); } R(bg, cx - 13, H * .4, 26, 16, '#3A2A40'); roofTri(bg, cx, H * .33, 44, 13, '#2A3050'); R(bg, cx - 4, H * .43, 8, 9, '#FFD978');
    for (const s of [-1, 1]) R(bg, cx + s * 31 - 3, H * .36, 6, H * .45, '#D8453A'); R(bg, cx - 45, H * .32, 90, 6, '#D8453A'); R(bg, cx - 48, H * .305, 96, 4, '#2A2030'); R(bg, cx - 37, H * .4, 74, 5, '#D8453A');
    sky(bg, W, gy, H, ['#7A4A58', '#4A2E48']);
    for (const [x, w, a, b, k] of [[-6, 58, '#E8505A', '#FFF1DC', 0], [W - 52, 58, '#3A7FC0', '#FFF1DC', 1]]) { R(bg, x + 3, H * .6, w - 6, gy - H * .6 + 8, '#5A3040'); R(bg, x + 3, H * .57, w - 6, 24, '#FFE09A'); for (let i = 0; i < w; i += 7) { R(bg, x + i, H * .51, 7, 14, (i / 7) % 2 ? a : b); disc(bg, x + i + 3, H * .51 + 14, 3, (i / 7) % 2 ? a : b); } R(bg, x, gy - 9, w, 5, '#C88A58'); for (let i = 0; i < 6; i++) k ? (disc(bg, x + 8 + i * 8, gy - 14, 3, ['#FF9CC4', '#FFFDF6', '#B5EEFF'][i % 3]), R(bg, x + 8 + i * 8, gy - 11, 1, 3, '#D8B088')) : (disc(bg, x + 8 + i * 8, gy - 12, 3, '#E0404A'), R(bg, x + 7 + i * 8, gy - 14, 1, 1, '#FFFFFF')); person(bg, x + w / 2, gy - 9, k ? '#FFFDF6' : '#4A6AA8'); R(bg, x, gy - 4, w, 12, k ? '#28507A' : '#A83A48'); }
    const folk = [[.36, '#5A8AD0', 0], [.44, '#FF8FA8', 1], [.63, '#FFFDF6', 2], [.7, '#8E5CF0', 3]];
    return (g, t) => { g.drawImage(bg.canvas, 0, 0); for (const y of [.14, .24]) for (let i = 0; i < 9; i++) { const x = (i + .5) * W / 9, Y = H * y + Math.sin((i + .5) / 9 * Math.PI) * 17; R(g, x - W / 9, Y - 6, W / 9 + 1, 1, '#1A1430'); chochin(g, x + Math.sin(t + i) * 1, Y + Math.sin(t * 1.2 + i) * .8, 5, i % 2 ? '#FF6B4A' : '#FFB04D'); }
      for (const [a, c, i] of folk) { const x = W * a + Math.sin(t * .3 + i * 2) * 5, y = H * .93 + i % 2 * 5; person(g, x, y, c, i === 1 ? '#5A3A3A' : '#2A2030', Math.sin(t * 5 + i)); R(g, x - 3, y - 7, 7, 2, ['#FFD23F', '#E0404A', '#35C8F5', '#FFD23F'][i]); } };
  }; }

  Scenes.add('festival', { title: 'お祭りの夜', when: ['summer-night'], make: festival() });
})();
