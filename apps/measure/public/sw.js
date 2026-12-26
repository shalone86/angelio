// Offline support: network first for the app (updates show right away), cache first for fonts
// and voice clips. Bump VERSION when you change files, and list new files in ASSETS.

const VERSION = "v71";
const APP = "measure";
const SHELL = `${APP}-shell-${VERSION}`;
const RUNTIME = `${APP}-runtime-v1`;
importScripts("js/kit/sw-offline.js"); // trip downloads and the offline fallback, shared by every app (kit/sw-offline.js)

const ASSETS = [
  "./", "index.html", "manifest.webmanifest", "icon.svg", "icons/icon-192.png", "icons/apple-touch-icon.png",
  "css/base.css", "css/app.css", "js/app.js",
  "js/measure.js", "js/measure-svg.js", "js/stats.js", "js/watch.js", "js/scenes.js", "js/kit/scratch.js",
  "js/kit/api.js", "js/kit/dock.js", "js/kit/fx.js", "js/kit/router.js", "js/kit/sound.js", "js/kit/speech.js",
  "js/kit/store.js", "js/kit/tts.js", "js/kit/ui.js", "js/kit/sticker-pics.js", "js/kit/gamepad.js", "js/kit/lesson.js", "js/kit/point.js", "js/kit/vary.js", "js/kit/stickers.js", "js/kit/jingle.js", "js/kit/kids.js", "js/kit/emoji-fallback.js", "js/kit/sync.js", "js/kit/sync-merge.js", "js/kit/sync-ui.js", "js/kit/sync-banner.js", "js/kit/today.js",
  "js/today.js", "js/kit/sw-offline.js",
  "js/kit/front.js", "js/kit/front-look.js",
  // The front page's pictures (tools/front-pics).
  "pics/g2-clock-5min.webp", "pics/g2-coins-dollar.webp", "pics/g2-estimate-unit.webp", "pics/g2-graphs.webp", "pics/g2-ruler-intro.webp",
  "pics/g2-ruler-measure.webp", "pics/g2-units-intro.webp", "pics/g3-bar-graphs.webp", "pics/g3-elapsed-time.webp", "pics/g3-exact-intro.webp",
  "pics/g3-liquid-mass-intro.webp", "pics/g3-money-change.webp", "pics/g3-perimeter-area.webp", "pics/g3-perimeter-intro.webp",
  "pics/g3-pour-weigh.webp", "pics/g3-quarter-lineplot.webp", "pics/g4-bar-problems.webp", "pics/g4-convert-intro.webp", "pics/g4-convert-units.webp",
  "pics/g4-median.webp", "pics/g4-mode.webp", "pics/g4-schedules.webp", "pics/g5-budget-change.webp", "pics/g5-data-mix.webp",
  "pics/g5-frac-bridge.webp", "pics/g5-frac-lineplot.webp", "pics/g5-mean.webp", "pics/hero.webp", "pics/k1-calendar-tally.webp",
  "pics/k1-clock-half.webp", "pics/k1-clock-intro.webp", "pics/k1-coins-count.webp", "pics/k1-coins-intro.webp", "pics/k1-compare.webp",
  "pics/topic-1.webp", "pics/topic-2.webp", "pics/topic-3.webp", "pics/topic-4.webp",
  "js/things.js", "js/icons.js", "js/host-voice.js", "js/host-bob.js", "js/host-lines.js", "things/host-mouse.webp", "things/host-donkey.webp", "things/host-goose.webp", "things/host-pig.webp",
  // The pictures inside the questions (tools/front-pics/questions.mjs).
  "things/alarm-clock.webp", "things/apple.webp", "things/ball.webp", "things/balloon.webp", "things/bar-graph.webp", "things/bars-down.webp", "things/bars-up.webp",
  "things/book.webp", "things/books.webp", "things/bread.webp", "things/bus.webp", "things/cake.webp", "things/calendar.webp", "things/candy.webp",
  "things/car.webp", "things/chick.webp", "things/child.webp", "things/circus-tent.webp", "things/clock-one.webp", "things/coin.webp", "things/compass.webp",
  "things/cookie.webp", "things/couch.webp", "things/dollar.webp", "things/door.webp", "things/elephant.webp", "things/feather.webp", "things/footprints.webp",
  "things/jug-and-cup.webp", "things/kite.webp", "things/ladybug.webp", "things/line-plot.webp", "things/magnifying-glass.webp", "things/measuring-cup.webp", "things/moon.webp",
  "things/mouse.webp", "things/numbers.webp", "things/palette.webp", "things/paperclip.webp", "things/pencil.webp", "things/pin.webp", "things/pineapple.webp",
  "things/plus.webp", "things/purse.webp", "things/receipt.webp", "things/rocket.webp", "things/ruler.webp", "things/sandwich.webp", "things/scale.webp",
  "things/schedule.webp", "things/school.webp", "things/shopping-cart.webp", "things/squares.webp", "things/star.webp", "things/stopwatch.webp", "things/strawberry.webp",
  "things/sun.webp", "things/tall-clock.webp", "things/target.webp", "things/think.webp", "things/tools.webp", "things/units.webp", "things/watermelon.webp",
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
  if (url.origin === location.origin && url.pathname.includes("/api/")) return;
  if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) return e.respondWith(cacheFirst(req));
  if (url.origin === location.origin && url.pathname.includes("/said/")) return e.respondWith(caches.match(req).then((hit) => hit ?? cacheFirst(req)).catch(async () => (await self.angelioOffline.saved(req)) ?? Response.error())); // the animals' recordings: kept once heard, or saved by a trip
  if (url.origin === location.origin) e.respondWith(networkFirst(req));
});
