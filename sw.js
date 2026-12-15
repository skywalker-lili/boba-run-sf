// Replaced by pack.mjs for every new encrypted build.
const prefix = 'boba-run-invite-';
const current = prefix + 'b16d5618ca73c259a5660f3a';
const files = [
  './',
  './game.bin',
  './manifest.json',
  './apple-touch-icon.png',
  './pwa-192x192.png',
  './pwa-512x512.png',
];
self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(current);
      await cache.addAll(
        files.map(
          (path) => new Request(new URL(path, self.registration.scope), { cache: 'no-cache' }),
        ),
      );
      await self.skipWaiting();
    })(),
  );
});
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      await self.clients.claim();
      for (const name of await caches.keys()) {
        if (name.startsWith(prefix) && name !== current) await caches.delete(name);
      }
    })(),
  );
});
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  url.hash = '';
  if (url.href === self.registration.scope + 'index.html')
    url.pathname = new URL(self.registration.scope).pathname;
  if (!files.some((path) => new URL(path, self.registration.scope).href === url.href)) return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(current);
      return (await cache.match(url.href)) || fetch(event.request);
    })(),
  );
});
