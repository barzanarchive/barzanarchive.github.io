// Barzan Archive - offline support
// Dosyalarda degisiklik yaptiginda surum numarasini artir (v1 -> v2)
const CACHE = 'barzan-archive-v12';
const FILES = [
  "./",
  "./index.html",
  "./manifest.json",
  "./images/barzan-extra.jpeg",
  "./images/barzan-fritillaria.jpeg",
  "./images/barzan-green-peaks.jpeg",
  "./images/barzan-green-valley.jpeg",
  "./images/barzan-ibex1.jpeg",
  "./images/barzan-ibex3.jpeg",
  "./images/barzan-landscape.png",
  "./images/barzan-meadows.jpeg",
  "./images/barzan-morning.png",
  "./images/barzan-ponds.jpeg",
  "./images/barzan-ridge.jpeg",
  "./images/barzan-snake.jpeg",
  "./images/barzan-snow-forest.jpeg",
  "./images/barzan-snow-peaks.jpeg",
  "./images/barzan-sunset-road.jpg",
  "./images/barzan-tulip.jpeg",
  "./images/hero-bg.jpg",
  "./images/icon-192.png",
  "./images/icon-512.png",
  "./images/kurdish-flag.png",
  "./images/logo.svg",
  "./images/memorial-aerial.jpg",
  "./images/mergasor.jpg",
  "./images/memorial-main.jpg",
  "./images/meydanok.jpg",
  "./images/mozaik.jpg",
  "./images/rezan.jpg",
  "./images/shanidar-cave.jpg",
  "./images/soykorim-anit.jpg",
  "./images/soykorim-anit2.jpg",
  "./images/zurgvan.jpg"
];

// 1) Install: save the site files on the device (a missing file is skipped)
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => Promise.allSettled(FILES.map(file => cache.add(file))))
      .then(() => self.skipWaiting())
  );
});

// 2) Activate: delete old versions
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('barzan-archive-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// 3) Fetch: page from the internet first, photos and fonts from the device first
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  const isFont = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (request.method !== 'GET' || (url.origin !== self.location.origin && !isFont)) return;

  const fromNetwork = () => fetch(request).then(response => {
    if (response.ok || response.type === 'opaque') {
      const copy = response.clone();
      event.waitUntil(caches.open(CACHE).then(cache => cache.put(request, copy)));
    }
    return response;
  });

  if (request.mode === 'navigate') {
    event.respondWith(fromNetwork().catch(() => caches.match('./index.html')));
    return;
  }

  const network = fromNetwork();
  event.waitUntil(network.catch(() => {}));
  event.respondWith(caches.match(request).then(saved => saved || network));
});
