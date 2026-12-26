// Offline support: network first for the app (updates show right away), cache first for fonts
// and voice clips. Bump VERSION when you change files, and list new files in ASSETS.

const VERSION = "v73";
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
  "js/host-voice.js", "js/host-bob.js", "js/host-lines.js", "things/host-clown-fish.webp", "things/host-seal.webp", "things/host-raccoon.webp", "things/host-tiger.webp", "things/host-gorilla.webp",
  // The lessons' pictures (tools/front-pics/word-pics.mjs writes this list).
  "js/things.js", "js/icons.js",
  "things/abc.webp", "things/airplane.webp", "things/angel.webp", "things/apple.webp", "things/autumn-leaf.webp", "things/baby.webp", "things/ball.webp", "things/bandage.webp",
  "things/bar-graph.webp", "things/baseball.webp", "things/basket.webp", "things/basketball.webp", "things/bat.webp", "things/bathtub.webp", "things/beach.webp", "things/bear.webp",
  "things/bed.webp", "things/bee.webp", "things/bell.webp", "things/bike.webp", "things/bird.webp", "things/blossom.webp", "things/blue.webp", "things/bone.webp",
  "things/book.webp", "things/books.webp", "things/boots.webp", "things/bored.webp", "things/bottle.webp", "things/box.webp", "things/boy.webp", "things/brain.webp",
  "things/bread.webp", "things/bricks.webp", "things/bridge.webp", "things/bubble.webp", "things/bus.webp", "things/butterfly.webp", "things/cake.webp", "things/calendar.webp",
  "things/camera.webp", "things/camp.webp", "things/candle.webp", "things/candy.webp", "things/canoe.webp", "things/car.webp", "things/castle.webp", "things/cat.webp",
  "things/caterpillar.webp", "things/chain.webp", "things/chair.webp", "things/chick.webp", "things/chocolate.webp", "things/christmas-tree.webp", "things/church.webp", "things/circle.webp",
  "things/city.webp", "things/clapping.webp", "things/climbing.webp", "things/clock.webp", "things/cloud.webp", "things/clown.webp", "things/coin.webp", "things/comb.webp",
  "things/compass.webp", "things/cookie.webp", "things/corn.webp", "things/couch.webp", "things/cough.webp", "things/cow.webp", "things/crab.webp", "things/cross.webp",
  "things/crow.webp", "things/crown.webp", "things/crying.webp", "things/cup.webp", "things/dad.webp", "things/daisy.webp", "things/dancing.webp", "things/dish.webp",
  "things/divide.webp", "things/dog.webp", "things/doll.webp", "things/dolphin.webp", "things/door.webp", "things/dove.webp", "things/dress.webp", "things/drum.webp",
  "things/duck.webp", "things/eagle.webp", "things/ear.webp", "things/egg.webp", "things/elephant.webp", "things/elf.webp", "things/endless.webp", "things/explosion.webp",
  "things/eyes.webp", "things/face.webp", "things/faucet.webp", "things/fire.webp", "things/fire-truck.webp", "things/fish.webp", "things/fishing-rod.webp", "things/flag.webp",
  "things/float.webp", "things/fly.webp", "things/foot.webp", "things/fork.webp", "things/fox.webp", "things/friends.webp", "things/fries.webp", "things/frog.webp",
  "things/game.webp", "things/gem.webp", "things/ghost.webp", "things/giraffe.webp", "things/girl.webp", "things/glasses.webp", "things/goat.webp", "things/grapes.webp",
  "things/half.webp", "things/hand.webp", "things/hay.webp", "things/headphones.webp", "things/hen.webp", "things/herb.webp", "things/hole.webp", "things/home.webp",
  "things/horse.webp", "things/hot-dog.webp", "things/house.webp", "things/hugging.webp", "things/ice.webp", "things/island.webp", "things/jam.webp", "things/jeans.webp",
  "things/judge.webp", "things/jumping.webp", "things/key.webp", "things/kid.webp", "things/kiss.webp", "things/kite.webp", "things/kneeling.webp", "things/knife.webp",
  "things/knight.webp", "things/lamb.webp", "things/lamp.webp", "things/laughing.webp", "things/leaf.webp", "things/leg.webp", "things/letter.webp", "things/light-bulb.webp",
  "things/lightning.webp", "things/lion.webp", "things/lips.webp", "things/list.webp", "things/lock.webp", "things/lotion.webp", "things/love.webp", "things/lunch.webp",
  "things/magnifying-glass.webp", "things/map.webp", "things/mask.webp", "things/me.webp", "things/meat.webp", "things/microphone.webp", "things/microscope.webp", "things/milk.webp",
  "things/mom.webp", "things/moon.webp", "things/mop.webp", "things/mountain.webp", "things/mouse.webp", "things/movie.webp", "things/mushroom.webp", "things/music.webp",
  "things/n5.webp", "things/n6.webp", "things/n8.webp", "things/nail.webp", "things/name-tag.webp", "things/needle.webp", "things/nest.webp", "things/net.webp",
  "things/newspaper.webp", "things/night.webp", "things/no-sign.webp", "things/nurse.webp", "things/oil.webp", "things/orange.webp", "things/owl.webp", "things/page.webp",
  "things/palette.webp", "things/pan.webp", "things/paws.webp", "things/peach.webp", "things/peanut.webp", "things/pear.webp", "things/pencil.webp", "things/phone.webp",
  "things/picture.webp", "things/pie.webp", "things/pig.webp", "things/pine-tree.webp", "things/pizza.webp", "things/plant.webp", "things/plug.webp", "things/plus.webp",
  "things/pointing-hand.webp", "things/pot.webp", "things/praying.webp", "things/present.webp", "things/purse.webp", "things/push-pin.webp", "things/puzzle.webp", "things/question.webp",
  "things/quiet.webp", "things/rabbit.webp", "things/radio.webp", "things/rain.webp", "things/rainbow.webp", "things/receipt.webp", "things/rock.webp", "things/rocket.webp",
  "things/rooster.webp", "things/rose.webp", "things/running.webp", "things/sailboat.webp", "things/scale.webp", "things/scarf.webp", "things/scissors.webp", "things/screw.webp",
  "things/seal.webp", "things/shark.webp", "things/shell.webp", "things/shining-star.webp", "things/ship.webp", "things/shirt.webp", "things/shoe.webp", "things/shopping-cart.webp",
  "things/shovel.webp", "things/skate.webp", "things/sled.webp", "things/sleeping.webp", "things/slide.webp", "things/smiling.webp", "things/snail.webp", "things/snake.webp",
  "things/snowflake.webp", "things/snowman.webp", "things/soap.webp", "things/socks.webp", "things/song.webp", "things/spaghetti.webp", "things/sparkles.webp", "things/spider.webp",
  "things/spoon.webp", "things/sprout.webp", "things/spy.webp", "things/star.webp", "things/station.webp", "things/statue.webp", "things/stop-sign.webp", "things/stopwatch.webp",
  "things/storm.webp", "things/strawberry.webp", "things/strong.webp", "things/suitcase.webp", "things/sun.webp", "things/sun-cloud.webp", "things/sunflower.webp", "things/sunrise.webp",
  "things/swimmer.webp", "things/talking.webp", "things/teddy-bear.webp", "things/telephone.webp", "things/telescope.webp", "things/temple.webp", "things/ten.webp", "things/tent.webp",
  "things/think.webp", "things/thumbs-down.webp", "things/thumbs-up.webp", "things/tiger.webp", "things/tooth.webp", "things/toothbrush.webp", "things/top-hat.webp", "things/train.webp",
  "things/tree.webp", "things/trophy.webp", "things/truck.webp", "things/tulips.webp", "things/turtle.webp", "things/tv.webp", "things/unhappy.webp", "things/unlock.webp",
  "things/van.webp", "things/vase.webp", "things/wand.webp", "things/warning.webp", "things/waste.webp", "things/watch.webp", "things/wave.webp", "things/weak.webp",
  "things/web.webp", "things/whale.webp", "things/wheel.webp", "things/wind.webp", "things/wolf.webp", "things/wrench.webp", "things/writing.webp", "things/yuck.webp",
  // (end of the lessons' pictures)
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
