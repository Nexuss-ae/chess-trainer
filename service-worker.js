const APP_VERSION = "7.5.2";
const CACHE_NAME = "chess-trainer-" + APP_VERSION + "-account-only-storage";
const APP_ROOT = self.registration.scope;
const APP_INDEX = new URL("index.html", APP_ROOT).href;
const PIECES = [];
for (const side of ["w", "b"]) {
  for (const type of ["p", "n", "b", "r", "q", "k"]) {
    const piece = side + type;
    const inkExtension = side === "w" ? ".svg" : ".png";
    PIECES.push(new URL("assets/pieces/" + piece + ".png?v=7.5.2", APP_ROOT).href);
    PIECES.push(new URL("assets/pieces/ink/" + piece + inkExtension + "?v=7.5.2", APP_ROOT).href);
  }
}
const PHOTOS = ["forest","playing-chess","silver-chess","mavericks","milky-way","sunset-lake","spider-man","jesko"];
const CORE = [
  ...PIECES,
  new URL("studio-controls.js?v=7.5.2", APP_ROOT).href,
  new URL("studio-controls.css?v=7.5.2", APP_ROOT).href,
  ...PHOTOS.map(file => new URL("assets/backgrounds/previews/" + file + ".jpg?v=7.5.2", APP_ROOT).href),
  ...PHOTOS.map(file => new URL("assets/backgrounds/" + file + ".jpg?v=7.5.2", APP_ROOT).href),
  APP_ROOT,
  APP_INDEX,
  new URL("favicon.svg?v=7.5.2", APP_ROOT).href,
  new URL("favicon.png?v=7.5.2", APP_ROOT).href,
  new URL("favicon.ico", APP_ROOT).href,
  new URL("vendor/qrcode.min.js?v=7.5.2", APP_ROOT).href,
  new URL("vendor/jsQR.js?v=7.5.2", APP_ROOT).href,
  new URL("account-tactics.css?v=7.5.2", APP_ROOT).href,
  new URL("chess-inspired.css?v=7.5.2", APP_ROOT).href,
  new URL("account-tactics.js?v=7.5.2", APP_ROOT).href,
  new URL("tactics.json?v=7.5.2", APP_ROOT).href
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(CORE.map(url => new Request(url, {cache: "reload"}))))
      .then(() => self.skipWaiting())
  );
});

function pageVersion(client) {
  return new Promise(resolve => {
    const channel = new MessageChannel();
    const timeout = setTimeout(() => finish(null), 1500);
    function finish(version) {
      clearTimeout(timeout);
      channel.port1.close();
      resolve(version);
    }
    channel.port1.onmessage = event => finish(event.data?.version);
    client.postMessage({type: "CHESS_VERSION"}, [channel.port2]);
  });
}

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter(key => key.startsWith("chess-trainer-") && key !== CACHE_NAME)
      .map(key => caches.delete(key)));
    await self.clients.claim();
    const pages = await self.clients.matchAll({type: "window"});
    await Promise.all(pages.map(async client => {
      const version = await pageVersion(client);
      // Older cached pages have no update listener. Refresh the visible page
      // once so an upgrade also works when coming from those releases.
      if (version === null && client.visibilityState === "visible") {
        client.navigate(client.url).catch(error => console.warn("Update navigation failed", error));
      }
    }));
  })());
});

self.addEventListener("message", event => {
  if (event.data?.type === "CHESS_WORKER_VERSION") {
    event.ports[0]?.postMessage({version: APP_VERSION});
  }
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  // Authenticated responses must never enter the shared offline cache.
  if (url.pathname.startsWith("/api/")) return;

  if (request.mode === "navigate") {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(request) || await cache.match(APP_ROOT) || await cache.match(APP_INDEX);
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 4500);
      try {
        // Prefer the current page on each visit. The saved page remains the
        // fallback when offline or when the host is temporarily unavailable.
        const response = await fetch(request, {cache: "no-store", signal: controller.signal});
        if (!response.ok) return cached || response;
        // Each worker owns a complete release. A newer page is cached by its
        // own worker after all its files have been downloaded successfully.
        if (response.headers.get("X-Chess-Version") === APP_VERSION) {
          await cache.put(APP_ROOT, response.clone());
          await cache.put(APP_INDEX, response.clone());
        }
        return response;
      } catch {
        return cached || Response.error();
      } finally {
        clearTimeout(timeout);
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request);
    if (cached) return cached;
    try {
      const response = await fetch(request);
      if (response.ok) await cache.put(request, response.clone());
      return response;
    } catch {
      return Response.error();
    }
  })());
});
