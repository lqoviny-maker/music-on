// 朝の海と入道雲・青空と巨大な入道雲・夕焼けの入道雲
(() => {
  'use strict';
  const { layer, R, mod, sky, puff } = Scenes.kit;

  function cumulus(look) {
    const L = {
      morning: { sky: ['#6FB6E8', '#A9DCF2', '#FFE9C9', '#FFD3B0'], cloud: ['#C99BB5', '#E9B9C0', '#FFDCC8', '#FFF3DE', '#FFFDF6'], sea: ['#7FC4D8', '#3F8FB8'], glint: '#FFF3DE', hill: ['#2F6B57', '#4A9468', '#7BC27A'] },
      noon: { sky: ['#0F5FC9', '#1F86E5', '#46B2F5', '#9FE2FF'], cloud: ['#6F9BCB', '#A3C8E8', '#D5ECFA', '#F6FCFF', '#FFFFFF'], sea: ['#2FA5D8', '#0F62A8'], glint: '#E8FBFF', hill: ['#1F6B45', '#3E9B4F', '#8AD05A'] },
      evening: { sky: ['#3B2F78', '#8E4B9A', '#F0708A', '#FFB765'], cloud: ['#5A3F86', '#94508F', '#E0707F', '#FFA873', '#FFE2A0'], sea: ['#D9708A', '#4B3A80'], glint: '#FFE2A0', hill: ['#231B4A', '#33265F', '#4B3576'] }
    }[look];
    return (W, H, r) => {
      const bg = layer(W, H), sea = Math.round(H * .74);
      sky(bg, W, 0, sea, L.sky);
      const cw = W + 60, cloud = layer(cw, H), cx = cw * .56;
      const P = [];
      for (let i = 0; i < 70; i++) {   // 下は広く、上へ細く積み上がる
        const k = i / 70, spread = (1 - k) ** .7 * W * .46 + 9, y = sea - 6 - k * H * .56;
        P.push([cx + (r() - .5) * 2 * spread * (.55 + r() * .45), y + (r() - .5) * 12, 8 + (1 - k) * 9 + r() * 9]);
      }
      for (let i = 0; i < 7; i++) P.push([cx + (r() - .5) * W * .5, sea - H * .58 + r() * 9, 10 + r() * 9]);   // 上のかなとこ
      P.sort((a, b) => a[1] - b[1]);
      for (const p of P) puff(cloud, p[0], p[1], Math.round(p[2]), L.cloud);
      for (let i = 0; i < 16; i++) puff(cloud, r() * cw, sea - 2 + r() * 4, 4 + Math.round(r() * 5), L.cloud);
      const front = layer(W, H);
      sky(front, W, sea, Math.round(H * .9), L.sea);
      R(front, 0, sea, W, 1, L.glint);
      for (let x = 0; x < W; x++) {
        const y = H * .9 - Math.sin(x / W * 3 + .3) * H * .055;
        for (let Y = Math.round(y); Y < H; Y++) R(front, x, Y, 1, 1, L.hill[Y < y + 2 ? 2 : (Y - y) / 16 + (r() - .5) * .8 > .8 ? 0 : 1]);
        if (r() < .5) R(front, x, y - 1 - r() * 3, 1, 3, L.hill[2]);
      }
      const px = Math.round(W * .82), py = H * .52;   // 電柱
      R(front, px, py, 3, H * .4, L.hill[0]); R(front, px - 7, py + 5, 17, 2, L.hill[0]); R(front, px - 5, py + 12, 13, 2, L.hill[0]);
      for (const [a, b] of [[-7, 5], [9, 5], [-5, 12]]) for (let x = 0; x < px + a; x++) R(front, x, py + b + Math.sin(x / (px + a) * Math.PI) * 9 - 1, 1, 1, L.hill[0]);
      const glints = Array.from({ length: 40 }, () => [r() * W, sea + 3 + r() * (H * .13), r() * 9]);
      return (g, t) => {
        g.drawImage(bg.canvas, 0, 0);
        g.drawImage(cloud.canvas, -30 + Math.round(Math.sin(t / 40) * 28), 0);
        const x = W + 40 - mod(t * 5, W + 180), y = H * .13 + x * .05;   // ひこうき雲
        for (let i = 6; i < 70; i++) if (i < 45 || i % 2) R(g, x + i, y + i * .05, 1, i < 34 ? 2 : 1, '#FFFFFF');
        R(g, x, y, 6, 2, '#FFFFFF'); R(g, x + 2, y - 2, 2, 5, '#E3ECF5');
        g.drawImage(front.canvas, 0, 0);
        for (const [a, b, p] of glints) if (Math.sin(t * 2 + p) > .2) R(g, a, b, 3 + (p % 3), 1, L.glint);
      };
    };
  }

  Scenes.add('cloudMorning', { title: '朝の海と入道雲', when: ['summer-morning'], make: cumulus('morning') });
  Scenes.add('cloudNoon', { title: '青空と巨大な入道雲', when: ['summer-noon', 'spring-noon'], make: cumulus('noon') });
  Scenes.add('cloudEvening', { title: '夕焼けの入道雲', when: ['summer-evening'], make: cumulus('evening') });
})();
