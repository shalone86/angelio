// Offline support: network first for the app (updates show right away), cache first for fonts
// and voice clips. Bump VERSION when you change files, and list new files in ASSETS.

const VERSION = "v71";
// Cache names start with the app id: several apps can share one site (angelio.org/regroup/, /snap/…),
// and each must only clean up its own caches.
const APP = "maps";
const SHELL = `${APP}-shell-${VERSION}`;
const RUNTIME = `${APP}-runtime-v1`;
importScripts("js/kit/sw-offline.js"); // trip downloads and the offline fallback, shared by every app (kit/sw-offline.js)

const ASSETS = [
  "./", "index.html", "manifest.webmanifest", "icon.svg", "icons/icon-192.png", "icons/apple-touch-icon.png",
  "css/base.css", "css/app.css", "js/app.js",
  "js/maps.js", "js/maps-svg.js", "js/watch.js",
  "js/kit/api.js", "js/kit/dock.js", "js/kit/fx.js", "js/kit/router.js", "js/kit/sound.js", "js/kit/speech.js",
  "js/kit/store.js", "js/kit/tts.js", "js/kit/ui.js", "js/kit/sticker-pics.js", "js/kit/gamepad.js", "js/kit/lesson.js", "js/kit/point.js", "js/kit/vary.js", "js/kit/stickers.js", "js/kit/jingle.js", "js/kit/kids.js", "js/kit/emoji-fallback.js", "js/kit/sync.js", "js/kit/sync-merge.js", "js/kit/sync-ui.js", "js/kit/sync-banner.js", "js/kit/today.js",
  "js/today.js", "js/host-voice.js", "js/host-bob.js", "js/host-lines.js", "things/host-duck.webp", "things/host-horse.webp", "things/host-giraffe.webp", "things/host-beaver.webp", "js/kit/sw-offline.js",
  "js/kit/front.js", "js/kit/front-look.js",
  // The front page's pictures (tools/front-pics).
  "pics/g2-chance-intro.webp", "pics/g2-compass.webp", "pics/g2-grid-address.webp", "pics/g2-map-key.webp", "pics/g2-mirror-grid.webp",
  "pics/g2-polygons-intro.webp", "pics/g2-polygons.webp", "pics/g3-angles-intro.webp", "pics/g3-angles.webp", "pics/g3-chance-compare.webp",
  "pics/g3-lines-intro.webp", "pics/g3-lines.webp", "pics/g3-quadrilaterals-intro.webp", "pics/g3-quadrilaterals.webp", "pics/g3-symmetry-intro.webp",
  "pics/g3-symmetry-lines.webp", "pics/g4-angles-intro.webp", "pics/g4-chance-fraction.webp", "pics/g4-coord-intro.webp", "pics/g4-coord-plot.webp",
  "pics/g4-coord-read.webp", "pics/g4-measure-angles.webp", "pics/g5-volume-intro.webp", "pics/g5-volume.webp", "pics/hero.webp",
  "pics/k1-find-landmark.webp", "pics/k1-position.webp", "pics/k1-sides-corners.webp", "pics/k1-step-path.webp", "pics/k1-symmetry-yesno.webp",
  "pics/topic-1.webp", "pics/topic-2.webp", "pics/topic-3.webp", "pics/topic-4.webp",
  // The pictures inside the questions (js/things.js).
  "js/things.js", "js/icons.js",
  "things/angle.webp", "things/apple.webp", "things/balloon.webp", "things/bee.webp", "things/bone.webp", "things/books.webp",
  "things/bakery.webp", "things/butterfly.webp", "things/carrot.webp", "things/cat.webp", "things/church.webp", "things/compass.webp",
  "things/cubes.webp", "things/dice.webp", "things/dog.webp", "things/fish.webp", "things/flower.webp", "things/footprints.webp",
  "things/frog.webp", "things/home.webp", "things/magnifying-glass.webp", "things/map.webp", "things/marble.webp", "things/mirror.webp",
  "things/octagon.webp", "things/owl.webp", "things/palette.webp", "things/pentagon.webp", "things/pin.webp", "things/rabbit.webp",
  "things/rhombus.webp", "things/ruler.webp", "things/school.webp", "things/sparkles.webp", "things/spinner.webp", "things/star.webp",
  "things/strawberry.webp", "things/target.webp", "things/tree.webp", "things/ray.webp", "things/trapezoid.webp", "things/protractor.webp", "things/turtle.webp",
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
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const trip = self.angelioOffline.handle(req); // saved for a trip: Watch videos, recorded voices, shared data
  if (trip) return e.respondWith(trip);
  if (url.origin === location.origin && (url.pathname.endsWith("/api/tts") || url.pathname === "/api/clip")) return e.respondWith(cacheFirst(req));
  if (url.origin === location.origin && url.pathname.includes("/said/")) return e.respondWith(caches.match(req).then((hit) => hit ?? cacheFirst(req)).catch(async () => (await self.angelioOffline.saved(req)) ?? Response.error())); // the animals' recordings: kept once heard, or saved by a trip
  if (url.origin === location.origin && url.pathname.includes("/api/")) return;
  if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) return e.respondWith(cacheFirst(req));
  if (url.origin === location.origin) e.respondWith(networkFirst(req));
});
