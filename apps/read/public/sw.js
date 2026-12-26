// Offline support: network first for the app (updates show right away), cache first for fonts
// and voice clips. Bump VERSION when you change files, and list new files in ASSETS.

const VERSION = "v100";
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
  "js/host-voice.js", "js/host-bob.js", "js/host-lines.js", "things/host-turtle.webp", "things/host-unicorn.webp", "things/host-dragon.webp", "things/host-flamingo.webp", "things/host-whale.webp",
  // The lessons' pictures (tools/front-pics/word-pics.mjs writes this list).
  "js/things.js", "js/icons.js",
  "things/abc.webp", "things/airplane.webp", "things/alligator.webp", "things/ant.webp", "things/apple.webp", "things/autumn-leaf.webp", "things/b-d.webp", "things/baby.webp",
  "things/bacon.webp", "things/bag.webp", "things/ball.webp", "things/banana.webp", "things/bandage.webp", "things/baseball.webp", "things/basket.webp", "things/bat.webp",
  "things/bathtub.webp", "things/bear.webp", "things/bed.webp", "things/bee.webp", "things/bell.webp", "things/bike.webp", "things/bird.webp", "things/blue.webp",
  "things/bomb.webp", "things/bone.webp", "things/book.webp", "things/boots.webp", "things/bottle.webp", "things/bouquet.webp", "things/bowl.webp", "things/box.webp",
  "things/boy.webp", "things/bread.webp", "things/bricks.webp", "things/bridge.webp", "things/bubble.webp", "things/build.webp", "things/bus.webp", "things/butterfly.webp",
  "things/cactus.webp", "things/cake.webp", "things/camel.webp", "things/camera.webp", "things/candle.webp", "things/candy.webp", "things/cap.webp", "things/capital.webp",
  "things/car.webp", "things/cat.webp", "things/caterpillar.webp", "things/chair.webp", "things/chick.webp", "things/city.webp", "things/clock.webp", "things/cloud.webp",
  "things/clown.webp", "things/coat.webp", "things/coin.webp", "things/cookie.webp", "things/corn.webp", "things/couch.webp", "things/cough.webp", "things/cow.webp",
  "things/crab.webp", "things/cross.webp", "things/crown.webp", "things/crying.webp", "things/cup.webp", "things/cupcake.webp", "things/dad.webp", "things/deer.webp",
  "things/dinosaur.webp", "things/dish.webp", "things/divide.webp", "things/dog.webp", "things/dolphin.webp", "things/donut.webp", "things/door.webp", "things/dragon.webp",
  "things/dress.webp", "things/drum.webp", "things/duck.webp", "things/eagle.webp", "things/ear.webp", "things/egg.webp", "things/elephant.webp", "things/elf.webp",
  "things/equals.webp", "things/explosion.webp", "things/eyes.webp", "things/face.webp", "things/farmer.webp", "things/feather.webp", "things/fish.webp", "things/fishing-rod.webp",
  "things/flag.webp", "things/fly.webp", "things/foot.webp", "things/fork.webp", "things/fox.webp", "things/fries.webp", "things/frog.webp", "things/gem.webp",
  "things/giraffe.webp", "things/girl.webp", "things/glasses.webp", "things/goat.webp", "things/gorilla.webp", "things/grapes.webp", "things/graph.webp", "things/hand.webp",
  "things/heart.webp", "things/hen.webp", "things/herb.webp", "things/horse.webp", "things/hot-dog.webp", "things/house.webp", "things/ice.webp", "things/iguana.webp",
  "things/jam.webp", "things/jar.webp", "things/jeans.webp", "things/jellyfish.webp", "things/joyful.webp", "things/judge.webp", "things/juice.webp", "things/jumping.webp",
  "things/key.webp", "things/kid.webp", "things/king.webp", "things/kiss.webp", "things/kite.webp", "things/kitten.webp", "things/knife.webp", "things/knight.webp",
  "things/knot.webp", "things/koala.webp", "things/ladybug.webp", "things/lamb.webp", "things/lamp.webp", "things/laptop.webp", "things/last-sound.webp", "things/laughing.webp",
  "things/leaf.webp", "things/leg.webp", "things/lemon.webp", "things/light-bulb.webp", "things/lion.webp", "things/lips.webp", "things/lock.webp", "things/log.webp",
  "things/lotion.webp", "things/love.webp", "things/lunch.webp", "things/magnet.webp", "things/magnifying-glass.webp", "things/mailbox.webp", "things/map.webp", "things/mask.webp",
  "things/me.webp", "things/megaphone.webp", "things/melting.webp", "things/microphone.webp", "things/microscope.webp", "things/milk.webp", "things/minus.webp", "things/mittens.webp",
  "things/mom.webp", "things/money.webp", "things/monkey.webp", "things/moon.webp", "things/mop.webp", "things/mountain.webp", "things/mouse.webp", "things/mushroom.webp",
  "things/music.webp", "things/n0.webp", "things/n5.webp", "things/n6.webp", "things/n8.webp", "things/n9.webp", "things/name-tag.webp", "things/napkin.webp",
  "things/nervous.webp", "things/nest.webp", "things/net.webp", "things/night.webp", "things/nose.webp", "things/octopus.webp", "things/opposites.webp", "things/otter.webp",
  "things/overjoyed.webp", "things/owl.webp", "things/ox.webp", "things/p-q.webp", "things/page.webp", "things/painter.webp", "things/palette.webp", "things/pan.webp",
  "things/pancakes.webp", "things/paws.webp", "things/peach.webp", "things/peanut.webp", "things/pear.webp", "things/pen.webp", "things/pencil.webp", "things/penguin.webp",
  "things/phone.webp", "things/picture.webp", "things/pig.webp", "things/pizza.webp", "things/plug.webp", "things/pointing-hand.webp", "things/popcorn.webp", "things/pot.webp",
  "things/praying.webp", "things/predict.webp", "things/present.webp", "things/projector.webp", "things/pumpkin.webp", "things/purse.webp", "things/push-pin.webp", "things/puzzle.webp",
  "things/queen.webp", "things/question.webp", "things/quiet.webp", "things/rabbit.webp", "things/radio.webp", "things/rain.webp", "things/rainbow.webp", "things/recycle.webp",
  "things/ribbon.webp", "things/rice.webp", "things/ring.webp", "things/robot.webp", "things/rock.webp", "things/rocket.webp", "things/rose.webp", "things/ruler.webp",
  "things/running.webp", "things/sailboat.webp", "things/sandwich.webp", "things/saw.webp", "things/saxophone.webp", "things/school-bag.webp", "things/screw.webp", "things/seal.webp",
  "things/shark.webp", "things/shell.webp", "things/ship.webp", "things/shirt.webp", "things/shoe.webp", "things/sled.webp", "things/sleeping.webp", "things/snail.webp",
  "things/snake.webp", "things/snowflake.webp", "things/snowman.webp", "things/soap.webp", "things/socks.webp", "things/song.webp", "things/sparkles.webp", "things/spider.webp",
  "things/spoon.webp", "things/sprout.webp", "things/spy.webp", "things/star.webp", "things/station.webp", "things/stop-sign.webp", "things/strong.webp", "things/subway.webp",
  "things/suitcase.webp", "things/sun.webp", "things/sunflower.webp", "things/sunrise.webp", "things/swap.webp", "things/swimmer.webp", "things/syringe.webp", "things/teacher.webp",
  "things/teddy-bear.webp", "things/telephone.webp", "things/telescope.webp", "things/temple.webp", "things/ten.webp", "things/tent.webp", "things/think.webp", "things/thumbs-down.webp",
  "things/thumbs-up.webp", "things/tiger.webp", "things/tooth.webp", "things/toothbrush.webp", "things/top-hat.webp", "things/tractor.webp", "things/train.webp", "things/tree.webp",
  "things/triangle.webp", "things/trophy.webp", "things/truck.webp", "things/tulips.webp", "things/turtle.webp", "things/tv.webp", "things/two-meanings.webp", "things/umbrella.webp",
  "things/unhappy.webp", "things/unicorn.webp", "things/unlock.webp", "things/up.webp", "things/van.webp", "things/vase.webp", "things/violin.webp", "things/volcano.webp",
  "things/wand.webp", "things/watch.webp", "things/watermelon.webp", "things/web.webp", "things/whale.webp", "things/wind.webp", "things/wolf.webp", "things/worm.webp",
  "things/wrench.webp", "things/writing.webp", "things/yarn.webp", "things/yawn.webp", "things/yo-yo.webp", "things/yum.webp", "things/zebra.webp", "things/zipper.webp",
  // (end of the lessons' pictures)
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
