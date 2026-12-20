/*
 * Swiggy Campus service worker. Keeps the demo working on bad venue Wi-Fi:
 * - build assets (/_next/static) are cached forever (their names change every build);
 * - full page loads are network-first, but if the network has not answered within
 *   NETWORK_TIMEOUT_MS we show the last copy we saw (and refresh it in the background);
 * - the main pages are cached on install so they open even if never visited.
 * Never touched: /api (Scene-to-Plate has its own offline fallback) and the router's
 * page-data requests (?_rsc or the RSC header). Those go straight to the network: holding
 * them here made taps wait about 20 s whenever the Wi-Fi stalled (ISSUE-036).
 */
const CACHE = "swiggy-campus-v2";
const PRECACHE = ["/", "/fest", "/treat", "/scene", "/impact"];
const NETWORK_TIMEOUT_MS = 3000;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .catch(() => undefined)
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))),
      )
      .then(() => self.clients.claim()),
  );
});

const cacheFirst = async (request) => {
  const cached = await caches.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) (await caches.open(CACHE)).put(request, response.clone());
  return response;
};

/** Network first, but never wait more than NETWORK_TIMEOUT_MS when a saved copy exists. */
const networkFirstPage = (event) => {
  const { request } = event;
  const network = fetch(request).then(async (response) => {
    if (response.ok) (await caches.open(CACHE)).put(request, response.clone());
    return response;
  });
  // A slow answer still finishes and refreshes the cache, even if we answered from it.
  event.waitUntil(network.catch(() => undefined));

  const slowNetwork = new Promise((resolve) => setTimeout(resolve, NETWORK_TIMEOUT_MS)).then(
    // Only this page's own saved copy: a slow page is better than the wrong page.
    async () => (await caches.match(request)) ?? network,
  );
  return Promise.race([network, slowNetwork]).catch(async (error) => {
    // Offline: this page's saved copy, else the home page.
    const saved = (await caches.match(request)) ?? (await caches.match("/"));
    if (saved) return saved;
    throw error;
  });
};

const isRouterDataRequest = (request, url) =>
  url.searchParams.has("_rsc") || request.headers.get("RSC") === "1";

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith("/api/")) return;
  if (isRouterDataRequest(request, url)) return;

  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(cacheFirst(request));
  } else if (request.mode === "navigate") {
    event.respondWith(networkFirstPage(event));
  }
});
