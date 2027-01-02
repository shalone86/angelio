// Offline support: network first for the app (updates show right away), cache first for fonts
// and voice clips. Bump VERSION when you change files, and list new files in ASSETS.

const VERSION = "v273";
// Cache names start with the app id: several apps can share one site (angelio.org/regroup/, /snap/…),
// and each must only clean up its own caches.
const APP = new URL("./", self.location.href).pathname === "/faith/" ? "faith" : "watch"; // one app at two addresses (angelio.org/faith/, and /watch/ for old home screens): each keeps its own files
const SHELL = `${APP}-shell-${VERSION}`;
const RUNTIME = `${APP}-runtime-v1`;
importScripts("js/kit/sw-offline.js"); // trip downloads and the offline fallback, shared by every app (kit/sw-offline.js)

const ASSETS = [
  "./", "index.html", "manifest.webmanifest", "icon.svg", "icons/icon-192.png", "icons/apple-touch-icon.png",
  "css/base.css", "css/app.css", "css/search.css", "js/app.js", "js/nav.js", "js/search.js", "js/classic.js", "js/saints.js", "js/history.js", "js/home-rows.js", "js/quiz.js", "js/quiz-voice.js", "js/quiz-tip.js", "js/today.js", "js/try-together.js", "data/try-together.json", "js/match-demo.js", "js/kit/point.js", "data/library.json",
  "js/kit/api.js", "js/kit/dock.js", "js/kit/fx.js", "js/kit/router.js", "js/kit/sound.js", "js/kit/speech.js",
  "js/kit/store.js", "js/kit/tts.js", "js/kit/ui.js", "js/kit/sticker-pics.js", "js/kit/gamepad.js", "js/kit/lesson.js", "js/kit/vary.js", "js/kit/stickers.js", "js/kit/jingle.js", "js/kit/kids.js", "js/kit/emoji-fallback.js", "js/kit/sync.js", "js/kit/sync-merge.js", "js/kit/sync-ui.js", "js/kit/sync-banner.js", "js/kit/today.js",
  "js/course-scenes.js", "js/party.js", "js/hymn-cards.js", "js/own-songs.js", "js/season.js", "js/scene-draw.js", "js/scene-hero.js", "js/vox.js",
  // animated songs: loaded when one opens (three.js is the same pinned r128 file the games use)
  "js/song3d/data.js", "js/song3d/player.js", "js/song3d/stage.js", "js/song3d/vox-mesh.js", "vendor/three-r128.min.js",
  // 3D click-along lessons (lesson3d.html; the engine is the workshop's, copied by tools/lesson3d-sync.mjs)
  "lesson3d.html", "js/lesson3d/core.js", "js/lesson3d/sounds.js", "js/lesson3d/boba-synth.js", "js/lesson3d/vcsl-pack.js", "js/lesson3d/music.js", "js/lesson3d/player.js",
  "js/lesson3d/kits/advent.js", "js/lesson3d/kits/life-of-jesus.js", "js/lesson3d/kits/the-cross.js", "js/lesson3d/kits/risen.js", "js/lesson3d/kits/ascension.js", "js/lesson3d/kits/pentecost.js", "js/lesson3d/kits/the-church.js", "js/lesson3d/kits/believe.js", "js/lesson3d/kits/christmas.js", "js/lesson3d/kits/christmas-date.js", "js/lesson3d/kits/east.js", "js/lesson3d/kits/epiphany.js", "js/lesson3d/kits/jesse-tree.js", "js/lesson3d/kits/latin.js", "js/lesson3d/kits/fine-places.js", "js/lesson3d/kits/how-we-live.js", "js/lesson3d/kits/how-we-pray.js", "js/lesson3d/kits/what-is-prayer.js", "js/lesson3d/kits/ways-to-pray.js", "js/lesson3d/kits/sign-of-the-cross.js", "js/lesson3d/kits/our-father.js", "js/lesson3d/kits/hail-mary.js", "js/lesson3d/kits/glory-be.js", "js/lesson3d/kits/stations.js", "js/lesson3d/kits/history.js", "js/lesson3d/kits/history-pentecost.js", "js/lesson3d/kits/peter-paul.js", "js/lesson3d/kits/party.js", "js/lesson3d/kits/party-pray.js", "js/lesson3d/kits/party-believe.js", "js/lesson3d/kits/party-live.js", "js/lesson3d/kits/party-history.js", "js/lesson3d/kits/party-saints.js", "js/lesson3d/kits/party-knights.js", "js/lesson3d/kits/party-world.js", "js/lesson3d/kits/party-celebrate.js",
  "js/lesson3d/kits/clean-monday.js", "js/lesson3d/kits/early-martyrs.js", "js/lesson3d/kits/middle-benedict.js", "js/lesson3d/kits/middle-sophia.js", "js/lesson3d/kits/middle-gregory.js", "js/lesson3d/kits/middle-slavs.js", "js/lesson3d/kits/party-middle.js", "js/lesson3d/kits/party-missions.js", "js/lesson3d/kits/modern-council.js", "js/lesson3d/kits/modern-mercy.js", "js/lesson3d/kits/modern-today.js", "js/lesson3d/kits/party-modern.js", "js/lesson3d/kits/middle-friars.js", "js/lesson3d/kits/missions-mexico.js", "js/lesson3d/kits/missions-kateri.js", "js/lesson3d/kits/modern-carmel.js", "js/lesson3d/kits/modern-grotto.js", "js/lesson3d/kits/modern-hidden.js", "js/lesson3d/kits/missions-carpathians.js", "js/lesson3d/kits/icons.js", "js/lesson3d/kits/icon-places.js", "js/lesson3d/kits/missions-lima.js", "js/lesson3d/kits/missions-voyages.js", "js/lesson3d/kits/constantine-free.js", "js/lesson3d/kits/nicaea.js", "js/lesson3d/kits/doing-good.js", "js/lesson3d/kits/sacraments.js", "js/lesson3d/kits/healing-and-marriage.js", "js/lesson3d/kits/church-life.js", "js/lesson3d/kits/soldiers.js", "js/lesson3d/kits/brave-martyrs.js", "js/lesson3d/kits/teachers-monks.js", "js/lesson3d/kits/teachers-monks-2.js", "js/lesson3d/kits/knights-friars.js", "js/lesson3d/kits/knights-friars-2.js", "js/lesson3d/kits/whole-world.js", "js/lesson3d/kits/whole-world-2.js", "js/lesson3d/kits/church-walk.js", "js/lesson3d/kits/lent-easter.js", "js/lesson3d/kits/ash-wednesday.js", "js/lesson3d/kits/easter-vigil-night.js", "js/lesson3d/kits/is-it-pagan.js", "js/lesson3d/kits/icon-screen.js", "js/lesson3d/kits/mercy.js", "js/lesson3d/kits/mary.js", "js/lesson3d/kits/heaven-home.js", "js/lesson3d/kits/jesus-prayer.js", "js/lesson3d/kits/the-rosary.js", "js/lesson3d/kits/morning-and-night.js", "js/lesson3d/kits/saints.js", "js/lesson3d/kits/history-saints.js",
  "js/lesson3d/kits/midnight-mass.js", "js/lesson3d/kits/nicholas.js", "js/lesson3d/kits/three-kings.js", "js/lesson3d/kits/town.js", "js/lesson3d/kits/places.js", "js/lesson3d/kits/places-bible.js", "js/lesson3d/kits/places-world.js", "js/lesson3d/kits/after-christmas.js", "js/lesson3d/kits/philips-fast.js", "js/lesson3d/kits/theophany.js",
  "js/lesson3d/kits/whole-world-3.js", "js/lesson3d/kits/whole-world-4.js",
 "js/lesson3d/kits/whole-world-5.js",
  // Which Way, Lord? (which-way/, the vocation game; it plays in the lessons' places above)
  "which-way/", "which-way/icon.svg", "css/which-way.css", "js/which-way/main.js", "js/which-way/story.js", "js/which-way/people.js", "js/which-way/stage.js",
  "data/which-way/people.json", "data/which-way/places.json", "js/lesson3d/kits/life-road.js", "js/lesson3d/kits/life-military.js", "js/kit/no-zoom.js",
  // the menu on a TV (tv/, opened by the Fire TV app)
  "tv/", "tv/which-way.jpg", "css/tv.css", "js/tv/main.js", "js/tv/menu.js", "js/tv/clips.js",
  "js/kit/sw-offline.js",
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
