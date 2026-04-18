// DILL Service Worker — Offline Support
const CACHE_NAME = 'dill-v1';
const STATIC_CACHE = 'dill-static-v1';

const STATIC_ASSETS = [
  '/',
  '/add',
  '/customers',
  '/transactions',
  '/settings',
  '/manifest.json',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => cache.addAll(STATIC_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((names) =>
      Promise.all(names.filter((n) => n !== CACHE_NAME && n !== STATIC_CACHE).map((n) => caches.delete(n)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Don't cache API requests or NextAuth
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/_next/')) {
    if (url.pathname.startsWith('/api/')) {
      event.respondWith(
        fetch(request).catch(() =>
          new Response(JSON.stringify({ success: false, error: 'Offline' }), {
            headers: { 'Content-Type': 'application/json' },
            status: 503,
          })
        )
      );
    }
    return;
  }

  // Network-first for HTML pages, cache fallback
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
        }
        return response;
      })
      .catch(() => caches.match(request).then((cached) => cached ?? fetch(request)))
  );
});
