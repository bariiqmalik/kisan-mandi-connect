const CACHE_NAME = 'sahi-mandi-shell-v20261222v1';
const CORE_ASSETS = [
    './',
    'index.html',
    'theme-init.js?v=20261217v1',
    'style.css?v=20261222v1',
    'app.js?v=20261222v1',
    'i18n.js?v=20261222v1',
    'vendor/MarkerCluster.css',
    'vendor/MarkerCluster.Default.css',
    'vendor/leaflet.markercluster.js',
    'favicon.svg',
    'manifest.webmanifest',
    'assets/images/hero_banner.webp',
    '404.html'
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => cache.addAll(CORE_ASSETS))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys()
            .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
            .then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', (event) => {
    const req = event.request;
    if (req.method !== 'GET') return;

    const url = new URL(req.url);
    if (url.origin !== self.location.origin) {
        return;
    }

    // Never cache live government API responses in the app shell cache
    if (url.pathname.startsWith('/api/')) {
        return;
    }

    if (req.mode === 'navigate') {
        event.respondWith(
            fetch(req)
                .then((res) => {
                    if (res && res.ok) {
                        const copy = res.clone();
                        caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
                    }
                    return res;
                })
                .catch(() => caches.match('index.html'))
        );
        return;
    }

    event.respondWith(
        caches.match(req).then((cached) => {
            if (cached) return cached;
            return fetch(req).then((res) => {
                if (res && res.ok) {
                    const copy = res.clone();
                    caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
                }
                return res;
            });
        })
    );
});
