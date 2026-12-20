/* Service worker for the installable admin app. It only handles the admin screen's own files
   (the store pages pass straight through) and never caches Supabase data, logins or images. */
const CACHE = 'bna-admin-shell-v1';
const SHELL = ['admin.html', 'admin.webmanifest', 'icon.svg', 'css/styles.css', 'css/insights.css', 'js/config.js', 'js/demo-data.js', 'js/api.js', 'js/ui.js', 'js/insights.js', 'js/admin.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).catch(() => {})); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== self.location.origin) return;
  const path = u.pathname.replace(/^.*\//, '');
  const mine = SHELL.some(f => u.pathname.endsWith('/' + f) || f.endsWith('/' + path) && u.pathname.endsWith(f));
  if (!mine) return;                                   // storefront and everything else: normal network behaviour
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; }).catch(() => caches.match(e.request)));
});
