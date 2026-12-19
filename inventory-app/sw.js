const CACHE = 'bna-inventory-shell-v2';
const SHELL = ['./','./index.html','./manifest.webmanifest','./icon.svg','./css/app.css','./js/app.js','../css/styles.css','../js/config.js','../js/demo-data.js','../js/api.js','../js/ui.js','../js/insights.js','../css/insights.css'];
self.addEventListener('install', event => { event.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener('activate', event => { event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', event => {
  const u = new URL(event.request.url);
  if (event.request.method !== 'GET' || u.origin !== self.location.origin) return;
  // Never cache Supabase data/auth requests; only cache the app shell.
  if (u.pathname.includes('/rest/v1/') || u.pathname.includes('/auth/') || u.pathname.includes('/storage/')) return;
  event.respondWith(fetch(event.request).then(response => { if (response.ok && (u.pathname.includes('/inventory-app/') || /\.(css|js|svg|webmanifest)$/.test(u.pathname))) { const copy=response.clone(); caches.open(CACHE).then(c=>c.put(event.request,copy)); } return response; }).catch(() => caches.match(event.request).then(r=>r || caches.match('./index.html'))));
});
