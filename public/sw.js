// Basic offline shell cache. /api/* is NEVER cached (private chat + media).
const CACHE = "companion-shell-v108";
const SHELL = [
  "/", "/index.html", "/app.js?v=107", "/styles.css?v=107",
  "/manifest.webmanifest", "/assets/hi/master.webp",
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((c) =>
    Promise.all(SHELL.map((u) => c.add(u).catch(() => {}))))); // one missing asset must not kill install
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))),
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (url.pathname.startsWith("/api/") || event.request.method !== "GET" || url.pathname.endsWith(".mp4") || event.request.headers.has("range")) {
    return; // network only
  }
  // Shell code: always network, bypass HTTP cache; cache only offline fallback.
  const isShell = url.pathname === "/" || /\.(html|js|css)$/.test(url.pathname);
  // Protected assets (everything under /assets/ except the public login
  // master, background and icons) bypass the HTTP cache entirely, so
  // logout cannot leave private images replayable from cache.
  const isPublicAsset = /^\/assets\/(hi\/)?[a-z-]*master\.webp$/.test(url.pathname)
    || url.pathname === "/assets/bedroom-bg.webp"
    || /^\/assets\/(icon-|apple-touch-icon)/.test(url.pathname);
  const isProtectedAsset = url.pathname.startsWith("/assets/") && !isPublicAsset;
  event.respondWith(
    fetch(event.request, (isShell || isProtectedAsset) ? { cache: "no-store" } : undefined).then((res) => {
      const cacheable = isShell || url.pathname === "/manifest.webmanifest" ||
        /^\/assets\/(icon-|apple-touch-icon)/.test(url.pathname) || url.pathname === "/assets/bedroom-bg.webp" ||
        url.pathname === "/assets/hi/master.webp";
      if (res.ok && url.origin === self.location.origin && cacheable) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(event.request, copy));
      }
      return res;
    }).catch(() => caches.match(event.request, { ignoreSearch: isShell })),
  );
});
