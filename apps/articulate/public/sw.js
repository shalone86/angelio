// Offline support. The app shell and all practice content are cached, so cards,
// lessons, games and the device voice work without internet. Only the speech
// checker (and the server voice for words not heard before) need a connection.
//
// Strategy: network first for the app (so updates show up right away),
// falling back to the cache when offline; cache first for fonts and voice clips.

const VERSION = "v53";
// Cache names start with the app id: several apps can share one site (angelio.org/regroup/, /snap/…),
// and each must only clean up its own caches.
const APP = "articulate";
const SHELL = `${APP}-shell-${VERSION}`;
const RUNTIME = `${APP}-runtime-v1`;
importScripts("js/sw-offline.js"); // trip downloads and the offline fallback, shared by every app (kit/sw-offline.js)

const ASSETS = [
  "./", "index.html", "privacy.html", "manifest.webmanifest", "icon.svg",
  "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png",
  "css/app.css", "css/looks.css",
  "js/app.js", "js/kids.js", "js/emoji-fallback.js", "js/api.js", "js/audio.js", "js/checkup.js", "js/decks.js", "js/score.js", "js/search.js",
  "js/sound.js", "js/store.js", "js/jingle.js", "js/gamepad.js", "js/tts.js", "js/said.js", "js/host-lines.js", "js/wav.js", "js/sentences.js",
  "js/data/phonemes.js", "js/data/graphemes.js", "js/data/lessons.js",
  "js/data/homophones.js", "js/data/word-sentences.js", "js/data/languages.js", "js/data/l1-focus.js",
  "js/data/dense-sentences.js", "js/data/conversations.js",
  "js/sw-offline.js",
  "js/front-look.js",
  "pics/affricate.webp", "pics/bossy-r.webp", "pics/chart.webp", "pics/checkup.webp", "pics/consonants.webp", "pics/digraphs.webp", "pics/focus.webp",
  "pics/fricative.webp", "pics/hero.webp", "pics/homophones.webp", "pics/learn.webp", "pics/liquid.webp", "pics/magic-e.webp", "pics/nasal.webp",
  "pics/pairs.webp", "pics/plosive.webp", "pics/progress.webp", "pics/r-vowels.webp", "pics/review.webp", "pics/sentences.webp", "pics/silent.webp",
  "pics/talk.webp",
  "pics/trigraphs.webp", "pics/voicing.webp", "pics/vowel-teams.webp", "pics/vowels.webp",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(SHELL).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => (k.startsWith(`${APP}-`) || /^(shell|runtime)-/.test(k)) && k !== SHELL && k !== RUNTIME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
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
  if (req.method !== "GET") return; // speech checks (POST) always go to the network
  const url = new URL(req.url);
  const trip = self.angelioOffline.handle(req); // saved for a trip: Watch videos, recorded voices, shared data
  if (trip) return e.respondWith(trip);
  if (url.origin === location.origin && url.pathname.endsWith("/api/tts")) return e.respondWith(cacheFirst(req));
  if (url.origin === location.origin && url.pathname.includes("/api/")) return; // health etc.: live only
  if (url.origin === location.origin && url.pathname.includes("/said/")) return e.respondWith(cacheFirst(req)); // a recording's address has its version
  if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) return e.respondWith(cacheFirst(req));
  if (url.origin === location.origin) e.respondWith(networkFirst(req));
});
