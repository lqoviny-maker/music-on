(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const $$ = (selector) => document.querySelectorAll(selector);
  const audio = $('audio');
  const STATE_KEY = 'musicon_state';
  const VERSION = 29;       // sw.js の番号とそろえる
  const ARTISTS_KEY = 'musicon_artists';   // アーティストごとに選んだ画像
  const VIEW_KEY = 'musicon_view';
  const BACKUP_KEY = 'musicon_backup';

  let db;
  let tracks = [];          // 曲の情報だけ（音声本体は files に分けて保存）
  let order = [];           // シャッフル前の曲順
  let queue = [];           // 再生する順番（曲の id）
  let currentId = null;
  let shuffle = false;
  let repeat = 'off';       // off | all | one
  let editingId = null;
  let playlists = [];       // { id, name, trackIds, createdAt }
  let plays = [];           // 再生の記録 { trackId, fileName, title, at }
  let source = 'all';       // 今の再生元（all・filter・ranking・daily・daylist・プレイリストの id）
  let tab = 'Library';
  let opened = null;        // 開いている一覧（all・fav・none・artist:名前・daily・daylist・プレイリストの id）
  let seg = 'playlist';     // 曲の画面で出している一覧（playlist・artist・all）
  let picked = null;        // 選択中の曲の id（選択していないときは null）
  let importTo = null;      // ファイルから追加した曲を入れるプレイリストの id
  let seeking = false;
  let loadSeq = 0;
  let skipCount = 0;
  let loadingId = null;     // 読み込み中の曲（用意した再生用URLを片付けないための印）
  let rescued = false;      // 今の曲を読み直したか
  let watchTimer;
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
  // iPhoneでは起動直後に返事が来ないことがあるので、待ちすぎずにやり直す
  async function openStore() {
    for (let i = 0; i < 3; i++) {
      const got = await Promise.race([openDB(), new Promise((r) => setTimeout(r, 4000))]);
      if (got) return got;
    }
    throw new Error('timeout');
  }
  function run(stores, mode, work) {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(stores, mode);
      const req = work(...stores.map((s) => tx.objectStore(s)));
      tx.oncomplete = () => resolve(req && req.result);
      let cause;
      tx.onerror = (e) => { cause = e.target.error; };
      tx.onabort = () => reject(cause || tx.error || new Error('保存できませんでした'));
    });
  }
  const putMeta = (t) => run(['tracks'], 'readwrite', (s) => s.put(t));
  // 音声は中身のデータそのものとして保存し、読み戻して確かめる。
  // 曲の情報とは別々に保存する（同時だと、Safariでは断られたときに処理が止まったままになる）
  async function putTrack(t, blob) {
    const bytes = await blob.arrayBuffer();
    const put = () => run(['files'], 'readwrite', (f) => f.put({ type: blob.type, bytes }, t.id));
    await put();
    if (!await sameFile(t.id, bytes)) { await put(); if (!await sameFile(t.id, bytes)) throw new DOMException('保存した内容が違います', 'VerifyError'); }
    t.stored = 2;
    await putMeta(t);
  }
  async function sameFile(id, bytes) {
    const f = await run(['files'], 'readonly', (s) => s.get(id));
    if (f?.bytes?.byteLength !== bytes.byteLength) return false;
    const a = new Uint8Array(bytes), b = new Uint8Array(f.bytes), step = Math.max(1, a.length >> 12);
    for (let i = 0; i < a.length; i += step) if (a[i] !== b[i]) return false;
    return a[a.length - 1] === b[b.length - 1];
  }
  async function getFile(id) {
    const f = await run(['files'], 'readonly', (s) => s.get(id));
    return !f || f instanceof Blob ? f : new Blob([f.bytes], { type: f.type });
  }
  const putPlaylist = (p) => run(['playlists'], 'readwrite', (s) => s.put(p));
  const purge = (id) => run(['tracks', 'files'], 'readwrite', (m, f) => { m.delete(id); f.delete(id); });

  /* ---------- 表示の部品 ---------- */
  const fmtTime = (s) => {
    if (!Number.isFinite(s) || s < 0) return '0:00';
    const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = String(Math.floor(s % 60)).padStart(2, '0');
    return h ? `${h}:${String(m).padStart(2, '0')}:${x}` : `${m}:${x}`;
  };
  const fmtSize = (b) => b >= 1e9 ? `${(b / 1e9).toFixed(1)} GB` : `${(b / 1e6).toFixed(1)} MB`;


  let toastTimer, undoAction = null;
  function toast(text, undo = null, time = undo ? 6000 : 3500) {
    clearTimeout(toastTimer);
    $('toastText').textContent = text;
    undoAction = undo;
    $('toastUndo').hidden = !undo;
    try { $('toast').hidePopover(); } catch { /* 未表示・未対応 */ }
    // 画面（dialog）を開いている間は、その中に置かないと「元に戻す」が押せない
    const host = [...$$('dialog[open]')].at(-1) || document.body;
    if ($('toast').parentNode !== host) host.append($('toast'));
    try { $('toast').showPopover(); } catch { /* 未対応 */ }   // 開いている画面より手前に出す
    $('toast').classList.add('is-on');
    toastTimer = setTimeout(hideToast, time);
  }
  // 知らせを置いた画面が閉じたら外へ移す。知らせが出ている間に画面を開いたら中へ移す
  function moveToast() {
    if (!$('toast').classList.contains('is-on')) return;
    const host = [...$$('dialog[open]')].at(-1) || document.body;
    if ($('toast').parentNode === host) return;
    host.append($('toast'));
    try { $('toast').showPopover(); } catch { /* 未対応 */ }
  }
  new MutationObserver(moveToast).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });
  function hideToast() {
    $('toast').classList.remove('is-on');
    try { $('toast').hidePopover(); } catch { /* 未表示・未対応 */ }
    undoAction = null;
  }
  $('toastUndo').onclick = () => { const f = undoAction; hideToast(); if (f) f(); };

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function button(cls, label, onclick, content) {   // content はアイコン名か、「=」で始まる文字
    const b = el('button', cls);
    b.type = 'button';
    b.setAttribute('aria-label', label);
    if (content[0] === '=') b.textContent = content.slice(1); else b.innerHTML = icon(content);
    b.onclick = onclick;
    return b;
  }
  for (const n of $$('[data-icon]')) n.innerHTML = icon(n.dataset.icon);
  for (const b of $$('[data-close]')) b.onclick = () => b.closest('dialog').close();

  const alive = () => tracks.filter((t) => !t.deleted);
  const byId = (id) => tracks.find((t) => t.id === id && !t.deleted);
  const ids = (list) => list.map((t) => t.id);
  const playlistById = (id) => playlists.find((p) => p.id === id);
  // 検索用に、全角半角・大文字小文字・ひらがなカタカナの違いをなくす
  const plain = (text) => text.normalize('NFKC').toLowerCase().replace(/[\u30a1-\u30f6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 96)).replace(/\s+/g, '');
  function visible() {
    const q = plain($('searchInput').value);
    return q ? alive().filter((t) => matches(t, q)) : [];
  }
  const matches = (t, q) => !q || plain(t.title + ' ' + (t.artist || '')).includes(q);
  // アーティスト名を曲名から見つける（「A / 曲」「A - 曲」など。何度も出てくる側をアーティストとみなす）
  const nameKey = (text) => plain(text).replace(/[^\p{L}\p{N}]/gu, '');
  const splitTitle = (title) => title.match(/^\s*(.+?)(?:\s*[/／|｜]\s*|\s+[-–—]\s+)(.+?)\s*$/);
  function artists() {
    const parts = new Map(), seen = new Map();
    for (const t of alive()) {
      const m = t.artist ? [null, t.artist] : splitTitle(t.title);
      if (!m) continue;
      const sides = m.slice(1).map((x) => x.trim());
      parts.set(t, sides);
      for (const k of new Set(sides.map(nameKey))) seen.set(k, (seen.get(k) || 0) + 1);
    }
    const groups = new Map();
    for (const [t, sides] of parts) {
      const name = sides.length > 1 && seen.get(nameKey(sides[1])) > seen.get(nameKey(sides[0])) ? sides[1] : sides[0], key = nameKey(name);
      if (!key) continue;
      const g = groups.get(key) || { key, names: new Map(), tracks: [] };
      g.names.set(name, (g.names.get(name) || 0) + 1);
      g.tracks.push(t);
      groups.set(key, g);
    }
    return [...groups.values()].map((g) => ({ key: g.key, name: [...g.names].sort((a, b) => b[1] - a[1])[0][0], tracks: g.tracks }))
      .sort((a, b) => b.tracks.length - a.tracks.length || a.name.localeCompare(b.name, 'ja'));
  }
  // 削除後に入れ直した曲も、ファイル名が同じなら同じ曲の記録として扱う
  function playedTrack(byFile) { return (p) => byId(p.trackId) || byFile.get(p.fileName); }
  const fileMap = () => new Map(alive().map((t) => [t.fileName, t]));

  function trackButton(t, onclick) {
    const main = el('button', 'row__main'), sub = el('span', 'row__sub');
    main.type = 'button';
    if (t.lossless) sub.append(el('span', 'badge', 'ロスレス'), ' ');
    if (t.broken) { sub.textContent = '読めないため、追加し直してください'; main.append(el('span', 'row__title', t.title), sub); main.onclick = onclick; return main; }
    sub.append([t.artist, t.quality, t.duration && fmtTime(t.duration)].filter(Boolean).join('・') || fmtSize(t.size));
    main.append(el('span', 'row__title', t.title), sub);
    main.onclick = onclick;
    holdToPick(main, t.id);
    return main;
  }
  const row = (t) => el('li', 'row' + (t && t.id === currentId ? ' is-current' : ''));
  const editButton = (t) => button('row__btn', `${t.title}を編集`, () => openEdit(t), 'more');
  async function toggleFav(t) {
    t.fav = !t.fav;
    render(); renderPlayer();
    try { await putMeta(t); } catch { toast('保存できませんでした'); }
  }

  /* ---------- 画面 ---------- */
  function render() {
    const all = alive();
    $('summary').textContent = all.length ? `${all.length}曲・${fmtSize(all.reduce((n, t) => n + t.size, 0))}` : '';
    const list = opened && listOf(opened);
    if (!list) opened = null;
    if (picked) for (const id of picked) if (!byId(id)) picked.delete(id);
    document.body.classList.toggle('picking', !!picked);
    for (const n of ['Mix', 'Search', 'Library', 'Ranking', 'More']) $('view' + n).hidden = !!opened || n !== tab;
    $('viewDetail').hidden = !opened;
    $('pageTitle').textContent = opened ? list.title : { Mix: 'ミックス', Search: '検索', Library: '曲', Ranking: 'ランキング', More: 'その他' }[tab];
    if (opened || tab !== 'Ranking') Ranking.stop();
    if (opened) renderDetail(list); else ({ Mix: renderMix, Search: renderSearch, Library: renderLibrary, Ranking: renderRanking, More: renderMore })[tab]();
    if (picked) renderPick();
    const dock = picked ? 'pick' : opened ? 'detail' : tab.toLowerCase();
    for (const d of $$('[data-dock]')) d.hidden = d.dataset.dock !== dock;
  }
  let backTo = 0;   // 一覧に戻ったときのスクロール位置
  function openList(key) {
    if (!opened) backTo = scrollY;
    opened = key; picked = null;
    $('detailSearch').value = ''; showFind(false);
    render(); scrollTo(0, 0);
  }
  function showTab(name) {
    tab = name;
    for (const b of $$('[data-tab]')) b.dataset.tab === name ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current');
    render();
    scrollTo(0, 0);
  }
  for (const b of $$('[data-tab]')) b.onclick = () => {
    opened = null; picked = null;
    showTab(b.dataset.tab);
    if (tab === 'Search' && !searching()) $('searchInput').focus();
  };

  /* ---------- 画像 ---------- */
  const hash = (text) => [...text].reduce((h, c) => (h * 31 + c.codePointAt(0)) >>> 0, 7);
  const COLORS = ['#FF9CC4', '#FFD23F', '#35C8F5', '#B79BFF', '#8BE09A', '#FFBE94'];
  function coverEl(key, title, big) {
    const artist = key.startsWith('artist:'), c = el('span', 'cover' + (artist ? ' cover--round' : '') + (big ? ' cover--hero' : ''));
    const p = playlistById(key), chosen = artist ? artistImage(key.slice(7)).image : p?.cover;
    const image = chosen?.startsWith('data:image/') ? chosen : chosen ? Scenes.thumb(chosen) : p ? Scenes.thumb(Scenes.names[hash(p.id) % 21]) : null;
    if (image) c.style.backgroundImage = `url("${image}")`;
    else if (artist) { c.style.backgroundColor = COLORS[hash(key) % COLORS.length]; c.textContent = [...title][0].toUpperCase(); }
    else { c.classList.add(`cover--${key}`); c.innerHTML = icon({ fav: 'star', daily: 'daily' }[key] || (key === 'daylist' ? listOf(key).look : 'note')); }
    return c;
  }
  // 音楽の雰囲気に合わせて描いたポスターがあるアーティスト
  const aliases = (key) => Object.entries(Scenes.posters || {}).map(([poster, names]) => ({ poster, keys: names.map(nameKey) })).find((x) => x.keys.includes(key));
  // アーティストの画像：自分で選んだもの（「SUPERCAR」と「スーパーカー」のような表記ゆれも見る）→ ポスター
  function artistImage(key, chosen = readJSON(ARTISTS_KEY, {})) {
    const a = aliases(key), from = [key, ...(a?.keys || [])].find((k) => chosen[k]);
    return { image: from ? chosen[from] : a?.poster || null, large: photos.get(from) || null };
  }
  // アーティストの写真。小さいもの（一覧用）とは別に、大きいものを曲と同じ場所に保存する
  const photos = new Map(), photoId = (key) => 'photo:' + key;
  async function loadPhotos() {
    for (const key of Object.keys(readJSON(ARTISTS_KEY, {}))) {
      try { const f = await run(['files'], 'readonly', (s) => s.get(photoId(key))); if (f?.photo) photos.set(key, f.photo); } catch { /* 小さい写真を使う */ }
    }
    if (photos.size) { refreshArt(); if (tab === 'Ranking' && !opened) renderRanking(); }
  }
  function setPhoto(key, photo) {
    photo ? photos.set(key, photo) : photos.delete(key);
    return run(['files'], 'readwrite', (s) => photo ? s.put({ photo }, photoId(key)) : s.delete(photoId(key)));
  }
  const anyCover = () => Scenes.names[Math.floor(Math.random() * Scenes.names.length)];
  let coverFor = null;   // 画像を選んでいる対象（プレイリストの id か artist:名前）
  function openCover(key) {
    coverFor = key;
    const now = key.startsWith('artist:') ? artistImage(key.slice(7)).image : playlistById(key).cover;
    // 数が多いので、画面を止めないよう1枚ずつ描いて並べる
    const waiting = [];
    $('coverList').replaceChildren(...Scenes.names.map((n) => {
      const b = el('button');
      b.type = 'button';
      b.setAttribute('aria-label', Scenes.title(n)); b.setAttribute('aria-pressed', String(n === now));
      waiting.push(() => { b.style.backgroundImage = `url("${Scenes.thumb(n)}")`; });
      b.onclick = () => setCover(n);
      return b;
    }));
    const step = () => { const f = waiting.shift(); if (!f || !$('coverSheet').open) return; try { f(); } catch { /* 描けないものは空のまま */ } setTimeout(step); };
    setTimeout(step);
    $('coverSheet').showModal();
  }
  function setCover(value, large = null) {
    $('coverSheet').close();
    if (!coverFor.startsWith('artist:')) { const p = playlistById(coverFor); p.cover = value; return savePlaylist(p); }
    if (!writeJSON(ARTISTS_KEY, { ...readJSON(ARTISTS_KEY, {}), [coverFor.slice(7)]: value })) toast('画像を保存できませんでした');
    setPhoto(coverFor.slice(7), large).catch(() => {});
    render(); refreshArt();
  }
  $('coverPhoto').onclick = () => $('coverInput').click();
  $('coverInput').onchange = async (e) => {
    const file = e.target.files[0], img = new Image(), url = file && URL.createObjectURL(file);
    e.target.value = '';
    if (!file) return;
    try {
      img.src = url; await img.decode();
      const c = document.createElement('canvas'), n = Math.min(img.naturalWidth, img.naturalHeight);
      c.width = c.height = 240;
      c.getContext('2d').drawImage(img, (img.naturalWidth - n) / 2, (img.naturalHeight - n) / 2, n, n, 0, 0, 240, 240);
      // ランキングの大きな枠用に、切り抜かず大きめのものも作る
      const big = document.createElement('canvas'), k = Math.min(1, 1200 / Math.max(img.naturalWidth, img.naturalHeight));
      big.width = Math.round(img.naturalWidth * k); big.height = Math.round(img.naturalHeight * k);
      big.getContext('2d').drawImage(img, 0, 0, big.width, big.height);
      setCover(c.toDataURL('image/jpeg', .82), big.toDataURL('image/jpeg', .85));
    } catch { toast('この写真は使えませんでした'); }
    URL.revokeObjectURL(url);
  };

  /* ---------- 曲の画面 ---------- */
  function folderRow(key, title, sub) {
    const li = el('li', 'row big'), main = el('button', 'row__main'), text = el('span', 'row__text');
    main.type = 'button';
    text.append(el('span', 'row__title', title), el('span', 'row__sub', sub));
    main.append(coverEl(key, title), text);
    main.onclick = () => openList(key);
    li.append(main, button('row__btn', `${title}を再生`, () => playList(key), 'play'));
    return li;
  }
  const searching = () => !!$('searchInput').value.trim();
  function renderLibrary() {
    const has = alive().length > 0, songs = seg === 'all';
    $('emptyTracks').hidden = has;
    $('folderList').hidden = !has || songs;
    $('songList').hidden = !has || !songs;
    $('libraryPick').hidden = !has || !songs;
    for (const b of $$('[data-seg]')) b.setAttribute('aria-pressed', String(b.dataset.seg === seg));
    if (songs) {
      const list = alive();
      $('songList').replaceChildren(...list.map((t) => trackRow(t, () => playFrom(ids(list), t.id, 'all'))));
    } else if (seg === 'artist') {
      const groups = artists();
      $('folderList').replaceChildren(...(groups.length ? groups.map((a) => folderRow('artist:' + a.key, a.name, `アーティスト・${a.tracks.length}曲`))
        : [el('li', 'empty', '曲名が「アーティスト - 曲名」の形だと、自動で分かれます。曲の「…」から入力もできます。')]));
    } else {
      const none = listOf('none').tracks.length;
      $('folderList').replaceChildren(folderRow('fav', 'お気に入り', `${listOf('fav').tracks.length}曲`),
        ...playlists.map((p) => folderRow(p.id, p.name, `プレイリスト・${minutes(listOf(p.id).tracks)}`)),
        ...(none ? [folderRow('none', '未分類', `まだ入れていない${none}曲`)] : []));
    }
  }
  for (const b of $$('[data-seg]')) b.onclick = () => {
    seg = b.dataset.seg;
    writeJSON(VIEW_KEY, seg);
    render(); scrollTo(0, 0);
  };
  // 検索の画面：曲だけでなく、名前の合うプレイリストとアーティストも出す
  function renderSearch() {
    const on = searching(), q = plain($('searchInput').value), found = visible();
    const folders = !on || picked ? [] : [
      ...playlists.filter((p) => plain(p.name).includes(q)).map((p) => folderRow(p.id, p.name, `プレイリスト・${minutes(listOf(p.id).tracks)}`)),
      ...artists().filter((a) => plain(a.name).includes(q)).map((a) => folderRow('artist:' + a.key, a.name, `アーティスト・${a.tracks.length}曲`))
    ];
    $('searchHint').hidden = on;
    $('searchFolders').replaceChildren(...folders);
    $('searchCount').hidden = !found.length;
    $('searchCount').textContent = `曲 ${found.length}件`;
    $('emptySearch').hidden = !on || found.length + folders.length > 0;
    $('searchPick').hidden = !found.length;
    $('searchList').replaceChildren(...found.map((t) => trackRow(t, () => playFrom(ids(found), t.id, 'filter'))));
  }
  $('searchInput').oninput = () => { render(); scrollTo(0, 0); };
  for (const id of ['searchInput', 'detailSearch']) $(id).onkeydown = (e) => { if (e.key === 'Enter') e.target.blur(); };
  $('addOpen').onclick = () => $('addSheet').showModal();
  function trackRow(t, onclick) {
    const li = row(t);
    if (picked) {
      const main = trackButton(t, () => {   // 曲が多くても軽いよう、押した行だけ描き直す
        picked.has(t.id) ? picked.delete(t.id) : picked.add(t.id);
        li.classList.toggle('is-picked', picked.has(t.id));
        main.setAttribute('aria-pressed', String(picked.has(t.id)));
        renderPick();
      });
      const tick = el('span', 'tick');
      tick.innerHTML = icon('check');
      li.classList.toggle('is-picked', picked.has(t.id));
      main.setAttribute('aria-pressed', String(picked.has(t.id)));
      li.append(tick, main);
      li.onclick = (e) => { if (e.target.closest('.tick')) main.click(); };
      return li;
    }
    const fav = button('row__btn', `${t.title}をお気に入り`, () => toggleFav(t), t.fav ? 'star' : 'starOff');
    fav.setAttribute('aria-pressed', String(!!t.fav));
    li.append(trackButton(t, onclick), fav, editButton(t));
    return li;
  }

  /* ---------- 選択してまとめて操作 ---------- */
  // 今の画面に並んでいる曲
  function shownTracks() {
    if (opened) { const q = plain($('detailSearch').value); return listOf(opened).tracks.filter((t) => matches(t, q)); }
    return tab === 'Search' ? visible() : alive();
  }
  const canPick = () => !!opened || tab === 'Search' || (tab === 'Library' && seg === 'all');
  function startPick(list = []) { picked = new Set(list); render(); }
  function endPick() { picked = null; render(); }
  // 長押しでも選択を始められる
  function holdToPick(node, id) {
    let timer, x, y, held = false;
    const cancel = () => clearTimeout(timer);
    node.addEventListener('pointerdown', (e) => {
      held = false; x = e.clientX; y = e.clientY;
      if (picked || !canPick()) return;
      timer = setTimeout(() => { held = true; startPick([id]); }, 500);
    });
    node.addEventListener('pointermove', (e) => { if (Math.hypot(e.clientX - x, e.clientY - y) > 10) cancel(); });
    for (const n of ['pointerup', 'pointercancel', 'pointerleave']) node.addEventListener(n, cancel);
    node.addEventListener('contextmenu', (e) => e.preventDefault());
    node.addEventListener('click', (e) => { if (held) { held = false; e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  }
  function renderPick() {
    const n = picked.size, p = playlistById(opened), all = shownTracks();
    $('pageTitle').textContent = n ? `${n}曲を選択中` : '曲を選んでください';
    $('pickAll').textContent = all.length && all.every((t) => picked.has(t.id)) ? '全部はずす' : '全部選ぶ';
    for (const id of ['pickName', 'pickCopy', 'pickMove', 'pickOut', 'pickDelete', 'pickUp', 'pickDown']) $(id).disabled = !n;
    for (const id of ['pickMove', 'pickOut', 'pickUp', 'pickDown']) $(id).hidden = !p;
    $('pickCopy').textContent = p ? 'コピー' : 'リストに入れる';
  }
  for (const b of $$('.js-pick')) b.onclick = () => startPick();
  $('pickEnd').onclick = endPick;
  $('pickAll').onclick = () => {
    const all = ids(shownTracks()), every = all.every((id) => picked.has(id));
    for (const id of all) every ? picked.delete(id) : picked.add(id);
    render();
  };
  // 見えている順に並べた、選択中の曲
  const pickedIds = () => { const seen = ids(alive()).filter((id) => picked.has(id)), list = opened ? ids(listOf(opened).tracks).filter((id) => picked.has(id)) : seen; return [...new Set([...list, ...seen])]; };
  $('pickCopy').onclick = () => openMove(pickedIds());
  $('pickMove').onclick = () => openMove(pickedIds(), { from: playlistById(opened) });
  $('pickName').onclick = () => nameTracks(pickedIds().map(byId));
  $('pickOut').onclick = () => {
    const p = playlistById(opened), before = p.trackIds, n = picked.size;
    const set = (list) => { p.trackIds = list; syncQueue(p); savePlaylist(p); };
    const next = before.filter((id) => !picked.has(id));
    picked = null; set(next);
    toast(`${n}曲を外しました`, () => set(before));
  };
  $('pickDelete').onclick = () => { const list = pickedIds().map(byId); picked = null; removeTracks(list); };
  function shiftPicked(step) {
    const p = playlistById(opened), list = p.trackIds.filter(byId);
    const at = step < 0 ? [...list.keys()] : [...list.keys()].reverse();
    for (const i of at) {
      const j = i + step;
      if (picked.has(list[i]) && j >= 0 && j < list.length && !picked.has(list[j])) [list[i], list[j]] = [list[j], list[i]];
    }
    p.trackIds = list;
    syncQueue(p); savePlaylist(p);
  }
  $('pickUp').onclick = () => shiftPicked(-1);
  $('pickDown').onclick = () => shiftPicked(1);

  // 入れるプレイリストを選ぶ。いくつでも選べる。from があるときは「移動」、ないときは「コピー」
  let moving = null;   // { list, from, name, to }
  function openMove(list, opts = {}) {
    const { from = null, head = `${list.length}曲を${from ? '移動する' : '入れる'}プレイリスト`, name = '', skip = '閉じる', note = '', fresh = [], to = [] } = opts;
    if (!list.length) return;
    moving = { list, from, name, to: new Set(to) };
    $('moveName').hidden = !fresh.length;
    $('moveName').onclick = () => {
      const again = { ...opts, note: '', to: [...moving.to] };
      $('moveSheet').close();
      nameTracks(fresh.filter((t) => byId(t.id)), { done: () => openMove(list.filter(byId), again) });
    };
    $('moveHead').textContent = head;
    $('moveNote').textContent = note + (from ? `「${from.name}」からは外れます。いくつでも選べます。` : 'いくつでも選べます。元の曲やプレイリストはそのまま残り、容量も増えません。');
    $('moveSkip').textContent = skip;
    $('moveList').replaceChildren(...playlists.filter((p) => p.id !== opened).map((p) => {
      const inside = new Set(p.trackIds), have = list.filter((id) => inside.has(id)).length, all = have === list.length && !from;
      const li = folderRow(p.id, p.name, all ? 'もう入っています' : `${listOf(p.id).tracks.length}曲${have ? `・${have}曲は入っています` : ''}`);
      const main = li.firstChild, tick = el('span', 'tick');
      tick.innerHTML = icon('check');
      li.lastChild.remove();
      li.prepend(tick);
      li.classList.toggle('is-off', all);
      main.disabled = all;
      li.classList.toggle('is-picked', moving.to.has(p));
      main.setAttribute('aria-pressed', String(moving.to.has(p)));
      main.onclick = () => {
        const on = !moving.to.has(p);
        on ? moving.to.add(p) : moving.to.delete(p);
        li.classList.toggle('is-picked', on);
        main.setAttribute('aria-pressed', String(on));
        showGo();
      };
      tick.onclick = () => { if (!all) main.click(); };
      return li;
    }));
    $('moveList').hidden = !$('moveList').children.length;
    showGo();
    $('moveSheet').showModal();
    $('moveList').scrollTop = 0;
  }
  function showGo() {
    const n = moving.to.size;
    $('moveGo').disabled = !n;
    $('moveGo').textContent = `${n > 1 ? `${n}か所に` : ''}${moving.from ? '移動する' : '入れる'}`;
  }
  $('moveGo').onclick = () => { $('moveSheet').close(); moveTo([...moving.to]); };
  $('moveNew').onclick = () => { $('moveSheet').close(); openName(null, (p) => moveTo([...moving.to, p]), moving.name); };
  function moveTo(targets) {
    const { list, from } = moving, all = from ? [from, ...targets] : targets, was = all.map((p) => p.trackIds);
    let n = 0;
    for (const p of targets) {
      const next = [...new Set([...p.trackIds, ...list])];
      n = Math.max(n, next.length - p.trackIds.length);
      p.trackIds = next;
    }
    if (from) from.trackIds = from.trackIds.filter((id) => !list.includes(id));
    const save = () => { for (const p of all) syncQueue(p); render(); Promise.all(all.map(putPlaylist)).catch(() => toast('保存できませんでした')); };
    picked = null; save();
    const where = targets.length > 1 ? `${targets.length}つのプレイリスト` : `「${targets[0].name}」`;
    toast(from ? `${where}に${list.length}曲を移動しました` : n ? `${where}に${n}曲入れました` : `もう${where}に入っています`,
      from || n ? () => { all.forEach((p, i) => { p.trackIds = was[i]; }); save(); } : null);
  }

  // すぐには消さず印だけ付け、次に起動したとき本体を消す（元に戻せるように）
  async function removeTracks(list) {
    const mark = async (deleted) => { for (const t of list) t.deleted = deleted; render(); renderPlayer(); await Promise.all(list.map(putMeta)); };
    if (list.some((t) => t.id === currentId)) stop();
    try {
      await mark(true);
      toast(list.length > 1 ? `${list.length}曲を削除しました` : '削除しました', () => mark(false).catch(() => toast('元に戻せませんでした')));
    } catch { for (const t of list) t.deleted = false; render(); toast('削除できませんでした'); }
  }

  /* ---------- プレイヤーの表示 ---------- */
  function renderPlayer() {
    const t = byId(currentId), playing = !audio.paused;
    showMini();
    document.body.classList.toggle('is-playing', playing);
    if (t) {
      $('miniTitle').textContent = $('nowTitle').textContent = t.title;
      $('nowQuality').textContent = [t.artist, t.lossless && 'ロスレス', t.quality].filter(Boolean).join('・');
      $('nowFav').innerHTML = icon(t.fav ? 'star' : 'starOff');
      $('nowFav').setAttribute('aria-pressed', String(!!t.fav));
    } else if ($('playerSheet').open) $('playerSheet').close();
    for (const b of $$('.js-play')) {
      b.innerHTML = icon(playing ? 'pause' : 'play');
      b.setAttribute('aria-label', playing ? '一時停止' : '再生');
    }
    $('shuffleBtn').classList.toggle('is-on', shuffle);
    $('shuffleBtn').setAttribute('aria-pressed', String(shuffle));
    $('repeatBtn').classList.toggle('is-on', repeat !== 'off');
    $('repeatBtn').setAttribute('aria-label', 'リピート：' + { off: 'オフ', all: '全曲', one: '1曲' }[repeat]);
    $('repeatOne').hidden = repeat !== 'one';
  }
  /* 再生バー：再生中だけ出す。止めたあとは少し待って消える。×か下になぞると、次に自分で再生するまで消える */
  let miniOff = false, miniIdle = true, miniTimer;
  function showMini() {
    const t = byId(currentId), on = !!t && !miniOff && (!audio.paused || !miniIdle);
    $('mini').hidden = !on;
    $('miniShow').hidden = !t || on;
  }
  function wakeMini() { miniOff = false; miniIdle = false; clearTimeout(miniTimer); if (audio.paused) restMini(); }
  function restMini() { clearTimeout(miniTimer); miniTimer = setTimeout(() => { miniIdle = true; showMini(); }, 8000); }
  function hideMini() { miniOff = true; showMini(); }
  $('miniClose').onclick = hideMini;
  $('miniShow').onclick = () => { wakeMini(); showMini(); openPlayer(); };
  function renderTime() {
    const d = Number.isFinite(audio.duration) ? audio.duration : (byId(currentId)?.duration || 0);
    const pos = seeking ? $('seek').value / 1000 * d : audio.currentTime;
    if (!seeking) $('seek').value = d ? Math.round(pos / d * 1000) : 0;
    $('seek').style.setProperty('--pos', `${$('seek').value / 10}%`);
    $('seek').setAttribute('aria-valuetext', `${fmtTime(pos)} / ${fmtTime(d)}`);
    $('miniBar').style.width = `${$('seek').value / 10}%`;
    $('timeNow').textContent = fmtTime(pos);
    $('timeAll').textContent = fmtTime(d);
  }
  const saveState = () => writeJSON(STATE_KEY, { currentId, shuffle, repeat, source, time: audio.currentTime || 0, order: source === 'all' ? null : order.slice(0, 500) });

  // 指でなぞる操作：小さいプレイヤーは左右で曲送り・上で開く、大きいプレイヤーは左右で曲送り・下で閉じる
  function onSwipe(node, actions) {
    let x, y;
    node.addEventListener('touchstart', (e) => { ({ clientX: x, clientY: y } = e.changedTouches[0]); }, { passive: true });
    node.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - x, dy = e.changedTouches[0].clientY - y;
      const name = Math.max(Math.abs(dx), Math.abs(dy)) < 40 ? null
        : Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
      if (name) e.preventDefault();
      actions[name]?.();
    });
  }
  /* 風景：季節と時間帯に合うものを、日と曲ごとに変える。押すと次の景色 */
  const scene = Scenes.player($('scene'));
  let sceneAt = 0, ownFirst = false, labelTimer;   // ownFirst: アーティストの画像を出している
  // 流れている曲のアーティストの画像（自分で選んだ写真か絵 → ポスター）
  function trackImage(t) {
    if (!t) return null;
    const list = artists(), mine = t.artist ? nameKey(t.artist) : list.find((a) => a.tracks.includes(t))?.key;
    const { image, large } = mine ? artistImage(mine) : {};
    return !image ? null : image.startsWith('data:image/') ? { photo: large || image } : Scenes.names.includes(image) ? { scene: image } : null;
  }
  function showScene(name, photo = null) {
    $('scenePhoto').hidden = !photo;
    $('scenePhoto').style.backgroundImage = photo ? `url("${photo}")` : '';
    if (photo) return scene.stop();
    scene.show(name);
    if ($('playerSheet').open) scene.play();
  }
  function pickScene() {
    const { seasonal, always, all } = Scenes.choices(), d = new Date(), own = trackImage(byId(currentId));
    if (own) { sceneAt = own.scene ? all.indexOf(own.scene) : -1; ownFirst = true; return showScene(own.scene, own.photo); }
    ownFirst = false;
    const n = hash(`${d.getMonth()}/${d.getDate()}${currentId}`);
    const group = always.length && (!seasonal.length || n % 5 < 3) ? always : seasonal;   // 季節の風景は5回に2回
    sceneAt = all.indexOf(group[Math.floor(n / 5) % group.length]);
    showScene(all[sceneAt]);
  }
  const openPlayer = () => {
    if ($('playerSheet').open) return;
    $('playerSheet').showModal();
    pickScene(); Ranking.stop();
  };
  $('playerSheet').onclose = () => { wakeMini(); showMini(); scene.stop(); $('sceneLabel').hidden = true; if (tab === 'Ranking' && !opened) renderRanking(); };
  $('fullArt').onclick = () => {
    const { all } = Scenes.choices();
    sceneAt = ownFirst ? 0 : (sceneAt + 1) % all.length;   // アーティストの画像の次は、今の季節の風景から
    ownFirst = false;
    showScene(all[sceneAt]);
    $('sceneLabel').textContent = scene.label();
    $('sceneLabel').hidden = false;
    clearTimeout(labelTimer);
    labelTimer = setTimeout(() => { $('sceneLabel').hidden = true; }, 2000);
  };
  $('miniOpen').onclick = openPlayer;
  $('playerClose').onclick = () => $('playerSheet').close();
  onSwipe($('miniOpen'), { left: next, right: prev, up: openPlayer, down: hideMini });
  onSwipe($('fullArt'), { left: next, right: prev, down: () => $('playerSheet').close() });
  $('nowFav').onclick = () => toggleFav(byId(currentId));
  $('nowEdit').onclick = () => openEdit(byId(currentId));

  /* ---------- 再生 ---------- */
  function buildQueue(ids, firstId) {
    order = [...ids];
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
    wakeMini();
    const same = id === currentId;
    if (same && source === from) return toggle();
    source = from;
    buildQueue(ids, id);
    if (!same) return load(id, true);
    if (audio.paused) start();     // 同じ曲なら途中のまま、続く曲順だけを切り替える
    saveState(); preloadNext();
  }
  function neighbour(step, wrap) {
    const ids = queue.filter((id) => byId(id) && (!byId(id).broken || id === currentId));
    if (!ids.length) return null;
    const i = ids.indexOf(currentId) + step;
    if (i >= 0 && i < ids.length) return ids[i];
    return wrap ? ids[(i + ids.length) % ids.length] : null;
  }
  async function urlFor(id) {
    if (!urls.has(id)) {
      const blob = await getFile(id);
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
      if (id !== currentId && id !== loadingId && id !== neighbour(1, true)) { URL.revokeObjectURL(url); urls.delete(id); }
    }
  }
  async function load(id, play, time = 0, auto = false) {
    const t = byId(id);
    if (!t) return;
    const seq = ++loadSeq;
    loadingId = id;
    try {
      const url = urls.get(id) || await urlFor(id);
      if (seq !== loadSeq || (auto && !want)) return;
      currentId = id;
      rescued = false; wasInterrupted = false;
      heard = 0; lastTime = 0; counted = false;
      audio.src = url;
      if (time) audio.addEventListener('loadedmetadata', () => { if (seq === loadSeq) audio.currentTime = time; }, { once: true });
      if (play) start();
    } catch {
      if (auto) pause();
      return toast(`「${t.title}」を読み込めませんでした`);
    }
    log('load');
    if (nextArt?.id === id) { lockName = nextArt.name; lockArt = nextArt.art; } else pickLockScene();
    nextArt = null;
    showMedia(t);
    clearTimeout(artTimer);
    artTimer = setTimeout(prepareArt, 3000);
    if (document.hidden) stale = true;   // 裏にいる間は画面を描かない（負荷が高いと、iPhoneに止められる）
    else { render(); renderPlayer(); renderTime(); if ($('playerSheet').open) pickScene(); }
    if (play) saveState();
    preloadNext();
  }
  /* ロック画面の表示。電池を使わないよう、絵を描くのは曲が変わるときの1回だけ */
  const LOCK_KEY = 'musicon_lock';
  let lockMode = readJSON(LOCK_KEY, 'still') === 'off' ? 'off' : 'still', lockName = '', lockArt = '';
  // 写真をロック画面用の正方形にする
  async function squarePhoto(src) {
    const img = new Image();
    img.src = src; await img.decode();
    const w = img.naturalWidth, h = img.naturalHeight, n = Math.min(w, h), c = document.createElement('canvas');
    c.width = c.height = 600;
    c.getContext('2d', { willReadFrequently: true }).drawImage(img, (w - n) / 2, (h - n) * .3, n, n, 0, 0, 600, 600);
    return c.toDataURL('image/jpeg', .85);
  }
  function pickLockScene(t = byId(currentId), ahead = false) {
    lockArt = '';
    if (lockMode === 'off' || !('mediaSession' in navigator)) return;
    const own = trackImage(t);
    if (own?.scene) { lockName = own.scene; lockArt = Scenes.filmstrip(own.scene)(12); if (lockArt) return; }
    if (own?.photo) return squarePhoto(own.photo).then((art) => { if (ahead) return art; if (t.id === currentId && lockMode !== 'off') { lockArt = art; showMedia(t); } }).catch(() => {});
    const { seasonal, always, all } = Scenes.choices(), now = [...seasonal, ...always], list = (now.length ? now : all).filter((n) => n !== lockName);
    if (!list.length) return;
    lockName = list[Math.floor(Math.random() * list.length)];
    lockArt = Scenes.filmstrip(lockName)(12);
  }
  // 曲が切り替わる瞬間を軽くするため、次の曲の絵は再生中に用意しておく
  let nextArt = null, artTimer;
  async function prepareArt() {
    const id = neighbour(1, true), t = byId(id), seq = loadSeq;
    if (!t || id === currentId || nextArt?.id === id) return;
    const keep = [lockName, lockArt], made = pickLockScene(t, true), ready = { id, name: lockName, art: lockArt };
    [lockName, lockArt] = keep;
    if (made?.then) ready.art = await made;
    if (seq === loadSeq && ready.art) nextArt = ready;
  }
  function showMedia(t) {
    if (!('mediaSession' in navigator)) return;
    const info = { title: t.title, artist: t.artist || 'ミュージックオン' };
    if (lockArt) info.artwork = [{ src: lockArt, sizes: '600x600', type: lockArt.slice(5, lockArt.indexOf(';')) }];
    navigator.mediaSession.metadata = new MediaMetadata(info);
  }
  // 流れている曲のアーティストや画像を変えたら、すぐ反映する
  function refreshArt() {
    const t = byId(currentId);
    nextArt = null;
    if (!t) return;
    pickLockScene(t); showMedia(t);
    if ($('playerSheet').open) pickScene();
  }
  function showLockMode() { for (const b of $$('[data-lock]')) b.setAttribute('aria-pressed', String(b.dataset.lock === lockMode)); }
  for (const b of $$('[data-lock]')) b.onclick = () => {
    lockMode = b.dataset.lock;
    writeJSON(LOCK_KEY, lockMode);
    nextArt = null;
    showLockMode(); pickLockScene();
    if (byId(currentId)) showMedia(byId(currentId));
  };
  showLockMode();
  /* 裏で再生し続けるための仕組み
     ・iPhoneは、裏で曲が最後まで終わると音の権利を取り上げ、次の曲を始めさせないことがある。
       そこで audio を繰り返し再生にして「終わり」を作らず、終わる直前か、頭に戻った瞬間に次の曲へ差し替える
     ・want は「利用者が再生したいと思っているか」。ほかのアプリの音や電話で止められたときは true のまま残る */
  let want = false, wasInterrupted = false, stale = false, manualSeek = false, endTimer;
  const session = navigator.audioSession;
  audio.loop = true;
  // 止まった原因を調べるための記録（この端末の中だけ。曲名は入れない）
  const LOG_KEY = 'musicon_log', logs = readJSON(LOG_KEY, []);
  function log(what) {
    const d = new Date(), z = (n) => String(n).padStart(2, '0');
    logs.push(`${z(d.getHours())}:${z(d.getMinutes())}:${z(d.getSeconds())} ${document.hidden ? '裏' : '表'} ${what} ${Math.round(audio.currentTime || 0)}/${Math.round(audio.duration || 0)} ${want ? 'W' : '-'}${audio.paused ? 'P' : '>'}R${audio.readyState}N${audio.networkState}${audio.error ? 'E' + audio.error.code : ''} ${session?.state || ''}`);
    logs.splice(0, logs.length - 80);
    writeJSON(LOG_KEY, logs);
  }
  $('logCopy').onclick = async () => {
    const text = [`v${VERSION} ${navigator.userAgent}`, ...logs].join('\n');
    try { await navigator.clipboard.writeText(text); toast('コピーしました'); } catch { toast('コピーできませんでした'); }
  };
  const mediaState = (v) => { if ('mediaSession' in navigator) navigator.mediaSession.playbackState = v; };
  function start() {
    want = true; wasInterrupted = false;
    try { if (session && session.type !== 'playback') session.type = 'playback'; } catch { /* 未対応 */ }
    mediaState('playing');
    audio.play().catch((e) => {
      if (e.name === 'AbortError') return;
      log(e.name);
      if (e.name === 'NotAllowedError' && !document.hidden) { want = false; mediaState('paused'); toast('再生ボタンを押してください'); }
    });
    watch();
  }
  function pause() {
    want = false; wasInterrupted = false;
    clearTimeout(watchTimer); clearTimeout(endTimer);
    mediaState('paused');
    audio.pause();
  }
  function seekTo(time) { manualSeek = true; audio.currentTime = time; }
  // ほかのアプリの音や電話が終わったら続きから流す。イヤホンが抜けて止まったときは、勝手に鳴らさない
  function resume(why) {
    if (!want || !audio.paused || !wasInterrupted || !currentId) return;
    log(why);
    audio.play().then(watch, (e) => log(e.name));
  }
  session?.addEventListener?.('statechange', () => {
    log('session');
    if (session.state === 'interrupted') { if (want) wasInterrupted = true; } else setTimeout(() => resume('再開'), 300);
  });
  // 曲の終わり。wrapped は、もう頭に戻って鳴りはじめているとき
  function finish(wrapped) {
    clearTimeout(endTimer);
    if (!want) return;
    const id = repeat === 'one' ? currentId : neighbour(1, repeat === 'all');
    if (id === currentId) {
      if (wrapped) { heard = 0; lastTime = audio.currentTime; counted = false; log('くり返し'); }
      return;
    }
    if (id) return load(id, true, 0, true);
    pause();
    seekTo(0);
    if (document.hidden) stale = true; else { renderPlayer(); renderTime(); }
  }
  const jumpedBack = () => !manualSeek && lastTime - audio.currentTime > 1 && audio.currentTime < 1.5 && lastTime > (Number.isFinite(audio.duration) ? audio.duration - 2 : 5);
  function nearEnd() {
    const left = audio.duration - audio.currentTime;
    if (!(left < .8) || audio.paused || seeking) return;
    const seq = loadSeq;
    clearTimeout(endTimer);
    endTimer = setTimeout(() => { if (seq === loadSeq && !audio.paused && audio.duration - audio.currentTime < .3) finish(false); }, Math.max(0, left * 1000 - 60));
  }
  // 再生中の表示なのに時間が進まないときは、曲を読み直す。裏にいる間はiPhoneに待たされているだけのことがあるので、読み直さない
  function watch() {
    clearTimeout(watchTimer);
    const id = currentId, at = audio.currentTime;
    watchTimer = setTimeout(() => {
      if (id !== currentId || !want || audio.paused || seeking || audio.currentTime !== at) return;
      log('進まない');
      if (document.hidden) audio.play().catch((e) => log(e.name)); else rescue();
    }, 4000);
  }
  async function rescue() {
    const id = currentId, t = byId(id), seq = loadSeq, at = audio.currentTime || 0;
    if (!t) return;
    const code = `${audio.error ? `E${audio.error.code}` : '停止'}・R${audio.readyState}・N${audio.networkState}`;
    if (rescued) {
      pause();
      toast(`「${t.title}」を再生できませんでした（${t.quality || '形式不明'}・${code}）`, null, 12000);
      return false;
    }
    rescued = true;
    try {
      const file = await getFile(id), bytes = await file.arrayBuffer();
      if (!bytes.byteLength) throw new Error('empty');
      const type = (await Formats.quality(new Blob([bytes]))).type || file.type;
      if (seq !== loadSeq) return true;
      const old = urls.get(id), url = URL.createObjectURL(new Blob([bytes], { type }));
      urls.set(id, url);
      lastTime = at;
      audio.src = url;
      if (at) audio.addEventListener('loadedmetadata', () => { if (seq === loadSeq) audio.currentTime = at; }, { once: true });
      start();
      if (old) URL.revokeObjectURL(old);
      return true;
    } catch {
      if (seq === loadSeq) {
        pause();
        toast(`「${t.title}」の保存データを読めませんでした。一度削除して、追加し直してください`, null, 12000);
      }
      return false;
    }
  }
  function toggle() { audio.paused ? start() : pause(); }
  function next() { const id = neighbour(1, true); if (id) load(id, true); }
  function prev() {
    if (audio.currentTime > 3) return seekTo(0);
    const id = neighbour(-1, true);
    if (id) load(id, true);
  }
  function stop() {
    loadSeq++;
    pause();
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
    if (tab === 'Ranking' && !opened) { if (document.hidden) stale = true; else renderRanking(); }
    run(['plays'], 'readwrite', (s) => s.add(play)).catch(() => {});
  }
  audio.onseeking = () => { if (jumpedBack()) { countPlay(); finish(true); } lastTime = audio.currentTime; };   // 早送りした分は数えない
  audio.onseeked = () => { manualSeek = false; };

  audio.onplay = () => { miniIdle = false; clearTimeout(miniTimer); if (document.hidden) stale = true; else renderPlayer(); saveState(); };
  audio.onpause = () => {
    log('止まる');
    if (want && session?.state === 'interrupted') wasInterrupted = true;
    // 割り込みでなければ（イヤホンが抜けたなど）、自分で止めたのと同じ扱いにする
    setTimeout(() => { if (audio.paused && !wasInterrupted) want = false; }, 1500);
    mediaState('paused');
    restMini();
    if (document.hidden) stale = true; else renderPlayer();
    saveState();
  };
  audio.onplaying = () => { log('鳴る'); skipCount = 0; wasInterrupted = false; mediaState('playing'); setMediaButtons(); };
  audio.ontimeupdate = () => {
    if (jumpedBack()) { countPlay(); finish(true); return; }
    countPlay(); nearEnd();
    if (!document.hidden) renderTime();
  };
  audio.onloadedmetadata = () => {
    const t = byId(currentId);
    if (t && !t.duration && Number.isFinite(audio.duration)) { t.duration = audio.duration; putMeta(t).catch(() => {}); }
    renderTime();
  };
  audio.onended = () => {   // 繰り返し再生が効かない環境のための控え
    log('終わり');
    countPlay();
    if (repeat === 'one' || neighbour(1, repeat === 'all') === currentId) { heard = 0; lastTime = 0; counted = false; seekTo(0); return start(); }
    finish(false);
  };
  audio.onerror = async () => {
    if (!currentId || !audio.getAttribute('src')) return;
    const seq = loadSeq;
    log('エラー');
    if (await rescue() !== false || seq !== loadSeq) return;
    renderPlayer();
    if (++skipCount < queue.length) { const id = neighbour(1, false); if (id) load(id, true); }
  };

  for (const b of $$('.js-play')) b.onclick = toggle;
  for (const b of $$('.js-next')) b.onclick = next;
  $('prevBtn').onclick = prev;
  $('shuffleBtn').onclick = () => {
    shuffle = !shuffle;
    buildQueue(order, currentId);
    renderPlayer(); saveState(); preloadNext(); prepareArt();
  };
  $('repeatBtn').onclick = () => {
    repeat = { off: 'all', all: 'one', one: 'off' }[repeat];
    renderPlayer(); saveState();
  };
  $('seek').oninput = () => { seeking = true; renderTime(); };
  $('seek').onchange = () => {
    if (Number.isFinite(audio.duration)) seekTo($('seek').value / 1000 * audio.duration);
    seeking = false; renderTime();
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { if (currentId) { log('裏へ'); saveState(); } return; }
    if (currentId) log('表へ');
    if (stale || tab === 'Mix' || opened === 'daylist') render();   // 時間帯が変わっていたら daylist も変える
    if (stale) { stale = false; if ($('playerSheet').open) pickScene(); }
    renderPlayer(); renderTime();
    resume('表で再開');
    if (want && !audio.paused) watch();
  });

  // iPhoneでは再生が始まってから登録しないと「10秒送り」になることがあるため、再生のたびに呼ぶ
  function setMediaButtons() {
    if (!('mediaSession' in navigator)) return;
    const on = (name, fn) => { try { navigator.mediaSession.setActionHandler(name, fn); } catch { /* 未対応 */ } };
    on('play', start);
    on('pause', pause);
    on('previoustrack', prev);
    on('nexttrack', next);
    on('seekbackward', null);
    on('seekforward', null);
    on('seekto', (d) => seekTo(d.seekTime));
  }
  setMediaButtons();

  /* ---------- 曲の追加・編集・削除 ---------- */
  // 再生できるかを確かめ、長さを調べる。再生部品は1つを使い回し、終わるたびに手放す
  const tester = new Audio();
  function probe(file) {
    return new Promise((resolve) => {
      const url = URL.createObjectURL(file);
      const done = (r) => {
        clearTimeout(timer);
        tester.onerror = tester.onloadedmetadata = null;
        tester.removeAttribute('src'); tester.load();
        URL.revokeObjectURL(url);
        resolve(r);
      };
      const timer = setTimeout(() => done({ ok: true, duration: 0 }), 3000);
      tester.preload = 'metadata';
      tester.onloadedmetadata = () => done({ ok: true, duration: Number.isFinite(tester.duration) ? tester.duration : 0 });
      tester.onerror = () => done({ ok: false });
      tester.src = url; tester.load();
    });
  }
  const setAdd = (text, disabled) => { $('addOpen').textContent = disabled ? text : '追加'; $('addOpen').disabled = disabled; for (const b of $$('.js-add')) { b.textContent = !disabled && b.id === 'pickFiles' ? 'ファイルから追加' : !disabled && b.closest('#addSheet') ? 'ファイルから追加' : text; b.disabled = disabled; } for (const b of $$('.js-video')) b.disabled = disabled; };
  for (const b of $$('.js-add')) b.onclick = () => { importTo = b.id === 'pickFiles' ? opened : null; $('addSheet').close(); $('fileInput').click(); };
  for (const b of $$('.js-video')) b.onclick = () => { importTo = b.id === 'pickVideo' ? opened : null; $('addSheet').close(); $('videoInput').click(); };
  // ZIPなら中の曲を1つずつ取り出す（フォルダごと圧縮したものをまとめて追加できる）
  async function expand(file) {
    if (!/\.zip$/i.test(file.name) && file.type !== 'application/zip') return [file];
    try {
      const { names, get } = await Backup.unzip(file);
      return names.filter((n) => !n.endsWith('/') && !/(^|\/)(__MACOSX\/|\.)|\.json$/.test(n)).map((n) => {
        const name = n.split('/').pop();
        return { name, read: async () => { const b = await get(n); return new File([b], name, { type: b.type }); } };
      });
    } catch { return [file]; }
  }
  $('fileInput').onchange = $('videoInput').onchange = async (e) => {
    let files = [...e.target.files];
    if (!files.length) return;
    if (!db) return toast('保存場所を開けていません。アプリを完全に閉じて、開き直してください');
    let added = 0, fixed = 0, dup = 0, full = false;
    const unknown = [], failed = [], fresh = [], batch = [];   // batch: 今回選んだ曲（追加済みの曲も含む）
    setAdd('準備中', true);
    files = (await Promise.all(files.map(expand))).flat();
    for (const [i, item] of files.entries()) {
      setAdd(`${i + 1}/${files.length}`, true);
      let file = item;
      if (item.read) {
        try { file = await item.read(); } catch { failed.push(item.name); continue; }
      }
      const same = alive().find((t) => t.fileName === file.name && (t.sourceSize ?? t.size) === file.size);
      if (same && !same.broken) { dup++; batch.push(same.id); continue; }
      try {
        const { blob, q, ok, duration } = await Formats.prepare(file, probe);
        if (!ok) { unknown.push(file.name); continue; }
        if (same) {   // 壊れていた曲は、プレイリストやお気に入りを残したまま中身だけ入れ直す
          Object.assign(same, { broken: false, size: blob.size, duration, quality: q.label, lossless: !!q.lossless });
          await putTrack(same, blob);
          const old = urls.get(same.id);
          if (old) { URL.revokeObjectURL(old); urls.delete(same.id); }
          if (same.id === currentId) await load(same.id, false);
          fixed++;
          batch.push(same.id);
          render();
          continue;
        }
        const t = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          title: file.name.replace(/\.[^.]+$/, ''), fileName: file.name,
          size: blob.size, sourceSize: file.size, duration,
          quality: q.label, lossless: !!q.lossless, fav: false, addedAt: Date.now() + i
        };
        await putTrack(t, blob);
        tracks.push(t);
        if (queue.length && source === 'all') { queue.push(t.id); order.push(t.id); }
        added++;
        batch.push(t.id);
        fresh.push(t);
        render();
      } catch (err) {
        if (err?.name === 'QuotaExceededError') { full = true; break; }
        failed.push(`${file.name}（${err?.name || '不明'}）`);
      }
    }
    e.target.value = '';
    setAdd('曲を追加', false);
    render();
    const msg = [];
    if (added) msg.push(`${added}曲を追加しました`);
    if (fixed) msg.push(`${fixed}曲を直しました`);
    if (dup) msg.push(`${dup}曲はアプリに入っているので、それを使います`);
    if (unknown.length) msg.push(`対応していない形式か、音の入っていない動画：${unknown[0]}${unknown.length > 1 ? ` ほか${unknown.length - 1}件` : ''}`);
    if (failed.length) msg.push(`読み込みか保存に失敗：${failed[0]}${failed.length > 1 ? ` ほか${failed.length - 1}件` : ''}`);
    if (full) msg.push('端末の空き容量が足りません');
    if (added) keepStorage();
    const list = [...new Set(batch)], p = playlistById(importTo), bad = unknown.length || failed.length || full;
    if (bad || !list.length) toast(msg.join('。'), null, 12000);
    if (!list.length) return;
    if (p) {
      const next = [...new Set([...p.trackIds, ...list])], n = next.length - p.trackIds.length;
      p.trackIds = next;
      $('pickSheet').close();
      syncQueue(p); savePlaylist(p);
      const text = n ? `「${p.name}」に${n}曲入れました` : `もう「${p.name}」に入っています`;
      if (fresh.length) nameTracks(fresh, { note: bad ? '' : text + '。' });
      else if (!bad) toast(text);
    } else openMove(list, { head: `選んだ${list.length}曲を入れるプレイリスト`, skip: 'あとで', note: bad ? '' : msg.join('。') + '。', fresh });
  };
  const keepStorage = () => navigator.storage?.persist?.().catch(() => {});

  function checkRow(value, text, checked) {
    const label = el('label', 'check'), box = el('input');
    box.type = 'checkbox'; box.value = value; box.checked = checked;
    label.append(box, el('span', '', text));
    return label;
  }
  const checkedIds = (id) => [...$(id).querySelectorAll('input:checked')].map((b) => b.value);

  /* 曲名とアーティストの入力 */
  // よく聴く順（再生回数 → 曲数）のアーティスト
  function favoriteArtists() {
    const byFile = fileMap(), find = playedTrack(byFile), count = new Map();
    for (const p of plays) { const t = find(p); if (t) count.set(t.id, (count.get(t.id) || 0) + 1); }
    return artists().filter((a) => !/^\p{N}+$/u.test(a.key))
      .map((a) => ({ ...a, plays: a.tracks.reduce((n, t) => n + (count.get(t.id) || 0), 0) }))
      .sort((a, b) => b.plays - a.plays || b.tracks.length - a.tracks.length);
  }
  // 入力欄の下に候補を並べる。文字を打つと絞り込む
  function chipsFor(input, box) {
    let list = [];
    const draw = () => {
      const q = plain(input.value), now = nameKey(input.value), exact = list.some((a) => a.key === now);
      const shown = list.filter((a) => exact || plain(a.name).includes(q)).slice(0, 20);
      box.replaceChildren(...shown.map((a) => {
        const b = el('button', 'chip', a.name);
        b.type = 'button';
        b.setAttribute('aria-pressed', String(a.key === now));
        b.onclick = () => { input.value = a.key === now ? '' : a.name; input.blur(); const at = [box.scrollTop, box.scrollLeft]; draw(); [box.scrollTop, box.scrollLeft] = at; };
        return b;
      }));
    };
    input.addEventListener('input', draw);
    return { set(all) { list = all; draw(); box.scrollTop = 0; }, draw };
  }
  const editChips = chipsFor($('editArtist'), $('editChips')), artistChips = chipsFor($('artistInput'), $('artistChips'));
  // 「A - 曲」「曲 / A」のような曲名を、アーティストと曲名に分ける
  function splitFor(t, groups) {
    const m = splitTitle(t.title);
    if (!m) return null;
    const known = (x) => groups.get(nameKey(x)), size = (x) => known(x)?.tracks.length || 0, mine = nameKey(t.artist || '');
    const [a, b] = [m[1].trim(), m[2].trim()];
    if (/^\p{N}*$/u.test(nameKey(a)) || !nameKey(b)) return null;   // 「01 - 曲」は番号とみなす
    if (mine && mine !== nameKey(a) && mine !== nameKey(b)) return null;
    const second = mine ? mine === nameKey(b) : size(b) > size(a), artist = second ? b : a;
    return { artist: t.artist || known(artist)?.name || artist, title: second ? a : b };
  }
  const groupMap = (list) => new Map(list.map((a) => [a.key, a]));

  let editSeq = null;   // 1曲ずつ続けて入力するとき { list, i }
  let editDone = null;  // 入力の画面を閉じたあとにすること
  function openEdit(t, { list = null, i = 0, done = null } = {}) {
    editSeq = list && { list, i };
    editDone = done;
    fillEdit(t);
    $('editSheet').showModal();
  }
  function fillEdit(t) {
    editingId = t.id;
    $('editTitle').value = t.title;
    $('editArtist').value = t.artist || '';
    const favs = favoriteArtists(), s = splitFor(t, groupMap(favs));
    editChips.set(favs);
    const split = $('editSplit');
    split.hidden = !s;
    split.textContent = '曲名からアーティストを分ける';
    split.onclick = () => {
      $('editTitle').value = s.title; $('editArtist').value = s.artist; editChips.draw();
      split.textContent = '曲名とアーティストを入れ替える';
      split.onclick = () => { [$('editTitle').value, $('editArtist').value] = [$('editArtist').value, $('editTitle').value]; editChips.draw(); };
    };
    const last = !editSeq || editSeq.i === editSeq.list.length - 1;
    $('editSave').textContent = last ? '保存' : `次へ（${editSeq.i + 1}/${editSeq.list.length}）`;
    $('editInfo').textContent = [t.quality, t.duration && fmtTime(t.duration), fmtSize(t.size)].filter(Boolean).join('・');
    $('editPlaylists').replaceChildren(...(playlists.length
      ? playlists.map((p) => checkRow(p.id, p.name, p.trackIds.includes(t.id)))
      : [el('p', 'caption', '「曲」の画面で作ると、ここで選べます。')]));
  }
  $('editSheet').onclose = () => { const done = editDone; editDone = editSeq = null; done?.(); };
  $('editForm').onsubmit = async (e) => {
    const t = byId(editingId), title = $('editTitle').value.trim();
    if (!t || !title) return e.preventDefault();
    t.title = title;
    t.artist = $('editArtist').value.trim();
    const chosen = checkedIds('editPlaylists');
    const changed = playlists.filter((p) => p.trackIds.includes(t.id) !== chosen.includes(p.id));
    for (const p of changed) {
      p.trackIds = chosen.includes(p.id) ? [...p.trackIds, t.id] : p.trackIds.filter((id) => id !== t.id);
      syncQueue(p);
    }
    if (editSeq && editSeq.i < editSeq.list.length - 1) {
      e.preventDefault();
      document.activeElement?.blur();
      fillEdit(editSeq.list[++editSeq.i]);
      $('editSheet').scrollTop = $('editForm').scrollTop = 0;
    }
    render(); renderPlayer();
    if (t.id === currentId) refreshArt();
    try { await putMeta(t); await Promise.all(changed.map(putPlaylist)); } catch { toast('保存できませんでした'); }
  };

  // 何曲かまとめて入力する。done は画面を閉じたあとにすること
  let batchName = null;
  function nameTracks(list, { note = '', done = null } = {}) {
    if (!list.length) return done?.();
    if (list.length === 1) return openEdit(list[0], { done });
    const favs = favoriteArtists(), groups = groupMap(favs);
    batchName = { list, done, split: list.map((t) => [t, splitFor(t, groups)]).filter(([, s]) => s) };
    const { split } = batchName, eg = split[0];
    $('artistHead').textContent = `${list.length}曲の曲名・アーティスト`;
    $('artistNote').textContent = note + (eg ? `自動で分けると、「${eg[0].title}」は、曲名「${eg[1].title}」・アーティスト「${eg[1].artist}」になります。` : '');
    $('artistNote').hidden = !$('artistNote').textContent;
    $('artistSplit').hidden = !split.length;
    $('artistSplit').textContent = `曲名から自動で分ける（${split.length}曲）`;
    $('artistInput').value = '';
    artistChips.set(favs);
    $('artistSheet').showModal();
  }
  $('artistSheet').onclose = () => { const done = batchName?.done; batchName = null; done?.(); };
  async function setNames(changes, text) {
    const was = changes.map(([t]) => [t, { title: t.title, artist: t.artist || '' }]);
    const apply = async (list) => {
      for (const [t, v] of list) Object.assign(t, v);
      render(); renderPlayer();
      if (list.some(([t]) => t.id === currentId)) refreshArt();
      await run(['tracks'], 'readwrite', (s) => { for (const [t] of list) s.put(t); });
    };
    picked = null;
    try {
      await apply(changes);
      toast(text, () => apply(was).catch(() => toast('元に戻せませんでした')));
    } catch { for (const [t, v] of was) Object.assign(t, v); render(); toast('保存できませんでした'); }
  }
  $('artistForm').onsubmit = (e) => {
    const artist = $('artistInput').value.trim();
    if (!artist) return e.preventDefault();
    setNames(batchName.list.map((t) => [t, { artist }]), `${batchName.list.length}曲を「${artist}」にしました`);
  };
  $('artistSplit').onclick = () => {
    const { split } = batchName;
    $('artistSheet').close();
    setNames(split, `${split.length}曲を分けました`);
  };
  $('artistEach').onclick = () => {
    const { list, done } = batchName;
    batchName = null;
    $('artistSheet').close();
    picked = null; render();
    openEdit(list[0], { list, done });
  };
  $('editDelete').onclick = () => {
    $('editSheet').close();
    const t = byId(editingId);
    if (t) removeTracks([t]);
  };

  /* ---------- ミックス（Daily Mix・daylist・プレイリスト） ---------- */
  function listOf(key) {
    if (key === 'all') return { title: 'すべての曲', tracks: alive() };
    if (key === 'fav') return { title: 'お気に入り', tracks: alive().filter((t) => t.fav), empty: '曲の右の星を押すと、ここに入ります。' };
    if (key === 'none') {
      const used = new Set(playlists.flatMap((p) => p.trackIds));
      return { title: '未分類', tracks: alive().filter((t) => !used.has(t.id)), empty: 'すべての曲がプレイリストに入っています。' };
    }
    if (key.startsWith('artist:')) {
      const a = artists().find((x) => 'artist:' + x.key === key);
      return a && { title: a.name, tracks: a.tracks, artist: true };
    }
    if (key === 'daily' || key === 'daylist') {
      const find = playedTrack(fileMap());
      const log = plays.map((p) => ({ id: find(p)?.id, at: p.at })).filter((p) => p.id);
      if (key === 'daily') return { title: 'Daily Mix', mix: true, look: 'daily', sub: 'よく聴く曲と、しばらく聴いていない曲。毎朝5時に入れ替わります', tracks: Mix.daily(alive(), log) };
      const d = Mix.daylist(alive(), log);
      return { ...d, mix: true, short: `${d.until}時まで`, sub: `daylist・${d.until}時まで。` + (d.learning ? '聴くほど、この時間の好みに近づきます' : 'この曜日と時間によく聴く曲から選んでいます') };
    }
    const p = playlistById(key);
    return p && { title: p.name, tracks: p.trackIds.map(byId).filter(Boolean), playlist: p };
  }
  const minutes = (list) => `${list.length}曲・${fmtTime(list.reduce((n, t) => n + (t.duration || 0), 0))}`;
  function playList(key) {
    const list = ids(listOf(key).tracks);
    if (!list.length) return;
    wakeMini();
    if (source === key && list.includes(currentId)) return toggle();
    source = key;
    buildQueue(list);
    load(queue[0], true);
  }
  function renderMix() {
    const has = alive().length > 0;
    $('mixCards').replaceChildren(...['daily', 'daylist'].map((key) => {
      const d = listOf(key), card = el('div', `card card--${d.look}`), open = el('button', 'card__open'), text = el('span', 'card__text');
      open.type = 'button';
      open.innerHTML = icon(d.look);
      text.append(el('span', 'card__title', d.title),
        el('span', 'card__sub', !has ? '曲を追加すると、自動で作られます' : key === 'daily' ? `今日の${d.tracks.length}曲` : `daylist・${d.short}`));
      open.append(text);
      open.onclick = () => openList(key);
      const playBtn = button('btn btn--primary btn--icon card__play', `${d.title}を再生`, () => playList(key), 'play');
      playBtn.disabled = !has;
      card.append(open, playBtn);
      return card;
    }));
    const recent = [...alive()].sort((a, b) => b.addedAt - a.addedAt).slice(0, 10);
    $('recentBlock').hidden = !has;
    $('recentList').replaceChildren(...recent.map((t) => trackRow(t, () => playFrom(ids(recent), t.id, 'filter'))));
  }
  function renderDetail(list) {
    const p = list.playlist, key = opened, songs = shownTracks();
    $('detailCover').replaceChildren(coverEl(key, list.title, true));
    $('detailSub').textContent = list.sub || `${p ? 'プレイリスト・' : list.artist ? 'アーティスト・' : ''}${minutes(list.tracks)}`;
    $('detailMenu').hidden = !p && !list.artist;
    $('detailEdit').hidden = !p && !list.mix;
    $('detailEdit').textContent = p ? '曲を入れる' : '保存する';
    $('detailEdit').disabled = !p && !list.tracks.length;
    $('detailPlay').disabled = !list.tracks.length;
    $('emptyDetail').hidden = songs.length > 0;
    $('emptyDetail').textContent = list.tracks.length ? '当てはまる曲がありません。' : p ? '下の「曲を入れる」から、まとめて入れられます。' : list.empty || '曲を追加すると、自動で作られます。';
    $('detailTracks').replaceChildren(...songs.map((t) => trackRow(t, () => playFrom(ids(listOf(key).tracks), t.id, key))));
  }
  function showFind(on) { $('detailFind').hidden = !on; $('detailFindOpen').setAttribute('aria-pressed', String(on)); }
  $('detailFindOpen').onclick = () => {
    const on = $('detailFind').hidden;
    showFind(on); $('detailSearch').value = '';
    render();
    if (on) $('detailSearch').focus();
  };
  $('detailSearch').oninput = () => { render(); scrollTo(0, 0); };
  $('detailBack').onclick = () => { opened = null; render(); scrollTo(0, backTo); };
  $('detailPlay').onclick = () => playList(opened);
  $('detailEdit').onclick = () => {
    const list = listOf(opened);
    if (list.playlist) return openPick(list.playlist);
    const d = new Date();
    const p = { id: `p${Date.now()}`, name: `${list.title} ${d.getMonth() + 1}/${d.getDate()}`, trackIds: ids(list.tracks), cover: anyCover(), createdAt: Date.now() };
    playlists.push(p);
    savePlaylist(p);
    toast(`「${p.name}」をプレイリストに保存しました`);
  };

  async function savePlaylist(p) {
    render();
    try { await putPlaylist(p); } catch { toast('保存できませんでした'); }
  }
  // 再生中のプレイリストを変えたら、続く曲順にもすぐ反映する
  function syncQueue(p) {
    if (source !== p.id) return;
    order = [...p.trackIds];
    queue = queue.filter((id) => id === currentId || order.includes(id));
    queue.push(...order.filter((id) => !queue.includes(id)));
    preloadNext();
  }
  function openPick(p) {
    if (!alive().length) return toast('先に「曲」の画面で曲を追加してください');
    $('pickHead').textContent = `「${p.name}」に入れる曲`;
    $('pickSearch').value = '';
    $('pickList').replaceChildren(...alive().map((t) => checkRow(t.id, t.title, p.trackIds.includes(t.id))));
    $('pickSheet').showModal();
    $('pickList').scrollTop = 0;
  }
  $('pickSearch').oninput = () => {
    const q = $('pickSearch').value.trim().toLowerCase();
    for (const r of $('pickList').children) r.hidden = !r.textContent.toLowerCase().includes(q);
  };
  $('pickSearch').onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); e.target.blur(); } };
  $('pickForm').onsubmit = () => {
    const p = playlistById(opened), chosen = checkedIds('pickList');
    p.trackIds = [...p.trackIds.filter((id) => chosen.includes(id)), ...chosen.filter((id) => !p.trackIds.includes(id))];
    syncQueue(p); savePlaylist(p);
  };
  let naming = null;   // { p: 名前を変えるプレイリスト, then: 作ったあとにすること }
  function openName(p, then = null, name = '') {
    naming = { p, then };
    $('nameInput').value = p ? p.name : name;
    $('playlistDelete').hidden = $('playlistCover').hidden = !p;
    $('nameSheet').showModal();
    if (!p) $('nameInput').focus();
  }
  $('playlistNew').onclick = () => { $('addSheet').close(); openName(null); };
  $('detailMenu').onclick = () => { const p = playlistById(opened); p ? openName(p) : openCover(opened); };
  $('playlistCover').onclick = () => { $('nameSheet').close(); openCover(opened); };
  $('nameForm').onsubmit = () => {
    const name = $('nameInput').value.trim();
    if (!name) return;
    if (naming.p) { naming.p.name = name; return savePlaylist(naming.p); }
    const p = { id: `p${Date.now()}`, name, trackIds: [], cover: anyCover(), createdAt: Date.now() };
    playlists.push(p);
    if (naming.then) return naming.then(p);
    openList(p.id);
    savePlaylist(p);
  };
  $('playlistDelete').onclick = async () => {
    $('nameSheet').close();
    const p = playlistById(opened), at = playlists.indexOf(p);
    playlists.splice(at, 1);
    opened = null;
    if (source === p.id) source = 'filter';   // 再生中の曲順はそのまま続ける
    render();
    try {
      await run(['playlists'], 'readwrite', (s) => s.delete(p.id));
      toast('プレイリストを削除しました（曲は残っています）', () => { playlists.splice(at, 0, p); savePlaylist(p); });
    } catch { playlists.splice(at, 0, p); render(); toast('削除できませんでした'); }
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
    const find = playedTrack(fileMap()), map = new Map();
    for (const p of plays) {
      if (p.at < from || p.at >= to) continue;
      const t = find(p);
      const key = t ? t.id : p.fileName;
      const r = map.get(key) || { track: t, title: t ? t.title : p.title, count: 0, last: 0 };
      r.count++; r.last = Math.max(r.last, p.at);
      map.set(key, r);
    }
    const top = [...map.values()].sort((a, b) => b.count - a.count || b.last - a.last);
    top.forEach((r, i) => { r.rank = i + 1; });   // 同じ回数なら、最近聴いた曲が上
    return top.slice(0, 10);
  }
  function renderRanking() {
    const range = periodRange(periodBack), top = ranking(range);
    $('rankName').textContent = { week: ['今週', '先週', '週間'], month: ['今月', '先月', '月間'], year: ['今年', '去年', '年間'] }[period][Math.min(periodBack, 2)];
    $('rankLabel').textContent = periodLabel(range);
    $('rankNext').disabled = periodBack === 0;
    $('rankPrev').disabled = !plays.some((p) => p.at < range[0]);
    $('emptyRank').hidden = top.length > 0;
    const list = top.filter((r) => r.track).map((r) => r.track.id), groups = groupMap(artists()), chosen = readJSON(ARTISTS_KEY, {}), used = new Set();
    Ranking.draw($('rankList'), top.map((r) => {
      const t = r.track, name = t ? splitFor(t, groups) : null, artist = name?.artist || t?.artist || '';
      // 画像：自分で選んだ画像 → アーティストのポスター → 曲ごとに決まった風景（同じ画面で重ならないように）
      const key = nameKey(artist), { image: own, large } = t && artist ? artistImage(key, chosen) : { image: null };
      const place = (k) => k.replace(/(Day|Morning|Noon|Evening|Night|Spring|Summer|Autumn|Winter|Snow|Blue|Violet|Sakura)$/, '');   // 季節や時間だけが違う絵は、同じ場所とみなす
      let image = own, photo = null, flip = false;
      if (!image) { const all = Scenes.moody.length ? Scenes.moody : Scenes.names; let n = hash(t ? t.id : r.title), left = all.length; while (used.has(place(all[n % all.length])) && left--) n++; image = all[n % all.length]; used.add(place(image)); }
      else if (image.startsWith('data:image/')) { photo = large || image; image = null; }
      else { flip = used.has(image); flip ? used.delete(image) : used.add(image); }   // 同じアーティストが続くときは、左右を逆にして変化をつける
      return { rank: r.rank, title: name?.title || r.title, artist: t ? artist : '削除済み', count: r.count, scene: image, photo, flip, playing: !!t && t.id === currentId, onclick: t ? () => playFrom(list, t.id, 'ranking') : null };
    }));
  }
  for (const b of $$('[data-period]')) {
    b.onclick = () => {
      period = b.dataset.period; periodBack = 0;
      for (const o of $$('[data-period]')) o.setAttribute('aria-pressed', String(o === b));
      renderRanking();
    };
  }
  $('rankPrev').onclick = () => { periodBack++; renderRanking(); };
  $('rankNext').onclick = () => { periodBack--; renderRanking(); };

  /* ---------- バックアップ ---------- */
  function renderMore() {
    const last = readJSON(BACKUP_KEY, null), size = alive().reduce((n, t) => n + t.size, 0);
    $('backupInfo').textContent = `今の大きさ：約${fmtSize(size)}　前回の保存：` + (last ? new Date(last).toLocaleDateString('ja-JP') : 'まだありません');
    $('backupBtn').disabled = backupBusy || !alive().length;
    $('version').textContent = `バージョン ${VERSION}`;
  }
  let backupBusy = false;
  $('backupBtn').onclick = async () => {
    const b = $('backupBtn');
    backupBusy = true; b.disabled = true;
    $('backupFiles').hidden = true;
    try {
      const data = { tracks: alive(), playlists, plays, artistCovers: readJSON(ARTISTS_KEY, {}), artistPhotos: Object.fromEntries(photos) };
      const files = await Backup.make(data, getFile, (p) => { b.textContent = `準備中 ${p}%`; });
      // iPhoneの保存画面はボタンを押した直後しか開けないため、準備のあとに保存ボタンを出す
      $('backupFiles').replaceChildren(el('p', 'caption', files.length > 1
        ? `大きいので${files.length}個に分けました。全部保存してください。`
        : '準備できました。「"ファイル"に保存」を選び、iCloud Driveなどに入れてください。'),
      ...files.map((f, i) => {
        const s = el('button', 'btn btn--primary', files.length > 1 ? `${i + 1}個目を保存（${fmtSize(f.size)}）` : `保存する（${fmtSize(f.size)}）`);
        s.type = 'button';
        s.onclick = async () => {
          if (!await saveFile(f)) return;
          s.classList.remove('btn--primary');
          s.textContent = files.length > 1 ? `${i + 1}個目 保存しました` : '保存しました';
          if (![...$('backupFiles').querySelectorAll('.btn--primary')].length) { writeJSON(BACKUP_KEY, Date.now()); renderMore(); }
        };
        return s;
      }));
      $('backupFiles').hidden = false;
    } catch { toast('バックアップを作れませんでした'); }
    b.textContent = 'バックアップを作る';
    backupBusy = false; b.disabled = false;
  };
  async function saveFile(file) {
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file] }); return true; } catch (e) { if (e.name === 'AbortError') return false; }
    }
    const a = el('a'), url = URL.createObjectURL(file);
    a.href = url; a.download = file.name;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 600e3);
    return true;
  }

  $('restoreBtn').onclick = () => $('restoreInput').click();
  $('restoreInput').onchange = async (e) => {
    const files = [...e.target.files], b = $('restoreBtn');
    if (!files.length) return;
    b.disabled = true;
    let added = 0, bad = 0, full = false;
    const missing = new Set();
    for (const file of files) {
      try {
        const { data, song } = await Backup.open(file);
        const same = new Map();   // バックアップ内の曲id -> この端末の曲id
        for (const [i, t] of data.tracks.entries()) {
          b.textContent = `戻しています ${i + 1}/${data.tracks.length}`;
          const found = byId(t.id) || alive().find((x) => x.fileName === t.fileName && (x.sourceSize ?? x.size) === (t.sourceSize ?? t.size));
          const have = found && !found.broken ? found : null;
          if (have) {
            same.set(t.id, have.id); missing.delete(t.id);
            if (t.fav && !have.fav) { have.fav = true; await putMeta(have); }
            continue;
          }
          const blob = await song(t.id);
          if (!blob) { missing.add(t.id); continue; }
          const copy = { ...(found || t), size: t.size, broken: false, deleted: false };
          if (found) same.set(t.id, copy.id);
          await putTrack(copy, blob);
          tracks = tracks.filter((x) => x.id !== copy.id);
          tracks.push(copy);
          missing.delete(t.id);
          added++;
        }
        const idOf = (id) => same.get(id) || id;
        for (const p of data.playlists) {
          const list = p.trackIds.map(idOf), have = playlistById(p.id);
          const next = have ? { ...have, trackIds: [...new Set([...have.trackIds, ...list])] } : { ...p, trackIds: list };
          await putPlaylist(next);
          if (have) playlists[playlists.indexOf(have)] = next; else playlists.push(next);
        }
        const known = new Set(plays.map((p) => p.trackId + p.at));
        const fresh = data.plays.map((p) => ({ ...p, trackId: idOf(p.trackId) })).filter((p) => !known.has(p.trackId + p.at));
        await run(['plays'], 'readwrite', (s) => { for (const p of fresh) s.add(p); });
        plays.push(...fresh);
        const mine = readJSON(ARTISTS_KEY, {});
        for (const [k, v] of Object.entries(data.artistPhotos || {})) if (!mine[k]) await setPhoto(k, v);
        writeJSON(ARTISTS_KEY, { ...data.artistCovers, ...readJSON(ARTISTS_KEY, {}) });
      } catch (err) {
        if (err && err.name === 'QuotaExceededError') { full = true; break; }
        bad++;
      }
    }
    e.target.value = '';
    b.disabled = false;
    b.textContent = 'バックアップから戻す';
    tracks.sort((x, y) => x.addedAt - y.addedAt);
    playlists.sort((x, y) => x.createdAt - y.createdAt);
    render();
    keepStorage();
    const msg = [];
    if (full) msg.push('端末の空き容量が足りません');
    if (bad) msg.push(`${bad}個はバックアップとして読めませんでした`);
    if (bad < files.length) msg.push(added ? `${added}曲と記録を戻しました` : '記録を戻しました（曲はそろっています）');
    if (missing.size) msg.push(`残り${missing.size}曲は、分けて保存した別のファイルに入っています`);
    toast(missing.size && !added ? msg.filter((m) => !m.includes('そろって')).join('。') : msg.join('。'));
  };

  /* ---------- 起動 ---------- */
  new ResizeObserver(() => document.documentElement.style.setProperty('--bottom', `${$('bottom').offsetHeight}px`)).observe($('bottom'));
  // キーボードが出たら、入力欄をその上に置く
  window.visualViewport?.addEventListener('resize', () => {
    const v = window.visualViewport, kb = v.scale > 1.01 ? 0 : Math.max(0, innerHeight - v.height - v.offsetTop);
    document.documentElement.style.setProperty('--kb', `${kb > 100 ? kb : 0}px`);
    document.body.classList.toggle('typing', kb > 100);
  });
  // 以前の版で追加した曲を1曲ずつ点検し、読めるものは新しい保存方法に移す。読めないものには印を付ける
  async function repair() {
    const old = tracks.filter((t) => t.stored !== 2 && !t.broken);
    if (!old.length) return;
    let moved = 0, broken = 0;
    for (const t of old) {
      if (t.deleted) continue;
      try {
        const file = await getFile(t.id), bytes = await file.arrayBuffer();
        const q = await Formats.quality(new Blob([bytes]));
        if (!bytes.byteLength || (t.size && bytes.byteLength !== t.size) || (!q.type && t.quality)) throw new Error('broken');
        t.quality = q.label || t.quality || ''; t.lossless = !!q.lossless;
        await putTrack(t, new Blob([bytes], { type: q.type || file.type }));
        if (t.id !== currentId && urls.has(t.id)) { URL.revokeObjectURL(urls.get(t.id)); urls.delete(t.id); }
        moved++;
      } catch (e) {
        if (e?.name === 'QuotaExceededError') break;
        t.broken = true; broken++;
        await putMeta(t).catch(() => {});
      }
    }
    const old2 = urls.get(currentId);
    if (moved && old2 && audio.paused) {   // 開き直さなくても、新しい保存データで再生する
      const time = audio.currentTime;
      urls.delete(currentId); URL.revokeObjectURL(old2);
      await load(currentId, false, time);
    }
    render(); renderPlayer();
    if (broken) toast(`${broken}曲が読めない状態でした。同じファイルを「曲を追加」から選ぶと直ります`, null, 12000);
    else toast(`${moved}曲を点検し、保存し直しました`);
  }
  (async () => {
    if ('serviceWorker' in navigator && location.protocol !== 'file:') {
      // 新しい版の準備ができたら、使っていないときに切り替えて読み込み直す
      const sw = navigator.serviceWorker, updating = !!sw.controller;
      let changed = false;
      const busy = () => !audio.paused || want || document.hidden || picked || document.querySelector('dialog[open]') || document.querySelector('.js-add').disabled || backupBusy || $('restoreBtn').disabled;
      sw.addEventListener('controllerchange', () => { changed = updating; if (changed && !busy()) location.reload(); });
      sw.register('sw.js').then((reg) => {
        const use = () => { if (changed && !busy()) location.reload(); else if (updating && reg.waiting && !busy()) reg.waiting.postMessage('use-new-version'); };
        reg.addEventListener('updatefound', () => reg.installing?.addEventListener('statechange', () => {
          if (!updating || !reg.waiting) return;
          if (busy()) toast('新しい版があります。再生を止めると切り替わります'); else use();
        }));
        audio.addEventListener('pause', () => setTimeout(use, 1500));
        document.addEventListener('visibilitychange', () => { if (!document.hidden) use(); });
        use();
      }).catch(() => toast('オフラインの準備ができませんでした'));
    }
    showTab('Library');
    try {
      db = await openStore();
      const all = await run(['tracks'], 'readonly', (s) => s.getAll());
      for (const t of all.filter((x) => x.deleted)) purge(t.id).catch(() => {});
      playlists = (await run(['playlists'], 'readonly', (s) => s.getAll())).sort((a, b) => a.createdAt - b.createdAt);
      plays = await run(['plays'], 'readonly', (s) => s.getAll());
      tracks = all.filter((x) => !x.deleted).sort((a, b) => a.addedAt - b.addedAt);
    } catch {
      toast('保存場所を開けませんでした。アプリを完全に閉じて、開き直してください', null, 12000);
    }
    const view = readJSON(VIEW_KEY, 'playlist');
    if (['playlist', 'artist', 'all'].includes(view)) seg = view;
    const st = readJSON(STATE_KEY, {});
    shuffle = !!st.shuffle;
    repeat = ['off', 'all', 'one'].includes(st.repeat) ? st.repeat : 'off';
    render();
    if (byId(st.currentId)) {
      const saved = playlistById(st.source)?.trackIds || st.order;
      source = saved?.includes(st.currentId) ? st.source : 'all';
      buildQueue(source === 'all' ? ids(tracks) : saved, st.currentId);
      await load(st.currentId, false, st.time);
    }
    renderPlayer();
    loadPhotos();
    repair();
  })();
})();
