// For everybody who still has the game from the old address. It takes the place of the old game's service worker and
// keeps only the page that sends people on, so even without internet they arrive at the copy the new address keeps.
const VERSION = 'dev';   // the publishing workflow puts the commit here
const CACHE = 'raceboard-' + VERSION, FILES = ['./', 'move.js'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(cache => Promise.all(FILES.map(async f => {
  const r = await fetch(`${f}?v=${VERSION}`, { cache: 'reload' }); if (!r.ok) throw new Error(`${f}: ${r.status}`); await cache.put(f, r);
})))));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('raceboard-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('message', e => { if (e.data === 'change over') self.skipWaiting(); });   // the old game says so when nobody is in a race
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url), scope = new URL(self.registration.scope);
  if (e.request.method !== 'GET' || url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;
  const path = url.pathname.slice(scope.pathname.length), key = path === '' || path === 'index.html' ? './' : path;
  if (FILES.includes(key)) e.respondWith(caches.open(CACHE).then(c => c.match(key)).then(r => r || fetch(e.request)));
});
