// 深夜の首都高
(() => {
  'use strict';
  const { TAU, layer, R, mod, sky, disc, stars } = Scenes.kit;

  function highway() {
    return (W, H, r) => {
      const bg = layer(W, H), hz = Math.round(H * .5), cx = W * .54;
      sky(bg, W, 0, hz, ['#070A22', '#131544', '#2B2466', '#5B3277']);
      stars(bg, W, hz * .5, 26, r);
      disc(bg, W * .2, H * .14, 7, '#FFF1B8'); disc(bg, W * .2 + 3, H * .14 - 2, 6, '#0B0E2C');
      const lights = [];
      for (const [n, c, w, hh] of [[16, '#1B1B4B', 13, .3], [13, '#121238', 17, .23]]) for (let i = 0; i < n; i++) {
        const x = i / n * (W + 20) - 10 + r() * 6, h = H * hh * (.35 + r() * .75), bw = w + r() * 9;
        R(bg, x, hz - h, bw, h, c);
        for (let a = x + 2; a < x + bw - 2; a += 3) for (let b = hz - h + 3; b < hz - 2; b += 4) if (r() < .42) R(bg, a, b, 1.6, 2, ['#FFD978', '#FFEFC0', '#8FD8FF', '#FF9CC4'][Math.floor(r() * r() * 4)]);
        if (h > H * .19) { R(bg, x + bw / 2, hz - h - 5, 1, 5, c); lights.push([x + bw / 2, hz - h - 6, r() * 3]); }
      }
      const tx = W * .75, th = H * .34;   // 東京タワー
      for (let y = 0; y < th; y++) {
        const w = 1 + (y / th) ** 2.3 * 17, Y = hz - th + y, c = Math.floor(y / 9) % 2 ? '#FFE3C2' : '#FF6B3D';
        if (y < th * .3) R(bg, tx - w / 2, Y, w + 1, 1, c);
        else { R(bg, tx - w, Y, 2.4, 1, c); R(bg, tx + w - 1, Y, 2.4, 1, c); if (y % 6 === 0) R(bg, tx - w, Y, w * 2, 1, '#FF8F4D'); const z = w * 2 * mod(y, 12) / 12; R(bg, tx - w + z, Y, 1, 1, '#FFB070'); R(bg, tx + w - z, Y, 1, 1, '#FFB070'); }
      }
      R(bg, tx - 5, hz - th * .5, 12, 4, '#FFF1B8'); R(bg, tx - 2, hz - th * .77, 6, 3, '#FFF1B8'); lights.push([tx, hz - th - 1, 0]);
      const car = layer(W, H), K = '#0A0A1C', D = '#1A1938';   // 車内
      for (let y = 0; y < H * .8; y++) { const e = Math.max(0, 15 - y * .13); R(car, 0, y, e, 1, K); R(car, W - e, y, e, 1, K); }
      R(car, 0, 0, W, 6, K); R(car, W * .4, 5, 38, 11, K); R(car, W * .4 + 2, 6, 34, 7, '#2A2C62'); R(car, W * .4 + 6, 9, 3, 2, '#FFF1B8'); R(car, W * .4 + 14, 9, 3, 2, '#FFF1B8');
      for (let x = 0; x < W; x++) { const y = H * .8 - Math.sin(x / W * Math.PI) * 7; R(car, x, y, 1, H, K); R(car, x, y, 1, 2, D); }
      const sx = W * .73, sy = H * 1.0;   // ハンドルと計器（右ハンドル）
      R(car, sx - 30, H * .815, 60, 19, '#11112B');
      for (const [a, c] of [[-15, '#35C8F5'], [15, '#FF9CC4']]) for (let k = 0; k < 26; k++) { const q = Math.PI * (.85 + k / 25 * 1.3); R(car, sx + a + Math.cos(q) * 9, H * .87 + Math.sin(q) * 8, 1, 1, c); }
      for (let q = 0; q < TAU; q += .008) for (let k = 0; k < 6; k++) R(car, sx + Math.cos(q) * (40 - k), sy + Math.sin(q) * (31 - k * .8), 1, 1, k < 1 ? '#34325E' : '#1D1B3A');
      R(car, sx - 36, sy - 3, 72, 9, '#1D1B3A');
      R(car, W * .22, H * .85, 44, 22, '#11112B'); R(car, W * .22 + 1, H * .85 + 1, 42, 20, '#1E2E5C');   // オーディオ画面
      return (g, t) => {
        g.drawImage(bg.canvas, 0, 0);
        for (const [x, y, p] of lights) if (mod(t + p, 2.4) < 1.2) R(g, x, y, 2, 2, '#FF3B4E');
        for (let y = hz; y < H * .82; y++) {   // 道路
          const k = (y - hz + 1) / (H * .82 - hz), z = 1 / k, w = W * .95 * k;
          R(g, 0, y, W, 1, '#0D0E2A'); R(g, cx - w, y, w * 2, 1, mod(z * 3 + t * 9, 6) < 3 ? '#23244A' : '#262850');
          const on = mod(z * 2.2 + t * 6, 2) < 1;
          if (on) { R(g, cx - w * .33, y, Math.max(1, 4 * k), 1, '#F4F1FF'); R(g, cx + w * .33, y, Math.max(1, 4 * k), 1, '#F4F1FF'); }
          R(g, cx - w * .97, y, Math.max(1, 3 * k), 1, '#FFD23F'); R(g, cx + w * .95, y, Math.max(1, 3 * k), 1, '#FFD23F');
          R(g, cx - w - 7 * k, y - 14 * k, Math.max(1, 6 * k), 14 * k + 1, '#3D3C6E'); R(g, cx + w, y - 14 * k, Math.max(1, 6 * k), 14 * k + 1, '#3D3C6E');
        }
        for (let i = 7; i >= 0; i--) {   // 流れる街灯
          const k = 1 / (1 + mod(i - t * 1.6, 8) * 1.5), y = hz + (H * .82 - hz) * k, h = H * .75 * k;
          for (const s of [-1, 1]) {
            const x = cx + s * W * 1.02 * k;
            R(g, x, y - h, Math.max(1, 3 * k), h, '#4A4980'); R(g, Math.min(x, x - s * 17 * k), y - h, 17 * k + 1, Math.max(1, 2 * k), '#4A4980');
            g.globalAlpha = .28; disc(g, x - s * 17 * k, y - h + 2 * k, 9 * k + 1, '#FFB04D'); g.globalAlpha = 1;
            R(g, x - s * 17 * k - 3 * k, y - h, Math.max(1, 7 * k), Math.max(1, 3 * k), '#FFE9A0');
          }
        }
        for (const [o, l, c] of [[0, -.02, '#C93A55'], [1.7, -.64, '#7A83C8']]) {   // 前を走る車
          const k = .2 + .05 * Math.sin(t * .4 + o), x = cx + W * .95 * k * l, y = hz + (H * .82 - hz) * k, w = 74 * k;
          R(g, x - w / 2, y - w * .52, w, w * .46, c); R(g, x - w * .36, y - w * .85, w * .72, w * .36, '#1A1A40'); R(g, x - w * .42, y - w * .1, w * .2, w * .14, K); R(g, x + w * .22, y - w * .1, w * .2, w * .14, K);
          g.globalAlpha = .35; disc(g, x - w * .38, y - w * .32, w * .17, '#FF3B4E'); disc(g, x + w * .38, y - w * .32, w * .17, '#FF3B4E'); g.globalAlpha = 1;
          R(g, x - w * .46, y - w * .38, w * .2, w * .12, '#FF5C68'); R(g, x + w * .26, y - w * .38, w * .2, w * .12, '#FF5C68');
        }
        g.drawImage(car.canvas, 0, 0);
        const q = -2.2 + Math.sin(t * .7) * .12;
        for (let k = 0; k < 7; k++) { R(g, sx - 15 + Math.cos(q) * k, H * .87 + Math.sin(q) * k, 1, 1, '#FFFDF6'); R(g, sx + 15 + Math.cos(q + .8) * k, H * .87 + Math.sin(q + .8) * k, 1, 1, '#FFFDF6'); }
        for (let i = 0; i < 9; i++) { const h = 3 + Math.abs(Math.sin(t * 3 + i * 1.7) + Math.sin(t * 5.1 + i)) * 6; R(g, W * .22 + 5 + i * 4, H * .85 + 19 - h, 3, h, ['#35C8F5', '#8E5CF0', '#FF3F8E'][i % 3]); }
      };
    };
  }

  Scenes.add('highway', { title: '深夜の首都高', when: ['all-midnight'], make: highway() });
})();
