/* MoApp – service worker : tout fonctionne hors ligne */
var CACHE = 'moapp-v4.0.1';
var FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png', './fonts/dm-sans-latin-400-normal.woff2', './fonts/dm-sans-latin-500-normal.woff2', './fonts/dm-sans-latin-700-normal.woff2', './fonts/manrope-latin-700-normal.woff2', './fonts/manrope-latin-800-normal.woff2', './cat/beaufort-lager.jpg', './cat/castel-beer.jpg', './cat/doppel-munich.jpg', './cat/eku-bavaria.jpg', './cat/flag-speciale.jpg', './cat/guinness.jpg', './cat/hagbe.jpg', './cat/imperial-tonic.jpg', './cat/la-beninoise-kankpe.jpg', './cat/la-beninoise.jpg', './cat/pils.jpg', './cat/world-cola.jpg', './cat/youki-cocktail.jpg', './cat/youki-moka-cafe.jpg', './cat/youki-pamplemousse.jpg', './cat/youki-tonic.jpg', './cat/youzou.jpg', './lib/html2canvas.min.js'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE && k.indexOf('moapp-voice') !== 0; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  var url = new URL(e.request.url);
  if (url.pathname.indexOf('/voice/') >= 0) return; /* le moteur vocal est géré par l'appli elle-même */
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(function (hit) {
    if (hit) return hit;
    return fetch(e.request).then(function (res) {
      if (res && res.ok && url.origin === location.origin) {
        var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
      }
      return res;
    }).catch(function () {
      if (e.request.mode === 'navigate') return caches.match('./index.html');
    });
  }));
});
