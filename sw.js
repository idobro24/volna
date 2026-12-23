// Работа без интернета. При каждом обновлении меняйте номер здесь и ?v= в index.html.
const CACHE = 'volna-v12';
const FILES = ['./', 'index.html', 'style.css', 'data.js', 'app.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'feather.webp', 'w-cat.webp', 'w-cow.webp', 'w-lunge.webp', 'w-bird.webp', 'w-bridge.webp', 'w-hip.webp', 'c-mountain.webp', 'c-squat.webp', 'c-warrior.webp', 'c-tree.webp', 'c-rest.webp', 'e-butterfly.webp', 'e-twist.webp', 'e-wall.webp', 'e-breath.webp', 'p-breath.webp', 'p-cat.webp', 'p-cow.webp', 'p-child.webp', 'p-knees.webp', 'p-rest.webp', 'set-calm.webp', 'set-wake.webp', 'set-crest.webp', 'set-ebb.webp', 'ex-breath.webp', 'ex-child.webp', 'ex-cat.webp', 'ex-knees.webp', 'ex-butterfly.webp', 'ex-wall.webp', 'ex-walk.webp', 'ex-bridge.webp', 'ex-squat.webp', 'ex-lunge.webp', 'bg-dawn.webp', 'bg-sunset.webp', 'bg-wave.webp'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('volna-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});
