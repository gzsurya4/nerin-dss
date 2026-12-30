/* Service worker Nerin Smartschool: syarat instal PWA + cadangan saat offline.
   Halaman selalu diambil dari jaringan lebih dulu agar pembaruan langsung terlihat. */
const C = 'nerin-v2';
const STATIS = ['manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(C).then(c => c.addAll(STATIS)).catch(() => { }));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url); if (u.origin !== location.origin || u.pathname.indexOf('/api/') === 0) return;
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then(n => { const cp = n.clone(); caches.open(C).then(c => c.put(r, cp)); return n; })
      .catch(() => caches.match(r).then(h => h || caches.match('./')).then(h => h || new Response('<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="font-family:sans-serif;text-align:center;padding:40px"><h2>Anda sedang offline</h2><p>Nerin Smartschool memerlukan koneksi internet.</p>', { headers: { 'Content-Type': 'text/html; charset=utf-8' } }))));
    return;
  }
  if (/^\/icons\//.test(u.pathname) || /manifest\.webmanifest$/.test(u.pathname)) {
    e.respondWith(caches.match(r).then(h => h || fetch(r).then(n => { const cp = n.clone(); caches.open(C).then(c => c.put(r, cp)); return n; })));
    return;
  }
  e.respondWith(fetch(r).catch(() => caches.match(r)));
});
