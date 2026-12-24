// Offline-Speicher. Bei jeder Änderung an der App die Versionsnummer erhöhen.
const VERSION = 'bo-v12';
const SHELL = ['./', 'index.html', 'style.css', 'js/api.js', 'js/game.js', 'js/app.js', 'js/patches.js', 'js/translate.js', 'js/importer.js', 'manifest.webmanifest',
  'icons/viking-192.png', 'icons/viking-512.png', 'icons/viking-apple-180.png', 'data/civs.json'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION && k !== 'bo-icons').map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Icons aus der Spiel-Datenbank: einmal laden, dann vom Handy
  if (url.hostname === 'data.aoe4world.com') {
    e.respondWith(caches.open('bo-icons').then(c => c.match(req).then(hit => hit || fetch(req).then(r => { c.put(req, r.clone()); return r; }))));
    return;
  }
  if (url.origin !== location.origin) return; // Datenbank-Anfragen nicht anfassen
  // Eigene Dateien: erst Internet (neueste Version), sonst Offline-Kopie
  e.respondWith(
    fetch(req, { cache: 'no-cache' }).then(r => {
      if (r.ok) { const copy = r.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
      return r;
    }).catch(() => caches.match(req, { ignoreSearch: true }))
  );
});
