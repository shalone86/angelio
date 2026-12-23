// Offline support for the Angelio Games page (scope /games/): it is its own home-screen app.
// Navigations: network first, falling back to the saved page. Everything else: show what is saved,
// refresh it in the background. Bump VERSION when you change files, and list new files in ASSETS.

const VERSION = "v52";
const CACHE = `games-shell-${VERSION}`;
const RUNTIME = "games-runtime-v1";
importScripts("/js/sw-offline.js"); // trip downloads and the offline fallback, shared by every app (kit/sw-offline.js)

const ASSETS = [
  "/games/", "/games/index.html", "/games/games.js", "/games/manifest.webmanifest", "/games/icon.svg",
  "/games/icons/icon-192.png", "/games/icons/icon-512.png", "/games/icons/maskable-192.png", "/games/icons/maskable-512.png",
  "/games/icons/apple-touch-icon.png", "/icon.svg", "/css/hub.css", "/fonts/fonts.css", "/js/apps.js", "/js/jingle.js", "/js/gamepad.js",
  "/games/diorama/", "/games/diorama/index.html", "/games/diorama/diorama.css",
  "/games/diorama/animals.js", "/games/diorama/catalog.js", "/games/diorama/store.js", "/games/diorama/scene.js", "/games/diorama/app.js", "/games/diorama/tour.js", "/games/diorama/herd.js",
  "/games/diorama/rules.js", "/games/diorama/spots.js", "/games/diorama/seasons.js", "/games/diorama/poses.js", "/games/diorama/items.js", "/games/diorama/swipe.js", "/games/diorama/belfry-props.js", "/games/diorama/garden-props.js", "/games/diorama/church-props.js", "/games/diorama/kitchen-props.js", "/games/diorama/match-props.js", "/games/diorama/procession-props.js", "/games/diorama/road-props.js", "/games/diorama/belltower-props.js", "/games/diorama/usher-props.js", "/games/diorama/stand.js", "/games/diorama/stages.js", "/games/diorama/atmosphere.js", "/js/belfry.js", "/js/stickers.js", "/js/no-zoom.js",
  "/js/vox.js", "/js/food-voxels.js", "/js/carry-props.js", "/js/season.js", "/js/sync-merge.js", "/js/sync.js", "/js/kids.js", "/js/emoji-fallback.js", "/vendor/three-r128.min.js", "/js/sw-offline.js",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith("games-shell-") && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
async function artNetworkFirst(req) {
  const cache = await caches.open(RUNTIME);
  try {
    const res = await fetch(req);
    if (res.ok) cache.put(req, res.clone());
    return res;
  } catch {
    const hit = await cache.match(req);
    if (hit) return hit;
    const u = new URL(req.url), slug = u.searchParams.get("slug");
    if (slug) {
      const keys = await cache.keys();
      const prev = keys.find((k) => { const ku = new URL(k.url); return ku.pathname === u.pathname && ku.searchParams.get("slug") === slug; });
      if (prev) return (await cache.match(prev)) ?? Response.error();
    }
    return Response.error();
  }
}
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const trip = self.angelioOffline.handle(req); // saved for a trip: Watch videos, recorded voices, shared data
  if (trip) return e.respondWith(trip);
  if (url.origin === location.origin && /^\/api\/(art(\/vox)?|diorama\/scenes)$/.test(url.pathname)) return e.respondWith(artNetworkFirst(req));
  if (url.origin !== location.origin || url.pathname.startsWith("/api/")) return;
  if (req.mode === "navigate") {
    if (!url.pathname.startsWith("/games")) return;
    const navKey = url.pathname.startsWith("/games/diorama") ? "/games/diorama/" : "/games/";
    return e.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {
        const res = await fetch(req);
        if (res.ok) cache.put(navKey, res.clone());
        return res;
      } catch {
        return (await cache.match(navKey)) ?? (await cache.match("/games/")) ?? Response.error();
      }
    })());
  }
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(req);
    const fresh = fetch(req).then((res) => { if (res.ok) cache.put(req, res.clone()); return res; }).catch(() => null);
    return hit ?? (await fresh) ?? (await self.angelioOffline.saved(req)) ?? Response.error();
  })());
});
