// Music Town, the living voxel town (Dec 17, 2026), for Shalone to look at: NOT in the app yet.
// His idea: a little voxel town square that moves with the music. Kids stroll, hop on the downbeat, carry bread, tend
// flowers, ring a bell, sit on benches and pet the lamb; in a breakdown the town calms down; in a solo a musician plays
// by the fountain and the kids gather round. Seasons change the sky and the props, and a player bar with 3 shelves sits
// at the bottom (This Season, Eastern Tones & Arcade, Lesson Songs). "Watch Town" hides the player.
//
// Everything here is HIS first: his voxel people (art/vox), the Bell Tower house and tower, the Diorama's props and
// animals. A few small pieces are new, made in code (NEW_PIECES below): they're listed on the page, and they'd go on
// his Drawings checklist (with a .vox) before the town goes into the app.
//
// Run: node workshop/three/music-test/make-voxel-town.mjs [out.html]
import fs from "node:fs";
import path from "node:path";
import { readVox } from "../../../hub/public/js/vox.js";
import { belfryVox, hollow } from "../../../hub/public/games/diorama/belfry-props.js";
import { itemVox } from "../../../hub/public/games/diorama/items.js";
import { animalVariantById } from "../../../hub/public/games/diorama/animals.js";
import { critterVariantById } from "../../../hub/public/js/critters.js";
import { TOWERS } from "../../../hub/public/js/belfry.js";

const here = import.meta.dirname, root = path.join(here, "..", "..", "..");
const out = process.argv[2] ?? path.join(here, "voxel-town.html");
const read = (...p) => fs.readFileSync(path.join(...p), "utf8");
const watch = path.join(root, "apps", "watch", "public");

// ── models, packed small: { frames: [{ s: [x, y, z], v: [x, y, z, c, …] }], pal: ["#rrggbb", …] } ──
function packVox(v) {
  return { frames: v.frames.map((f) => ({ s: f.size, v: f.voxels.flat() })), pal: v.palette.map((c) => c ?? "#ff00ff") };
}
function packHex(...vs) { // models whose voxels carry "#rrggbb" colors (items, belfry props, our own pieces); one frame each
  const pal = [null], at = new Map();
  const idx = (c) => { c = c.toLowerCase(); if (!at.has(c)) { at.set(c, pal.length); pal.push(c); } return at.get(c); };
  return { frames: vs.map((v) => ({ s: v.size, v: v.voxels.flatMap(([x, y, z, c]) => [x, y, z, idx(c)]) })), pal };
}
const vox = (dir, slug) => packVox(readVox(fs.readFileSync(path.join(root, dir, slug + ".vox"))));

// His people. "<body>-poses" files: 0 stand, 2-3 walk, 4 kneel, 5 sit, 6 wave, 7 reach, 8 peek, 11 hold.
const PEOPLE = {
  child: vox("art/vox", "child-poses"),
  girl: vox("art/vox", "child-girl-poses"),
  man: vox("art/vox", "man-poses"),
  woman: vox("art/vox", "woman-poses"),
  priest: vox("art/vox", "east-priest-poses"),
  beard: vox("art/vox", "man-beard-walk"),
  grandpa: vox("art/vox", "grandfather-walk"),
  grandma: vox("art/vox", "grandmother-walk"),
  monk: vox("workshop/voxels", "monk-idle"),
  monkWalk: vox("art/vox", "monk-walk"),
  nun: vox("art/vox", "nun-idle"),
  nunWalk: vox("art/vox", "nun-walk"),
  rpriest: vox("art/vox", "priest-idle"),
  rpriestWalk: vox("art/vox", "priest-walk-slow"),
  server: vox("art/vox", "server-idle"),
  serverWalk: vox("art/vox", "server-walk"),
  mary: vox("workshop/voxels", "diorama-nativity-mary"),
  joseph: vox("workshop/voxels", "diorama-nativity-joseph"),
  baby: vox("workshop/voxels", "diorama-nativity-baby-jesus"),
  angel: vox("workshop/voxels", "diorama-nativity-angel"),
  shepherd: vox("workshop/voxels", "diorama-nativity-shepherd"),
  magi: vox("workshop/voxels", "diorama-nativity-wise-man"),
  // his character variations (hub/public/studio/variations): pose sheets, idle + walk pairs, and the saints
  ...Object.fromEntries(Object.entries({
    womanHat: "woman-hat-poses", womanVeil: "woman-veil-poses", grandmaVeil: "grandmother-veil-poses", oldMan: "old-man-poses",
    beardP: "man-beard-poses", grandmaP: "grandmother-poses", monkP: "monk-poses", nunP: "nun-poses", rpriestP: "priest-poses", serverP: "server-poses",
    oldWoman: "old-woman-idle", mayor: "mayor-idle", mayorWalk: "mayor-walk", pizza: "pizza-idle", pizzaWalk: "pizza-walk", repair: "repair-idle", repairWalk: "repair-walk",
    gardenerG: "gardener-green-idle", gardenerGWalk: "gardener-green-walk", gardenerB: "gardener-bugs-idle", gardenerBWalk: "gardener-bugs-walk",
    keeper: "crew-groundskeeper-idle", keeperWalk: "crew-groundskeeper-walk", hosp: "crew-hospitality-idle", hospWalk: "crew-hospitality-walk",
    usherOld: "usher-old-idle", usherOldWalk: "usher-old-walk", porterSis: "porter-sister-idle", porterSisWalk: "porter-sister-walk",
    shepherdV: "shepherd-idle", shepherdVWalk: "shepherd-walk", clown: "clown-idle", clownWalk: "clown-walk", ringerV: "bell-ringer-brother-idle",
    monkBrown: "monk-brown-idle", monkWhite: "monk-white-idle", monkOrth: "monk-orthodox-skufia-idle", nunWhite: "nun-white-idle", nunOrth: "nun-orthodox-idle", priestCassock: "priest-cassock-idle",
    maryV: "mary-idle", josephV: "joseph-idle", magiY: "magi-young-idle", magiO: "magi-old-idle", magiB: "magi-bearded-idle",
    stCecilia: "saint-cecilia-idle", stGeorge: "saint-george-idle", stFrancis: "saint-francis-idle", stPeter: "saint-peter-idle", stLucy: "saint-lucy-idle",
    stNicholas: "saint-nicholas-idle", stTherese: "saint-therese-idle", stPatrick: "saint-patrick-idle", stOlga: "saint-olga-idle",
  }).map(([k, slug]) => [k, vox("hub/public/studio/variations", slug)])),
};

// His Bell Tower house, in a few wall and roof colors from the Bell Tower towns; windows found so they can glow.
const houseBase = belfryVox("house"), T = TOWERS.spire;
const lum = (h) => { const n = parseInt(h.slice(1), 16); return ((n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11) / 255; };
const near = (a, b) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const [x, y] = [p(a), p(b)]; return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]); };
const shadeTo = (c, from, to) => { const k = lum(c) / Math.max(0.05, lum(from)); const n = parseInt(to.slice(1), 16); return "#" + [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, "0")).join(""); };
const HOUSE_LOOKS = [["#efe3c8", "#b5533c"], ["#cfe3c4", "#5a8f6a"], ["#f6e7a6", "#8a5a44"], ["#d8cdee", "#7a6a9a"], ["#f4efe2", "#4f6d8f"], ["#f3d1a8", "#a3462f"]];
const houses = HOUSE_LOOKS.map(([wall, roof]) => ({
  size: houseBase.size,
  voxels: houseBase.voxels.map(([x, y, z, c]) => [x, y, z,
    near(c, T.town.walls[0]) < 40 ? shadeTo(c, T.town.walls[0], wall) : near(c, T.town.roofs[0]) < 40 ? shadeTo(c, T.town.roofs[0], roof) : c]),
}));
const windowsOf = (v, col) => v.voxels.filter(([, , , c]) => c.toLowerCase() === col.toLowerCase()).map(([x, y, z]) => [x, y, z]);

// ── new pieces, made in code here (listed on the page; they'd go on his Drawings checklist) ──
function build(size, paint) {
  const at = new Map();
  const put = (x, y, z, c) => { if (x >= 0 && y >= 0 && z >= 0 && x < size[0] && y < size[1] && z < size[2]) at.set(`${x},${y},${z}`, [x, y, z, c]); };
  paint(put);
  return { size, voxels: [...at.values()] };
}
const STONE = ["#b9b2a6", "#a9a296", "#c4bdb1"], WATER = "#5fb8e8", WATER2 = "#8fd3f5", WOOD = "#8a5a36", WOOD2 = "#6e4528", IRON = "#3b3a40", GLOW = "#ffe08a";
const LEAF = ["#3f8f4f", "#4fa35a", "#357a43"]; // tree leaves: swapped for each season's colors in the page
const noise = (x, y, z) => { const s = Math.sin(x * 12.99 + y * 78.23 + z * 37.71) * 43758.55; return s - Math.floor(s); };
const NEW = {
  fountain: build([15, 15, 10], (put) => {
    const c = 7;
    for (let x = 0; x < 15; x++) for (let y = 0; y < 15; y++) {
      const d = Math.hypot(x - c, y - c);
      if (d <= 7.3 && d > 5.6) for (let z = 0; z < 3; z++) put(x, y, z, STONE[Math.floor(noise(x, y, z) * 3)]);
      else if (d <= 5.6) { put(x, y, 0, STONE[1]); put(x, y, 1, (x + y) % 3 ? WATER : WATER2); }
      if (d <= 2.6 && d > 1.4) for (let z = 7; z < 8; z++) put(x, y, z, STONE[2]);
      if (d <= 1.4) put(x, y, 7, WATER2);
    }
    for (let z = 2; z < 7; z++) for (const [x, y] of [[7, 7], [6, 7], [7, 6], [6, 6]]) put(x, y, z, STONE[z % 2]);
    put(7, 7, 8, WATER2); put(7, 7, 9, "#d6f1ff");
  }),
  bench: build([9, 4, 4], (put) => {
    for (let x = 0; x < 9; x++) { put(x, 1, 2, WOOD); put(x, 2, 2, WOOD); put(x, 3, 3, WOOD2); }
    for (const x of [0, 8]) { put(x, 1, 1, IRON); put(x, 1, 0, IRON); put(x, 2, 1, IRON); put(x, 3, 2, IRON); put(x, 2, 0, IRON); }
  }),
  lamp: build([3, 3, 14], (put) => {
    for (let z = 0; z < 11; z++) put(1, 1, z, IRON);
    put(0, 1, 0, IRON); put(2, 1, 0, IRON); put(1, 0, 0, IRON); put(1, 2, 0, IRON);
    for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) { put(x, y, 11, IRON); put(x, y, 13, IRON); }
    for (const [x, y] of [[0, 0], [2, 0], [0, 2], [2, 2]]) put(x, y, 12, IRON);
    for (const [x, y] of [[1, 0], [0, 1], [2, 1], [1, 2], [1, 1]]) put(x, y, 12, GLOW);
  }),
  tree: build([11, 11, 16], (put) => {
    for (let z = 0; z < 7; z++) for (const [x, y] of [[5, 5], [5, 6], [6, 5], [6, 6]]) put(x, y, z, z % 3 ? "#6b4a2b" : "#5a3c22");
    for (let x = 0; x < 11; x++) for (let y = 0; y < 11; y++) for (let z = 5; z < 16; z++) {
      const d = Math.hypot(x - 5.5, y - 5.5, (z - 10.5) * 1.1);
      if (d < 5.2 - noise(x, y, z) * 0.9) put(x, y, z, LEAF[Math.floor(noise(z, x, y) * 3)]);
    }
  }),
  "bell-post": build([11, 3, 15], (put) => {
    for (let z = 0; z < 14; z++) { put(0, 1, z, WOOD2); put(10, 1, z, WOOD2); }
    for (let x = 0; x < 11; x++) put(x, 1, 14, WOOD);
    for (const x of [0, 10]) for (const y of [0, 2]) put(x, y, 0, WOOD2);
  }),
  table: build([8, 4, 4], (put) => {
    for (let x = 0; x < 8; x++) for (let y = 0; y < 4; y++) put(x, y, 3, x % 3 ? WOOD : WOOD2);
    for (const [x, y] of [[0, 0], [7, 0], [0, 3], [7, 3]]) for (let z = 0; z < 3; z++) put(x, y, z, WOOD2);
  }),
  harp: build([6, 2, 10], (put) => {
    for (let z = 0; z < 10; z++) put(0, 0, z, "#e3b341");
    for (let x = 0; x < 6; x++) put(x, 0, 9 - Math.floor(x * 0.6), "#e3b341");
    for (let x = 0; x < 6; x++) put(x, 0, 0, "#c89b2c");
    for (let x = 1; x < 5; x++) for (let z = 1; z < 8 - Math.floor(x * 0.6); z++) if (x % 1 === 0) put(x, 1, z, "#fff4c8");
  }),
  drum: build([6, 6, 5], (put) => {
    for (let x = 0; x < 6; x++) for (let y = 0; y < 6; y++) {
      if (Math.hypot(x - 2.5, y - 2.5) > 3) continue;
      for (let z = 0; z < 4; z++) put(x, y, z, z === 0 || z === 3 ? "#f5e9c8" : (x + z) % 2 ? "#c8323a" : "#e3b341");
      put(x, y, 4, "#fbf6ea");
    }
  }),
  "upright-bass": build([5, 3, 13], (put) => {
    for (let x = 0; x < 5; x++) for (let z = 0; z < 7; z++) if (!(z > 4 && (x === 0 || x === 4)) && !(z === 3 && (x === 0 || x === 4))) for (let y = 0; y < 3; y++) put(x, y, z, y === 0 ? "#a5652f" : "#8a4f22");
    for (let z = 7; z < 13; z++) put(2, 1, z, "#3a2a1a");
    put(2, 0, 4, "#2a1a10"); put(1, 1, 12, "#3a2a1a"); put(3, 1, 12, "#3a2a1a");
  }),
  shield: build([5, 1, 6], (put) => {
    for (let x = 0; x < 5; x++) for (let z = 0; z < 6; z++) if (!(z === 0 && (x === 0 || x === 4))) put(x, 0, z, x === 2 || z === 3 ? "#c8323a" : "#f6f2e6");
  }),
  // Round 2 (his Dec 17 list: beach, pier, fishing, row boats, a market)
  rowboat: build([7, 15, 4], (put) => {
    for (let y = 0; y < 15; y++) {
      const t = Math.abs(y - 7) / 7, half = Math.round(3 - t * t * 2.6);
      for (let x = 3 - half; x <= 3 + half; x++) {
        put(x, y, 0, "#7a4a2a");
        const edge = x === 3 - half || x === 3 + half || y === 0 || y === 14;
        if (edge) for (let z = 1; z < 3; z++) put(x, y, z, z === 2 ? "#e9e2cf" : y % 2 ? "#3f6f9a" : "#467aa8");
      }
    }
    for (let x = 1; x < 6; x++) { put(x, 5, 1, "#9a6a40"); put(x, 10, 1, "#9a6a40"); }
  }),
  stall: build([12, 7, 14], (put) => {
    for (let x = 0; x < 12; x++) for (let y = 0; y < 5; y++) { put(x, y, 4, (x + y) % 3 ? "#9a6a40" : "#86592f"); if (y === 0) for (let z = 0; z < 4; z++) put(x, y, z, "#7a4a2a"); }
    for (const x of [0, 11]) for (const y of [0, 6]) for (let z = 0; z < 12; z++) put(x, y, z, "#6e4528");
    for (let x = 0; x < 12; x++) for (let y = 0; y < 7; y++) put(x, y, 12 + (y < 3 ? 1 : 0), Math.floor(x / 2) % 2 ? "#f6f2e6" : "#c8323a");
  }),
  sandcastle: build([9, 9, 7], (put) => {
    const S = ["#e8cf96", "#dcc184", "#f0d9a6"];
    for (let x = 0; x < 9; x++) for (let y = 0; y < 9; y++) for (let z = 0; z < 2; z++) put(x, y, z, S[(x + y + z) % 3]);
    for (const [cx, cy] of [[1, 1], [7, 1], [1, 7], [7, 7]]) for (let z = 2; z < 5; z++) for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) put(cx + dx - (cx > 4 ? 1 : 0), cy + dy - (cy > 4 ? 1 : 0), z, S[z % 3]);
    for (let x = 3; x < 6; x++) for (let y = 3; y < 6; y++) for (let z = 2; z < 6; z++) put(x, y, z, S[(x + z) % 3]);
    put(4, 4, 6, "#c8323a");
  }),
  key: build([3, 1, 7], (put) => {
    for (let z = 0; z < 5; z++) put(1, 0, z, "#e3b341");
    put(2, 0, 0, "#e3b341"); put(2, 0, 1, "#e3b341");
    for (const [x, z] of [[0, 5], [2, 5], [0, 6], [1, 6], [2, 6]]) put(x, 0, z, "#e3b341");
  }),
};
const NEW_PIECES = {
  fountain: "Town fountain", bench: "Bench", lamp: "Lamp post", tree: "Tree (leaves change with the season)", "bell-post": "Bell post (his Bell Tower bell hangs in it)",
  table: "Bakery table", harp: "St. Cecilia's harp", drum: "Drum", "upright-bass": "Upright bass", shield: "St. George's shield", key: "St. Peter's key", halo: "Halo (a gold ring)",
  rowboat: "Row boat", stall: "Market stall (red, blue or green awning)", sandcastle: "Sandcastle", pier: "Pier", oar: "Oars", rod: "Fishing rod and bobber", fish: "Jumping fish", ball: "Ball", fence: "Pasture fence", beds: "Garden beds", path: "Dirt paths", sea: "Sea and beach",
};

// His and the Diorama's props, by kind.
const ITEMS = ["basket", "bouquet", "bread", "lilies", "flower-box", "advent-wreath", "christmas-tree", "bethlehem-star", "manger", "hanging-lantern", "saints-banner", "easter-banner", "palms", "votive", "taper", "pumpkins", "veiled-cross", "paschal-candle"];
const towerVox = hollow(belfryVox("eastern"));
const MODELS = {
  ...PEOPLE,
  house: packHex(...houses),
  tower: packHex(towerVox),
  bell: packHex(hollow(belfryVox("bell"))),
  dove: packHex(belfryVox("dove")),
  ...Object.fromEntries(ITEMS.map((k) => [k, packHex(itemVox(k))])),
  ...Object.fromEntries(Object.entries(NEW).map(([k, v]) => [k, packHex(v)])),
};
const GLOWS = { house: windowsOf(houses[0], T.unlit), tower: windowsOf(towerVox, TOWERS.eastern.unlit) };
// His animals (the Diorama's and Garden Givers'), as boxes: the page finds each one's legs, wings and tail and moves them.
const ANIMAL_IDS = ["dog-a", "dog-b", "dog-c", "cat-a", "cat-b", "rabbit-a", "rabbit-c", "chicken-a", "chicken-c", "duck-a", "duck-c", "goose-a", "goose-d",
  "sheep-a", "sheep-b", "goat-a", "cow-a", "pig-a", "horse-c"];
const CRITTER_IDS = ["bird-b", "bird-c", "squirrel-a", "squirrel-b"];
const BOXES = {
  ...Object.fromEntries(ANIMAL_IDS.map((id) => { const v = animalVariantById(id); return [id, { kind: v.kind, boxes: v.boxes, parts: v.parts ?? null, scale: v.porterScale ?? 1 }]; })),
  ...Object.fromEntries(CRITTER_IDS.map((id) => { const v = critterVariantById(id); return [id, { kind: v.species, boxes: v.boxes, parts: null, scale: 1 }]; })),
};

const DATA = { models: MODELS, glows: GLOWS, boxes: BOXES, leaf: LEAF, newPieces: NEW_PIECES };
const dataJs = "window.TOWN_DATA = " + JSON.stringify(DATA) + ";";

const html = `<!doctype html>
<html lang="en" class="watch-app watch-home">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Music Town (voxel town) · Watch &amp; Sing</title><meta name="claude:search" content="angelio music town voxel listen prototype">
<style>${read(watch, "css", "base.css").replace(/url\("\.\.\/icon\.svg"\)/g, `url("data:image/svg+xml;base64,${Buffer.from(read(watch, "icon.svg")).toString("base64")}")`)}</style>
<style>${read(watch, "css", "app.css")}</style>
<style>${read(here, "voxel-town.css")}</style></head>
<body class="town-page">
<canvas id="town" aria-label="Music Town: a little voxel town that moves with the music"></canvas>
<header class="topbar town-top">
  <a href="#" class="brand" aria-label="Watch &amp; Sing home"><span class="logo" aria-hidden="true"></span><span class="watch-brand-name">Watch &amp; Sing</span></a>
  <nav class="nav" aria-label="Main"><a href="#" class="active" aria-current="page">🎵 Listen</a><a href="#" aria-label="For grown-ups">⚙️</a></nav>
</header>
<span class="sec-pill" id="sec"></span>
<button class="look-btn" id="look" aria-label="Look around the town">🔄 Look around</button>
<button class="look-btn walk-btn" id="walk" aria-label="Walk around the town">🚶 Walk</button>
<button class="back-btn" id="back" aria-label="Back to the player" hidden>✕ Back</button>
<button class="mode-btn" id="mode" aria-label="Walk around the town" hidden>🚶</button>
<div class="dpad" id="dpad"><button data-d="0,1" class="u" aria-label="Move forward">▲</button><button data-d="-1,0" class="l" aria-label="Move left">◀</button><button data-d="1,0" class="r" aria-label="Move right">▶</button><button data-d="0,-1" class="d" aria-label="Move back">▼</button></div>
<p class="look-hint" id="hint" hidden>Drag to turn · pinch to zoom · tap someone to say hi</p>
<div class="bubbles" id="bubbles" aria-hidden="true"></div>
<div class="mini" id="mini">
  <span class="art" id="barArt">🎵</span>
  <span class="what" id="barWhat">Pick a song</span>
  <button class="main" id="pp" aria-label="Play">▶</button>
  <button id="next" aria-label="Next song">⏭</button>
  <button id="songs" aria-label="All songs">🎵</button>
</div>
<section class="sheet" id="sheet" hidden aria-label="Songs">
  <div class="sheet-head"><b>Songs</b><button id="shuffle" class="chip on" aria-pressed="true">🔀 Shuffle</button><button id="close" class="x" aria-label="Close">✕</button></div>
  <div class="seasons" id="seasons"></div>
  <div class="shelves" id="shelves" role="tablist"></div>
  <div class="cards" id="cards"></div>
  <details class="proto-note"><summary>About this prototype</summary><div id="notes"></div></details>
</section>
<script>${read(watch, "vendor", "three-r128.min.js")}</script>
<script>${read(here, "..", "vcsl-pack.js")}</script>
<script>${read(here, "..", "music.js")}</script>
<script>${read(here, "..", "vcsl-arcade-pack.js")}</script>
<script>${read(here, "..", "arcade-music.js")}</script>
<script>${dataJs}</script>
<script>${read(watch, "js", "season.js").replace(/^export /gm, "")}
window.seasonOn = seasonOn;</script>
<script>${read(here, "voxel-town.js")}</script>
</body></html>`;

fs.writeFileSync(out, html);
console.log(out, Math.round(html.length / 1024) + " KB (town data " + Math.round(dataJs.length / 1024) + " KB)");
