const CACHE_NAME = "video-playlist-v1";

const APP_FILES = [
  "./",
  "./video-sign.html",
  "./manifest.json"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_FILES))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key => key !== CACHE_NAME)
          .map(key => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  event.respondWith(
    caches.match(event.request)
      .then(cached => {
        return cached || fetch(event.request)
          .then(response => {

            if (
              response.ok &&
              event.request.method === "GET"
            ) {
              const copy = response.clone();

              caches.open(CACHE_NAME)
                .then(cache => {
                  cache.put(event.request, copy);
                });
            }

            return response;
          })
          .catch(() => caches.match("./video-sign.html"));
      })
  );
});