// Offline support: network first for the app (updates show right away), cache first for fonts
// and voice clips. Bump VERSION when you change files, and list new files in ASSETS.

const VERSION = "v75";
// Cache names start with the app id: several apps can share one site (angelio.org/regroup/, /snap/…),
// and each must only clean up its own caches.
const APP = "writing";
const SHELL = `${APP}-shell-${VERSION}`;
const RUNTIME = `${APP}-runtime-v1`;
importScripts("js/kit/sw-offline.js"); // trip downloads and the offline fallback, shared by every app (kit/sw-offline.js)

const ASSETS = [
  "./", "index.html", "manifest.webmanifest", "icon.svg", "icons/icon-192.png", "icons/apple-touch-icon.png",
  "css/base.css", "css/app.css", "js/app.js",
  "js/writing.js", "js/writing-data.js", "js/writing-write-data.js", "js/writing-units-data.js", "js/proof.js", "js/writing-check.js", "js/writing-marks.js", "js/writing-words.js", "js/writing-wordlist.js", "js/stuck.js",
  "js/kit/api.js", "js/kit/dock.js", "js/kit/fx.js", "js/kit/router.js", "js/kit/sound.js", "js/kit/speech.js",
  "js/kit/store.js", "js/kit/tts.js", "js/kit/ui.js", "js/kit/sticker-pics.js", "js/kit/gamepad.js", "js/kit/lesson.js", "js/kit/point.js", "js/kit/vary.js", "js/kit/stickers.js", "js/kit/jingle.js", "js/kit/kids.js", "js/kit/emoji-fallback.js", "js/kit/sync.js", "js/kit/sync-merge.js", "js/kit/sync-ui.js", "js/kit/sync-banner.js", "js/kit/today.js",
  "js/today.js", "js/kit/sw-offline.js",
  "js/kit/front.js", "js/kit/front-look.js",
  "js/clips.js", "js/host-voice.js", "js/host-bob.js", "js/host-lines.js", "things/host-ladybug.webp", "things/host-crab.webp", "things/host-peacock.webp", "things/host-polar-bear.webp", "things/host-crow.webp",
  // The lessons' pictures (tools/front-pics/word-pics.mjs writes this list).
  "js/things.js", "js/icons.js",
  "things/airplane.webp", "things/apple.webp", "things/autumn-leaf.webp", "things/baby.webp", "things/ball.webp", "things/balloon.webp", "things/banana.webp", "things/basket.webp",
  "things/bat.webp", "things/bathtub.webp", "things/beach.webp", "things/bear.webp", "things/beaver.webp", "things/bed.webp", "things/bee.webp", "things/bell.webp",
  "things/bike.webp", "things/bird.webp", "things/book.webp", "things/books.webp", "things/boots.webp", "things/bowl.webp", "things/bread.webp", "things/bricks.webp",
  "things/bridge.webp", "things/broom.webp", "things/bubble.webp", "things/build.webp", "things/bus.webp", "things/butterfly.webp", "things/cactus.webp", "things/cake.webp",
  "things/cake-slice.webp", "things/calendar.webp", "things/camp.webp", "things/can.webp", "things/candle.webp", "things/cap.webp", "things/carrot.webp", "things/castle.webp",
  "things/cat.webp", "things/caterpillar.webp", "things/chain-links.webp", "things/christmas-tree.webp", "things/church.webp", "things/clapping.webp", "things/cloud.webp", "things/coat.webp",
  "things/cold.webp", "things/cookie.webp", "things/couch.webp", "things/crab.webp", "things/crown.webp", "things/cup.webp", "things/dinosaur.webp", "things/dish.webp",
  "things/dog.webp", "things/drop.webp", "things/duck.webp", "things/eagle.webp", "things/envelope.webp", "things/fire.webp", "things/fire-truck.webp", "things/fish.webp",
  "things/fishing-rod.webp", "things/flag.webp", "things/fox.webp", "things/friends.webp", "things/frog.webp", "things/girl.webp", "things/globe.webp", "things/helicopter.webp",
  "things/helmet.webp", "things/home.webp", "things/keyboard.webp", "things/kite.webp", "things/kitten.webp", "things/lemon.webp", "things/light-bulb.webp", "things/lion.webp",
  "things/list.webp", "things/loaf.webp", "things/love-letter.webp", "things/magnet.webp", "things/magnifying-glass.webp", "things/mailbox.webp", "things/map-pin.webp", "things/me.webp",
  "things/medal.webp", "things/microphone.webp", "things/mittens.webp", "things/monkey.webp", "things/moon.webp", "things/mountain.webp", "things/movie.webp", "things/music.webp",
  "things/nest.webp", "things/night.webp", "things/no-sign.webp", "things/owl.webp", "things/page.webp", "things/palette.webp", "things/pan.webp", "things/paws.webp",
  "things/pencil.webp", "things/penguin.webp", "things/piano.webp", "things/picture.webp", "things/pig.webp", "things/pizza.webp", "things/planet.webp", "things/pot.webp",
  "things/praying.webp", "things/present.webp", "things/puzzle.webp", "things/question.webp", "things/rabbit.webp", "things/rain.webp", "things/rainbow.webp", "things/recycle.webp",
  "things/road.webp", "things/rocket.webp", "things/rosary.webp", "things/ruler.webp", "things/running.webp", "things/safety-pin.webp", "things/sailboat.webp", "things/sandwich.webp",
  "things/scale.webp", "things/school.webp", "things/scissors.webp", "things/shamrock.webp", "things/shining-star.webp", "things/sleeping.webp", "things/slide.webp", "things/smiling.webp",
  "things/snowflake.webp", "things/snowman.webp", "things/soap.webp", "things/socks.webp", "things/song.webp", "things/sparkles.webp", "things/sprout.webp", "things/star.webp",
  "things/stop-sign.webp", "things/storm.webp", "things/strawberry.webp", "things/sun.webp", "things/sun-cloud.webp", "things/sunflower.webp", "things/sunrise.webp", "things/swimmer.webp",
  "things/talking.webp", "things/target.webp", "things/teddy-bear.webp", "things/temple.webp", "things/tent.webp", "things/think.webp", "things/tomato.webp", "things/tools.webp",
  "things/tooth.webp", "things/top-hat.webp", "things/train.webp", "things/tree.webp", "things/trophy.webp", "things/turtle.webp", "things/umbrella.webp", "things/vase.webp",
  "things/violin.webp", "things/volcano.webp", "things/walking.webp", "things/warning.webp", "things/watermelon.webp", "things/wave.webp", "things/whale.webp", "things/wolf.webp",
  "things/writing.webp",
  // (end of the lessons' pictures)
  // The front page's pictures (tools/front-pics).
  "pics/g1-build.webp", "pics/g1-complete.webp", "pics/g1-describe.webp", "pics/g1-finish.webp", "pics/g1-letter-parts.webp",
  "pics/g1-picture-story.webp", "pics/g1-type-sentence.webp", "pics/g1-type-words.webp", "pics/g2-bme.webp", "pics/g2-combine-type.webp",
  "pics/g2-combine.webp", "pics/g2-expand.webp", "pics/g2-fix-type.webp", "pics/g2-friendly-letter.webp", "pics/g2-howto.webp", "pics/g2-runons.webp",
  "pics/g3-belong.webp", "pics/g3-closing.webp", "pics/g3-fact-opinion.webp", "pics/g3-para-order.webp", "pics/g3-poem-rhyme.webp",
  "pics/g3-rewrite-runons.webp", "pics/g3-topic.webp", "pics/g3-transitions.webp", "pics/g3-write-because.webp", "pics/g3-write-sentence.webp",
  "pics/g4-edit-summarize.webp", "pics/g4-opinion-link.webp", "pics/g4-opinion-order.webp", "pics/g4-opinion-reasons.webp", "pics/g4-poem-aabb.webp",
  "pics/g4-poem-beats.webp", "pics/g4-proof-a.webp", "pics/g4-proof-b.webp", "pics/g4-report-parts.webp", "pics/g4-report-story.webp",
  "pics/g4-revise.webp", "pics/g4-story-open.webp", "pics/g4-story-order.webp", "pics/g4-summary.webp", "pics/g4-vivid.webp",
  "pics/g4-write-vivid.webp", "pics/g5-dialogue.webp", "pics/g5-essay-intro.webp", "pics/g5-essay-order.webp", "pics/g5-evidence.webp",
  "pics/g5-hook.webp", "pics/g5-link-type.webp", "pics/g5-linking.webp", "pics/g5-trim.webp", "pics/g5-write-example.webp", "pics/hero.webp",
  "pics/topic-1.webp", "pics/topic-2.webp", "pics/topic-3.webp", "pics/topic-4.webp", "pics/topic-5.webp",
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
  if (url.origin === location.origin) e.respondWith(networkFirst(req));
});
