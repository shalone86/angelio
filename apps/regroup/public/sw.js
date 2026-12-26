// Offline support (same strategy as articulation and Hablar): network first for the app so
// updates show right away, cache first for fonts and voice clips. The game itself works offline.

const VERSION = "v110";
// Cache names start with the app id: several apps can share one site (angelio.org/regroup/, /snap/…),
// and each must only clean up its own caches.
const APP = "regroup";
const SHELL = `${APP}-shell-${VERSION}`;
const RUNTIME = `${APP}-runtime-v1`;
importScripts("js/kit/sw-offline.js"); // trip downloads and the offline fallback, shared by every app (kit/sw-offline.js)

const ASSETS = [
  "./", "index.html", "manifest.webmanifest", "icon.svg", "icons/icon-192.png", "icons/apple-touch-icon.png", "css/app.css",
  "js/app.js", "js/kit/api.js", "js/kit/dock.js", "js/kit/lesson.js", "js/kit/point.js", "js/lessons.js", "js/kit/vary.js", "js/kit/stickers.js", "js/kit/jingle.js", "js/kit/kids.js", "js/kit/emoji-fallback.js", "js/kit/sync.js", "js/kit/sync-merge.js", "js/kit/sync-ui.js", "js/kit/sync-banner.js", "js/kit/today.js", "js/board.js", "js/game.js", "js/mat.js", "js/math.js", "js/sense.js", "js/sense45.js", "js/sense12.js", "js/senseview.js", "js/estimate.js", "js/estlessons.js", "js/estview.js", "js/show.js", "js/spoken.js", "js/runner.js", "js/quick.js", "js/meet.js", "js/kit/sound.js", "js/kit/store.js", "js/kit/tts.js", "js/kit/fx.js", "js/kit/router.js", "js/kit/speech.js", "js/kit/ui.js", "js/kit/sticker-pics.js", "js/kit/gamepad.js",
  "js/today.js", "js/kit/sw-offline.js",
  "js/things.js", "js/icons.js", "js/ways.js", "js/host-voice.js", "js/host-bob.js", "js/host-lines.js",
  "things/host-monkey.webp", "things/host-otter.webp", "things/host-panda.webp", "things/host-zebra.webp", "things/host-dolphin.webp",
  // The pictures inside the lessons (tools/front-pics/questions.mjs).
  "things/balloon.webp", "things/book.webp", "things/boots.webp", "things/calendar.webp", "things/coin.webp", "things/dice.webp", "things/elephant.webp",
  "things/fox.webp", "things/frog.webp", "things/greater-less.webp", "things/hand.webp", "things/magnifying-glass.webp", "things/minus.webp", "things/numbers.webp",
  "things/owl.webp", "things/pin.webp", "things/plus.webp", "things/plus-minus.webp", "things/puzzle.webp", "things/rabbit.webp", "things/rocket.webp",
  "things/scale.webp", "things/shining-star.webp", "things/sun-cloud.webp", "things/target.webp", "things/ten.webp", "things/think.webp", "things/trophy.webp",
  "things/turtle.webp", "things/whale.webp",
  "js/kit/front.js", "js/kit/front-look.js",
  // The front page's pictures (tools/front-pics).
  "pics/1-add.webp", "pics/1-add3.webp", "pics/1-check.webp", "pics/1-meet.webp", "pics/1-missing.webp", "pics/1-mix.webp", "pics/1-need.webp",
  "pics/1-review.webp", "pics/1-sub.webp", "pics/1-warm.webp", "pics/1-word.webp", "pics/2-add.webp", "pics/2-add3.webp", "pics/2-check.webp",
  "pics/2-meet.webp", "pics/2-missing.webp", "pics/2-mix.webp", "pics/2-need.webp", "pics/2-review.webp", "pics/2-sub.webp", "pics/2-warm.webp",
  "pics/2-word.webp", "pics/3-add.webp", "pics/3-add3.webp", "pics/3-check.webp", "pics/3-meet.webp", "pics/3-missing.webp", "pics/3-mix.webp",
  "pics/3-need.webp", "pics/3-review.webp", "pics/3-sub.webp", "pics/3-warm.webp", "pics/3-word.webp", "pics/4-add.webp", "pics/4-check.webp",
  "pics/4-meet.webp", "pics/4-mix.webp", "pics/4-need.webp", "pics/4-review.webp", "pics/4-sub.webp", "pics/4-word.webp", "pics/4-zeros.webp",
  "pics/5-add.webp", "pics/5-align.webp", "pics/5-check.webp", "pics/5-meet.webp", "pics/5-mix.webp", "pics/5-need.webp", "pics/5-review.webp",
  "pics/5-sub.webp", "pics/5-word.webp", "pics/est-any.webp", "pics/est-round-10.webp", "pics/est-round-100.webp", "pics/est-sum.webp",
  "pics/hero.webp", "pics/sense-2.webp", "pics/sense-3.webp", "pics/sense-4.webp", "pics/sense-6.webp", "pics/sense-cmp.webp", "pics/sense-cmp2.webp",
  "pics/sense-cmp3.webp", "pics/sense-dcmp.webp", "pics/sense-dec.webp", "pics/sense-evenodd.webp", "pics/sense-tenth.webp", "pics/sense-x10.webp",
  "pics/tool-mat.webp", "pics/tool-show.webp", "pics/topic-1.webp", "pics/topic-2.webp", "pics/topic-3.webp", "pics/topic-4.webp", "pics/topic-5.webp",
  "pics/topic-sense.webp",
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
  if (url.origin === location.origin && url.pathname.includes("/api/")) return;
  if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) return e.respondWith(cacheFirst(req));
  if (url.origin === location.origin) e.respondWith(networkFirst(req));
});
