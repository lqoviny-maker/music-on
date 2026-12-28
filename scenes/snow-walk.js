// 雪道の柴犬と小学生・雪の帰り道・街灯と雪の散歩
(() => {
  'use strict';
  const { layer, R, mod, sky, sprite, stars, fall, flakes } = Scenes.kit;

  const KID = ['...yyyyy...', '..yyyyyyy..', '.yyyyyyyyy.', '..hhhsss...', '..hhsssks..', '..hhsssss..', '...rrrrr...', '.RRbbbbb...', 'RRRbbbbbb..', 'RRRbbbbbbb.', 'RRRbbbbb.g.', 'RRRbbbbb...', '.RRbbbbb...', '...nnnnn...', '...nnnnn...'];
  const LEGS = [['...nn.nn...', '..kk...kk..', '..www..www.'], ['....nnn....', '....kkk....', '....wwww...'], ['...nn.nn...', '...kk.kk...', '...www.www.'], ['....nnn....', '....kkk....', '....wwww...']];
  const DOG = ['.oo.........o.o...', 'owwo........ooo...', 'o.oo.......ooooo..', '..oo.......okoko..', '..oooooooooooowwwk', '..ooooooooooowwww.', '..oooooooooorrwo..', '..owwooooooowww...', '...wwwwwwwwwww....'];
  const PAWS = [['..oo.o...o.oo.....', '..o...o.o...o.....', '.ww..ww.ww..ww....'], ['...oo.....oo......', '...oo.....oo......', '...ww.....ww......'], ['..o.oo..oo..o.....', '..o..o.o...oo.....', '..ww.wwww..ww.....'], ['...oo.....oo......', '...oo.....oo......', '...ww.....ww......']];
  function snowWalk(look) {
    const night = look === 'night', L = {
      day: { sky: ['#8FB4D6', '#B9D2E6', '#E3EDF3'], far: '#A8BFD4', roof: '#F4F9FD', wall: ['#8C7B8E', '#A58C82', '#7889A3'], ground: ['#F7FBFE', '#DCE8F2', '#B9CDE0'], win: '#5E7290', pole: '#5C647C' },
      evening: { sky: ['#54478C', '#B8688F', '#FFB58A'], far: '#8B6596', roof: '#FFE3D6', wall: ['#5D4A78', '#74506F', '#4C4A7C'], ground: ['#FFE6DB', '#E6BFCB', '#AD8DB6'], win: '#FFD978', pole: '#3F3565' },
      night: { sky: ['#0E1233', '#1D2454', '#36407C'], far: '#27305F', roof: '#A9B8E0', wall: ['#2A2C57', '#352F56', '#232B50'], ground: ['#B4C3E8', '#8494C6', '#56659C'], win: '#FFD978', pole: '#191B3C' }
    }[look];
    return (W, H, r) => {
      const bg = layer(W, H), gy = Math.round(H * .74), TW = W * 2;
      sky(bg, W, 0, gy, L.sky);
      if (night) stars(bg, W, H * .3, 30, r);
      for (let x = 0; x < W; x++) R(bg, x, gy - H * .22 - Math.sin(x / 26) * 9 - Math.sin(x / 9) * 3, 1, H * .3, L.far);
      const town = layer(TW, H);
      for (let x = 0, i = 0; x < TW - 30; i++) {
        const w = 38 + r() * 26, h = 30 + r() * 22, y = gy - h, wall = L.wall[i % 3];
        R(town, x, y, w, h, wall);
        for (let k = 0; k < 9; k++) R(town, x - 4 + k * 1.6, y - k, w + 8 - k * 3.2, 1, k < 1 ? L.ground[2] : L.roof);
        for (let a = x + 6; a < x + w - 11; a += 15) { const lit = L.win === '#FFD978' ? r() < .7 : false; R(town, a, y + 8, 9, 9, L.pole); R(town, a + 1, y + 9, 7, 7, lit ? L.win : '#5E7290'); R(town, a + 4, y + 9, 1, 7, L.pole); R(town, a - 1, y + 17, 11, 2, L.roof); }
        R(town, x + w * .4, gy - 15, 9, 15, L.pole);
        x += w + 5 + r() * 14;
      }
      for (let x = 0; x < TW; x += 5) { R(town, x, gy - 9, 4, 9, L.wall[2]); R(town, x, gy - 11, 5, 3, L.roof); }
      const poles = layer(TW, H);
      for (let i = 0; i < 2; i++) {
        const x = 40 + i * W, y = H * .2;
        R(poles, x, y, 4, gy - y + 5, L.pole); R(poles, x - 9, y + 6, 22, 2, L.pole); R(poles, x - 9, y + 4, 22, 2, L.roof); R(poles, x - 6, y + 14, 16, 2, L.pole); R(poles, x + 5, y + 18, 6, 9, L.pole);
        for (const b of [6, 14]) for (let k = 0; k < W; k++) R(poles, mod(x + k, TW), y + b + Math.sin(k / W * Math.PI) * 12, 1, 1, L.pole);
        if (night) { R(poles, x + 4, y + 34, 9, 2, L.pole); R(poles, x + 10, y + 36, 5, 2, '#FFF1B8'); }
      }
      const ground = layer(TW, H);
      sky(ground, TW, gy, H, [L.ground[1], L.ground[0], L.ground[0], L.ground[2]]);
      for (let i = 0; i < 90; i++) R(ground, r() * TW, gy + 6 + r() * (H - gy), 4 + r() * 12, 1, L.ground[1 + (r() < .4)]);
      const far = flakes(50, W, H, r, 14, -5), near = flakes(26, W, H, r, 30, -12);
      const loop = (g, c, x) => { const o = -Math.round(mod(x, TW)); g.drawImage(c.canvas, o, 0); g.drawImage(c.canvas, o + TW, 0); };
      const kid = { y: '#FFD23F', h: '#3A2A34', s: '#FFD9B8', k: '#2E2A5E', r: '#FFFDF6', R: '#E0314F', b: '#3C6FD0', g: '#FFFDF6', n: '#2E3A6B', w: '#8A4B32' };
      const dog = { o: '#D98840', w: '#FFF6E6', k: '#2E2A34', r: '#E0314F' };
      return (g, t) => {
        g.drawImage(bg.canvas, 0, 0);
        fall(far, W, H, t, (x, y) => R(g, x, y, 1, 1, '#FFFFFF'));
        loop(g, town, t * 11); loop(g, ground, t * 18); loop(g, poles, t * 18);
        if (night) for (let i = 0; i < 2; i++) {   // 街灯の光
          const x = mod(40 + i * W - t * 18 + 60, TW) - 60 + 12, y = H * .2 + 38;
          g.globalAlpha = .13; for (let k = 0; k < gy - y + 14; k += 2) R(g, x - k * .42, y + k, k * .84 + 4, 2, '#FFE9A0'); g.globalAlpha = 1;
        }
        const f = Math.floor(t * 5) % 4, y = Math.round(H * .885), bob = f % 2, x = Math.round(W * .3), big = 2;
        g.save(); g.translate(x, y); g.scale(big, big);
        g.globalAlpha = .25; R(g, 0, 1, 11, 1, '#2E2A5E'); R(g, 21, 1, 14, 1, '#2E2A5E'); g.globalAlpha = 1;
        sprite(g, 0, -17 - bob, KID, kid); sprite(g, 0, -2, LEGS[f], kid);
        for (let i = 0; i < 23; i++) R(g, 9 + i, -7 + Math.sin(i / 22 * Math.PI) * 3 - bob + i / 22 * 2, 1, 1, '#E0314F');   // リード
        sprite(g, 20, -11 - (1 - bob), DOG, dog); sprite(g, 20, -2, PAWS[f], dog);
        g.restore();
        fall(near, W, H, t, (a, b) => R(g, a, b, 2, 2, '#FFFFFF'));
      };
    };
  }

  Scenes.add('snowDay', { title: '雪道の柴犬と小学生', when: ['winter-morning', 'winter-noon'], make: snowWalk('day') });
  Scenes.add('snowEvening', { title: '雪の帰り道', when: ['winter-evening'], make: snowWalk('evening') });
  Scenes.add('snowNight', { title: '街灯と雪の散歩', when: ['winter-night', 'winter-midnight'], make: snowWalk('night') });
})();
