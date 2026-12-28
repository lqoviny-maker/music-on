(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const audio = $('audio');
  const LINKS_KEY = 'musicon_links';
  const STATE_KEY = 'musicon_state';

  let db;
  let tracks = [];          // 曲の情報だけ（音声本体は files に分けて保存）
  let queue = [];           // 再生する順番（曲の id）
  let currentId = null;
  let shuffle = false;
  let repeat = 'off';       // off | all | one
  let favOnly = false;
  let editingId = null;
  let playlists = [];       // { id, name, trackIds, createdAt }
  let plays = [];           // 再生の記録 { trackId, fileName, title, at }
  let source = 'all';       // 今の再生元（'all'・'filter'・プレイリストの id）
  let openPlaylistId = null;
  let seeking = false;
  let loadSeq = 0;
  let skipCount = 0;
  const urls = new Map();   // id -> 再生用URL（今の曲と次の曲だけ持つ）

  /* ---------- 保存 ---------- */
  const readJSON = (key, fallback) => {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
  };
  const writeJSON = (key, value) => {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; }
  };

  function openDB() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open('musicon', 2);
      req.onupgradeneeded = (e) => {
        if (e.oldVersion < 1) {
          req.result.createObjectStore('tracks', { keyPath: 'id' });
          req.result.createObjectStore('files');
        }
        if (e.oldVersion < 2) {
          req.result.createObjectStore('playlists', { keyPath: 'id' });
          req.result.createObjectStore('plays', { autoIncrement: true });
        }
      };
      req.onblocked = () => toast('ほかの画面で開いているミュージックオンを閉じてください');
      req.onsuccess = () => {
        req.result.onversionchange = () => req.result.close();
        resolve(req.result);
      };
      req.onerror = () => reject(req.error);
    });
  }
  function run(stores, mode, work) {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(stores, mode);
      const req = work(...stores.map((s) => tx.objectStore(s)));
      tx.oncomplete = () => resolve(req && req.result);
      tx.onerror = tx.onabort = () => reject(tx.error);
    });
  }
  const putMeta = (t) => run(['tracks'], 'readwrite', (s) => s.put(t));
  const putTrack = (t, blob) => run(['tracks', 'files'], 'readwrite', (m, f) => { m.put(t); f.put(blob, t.id); });
  const putPlaylist = (p) => run(['playlists'], 'readwrite', (s) => s.put(p));
  const purge = (id) => run(['tracks', 'files'], 'readwrite', (m, f) => { m.delete(id); f.delete(id); });

  /* ---------- 表示 ---------- */
  const fmtTime = (s) => {
    if (!Number.isFinite(s) || s < 0) return '0:00';
    const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = String(Math.floor(s % 60)).padStart(2, '0');
    return h ? `${h}:${String(m).padStart(2, '0')}:${x}` : `${m}:${x}`;
  };
  const fmtSize = (b) => b >= 1e9 ? `${(b / 1e9).toFixed(1)} GB` : `${(b / 1e6).toFixed(1)} MB`;

  let toastTimer, undoAction = null;
  function toast(text, undo = null) {
    clearTimeout(toastTimer);
    $('toastText').textContent = text;
    undoAction = undo;
    $('toastUndo').hidden = !undo;
    $('toast').classList.add('is-on');
    toastTimer = setTimeout(hideToast, undo ? 6000 : 3500);
  }
  function hideToast() { $('toast').classList.remove('is-on'); undoAction = null; }
  $('toastUndo').onclick = () => { const f = undoAction; hideToast(); if (f) f(); };

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function rowButton(text, label, onclick, isText) {
    const b = el('button', 'row__btn' + (isText ? ' row__btn--text' : ''), text);
    b.type = 'button';
    b.setAttribute('aria-label', label);
    b.onclick = onclick;
    return b;
  }

  const alive = () => tracks.filter((t) => !t.deleted);
  const byId = (id) => tracks.find((t) => t.id === id && !t.deleted);
  function visible() {
    const q = $('searchInput').value.trim().toLowerCase();
    return alive().filter((t) => (!favOnly || t.fav) && (!q || t.title.toLowerCase().includes(q)));
  }

  function trackButton(t, onclick) {
    const main = el('button', 'row__main');
    main.type = 'button';
    main.append(el('span', 'row__title', t.title),
      el('span', 'row__sub', (t.duration ? fmtTime(t.duration) + '・' : '') + fmtSize(t.size)));
    main.onclick = onclick;
    return main;
  }

  function renderTracks() {
    renderPlaylists(); renderRanking();
    const all = alive(), list = visible();
    $('summary').textContent = all.length ? `${all.length}曲・${fmtSize(all.reduce((n, t) => n + t.size, 0))}` : '';
    $('filterRow').hidden = !all.length;
    $('emptyTracks').hidden = list.length > 0;
    $('emptyTracks').textContent = all.length
      ? '当てはまる曲がありません。'
      : '「ファイル」アプリなどにあるMP3・M4A・WAV・CAFを追加すると、通信なしで再生できます。';
    $('trackList').replaceChildren(...list.map((t) => {
      const li = el('li', 'row' + (t.id === currentId ? ' is-current' : ''));
      const main = trackButton(t, () => {
        const shown = visible();
        playFrom(shown.map((v) => v.id), t.id, shown.length === alive().length ? 'all' : 'filter');
      });
      const fav = rowButton(t.fav ? '★' : '☆', `${t.title}をお気に入り`, async () => {
        t.fav = !t.fav;
        renderTracks();
        try { await putMeta(t); } catch { toast('保存できませんでした'); }
      });
      fav.setAttribute('aria-pressed', String(!!t.fav));
      li.append(main, fav, rowButton('…', `${t.title}を編集`, () => openEdit(t)));
      return li;
    }));
  }

  function renderPlayer() {
    const t = byId(currentId), playing = !audio.paused;
    $('player').hidden = !t;
    document.body.classList.toggle('has-player', !!t);
    if (t) $('nowTitle').textContent = t.title;
    $('playIcon').setAttribute('d', playing ? 'M6 4h4v16H6zM14 4h4v16h-4z' : 'M7 4v16l13-8z');
    $('playBtn').setAttribute('aria-label', playing ? '一時停止' : '再生');
    $('shuffleBtn').classList.toggle('is-on', shuffle);
    $('shuffleBtn').setAttribute('aria-pressed', String(shuffle));
    $('repeatBtn').classList.toggle('is-on', repeat !== 'off');
    $('repeatBtn').setAttribute('aria-label', 'リピート：' + { off: 'オフ', all: '全曲', one: '1曲' }[repeat]);
    $('repeatOne').hidden = repeat !== 'one';
  }
  function renderTime() {
    const d = Number.isFinite(audio.duration) ? audio.duration : (byId(currentId)?.duration || 0);
    const pos = seeking ? $('seek').value / 1000 * d : audio.currentTime;
    if (!seeking) $('seek').value = d ? Math.round(pos / d * 1000) : 0;
    $('seek').style.setProperty('--pos', `${$('seek').value / 10}%`);
    $('seek').setAttribute('aria-valuetext', `${fmtTime(pos)} / ${fmtTime(d)}`);
    $('timeNow').textContent = fmtTime(pos);
    $('timeAll').textContent = fmtTime(d);
  }
  const saveState = () => writeJSON(STATE_KEY, { currentId, shuffle, repeat, source, time: audio.currentTime || 0 });

  /* ---------- 再生 ---------- */
  function buildQueue(ids, firstId) {
    queue = [...ids];
    if (shuffle) {
      for (let i = queue.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [queue[i], queue[j]] = [queue[j], queue[i]];
      }
      if (firstId) queue = [firstId, ...queue.filter((id) => id !== firstId)];
    }
  }
  function playFrom(ids, id, from) {
    const same = id === currentId;
    if (same && source === from) return toggle();
    source = from;
    buildQueue(ids, id);
    if (!same) return load(id, true);
    if (audio.paused) start();     // 同じ曲なら途中のまま、続く曲順だけを切り替える
    saveState(); preloadNext();
  }
  const playlistById = (id) => playlists.find((p) => p.id === id);
  const playlistTracks = (p) => p.trackIds.map(byId).filter(Boolean);
  function neighbour(step, wrap) {
    const ids = queue.filter(byId);
    if (!ids.length) return null;
    const i = ids.indexOf(currentId) + step;
    if (i >= 0 && i < ids.length) return ids[i];
    return wrap ? ids[(i + ids.length) % ids.length] : null;
  }
  async function urlFor(id) {
    if (!urls.has(id)) {
      const blob = await run(['files'], 'readonly', (s) => s.get(id));
      if (!blob) throw new Error('no file');
      if (!urls.has(id)) urls.set(id, URL.createObjectURL(blob));
    }
    return urls.get(id);
  }
  // 画面オフ中も途切れず次へ進めるよう、次の曲を先に用意しておく
  async function preloadNext() {
    const nextId = neighbour(1, true);
    try { if (nextId) await urlFor(nextId); } catch { /* 再生時に改めて知らせる */ }
    for (const [id, url] of urls) {
      if (id !== currentId && id !== neighbour(1, true)) { URL.revokeObjectURL(url); urls.delete(id); }
    }
  }
  async function load(id, play, time = 0) {
    const t = byId(id);
    if (!t) return;
    const seq = ++loadSeq;
    try {
      const url = urls.get(id) || await urlFor(id);
      if (seq !== loadSeq) return;
      currentId = id;
      heard = 0; lastTime = 0; counted = false;
      audio.src = url;
      if (time) audio.addEventListener('loadedmetadata', () => { if (seq === loadSeq) audio.currentTime = time; }, { once: true });
      if (play) start();
    } catch {
      return toast(`「${t.title}」を読み込めませんでした`);
    }
    if ('mediaSession' in navigator) {
      // 画像を渡すとロック画面いっぱいに表示されるため、曲名だけにする
      navigator.mediaSession.metadata = new MediaMetadata({ title: t.title, artist: 'ミュージックオン' });
    }
    renderTracks(); renderPlayer(); renderTime();
    if (play) saveState();
    preloadNext();
  }
  function start() {
    closeVideo();
    audio.play().catch((e) => { if (e.name === 'NotAllowedError') toast('再生ボタンを押してください'); });
  }
  function toggle() { audio.paused ? start() : audio.pause(); }
  function next() { const id = neighbour(1, true); if (id) load(id, true); }
  function prev() {
    if (audio.currentTime > 3) { audio.currentTime = 0; return; }
    const id = neighbour(-1, true);
    if (id) load(id, true);
  }
  function stop() {
    loadSeq++;
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    currentId = null;
    saveState();
  }

  /* ---------- 再生数 ---------- */
  let heard = 0, lastTime = 0, counted = false;
  function countPlay() {
    const now = audio.currentTime, step = now - lastTime;
    lastTime = now;
    if (step > 0) heard += step;
    const t = byId(currentId);
    if (counted || !t) return;
    const length = Number.isFinite(audio.duration) ? audio.duration : t.duration;
    if (heard < (length ? Math.min(30, length / 2) : 30)) return;
    counted = true;
    const play = { trackId: t.id, fileName: t.fileName, title: t.title, at: Date.now() };
    plays.push(play);
    renderRanking();
    run(['plays'], 'readwrite', (s) => s.add(play)).catch(() => {});
  }
  audio.onseeking = () => { lastTime = audio.currentTime; };   // 早送りした分は数えない

  audio.onplay = audio.onpause = () => { renderPlayer(); saveState(); };
  audio.onplaying = () => { skipCount = 0; setMediaButtons(); };
  audio.ontimeupdate = () => { countPlay(); renderTime(); };
  audio.onloadedmetadata = renderTime;
  audio.onended = () => {
    countPlay();
    if (repeat === 'one') {
      heard = 0; lastTime = 0; counted = false;
      audio.currentTime = 0;
      return start();
    }
    const id = neighbour(1, repeat === 'all');
    if (id) load(id, true); else renderPlayer();
  };
  audio.onerror = () => {
    if (!currentId || !audio.getAttribute('src')) return;
    toast('この曲は再生できませんでした');
    renderPlayer();
    if (++skipCount < queue.length) { const id = neighbour(1, false); if (id) load(id, true); }
  };

  $('playBtn').onclick = toggle;
  $('nextBtn').onclick = next;
  $('prevBtn').onclick = prev;
  $('shuffleBtn').onclick = () => {
    shuffle = !shuffle;
    const inQueue = new Set(queue);
    const order = playlistById(source)?.trackIds || alive().map((t) => t.id);
    buildQueue(order.filter((id) => inQueue.has(id)), currentId);
    renderPlayer(); saveState(); preloadNext();
  };
  $('repeatBtn').onclick = () => {
    repeat = { off: 'all', all: 'one', one: 'off' }[repeat];
    renderPlayer(); saveState();
  };
  $('seek').oninput = () => { seeking = true; renderTime(); };
  $('seek').onchange = () => {
    if (Number.isFinite(audio.duration)) audio.currentTime = $('seek').value / 1000 * audio.duration;
    seeking = false; renderTime();
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden && currentId) saveState(); });

  // iPhoneでは再生が始まってから登録しないと「10秒送り」になることがあるため、再生のたびに呼ぶ
  function setMediaButtons() {
    if (!('mediaSession' in navigator)) return;
    const on = (name, fn) => { try { navigator.mediaSession.setActionHandler(name, fn); } catch { /* 未対応 */ } };
    on('play', start);
    on('pause', () => audio.pause());
    on('previoustrack', prev);
    on('nexttrack', next);
    on('seekbackward', null);
    on('seekforward', null);
    on('seekto', (d) => { audio.currentTime = d.seekTime; });
  }
  setMediaButtons();

  /* ---------- 追加・編集・削除 ---------- */
  function probe(file) {   // 再生できるかを確かめ、長さを調べる
    return new Promise((resolve) => {
      const a = new Audio(), url = URL.createObjectURL(file);
      const done = (r) => { clearTimeout(timer); a.onerror = a.onloadedmetadata = null; a.removeAttribute('src'); URL.revokeObjectURL(url); resolve(r); };
      const timer = setTimeout(() => done({ ok: true, duration: 0 }), 3000);
      a.preload = 'metadata';
      a.onloadedmetadata = () => done({ ok: true, duration: Number.isFinite(a.duration) ? a.duration : 0 });
      a.onerror = () => done({ ok: false });
      a.src = url;
    });
  }
  // AACの設定値。ファイルに書かれていればそれを使い（HE-AACなど）、なければ標準のAAC-LCとして作る
  function aacConfig(kuki, format, rate, channels) {
    for (let p = 0, end = kuki ? kuki.byteLength : 0; p + 2 < end;) {
      const tag = kuki.getUint8(p++);
      let len = 0, b;
      do { b = kuki.getUint8(p++); len = len * 128 + (b & 127); } while (b & 128 && p < end);
      if (tag === 3) p += 3;
      else if (tag === 4) p += 13;
      else if (tag === 5) {
        const bytes = [...new Uint8Array(kuki.buffer, p, Math.min(len, end - p))];
        while (bytes.length > 5 && bytes.at(-1) === 0) bytes.pop();
        return bytes.length >= 2 ? bytes : null;
      } else p += len;
    }
    const i = [96000, 88200, 64000, 48000, 44100, 32000, 24000, 22050, 16000, 12000, 11025, 8000].indexOf(rate);
    return format === 'aac ' && i >= 0 && channels <= 2 ? [2 << 3 | i >> 1, (i & 1) << 7 | channels << 3] : null;
  }
  function makeM4a(body, sizes, config, rate, channels, frames) {
    const u16 = (n) => [n >> 8 & 255, n & 255], u32 = (n) => [...u16(n >>> 16), ...u16(n)];
    const text = (t) => [...t].map((c) => c.charCodeAt(0)), zero = (n) => Array(n).fill(0);
    const box = (type, ...parts) => { const b = parts.flat(); return [...u32(b.length + 8), ...text(type), ...b]; };
    const PER = 40, total = sizes.length, time = u32(total * frames), chunks = Math.ceil(total / PER), rest = total % PER;
    const matrix = [1 << 16, 0, 0, 0, 1 << 16, 0, 0, 0, 1 << 30].flatMap(u32);
    const esds = box('esds', zero(4), [3, 23 + config.length, 0, 1, 0], [4, 15 + config.length, 0x40, 0x15], zero(11), [5, config.length], config, [6, 1, 2]);
    const runs = [];
    if (total >= PER) runs.push([1, PER, 1]);
    if (rest) runs.push([chunks, rest, 1]);
    const ftyp = box('ftyp', text('M4A '), u32(0), text('M4A mp42isom'));
    const moov = (first) => {
      const offsets = [];
      for (let i = 0, at = first; i < total; i++) { if (i % PER === 0) offsets.push(at); at += sizes[i]; }
      return box('moov',
        box('mvhd', zero(12), u32(rate), time, u32(1 << 16), u16(256), zero(10), matrix, zero(24), u32(2)),
        box('trak',
          box('tkhd', u32(7), zero(8), u32(1), zero(4), time, zero(12), u16(256), zero(2), matrix, zero(8)),
          box('mdia',
            box('mdhd', zero(12), u32(rate), time, u16(0x55C4), zero(2)),
            box('hdlr', zero(8), text('soun'), zero(13)),
            box('minf', box('smhd', zero(8)),
              box('dinf', box('dref', zero(4), u32(1), box('url ', u32(1)))),
              box('stbl',
                box('stsd', zero(4), u32(1), box('mp4a', zero(6), u16(1), zero(8), u16(channels), u16(16), zero(4), u32(rate * 65536), esds)),
                box('stts', zero(4), u32(1), u32(total), u32(frames)),
                box('stsc', zero(4), u32(runs.length), runs.flat().flatMap(u32)),
                box('stsz', zero(8), u32(total), sizes.flatMap(u32)),
                box('stco', zero(4), u32(offsets.length), offsets.flatMap(u32)))))));
    };
    const length = sizes.reduce((n, x) => n + x, 0);
    const start = ftyp.length + moov(0).length + 8;
    const head = new Uint8Array([...ftyp, ...moov(start), ...u32(length + 8), ...text('mdat')]);
    return new Blob([head, body.slice(0, length)], { type: 'audio/mp4' });
  }
  // CAF（iPhoneの録音など）の中身を、音質を変えずにWAVかM4Aの入れ物へ移す
  async function convertCaf(file) {
    const view = async (from, to) => new DataView(await file.slice(from, to).arrayBuffer());
    const tag = (v, o) => String.fromCharCode(...new Uint8Array(v.buffer, o, 4));
    if (tag(await view(0, 8), 0) !== 'caff') return null;
    let desc, pakt, kuki, data;
    for (let pos = 8; pos + 12 <= file.size;) {
      const h = await view(pos, pos + 12), type = tag(h, 0), start = pos + 12;
      const size = Number(h.getBigInt64(4));
      const end = size < 0 ? file.size : Math.min(start + size, file.size);  // -1 は「最後まで」
      if (type === 'desc') desc = await view(start, end);
      if (type === 'pakt') pakt = await view(start, end);
      if (type === 'kuki') kuki = await view(start, end);
      if (type === 'data') data = [start + 4, end];
      pos = end;
    }
    if (!desc || !data) return null;
    const rate = desc.getFloat64(0), format = tag(desc, 8), flags = desc.getUint32(12);
    const channels = desc.getUint32(24), bits = desc.getUint32(28), frame = desc.getUint32(16);

    if (format === 'lpcm') {
      const width = bits / 8, isFloat = flags & 1, little = flags & 2;
      if (![2, 3, 4, 8].includes(width) || frame !== width * channels) return null;
      let body = file.slice(...data);
      if (!little) {
        const b = new Uint8Array(await body.arrayBuffer());
        for (let i = 0; i + width <= b.length; i += width) b.subarray(i, i + width).reverse();
        body = b;
      }
      const bytes = data[1] - data[0], w = new DataView(new ArrayBuffer(44));
      const text = (o, s) => [...s].forEach((c, i) => w.setUint8(o + i, c.charCodeAt(0)));
      text(0, 'RIFF'); w.setUint32(4, 36 + bytes, true); text(8, 'WAVEfmt ');
      w.setUint32(16, 16, true); w.setUint16(20, isFloat ? 3 : 1, true); w.setUint16(22, channels, true);
      w.setUint32(24, rate, true); w.setUint32(28, rate * frame, true);
      w.setUint16(32, frame, true); w.setUint16(34, bits, true);
      text(36, 'data'); w.setUint32(40, bytes, true);
      return new Blob([w, body], { type: 'audio/wav' });
    }

    if (['aac ', 'aach', 'aacp'].includes(format) && pakt) {
      const count = Number(pakt.getBigInt64(0)), sizes = [];
      const limit = data[1] - data[0];
      for (let p = 24, at = 0; sizes.length < count && p < pakt.byteLength;) {
        let size = 0, b;
        do { b = pakt.getUint8(p++); size = size * 128 + (b & 127); } while (b & 128 && p < pakt.byteLength);
        if ((at += size) > limit) break;
        sizes.push(size);
      }
      const config = aacConfig(kuki, format, rate, channels);
      return sizes.length && config ? makeM4a(file.slice(...data), sizes, config, rate, channels, desc.getUint32(20) || 1024) : null;
    }
    return null;
  }
  // 保存する形にする。CAFは入れ物を替え、できない形式はそのまま再生できるか試す
  async function prepare(file) {
    if (!/\.caf$/i.test(file.name)) return { blob: file, info: await probe(file) };
    const caf = file.slice(0, file.size, 'audio/x-caf');
    const blob = await convertCaf(file).catch(() => null);
    if (blob) {
      const info = await probe(blob);
      if (info.ok) return { blob, info };
    }
    return { blob: caf, info: await probe(caf) };
  }
  $('addBtn').onclick = () => $('fileInput').click();
  $('fileInput').onchange = async (e) => {
    const files = [...e.target.files];
    if (!files.length) return;
    let added = 0, dup = 0, bad = 0, full = false;
    $('addBtn').disabled = true;
    for (const [i, file] of files.entries()) {
      $('addBtn').textContent = `追加中 ${i + 1} / ${files.length}`;
      if (alive().some((t) => t.fileName === file.name && (t.sourceSize ?? t.size) === file.size)) { dup++; continue; }
      const { blob, info } = await prepare(file);
      if (!info.ok) { bad++; continue; }
      const t = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        title: file.name.replace(/\.[^.]+$/, ''), fileName: file.name,
        size: blob.size, sourceSize: file.size, duration: info.duration, fav: false, addedAt: Date.now() + i
      };
      try {
        await putTrack(t, blob);
        tracks.push(t);
        if (queue.length && source === 'all') queue.push(t.id);
        added++;
        renderTracks();
      } catch (err) {
        if (err && err.name === 'QuotaExceededError') { full = true; break; }
        bad++;
      }
    }
    e.target.value = '';
    $('addBtn').disabled = false;
    $('addBtn').textContent = '音声ファイルを追加（複数可）';
    renderTracks();
    const msg = [];
    if (added) msg.push(`${added}曲を追加しました`);
    if (dup) msg.push(`${dup}曲は追加済みです`);
    if (bad) msg.push(`${bad}件は再生できない形式でした`);
    if (full) msg.push('端末の空き容量が足りません');
    toast(msg.join('。'));
    if (added && navigator.storage?.persist) navigator.storage.persist().catch(() => {});
  };

  function openEdit(t) {
    editingId = t.id;
    $('editTitle').value = t.title;
    $('editPlaylists').replaceChildren(...(playlists.length
      ? playlists.map((p) => checkRow(p.id, p.name, p.trackIds.includes(t.id)))
      : [el('p', 'caption', '「プレイリスト」のタブで作ると、ここで選べます。')]));
    $('editSheet').showModal();
  }
  $('editCancel').onclick = () => $('editSheet').close();
  $('editForm').onsubmit = async () => {
    const t = byId(editingId), title = $('editTitle').value.trim();
    if (!t || !title) return;
    t.title = title;
    const chosen = checkedIds('editPlaylists');
    const changed = playlists.filter((p) => p.trackIds.includes(t.id) !== chosen.includes(p.id));
    for (const p of changed) {
      p.trackIds = chosen.includes(p.id) ? [...p.trackIds, t.id] : p.trackIds.filter((id) => id !== t.id);
      syncQueue(p);
    }
    renderTracks(); renderPlayer();
    try { await putMeta(t); await Promise.all(changed.map(putPlaylist)); } catch { toast('保存できませんでした'); }
  };
  $('editDelete').onclick = async () => {
    $('editSheet').close();
    const t = byId(editingId);
    if (!t) return;
    // すぐには消さず印だけ付け、次に起動したとき本体を消す（元に戻せるように）
    t.deleted = true;
    if (t.id === currentId) stop();
    renderTracks(); renderPlayer();
    try {
      await putMeta(t);
      toast('削除しました', async () => {
        t.deleted = false;
        renderTracks();
        try { await putMeta(t); } catch { toast('元に戻せませんでした'); }
      });
    } catch {
      t.deleted = false; renderTracks(); toast('削除できませんでした');
    }
  };
  $('searchInput').oninput = renderTracks;
  $('favFilter').onclick = () => {
    favOnly = !favOnly;
    $('favFilter').setAttribute('aria-pressed', String(favOnly));
    renderTracks();
  };

  /* ---------- プレイリスト ---------- */
  function checkRow(value, text, checked) {
    const label = el('label', 'check'), box = el('input');
    box.type = 'checkbox'; box.value = value; box.checked = checked;
    label.append(box, el('span', '', text));
    return label;
  }
  const checkedIds = (id) => [...$(id).querySelectorAll('input:checked')].map((b) => b.value);
  async function savePlaylist(p) {
    renderPlaylists();
    try { await putPlaylist(p); } catch { toast('保存できませんでした'); }
  }
  // 再生中のプレイリストを変えたら、続く曲順にもすぐ反映する
  function syncQueue(p) {
    if (source !== p.id) return;
    queue = queue.filter((id) => id === currentId || p.trackIds.includes(id));
    queue.push(...p.trackIds.filter((id) => !queue.includes(id)));
    preloadNext();
  }
  function renderPlaylists() {
    const open = playlistById(openPlaylistId);
    $('playlistHome').hidden = !!open;
    $('playlistDetail').hidden = !open;
    if (open) {
      const list = playlistTracks(open);
      $('playlistTitle').textContent = open.name;
      $('playlistPlay').disabled = !list.length;
      $('emptyPlaylist').hidden = list.length > 0;
      $('playlistTracks').replaceChildren(...list.map((t) => {
        const li = el('li', 'row' + (t.id === currentId ? ' is-current' : ''));
        li.append(trackButton(t, () => playFrom(playlistTracks(open).map((x) => x.id), t.id, open.id)),
          rowButton('外す', `${t.title}をこのプレイリストから外す`, () => {
            const before = open.trackIds;
            open.trackIds = before.filter((id) => id !== t.id);
            syncQueue(open); savePlaylist(open);
            toast('外しました', () => { open.trackIds = before; syncQueue(open); savePlaylist(open); });
          }, true));
        return li;
      }));
      return;
    }
    $('emptyPlaylists').hidden = playlists.length > 0;
    $('playlistList').replaceChildren(...playlists.map((p) => {
      const list = playlistTracks(p), li = el('li', 'row'), main = el('button', 'row__main');
      main.type = 'button';
      main.append(el('span', 'row__title', p.name),
        el('span', 'row__sub', `${list.length}曲・${fmtTime(list.reduce((n, t) => n + (t.duration || 0), 0))}`));
      main.onclick = () => { openPlaylistId = p.id; renderPlaylists(); };
      li.append(main);
      return li;
    }));
  }
  $('playlistForm').onsubmit = (e) => {
    e.preventDefault();
    const name = $('playlistName').value.trim();
    if (!name) return;
    const p = { id: `p${Date.now()}`, name, trackIds: [], createdAt: Date.now() };
    playlists.push(p);
    openPlaylistId = p.id;
    e.target.reset();
    $('playlistName').blur();
    savePlaylist(p);
  };
  $('playlistBack').onclick = () => { openPlaylistId = null; renderPlaylists(); };
  $('playlistPlay').onclick = () => {
    const p = playlistById(openPlaylistId), ids = playlistTracks(p).map((t) => t.id);
    source = p.id;
    buildQueue(ids);
    load(queue[0], true);
  };
  $('playlistPick').onclick = () => {
    const p = playlistById(openPlaylistId);
    if (!alive().length) return toast('先に「曲」のタブで音声ファイルを追加してください');
    $('pickHead').textContent = `「${p.name}」に入れる曲`;
    $('pickSearch').value = '';
    $('pickList').replaceChildren(...alive().map((t) => checkRow(t.id, t.title, p.trackIds.includes(t.id))));
    $('pickSheet').showModal();
    $('pickList').scrollTop = 0;
  };
  $('pickSearch').oninput = () => {
    const q = $('pickSearch').value.trim().toLowerCase();
    for (const row of $('pickList').children) row.hidden = !row.textContent.toLowerCase().includes(q);
  };
  $('pickSearch').onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); $('pickSearch').blur(); } };
  $('pickCancel').onclick = () => $('pickSheet').close();
  $('pickForm').onsubmit = () => {
    const p = playlistById(openPlaylistId), chosen = checkedIds('pickList');
    p.trackIds = [...p.trackIds.filter((id) => chosen.includes(id)), ...chosen.filter((id) => !p.trackIds.includes(id))];
    syncQueue(p); savePlaylist(p);
  };
  $('playlistMenu').onclick = () => {
    $('renameInput').value = playlistById(openPlaylistId).name;
    $('playlistSheet').showModal();
  };
  $('renameCancel').onclick = () => $('playlistSheet').close();
  $('renameForm').onsubmit = () => {
    const p = playlistById(openPlaylistId), name = $('renameInput').value.trim();
    if (!name) return;
    p.name = name;
    savePlaylist(p);
  };
  $('playlistDelete').onclick = async () => {
    $('playlistSheet').close();
    const p = playlistById(openPlaylistId), at = playlists.indexOf(p);
    playlists.splice(at, 1);
    openPlaylistId = null;
    if (source === p.id) source = 'filter';   // 再生中の曲順はそのまま続ける
    renderPlaylists();
    try {
      await run(['playlists'], 'readwrite', (s) => s.delete(p.id));
      toast('プレイリストを削除しました（曲は残っています）', () => { playlists.splice(at, 0, p); savePlaylist(p); });
    } catch { playlists.splice(at, 0, p); renderPlaylists(); toast('削除できませんでした'); }
  };

  /* ---------- ランキング ---------- */
  let period = 'week', periodBack = 0;   // periodBack: 何期間さかのぼるか
  function periodRange(back) {
    const n = new Date(), y = n.getFullYear(), m = n.getMonth();
    if (period === 'year') return [new Date(y - back, 0, 1), new Date(y - back + 1, 0, 1)];
    if (period === 'month') return [new Date(y, m - back, 1), new Date(y, m - back + 1, 1)];
    const monday = n.getDate() - (n.getDay() + 6) % 7 - back * 7;
    return [new Date(y, m, monday), new Date(y, m, monday + 7)];
  }
  function periodLabel([from, to]) {
    if (period === 'year') return `${from.getFullYear()}年`;
    if (period === 'month') return `${from.getFullYear()}年${from.getMonth() + 1}月`;
    const last = new Date(to.getFullYear(), to.getMonth(), to.getDate() - 1);
    const day = (d) => `${d.getMonth() + 1}/${d.getDate()}`;
    return `${from.getFullYear()}年 ${day(from)}〜${day(last)}`;
  }
  function ranking([from, to]) {
    const byFile = new Map(alive().map((t) => [t.fileName, t])), map = new Map();
    for (const p of plays) {
      if (p.at < from || p.at >= to) continue;
      const t = byId(p.trackId) || byFile.get(p.fileName);   // 削除後に入れ直した曲は同じ曲として数える
      const key = t ? t.id : p.fileName;
      const r = map.get(key) || { track: t, title: t ? t.title : p.title, count: 0, last: 0 };
      r.count++; r.last = Math.max(r.last, p.at);
      map.set(key, r);
    }
    const top = [...map.values()].sort((a, b) => b.count - a.count || b.last - a.last);
    top.forEach((r, i) => { r.rank = i && top[i - 1].count === r.count ? top[i - 1].rank : i + 1; });
    return top.slice(0, 10);
  }
  function renderRanking() {
    if ($('viewRanking').hidden) return;
    const range = periodRange(periodBack), top = ranking(range);
    $('rankLabel').textContent = periodLabel(range);
    $('rankNext').disabled = periodBack === 0;
    $('rankPrev').disabled = !plays.some((p) => p.at < range[0]);
    $('emptyRank').hidden = top.length > 0;
    const ids = top.filter((r) => r.track).map((r) => r.track.id);
    $('rankList').replaceChildren(...top.map((r) => {
      const li = el('li', 'row' + (r.track && r.track.id === currentId ? ' is-current' : ''));
      const main = r.track ? trackButton(r.track, () => playFrom(ids, r.track.id, 'ranking')) : el('button', 'row__main');
      if (!r.track) {
        main.disabled = true;
        main.append(el('span', 'row__title', r.title), el('span', 'row__sub', '削除済み'));
      }
      li.append(el('span', 'row__rank', r.rank), main, el('span', 'row__count', `${r.count}回`));
      return li;
    }));
  }
  for (const b of document.querySelectorAll('[data-period]')) {
    b.onclick = () => {
      period = b.dataset.period; periodBack = 0;
      for (const o of document.querySelectorAll('[data-period]')) o.setAttribute('aria-pressed', String(o === b));
      renderRanking();
    };
  }
  $('rankPrev').onclick = () => { periodBack++; renderRanking(); };
  $('rankNext').onclick = () => { periodBack--; renderRanking(); };

  /* ---------- YouTubeリンク（公式の埋め込み再生） ---------- */
  function videoId(text) {
    try {
      const u = new URL(text), host = u.hostname.replace(/^(www|m|music)\./, '');
      let id = null;
      if (host === 'youtu.be') id = u.pathname.split('/')[1];
      else if (host === 'youtube.com') id = u.searchParams.get('v') || (u.pathname.match(/^\/(?:shorts|live|embed)\/([^/]+)/) || [])[1];
      return /^[\w-]{11}$/.test(id || '') ? id : null;
    } catch { return null; }
  }
  function closeVideo() { $('videoBox').replaceChildren(); $('videoBox').hidden = true; }
  function openVideo(link) {
    if (!navigator.onLine) return toast('リンクの再生には通信が必要です');
    audio.pause();
    const f = document.createElement('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${link.videoId}?playsinline=1`;
    f.title = link.title;
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    f.allowFullscreen = true;
    $('videoBox').replaceChildren(f);
    $('videoBox').hidden = false;
    $('videoBox').scrollIntoView({ block: 'center' });
  }
  function renderLinks() {
    const links = readJSON(LINKS_KEY, []);
    $('emptyLinks').hidden = links.length > 0;
    $('linkList').replaceChildren(...links.map((link) => {
      const li = el('li', 'row'), main = el('button', 'row__main');
      main.type = 'button';
      main.append(el('span', 'row__title', link.title));
      main.onclick = () => openVideo(link);
      li.append(main,
        rowButton('YouTubeで開く', `${link.title}をYouTubeで開く`, () => window.open(`https://www.youtube.com/watch?v=${link.videoId}`, '_blank', 'noopener'), true),
        rowButton('削除', `${link.title}を削除`, () => {
          writeJSON(LINKS_KEY, readJSON(LINKS_KEY, []).filter((l) => l.id !== link.id));
          closeVideo(); renderLinks();
          toast('削除しました', () => { writeJSON(LINKS_KEY, links); renderLinks(); });
        }, true));
      return li;
    }));
  }
  $('linkForm').onsubmit = (e) => {
    e.preventDefault();
    const vid = videoId($('linkUrl').value.trim());
    if (!vid) return toast('YouTube動画のURLを入れてください');
    const links = readJSON(LINKS_KEY, []);
    if (links.some((l) => l.videoId === vid)) return toast('このリンクは保存済みです');
    links.unshift({ id: String(Date.now()), videoId: vid, title: $('linkTitle').value.trim() || `YouTube動画 ${vid}` });
    if (!writeJSON(LINKS_KEY, links)) return toast('保存できませんでした');
    e.target.reset();
    renderLinks();
    toast('リンクを保存しました');
  };

  function showTab(name) {
    for (const n of ['Library', 'Playlists', 'Ranking', 'Links']) {
      $('view' + n).hidden = n !== name;
      $('tab' + n).setAttribute('aria-selected', String(n === name));
    }
    if (name !== 'Links') closeVideo();
    renderRanking();
  }
  $('tabLibrary').onclick = () => showTab('Library');
  $('tabPlaylists').onclick = () => { openPlaylistId = null; renderPlaylists(); showTab('Playlists'); };
  $('tabRanking').onclick = () => showTab('Ranking');
  $('tabLinks').onclick = () => showTab('Links');

  /* ---------- 起動 ---------- */
  (async () => {
    renderLinks();
    if ('serviceWorker' in navigator && location.protocol !== 'file:') {
      navigator.serviceWorker.register('sw.js').catch(() => toast('オフラインの準備ができませんでした'));
    }
    try {
      db = await openDB();
      const all = await run(['tracks'], 'readonly', (s) => s.getAll());
      for (const t of all.filter((x) => x.deleted)) purge(t.id).catch(() => {});
      playlists = (await run(['playlists'], 'readonly', (s) => s.getAll())).sort((a, b) => a.createdAt - b.createdAt);
      plays = await run(['plays'], 'readonly', (s) => s.getAll());
      tracks = all.filter((x) => !x.deleted).sort((a, b) => a.addedAt - b.addedAt);
    } catch {
      $('addBtn').disabled = true;
      toast('端末に保存できません。プライベートブラウズを切ってください');
    }
    const st = readJSON(STATE_KEY, {});
    shuffle = !!st.shuffle;
    repeat = ['off', 'all', 'one'].includes(st.repeat) ? st.repeat : 'off';
    renderTracks();
    if (byId(st.currentId)) {
      const from = playlistById(st.source);
      source = from && from.trackIds.includes(st.currentId) ? from.id : 'all';
      buildQueue(source === 'all' ? tracks.map((t) => t.id) : from.trackIds, st.currentId);
      await load(st.currentId, false, st.time);
    }
    renderPlayer();
  })();
})();
