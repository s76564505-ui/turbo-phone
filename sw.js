const CACHE_NAME = "turbo-phone-v6";
const APP_FILES = ["./", "./index.html", "./manifest.webmanifest"];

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
      Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;

  // Always try the live site first so customers receive the newest published version.
  event.respondWith(
    fetch(request).then(response => {
      if (response && response.ok && request.destination !== "document") {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
      }
      return response;
    }).catch(() => caches.match(request).then(cached => {
      if (cached) return cached;
      return new Response("لا يوجد اتصال بالإنترنت. افتح التطبيق عند توفر الاتصال.", {
        status: 503,
        headers: { "Content-Type": "text/plain; charset=utf-8" }
      });
    }))
  );
});
