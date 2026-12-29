// ランキング画面の見た目：1位は一面の大きな絵、2位と3位は段違いの2枚、4位からは細い線で区切った一覧
(() => {
  'use strict';
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const canvas = el('canvas', 'rk__live');
  let live = null;   // 1位の絵だけ動かす
  const stop = () => live?.stop();

  // item: { rank, title, artist, count, scene（風景の名前）か photo（写真）, flip（左右を逆に）, playing, onclick }
  function card(item, max) {
    const { rank } = item, li = el('li', `rk rk--${rank < 4 ? rank : 'n'}${item.playing ? ' is-now' : ''}`), b = el('button', 'rk__card');
    b.type = 'button';
    b.disabled = !item.onclick;
    b.onclick = item.onclick;
    b.setAttribute('aria-label', `${rank}位 ${item.title}${item.artist ? '、' + item.artist : ''}、${item.count}回${item.playing ? '、再生中' : ''}`);
    const art = el('span', 'rk__art' + (item.flip ? ' rk__art--flip' : ''));
    if (item.photo) { const p = el('span', 'rk__photo'); p.style.backgroundImage = `url("${item.photo}")`; art.classList.add('rk__art--photo'); art.append(p); }
    else if (rank === 1) art.append(canvas);
    else if (item.scene) art.style.backgroundImage = `url("${Scenes.thumb(item.scene)}")`;
    const place = el('span', 'rk__place'), text = el('span', 'rk__text'), count = el('span', 'rk__count');
    place.append(el('span', 'rk__no', rank), el('span', 'rk__i', '位'));
    count.append(el('b', '', item.count), '回');
    text.append(el('span', 'rk__title', item.title), el('span', 'rk__artist', [item.playing && '再生中', item.artist].filter(Boolean).join('・')));
    b.append(art, place, text, count);
    if (rank > 3) { const bar = el('span', 'rk__bar'); bar.style.setProperty('--w', `${item.count / max * 100}%`); b.append(bar); }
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
