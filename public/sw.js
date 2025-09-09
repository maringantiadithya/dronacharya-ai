// Caching strategy: cache-first.
// This means that if a resource is in the cache, it will be served from the cache.
// If it is not in the cache, it will be fetched from the network, and then cached for future use.

const CACHE_NAME = 'dronacharya-ai-cache-v1';
// This list should include all the essential files for your app to work offline.
const urlsToCache = [
  '/',
  '/login',
  '/dashboard',
  '/lessons',
  '/student/dashboard',
  '/manifest.json',
  '/favicon.ico',
  // Add paths to other critical assets like CSS, JS, and key images if needed.
  // Next.js static files are often hashed, so we'll cache them as they are requested.
];

// Install the service worker and cache the app shell.
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('Opened cache');
      return cache.addAll(urlsToCache);
    })
  );
});

// Activate the service worker and clean up old caches.
self.addEventListener('activate', (event) => {
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            console.log('Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

// Intercept fetch requests and serve from cache if available.
self.addEventListener('fetch', (event) => {
  // We only want to cache GET requests.
  if (event.request.method !== 'GET') {
    return;
  }

  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      // Try to get the response from the cache.
      const cachedResponse = await cache.match(event.request);
      if (cachedResponse) {
        // If we found a match in the cache, return it.
        return cachedResponse;
      }

      // If it's not in the cache, try to fetch it from the network.
      try {
        const networkResponse = await fetch(event.request);
        // If the fetch is successful, clone the response and cache it.
        if (networkResponse.ok) {
          const responseToCache = networkResponse.clone();
          cache.put(event.request, responseToCache);
        }
        return networkResponse;
      } catch (error) {
        // If the fetch fails (e.g., user is offline), you could return a fallback page.
        // For now, it will result in the browser's default offline error for non-cached assets.
        console.error('Fetch failed; returning offline page instead.', error);
        // You could return a custom offline page like this:
        // return caches.match('/offline.html');
        return new Response('Network error occurred', {
          status: 408,
          headers: { 'Content-Type': 'text/plain' },
        });
      }
    })
  );
});
