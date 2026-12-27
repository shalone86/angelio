// Sticker World: place the stickers you earned in little playsets that open like a toy compact.
// Drag a sticker in (or just tap it), drag it around, tap it to make it dance, drag it back to the
// tray to put it away. More stickers open more playsets and more things to add.

import { SCENES, PROPS } from "./scenes.js";
import { stickerPic } from "../js/sticker-pics.js";
import { loadStickers, pointsFor, loadWorld, saveWorld, markNew } from "./data.js";
import { jingleOnce, playJingle } from "../js/jingle.js";
import { initGamepad } from "/js/gamepad.js";
initGamepad(); // a game controller moves around this page too (kit/gamepad.js: A opens, B goes back)
import { lockPageZoom } from "../js/no-zoom.js";

lockPageZoom(); // a pinch never zooms the whole page (kit/no-zoom.js)

const $ = (s, el = document) => el.querySelector(s);
// Stickers are emoji, or our own drawings ("art:mary") / voxel characters ("vox:priest-bless"), sized like emoji.
const ART_NAMES = { mary: "The Virgin Mary", "baby-jesus": "Baby Jesus", "sacred-heart": "Sacred Heart", chalice: "Chalice", monstrance: "Monstrance", bible: "Holy Bible", lily: "Lily",
  "st-joseph": "St. Joseph", "st-francis": "St. Francis", "guardian-angel": "Guardian angel", "holy-family": "The Holy Family", rosary: "Rosary", "agnus-dei": "Lamb of God", "advent-wreath": "Advent wreath", "loaves-fishes": "Loaves and fishes",
  altar: "Altar", tabernacle: "Tabernacle", ambo: "Ambo", font: "Baptismal font", "paschal-candle": "Easter candle", censer: "Censer" };
const VOX_NAMES = {
  "priest-bless": "Father Blessing", "priest-mass-idle": "Father at Mass", "priest-idle": "Father",
  "east-priest-cense": "Father Censing", "east-priest-phelonion-idle": "Eastern Priest",
  "server-candle-idle": "Candle Server", "server-cross-idle": "Cross Server", "server-light": "Lighting Server",
  "east-server-ripidion-idle": "Ripidion Server", "east-server-cross-idle": "Eastern Cross Server",
  "child-walk": "Boy", "child-girl-walk": "Girl", "child-kneel": "Boy Praying", "child-girl-kneel": "Girl Praying",
  "man-walk": "Man", "woman-kneel": "Woman Praying", "grandfather-idle": "Grandfather", "grandmother-idle": "Grandmother",
  "food-butter": "Churned Butter", "food-lime": "Key Lime", "food-honey": "Wildflower Honey", "food-herb": "Fresh Herbs",
  "food-cheese": "Golden Cheese", "food-dough": "Artisan Dough", "food-fish": "Fresh Fish", "food-pepper": "Fiery Red Pepper",
  "dish-john-tonic": "St. John's Honey-Lime Bowl", "dish-francis-bowl": "St. Francis's Simple Garden Bowl",
  "dish-hildegard-tea": "St. Hildegard's Herb-Honey Tonic", "dish-kateri-citrus": "St. Kateri's Fresh Citrus Greens",
  "dish-francis-salad": "St. Francis's Chopped Salad", "dish-john-citrus": "St. John's Chopped Citrus Bowl",
  "dish-drogo-coffee": "St. Drogo's Honey Coffee", "dish-hildegard-steep": "St. Hildegard's Steeped Tea",
  "dish-citrus-spritzer": "St. Francis's Citrus Spritzer", "dish-martha-butter": "St. Martha's Herb-Butter Sauce",
  "dish-brigid-glaze": "St. Brigid's Warm Honey Butter", "dish-patrick-melt": "St. Patrick's Shamrock Melt",
  "dish-martha-dip": "St. Martha's Warm Honey Dip", "dish-peter-pie": "St. Peter's Key Lime Pie",
  "dish-brigid-scones": "St. Brigid's Butter Scones", "dish-clare-pesto": "St. Clare's Blended Herb Pesto",
  "dish-andrew-fish": "St. Andrew's Roasted Fish", "dish-george-braise": "St. George's Braised Dragon Fish",  // Bell Tower's towers and props, baked from the game's voxels (tools/vox-stickers.mjs): things to add, after the church things.
  "bell-tower-spire": "Stone Spire", "bell-tower-clock": "Clock Tower", "bell-tower-eastern": "Eastern Belfry", "bell-tower-night": "Night Tower",
  "bell-tower-bell": "Church Bell", "bell-tower-board": "Wooden Board", "bell-tower-dove": "White Dove", "bell-tower-house": "Town House",
  // Garden Givers' props and animals (tools/vox-stickers.mjs), more things to add.
  "garden-beehive": "Straw Beehive", "garden-bee": "Honey Bee", "garden-butterfly": "Butterfly", "garden-songbird": "Red Songbird",
  "garden-sunflower": "Sunflower", "garden-rose-arch": "Rose Arch", "garden-fountain": "Garden Fountain", "garden-birdhouse": "Bird House",
  "garden-bird-table": "Bird Table", "garden-hay-bale": "Hay Bale", "garden-hen-house": "Hen House", "garden-chick": "Yellow Chick",
  "garden-frog": "Pond Frog", "garden-easter-egg": "Easter Egg", "garden-mary-shrine": "The Virgin Mary's Shrine", "garden-sword-stone": "Sword in the Stone",
  "garden-practice-knight": "Practice Knight", "garden-windmill": "Windmill", "garden-scarecrow": "Scarecrow", "garden-wheat-sheaf": "Wheat Sheaf",
  "garden-mushroom": "Red Mushroom", "garden-snail": "Garden Snail", "garden-snowman": "Snowman", "garden-present": "Present",
  "garden-hourglass": "Hourglass",
  // Candle Rack's church decor (tools/vox-stickers.mjs)
  "church-crib": "Christmas Crib", "church-roman-mary": "Statue of the Virgin Mary", "church-grotto": "Lourdes Grotto",
  // Convent Kitchen's kitchen things (tools/vox-stickers.mjs)
  "kitchen-hearth": "Brick Hearth", "kitchen-dome-oven": "Dome Oven", "kitchen-hanging-pots": "Pot Rack", "kitchen-gingerbread-house": "Gingerbread House", "kitchen-joseph-table": "St. Joseph's Table",
  // Mass Porter's carried props (tools/vox-stickers.mjs)
  "porter-candle-box": "Box of Candles", "porter-book": "Book", "porter-flour-sack": "Sack of Flour",
  // Mass Porter's visitors (tools/vox-stickers.mjs), more things to add.
  "porter-pizza": "Pizza Delivery", "porter-repair": "Handyman", "porter-clown": "Clown", "porter-peddler": "Peddler", "porter-tourist": "Tourist", "porter-juggler": "Juggler", "porter-jogger": "Jogger", "porter-vacuum": "Vacuum Salesman",
  "porter-ball": "Boy with a Ball", "porter-bell": "Bell-Ringer Boy", "porter-photo": "Photographer", "porter-hurt": "Hurt Traveler", "porter-cold": "Cold Child", "porter-choir": "Choir Girl", "porter-room": "Weary Traveler", "porter-slip": "Man with a Slip", "porter-family": "Mother and Baby", "porter-bread": "Bread Lady", "porter-delivery": "Candle Man", "porter-novice": "Brother Novice", "porter-cat": "Sister with the Cat",
  // Candle Rack: your helpers and the people who pray (tools/vox-stickers.mjs)
  "candle-helper-girl": "Altar Server Girl", "candle-helper-bell": "Bell Boy", "candle-helper-sacristan": "Sacristan", "candle-helper-sister": "Sister Sacristan", "candle-helper-grandmother": "Grandmother with Matches", "candle-helper-deacon": "Deacon", "candle-helper-old": "Old Brother", "candle-pray-mother": "Mother in a Blue Kerchief", "candle-pray-granny": "Granny at Prayer", "candle-pray-nun": "Sister at Prayer", "candle-pray-monk": "Monk at Prayer", "candle-pray-worker": "Man in a Safety Vest", "candle-pray-traveler": "Traveler with a Pack",
  // Saints Match's table things (tools/vox-stickers.mjs)
  "match-lighthouse": "Lighthouse", "match-sailboat": "Sailboat", "match-icon-lamp": "Icon Lamp", "match-quill-inkwell": "Quill and Inkwell", "match-pilgrim-staff": "Pilgrim's Staff", "match-signpost": "Signpost", "match-turtle": "Turtle", "match-corn": "Corn Stalks", "match-pumpkins": "Pumpkins", "match-egg-basket": "Egg Basket", "match-ashes-bowl": "Bowl of Ashes",
  // Procession!'s road things (tools/vox-stickers.mjs)
  "procession-car": "Parked Car", "procession-town-car": "Town Car", "procession-truck": "Bakery Truck", "procession-band-instruments": "Marching Band Instruments", "procession-church-lot": "Church Parking Lot",
  "procession-market-stall": "Market Stall", "procession-market-crates": "Market Crates", "procession-garland-gate": "Garland Gate", "procession-iron-arch": "Bridge Arch", "procession-lantern-string": "Lantern String", "procession-feast-flag": "Feast Flag", "procession-canopy": "Procession Canopy", "procession-mary-float": "The Virgin Mary's Float", "procession-luminarias": "Luminarias", "procession-flower-carpet": "Flower Carpet", "procession-tilma": "Tilma Standard", "procession-lily-staff": "Lily Staff", "procession-icon-standard": "Icon Standard", "procession-footbridge": "Stone Footbridge", "procession-water-mill": "Water Mill Wheel",
  // Bell Tower's tower things (tools/vox-stickers.mjs)
  "belltower-feast-bunting": "Feast Bunting", "belltower-seaside-anchor": "Seaside Anchor", "belltower-mission-cactus": "Mission Cactus", "belltower-ivy-wall": "Ivy and Roses Wall", "belltower-marian-banners": "Marian Banners", "belltower-painted-bells": "Painted Flower Bells", "belltower-christmas-bells": "Christmas Bells", "belltower-eastern-bells": "Eastern Bells", "belltower-copper-bells": "Old Copper Bells",
  // Mass Usher's church things (tools/vox-stickers.mjs)
  "usher-adoration-candles": "Adoration Candles", "usher-pew-bows": "Pew with Bows", "usher-feast-banner-poles": "Feast Banner Poles", "usher-flower-pots": "Flower Sunday Pots", "usher-poinsettias": "Poinsettias", "usher-rough-cross": "Rough Lent Cross", "usher-lent-branches": "Lent Branches", "usher-risen-cross": "Risen Cross", "usher-tetrapod": "Tetrapod", "usher-rose-bushes": "Rose Bushes",
  // Bell Tower: the newest ringers (tools/vox-stickers.mjs)
  "saint-gregory": "St. Gregory the Great", "saint-romanos": "St. Romanos the Melodist", "saint-agatha": "St. Agatha with her Bell", "king-david": "King David with his Harp",
  // Jesus, three ways (tools/vox-stickers.mjs)
  "jesus": "Jesus", "jesus-risen": "Risen Jesus", "jesus-crucified": "Jesus on the Cross", "saint-john-old": "Old Saint John",
  // Mass Usher: the ushers who had only stand-ins (tools/vox-stickers.mjs)
  "usher-woman": "Woman Usher", "usher-young-girl": "Young Girl Usher", "usher-old-woman": "Experienced Woman Usher", "usher-respected-woman": "Respected Woman Usher", "usher-greeter": "Greeter", "usher-sacristan": "Sacristan", "usher-choir": "Choir Member with her Hymnal",
  // Won only at a course's party in Watch & Sing (tools/vox-stickers.mjs PARTY_STICKERS)
  "party-pray": "Sister at the Party", "party-believe": "Dad at the Party", "party-live": "Brother at the Party", "party-early-church": "Grandpa at the Party", "party-middle-ages": "Irish Monk at the Party", "party-missions-and-reform": "Guitar Player at the Party", "party-modern": "Swiss Guard at the Party", "party-celebrate": "Mom at the Party", "party-christmas": "Star Singer at the Party", "party-easter": "Girl in White at the Party", "party-saints": "Saint Martha at the Party", "party-knights": "Saint Joan at the Party", "party-world": "Saint Josephine at the Party",
  // Convent Kitchen: the chefs (tools/vox-stickers.mjs)
  "kitchen-chef-sister": "Sister Teresa with a Spoon", "kitchen-chef-novice": "Brother Lawrence with his Pot", "kitchen-chef-autochop": "St. Euphrosynos the Cook", "kitchen-chef-fastcook": "St. Paschal with his Crook", "kitchen-chef-autoskillet": "St. Lawrence with his Gridiron", "kitchen-chef-automeasure": "St. Hildegard with Herbs", "kitchen-chef-autobake": "St. Zita with Loaf and Keys", "kitchen-chef-autoplate": "St. Martha with her Ladle", "kitchen-chef-patient": "St. Benedict with his Rule", "kitchen-chef-brigid": "St. Brigid of Kildare", "kitchen-chef-elizabeth": "St. Elizabeth of Hungary", "kitchen-chef-honoratus": "St. Honoratus the Baker's Patron", "kitchen-chef-anthony": "St. Anthony with Lily and Bread",
};
const art = (e) => {
  const s = String(e ?? "");
  if (s.startsWith("art:") && ART_NAMES[s.slice(4)]) return `<img class="art-sticker" src="art/${s.slice(4)}.svg" alt="${ART_NAMES[s.slice(4)]}" draggable="false">`;
const pic = stickerPic(s);
  if (pic) return `<img class="art-sticker" src="pics/${pic}.webp" alt="${VOX_NAMES[pic] ?? s}" loading="lazy" draggable="false">`;
  return s.replace(/[<>&"]/g, "");
};
const stickers = loadStickers();
const points = pointsFor(stickers);
const world = loadWorld();
const sceneById = (id) => SCENES.find((s) => s.id === id);
const unlocked = (s) => points >= s.need;
if (!unlocked(sceneById(world.scene) ?? SCENES[0])) world.scene = "meadow";
// Stickers won since the last visit wait in a "✨ New!" row at the top of the tray until they're put in a playset.
{ const n = markNew(stickers, world); world.seenAt = n.seenAt; world.newKeys = n.newKeys; if (n.changed) saveWorld(world); }
const isNew = (s) => world.newKeys.includes(s.key);
const newLine = (n) => n === 1 ? "You have 1 new sticker! Put it in your playset!" : `You have ${n} new stickers! Put them in your playset!`;
let tab = stickers.length ? "mine" : "things";
let soundOn = (() => { try { return localStorage.getItem("angelio:world-sound") !== "off"; } catch { return true; } })();

// ───────── voice and sounds ─────────

let voiceAudio = null, saySeq = 0;
async function say(text) {
  const seq = ++saySeq;
  try {
    speechSynthesis.cancel();
    if (voiceAudio) {
      voiceAudio.pause();
      voiceAudio.currentTime = 0;
      voiceAudio = null;
    }
  } catch { /* ignore */ }
  if (!soundOn) return;
  try {
    // The games' read-aloud voice (same website), else the device's own voice.
    const r = await fetch(`/regroup/api/tts?voice=helena&text=${encodeURIComponent(text)}`);
    if (!r.ok) throw new Error();
    if (seq !== saySeq) return;
    const blob = await r.blob();
    if (seq !== saySeq) return;
    const url = URL.createObjectURL(blob);
    const audio = new Audio(url);
    audio.onended = () => URL.revokeObjectURL(url);
    voiceAudio = audio;
    await audio.play();
  } catch {
    if (seq !== saySeq) return;
    try { const u = new SpeechSynthesisUtterance(text); u.rate = 0.95; speechSynthesis.speak(u); } catch { /* no voice */ }
  }
}
let actx = null;
function blip(f, { to = null, dur = 0.12, type = "triangle", vol = 0.1 } = {}) {
  if (!soundOn) return;
  try {
    actx ??= new (window.AudioContext || window.webkitAudioContext)();
    const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime;
    o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(actx.destination); o.start(t); o.stop(t + dur + 0.02);
  } catch { /* no audio */ }
}
const sfx = {
  pick: () => blip(520, { to: 780, dur: 0.08 }),
  drop: () => blip(300, { to: 160, dur: 0.12, type: "sine", vol: 0.14 }),
  dance: () => { blip(400, { to: 900, dur: 0.15 }); setTimeout(() => blip(900, { to: 500, dur: 0.15 }), 140); },
  away: () => blip(700, { to: 250, dur: 0.18, type: "sine" }),
  locked: () => blip(200, { dur: 0.15, type: "square", vol: 0.05 }),
};
let dragging = false, cancelDrag = null, pinching = null;
let selected = null; // index of the tapped sticker in this playset: it shows ➖ ➕ ↔
const MIN_S = 0.4, MAX_S = 2.2;
const clampS = (v) => Math.min(MAX_S, Math.max(MIN_S, v));
const DANCES = ["dance-hop", "dance-spin", "dance-wiggle"];

// ───────── screen ─────────

const app = $("#world");
let offWindow = null, wheelSave = 0, hintSaid = false;
function render() {
  offWindow?.(); offWindow = null;
  // Keep the tray where it was scrolled to (a redraw after every drop would jump it back to the start).
  const scrolled = [...app.querySelectorAll("[data-strip]")].map((el) => [el.dataset.strip, el.scrollLeft, el.scrollTop]);
  const scene = sceneById(world.scene);
  const placed = (world.placed[scene.id] ??= []);
  const props = PROPS.filter((p) => points >= p.need).flatMap((p) => p.items);
  const nextProps = PROPS.find((p) => points < p.need);
  app.innerHTML = `
    <nav class="sets" aria-label="Playsets">
      ${(() => {
        // Every unlocked playset, then the next three to earn, then how many more are waiting.
        const open = SCENES.filter(unlocked), locked = SCENES.filter((x) => !unlocked(x));
        const shown = [...open, ...locked.slice(0, 3)];
        return shown.map((s) => `<button class="set${s.id === scene.id ? " on" : ""}${unlocked(s) ? "" : " locked"}" data-set="${s.id}" style="--c:${s.color}">
        <span class="em">${unlocked(s) ? art(s.emoji) : "🔒"}</span><span>${s.name}</span>
        ${unlocked(s) ? "" : `<small>${s.need - points} more ⭐</small>`}</button>`).join("")
          + (locked.length > 3 ? `<span class="set more-sets" aria-label="${locked.length - 3} more playsets to discover"><span class="em">${art("🎁")}</span><span>+${locked.length - 3} more</span><small>keep learning!</small></span>` : "");
      })()}
    </nav>
    <div class="stage">
      <div class="scene" data-scene="${scene.id}">
        <svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${scene.svg}</svg>
        <div class="items">${placed.map((p, i) => itemHtml(p, i)).join("")}</div>
        ${selected != null && placed[selected] ? `<div class="tools" style="left:clamp(112px, ${placed[selected].x}%, calc(100% - 112px));top:max(64px, calc(${placed[selected].y}% - ${(sizeOf(placed[selected]) * (placed[selected].s ?? 1) * 0.9).toFixed(1)}cqw))">
          <button data-tool="smaller" aria-label="Smaller">➖</button><button data-tool="bigger" aria-label="Bigger">➕</button><button data-tool="flip" aria-label="Turn around">↔️</button><button data-tool="dance" aria-label="Dance">💃</button></div>` : ""}
      </div>
      <div class="tray">
        ${(() => {
          const fresh = world.newKeys.map((k) => stickers.find((s) => s.key === k)).filter(Boolean);
          return fresh.length ? `<section class="new-row" aria-label="New stickers">
          <button class="new-say" data-new-say><span class="sparkle" aria-hidden="true">✨</span> New! <span>${newLine(fresh.length)}</span></button>
          <div class="pieces new-pieces" data-strip="new">${fresh.map(pieceHtml).join("")}</div></section>` : "";
        })()}
        <div class="tabs" role="tablist">
          <button role="tab" class="tab${tab === "mine" ? " on" : ""}" data-tab="mine">⭐ My stickers <small>${stickers.length}</small></button>
          <button role="tab" class="tab${tab === "things" ? " on" : ""}" data-tab="things">🌳 Things</button>
        </div>
        ${tab === "mine"
          ? (stickers.length ? `<div class="pieces" data-strip="mine">${stickers.filter((s) => !isNew(s)).map(pieceHtml).join("")}</div>`
            : `<p class="empty">Finish a level in any <a href="/">Angelio game</a> to earn stickers. No mistakes makes a giant one!</p>`)
          : `<div class="pieces" data-strip="things">${props.map((e) => `<button class="piece prop" data-k="p:${e}">${art(e)}</button>`).join("")}</div>`
            + (nextProps ? `<p class="next-up">🔒 ${nextProps.items.map(art).join(" ")} at ${nextProps.need} ⭐</p>` : "")}
        <p class="tip">Drag or tap to add · tap a sticker to dance and resize (or pinch it) · drag back here to put away</p>
      </div>
    </div>`;
  for (const [strip, left, top] of scrolled) {
    const el = app.querySelector(`[data-strip="${strip}"]`);
    if (el) { el.scrollLeft = left; el.scrollTop = top; }
  }
  wire(scene, placed);
}

const pieceHtml = (s) => `<button class="piece ${s.big ? "big" : "mini"}${isNew(s) ? " fresh" : ""}" data-k="s:${s.key}" title="${s.big ? "Giant" : "Mini"} sticker from ${s.game}">${art(s.e)}</button>`;

/** Lower on the screen = closer = bigger, like a real playset. */
const stickerOf = (p) => (p.k.startsWith("s:") ? stickers.find((x) => x.key === p.k.slice(2)) : null);
/** Size in % of the playset's width (before the child's own resizing). */
const sizeOf = (p) => { const s = stickerOf(p); return (s ? (s.big ? 11 : 7) : 9) * (0.7 + p.y / 160); };
function itemHtml(p, i) {
  const s = stickerOf(p);
  const e = s ? s.e : p.k.slice(2);
  return `<span class="item${p.flip ? " flip" : ""}${i === selected ? " sel" : ""}" data-i="${i}" style="left:${p.x}%;top:${p.y}%;--size:${sizeOf(p).toFixed(2)};--s:${(p.s ?? 1).toFixed(2)};z-index:${Math.round(p.y)}">${art(e)}</span>`;
}

function wire(scene, placed) {
  app.querySelectorAll("[data-set]").forEach((b) => b.onclick = () => {
    const s = sceneById(b.dataset.set);
    if (!unlocked(s)) { sfx.locked(); say(`${s.name} opens when you have ${s.need} stars. Keep playing to earn stickers!`); return; }
    if (s.id === world.scene) return;
    world.scene = s.id; selected = null; saveWorld(world); render(); openLid(true);
  });
  app.querySelectorAll("[data-tab]").forEach((b) => b.onclick = () => { tab = b.dataset.tab; sfx.pick(); render(); });
  const newSay = $("[data-new-say]", app);
  if (newSay) newSay.onclick = () => say(newLine(world.newKeys.length));
  const sceneEl = $(".scene", app), tray = $(".tray", app);

  // Tray pieces: drag into the scene, or tap to drop one in a free-ish spot.
  app.querySelectorAll(".piece").forEach((el) => el.addEventListener("pointerdown", (e) => {
    drag(e, el.innerHTML, (x, y, moved) => {
      if (!moved) { x = 15 + Math.random() * 70; y = 45 + Math.random() * 45; }
      else if (x == null) return;
      placed.push({ k: el.dataset.k, x, y });
      world.newKeys = world.newKeys.filter((k) => `s:${k}` !== el.dataset.k); // not new once it's in a playset
      sfx.drop(); saveWorld(world); render();
      const it = app.querySelector(`.item[data-i="${placed.length - 1}"]`);
      it?.classList.add("dance-hop");
    });
  }));

  // Placed items: drag to move, tap to dance, drop on the tray to put away.
  app.querySelectorAll(".item").forEach((el) => el.addEventListener("pointerdown", (e) => {
    const i = +el.dataset.i;
    el.classList.add("lifted");
    drag(e, el.innerHTML, (x, y, moved, overTray) => {
      el.classList.remove("lifted");
      if (!moved) {
        // Tap: dance! (and show ➖ ➕ ↔ buttons if not already selected)
        const danceCls = DANCES[Math.floor(Math.random() * DANCES.length)];
        const triggerDance = (node) => {
          if (!node) return;
          node.classList.remove(...DANCES);
          void node.offsetWidth;
          node.classList.add(danceCls);
        };
        const first = selected == null;
        if (selected !== i) {
          selected = i;
          render();
          requestAnimationFrame(() => triggerDance(app.querySelector(`.item[data-i="${i}"]`)));
        } else {
          triggerDance(el);
        }
        sfx.dance();
        if (first && !hintSaid) { hintSaid = true; say("Make it bigger or smaller with the buttons. You can pinch it too!"); }
        return;
      }
      if (overTray || x == null) { placed.splice(i, 1); selected = null; sfx.away(); }
      else { selected = i; Object.assign(placed[i], { x, y, flip: x < placed[i].x ? true : x > placed[i].x ? false : placed[i].flip }); sfx.drop(); }
      saveWorld(world); render();
    }, el);
  }));

  // ➖ ➕ ↔ buttons for the tapped sticker
  app.querySelectorAll("[data-tool]").forEach((b) => b.addEventListener("pointerdown", (ev) => {
    ev.stopPropagation(); ev.preventDefault();
    const p = placed[selected];
    if (!p) return;
    const t = b.dataset.tool;
    if (t === "dance") {
      // Dance without redrawing (a redraw would stop the dance).
      const it = app.querySelector(`.item[data-i="${selected}"]`);
      if (it) { it.classList.remove(...DANCES); void it.offsetWidth; it.classList.add(DANCES[Math.floor(Math.random() * DANCES.length)]); }
      sfx.dance();
      return;
    }
    if (t === "flip") { p.flip = !p.flip; sfx.pick(); }
    else {
      const next = clampS((p.s ?? 1) * (t === "bigger" ? 1.25 : 0.8));
      if (next === (p.s ?? 1)) { sfx.locked(); return; }
      p.s = next; t === "bigger" ? blip(500, { to: 900, dur: 0.12 }) : blip(700, { to: 350, dur: 0.12 });
    }
    saveWorld(world); render();
  }));
  // Tap the background: put the buttons away
  sceneEl.addEventListener("pointerdown", (ev) => {
    if (selected != null && !ev.target.closest(".item, .tools") && !pinching) { selected = null; render(); }
  });

  // Pinch a sticker with two fingers to resize it
  const pts = new Map();
  const dist = () => { const [a, b] = [...pts.values()]; return Math.hypot(a.x - b.x, a.y - b.y) || 1; };
  sceneEl.addEventListener("pointerdown", (ev) => {
    pts.set(ev.pointerId, { x: ev.clientX, y: ev.clientY, target: ev.target });
    if (pts.size !== 2) return;
    const firstTarget = [...pts.values()][0].target.closest?.(".item");
    const i = firstTarget ? +firstTarget.dataset.i : selected;
    if (i == null || !placed[i]) return;
    cancelDrag?.();
    const el = app.querySelector(`.item[data-i="${i}"]`);
    pinching = { i, el, d0: dist(), s0: placed[i].s ?? 1, s: placed[i].s ?? 1 };
    app.querySelector(".tools")?.remove();
  }, true);
  const pinchMove = (ev) => {
    if (!pts.has(ev.pointerId)) return;
    pts.set(ev.pointerId, { ...pts.get(ev.pointerId), x: ev.clientX, y: ev.clientY });
    if (!pinching || pts.size < 2) return;
    pinching.s = clampS(pinching.s0 * (dist() / pinching.d0));
    pinching.el?.style.setProperty("--s", pinching.s.toFixed(2));
  };
  const pinchEnd = (ev) => {
    pts.delete(ev.pointerId);
    if (!pinching || pts.size >= 2) return;
    const { i, s } = pinching;
    pinching = null;
    if (placed[i]) { placed[i].s = s; selected = i; saveWorld(world); blip(600, { to: 800, dur: 0.1 }); }
    render();
  };
  addEventListener("pointermove", pinchMove, true);
  addEventListener("pointerup", pinchEnd, true);
  addEventListener("pointercancel", pinchEnd, true);
  offWindow = () => { removeEventListener("pointermove", pinchMove, true); removeEventListener("pointerup", pinchEnd, true); removeEventListener("pointercancel", pinchEnd, true); };

  // Mouse wheel over a sticker: bigger or smaller
  sceneEl.addEventListener("wheel", (ev) => {
    const it = ev.target.closest(".item");
    if (!it) return;
    ev.preventDefault();
    const i = +it.dataset.i, p = placed[i];
    p.s = clampS((p.s ?? 1) * (ev.deltaY < 0 ? 1.1 : 0.9));
    it.style.setProperty("--s", p.s.toFixed(2));
    clearTimeout(wheelSave); wheelSave = setTimeout(() => { selected = i; saveWorld(world); render(); }, 250);
  }, { passive: false });

  function drag(e, emoji, done, source = null) {
    e.preventDefault();
    if (dragging || pinching) return; // one drag at a time (a second finger pinches instead)
    dragging = true;
    document.querySelectorAll(".ghost").forEach((g) => g.remove());
    const start = { x: e.clientX, y: e.clientY };
    let ghost = null, moved = false;
    // A finger in the tray: a swipe along the tray scrolls it (the browser does that, see touch-action in world.css);
    // only a drag across it, toward the playset, picks the sticker up. A mouse drags whichever way it goes.
    const strip = !source && e.pointerType !== "mouse" ? e.target.closest?.(".pieces") : null;
    const along = strip ? getComputedStyle(strip).touchAction : "";
    const scrolls = along.includes("pan-x") ? "x" : along.includes("pan-y") ? "y" : null;
    const pos = (ev) => {
      const r = sceneEl.getBoundingClientRect();
      const inside = ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom;
      const t = tray.getBoundingClientRect();
      const overTray = ev.clientX >= t.left && ev.clientX <= t.right && ev.clientY >= t.top && ev.clientY <= t.bottom;
      return { x: inside ? Math.min(97, Math.max(3, ((ev.clientX - r.left) / r.width) * 100)) : null,
        y: inside ? Math.min(96, Math.max(8, ((ev.clientY - r.top) / r.height) * 100)) : null, overTray };
    };
    const move = (ev) => {
      if (ev.pointerId !== e.pointerId) return;
      if (pinching) return;
      if (!moved && Math.hypot(ev.clientX - start.x, ev.clientY - start.y) > 8) {
        const dx = Math.abs(ev.clientX - start.x), dy = Math.abs(ev.clientY - start.y);
        if ((scrolls === "x" && dx > dy) || (scrolls === "y" && dy > dx)) { stop(); return; } // a swipe: let the tray scroll
        moved = true; sfx.pick();
        ghost = document.createElement("div"); ghost.className = "ghost"; ghost.innerHTML = emoji; document.body.append(ghost);
        if (source) source.style.opacity = "0.25";
      }
      if (ghost) { ghost.style.left = `${ev.clientX}px`; ghost.style.top = `${ev.clientY}px`; }
    };
    const stop = () => {
      removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("pointercancel", up);
      ghost?.remove(); if (source) { source.style.opacity = ""; source.classList.remove("lifted"); }
      dragging = false; cancelDrag = null;
    };
    cancelDrag = stop; // a second finger turns the drag into a pinch
    const up = (ev) => {
      if (ev.pointerId !== e.pointerId) return;
      stop();
      if (ev.type === "pointercancel") { if (source) render(); return; } // interrupted: leave everything where it was
      const p = pos(ev);
      done(p.x, p.y, moved, p.overTray);
    };
    addEventListener("pointermove", move); addEventListener("pointerup", up); addEventListener("pointercancel", up);
  }
}

/** The playset lid swings open, like opening a toy compact. Only when a playset opens: after that
 * the lid is gone, so redrawing the scene (adding or moving stickers) never covers it again. */
function openLid(withSound) {
  const sceneEl = $(".scene", app), scene = sceneById(world.scene);
  if (!sceneEl) return;
  const lid = document.createElement("div");
  lid.className = "lid";
  lid.style.setProperty("--c", scene.color);
  lid.innerHTML = `<span>${art(scene.emoji)}</span><b>${scene.name}</b>`;
  sceneEl.append(lid);
  if (withSound) playJingle("stickers");
  requestAnimationFrame(() => setTimeout(() => lid.classList.add("open"), 120));
  setTimeout(() => lid.remove(), 1200);
}

// Sound toggle and "how to play"
$("[data-sound]").textContent = soundOn ? "🔊" : "🔇";
$("[data-sound]").onclick = (e) => {
  soundOn = !soundOn;
  e.currentTarget.textContent = soundOn ? "🔊" : "🔇";
  try { localStorage.setItem("angelio:world-sound", soundOn ? "on" : "off"); } catch { /* ignore */ }
};
const HOW = "Welcome to Sticker World! Drag your stickers into the playset, or just tap one. Tap a sticker to make it dance, and use the plus and minus buttons to make it bigger or smaller. Drag it back down to put it away. The more stickers you earn, the more playsets open up!";
$("[data-how]").onclick = () => say(HOW);
$("[data-count]").innerHTML = `${points} <span aria-hidden="true">⭐</span>`;

render();
openLid(false);
// First tap of the visit: the opening chime, then (once ever) the instructions.
jingleOnce("stickers", () => soundOn);
addEventListener("pointerdown", () => {
  const newly = SCENES.filter((s) => s.need > world.seenPoints && s.need <= points && s.need > 0);
  const fresh = world.newKeys.length ? ` ${newLine(world.newKeys.length)}` : "";
  if (newly.length) { setTimeout(() => say(`New playset open: ${newly.map((s) => s.name).join(" and ")}!${fresh}`), 900); }
  else if (fresh) { setTimeout(() => say(fresh.trim()), 900); }
  else { try { if (!localStorage.getItem("angelio:world-intro")) { localStorage.setItem("angelio:world-intro", "1"); setTimeout(() => say(HOW), 900); } } catch { /* ignore */ } }
  world.seenPoints = points; saveWorld(world);
}, { once: true, capture: true });
