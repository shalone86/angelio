// Offline support: network first for the app (updates show right away), cache first for fonts
// and voice clips. Bump VERSION when you change files, and list new files in ASSETS.

const VERSION = "v69";
// Cache names start with the app id: several apps can share one site (angelio.org/regroup/, /snap/…),
// and each must only clean up its own caches.
const APP = "spelling";
const SHELL = `${APP}-shell-${VERSION}`;
const RUNTIME = `${APP}-runtime-v1`;
importScripts("js/kit/sw-offline.js"); // trip downloads and the offline fallback, shared by every app (kit/sw-offline.js)

const ASSETS = [
  "./", "index.html", "manifest.webmanifest", "icon.svg", "icons/icon-192.png", "icons/apple-touch-icon.png",
  "css/base.css", "css/app.css", "js/app.js",
  "js/spelling.js", "js/spelling45.js", "js/clips.js",
  "js/kit/api.js", "js/kit/dock.js", "js/kit/fx.js", "js/kit/router.js", "js/kit/sound.js", "js/kit/speech.js",
  "js/kit/store.js", "js/kit/tts.js", "js/kit/ui.js", "js/kit/sticker-pics.js", "js/kit/gamepad.js", "js/kit/lesson.js", "js/kit/point.js", "js/kit/vary.js", "js/kit/stickers.js", "js/kit/jingle.js", "js/kit/kids.js", "js/kit/emoji-fallback.js", "js/kit/sync.js", "js/kit/sync-merge.js", "js/kit/sync-ui.js", "js/kit/sync-banner.js", "js/kit/today.js",
  "js/today.js", "js/kit/sw-offline.js",
  "js/kit/front.js", "js/kit/front-look.js",
  // The front page's pictures (tools/front-pics).
  "pics/g1-blends-end.webp", "pics/g1-blends-start.webp", "pics/g1-ck-ll.webp", "pics/g1-ing-ed.webp", "pics/g1-s-es.webp", "pics/g1-sh-ch-th.webp",
  "pics/g1-short-ai.webp", "pics/g1-short-oue.webp", "pics/g2-ai-ay.webp", "pics/g2-bossy-r.webp", "pics/g2-ee-ea.webp", "pics/g2-igh-y.webp",
  "pics/g2-magic-e.webp", "pics/g2-oa-ow.webp", "pics/g2-oi-ou.webp", "pics/g2-tch-dge.webp", "pics/g2-y-ee.webp", "pics/g3-abc.webp",
  "pics/g3-double.webp", "pics/g3-drop-e.webp", "pics/g3-endings.webp", "pics/g3-f-ves.webp", "pics/g3-silent.webp", "pics/g3-y-to-i.webp",
  "pics/g4-au-aw.webp", "pics/g4-meet-guide.webp", "pics/g4-meet-homophones.webp", "pics/g4-meet-prefix.webp", "pics/g4-oo-ew.webp",
  "pics/g4-ph-gh.webp", "pics/g4-soft-cg.webp", "pics/g4-suffix.webp", "pics/g5-able-ible.webp", "pics/g5-double.webp", "pics/g5-guide.webp",
  "pics/g5-homophones.webp", "pics/g5-ie-ei.webp", "pics/g5-meet-roots.webp", "pics/g5-silent.webp", "pics/g5-sion-tion.webp", "pics/hero.webp",
  "pics/tool-words.webp", "pics/topic-3.webp", "pics/topic-4.webp", "pics/topic-5.webp", "pics/topic-6.webp", "pics/topic-7.webp",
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
