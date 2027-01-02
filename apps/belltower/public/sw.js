// Offline support: network first for the app (updates show right away), cache first for fonts
// and voice clips. Bump VERSION when you change files, and list new files in ASSETS.

const VERSION = "v100";
const APP = "belltower";
const SHELL = `${APP}-shell-${VERSION}`;
const RUNTIME = `${APP}-runtime-v1`;
importScripts("js/kit/sw-offline.js"); // trip downloads and the offline fallback, shared by every app (kit/sw-offline.js)

const ASSETS = [
  "./", "index.html", "manifest.webmanifest", "icon.svg", "icons/icon-192.png", "icons/apple-touch-icon.png",
  "css/base.css", "css/app.css", "js/app.js", "js/notes.js", "js/hymns.js", "js/floors.js", "js/ring.js", "js/ringers.js",
  "js/book.js", "js/songbook.js", "js/chant-pace.js", "js/sung.js", "js/songs.js", "js/audio.js", "js/tower.js", "js/play.js", "js/pair.js", "js/pull.js", "js/voice.js", "js/church.js", "js/season.js",
  "js/portraits.js", "js/vox.js", "js/looks.js", "js/belfry.js", "js/props.js", "vendor/three-r128.min.js",
  "js/styles.js", "js/tower-styles.js", "js/tower-dress.js", "js/bell-styles.js", "js/style-img.js", "js/style-preview.js", "js/style-season.js",
  "js/kit/api.js", "js/kit/dock.js", "js/kit/fx.js", "js/kit/router.js", "js/kit/sound.js", "js/kit/speech.js",
  "js/kit/store.js", "js/kit/tts.js", "js/kit/ui.js", "js/kit/sticker-pics.js", "js/kit/gamepad.js", "js/kit/lesson.js", "js/kit/point.js", "js/kit/playfirst.js", "js/kit/vary.js", "js/kit/stickers.js", "js/kit/jingle.js", "js/kit/kids.js", "js/kit/emoji-fallback.js", "js/kit/sync.js", "js/kit/sync-merge.js", "js/kit/sync-ui.js", "js/kit/sync-banner.js", "js/kit/today.js", "js/kit/together.js", "js/kit/unlocks.js",
  "img/chars/brother.svg", "img/chars/sister.svg", "img/chars/cecilia.svg", "img/chars/dunstan.svg", "img/chars/chrysostom.svg", "img/chars/benedict.svg", "img/chars/clare.svg", "img/chars/hildegard.svg", "img/chars/gregory.svg", "img/chars/romanos.svg", "img/chars/agatha.svg", "img/chars/david.svg",
  "js/kit/sw-offline.js", "js/kit/no-zoom.js",
  "tv/", "css/tv.css", "js/tv-sing.js", // one hymn on a TV (opened by Watch & Sing's TV menu)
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
