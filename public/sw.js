const CACHE_NAME = 'dronacharya-ai-cache-v1';
const urlsToCache = [
  '/',
  '/login',
  '/dashboard',
  '/lessons',
  '/student/dashboard',
  '/manifest.json'
  // Add other important pages and assets here
  // Next.js static files are often revisioned, so caching them can be tricky without build tool integration.
  // This basic setup will cache the main navigation routes.
];

self.addEventListener('install', event => {
  // Perform install steps
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Opened cache');
        // Add all core URLs to the cache. 
        // We use {cache: 'reload'} to bypass the browser's HTTP cache.
        const cachePromises = urlsToCache.map(urlToCache => {
          return cache.add(new Request(urlToCache, {cache: 'reload'}));
        });
        return Promise.all(cachePromises);
      })
      .catch(err => {
        console.error('Failed to cache', err);
      })
  );
});

self.addEventListener('fetch', event => {
  // We only want to handle navigation requests for this simple example.
  if (event.request.mode !== 'navigate') {
    return;
  }

  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // Cache hit - return response
        if (response) {
          return response;
        }

        // Not in cache - try to fetch from network
        return fetch(event.request).then(
          networkResponse => {
            // Check if we received a valid response
            if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic') {
              return networkResponse;
            }

            // IMPORTANT: Clone the response. A response is a stream
            // and because we want the browser to consume the response
            // as well as the cache consuming the response, we need
            // to clone it so we have two streams.
            const responseToCache = networkResponse.clone();

            caches.open(CACHE_NAME)
              .then(cache => {
                cache.put(event.request, responseToCache);
              });

            return networkResponse;
          }
        ).catch(() => {
            // Network request failed, and it's not in the cache.
            // This is where you might return a custom offline page.
            // For now, we just let the browser handle it, but the main pages are cached.
            console.log('Fetch failed; returning offline page if available.');
        });
      })
  );
});

self.addEventListener('activate', event => {
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});
