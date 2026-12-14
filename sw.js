// オフライン用 Service Worker：アプリ本体は事前キャッシュ、フォントは実行時キャッシュ
const V = 'kcj-v2';
const CORE = ['./', 'index.html', 'css/style.css', 'js/app.js', 'js/games.js', 'js/store.js', 'js/art.js', 'js/share.js', 'js/i18n.js', 'js/terms.js', 'js/lectures.js', 'js/questions.js', 'js/lec/index.js', 'js/lec/l01.js', 'js/lec/l02.js', 'js/lec/l06.js', 'js/lec/l07.js', 'js/lec/l08.js', 'js/lec/l09.js', 'js/lec/l10.js', 'js/lec/l11.js', 'js/lec/l12.js', 'js/lec/l13.js', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && !k.endsWith('-fonts')).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (u.origin === location.origin) {
    // 本体：ネット優先（更新を早く反映）、失敗時キャッシュ
    e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
  } else if (/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
    e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => { const c = r.clone(); caches.open(V + '-fonts').then(x => x.put(e.request, c)); return r; })));
  }
});
