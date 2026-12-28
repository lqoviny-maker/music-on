// 海辺の無人駅
(() => {
  'use strict';
  const { layer, R, mod, sky, disc, sprite, bush } = Scenes.kit;

  function seaStation() { return (W, H, r) => {
    const bg = layer(W, H), sea = Math.round(H * .46); sky(bg, W, 0, sea, ['#2F8FE0', '#7AC8F4', '#D8F2F8']); bush(bg, r, W * .2, sea - 9, 90, 24, 11, ['#A8D0EC', '#D8EEF8', '#FFFFFF'], 16); bush(bg, r, W * .84, sea - 3, 60, 11, 7, ['#A8D0EC', '#D8EEF8', '#FFFFFF'], 11); sky(bg, W, sea, H * .72, ['#4FC0D8', '#1F88C0']); R(bg, W * .56, sea - 3, 34, 4, '#5A9A88'); R(bg, W * .6, sea - 6, 17, 4, '#5A9A88');
    R(bg, 0, H * .7, W, H, '#A89C98'); R(bg, 0, H * .7, W, 5, '#7A6A68'); for (let x = 0; x < W; x += 9) R(bg, x, H * .72, 5, 5, '#6A4A44'); R(bg, 0, H * .705, W, 2, '#C8D0DC'); R(bg, 0, H * .735, W, 2, '#C8D0DC'); R(bg, 0, H * .77, W, H, '#C8BCB0'); R(bg, 0, H * .77, W, 3, '#F0E8DC'); R(bg, 0, H * .81, W, 3, '#FFD23F'); for (let i = 0; i < 24; i++) R(bg, r() * W, H * (.84 + r() * .15), 7, 1, '#A89A94');
    for (const x of [W * .08, W * .62]) R(bg, x, H * .24, 4, H * .62, '#F4F0E8'); for (let i = 0; i < 10; i++) R(bg, -2, H * .2 + i, W * .72 + i * .7, 1, i < 3 ? '#5AA0B8' : '#3A7890'); R(bg, 0, H * .2 + 10, W * .74, 2, '#2A5A70');
    R(bg, W * .19, H * .8, 58, 4, '#4A8FC0'); R(bg, W * .19, H * .73, 58, 3, '#4A8FC0'); for (const x of [2, 28, 53]) R(bg, W * .19 + x, H * .73, 2, H * .15, '#2A5A80'); R(bg, W * .26, H * .765, 9, 8, '#D8705A'); R(bg, W * .26 + 2, H * .755, 5, 2, '#8A4A44'); sprite(bg, W * .35, H * .76, ['k..k....', 'kkkk....', 'kwkw...k', 'kkkkkk.k', '.kkkkkkk', '.k.kk.k.'], { k: '#4A4458', w: '#FFE08A' });
    R(bg, W * .81, H * .5, 2, H * .37, '#8A98A8'); R(bg, W * .68, H * .5, 48, 16, '#FFFFFF'); R(bg, W * .68, H * .5 + 10, 48, 3, '#4A8FC0'); R(bg, W * .68 + 9, H * .5 + 4, 28, 3, '#3A4A68'); R(bg, W * .87, H * .72, 15, H * .17, '#E0604A'); R(bg, W * .87 + 2, H * .74, 11, 9, '#2A3A58'); for (let i = 0; i < 6; i++) R(bg, W * .87 + 3 + i % 3 * 3, H * .75 + Math.floor(i / 3) * 4, 2, 3, ['#FFD23F', '#35C8F5', '#4FD66E'][i % 3]);
    const gl = Array.from({ length: 44 }, () => [r() * W, sea + 2 + r() * (H * .24), r() * 9]);
    return (g, t) => { g.drawImage(bg.canvas, 0, 0); for (const [x, y, p] of gl) if (Math.sin(t * 1.8 + p) > .2 && !(x > W * .6 && x < W * .65)) R(g, x, y, 5, 1, '#D8F8FF'); const x = mod(t * 5, W + 40) - 20; R(g, x, sea + 5, 9, 2, '#FFFFFF'); for (let i = 0; i < 9; i++) R(g, x + 4, sea + 4 - i, i * .5, 1, '#FFFFFF'); const s = Math.sin(t * 2) * 2; R(g, W * .46, H * .25, 1, 8, '#6A7A88'); disc(g, W * .46 + s * .4, H * .25 + 10, 4, '#B8ECF4'); R(g, W * .46 + s * .7, H * .25 + 14, 1, 5, '#6A7A88'); R(g, W * .46 - 2 + s, H * .25 + 19, 5, 9, '#FFFDF6'); R(g, W * .46 - 1 + s, H * .25 + 21, 3, 1, '#FF7A8E'); for (let i = 0; i < 3; i++) { const a = mod(t * 9 + i * 21, W + 60) - 30, b = H * .32 + i * 5, u = Math.sin(t * 5 + i) > 0 ? 1 : 0; R(g, a, b, 2, 1, '#5A7A98'); R(g, a - 3, b - u, 3, 1, '#FFFFFF'); R(g, a + 2, b - u, 3, 1, '#FFFFFF'); } };
  }; }

  Scenes.add('seaStation', { title: '海辺の無人駅', when: ['all-morning', 'all-noon'], make: seaStation() });
})();
