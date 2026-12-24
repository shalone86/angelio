// Offline support: network first for the app (updates show right away), cache first for fonts
// and voice clips. Bump VERSION when you change files, and list new files in ASSETS.

const VERSION = "v88";
// Cache names start with the app id: several apps can share one site (angelio.org/regroup/, /snap/…),
// and each must only clean up its own caches.
const APP = "letters";
const SHELL = `${APP}-shell-${VERSION}`;
const RUNTIME = `${APP}-runtime-v1`;
importScripts("js/kit/sw-offline.js"); // trip downloads and the offline fallback, shared by every app (kit/sw-offline.js)

const ASSETS = [
  "./", "index.html", "manifest.webmanifest", "icon.svg", "icons/icon-192.png", "icons/apple-touch-icon.png",
  "css/base.css", "css/app.css", "js/app.js",
  "js/reading.js", "js/skills.js", "js/grades.js", "js/content.js", "js/lessons.js", "js/letter-sounds.js", "js/phonics.js", "js/clips.js",
  "js/kit/api.js", "js/kit/dock.js", "js/kit/fx.js", "js/kit/router.js", "js/kit/sound.js", "js/kit/speech.js",
  "js/kit/store.js", "js/kit/tts.js", "js/kit/ui.js", "js/kit/sticker-pics.js", "js/kit/gamepad.js", "js/kit/lesson.js", "js/kit/point.js", "js/kit/vary.js", "js/kit/stickers.js", "js/kit/jingle.js", "js/kit/kids.js", "js/kit/emoji-fallback.js", "js/kit/sync.js", "js/kit/sync-merge.js", "js/kit/sync-ui.js", "js/kit/sync-banner.js", "js/kit/today.js",
  "js/today.js", "js/kit/sw-offline.js",
  "js/kit/front.js", "js/kit/front-look.js",
  // The front page's pictures (tools/front-pics).
  "pics/hero.webp", "pics/k-big-little.webp", "pics/k-blend.webp", "pics/k-build.webp", "pics/k-ck.webp", "pics/k-compound.webp", "pics/k-floss.webp",
  "pics/k-heart-for-ate-two.webp", "pics/k-heart-has-to.webp", "pics/k-heart-have-fast.webp", "pics/k-heart-is-i.webp", "pics/k-heart-my-quack.webp",
  "pics/k-heart-see-on.webp", "pics/k-middle-sounds.webp", "pics/k-plural-s.webp", "pics/k-sentences.webp", "pics/k-sh-ch-th.webp",
  "pics/k-short-a.webp", "pics/k-short-e.webp", "pics/k-short-i.webp", "pics/k-short-o.webp", "pics/k-short-u.webp", "pics/k-sight.webp",
  "pics/k-swap.webp", "pics/k-vowels.webp", "pics/k-wh-qu.webp", "pics/p-b-d.webp", "pics/p-beats.webp", "pics/p-first-sounds.webp",
  "pics/p-last-sounds.webp", "pics/p-letters-1.webp", "pics/p-letters-2.webp", "pics/p-letters-3.webp", "pics/p-letters-4.webp", "pics/p-p-q.webp",
  "pics/p-rhymes.webp", "pics/topic-1.webp", "pics/topic-2.webp",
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
