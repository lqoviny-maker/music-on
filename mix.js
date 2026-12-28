// Daily Mix と daylist の選曲。端末内の再生記録だけを使い、通信はしない
(() => {
  'use strict';
  const HOUR = 3600e3, DAY = 24 * HOUR;
  const START = 5;   // 1日の区切りは朝5時（深夜は前の日の続きとして扱う）
  const BANDS = [
    { name: '朝', from: 5, look: 'morning' }, { name: '昼', from: 10, look: 'noon' }, { name: '夕方', from: 16, look: 'evening' },
    { name: '夜', from: 19, look: 'night' }, { name: '深夜', from: 23, look: 'midnight' }
  ];
  const WEEK = '日月火水木金土';

  const dayStart = (date) => {
    const d = new Date(date);
    if (d.getHours() < START) d.setDate(d.getDate() - 1);
    d.setHours(START, 0, 0, 0);
    return d;
  };
  function slot(date) {
    const start = dayStart(date), h = new Date(date).getHours();
    let band = BANDS.length - 1;
    while (band > 0 && (h < START || h < BANDS[band].from) && !(h < START && band === BANDS.length - 1)) band--;
    return { band, day: start.getDay(), start };
  }
  // 同じ日・同じ曲なら必ず同じ値になる乱数（開くたびに中身が変わらないように）
  function random(text) {
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
    h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909);
    return ((h ^ h >>> 16) >>> 0) / 2 ** 32;
  }
  // 重みが大きい曲ほど選ばれやすい抽選
  const pick = (list, weight, seed, n) => n <= 0 ? [] : list
    .map((t) => ({ t, key: Math.pow(random(seed + t.id) || 1e-9, 1 / Math.max(weight(t), 1e-3)) }))
    .sort((a, b) => b.key - a.key).slice(0, n).map((x) => x.t);
  const mixUp = (list, seed) => [...list].sort((a, b) => random(seed + 'x' + a.id) - random(seed + 'x' + b.id));
  const seedOf = (d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}-`;

  // plays は { id, at } の配列
  function daily(tracks, plays, now = Date.now(), size = 25) {
    const start = dayStart(now), seed = 'daily' + seedOf(start), stat = new Map();
    for (const p of plays) {
      if (!(p.at < start)) continue;   // 日時が壊れた記録も除く
      const s = stat.get(p.id) || { score: 0, last: 0, count: 0 };
      s.score += 0.5 ** ((start - p.at) / (30 * DAY)); s.last = Math.max(s.last, p.at); s.count++;
      stat.set(p.id, s);
    }
    const score = (t) => (stat.get(t.id)?.score || 0) + (t.fav ? 3 : 0);
    const chosen = new Set();
    const take = (list, weight, n) => pick(list.filter((t) => !chosen.has(t)), weight, seed, Math.min(n, size - chosen.size)).forEach((t) => chosen.add(t));
    take(tracks.filter((t) => score(t) > 0), (t) => 1 + score(t), Math.round(size * .5));                      // よく聴く曲・お気に入り
    take(tracks.filter((t) => stat.has(t.id) && start - stat.get(t.id).last > 14 * DAY), (t) => stat.get(t.id).count, Math.round(size * .25)); // しばらく聴いていない曲
    take(tracks.filter((t) => (stat.get(t.id)?.count || 0) <= 1), () => 1, Math.round(size * .25));             // まだあまり聴いていない曲
    take(tracks, (t) => 1 + score(t), size - chosen.size);
    return mixUp(chosen, seed);
  }

  function daylist(tracks, plays, now = Date.now(), size = 20) {
    const here = slot(now), band = BANDS[here.band], weekend = (d) => d === 0 || d === 6;
    const begin = new Date(here.start); begin.setHours(band.from);
    const next = new Date(here.start);
    if (here.band === BANDS.length - 1) next.setDate(next.getDate() + 1); else next.setHours(BANDS[here.band + 1].from);
    const weight = new Map();
    let matched = 0;
    for (const p of plays) {
      if (!(p.at < begin)) continue;
      const s = slot(p.at), gap = Math.abs(s.band - here.band);
      let w = .05;
      if (gap === 0) { w = s.day === here.day ? 4 : weekend(s.day) === weekend(here.day) ? 2 : 1; matched++; }
      else if (gap === 1 || gap === BANDS.length - 1) w = .25;
      weight.set(p.id, (weight.get(p.id) || 0) + w * 0.5 ** ((begin - p.at) / (60 * DAY)));
    }
    const seed = 'daylist' + seedOf(here.start) + here.band;
    const list = pick(tracks, (t) => .1 + (weight.get(t.id) || 0) + (t.fav ? .4 : 0), seed, size);
    return { title: `${WEEK[here.day]}曜の${band.name}`, look: band.look, until: next.getHours(), learning: matched < 10, tracks: mixUp(list, seed) };
  }
  window.Mix = { daily, daylist, slot };
})();
