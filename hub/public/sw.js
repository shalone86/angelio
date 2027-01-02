// Offline for the hub's own pages (angelio.org/, Today's Lesson, Who's playing?, Sticker World, the subject pages
// and the trip page). Registered only by "Get ready for a trip" (angelio.org/trip/), at scope "/". Each app and the
// Games page have their own worker, which wins inside its folder.
// Pages and files: the network first (updates show right away), the saved copy offline, from any cache on the site
// (an app's icon, the Watch library…). The Studio, the recording pages and the API go straight to the network.
// ASSETS is written by `node tools/offline-assets.mjs` (it follows each page's files); bump VERSION when files change.

const VERSION = "v198";
const SHELL = `hub-shell-${VERSION}`;
importScripts("/js/sw-offline.js"); // trip downloads and the offline fallback, shared by every app (kit/sw-offline.js)

const ASSETS = [
  "/", "/css/hub.css", "/css/sing.css", "/css/skill-search.css",
  "/data/fluency-quiz.json", "/data/fluency.json", "/faces/bear-1.svg", "/faces/bear-2.svg",
  "/faces/bear-3.svg", "/faces/bear-4.svg", "/faces/cat-1.svg", "/faces/cat-2.svg",
  "/faces/cat-3.svg", "/faces/cat-4.svg", "/faces/dog-1.svg", "/faces/dog-2.svg",
  "/faces/dog-3.svg", "/faces/dog-4.svg", "/faces/fox-1.svg", "/faces/fox-2.svg",
  "/faces/fox-3.svg", "/faces/fox-4.svg", "/faces/frog-1.svg", "/faces/frog-2.svg",
  "/faces/frog-3.svg", "/faces/frog-4.svg", "/faces/koala-1.svg", "/faces/koala-2.svg",
  "/faces/koala-3.svg", "/faces/koala-4.svg", "/faces/lion-1.svg", "/faces/lion-2.svg",
  "/faces/lion-3.svg", "/faces/lion-4.svg", "/faces/monkey-1.svg", "/faces/monkey-2.svg",
  "/faces/monkey-3.svg", "/faces/monkey-4.svg", "/faces/panda-1.svg", "/faces/panda-2.svg",
  "/faces/panda-3.svg", "/faces/panda-4.svg", "/faces/rabbit-1.svg", "/faces/rabbit-2.svg",
  "/faces/rabbit-3.svg", "/faces/rabbit-4.svg", "/faces/tiger-1.svg", "/faces/tiger-2.svg",
  "/faces/tiger-3.svg", "/faces/tiger-4.svg", "/faces/unicorn-1.svg", "/faces/unicorn-2.svg",
  "/faces/unicorn-3.svg", "/faces/unicorn-4.svg", "/fonts/andika-400.woff2", "/fonts/andika-700.woff2",
  "/fonts/baloo2-400-800.woff2", "/fonts/fonts.css", "/fonts/nunito-400-800.woff2", "/icon.svg",
  "/icons/apple-touch-icon.png", "/icons/icon-192.png", "/jesse-tree/", "/jesse-tree/jesse-tree-page.js",
  "/jesse-tree/jesse-tree.css", "/js/apps.js", "/js/day-picks.js", "/js/did-you-know.js",
  "/js/emoji-fallback.js", "/js/fluency-content.js", "/js/fluency-words.js", "/js/gamepad.js",
  "/js/hub.js", "/js/hymn-cards.js", "/js/jesse-guide.js", "/js/jesse-home.js",
  "/js/jesse-models.js", "/js/jesse-play.js", "/js/jesse-scenes.js", "/js/jesse-stories.js",
  "/js/jesse-tree.js", "/js/jesse-try.js", "/js/jesse-view.js", "/js/jesse-voice.js",
  "/js/jingle.js", "/js/kids-card.js", "/js/kids.js", "/js/load-once.js",
  "/js/no-zoom.js", "/js/own-songs.js", "/js/say.js", "/js/season.js",
  "/js/sing-cards.js", "/js/skill-search-ui.js", "/js/skill-search.js", "/js/song-data.js",
  "/js/sticker-pics.js", "/js/story-quiz.js", "/js/sw-offline.js", "/js/sync-merge.js",
  "/js/sync-ui.js", "/js/sync.js", "/js/tips.js", "/js/today.js",
  "/js/trip.js", "/js/vox.js", "/js/xmas-home.js", "/kids/",
  "/kids/kids-page.js", "/kids/kids.css", "/manifest.webmanifest", "/math/",
  "/math/icon.svg", "/privacy", "/read-together/", "/read-together/icon.svg",
  "/read-together/page.js", "/read-together/read-together.css", "/read-together/sound.js", "/read-together/state.js",
  "/reading/", "/reading/icon.svg", "/sing/", "/sing/icon.svg",
  "/sing/sing.js", "/stickers/", "/stickers/art/advent-wreath.svg", "/stickers/art/agnus-dei.svg",
  "/stickers/art/altar.svg", "/stickers/art/ambo.svg", "/stickers/art/baby-jesus.svg", "/stickers/art/bible.svg",
  "/stickers/art/censer.svg", "/stickers/art/chalice.svg", "/stickers/art/font.svg", "/stickers/art/guardian-angel.svg",
  "/stickers/art/holy-family.svg", "/stickers/art/lily.svg", "/stickers/art/loaves-fishes.svg", "/stickers/art/mary.svg",
  "/stickers/art/monstrance.svg", "/stickers/art/paschal-candle.svg", "/stickers/art/rosary.svg", "/stickers/art/sacred-heart.svg",
  "/stickers/art/st-francis.svg", "/stickers/art/st-joseph.svg", "/stickers/art/tabernacle.svg", "/stickers/data.js",
  "/stickers/icon.svg", "/stickers/pics/airplane.webp", "/stickers/pics/ambulance.webp", "/stickers/pics/anchor.webp",
  "/stickers/pics/angel.webp", "/stickers/pics/apple.webp", "/stickers/pics/astronaut.webp", "/stickers/pics/autumn-leaf.webp",
  "/stickers/pics/balloon.webp", "/stickers/pics/basket.webp", "/stickers/pics/beach.webp", "/stickers/pics/bear.webp",
  "/stickers/pics/beaver.webp", "/stickers/pics/bee.webp", "/stickers/pics/bell-tower-bell.webp", "/stickers/pics/bell-tower-board.webp",
  "/stickers/pics/bell-tower-clock.webp", "/stickers/pics/bell-tower-dove.webp", "/stickers/pics/bell-tower-eastern.webp", "/stickers/pics/bell-tower-house.webp",
  "/stickers/pics/bell-tower-night.webp", "/stickers/pics/bell-tower-spire.webp", "/stickers/pics/bell.webp", "/stickers/pics/belltower-christmas-bells.webp",
  "/stickers/pics/belltower-copper-bells.webp", "/stickers/pics/belltower-eastern-bells.webp", "/stickers/pics/belltower-feast-bunting.webp", "/stickers/pics/belltower-ivy-wall.webp",
  "/stickers/pics/belltower-marian-banners.webp", "/stickers/pics/belltower-mission-cactus.webp", "/stickers/pics/belltower-painted-bells.webp", "/stickers/pics/belltower-seaside-anchor.webp",
  "/stickers/pics/bike.webp", "/stickers/pics/blossom.webp", "/stickers/pics/boots.webp", "/stickers/pics/bread.webp",
  "/stickers/pics/bright-star.webp", "/stickers/pics/brown-rabbit.webp", "/stickers/pics/bucket.webp", "/stickers/pics/bus.webp",
  "/stickers/pics/butterfly.webp", "/stickers/pics/cactus.webp", "/stickers/pics/camel.webp", "/stickers/pics/candle-helper-bell.webp",
  "/stickers/pics/candle-helper-deacon.webp", "/stickers/pics/candle-helper-girl.webp", "/stickers/pics/candle-helper-grandmother.webp", "/stickers/pics/candle-helper-old.webp",
  "/stickers/pics/candle-helper-sacristan.webp", "/stickers/pics/candle-helper-sister.webp", "/stickers/pics/candle-pray-granny.webp", "/stickers/pics/candle-pray-monk.webp",
  "/stickers/pics/candle-pray-mother.webp", "/stickers/pics/candle-pray-nun.webp", "/stickers/pics/candle-pray-traveler.webp", "/stickers/pics/candle-pray-worker.webp",
  "/stickers/pics/candle.webp", "/stickers/pics/canoe.webp", "/stickers/pics/car.webp", "/stickers/pics/carousel.webp",
  "/stickers/pics/carrot.webp", "/stickers/pics/castle.webp", "/stickers/pics/cat.webp", "/stickers/pics/chapel.webp",
  "/stickers/pics/cheese.webp", "/stickers/pics/chick.webp", "/stickers/pics/chicken.webp", "/stickers/pics/child-girl-kneel.webp",
  "/stickers/pics/child-girl-walk.webp", "/stickers/pics/child-kneel.webp", "/stickers/pics/child-walk.webp", "/stickers/pics/christmas-tree.webp",
  "/stickers/pics/church-crib.webp", "/stickers/pics/church-grotto.webp", "/stickers/pics/church-roman-mary.webp", "/stickers/pics/church.webp",
  "/stickers/pics/circus-tent.webp", "/stickers/pics/cloud.webp", "/stickers/pics/clown-fish.webp", "/stickers/pics/coin.webp",
  "/stickers/pics/compass.webp", "/stickers/pics/cookie.webp", "/stickers/pics/corn.webp", "/stickers/pics/cottage.webp",
  "/stickers/pics/cow.webp", "/stickers/pics/crab.webp", "/stickers/pics/cross.webp", "/stickers/pics/crown.webp",
  "/stickers/pics/deer.webp", "/stickers/pics/desert.webp", "/stickers/pics/dish-andrew-fish.webp", "/stickers/pics/dish-brigid-glaze.webp",
  "/stickers/pics/dish-brigid-scones.webp", "/stickers/pics/dish-citrus-spritzer.webp", "/stickers/pics/dish-clare-pesto.webp", "/stickers/pics/dish-drogo-coffee.webp",
  "/stickers/pics/dish-francis-bowl.webp", "/stickers/pics/dish-francis-salad.webp", "/stickers/pics/dish-george-braise.webp", "/stickers/pics/dish-hildegard-steep.webp",
  "/stickers/pics/dish-hildegard-tea.webp", "/stickers/pics/dish-john-citrus.webp", "/stickers/pics/dish-john-tonic.webp", "/stickers/pics/dish-kateri-citrus.webp",
  "/stickers/pics/dish-martha-butter.webp", "/stickers/pics/dish-martha-dip.webp", "/stickers/pics/dish-patrick-melt.webp", "/stickers/pics/dish-peter-pie.webp",
  "/stickers/pics/dizzy-star.webp", "/stickers/pics/dog.webp", "/stickers/pics/dolphin.webp", "/stickers/pics/donkey.webp",
  "/stickers/pics/donut.webp", "/stickers/pics/dove.webp", "/stickers/pics/dragon.webp", "/stickers/pics/drop.webp",
  "/stickers/pics/duck.webp", "/stickers/pics/eagle.webp", "/stickers/pics/east-priest-cense.webp", "/stickers/pics/east-priest-phelonion-idle.webp",
  "/stickers/pics/east-server-cross-idle.webp", "/stickers/pics/east-server-ripidion-idle.webp", "/stickers/pics/egg.webp", "/stickers/pics/elephant.webp",
  "/stickers/pics/feather.webp", "/stickers/pics/ferris-wheel.webp", "/stickers/pics/fire-truck.webp", "/stickers/pics/fire.webp",
  "/stickers/pics/fish.webp", "/stickers/pics/fishing-rod.webp", "/stickers/pics/flamingo.webp", "/stickers/pics/flower.webp",
  "/stickers/pics/food-butter.webp", "/stickers/pics/food-cheese.webp", "/stickers/pics/food-dough.webp", "/stickers/pics/food-fish.webp",
  "/stickers/pics/food-herb.webp", "/stickers/pics/food-honey.webp", "/stickers/pics/food-lime.webp", "/stickers/pics/food-pepper.webp",
  "/stickers/pics/fountain.webp", "/stickers/pics/fox.webp", "/stickers/pics/frog.webp", "/stickers/pics/full-moon.webp",
  "/stickers/pics/garden-bee.webp", "/stickers/pics/garden-beehive.webp", "/stickers/pics/garden-bird-table.webp", "/stickers/pics/garden-birdhouse.webp",
  "/stickers/pics/garden-butterfly.webp", "/stickers/pics/garden-chick.webp", "/stickers/pics/garden-easter-egg.webp", "/stickers/pics/garden-fountain.webp",
  "/stickers/pics/garden-frog.webp", "/stickers/pics/garden-hay-bale.webp", "/stickers/pics/garden-hen-house.webp", "/stickers/pics/garden-hourglass.webp",
  "/stickers/pics/garden-mary-shrine.webp", "/stickers/pics/garden-mushroom.webp", "/stickers/pics/garden-practice-knight.webp", "/stickers/pics/garden-present.webp",
  "/stickers/pics/garden-rose-arch.webp", "/stickers/pics/garden-scarecrow.webp", "/stickers/pics/garden-snail.webp", "/stickers/pics/garden-snowman.webp",
  "/stickers/pics/garden-songbird.webp", "/stickers/pics/garden-sunflower.webp", "/stickers/pics/garden-sword-stone.webp", "/stickers/pics/garden-wheat-sheaf.webp",
  "/stickers/pics/garden-windmill.webp", "/stickers/pics/gem.webp", "/stickers/pics/giraffe.webp", "/stickers/pics/globe.webp",
  "/stickers/pics/goat.webp", "/stickers/pics/gold-bag.webp", "/stickers/pics/grandfather-idle.webp", "/stickers/pics/grandmother-idle.webp",
  "/stickers/pics/grapes.webp", "/stickers/pics/helicopter.webp", "/stickers/pics/herb.webp", "/stickers/pics/honey.webp",
  "/stickers/pics/horse.webp", "/stickers/pics/house.webp", "/stickers/pics/ice-cream.webp", "/stickers/pics/ice-cube.webp",
  "/stickers/pics/jar.webp", "/stickers/pics/jesus-crucified.webp", "/stickers/pics/jesus-risen.webp", "/stickers/pics/jesus.webp",
  "/stickers/pics/key.webp", "/stickers/pics/king-david.webp", "/stickers/pics/kitchen-chef-anthony.webp", "/stickers/pics/kitchen-chef-autobake.webp",
  "/stickers/pics/kitchen-chef-autochop.webp", "/stickers/pics/kitchen-chef-automeasure.webp", "/stickers/pics/kitchen-chef-autoplate.webp", "/stickers/pics/kitchen-chef-autoskillet.webp",
  "/stickers/pics/kitchen-chef-brigid.webp", "/stickers/pics/kitchen-chef-elizabeth.webp", "/stickers/pics/kitchen-chef-fastcook.webp", "/stickers/pics/kitchen-chef-honoratus.webp",
  "/stickers/pics/kitchen-chef-novice.webp", "/stickers/pics/kitchen-chef-patient.webp", "/stickers/pics/kitchen-chef-sister.webp", "/stickers/pics/kitchen-dome-oven.webp",
  "/stickers/pics/kitchen-gingerbread-house.webp", "/stickers/pics/kitchen-hanging-pots.webp", "/stickers/pics/kitchen-hearth.webp", "/stickers/pics/kitchen-joseph-table.webp",
  "/stickers/pics/kite.webp", "/stickers/pics/ladybug.webp", "/stickers/pics/leaves.webp", "/stickers/pics/lemon.webp",
  "/stickers/pics/lion.webp", "/stickers/pics/log.webp", "/stickers/pics/long-loaf.webp", "/stickers/pics/longneck.webp",
  "/stickers/pics/man-walk.webp", "/stickers/pics/map.webp", "/stickers/pics/maple-leaf.webp", "/stickers/pics/match-ashes-bowl.webp",
  "/stickers/pics/match-corn.webp", "/stickers/pics/match-egg-basket.webp", "/stickers/pics/match-icon-lamp.webp", "/stickers/pics/match-lighthouse.webp",
  "/stickers/pics/match-pilgrim-staff.webp", "/stickers/pics/match-pumpkins.webp", "/stickers/pics/match-quill-inkwell.webp", "/stickers/pics/match-sailboat.webp",
  "/stickers/pics/match-signpost.webp", "/stickers/pics/match-turtle.webp", "/stickers/pics/medal.webp", "/stickers/pics/milk.webp",
  "/stickers/pics/mittens.webp", "/stickers/pics/monkey.webp", "/stickers/pics/moon.webp", "/stickers/pics/mushroom.webp",
  "/stickers/pics/music.webp", "/stickers/pics/octopus.webp", "/stickers/pics/oil-lamp.webp", "/stickers/pics/olives.webp",
  "/stickers/pics/otter.webp", "/stickers/pics/owl.webp", "/stickers/pics/ox.webp", "/stickers/pics/palm-tree.webp",
  "/stickers/pics/panda.webp", "/stickers/pics/paper-lantern.webp", "/stickers/pics/parachute.webp", "/stickers/pics/parrot.webp",
  "/stickers/pics/party-believe.webp", "/stickers/pics/party-celebrate.webp", "/stickers/pics/party-christmas.webp", "/stickers/pics/party-early-church.webp",
  "/stickers/pics/party-easter.webp", "/stickers/pics/party-knights.webp", "/stickers/pics/party-live.webp", "/stickers/pics/party-middle-ages.webp",
  "/stickers/pics/party-missions-and-reform.webp", "/stickers/pics/party-modern.webp", "/stickers/pics/party-pray.webp", "/stickers/pics/party-saints.webp",
  "/stickers/pics/party-world.webp", "/stickers/pics/peacock.webp", "/stickers/pics/pear.webp", "/stickers/pics/penguin.webp",
  "/stickers/pics/pie.webp", "/stickers/pics/pig.webp", "/stickers/pics/pine-tree.webp", "/stickers/pics/pirate-flag.webp",
  "/stickers/pics/planet.webp", "/stickers/pics/polar-bear.webp", "/stickers/pics/porter-ball.webp", "/stickers/pics/porter-bell.webp",
  "/stickers/pics/porter-book.webp", "/stickers/pics/porter-bread.webp", "/stickers/pics/porter-candle-box.webp", "/stickers/pics/porter-cat.webp",
  "/stickers/pics/porter-choir.webp", "/stickers/pics/porter-clown.webp", "/stickers/pics/porter-cold.webp", "/stickers/pics/porter-delivery.webp",
  "/stickers/pics/porter-family.webp", "/stickers/pics/porter-flour-sack.webp", "/stickers/pics/porter-hurt.webp", "/stickers/pics/porter-jogger.webp",
  "/stickers/pics/porter-juggler.webp", "/stickers/pics/porter-novice.webp", "/stickers/pics/porter-peddler.webp", "/stickers/pics/porter-photo.webp",
  "/stickers/pics/porter-pizza.webp", "/stickers/pics/porter-repair.webp", "/stickers/pics/porter-room.webp", "/stickers/pics/porter-slip.webp",
  "/stickers/pics/porter-tourist.webp", "/stickers/pics/porter-vacuum.webp", "/stickers/pics/potted-plant.webp", "/stickers/pics/praying.webp",
  "/stickers/pics/present.webp", "/stickers/pics/priest-bless.webp", "/stickers/pics/priest-idle.webp", "/stickers/pics/priest-mass-idle.webp",
  "/stickers/pics/procession-band-instruments.webp", "/stickers/pics/procession-canopy.webp", "/stickers/pics/procession-car.webp", "/stickers/pics/procession-church-lot.webp",
  "/stickers/pics/procession-feast-flag.webp", "/stickers/pics/procession-flower-carpet.webp", "/stickers/pics/procession-footbridge.webp", "/stickers/pics/procession-garland-gate.webp",
  "/stickers/pics/procession-icon-standard.webp", "/stickers/pics/procession-iron-arch.webp", "/stickers/pics/procession-lantern-string.webp", "/stickers/pics/procession-lily-staff.webp",
  "/stickers/pics/procession-luminarias.webp", "/stickers/pics/procession-market-crates.webp", "/stickers/pics/procession-market-stall.webp", "/stickers/pics/procession-mary-float.webp",
  "/stickers/pics/procession-tilma.webp", "/stickers/pics/procession-town-car.webp", "/stickers/pics/procession-truck.webp", "/stickers/pics/procession-water-mill.webp",
  "/stickers/pics/pumpkin.webp", "/stickers/pics/purple-heart.webp", "/stickers/pics/puzzle-piece.webp", "/stickers/pics/rabbit.webp",
  "/stickers/pics/rainbow.webp", "/stickers/pics/rock.webp", "/stickers/pics/rocket.webp", "/stickers/pics/rosary.webp",
  "/stickers/pics/rose.webp", "/stickers/pics/sailboat.webp", "/stickers/pics/saint-agatha.webp", "/stickers/pics/saint-gregory.webp",
  "/stickers/pics/saint-john-old.webp", "/stickers/pics/saint-romanos.webp", "/stickers/pics/satellite.webp", "/stickers/pics/scarf.webp",
  "/stickers/pics/school-bag.webp", "/stickers/pics/scorpion.webp", "/stickers/pics/scroll.webp", "/stickers/pics/seal.webp",
  "/stickers/pics/server-candle-idle.webp", "/stickers/pics/server-cross-idle.webp", "/stickers/pics/server-light.webp", "/stickers/pics/sheep.webp",
  "/stickers/pics/shell.webp", "/stickers/pics/shooting-star.webp", "/stickers/pics/sled.webp", "/stickers/pics/slide.webp",
  "/stickers/pics/snake.webp", "/stickers/pics/snowflake.webp", "/stickers/pics/snowman.webp", "/stickers/pics/snowy-mountain.webp",
  "/stickers/pics/socks.webp", "/stickers/pics/sparkles.webp", "/stickers/pics/squirrel.webp", "/stickers/pics/star.webp",
  "/stickers/pics/strawberry.webp", "/stickers/pics/sun-cloud.webp", "/stickers/pics/sun.webp", "/stickers/pics/sunflower.webp",
  "/stickers/pics/sunrise.webp", "/stickers/pics/swan.webp", "/stickers/pics/teapot.webp", "/stickers/pics/teddy-bear.webp",
  "/stickers/pics/temple.webp", "/stickers/pics/tent.webp", "/stickers/pics/three-bar-cross.webp", "/stickers/pics/tractor.webp",
  "/stickers/pics/traffic-light.webp", "/stickers/pics/train.webp", "/stickers/pics/tree.webp", "/stickers/pics/trex.webp",
  "/stickers/pics/trophy.webp", "/stickers/pics/trumpet.webp", "/stickers/pics/tulips.webp", "/stickers/pics/turtle.webp",
  "/stickers/pics/ufo.webp", "/stickers/pics/unicorn.webp", "/stickers/pics/usher-adoration-candles.webp", "/stickers/pics/usher-choir.webp",
  "/stickers/pics/usher-feast-banner-poles.webp", "/stickers/pics/usher-flower-pots.webp", "/stickers/pics/usher-greeter.webp", "/stickers/pics/usher-lent-branches.webp",
  "/stickers/pics/usher-old-woman.webp", "/stickers/pics/usher-pew-bows.webp", "/stickers/pics/usher-poinsettias.webp", "/stickers/pics/usher-respected-woman.webp",
  "/stickers/pics/usher-risen-cross.webp", "/stickers/pics/usher-rose-bushes.webp", "/stickers/pics/usher-rough-cross.webp", "/stickers/pics/usher-sacristan.webp",
  "/stickers/pics/usher-tetrapod.webp", "/stickers/pics/usher-woman.webp", "/stickers/pics/usher-young-girl.webp", "/stickers/pics/volcano.webp",
  "/stickers/pics/watermelon.webp", "/stickers/pics/whale.webp", "/stickers/pics/wheat.webp", "/stickers/pics/wind-chime.webp",
  "/stickers/pics/wolf.webp", "/stickers/pics/woman-kneel.webp", "/stickers/pics/yo-yo.webp", "/stickers/pics/zebra.webp",
  "/stickers/scenes-600.js", "/stickers/scenes-more.js", "/stickers/scenes.js", "/stickers/world.css",
  "/stickers/world.js", "/terms", "/today/", "/today/build/",
  "/today/build/build-page.js", "/today/build/build.css", "/today/custom.js", "/today/today-page.js",
  "/today/today.css", "/today/track-view.js", "/trip/", "/trip/trip-page.js",
  "/trip/trip.css", "/vendor/three-r128.min.js", "/voices/js/host-lines.js",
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
