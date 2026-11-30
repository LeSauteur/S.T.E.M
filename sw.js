const prefix = 'stem-new-game-';
const cacheName = prefix + '3';
const assets = [
  './', './index.html', './styles.css', './manifest.webmanifest',
  './assets/academy-hall.webp', './assets/icon.svg', './assets/icon-192.png', './assets/icon-512.png',
  './src/practice-history.js', './src/academy.js', './src/academy-views.js', './src/app.js', './src/views.js', './src/state.js', './src/branches.js',
  './src/practices.js', './src/knowledge.js', './src/insights.js',
  './src/natal.js', './src/trainer-content.js'
];
const paths = new Set(assets.map(path => new URL(path, self.registration.scope).pathname));
self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(assets)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith(prefix) && key !== cacheName).map(key => caches.delete(key))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin || !paths.has(url.pathname)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    try {
      const response = await fetch(event.request);
      if (response.ok) {
        await cache.put(event.request, response.clone());
        return response;
      }
      return await cache.match(event.request) || response;
    } catch {
      return await cache.match(event.request) ||
        (event.request.mode === 'navigate' && await cache.match('./index.html')) || Response.error();
    }
  })());
});
