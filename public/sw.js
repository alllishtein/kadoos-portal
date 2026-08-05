/**
 * Installability-only service worker for Kadoos Portal.
 *
 * Chrome/Android requires a registered service worker before "Add to Home Screen"
 * / install prompt. iOS Safari does not, but registration is harmless there.
 *
 * NO business-data caching: payroll, finance, tickets, messenger, and other
 * authenticated ERP responses must never be served stale or offline (especially
 * after logout). We therefore pass all navigations and API traffic through to
 * the network and only optionally cache static PWA shell assets (manifest + icons).
 */

const STATIC_CACHE = "kadoos-pwa-static-v1";

/** Static, non-sensitive assets safe to cache for installability metadata only. */
const PWA_STATIC_PATHS = new Set([
  "/manifest.webmanifest",
  "/favicon.ico",
  "/icons/icon-192x192.png",
  "/icons/icon-512x512.png",
  "/icons/icon-192x192-maskable.png",
  "/icons/icon-512x512-maskable.png",
  "/icons/apple-touch-icon.png",
  "/icons/favicon-16x16.png",
  "/icons/favicon-32x32.png",
]);

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) => cache.addAll([...PWA_STATIC_PATHS]))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== STATIC_CACHE)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;

  if (request.method !== "GET") {
    return;
  }

  const url = new URL(request.url);

  // Never intercept API or authenticated ERP traffic — network only.
  if (url.pathname.startsWith("/api/")) {
    return;
  }

  // Route group (app) has no URL prefix; block ERP shell paths explicitly.
  const erpPrefixes = [
    "/dashboard",
    "/tickets",
    "/payroll",
    "/messenger",
    "/profile",
    "/notifications",
    "/search",
    "/admin",
    "/login",
  ];
  if (erpPrefixes.some((prefix) => url.pathname.startsWith(prefix))) {
    return;
  }

  if (!PWA_STATIC_PATHS.has(url.pathname)) {
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) {
        return cached;
      }
      return fetch(request).then((response) => {
        if (
          !response.ok ||
          response.headers.has("Set-Cookie") ||
          response.headers.get("Cache-Control")?.includes("no-store")
        ) {
          return response;
        }
        const copy = response.clone();
        void caches.open(STATIC_CACHE).then((cache) => cache.put(request, copy));
        return response;
      });
    }),
  );
});
