// Offline support: network first for the app (updates show right away), cache first for fonts
// and voice clips. Bump VERSION when you change files, and list new files in ASSETS.

const VERSION = "v106-grammar";
// Cache names start with the app id: several apps can share one site (angelio.org/regroup/, /snap/…),
// and each must only clean up its own caches.
const APP = "grammar";
const SHELL = `${APP}-shell-${VERSION}`;
const RUNTIME = `${APP}-runtime-v1`;
importScripts("js/kit/sw-offline.js"); // trip downloads and the offline fallback, shared by every app (kit/sw-offline.js)

const ASSETS = [
  "./", "index.html", "manifest.webmanifest", "icon.svg", "icons/icon-192.png", "icons/apple-touch-icon.png",
  "css/base.css", "css/app.css",
  "js/app.js", "js/grammar.js", "js/usage.js", "js/upper.js", "js/board.js", "js/game.js", "js/watch.js", "js/mat.js", "js/sense.js", "js/senseview.js", "js/copy.js", "js/marks.js", "js/proof.js", "js/more.js",
  "js/kit/api.js", "js/kit/dock.js", "js/kit/fx.js", "js/kit/router.js", "js/kit/sound.js", "js/kit/speech.js",
  "js/kit/store.js", "js/kit/tts.js", "js/kit/ui.js", "js/kit/sticker-pics.js", "js/kit/gamepad.js", "js/kit/vary.js", "js/kit/stickers.js", "js/kit/jingle.js", "js/kit/kids.js", "js/kit/emoji-fallback.js", "js/kit/sync.js", "js/kit/sync-merge.js", "js/kit/sync-ui.js", "js/kit/sync-banner.js", "js/kit/today.js", "js/kit/point.js", "js/kit/lesson.js",
  "js/today.js", "js/kit/sw-offline.js",
  "js/things.js", "js/icons.js", "js/aloud.js", "js/host-voice.js", "js/host-bob.js", "js/host-lines.js",
  "things/host-penguin.webp", "things/host-parrot.webp", "things/host-deer.webp", "things/host-wolf.webp", "things/host-swan.webp",
  // The pictures inside the lessons (tools/front-pics/questions.mjs).
  "things/adjective.webp", "things/adverb.webp", "things/apple.webp", "things/back.webp", "things/ball.webp", "things/bell.webp", "things/books.webp",
  "things/boy-walk.webp", "things/boy.webp", "things/bricks.webp", "things/bridge.webp", "things/bubble.webp", "things/butterfly.webp", "things/cake.webp", "things/calendar.webp",
  "things/capital.webp", "things/chain-links.webp", "things/chair.webp", "things/chick.webp", "things/conjunction.webp", "things/cottage.webp",
  "things/crane.webp", "things/crown.webp", "things/dice.webp", "things/dog.webp", "things/eagle.webp", "things/ear.webp", "things/envelope.webp",
  "things/footprints.webp", "things/fox.webp", "things/friends.webp", "things/girl-run.webp", "things/girl.webp", "things/girl2.webp", "things/hand.webp",
  "things/hourglass.webp", "things/lion.webp", "things/magnifying-glass.webp", "things/mailbox.webp", "things/medal.webp", "things/moon.webp", "things/mountain.webp",
  "things/mouse.webp", "things/name-tag.webp", "things/noun-verb.webp", "things/noun.webp", "things/owl.webp", "things/page.webp", "things/pencil.webp",
  "things/pointing-hand.webp", "things/preposition.webp", "things/present.webp", "things/pronoun.webp", "things/puzzle.webp", "things/question.webp", "things/road-barrier.webp",
  "things/ruler.webp", "things/scale.webp", "things/school-bag.webp", "things/scissors.webp", "things/sentence-blocks.webp", "things/shining-star.webp", "things/socks.webp",
  "things/songbird.webp", "things/star.webp", "things/strawberry.webp", "things/sun.webp", "things/sunrise.webp", "things/tall-clock.webp", "things/target.webp",
  "things/temple.webp", "things/theater-masks.webp", "things/think.webp", "things/traffic-light.webp", "things/train.webp", "things/trophy.webp", "things/trumpet.webp",
  "things/turtle.webp", "things/verb.webp",
  "js/kit/front.js", "js/kit/front-look.js",
  // The front page's pictures (tools/front-pics).
  "pics/g1-a-an.webp", "pics/g1-cap-names.webp", "pics/g1-cap-start.webp", "pics/g1-end-marks.webp", "pics/g1-i-me.webp", "pics/g1-mix.webp",
  "pics/g1-montessori-adj.webp", "pics/g1-montessori-colors.webp", "pics/g1-montessori-nouns.webp", "pics/g1-montessori-verbs.webp",
  "pics/g1-order-simple.webp", "pics/g1-plurals.webp", "pics/g1-spacing.webp", "pics/g2-abbrev-meet.webp", "pics/g2-commands-meet.webp",
  "pics/g2-commas-dates.webp", "pics/g2-commas-series.webp", "pics/g2-complete-sentence.webp", "pics/g2-contractions.webp", "pics/g2-has-have.webp",
  "pics/g2-irregular-intro.webp", "pics/g2-irregular-plurals.webp", "pics/g2-is-are.webp", "pics/g2-mix.webp", "pics/g2-montessori-adverbs.webp",
  "pics/g2-montessori-colors.webp", "pics/g2-montessori-pronouns.webp", "pics/g2-order-medium.webp", "pics/g2-past-verbs.webp",
  "pics/g2-proof-mark.webp", "pics/g2-proof-meet.webp", "pics/g2-proper-nouns.webp", "pics/g2-see-run.webp", "pics/g2-sentence-kinds.webp",
  "pics/g3-abbrev-write.webp", "pics/g3-commas-address.webp", "pics/g3-commas-intro.webp", "pics/g3-comparatives.webp", "pics/g3-linking-meet.webp",
  "pics/g3-linking-pick.webp", "pics/g3-mix.webp", "pics/g3-montessori-analysis.webp", "pics/g3-montessori-colors.webp",
  "pics/g3-montessori-conjunctions.webp", "pics/g3-montessori-prepositions.webp", "pics/g3-order-complex.webp", "pics/g3-possessives.webp",
  "pics/g3-proof-mark.webp", "pics/g3-proof-meet.webp", "pics/g3-proof-mix.webp", "pics/g3-quotations.webp", "pics/g3-subject-verb.webp",
  "pics/g4-adj-adv.webp", "pics/g4-compound.webp", "pics/g4-homophones.webp", "pics/g4-mix.webp", "pics/g4-prepositional.webp",
  "pics/g4-progressive-intro.webp", "pics/g4-relative.webp", "pics/g4-run-ons.webp", "pics/g4-subject-intro.webp", "pics/g5-commas.webp",
  "pics/g5-complex.webp", "pics/g5-correlative.webp", "pics/g5-mix.webp", "pics/g5-perfect-intro.webp", "pics/g5-reflexive.webp",
  "pics/g5-tense-shift.webp", "pics/g5-titles.webp", "pics/hero.webp", "pics/tool-copy.webp", "pics/tool-mat.webp", "pics/tool-sense.webp",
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
  if (url.origin === location.origin) e.respondWith(networkFirst(req));
});
