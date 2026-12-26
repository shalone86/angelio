// Offline support: network first for the app (updates show right away), cache first for fonts
// and voice clips. Bump VERSION when you change files, and list new files in ASSETS.

const VERSION = "v101";
// Cache names start with the app id: several apps can share one site (angelio.org/regroup/, /snap/…),
// and each must only clean up its own caches.
const APP = "fractions";
const SHELL = `${APP}-shell-${VERSION}`;
const RUNTIME = `${APP}-runtime-v1`;
importScripts("js/kit/sw-offline.js"); // trip downloads and the offline fallback, shared by every app (kit/sw-offline.js)

const ASSETS = [
  "./", "index.html", "manifest.webmanifest", "icon.svg", "icons/icon-192.png", "icons/apple-touch-icon.png",
  "css/base.css", "css/app.css", "js/app.js",
  "js/fractions.js", "js/fractions45.js", "js/bridges.js", "js/words.js", "js/entry.js", "js/place.js", "js/asks.js", "js/visuals.js",
  "js/draw.js", "js/fit.js", "js/lessons.js", "js/lessons45.js", "js/sense.js", "js/senseview.js",
  "js/kit/api.js", "js/kit/dock.js", "js/kit/fx.js", "js/kit/router.js", "js/kit/sound.js", "js/kit/speech.js",
  "js/kit/store.js", "js/kit/tts.js", "js/kit/ui.js", "js/kit/sticker-pics.js", "js/kit/gamepad.js", "js/kit/lesson.js", "js/kit/point.js", "js/kit/vary.js", "js/kit/stickers.js", "js/kit/jingle.js", "js/kit/kids.js", "js/kit/emoji-fallback.js", "js/kit/sync.js", "js/kit/sync-merge.js", "js/kit/sync-ui.js", "js/kit/sync-banner.js", "js/kit/today.js",
  "js/today.js", "js/host-voice.js", "js/host-bob.js", "js/host-lines.js", "things/host-chick.webp", "things/host-fox.webp", "things/host-owl.webp", "things/host-eagle.webp", "things/host-lion.webp", "js/kit/sw-offline.js",
  "js/kit/front.js", "js/kit/front-look.js",
  // The front page's pictures (tools/front-pics).
  "pics/g1-fair.webp", "pics/g1-halves-fourths.webp", "pics/g1-review.webp", "pics/g2-parts.webp", "pics/g2-review.webp", "pics/g2-shade.webp",
  "pics/g3-compare.webp", "pics/g3-equal.webp", "pics/g3-line.webp", "pics/g3-meet.webp", "pics/g3-name.webp", "pics/g3-review.webp",
  "pics/g3-whole.webp", "pics/g4-addsub.webp", "pics/g4-compare.webp", "pics/g4-decimals.webp", "pics/g4-decompose.webp", "pics/g4-equiv.webp",
  "pics/g4-halves-dec.webp", "pics/g4-mixed.webp", "pics/g4-mixedop.webp", "pics/g4-review.webp", "pics/g4-tenths.webp", "pics/g4-times.webp",
  "pics/g5-addunlike.webp", "pics/g5-division.webp", "pics/g5-divunit.webp", "pics/g5-divwhole.webp", "pics/g5-ofset.webp", "pics/g5-percent.webp",
  "pics/g5-review.webp", "pics/g5-subunlike.webp", "pics/g5-timesfrac.webp", "pics/g5-words.webp", "pics/hero.webp", "pics/tool-sense.webp",
  "pics/topic-1.webp", "pics/topic-2.webp", "pics/topic-3.webp", "pics/topic-4.webp", "pics/topic-5.webp",
  // The pictures inside the questions (js/things.js).
  "js/things.js", "js/icons.js",
  "things/again.webp", "things/balloon.webp", "things/book.webp", "things/bread.webp", "things/brownies.webp", "things/cake.webp",
  "things/cake-slice.webp", "things/chocolate.webp", "things/cookie.webp", "things/divide.webp", "things/donut.webp", "things/equals.webp",
  "things/granola.webp", "things/hundred.webp", "things/loaf.webp", "things/milk.webp", "things/minus.webp", "things/numbers.webp",
  "things/palette.webp", "things/pancakes.webp", "things/pie.webp", "things/pizza.webp", "things/plus.webp", "things/puzzle.webp",
  "things/ribbon.webp", "things/ruler.webp", "things/sandwich.webp", "things/scale.webp", "things/scissors.webp", "things/smoothie.webp",
  "things/squares.webp", "things/sunflower.webp", "things/times.webp",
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
