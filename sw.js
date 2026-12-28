// ファイルを直してGitHubに上げたら、この番号を1つ増やすと端末側も更新されます（app.jsのVERSIONも同じ番号にする）
const VERSION = 16;
importScripts('scenes/list.js');
const PREFIX = 'musicon-';
const CACHE = PREFIX + VERSION;
const SCENES = ['scenes/core.js', 'scenes/list.js', ...self.SCENE_FILES.map((f) => `scenes/${f}.js`)];
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'icons.js', 'formats.js', 'mix.js', 'backup.js', 'rounded-la-500.woff2', 'rounded-la-700.woff2', 'rounded-ja-500.woff2', 'rounded-ja-700.woff2', 'cassette.png', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE)
    .then(async (c) => {
      const fresh = (f) => new Request(f, { cache: 'reload' });
      await c.addAll(FILES.map(fresh));
      await Promise.allSettled(SCENES.map((f) => c.add(fresh(f))));   // 風景が1つ欠けていても、更新は止めない
    })
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  // 同じサイトにある他のアプリのキャッシュは消さない
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE)
    .then((c) => c.match(e.request, { ignoreSearch: true }))
    .then((hit) => hit || fetch(e.request)));
});
