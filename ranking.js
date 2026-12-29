// ランキング画面の見た目：1位は大看板、2位と3位は表彰台、4位からは横長の札
(() => {
  'use strict';
  const DIGITS = ['.###.|##.##|##.##|##.##|##.##|##.##|.###.', '..##.|.###.|####.|..##.|..##.|..##.|#####', '####.|...##|...##|.###.|##...|##...|#####', '####.|...##|...##|.###.|...##|...##|####.', '##.##|##.##|##.##|#####|...##|...##|...##', '#####|##...|####.|...##|...##|##.##|.###.', '.###.|##...|##...|####.|##.##|##.##|.###.', '#####|...##|..##.|..##.|.##..|.##..|.##..', '.###.|##.##|##.##|.###.|##.##|##.##|.###.', '.###.|##.##|##.##|.####|...##|...##|.###.'];
  const CROWN = 'y..y..y|yy.y.yy|yyyyyyy|ypycypy|yyyyyyy';
  const INK = { y: '#FFD23F', p: '#FF3F8E', c: '#35C8F5' };
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  // 文字で描いた形を、ふち付きのドット絵にする
  function pixels(rows, color) {
    const w = rows[0].length, h = rows.length, out = [], fill = [];
    rows.forEach((row, y) => [...row].forEach((c, x) => {
      if (c === '.') return;
      out.push(`<rect x="${x - .55}" y="${y - .55}" width="2.1" height="2.35"/>`);
      fill.push(`<rect x="${x}" y="${y}" width="1.03" height="1.03" fill="${color || INK[c]}"/>`);
    }));
    return `<svg viewBox="-1 -1 ${w + 2} ${h + 2.2}" shape-rendering="crispEdges" aria-hidden="true"><g fill="#2E2A5E">${out.join('')}</g>${fill.join('')}</svg>`;
  }
  function number(n, color) {
    const g = [...String(n)].map((d) => DIGITS[d].split('|')), e = el('span', 'rk__no');
    e.innerHTML = pixels(g[0].map((_, i) => g.map((d) => d[i]).join('.')), color);
    return e;
  }
  const crown = () => { const e = el('span', 'rk__crown'); e.innerHTML = pixels(CROWN.split('|')); return e; };
  const COLOR = ['#FFD23F', '#B5EEFF', '#FFB07A'];

  const canvas = el('canvas', 'rk__live');
  let live = null;   // 1位の絵だけ動かす
  const stop = () => live?.stop();

  // item: { rank, title, artist, count, scene（風景の名前）か photo（写真）, playing, onclick }
  function card(item, max) {
    const { rank } = item, li = el('li', `rk rk--${rank < 4 ? rank : 'n'}${item.playing ? ' is-now' : ''}`), b = el('button', 'rk__card');
    b.type = 'button';
    b.disabled = !item.onclick;
    b.onclick = item.onclick;
    b.setAttribute('aria-label', `${rank}位 ${item.title}${item.artist ? '、' + item.artist : ''}、${item.count}回${item.playing ? '、再生中' : ''}`);
    const art = el('span', 'rk__art');
    if (item.photo) art.style.backgroundImage = `url("${item.photo}")`;
    else if (rank === 1) art.append(canvas);
    else if (item.scene) art.style.backgroundImage = `url("${Scenes.thumb(item.scene)}")`;
    const place = el('span', 'rk__place'), text = el('span', 'rk__text'), count = el('span', 'rk__count');
    if (rank === 1) place.append(crown());
    place.append(number(rank, COLOR[rank - 1] || '#FFFDF6'), el('span', 'rk__i', '位'));
    count.append(el('b', '', item.count), '回');
    text.append(el('span', 'rk__title', item.title), el('span', 'rk__artist', item.playing ? '♪ 再生中' + (item.artist ? '・' + item.artist : '') : item.artist || ''));
    if (rank > 3) { const bar = el('span', 'rk__bar'); bar.style.setProperty('--w', `${Math.max(6, item.count / max * 100)}%`); text.append(bar); }
    b.append(art, place, text, count);
    li.append(b);
    return li;
  }
  function draw(list, items) {
    list.replaceChildren(...items.map((x) => card(x, items[0].count)));
    const first = items[0];
    if (!first || first.photo || !first.scene) return stop();
    live = live || Scenes.player(canvas);
    live.show(first.scene); live.play();
  }
  window.Ranking = { draw, stop };
})();
