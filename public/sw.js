/* Modo offline: precachea el build actual y sirve assets desde cache. */
const CACHE = 'grandande-v3';
const SCOPE = self.registration.scope;
const INDEX = new URL('index.html', SCOPE).href;

async function precache() {
  const cache = await caches.open(CACHE);
  const response = await fetch(INDEX, { cache: 'reload' });
  await cache.put(INDEX, response.clone());
  const html = await response.text();
  const assets = [...html.matchAll(/(?:src|href)="([^"]+)"/g)]
    .map(match => new URL(match[1], SCOPE).href)
    .filter(url => url.startsWith(new URL('assets/', SCOPE).href));
  await Promise.allSettled(assets.map(url => cache.add(url)));

  for (const cssUrl of assets.filter(url => url.endsWith('.css'))) {
    try {
      const css = await (await fetch(cssUrl)).text();
      const fonts = [...css.matchAll(/url\((?:'|")?([^)'"]+\.(?:woff2?|ttf))(?:\?[^)'"]*)?(?:'|")?\)/g)]
        .map(match => new URL(match[1], cssUrl).href);
      await Promise.allSettled(fonts.map(url => cache.add(url)));
    } catch {
      /* Si una fuente falla, la app sigue funcionando con la tipografía de reserva. */
    }
  }
}

self.addEventListener('install', event => {
  event.waitUntil(precache().then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then(response => {
          const copy = response.clone();
          caches.open(CACHE).then(cache => cache.put(INDEX, copy)).catch(() => {});
          return response;
        })
        .catch(() => caches.match(INDEX))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(cached => {
      if (cached) return cached;
      return fetch(request).then(response => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then(cache => cache.put(request, copy)).catch(() => {});
        }
        return response;
      });
    })
  );
});
