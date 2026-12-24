// Offline support: network first for the app (updates show right away), cache first for fonts
// and voice clips. Bump VERSION when you change files, and list new files in ASSETS.

const VERSION = "v95";
// Cache names start with the app id: several apps can share one site (angelio.org/regroup/, /snap/…),
// and each must only clean up its own caches.
const APP = "readaloud";
const SHELL = `${APP}-shell-${VERSION}`;
const RUNTIME = `${APP}-runtime-v1`;
importScripts("js/kit/sw-offline.js"); // trip downloads and the offline fallback, shared by every app (kit/sw-offline.js)

const ASSETS = [
  "./", "index.html", "manifest.webmanifest", "icon.svg", "icons/icon-192.png", "icons/apple-touch-icon.png",
  "css/base.css", "css/app.css", "js/app.js",
  "js/reading.js", "js/skills.js", "js/meaning.js", "js/grades.js", "js/content.js", "js/stories.js", "js/story-quiz.js", "js/story-play.js", "js/tapword.js", "js/fluency-words.js", "js/lessons.js", "js/letter-sounds.js", "js/phonics.js", "js/clips.js",
  "js/kit/api.js", "js/kit/dock.js", "js/kit/fx.js", "js/kit/router.js", "js/kit/sound.js", "js/kit/speech.js",
  "js/kit/store.js", "js/kit/tts.js", "js/kit/ui.js", "js/kit/sticker-pics.js", "js/kit/gamepad.js", "js/kit/lesson.js", "js/kit/point.js", "js/kit/vary.js", "js/kit/stickers.js", "js/kit/jingle.js", "js/kit/kids.js", "js/kit/emoji-fallback.js", "js/kit/sync.js", "js/kit/sync-merge.js", "js/kit/sync-ui.js", "js/kit/sync-banner.js", "js/kit/today.js",
  "js/today.js", "js/kit/sw-offline.js",
  "js/kit/front.js", "js/kit/front-look.js",
  // The front page's pictures (tools/front-pics).
  "pics/g1-blends-end.webp", "pics/g1-blends-start.webp", "pics/g1-ed.webp", "pics/g1-es-ly.webp", "pics/g1-ing-er.webp", "pics/g1-magic-e.webp",
  "pics/g1-opposites.webp", "pics/g1-same-meaning.webp", "pics/g1-two-syllables.webp", "pics/g2-ai-ee.webp", "pics/g2-antonyms.webp",
  "pics/g2-context-clues.webp", "pics/g2-oa-ow-igh.webp", "pics/g2-oi-ou.webp", "pics/g2-r-vowels.webp", "pics/g2-soft-cg.webp",
  "pics/g2-synonyms.webp", "pics/g2-tch-dge.webp", "pics/g2-y.webp", "pics/g3-context-clues.webp", "pics/g3-endings.webp",
  "pics/g3-multiple-meaning.webp", "pics/g3-oo-ew.webp", "pics/g3-prefix-meaning.webp", "pics/g3-prefixes.webp", "pics/g3-silent.webp",
  "pics/g3-suffixes.webp", "pics/g3-syllables.webp", "pics/g4-context-clues.webp", "pics/g4-meet-number-prefixes.webp", "pics/g4-meet-syllables.webp",
  "pics/g4-ph-gh.webp", "pics/g4-prefixes.webp", "pics/g4-suffix-meaning.webp", "pics/g4-tricky-teams.webp", "pics/g4-who-does-it.webp",
  "pics/g5-context-clues.webp", "pics/g5-latin-roots.webp", "pics/g5-meet-greek-roots.webp", "pics/g5-meet-word-cousins.webp",
  "pics/g5-more-roots.webp", "pics/g5-ous-able.webp", "pics/g5-root-meaning.webp", "pics/g5-sion-sure.webp", "pics/g5-suffix-meaning.webp",
  "pics/hero.webp", "pics/story-l2-chicks.webp", "pics/story-l2-splash.webp", "pics/story-l3-lake.webp", "pics/story-l4-rainy.webp",
  "pics/story-l4-seed.webp", "pics/story-l5-girl-church.webp", "pics/story-l5-mouse.webp", "pics/story-l5-storm-farm.webp", "pics/story-l5-toy.webp",
  "pics/story-l6-bubble.webp", "pics/story-l6-garden.webp", "pics/story-l6-lost-mitten.webp", "pics/story-l6-mass-helper.webp",
  "pics/story-l7-bridge.webp", "pics/story-l7-garden-club.webp", "pics/story-l7-lost-dog.webp", "pics/story-l7-star.webp",
  "pics/story-l8-field-trip.webp", "pics/story-l8-food-drive.webp", "pics/story-l8-play.webp", "pics/story-l8-socks.webp",
  "pics/story-l8-unicycle.webp", "pics/story-l9-picnic.webp", "pics/story-l9-science-fair.webp", "pics/story-l9-telescope-story.webp",
  "pics/story-l9-treasure-hunt.webp", "pics/story-l9-wolf.webp", "pics/topic-3.webp", "pics/topic-4.webp", "pics/topic-5.webp", "pics/topic-6.webp",
  "pics/topic-7.webp",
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
