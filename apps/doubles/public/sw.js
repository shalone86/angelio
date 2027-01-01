// Offline support: network first for the app (updates show right away), cache first for fonts
// and voice clips. Bump VERSION when you change files, and list new files in ASSETS.

const VERSION = "v101-doubles";
// Cache names start with the app id: several apps can share one site (angelio.org/regroup/, /snap/…),
// and each must only clean up its own caches.
const APP = "doubles";
const SHELL = `${APP}-shell-${VERSION}`;
const RUNTIME = `${APP}-runtime-v1`;
importScripts("js/kit/sw-offline.js"); // trip downloads and the offline fallback, shared by every app (kit/sw-offline.js)

const ASSETS = [
  "./", "index.html", "manifest.webmanifest", "icon.svg", "icons/icon-192.png", "icons/apple-touch-icon.png",
  "css/base.css", "css/app.css",
  "js/app.js", "js/doubles.js", "js/upper.js", "js/tables.js", "js/boardtables.js", "js/board.js", "js/board45.js", "js/game.js", "js/watch.js", "js/mat.js", "js/sense.js", "js/senseview.js", "js/copy.js",
  "js/kit/index.js", "js/kit/api.js", "js/kit/dock.js", "js/kit/fx.js", "js/kit/router.js", "js/kit/sound.js", "js/kit/speech.js",
  "js/kit/store.js", "js/kit/tts.js", "js/kit/ui.js", "js/kit/sticker-pics.js", "js/kit/gamepad.js", "js/kit/stickers.js", "js/kit/jingle.js", "js/kit/kids.js", "js/kit/emoji-fallback.js", "js/kit/sync.js", "js/kit/sync-merge.js", "js/kit/sync-ui.js", "js/kit/sync-banner.js", "js/kit/today.js",
  "js/kit/vary.js", "js/kit/lesson.js", "js/kit/point.js", "js/today.js", "js/kit/sw-offline.js",
  "js/kit/front.js", "js/kit/front-look.js",
  // The front page's pictures (tools/front-pics).
  "pics/g1-big-doubles.webp", "pics/g1-double-detective.webp", "pics/g1-fair-halves.webp", "pics/g1-mirror-doubles.webp", "pics/g1-near-doubles.webp",
  "pics/g1-skip-count.webp", "pics/g2-array-builder.webp", "pics/g2-double-double.webp", "pics/g2-equal-groups.webp", "pics/g2-meet-zero-one.webp",
  "pics/g2-skip-count.webp", "pics/g2-ten-and-five.webp", "pics/g2-threes.webp", "pics/g3-all-tables.webp", "pics/g3-eights.webp",
  "pics/g3-elevens-twelves.webp", "pics/g3-fact-family.webp", "pics/g3-fair-share.webp", "pics/g3-group-division.webp", "pics/g3-master-mix.webp",
  "pics/g3-missing-factor.webp", "pics/g3-nines.webp", "pics/g3-sevens.webp", "pics/g3-sixes.webp", "pics/g4-all-stars.webp",
  "pics/g4-area-hundreds.webp", "pics/g4-area-two.webp", "pics/g4-factor-pairs.webp", "pics/g4-leftover-stories.webp", "pics/g4-meet-area.webp",
  "pics/g4-meet-remainders.webp", "pics/g4-share-tens.webp", "pics/g4-times-tens.webp", "pics/g5-champion.webp", "pics/g5-decimal-doubles.webp",
  "pics/g5-meet-order.webp", "pics/g5-meet-stacked.webp", "pics/g5-powers-of-ten.webp", "pics/g5-tenths-groups.webp", "pics/g5-two-digit-divisors.webp",
  "pics/g5-words-to-math.webp", "pics/hero.webp", "pics/tool-copy.webp", "pics/tool-mat.webp", "pics/tool-sense.webp", "pics/topic-1.webp",
  "pics/topic-2.webp", "pics/topic-3.webp", "pics/topic-4.webp", "pics/topic-5.webp",
  "js/things.js", "js/icons.js", "js/host-voice.js", "js/host-bob.js", "js/host-lines.js", "things/host-frog.webp", "things/host-dog.webp", "things/host-cow.webp", "things/host-goat.webp", "things/host-octopus.webp",
  // The pictures inside the questions (tools/front-pics/questions.mjs).
  "things/abacus.webp", "things/apple.webp", "things/ball.webp", "things/basket.webp", "things/bear.webp", "things/book.webp", "things/books.webp",
  "things/bowling.webp", "things/box.webp", "things/bricks.webp", "things/bus.webp", "things/butterfly.webp", "things/candle.webp", "things/candy.webp",
  "things/castle.webp", "things/chocolate.webp", "things/clock-twelve.webp", "things/cookie.webp", "things/crown.webp", "things/dice.webp", "things/eagle.webp",
  "things/fox.webp", "things/frog.webp", "things/grapes.webp", "things/holy-card.webp", "things/key.webp", "things/ladybug.webp", "things/lightning.webp",
  "things/magnifying-glass.webp", "things/minus.webp", "things/mirror.webp", "things/music.webp", "things/nest.webp", "things/octopus.webp", "things/owl.webp",
  "things/page.webp", "things/pancakes.webp", "things/pencil.webp", "things/place-setting.webp", "things/plus.webp", "things/present.webp", "things/pumpkin.webp",
  "things/puzzle.webp", "things/rainbow.webp", "things/ribbon.webp", "things/rocket.webp", "things/rosary.webp", "things/scissors.webp", "things/shamrock.webp",
  "things/shining-star.webp", "things/slide.webp", "things/squares-blue.webp", "things/squares-orange.webp", "things/strawberry.webp", "things/target.webp", "things/ten.webp",
  "things/think.webp", "things/triangle.webp", "things/trophy.webp", "things/truck.webp", "things/zero.webp",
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
    const res = await fetch(req, { cache: "no-cache" });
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
  if (url.origin === location.origin && url.pathname.includes("/api/")) return;
  if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) return e.respondWith(cacheFirst(req));
  if (url.origin === location.origin && url.pathname.includes("/said/")) return e.respondWith(caches.match(req).then((hit) => hit ?? cacheFirst(req)).catch(async () => (await self.angelioOffline.saved(req)) ?? Response.error())); // the animals' recordings: kept once heard, or saved by a trip
  if (url.origin === location.origin) e.respondWith(networkFirst(req));
});
