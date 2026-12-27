// Offline support: network first for the app (updates show right away), cache first for fonts
// and voice clips. Bump VERSION when you change files, and list new files in ASSETS.

const VERSION = "v103";
// Cache names start with the app id: several apps can share one site (angelio.org/regroup/, /snap/…),
// and each must only clean up its own caches.
const APP = "snap";
const SHELL = `${APP}-shell-${VERSION}`;
const RUNTIME = `${APP}-runtime-v1`;
importScripts("js/kit/sw-offline.js"); // trip downloads and the offline fallback, shared by every app (kit/sw-offline.js)

const ASSETS = [
  "./", "index.html", "manifest.webmanifest", "icon.svg", "icons/icon-192.png", "icons/apple-touch-icon.png",
  "css/base.css", "css/app.css", "js/app.js", "js/problems.js", "js/prek.js", "js/prek-view.js", "js/twenty.js", "js/twenty-view.js", "js/kit/lesson.js", "js/kit/point.js", "js/kit/vary.js", "js/kit/stickers.js", "js/kit/jingle.js", "js/kit/kids.js", "js/kit/emoji-fallback.js", "js/kit/sync.js", "js/kit/sync-merge.js", "js/kit/sync-ui.js", "js/kit/sync-banner.js", "js/kit/today.js",
  "js/kit/api.js", "js/kit/dock.js", "js/kit/fx.js", "js/kit/router.js", "js/kit/sound.js", "js/kit/speech.js",
  "js/kit/store.js", "js/kit/tts.js", "js/kit/ui.js", "js/kit/sticker-pics.js", "js/kit/gamepad.js",
  "js/today.js", "js/kit/sw-offline.js",
  "js/kit/front.js", "js/kit/front-look.js", "js/things.js", "js/icons.js", "js/host-voice.js", "js/host-bob.js", "js/host-lines.js",
  // The front page's pictures (tools/front-pics).
  "pics/about-1.webp", "pics/about-2.webp", "pics/about-3.webp", "pics/bridge-20.webp", "pics/colors-1.webp", "pics/count-10.webp", "pics/count-5.webp",
  "pics/hero.webp", "pics/make-10.webp", "pics/mix-10.webp", "pics/more-fewer.webp", "pics/more-same.webp", "pics/odd-one.webp", "pics/pattern-ab.webp",
  "pics/pattern-abb.webp", "pics/pattern-abc.webp", "pics/shapes-1.webp", "pics/shapes-2.webp", "pics/shapes-3.webp", "pics/sizes.webp",
  "pics/snap-10.webp", "pics/snap-5.webp", "pics/sort-color.webp", "pics/sort-shape.webp", "pics/split-10.webp", "pics/split-5.webp",
  "pics/teens-count.webp", "pics/teens-match.webp", "pics/teens-ten.webp", "pics/topic-colors.webp", "pics/topic-compare.webp",
  "pics/topic-estimate.webp", "pics/topic-free.webp", "pics/topic-numbers.webp", "pics/topic-patterns.webp", "pics/topic-shapes.webp",
  "pics/topic-twenty.webp",
  // The pictures inside the questions (js/things.js).
  "things/apple.webp", "things/ball.webp", "things/basket.webp", "things/basket-blue.webp", "things/basket-green.webp", "things/basket-orange.webp",
  "things/basket-purple.webp", "things/basket-red.webp", "things/basket-yellow.webp", "things/bee.webp", "things/block-blue.webp", "things/block-yellow.webp",
  "things/bridge.webp", "things/car.webp", "things/chick.webp", "things/circle-blue.webp", "things/circle-green.webp", "things/circle-orange.webp",
  "things/circle-purple.webp", "things/circle-red.webp", "things/circle-yellow.webp", "things/clock.webp", "things/cookie.webp", "things/diamond-blue.webp",
  "things/diamond-green.webp", "things/diamond-orange.webp", "things/diamond-purple.webp", "things/diamond-red.webp", "things/diamond-yellow.webp", "things/door.webp",
  "things/duck.webp", "things/egg.webp", "things/elephant.webp", "things/equals.webp", "things/fish.webp", "things/flower.webp",
  "things/gift.webp", "things/heart.webp", "things/heart-blue.webp", "things/heart-green.webp", "things/heart-orange.webp", "things/heart-purple.webp",
  "things/heart-red.webp", "things/heart-yellow.webp", "things/host-colors.webp", "things/host-compare.webp", "things/host-estimate.webp", "things/host-numbers.webp",
  "things/host-patterns.webp", "things/host-shapes.webp", "things/host-twenty.webp", "things/jar.webp", "things/kite.webp", "things/magnet.webp",
  "things/mix.webp", "things/numbers.webp", "things/oval-blue.webp", "things/oval-green.webp", "things/oval-orange.webp", "things/oval-purple.webp",
  "things/oval-red.webp", "things/oval-yellow.webp", "things/palette.webp", "things/pattern.webp", "things/pattern-long.webp", "things/pencil-100.webp",
  "things/pencil-35.webp", "things/pencil-60.webp", "things/pizza.webp", "things/puzzle.webp", "things/rainbow.webp", "things/rectangle-blue.webp",
  "things/rectangle-green.webp", "things/rectangle-orange.webp", "things/rectangle-purple.webp", "things/rectangle-red.webp", "things/rectangle-yellow.webp", "things/scale.webp",
  "things/scissors.webp", "things/shapes.webp", "things/snake-100.webp", "things/snake-35.webp", "things/snake-60.webp", "things/square-blue.webp",
  "things/square-green.webp", "things/square-orange.webp", "things/square-purple.webp", "things/square-red.webp", "things/square-yellow.webp", "things/star.webp",
  "things/star-blue.webp", "things/star-green.webp", "things/star-orange.webp", "things/star-purple.webp", "things/star-red.webp", "things/star-yellow.webp",
  "things/target.webp", "things/ten.webp", "things/tent.webp", "things/think.webp", "things/tree.webp", "things/triangle-blue.webp",
  "things/triangle-green.webp", "things/triangle-orange.webp", "things/triangle-purple.webp", "things/triangle-red.webp", "things/triangle-yellow.webp", "things/tv.webp",
  "things/window.webp",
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
  if (url.origin === location.origin && url.pathname.endsWith("/api/tts")) return e.respondWith(cacheFirst(req));
  if (url.origin === location.origin && url.pathname.includes("/said/")) return e.respondWith(caches.match(req).then((hit) => hit ?? cacheFirst(req)).catch(async () => (await self.angelioOffline.saved(req)) ?? Response.error())); // the animals' recordings: kept once heard, or saved by a trip
  if (url.origin === location.origin && url.pathname.includes("/api/")) return;
  if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) return e.respondWith(cacheFirst(req));
  if (url.origin === location.origin) e.respondWith(networkFirst(req));
});
