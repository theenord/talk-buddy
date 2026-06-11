/* Talk Buddy service worker — full offline support.
 * Bump VERSION to invalidate old caches on deploy. */
const VERSION = "v1";
const SHELL_CACHE = `talk-buddy-shell-${VERSION}`;
const RUNTIME_CACHE = `talk-buddy-runtime-${VERSION}`;

const SHELL = [
  "/",
  "/manifest.json",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/icon-maskable-512.png",
  "/icons/apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(SHELL_CACHE);
      await cache.addAll(SHELL);
      // Precache every pictogram (~2 MB) so the board works fully offline.
      try {
        const res = await fetch("/pictograms/manifest.json");
        const manifest = await res.json();
        const urls = Object.keys(manifest).map((slug) => `/pictograms/${slug}.png`);
        urls.push("/pictograms/manifest.json");
        // addAll in chunks so one miss doesn't abort everything
        for (let i = 0; i < urls.length; i += 20) {
          await Promise.allSettled(
            urls.slice(i, i + 20).map((u) => cache.add(u))
          );
        }
      } catch {
        // pictograms will be cached lazily by the fetch handler instead
      }
      await self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(
        names
          .filter((n) => n.startsWith("talk-buddy-") && !n.includes(VERSION))
          .map((n) => caches.delete(n))
      );
      await self.clients.claim();
    })()
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // App navigation: network first (fresh deploys), cached shell offline.
  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const fresh = await fetch(request);
          const cache = await caches.open(SHELL_CACHE);
          cache.put("/", fresh.clone());
          return fresh;
        } catch {
          return (await caches.match("/")) ?? Response.error();
        }
      })()
    );
    return;
  }

  // Static assets (pictograms, Next static chunks, fonts, icons):
  // cache first, fill the cache on miss.
  const isStatic =
    url.pathname.startsWith("/pictograms/") ||
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/icons/") ||
    url.pathname === "/manifest.json";
  if (isStatic) {
    event.respondWith(
      (async () => {
        const cached = await caches.match(request);
        if (cached) return cached;
        const fresh = await fetch(request);
        if (fresh.ok) {
          const cache = await caches.open(RUNTIME_CACHE);
          cache.put(request, fresh.clone());
        }
        return fresh;
      })()
    );
  }
});
