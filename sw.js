// ファイルを直してGitHubに上げたら、この番号を1つ増やすと端末側も更新されます（app.jsのVERSIONも同じ番号にする）
const VERSION = 26;
// フォントや画像は大きいので、コードとは別に保存して使い回す。差し替えたときだけ、この番号を1つ増やす
const ASSET_VERSION = 1;
importScripts('scenes/list.js');
const PREFIX = 'musicon-';
const CACHE = PREFIX + VERSION;
const ASSETS = PREFIX + 'assets-' + ASSET_VERSION;
const SCENES = ['scenes/core.js', 'scenes/list.js', ...self.SCENE_FILES.map((f) => `scenes/${f}.js`)];
const FILES = ['./', 'style.css', 'app.js', 'icons.js', 'formats.js', 'video.js', 'mix.js', 'ranking.js', 'backup.js', 'manifest.webmanifest'];
const ASSET_FILES = ['rounded-la-500.woff2', 'rounded-la-700.woff2', 'rounded-ja-500.woff2', 'rounded-ja-700.woff2', 'bodoni-num.woff2', 'cassette.png', 'icon-180.png', 'icon-192.png'];

// サーバーに変更があるか確かめ、変わったものだけ受け取る
const fresh = (f) => new Request(f, { cache: 'no-cache' });

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const before = await caches.keys(), assets = await caches.open(ASSETS);
    for (const f of ASSET_FILES) {
      if (await assets.match(f)) continue;
      const old = before.some((k) => /^musicon-\d+$/.test(k)) && await caches.match(f, { ignoreSearch: true });   // 前の版が持っていれば、それを使う
      if (old) await assets.put(f, old); else await assets.add(fresh(f));
    }
    const code = await caches.open(CACHE);
    await code.addAll(FILES.map(fresh));
    await Promise.allSettled(SCENES.map((f) => code.add(fresh(f))));   // 風景が1つ欠けていても、更新は止めない
    // 16以前のアプリには切り替えの合図を送る仕組みがないので、そのときだけ自分で切り替える
    if (before.some((k) => /^musicon-\d+$/.test(k) && +k.slice(PREFIX.length) <= 16)) self.skipWaiting();
  })());
});

// 使っていないときに、アプリから合図が来たら新しい版に切り替える（読み込みの途中で新旧が混ざらないように）
self.addEventListener('message', (e) => { if (e.data === 'use-new-version') self.skipWaiting(); });

self.addEventListener('activate', (e) => {
  // 同じサイトにある他のアプリのキャッシュは消さない
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE && k !== ASSETS).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const code = await caches.open(CACHE), assets = await caches.open(ASSETS), any = { ignoreSearch: true };
    const page = e.request.mode === 'navigate' && /\/(index\.html)?$/.test(new URL(e.request.url).pathname);
    const hit = page ? await code.match('./') : await code.match(e.request, any) || await assets.match(e.request, any);
    if (hit) return hit;
    try { return await fetch(e.request); } catch (err) {
      const home = e.request.mode === 'navigate' && await code.match('./');
      if (home) return home;
      throw err;
    }
  })());
});
