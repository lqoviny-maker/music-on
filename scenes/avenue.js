// 川沿いの桜並木・夕暮れの桜・夜桜とちょうちん・銀杏並木・紅葉の川
(() => {
  'use strict';
  const { layer, R, sky, disc, puff, stars, fall, flakes } = Scenes.kit;

  function avenue(look) {
    const L = {
      sakuraDay: { sky: ['#6FBDF0', '#A8DCF6', '#E3F5FB'], leaf: ['#D9759F', '#F29CBE', '#FFC3DA', '#FFE6F0'], trunk: '#6B4454', river: ['#8FD0E8', '#5BA3CC'], bank: ['#5FA35C', '#8CCB6B'], petal: ['#FFC3DA', '#FFE6F0'] },
      sakuraEve: { sky: ['#7A5AA8', '#E48AA5', '#FFCBA0'], leaf: ['#A8527F', '#D9759F', '#FFA8B8', '#FFDCC8'], trunk: '#4A2F4E', river: ['#F0A0A8', '#8466A8'], bank: ['#4F6B62', '#7F8F68'], petal: ['#FFC3DA', '#FFE6D8'] },
      sakuraNight: { sky: ['#0C1036', '#1C1D55', '#40306F'], leaf: ['#7A3F78', '#B65C93', '#EE8DB6', '#FFD0E0'], trunk: '#23183A', river: ['#38346F', '#15173F'], bank: ['#1E3340', '#2F4A48'], petal: ['#FFC3DA', '#EE8DB6'], lantern: true },
      ginkgo: { sky: ['#4E9FE0', '#8FCBF0', '#DDF0F5'], leaf: ['#B87A18', '#E0A420', '#FFCB3A', '#FFEB8A'], trunk: '#5A4238', river: ['#8CC0D8', '#5088B0'], bank: ['#C79A3A', '#E8C050'], petal: ['#FFCB3A', '#FFEB8A'] },
      maple: { sky: ['#8FA8D8', '#D8C8DC', '#FFE3C2'], leaf: ['#8E2430', '#C83C30', '#EE6A38', '#FFA552'], trunk: '#432C30', river: ['#B8B8D0', '#6F80A8'], bank: ['#9A5A38', '#C88045'], petal: ['#EE6A38', '#C83C30', '#FFA552'] }
    }[look];
    return (W, H, r) => {
      const bg = layer(W, H), hz = Math.round(H * .54), cx = W * .5;
      sky(bg, W, 0, hz, L.sky);
      if (L.lantern) { stars(bg, W, H * .3, 40, r); disc(bg, W * .5, H * .15, 9, '#FFF1B8'); }
      const fuji = H * .2, fw = W * .42;   // 遠くの山
      for (let y = 0; y < fuji; y++) { const w = 7 + (y / fuji) ** 1.35 * fw; R(bg, cx - w, hz - fuji + y, w * 2, 1, y < fuji * .3 + Math.sin(y * 9) ? '#F4F8FF' : L.lantern ? '#2C2C66' : '#7F97C4'); }
      for (let x = 0; x < W; x++) if (Math.abs(x - cx) < fw) for (let y = 0; y < 4; y++) R(bg, x, hz - fuji * .7 + (Math.sin(x * .9) + 1) * 3 + y, Math.abs(x - cx) < 9 + fw * .19 ? 1 : 0, 1, L.lantern ? '#2C2C66' : '#7F97C4');
      sky(bg, W, hz, H, L.river);
      for (let y = hz; y < H; y++) { const k = (y - hz) / (H - hz), w = 7 + k * W * .36; for (const s of [0, 1]) { const x = s ? cx + w : 0; R(bg, x, y, s ? W : cx - w, 1, L.bank[0]); R(bg, s ? x : cx - w - 2 - k * 3, y, 2 + k * 3, 1, L.bank[1]); } }
      const petal = (g, x, y) => R(g, x, y, 1, 1, L.petal[0]);
      for (let i = 0; i < 240; i++) petal(bg, r() * W, hz + 6 + r() * (H - hz));
      const lamps = [];
      for (let i = 0; i < 6; i++) {   // 奥から手前へ木を並べる
        const k = .16 + (i / 5) ** 1.5 * .84;
        for (const s of [-1, 1]) {
          const x = cx + s * (12 + k * W * .5), y = hz + k * (H - hz) * .74, h = H * .4 * k + 7, tw = Math.max(1, 9 * k);
          for (let q = 0; q < h; q++) R(bg, x - tw / 2 - s * (q / h) ** 2 * 9 * k, y - q, tw * (1 - q / h * .45), 1, L.trunk);
          const n = Math.round(12 + k * 16), P = [];
          for (let j = 0; j < n; j++) P.push([x - s * 11 * k + (r() - .5) * W * .56 * k, y - h - (r() - .35) * H * .27 * k, 4 + k * 11 * (.6 + r() * .6)]);
          P.sort((a, b) => a[1] - b[1]);
          for (const p of P) puff(bg, p[0], p[1], Math.round(p[2]), L.leaf);
          if (L.lantern) lamps.push([x - s * 16 * k, y - h * .5, Math.max(2, 6 * k), i]);
        }
      }
      if (L.lantern) lamps.forEach(([x, y, s]) => { R(bg, x - 1, y - s * 3, 1, s * 2, L.trunk); });
      const ps = flakes(48, W, H, r, 13, 9, 14), wave = Array.from({ length: 30 }, () => [r(), r(), r() * 9]);
      return (g, t) => {
        g.drawImage(bg.canvas, 0, 0);
        for (const [a, b, p] of wave) { const k = b * b, y = hz + 4 + k * (H - hz - 6), w = 7 + k * W * .34; if (Math.sin(t * 1.4 + p) > .1) R(g, cx - w + 3 + a * w * 1.6, y, 3 + k * 9, 1, '#FFFFFF'); }
        for (const [x, y, s, i] of lamps) { g.globalAlpha = .22 + .05 * Math.sin(t * 2 + i); disc(g, x, y, s * 2.3, '#FFB04D'); g.globalAlpha = 1; R(g, x - s * .6, y - s, s * 1.3, s * 2, '#FF7A55'); R(g, x - s * .3, y - s * .6, s * .7, s * 1.2, '#FFE3A0'); }
        fall(ps, W, H, t, (x, y, p) => R(g, x, y, Math.sin(t * 4 + p.p) > 0 ? 3 : 2, Math.sin(t * 4 + p.p) > 0 ? 2 : 3, L.petal[Math.floor(p.z * L.petal.length)]));
      };
    };
  }

  Scenes.add('sakuraDay', { title: '川沿いの桜並木', when: ['spring-morning', 'spring-noon'], make: avenue('sakuraDay') });
  Scenes.add('sakuraEvening', { title: '夕暮れの桜', when: ['spring-evening'], make: avenue('sakuraEve') });
  Scenes.add('sakuraNight', { title: '夜桜とちょうちん', when: ['spring-night', 'spring-midnight'], make: avenue('sakuraNight') });
  Scenes.add('ginkgo', { title: '銀杏並木', when: ['autumn-noon'], make: avenue('ginkgo') });
  Scenes.add('maple', { title: '紅葉の川', when: ['autumn-morning', 'autumn-noon'], make: avenue('maple') });
})();
