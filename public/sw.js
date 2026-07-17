const CACHE_NAME = "bahar-guide-v2";
const APP_SHELL = ["/", "/brew/v60", "/manifest.webmanifest", "/icon.svg", "/images/brew/v60-hero-v1.webp"];

async function precacheShell() {
  const cache = await caches.open(CACHE_NAME);
  await cache.addAll(APP_SHELL);

  const route = await cache.match("/brew/v60");
  if (!route) return;
  const html = await route.text();
  const assetPaths = [...html.matchAll(/(?:src|href)=["'](\/_next\/[^"']+)["']/g)].map((match) => match[1]);
  await Promise.all([...new Set(assetPaths)].map(async (path) => {
    try { await cache.add(path); } catch { /* A single optional asset must not abort installation. */ }
  }));
}

self.addEventListener("install", (event) => {
  event.waitUntil(precacheShell());
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))));
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(fetch(event.request).then((response) => {
    const copy = response.clone();
    caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
    return response;
  }).catch(() => caches.match(event.request).then(async (cached) => {
    if (cached) return cached;
    if (event.request.mode === "navigate") return (await caches.match(event.request.url)) || caches.match("/");
    return Response.error();
  })));
});
