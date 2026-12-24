// Offline for the hub's own pages (angelio.org/, Today's Lesson, Who's playing?, Sticker World, the subject pages
// and the trip page). Registered only by "Get ready for a trip" (angelio.org/trip/), at scope "/". Each app and the
// Games page have their own worker, which wins inside its folder.
// Pages and files: the network first (updates show right away), the saved copy offline, from any cache on the site
// (an app's icon, the Watch library…). The Studio, the recording pages and the API go straight to the network.
// ASSETS is written by `node tools/offline-assets.mjs` (it follows each page's files); bump VERSION when files change.

const VERSION = "v124";
const SHELL = `hub-shell-${VERSION}`;
importScripts("/js/sw-offline.js"); // trip downloads and the offline fallback, shared by every app (kit/sw-offline.js)

const ASSETS = [
  "/", "/css/hub.css", "/css/skill-search.css", "/data/fluency-quiz.json",
  "/data/fluency.json", "/faces/bear-1.svg", "/faces/bear-2.svg", "/faces/bear-3.svg",
  "/faces/bear-4.svg", "/faces/cat-1.svg", "/faces/cat-2.svg", "/faces/cat-3.svg",
  "/faces/cat-4.svg", "/faces/dog-1.svg", "/faces/dog-2.svg", "/faces/dog-3.svg",
  "/faces/dog-4.svg", "/faces/fox-1.svg", "/faces/fox-2.svg", "/faces/fox-3.svg",
  "/faces/fox-4.svg", "/faces/frog-1.svg", "/faces/frog-2.svg", "/faces/frog-3.svg",
  "/faces/frog-4.svg", "/faces/koala-1.svg", "/faces/koala-2.svg", "/faces/koala-3.svg",
  "/faces/koala-4.svg", "/faces/lion-1.svg", "/faces/lion-2.svg", "/faces/lion-3.svg",
  "/faces/lion-4.svg", "/faces/monkey-1.svg", "/faces/monkey-2.svg", "/faces/monkey-3.svg",
  "/faces/monkey-4.svg", "/faces/panda-1.svg", "/faces/panda-2.svg", "/faces/panda-3.svg",
  "/faces/panda-4.svg", "/faces/rabbit-1.svg", "/faces/rabbit-2.svg", "/faces/rabbit-3.svg",
  "/faces/rabbit-4.svg", "/faces/tiger-1.svg", "/faces/tiger-2.svg", "/faces/tiger-3.svg",
  "/faces/tiger-4.svg", "/faces/unicorn-1.svg", "/faces/unicorn-2.svg", "/faces/unicorn-3.svg",
  "/faces/unicorn-4.svg", "/fonts/andika-400.woff2", "/fonts/andika-700.woff2", "/fonts/baloo2-400-800.woff2",
  "/fonts/fonts.css", "/fonts/nunito-400-800.woff2", "/icon.svg", "/icons/apple-touch-icon.png",
  "/icons/icon-192.png", "/jesse-tree/", "/jesse-tree/jesse-tree-page.js", "/jesse-tree/jesse-tree.css",
  "/js/apps.js", "/js/day-picks.js", "/js/did-you-know.js", "/js/emoji-fallback.js",
  "/js/fluency-content.js", "/js/fluency-words.js", "/js/gamepad.js", "/js/hub.js",
  "/js/jesse-guide.js", "/js/jesse-home.js", "/js/jesse-models.js", "/js/jesse-play.js",
  "/js/jesse-scenes.js", "/js/jesse-stories.js", "/js/jesse-tree.js", "/js/jesse-try.js",
  "/js/jesse-view.js", "/js/jesse-voice.js", "/js/jingle.js", "/js/kids-card.js",
  "/js/kids.js", "/js/load-once.js", "/js/no-zoom.js", "/js/season.js",
  "/js/skill-search-ui.js", "/js/skill-search.js", "/js/song-data.js", "/js/story-quiz.js",
  "/js/sw-offline.js", "/js/sync-merge.js", "/js/sync-ui.js", "/js/sync.js",
  "/js/tips.js", "/js/today.js", "/js/trip.js", "/js/vox.js",
  "/js/xmas-home.js", "/kids/", "/kids/kids-page.js", "/kids/kids.css",
  "/manifest.webmanifest", "/math/", "/math/icon.svg", "/privacy",
  "/read-together/", "/read-together/icon.svg", "/read-together/page.js", "/read-together/read-together.css",
  "/read-together/sound.js", "/read-together/state.js", "/reading/", "/reading/icon.svg",
  "/stickers/", "/stickers/art/advent-wreath.svg", "/stickers/art/agnus-dei.svg", "/stickers/art/altar.svg",
  "/stickers/art/ambo.svg", "/stickers/art/baby-jesus.svg", "/stickers/art/bible.svg", "/stickers/art/censer.svg",
  "/stickers/art/chalice.svg", "/stickers/art/font.svg", "/stickers/art/guardian-angel.svg", "/stickers/art/holy-family.svg",
  "/stickers/art/lily.svg", "/stickers/art/loaves-fishes.svg", "/stickers/art/mary.svg", "/stickers/art/monstrance.svg",
  "/stickers/art/paschal-candle.svg", "/stickers/art/rosary.svg", "/stickers/art/sacred-heart.svg", "/stickers/art/st-francis.svg",
  "/stickers/art/st-joseph.svg", "/stickers/art/tabernacle.svg", "/stickers/data.js", "/stickers/icon.svg",
  "/stickers/scenes-600.js", "/stickers/scenes-more.js", "/stickers/scenes.js", "/stickers/vox/bell-tower-bell.svg",
  "/stickers/vox/bell-tower-board.svg", "/stickers/vox/bell-tower-clock.svg", "/stickers/vox/bell-tower-dove.svg", "/stickers/vox/bell-tower-eastern.svg",
  "/stickers/vox/bell-tower-house.svg", "/stickers/vox/bell-tower-night.svg", "/stickers/vox/bell-tower-spire.svg", "/stickers/vox/belltower-christmas-bells.svg",
  "/stickers/vox/belltower-copper-bells.svg", "/stickers/vox/belltower-eastern-bells.svg", "/stickers/vox/belltower-feast-bunting.svg", "/stickers/vox/belltower-ivy-wall.svg",
  "/stickers/vox/belltower-marian-banners.svg", "/stickers/vox/belltower-mission-cactus.svg", "/stickers/vox/belltower-painted-bells.svg", "/stickers/vox/belltower-seaside-anchor.svg",
  "/stickers/vox/candle-helper-bell.svg", "/stickers/vox/candle-helper-deacon.svg", "/stickers/vox/candle-helper-girl.svg", "/stickers/vox/candle-helper-grandmother.svg",
  "/stickers/vox/candle-helper-old.svg", "/stickers/vox/candle-helper-sacristan.svg", "/stickers/vox/candle-helper-sister.svg", "/stickers/vox/candle-pray-granny.svg",
  "/stickers/vox/candle-pray-monk.svg", "/stickers/vox/candle-pray-mother.svg", "/stickers/vox/candle-pray-nun.svg", "/stickers/vox/candle-pray-traveler.svg",
  "/stickers/vox/candle-pray-worker.svg", "/stickers/vox/child-girl-kneel.svg", "/stickers/vox/child-girl-walk.svg", "/stickers/vox/child-kneel.svg",
  "/stickers/vox/child-walk.svg", "/stickers/vox/church-crib.svg", "/stickers/vox/church-grotto.svg", "/stickers/vox/church-roman-mary.svg",
  "/stickers/vox/dish-andrew-fish.svg", "/stickers/vox/dish-brigid-glaze.svg", "/stickers/vox/dish-brigid-scones.svg", "/stickers/vox/dish-citrus-spritzer.svg",
  "/stickers/vox/dish-clare-pesto.svg", "/stickers/vox/dish-drogo-coffee.svg", "/stickers/vox/dish-francis-bowl.svg", "/stickers/vox/dish-francis-salad.svg",
  "/stickers/vox/dish-george-braise.svg", "/stickers/vox/dish-hildegard-steep.svg", "/stickers/vox/dish-hildegard-tea.svg", "/stickers/vox/dish-john-citrus.svg",
  "/stickers/vox/dish-john-tonic.svg", "/stickers/vox/dish-kateri-citrus.svg", "/stickers/vox/dish-martha-butter.svg", "/stickers/vox/dish-martha-dip.svg",
  "/stickers/vox/dish-patrick-melt.svg", "/stickers/vox/dish-peter-pie.svg", "/stickers/vox/east-priest-cense.svg", "/stickers/vox/east-priest-phelonion-idle.svg",
  "/stickers/vox/east-server-cross-idle.svg", "/stickers/vox/east-server-ripidion-idle.svg", "/stickers/vox/food-butter.svg", "/stickers/vox/food-cheese.svg",
  "/stickers/vox/food-dough.svg", "/stickers/vox/food-fish.svg", "/stickers/vox/food-herb.svg", "/stickers/vox/food-honey.svg",
  "/stickers/vox/food-lime.svg", "/stickers/vox/food-pepper.svg", "/stickers/vox/garden-bee.svg", "/stickers/vox/garden-beehive.svg",
  "/stickers/vox/garden-bird-table.svg", "/stickers/vox/garden-birdhouse.svg", "/stickers/vox/garden-butterfly.svg", "/stickers/vox/garden-chick.svg",
  "/stickers/vox/garden-easter-egg.svg", "/stickers/vox/garden-fountain.svg", "/stickers/vox/garden-frog.svg", "/stickers/vox/garden-hay-bale.svg",
  "/stickers/vox/garden-hen-house.svg", "/stickers/vox/garden-hourglass.svg", "/stickers/vox/garden-mary-shrine.svg", "/stickers/vox/garden-mushroom.svg",
  "/stickers/vox/garden-practice-knight.svg", "/stickers/vox/garden-present.svg", "/stickers/vox/garden-rose-arch.svg", "/stickers/vox/garden-scarecrow.svg",
  "/stickers/vox/garden-snail.svg", "/stickers/vox/garden-snowman.svg", "/stickers/vox/garden-songbird.svg", "/stickers/vox/garden-sunflower.svg",
  "/stickers/vox/garden-sword-stone.svg", "/stickers/vox/garden-wheat-sheaf.svg", "/stickers/vox/garden-windmill.svg", "/stickers/vox/grandfather-idle.svg",
  "/stickers/vox/grandmother-idle.svg", "/stickers/vox/jesus-crucified.svg", "/stickers/vox/jesus-risen.svg", "/stickers/vox/jesus.svg",
  "/stickers/vox/king-david.svg", "/stickers/vox/kitchen-chef-anthony.svg", "/stickers/vox/kitchen-chef-autobake.svg", "/stickers/vox/kitchen-chef-autochop.svg",
  "/stickers/vox/kitchen-chef-automeasure.svg", "/stickers/vox/kitchen-chef-autoplate.svg", "/stickers/vox/kitchen-chef-autoskillet.svg", "/stickers/vox/kitchen-chef-brigid.svg",
  "/stickers/vox/kitchen-chef-elizabeth.svg", "/stickers/vox/kitchen-chef-fastcook.svg", "/stickers/vox/kitchen-chef-honoratus.svg", "/stickers/vox/kitchen-chef-novice.svg",
  "/stickers/vox/kitchen-chef-patient.svg", "/stickers/vox/kitchen-chef-sister.svg", "/stickers/vox/kitchen-dome-oven.svg", "/stickers/vox/kitchen-gingerbread-house.svg",
  "/stickers/vox/kitchen-hanging-pots.svg", "/stickers/vox/kitchen-hearth.svg", "/stickers/vox/kitchen-joseph-table.svg", "/stickers/vox/man-walk.svg",
  "/stickers/vox/match-ashes-bowl.svg", "/stickers/vox/match-corn.svg", "/stickers/vox/match-egg-basket.svg", "/stickers/vox/match-icon-lamp.svg",
  "/stickers/vox/match-lighthouse.svg", "/stickers/vox/match-pilgrim-staff.svg", "/stickers/vox/match-pumpkins.svg", "/stickers/vox/match-quill-inkwell.svg",
  "/stickers/vox/match-sailboat.svg", "/stickers/vox/match-signpost.svg", "/stickers/vox/match-turtle.svg", "/stickers/vox/party-believe.svg",
  "/stickers/vox/party-celebrate.svg", "/stickers/vox/party-christmas.svg", "/stickers/vox/party-easter.svg", "/stickers/vox/party-live.svg",
  "/stickers/vox/party-pray.svg", "/stickers/vox/porter-ball.svg", "/stickers/vox/porter-bell.svg", "/stickers/vox/porter-book.svg",
  "/stickers/vox/porter-bread.svg", "/stickers/vox/porter-candle-box.svg", "/stickers/vox/porter-cat.svg", "/stickers/vox/porter-choir.svg",
  "/stickers/vox/porter-clown.svg", "/stickers/vox/porter-cold.svg", "/stickers/vox/porter-delivery.svg", "/stickers/vox/porter-family.svg",
  "/stickers/vox/porter-flour-sack.svg", "/stickers/vox/porter-hurt.svg", "/stickers/vox/porter-jogger.svg", "/stickers/vox/porter-juggler.svg",
  "/stickers/vox/porter-novice.svg", "/stickers/vox/porter-peddler.svg", "/stickers/vox/porter-photo.svg", "/stickers/vox/porter-pizza.svg",
  "/stickers/vox/porter-repair.svg", "/stickers/vox/porter-room.svg", "/stickers/vox/porter-slip.svg", "/stickers/vox/porter-tourist.svg",
  "/stickers/vox/porter-vacuum.svg", "/stickers/vox/priest-bless.svg", "/stickers/vox/priest-idle.svg", "/stickers/vox/priest-mass-idle.svg",
  "/stickers/vox/procession-band-instruments.svg", "/stickers/vox/procession-canopy.svg", "/stickers/vox/procession-car.svg", "/stickers/vox/procession-church-lot.svg",
  "/stickers/vox/procession-feast-flag.svg", "/stickers/vox/procession-flower-carpet.svg", "/stickers/vox/procession-footbridge.svg", "/stickers/vox/procession-garland-gate.svg",
  "/stickers/vox/procession-icon-standard.svg", "/stickers/vox/procession-iron-arch.svg", "/stickers/vox/procession-lantern-string.svg", "/stickers/vox/procession-lily-staff.svg",
  "/stickers/vox/procession-luminarias.svg", "/stickers/vox/procession-market-crates.svg", "/stickers/vox/procession-market-stall.svg", "/stickers/vox/procession-mary-float.svg",
  "/stickers/vox/procession-tilma.svg", "/stickers/vox/procession-town-car.svg", "/stickers/vox/procession-truck.svg", "/stickers/vox/procession-water-mill.svg",
  "/stickers/vox/saint-agatha.svg", "/stickers/vox/saint-gregory.svg", "/stickers/vox/saint-john-old.svg", "/stickers/vox/saint-romanos.svg",
  "/stickers/vox/server-candle-idle.svg", "/stickers/vox/server-cross-idle.svg", "/stickers/vox/server-light.svg", "/stickers/vox/usher-adoration-candles.svg",
  "/stickers/vox/usher-choir.svg", "/stickers/vox/usher-feast-banner-poles.svg", "/stickers/vox/usher-flower-pots.svg", "/stickers/vox/usher-greeter.svg",
  "/stickers/vox/usher-lent-branches.svg", "/stickers/vox/usher-old-woman.svg", "/stickers/vox/usher-pew-bows.svg", "/stickers/vox/usher-poinsettias.svg",
  "/stickers/vox/usher-respected-woman.svg", "/stickers/vox/usher-risen-cross.svg", "/stickers/vox/usher-rose-bushes.svg", "/stickers/vox/usher-rough-cross.svg",
  "/stickers/vox/usher-sacristan.svg", "/stickers/vox/usher-tetrapod.svg", "/stickers/vox/usher-woman.svg", "/stickers/vox/usher-young-girl.svg",
  "/stickers/vox/woman-kneel.svg", "/stickers/world.css", "/stickers/world.js", "/terms",
  "/today/", "/today/build/", "/today/build/build-page.js", "/today/build/build.css",
  "/today/custom.js", "/today/today-page.js", "/today/today.css", "/today/track-view.js",
  "/trip/", "/trip/trip-page.js", "/trip/trip.css", "/vendor/three-r128.min.js",
];
const SAVED = new Set(ASSETS);

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(SHELL).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith("hub-shell-") && k !== SHELL).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

async function networkFirst(req, path) {
  try {
    const res = await fetch(req);
    if (res.ok && SAVED.has(path)) (await caches.open(SHELL)).put(path, res.clone()).catch(() => {});
    return res;
  } catch {
    return (await (await caches.open(SHELL)).match(path)) ?? (await self.angelioOffline.saved(req)) ?? Response.error();
  }
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  // the Studio, the recording pages and the speech models: always the network, never this worker
  if (/^\/(studio|admin|voice|speech|models)(\/|$)/.test(url.pathname)) return;
  const trip = self.angelioOffline.handle(req); // saved for a trip: Watch videos, recorded voices, shared data
  if (trip) return e.respondWith(trip);
  if (url.pathname.includes("/api/") || req.headers.has("range")) return;
  e.respondWith(networkFirst(req, url.pathname));
});
