// Хранит файлы приложения в телефоне, чтобы оно открывалось без интернета.
// При изменении файлов увеличьте номер версии - телефон заберёт новые.
const CACHE = "ezhednevnik-v1";
const FILES = [
  "./",
  "./index.html",
  "./manifest.json",
  "./lib/xlsx.full.min.js",
  "./icon-192.png",
  "./icon-512.png",
  "./apple-touch-icon.png"
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Сначала берём из памяти телефона, в фоне подтягиваем свежую версию из интернета.
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  e.respondWith(
    caches.open(CACHE).then((c) =>
      c.match(e.request, { ignoreSearch: true }).then((cached) => {
        const fresh = fetch(e.request)
          .then((r) => { if (r.ok) c.put(e.request, r.clone()); return r; })
          .catch(() => cached);
        return cached || fresh;
      })
    )
  );
});
