// Offline support: network first for the app (updates show right away), cache first for fonts
// and voice clips. Bump VERSION when you change files, and list new files in ASSETS.

const VERSION = "v70";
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
