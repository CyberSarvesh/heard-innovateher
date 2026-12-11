// Heard service worker: pages and assets you opened once keep working offline.
// All symptom data lives in the browser (IndexedDB); this file never stores it.
const CACHE = "heard-v2";
const SHELL = ["/", "/app", "/app/timeline", "/app/insights", "/app/brief", "/app/advocate", "/app/appointment", "/app/practice", "/app/settings"];

// Save the main pages on install so they open offline even if never visited. A failed page is skipped.
self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => Promise.all(SHELL.map((u) => c.add(u).catch(() => {}))))
      .then(() => self.skipWaiting()),
  );
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  // Only same-origin GETs. Never cache API calls (notes go there when an AI key is set).
  if (req.method !== "GET" || url.origin !== self.location.origin || url.pathname.startsWith("/api/")) return;
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match("/app"))),
  );
});
