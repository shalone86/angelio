// Offline support: network first for the app (updates show right away), cache first for fonts
// and voice clips. Bump VERSION when you change files, and list new files in ASSETS.

const VERSION = "v109";
// Cache names start with the app id: several apps can share one site (angelio.org/regroup/, /snap/…),
// and each must only clean up its own caches.
const APP = "usher";
const SHELL = `${APP}-shell-${VERSION}`;
const RUNTIME = `${APP}-runtime-v1`;
importScripts("js/kit/sw-offline.js"); // trip downloads and the offline fallback, shared by every app (kit/sw-offline.js)

const ASSETS = [
  "./", "index.html", "manifest.webmanifest", "icon.svg", "icons/icon-192.png", "icons/apple-touch-icon.png",
  "css/base.css", "css/app.css", "js/app.js", "js/usher.js", "js/stages.js", "js/ushers.js", "js/outfits.js", "js/outfit-pieces.js", "js/nave.js", "js/church-kit.js", "js/church-dress.js", "js/church-img.js", "js/church-preview.js", "js/church-styles.js", "js/styles.js", "js/decor-kit.js", "js/decor-props.js", "js/season.js", "js/style-season.js", "js/vox.js", "js/looks.js", "vendor/three-r128.min.js",
  "js/kit/api.js", "js/kit/dock.js", "js/kit/fx.js", "js/kit/router.js", "js/kit/sound.js", "js/kit/speech.js",
  "js/kit/store.js", "js/kit/tts.js", "js/kit/ui.js", "js/kit/sticker-pics.js", "js/kit/gamepad.js", "js/kit/lesson.js", "js/kit/point.js", "js/kit/playfirst.js", "js/kit/vary.js", "js/kit/stickers.js", "js/kit/jingle.js", "js/kit/walk.js", "js/kit/steer.js", "js/kit/kids.js", "js/kit/emoji-fallback.js", "js/kit/sync.js", "js/kit/sync-merge.js", "js/kit/sync-ui.js", "js/kit/sync-banner.js", "js/kit/today.js",
  "js/kit/sw-offline.js", "js/kit/no-zoom.js", "js/kit/together.js", "js/kit/unlocks.js",
  "img/chars/choir.svg", "img/chars/experienced.svg", "img/chars/experienced-woman.svg", "img/chars/greeter.svg", "img/chars/hospitality.svg", "img/chars/outfit-byzantine.svg", "img/chars/outfit-byzantine-w.svg", "img/chars/outfit-christmas.svg", "img/chars/outfit-christmas-w.svg", "img/chars/outfit-classic.svg", "img/chars/outfit-classic-w.svg", "img/chars/outfit-crimson.svg", "img/chars/outfit-crimson-w.svg", "img/chars/outfit-emerald.svg", "img/chars/outfit-emerald-w.svg", "img/chars/outfit-knights.svg", "img/chars/outfit-knights-w.svg", "img/chars/outfit-navy.svg", "img/chars/outfit-navy-w.svg", "img/chars/outfit-pascha.svg", "img/chars/outfit-pascha-w.svg", "img/chars/outfit-swift.svg", "img/chars/outfit-swift-w.svg", "img/chars/outfit-vigil.svg", "img/chars/outfit-vigil-w.svg", "img/chars/respected.svg", "img/chars/respected-woman.svg", "img/chars/sacristan.svg", "img/chars/usher.svg", "img/chars/usher-woman.svg", "img/chars/young.svg", "img/chars/young-girl.svg",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(SHELL).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => (k.startsWith(`${APP}-`) || /^(shell|runtime)-/.test(k)) && k !== SHELL && k !== RUNTIME).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
async function networkFirst(req) {
  const cache = await caches.open(SHELL);
  try {
    const res = await fetch(req);
    if (res.ok) cache.put(req, res.clone());
    return res;
  } catch {
    return (await cache.match(req, { ignoreSearch: true })) ?? (await self.angelioOffline.saved(req))
      ?? (req.mode === "navigate" ? await cache.match("index.html") : undefined) ?? Response.error();
  }
}
async function cacheFirst(req) {
  const cache = await caches.open(RUNTIME);
  const hit = await cache.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok || res.type === "opaque") cache.put(req, res.clone());
  return res;
}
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
  if (url.origin === location.origin && url.pathname.endsWith("/api/tts")) return e.respondWith(cacheFirst(req));
  // his voxel models (angelio.org/api/art…): the newest when online, the last saved copy per slug when offline
  if (/\/api\/art(\/vox)?$/.test(url.pathname)) return e.respondWith(artNetworkFirst(req));
  if (url.origin === location.origin && url.pathname.includes("/api/")) return;
  if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) return e.respondWith(cacheFirst(req));
  if (url.origin === location.origin) e.respondWith(networkFirst(req));
});
