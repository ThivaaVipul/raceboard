// Keeps the whole game on the device, so it opens at once and racing alone works with no internet. Every published
// version is stored complete, under its own name, so files of two versions are never mixed. The page decides when to
// change over (see src/install.js), so nobody is interrupted.
const VERSION = 'dev';   // the publishing workflow puts the commit here
const CACHE = 'raceboard-' + VERSION;
const FILES = [
  './', 'style.css', 'logo.svg', 'manifest.webmanifest', 'icons/icon-192.png',
  'src/app.js', 'src/back.js', 'src/beach.js', 'src/beds.js', 'src/boatart.js', 'src/boats.js', 'src/bubble.js', 'src/bus.js', 'src/cards.js', 'src/chase.js', 'src/chasers.js', 'src/coat.js', 'src/config.js', 'src/cook.js', 'src/crowd.js', 'src/daily.js', 'src/dare.js', 'src/delivery.js', 'src/eggs.js', 'src/festivals.js', 'src/festive.js', 'src/fireshow.js', 'src/food.js', 'src/friends.js', 'src/garage.js', 'src/garden.js', 'src/ghost.js', 'src/gifts.js', 'src/heavens.js', 'src/hen.js', 'src/hours.js', 'src/install.js', 'src/journey.js', 'src/kitchen.js', 'src/kitchenart.js', 'src/lantern.js', 'src/lanternart.js', 'src/light.js', 'src/look.js', 'src/model.js', 'src/move.js', 'src/mud.js', 'src/net.js', 'src/nightart.js', 'src/parrot.js', 'src/patchart.js', 'src/places.js', 'src/planting.js', 'src/post.js', 'src/progress.js', 'src/rockets.js', 'src/rooms.js', 'src/sailing.js', 'src/scene.js', 'src/shadows.js', 'src/show.js', 'src/sound.js', 'src/stats.js', 'src/streamart.js', 'src/telling.js', 'src/stops.js', 'src/stories.js', 'src/texts.js', 'src/thatha.js', 'src/together.js', 'src/trim.js', 'src/trip.js', 'src/under.js', 'src/wash.js', 'src/wheels.js', 'src/workshop.js', 'src/workshopart.js', 'src/yard.js', 'src/yardart.js', 'src/yardpage.js', 'src/yardworld.js',
  'fonts/atkinson-hyperlegible-latin-400.woff2', 'fonts/baloo-thambi-2-latin-600.woff2', 'fonts/baloo-thambi-2-latin-800.woff2', 'fonts/baloo-thambi-2-tamil-800.woff2',
  'sounds/bend-1.mp3', 'sounds/bend-2.mp3', 'sounds/birds.mp3', 'sounds/boom-1.mp3', 'sounds/boom-2.mp3', 'sounds/boom-big.mp3', 'sounds/bucket.mp3', 'sounds/bus-horn.mp3', 'sounds/bus-run.mp3', 'sounds/cheer.mp3', 'sounds/chop-1.mp3', 'sounds/chop-2.mp3', 'sounds/claps.mp3', 'sounds/cough.mp3', 'sounds/crackle.mp3', 'sounds/crickets.mp3', 'sounds/deer.mp3', 'sounds/dog-1.mp3', 'sounds/dog-2.mp3', 'sounds/drum-high.mp3', 'sounds/drum-low.mp3', 'sounds/drum-slap.mp3', 'sounds/egg.mp3', 'sounds/elephant-low.mp3', 'sounds/elephant-step.mp3', 'sounds/elephant.mp3', 'sounds/engine.mp3', 'sounds/fire.mp3', 'sounds/hen-bok.mp3', 'sounds/hen-cross.mp3', 'sounds/hooves-1.mp3', 'sounds/hooves-2.mp3', 'sounds/launch.mp3', 'sounds/ooh.mp3', 'sounds/paper-1.mp3', 'sounds/paper-2.mp3', 'sounds/pony-snort.mp3', 'sounds/pony.mp3', 'sounds/pound.mp3', 'sounds/pour.mp3', 'sounds/rain.mp3', 'sounds/rooster.mp3', 'sounds/scrape.mp3', 'sounds/scrub.mp3', 'sounds/sizzle.mp3', 'sounds/snip.mp3', 'sounds/splash.mp3', 'sounds/strike.mp3', 'sounds/train-horn.mp3', 'sounds/train-run.mp3', 'sounds/waves.mp3',
  'vendor/firebase-app.js', 'vendor/firebase-auth.js', 'vendor/firebase-database.js',
];

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(cache => Promise.all(FILES.map(async f => {
  const r = await fetch(`${f}?v=${VERSION}`, { cache: 'reload' });   // past every cache on the way
  if (!r.ok) throw new Error(`${f}: ${r.status}`);
  await cache.put(f, r);
})))));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('raceboard-') && k !== CACHE) await caches.delete(k);   // other games share this address
  await self.clients.claim();
})()));
self.addEventListener('message', e => { if (e.data === 'change over') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url), scope = new URL(self.registration.scope);
  if (e.request.method !== 'GET' || url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;
  const path = url.pathname.slice(scope.pathname.length), key = path === '' || path === 'index.html' ? './' : path;
  if (FILES.includes(key)) e.respondWith(caches.open(CACHE).then(c => c.match(key)).then(r => r || fetch(e.request)));
});
