import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { loadStickers, loadWorld, saveWorld, pointsFor, normalize, markNew, SHARED } from "../public/stickers/data.js";
import { SCENES, PROPS } from "../public/stickers/scenes.js";
import { STICKERS, stickerHtml, VOX_STICKERS, VOX_NAMES, stickerBook } from "../../kit/ui.js";
import { bellsForRound, awardBells, prizeBoxStatus, mysteryBoxCost, STAGE_BOX_COST, bonusBells, DIORAMA_KEY } from "../../kit/stickers.js";
import { stickerPic } from "../../kit/sticker-pics.js";
import { EMOJI_STICKERS } from "../../tools/front-pics/sticker-list.mjs";

const fakeStore = (init = {}) => { const m = { ...init }; return { m, getItem: (k) => m[k] ?? null, setItem: (k, v) => { m[k] = String(v); } }; };

test("old saves are copied in once, sizes kept", () => {
  const store = fakeStore({
    "regroup:v1": JSON.stringify({ stickers: ["🦄", { e: "🐶", big: false, id: "a" }] }),
    "doubles:v1": JSON.stringify({ stickers: ["⭐", { emoji: "🪞", mini: true }] }),
    [SHARED]: JSON.stringify({ "fractions/x": { e: "🏰", big: true, t: 9 } }),
  });
  const s = loadStickers(store);
  assert.equal(s.length, 5);
  assert.deepEqual(s.find((x) => x.key === "regroup/a"), { key: "regroup/a", e: "🐶", big: false, game: "regroup", t: 1 });
  assert.equal(s.find((x) => x.e === "⭐").big, false);
  assert.equal(pointsFor(s), 2 + 1 + 1 + 1 + 2);
  assert.equal(loadStickers(store).length, 5, "no duplicates the second time");
});

test("normalize", () => {
  assert.deepEqual(normalize("🦄"), { e: "🦄", big: true });
  assert.deepEqual(normalize({ emoji: "🐸", mini: true }), { e: "🐸", big: false, id: undefined });
});

test("playsets and props unlock in order, the first is free", () => {
  assert.equal(SCENES[0].need, 0);
  assert.equal(PROPS[0].need, 0);
  for (let i = 1; i < SCENES.length; i++) assert.ok(SCENES[i].need > SCENES[i - 1].need);
  assert.equal(new Set(SCENES.map((s) => s.id)).size, SCENES.length);
});

test("every voxel sticker in kit/ui.js has a baked SVG and Sticker World mapping", () => {
  assert.ok(VOX_STICKERS.length >= 16);
  const worldSrc = fs.readFileSync(new URL("../public/stickers/world.js", import.meta.url), "utf8");
  assert.match(worldSrc, /VOX_NAMES\s*=/);
  assert.match(worldSrc, /stickerPic\(s\)/);
  for (const v of VOX_STICKERS) {
    assert.ok(v.startsWith("vox:"), `${v} starts with vox:`);
    const slug = v.slice(4);
    assert.ok(VOX_NAMES[slug], `${slug} has a VOX_NAMES label`);
    assert.ok(worldSrc.includes(`"${slug}"`), `world.js lists ${slug}`);
    const svgPath = new URL(`../public/stickers/vox/${slug}.svg`, import.meta.url);
    assert.ok(fs.existsSync(svgPath), `${slug}.svg exists`);
    const svg = fs.readFileSync(svgPath, "utf8");
    assert.ok(svg.includes("<svg ") && svg.includes("<path"), `${slug}.svg renders voxel polygons`);
  }
});

test("arcade stickerBook renders Parish Bells / Voxel Diorama link and learning book does not", () => {
  const arcade = stickerBook({ byStars: true });
  assert.match(arcade, /games\/diorama\//);
  const learn = stickerBook();
  assert.doesNotMatch(learn, /games\/diorama\//);

  const store = fakeStore();
  const r = awardBells(bellsForRound(3, true), store);
  assert.equal(r.bells, 85);
  assert.equal(r.ready, true, "no diorama yet: the welcome box is free");
  assert.equal(r.box.free, true);
});

test("the finish screen reads the real next Prize Box, not a fixed 100", () => {
  const save = (o) => fakeStore({ [DIORAMA_KEY]: JSON.stringify({ version: 2, welcomeClaimed: true, ...o }) });
  // an old save without boxCost is priced from the boxes it opened
  assert.deepEqual(prizeBoxStatus(10, save({ opened: 0 })), { free: false, cost: 25, ready: false, need: 15, done: false });
  assert.equal(prizeBoxStatus(25, save({ opened: 3 })).ready, true);
  assert.equal(prizeBoxStatus(0, save({ opened: 12 })).cost, 40);
  // the diorama's own boxCost wins, a free ribbon box is free, and 0 means every prize is out
  assert.equal(prizeBoxStatus(0, save({ opened: 0, boxCost: 55 })).cost, 55);
  assert.equal(prizeBoxStatus(0, save({ opened: 4, freeBoxes: 1 })).free, true);
  assert.equal(prizeBoxStatus(500, save({ opened: 30, boxCost: 0 })).done, true);
  // a broken save never breaks the finish screen
  assert.equal(prizeBoxStatus(5, fakeStore({ [DIORAMA_KEY]: "{oops" })).free, true);
});

test("Mystery Box prices: 25 for the first ten, then up by 5 to 75; Stage Box 120", () => {
  assert.deepEqual([0, 9, 10, 11, 18, 19, 40].map(mysteryBoxCost), [25, 25, 30, 35, 70, 75, 75]);
  assert.equal(mysteryBoxCost(-3), 25);
  assert.equal(mysteryBoxCost("x"), 25);
  assert.equal(STAGE_BOX_COST, 120);
  let total = 0;
  for (let n = 0; n < 10; n++) total += mysteryBoxCost(n);
  assert.equal(total, 250, "ten boxes for what used to buy two and a half");
});

test("bonus bells: a new best +15, first 3 stars +50, none in Today's Challenge", () => {
  assert.deepEqual(bonusBells({}), []);
  assert.deepEqual(bonusBells({ newBest: true }).map((b) => b.bells), [15]);
  assert.deepEqual(bonusBells({ newBest: true, firstThree: true }).map((b) => b.bells), [15, 50]);
  assert.deepEqual(bonusBells({ newBest: true, firstThree: true, daily: true }), []);
});

test("playsets keep coming up to about 600 points, each with its own drawing", () => {
  const later = SCENES.filter((s) => s.need > 140);
  assert.ok(later.length >= 20, `${later.length} playsets after 140 points`);
  const last = SCENES.at(-1).need;
  assert.ok(last >= 550 && last <= 650, `the last playset opens at ${last}`);
  for (const s of SCENES) {
    assert.ok(s.name && s.emoji && /^#[0-9a-f]{6}$/i.test(s.color), `${s.id} has a name, emoji and color`);
    assert.ok(s.svg.length > 200, `${s.id} has a drawing`);
  }
  // gradient ids are page-wide in inline SVG: each playset's own
  const ids = SCENES.flatMap((s) => [...s.svg.matchAll(/<linearGradient id="([^"]+)"/g)].map((m) => `${m[1]}`));
  assert.equal(new Set(ids).size, ids.length, "no two playsets share a gradient id");
  for (let i = 1; i < PROPS.length; i++) assert.ok(PROPS[i].need >= PROPS[i - 1].need);
  assert.ok(PROPS.at(-1).need >= 500, "things to add keep coming too");
});

test("every voxel thing to add (vox:) has a baked picture and a name", () => {
  const worldSrc = fs.readFileSync(new URL("../public/stickers/world.js", import.meta.url), "utf8");
  const vox = PROPS.flatMap((p) => p.items).filter((e) => e.startsWith("vox:"));
  assert.ok(vox.includes("vox:bell-tower-bell"), "Bell Tower's props are things to add");
  assert.ok(vox.includes("vox:garden-windmill") && vox.includes("vox:garden-bee"), "Garden Givers' props are things to add");
  for (const e of vox) {
    const slug = e.slice(4);
    assert.ok(fs.existsSync(new URL(`../public/stickers/vox/${slug}.svg`, import.meta.url)), `${slug}.svg exists`);
    assert.ok(worldSrc.includes(`"${slug}": "`), `world.js names ${slug}`);
  }
});

test("every drawn thing (art:) has a picture and a name", () => {
  const worldSrc = fs.readFileSync(new URL("../public/stickers/world.js", import.meta.url), "utf8");
  for (const e of PROPS.flatMap((p) => p.items).filter((e) => e.startsWith("art:"))) {
    const slug = e.slice(4);
    assert.ok(fs.existsSync(new URL(`../public/stickers/art/${slug}.svg`, import.meta.url)), `${slug}.svg exists`);
    assert.match(worldSrc, new RegExp(`(^|[\\s{,])"?${slug}"?: "`), `world.js names ${slug}`);
  }
});

test("✨ New! row: stickers won since the last visit, until they're put in a playset", () => {
  const day = 24 * 60 * 60 * 1000, now = 100 * day;
  const st = [
    { key: "grammar/a", e: "🦄", big: true, t: now - 3 * day },
    { key: "grammar/b", e: "🐸", big: false, t: now - 2 * 60 * 1000 },
    { key: "fractions/c", e: "🏰", big: true, t: now - 60 * 1000 },
  ];
  // first visit: nothing is new, and the time is saved
  assert.deepEqual(markNew(st, { placed: {}, seenAt: null, newKeys: [] }, now), { seenAt: now, newKeys: [], changed: true });
  // won since the last visit: newest first
  const visit = markNew(st, { placed: {}, seenAt: now - day, newKeys: [] }, now);
  assert.deepEqual(visit.newKeys, ["fractions/c", "grammar/b"]);
  assert.equal(visit.seenAt, now);
  assert.equal(visit.changed, true);
  // a reload keeps them, and changes nothing
  const again = markNew(st, { placed: {}, seenAt: visit.seenAt, newKeys: visit.newKeys }, now + 5000);
  assert.deepEqual(again, { seenAt: now, newKeys: ["fractions/c", "grammar/b"], changed: false });
  // put in a playset: no longer new
  const placed = { meadow: [{ k: "s:grammar/b", x: 50, y: 50 }] };
  assert.deepEqual(markNew(st, { placed, seenAt: now, newKeys: visit.newKeys }, now).newKeys, ["fractions/c"]);
  // a week later they're just stickers
  assert.deepEqual(markNew(st, { placed: {}, seenAt: now, newKeys: visit.newKeys }, now + 8 * day).newKeys, []);
});

test("the tray scrolls on touch: along the strip under the playset, up and down beside it", () => {
  const css = fs.readFileSync(new URL("../public/stickers/world.css", import.meta.url), "utf8");
  const js = fs.readFileSync(new URL("../public/stickers/world.js", import.meta.url), "utf8");
  assert.match(css, /\.pieces \{[^}]*touch-action: pan-x/);
  assert.match(css, /\.piece \{[^}]*touch-action: pan-x/);
  assert.doesNotMatch(css, /\.piece \{[^}]*touch-action: none/, "a sticker in the tray never blocks scrolling");
  assert.equal((css.match(/\.piece \{[^}]*touch-action: pan-y/g) ?? []).length, 2, "both side-by-side layouts scroll up and down");
  assert.match(js, /touchAction/, "drag() reads which way the tray scrolls");
});

test("every Garden Givers prop has a sticker, a Sticker World thing to add and a baked picture", async () => {
  const { GARDEN_KINDS } = await import("../public/games/diorama/garden-props.js");
  const worldSrc = fs.readFileSync(new URL("../public/stickers/world.js", import.meta.url), "utf8");
  const toAdd = new Set(PROPS.flatMap((p) => p.items));
  for (const k of GARDEN_KINDS) {
    assert.ok(toAdd.has(`vox:garden-${k}`), `${k} is a thing to add`);
    assert.ok(worldSrc.includes(`"garden-${k}": "`), `world.js names garden-${k}`);
    assert.ok(fs.existsSync(new URL(`../public/stickers/vox/garden-${k}.svg`, import.meta.url)), `garden-${k}.svg exists (node tools/vox-stickers.mjs)`);
  }
});

test("Candle Rack's crib, Mary statue and grotto have a sticker, a Sticker World thing to add and a baked picture", async () => {
  const { CHURCH_STICKERS } = await import("../../tools/vox-stickers.mjs");
  const { CHURCH_KINDS } = await import("../public/games/diorama/church-props.js");
  const worldSrc = fs.readFileSync(new URL("../public/stickers/world.js", import.meta.url), "utf8");
  const toAdd = new Set(PROPS.flatMap((p) => p.items));
  assert.deepEqual(CHURCH_STICKERS.map((c) => c.kind).sort(), [...CHURCH_KINDS].sort());
  for (const c of CHURCH_STICKERS) {
    assert.ok(toAdd.has(`vox:${c.slug}`), `${c.slug} is a thing to add`);
    assert.ok(worldSrc.includes(`"${c.slug}": "`), `world.js names ${c.slug}`);
    assert.ok(fs.existsSync(new URL(`../public/stickers/vox/${c.slug}.svg`, import.meta.url)), `${c.slug}.svg exists (node tools/vox-stickers.mjs)`);
  }
});

test("Convent Kitchen's hearth, dome oven, pot rack, gingerbread house and St. Joseph's table have a sticker, a Sticker World thing to add and a baked picture", async () => {
  const { KITCHEN_STICKERS } = await import("../../tools/vox-stickers.mjs");
  const { KITCHEN_KINDS } = await import("../public/games/diorama/kitchen-props.js");
  const worldSrc = fs.readFileSync(new URL("../public/stickers/world.js", import.meta.url), "utf8");
  const toAdd = new Set(PROPS.flatMap((p) => p.items));
  assert.deepEqual(KITCHEN_STICKERS.map((c) => c.kind).sort(), [...KITCHEN_KINDS].sort());
  for (const c of KITCHEN_STICKERS) {
    assert.ok(toAdd.has(`vox:${c.slug}`), `${c.slug} is a thing to add`);
    assert.ok(worldSrc.includes(`"${c.slug}": "`), `world.js names ${c.slug}`);
    assert.ok(fs.existsSync(new URL(`../public/stickers/vox/${c.slug}.svg`, import.meta.url)), `${c.slug}.svg exists (node tools/vox-stickers.mjs)`);
  }
});

test("Saints Match's table things have a sticker, a Sticker World thing to add and a baked picture", async () => {
  const { MATCH_STICKERS } = await import("../../tools/vox-stickers.mjs");
  const { MATCH_KINDS } = await import("../public/games/diorama/match-props.js");
  const worldSrc = fs.readFileSync(new URL("../public/stickers/world.js", import.meta.url), "utf8");
  const toAdd = new Set(PROPS.flatMap((p) => p.items));
  assert.deepEqual(MATCH_STICKERS.map((c) => c.kind).sort(), [...MATCH_KINDS].sort());
  for (const c of MATCH_STICKERS) {
    assert.ok(toAdd.has(`vox:${c.slug}`), `${c.slug} is a thing to add`);
    assert.ok(worldSrc.includes(`"${c.slug}": "`), `world.js names ${c.slug}`);
    assert.ok(fs.existsSync(new URL(`../public/stickers/vox/${c.slug}.svg`, import.meta.url)), `${c.slug}.svg exists (node tools/vox-stickers.mjs)`);
  }
});

test("Procession!'s road things have a sticker, a Sticker World thing to add and a baked picture", async () => {
  const { PROCESSION_STICKERS } = await import("../../tools/vox-stickers.mjs");
  const { PROCESSION_KINDS } = await import("../public/games/diorama/procession-props.js");
  const worldSrc = fs.readFileSync(new URL("../public/stickers/world.js", import.meta.url), "utf8");
  const toAdd = new Set(PROPS.flatMap((p) => p.items));
  assert.deepEqual(PROCESSION_STICKERS.map((c) => c.kind).sort(), [...PROCESSION_KINDS].sort());
  for (const c of PROCESSION_STICKERS) {
    assert.ok(toAdd.has(`vox:${c.slug}`), `${c.slug} is a thing to add`);
    assert.ok(worldSrc.includes(`"${c.slug}": "`), `world.js names ${c.slug}`);
    assert.ok(fs.existsSync(new URL(`../public/stickers/vox/${c.slug}.svg`, import.meta.url)), `${c.slug}.svg exists (node tools/vox-stickers.mjs)`);
  }
});

test("Bell Tower's tower things have a sticker, a Sticker World thing to add and a baked picture", async () => {
  const { BELLTOWER_STICKERS } = await import("../../tools/vox-stickers.mjs");
  const { BELLTOWER_KINDS } = await import("../public/games/diorama/belltower-props.js");
  const worldSrc = fs.readFileSync(new URL("../public/stickers/world.js", import.meta.url), "utf8");
  const toAdd = new Set(PROPS.flatMap((p) => p.items));
  assert.deepEqual(BELLTOWER_STICKERS.map((c) => c.kind).sort(), [...BELLTOWER_KINDS].sort());
  for (const c of BELLTOWER_STICKERS) {
    assert.ok(toAdd.has(`vox:${c.slug}`), `${c.slug} is a thing to add`);
    assert.ok(worldSrc.includes(`"${c.slug}": "`), `world.js names ${c.slug}`);
    assert.ok(fs.existsSync(new URL(`../public/stickers/vox/${c.slug}.svg`, import.meta.url)), `${c.slug}.svg exists (node tools/vox-stickers.mjs)`);
  }
});

test("Mass Usher's church things have a sticker, a Sticker World thing to add and a baked picture", async () => {
  const { USHER_PROP_STICKERS } = await import("../../tools/vox-stickers.mjs");
  const { USHER_KINDS } = await import("../public/games/diorama/usher-props.js");
  const worldSrc = fs.readFileSync(new URL("../public/stickers/world.js", import.meta.url), "utf8");
  const toAdd = new Set(PROPS.flatMap((p) => p.items));
  assert.deepEqual(USHER_PROP_STICKERS.map((c) => c.kind).sort(), [...USHER_KINDS].sort());
  for (const c of USHER_PROP_STICKERS) {
    assert.ok(toAdd.has(`vox:${c.slug}`), `${c.slug} is a thing to add`);
    assert.ok(worldSrc.includes(`"${c.slug}": "`), `world.js names ${c.slug}`);
    assert.ok(fs.existsSync(new URL(`../public/stickers/vox/${c.slug}.svg`, import.meta.url)), `${c.slug}.svg exists (node tools/vox-stickers.mjs)`);
  }
});

test("every Mass Porter visitor has a sticker, a Sticker World thing to add and a baked picture without marker colors", async () => {
  const { PORTER_STICKERS } = await import("../../tools/vox-stickers.mjs");
  const worldSrc = fs.readFileSync(new URL("../public/stickers/world.js", import.meta.url), "utf8");
  const toAdd = new Set(PROPS.flatMap((p) => p.items));
  assert.equal(PORTER_STICKERS.length, 21);
  for (const v of PORTER_STICKERS) {
    assert.ok(toAdd.has(`vox:${v.slug}`), `${v.slug} is a thing to add`);
    assert.ok(worldSrc.includes(`"${v.slug}": "`), `world.js names ${v.slug}`);
    const svg = fs.readFileSync(new URL(`../public/stickers/vox/${v.slug}.svg`, import.meta.url), "utf8");
    assert.ok(v.look?.hair && v.look?.skin && v.look?.eyes, `${v.slug} has a look (hair, skin, eyes), so no marker colors are left`);
    assert.ok(svg.length > 500, `${v.slug}.svg is baked (node tools/vox-stickers.mjs)`);
  }
});

test("every Candle Rack helper and person who prays has a sticker, a Sticker World thing to add and a baked picture without marker colors", async () => {
  const { CANDLE_STICKERS } = await import("../../tools/vox-stickers.mjs");
  const worldSrc = fs.readFileSync(new URL("../public/stickers/world.js", import.meta.url), "utf8");
  const toAdd = new Set(PROPS.flatMap((p) => p.items));
  assert.equal(CANDLE_STICKERS.length, 13);
  for (const v of CANDLE_STICKERS) {
    assert.ok(toAdd.has(`vox:${v.slug}`), `${v.slug} is a thing to add`);
    assert.ok(worldSrc.includes(`"${v.slug}": "`), `world.js names ${v.slug}`);
    const svg = fs.readFileSync(new URL(`../public/stickers/vox/${v.slug}.svg`, import.meta.url), "utf8");
    assert.ok(v.look?.hair && v.look?.skin && v.look?.eyes, `${v.slug} has a look`);
    assert.ok(svg.length > 500, `${v.slug}.svg is baked (node tools/vox-stickers.mjs)`);
  }
});

test("Bell Tower's four newest ringers have a sticker, a Sticker World thing to add and a baked picture", async () => {
  const { RINGER_STICKERS } = await import("../../tools/vox-stickers.mjs");
  const worldSrc = fs.readFileSync(new URL("../public/stickers/world.js", import.meta.url), "utf8");
  const toAdd = new Set(PROPS.flatMap((p) => p.items));
  assert.deepEqual(RINGER_STICKERS.map((v) => v.slug), ["saint-gregory", "saint-romanos", "saint-agatha", "king-david"]);
  for (const v of RINGER_STICKERS) {
    assert.ok(toAdd.has(`vox:${v.slug}`), `${v.slug} is a thing to add`);
    assert.ok(worldSrc.includes(`"${v.slug}": "`), `world.js names ${v.slug}`);
    assert.ok(fs.readFileSync(new URL(`../public/stickers/vox/${v.slug}.svg`, import.meta.url), "utf8").length > 500, `${v.slug}.svg is baked (node tools/vox-stickers.mjs)`);
  }
});

test("Jesus, three ways, has a sticker, a Sticker World thing to add and a baked picture", async () => {
  const { JESUS_STICKERS } = await import("../../tools/vox-stickers.mjs");
  const worldSrc = fs.readFileSync(new URL("../public/stickers/world.js", import.meta.url), "utf8");
  const toAdd = new Set(PROPS.flatMap((p) => p.items));
  assert.deepEqual(JESUS_STICKERS.map((v) => v.slug), ["jesus", "jesus-risen", "saint-john-old", "jesus-crucified"]);
  for (const v of JESUS_STICKERS) {
    assert.ok(toAdd.has(`vox:${v.slug}`), `${v.slug} is a thing to add`);
    assert.ok(worldSrc.includes(`"${v.slug}": "`), `world.js names ${v.slug}`);
    assert.ok(fs.readFileSync(new URL(`../public/stickers/vox/${v.slug}.svg`, import.meta.url), "utf8").length > 500, `${v.slug}.svg is baked (node tools/vox-stickers.mjs)`);
  }
});

test("Mass Usher's seven ushers with a model of their own have a sticker, a Sticker World thing to add and a baked picture", async () => {
  const { USHER_STICKERS } = await import("../../tools/vox-stickers.mjs");
  const worldSrc = fs.readFileSync(new URL("../public/stickers/world.js", import.meta.url), "utf8");
  const toAdd = new Set(PROPS.flatMap((p) => p.items));
  assert.deepEqual(USHER_STICKERS.map((v) => v.slug), ["usher-woman", "usher-young-girl", "usher-old-woman", "usher-respected-woman", "usher-greeter", "usher-sacristan", "usher-choir"]);
  for (const v of USHER_STICKERS) {
    assert.ok(toAdd.has(`vox:${v.slug}`), `${v.slug} is a thing to add`);
    assert.ok(worldSrc.includes(`"${v.slug}": "`), `world.js names ${v.slug}`);
    assert.ok(fs.readFileSync(new URL(`../public/stickers/vox/${v.slug}.svg`, import.meta.url), "utf8").length > 500, `${v.slug}.svg is baked (node tools/vox-stickers.mjs)`);
  }
});

test("every Convent Kitchen chef has a sticker, a Sticker World thing to add and a baked picture without marker colors", async () => {
  const { CHEF_STICKERS } = await import("../../tools/vox-stickers.mjs");
  const worldSrc = fs.readFileSync(new URL("../public/stickers/world.js", import.meta.url), "utf8");
  const toAdd = new Set(PROPS.flatMap((p) => p.items));
  assert.equal(CHEF_STICKERS.length, 13);
  for (const v of CHEF_STICKERS) {
    assert.ok(toAdd.has(`vox:${v.slug}`), `${v.slug} is a thing to add`);
    assert.ok(worldSrc.includes(`"${v.slug}": "`), `world.js names ${v.slug}`);
    const svg = fs.readFileSync(new URL(`../public/stickers/vox/${v.slug}.svg`, import.meta.url), "utf8");
    assert.ok(v.look?.hair && v.look?.skin && v.look?.eyes, `${v.slug} has a look`);
    assert.ok(svg.length > 500, `${v.slug}.svg is baked (node tools/vox-stickers.mjs)`);
  }
});

test("the Things tray lists each thing once", () => {
  const all = PROPS.flatMap((p) => p.items);
  assert.deepEqual(all.filter((e, i) => all.indexOf(e) !== i), []);
});

test("blocked storage (even naming localStorage throws) doesn't break Sticker World's data", () => {
  const had = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", { configurable: true, get() { throw new Error("SecurityError"); } });
  try {
    assert.deepEqual(loadStickers(), []);
    assert.equal(loadWorld().scene, "meadow");
    assert.doesNotThrow(() => saveWorld({ scene: "meadow" }));
  } finally {
    if (had) Object.defineProperty(globalThis, "localStorage", had); else delete globalThis.localStorage;
  }
});

test("every sticker, thing to add and playset icon has its voxel picture, none is still an emoji", () => {
  const file = (e) => new URL(`../public/stickers/pics/${stickerPic(e)}.webp`, import.meta.url);
  const all = [...STICKERS, ...VOX_STICKERS, ...PROPS.flatMap((p) => p.items), ...SCENES.map((s) => s.emoji)].filter((e) => !e.startsWith("art:"));
  for (const e of all) { assert.ok(stickerPic(e), `${e} has a picture (tools/front-pics/sticker-list.mjs)`); assert.ok(fs.existsSync(file(e)), `${e}: ${stickerPic(e)}.webp is drawn (node tools/front-pics/sticker-pics.mjs)`); }
  for (const [e, { slug }] of Object.entries(EMOJI_STICKERS)) assert.equal(stickerPic(e), slug, "kit/sticker-pics.js is up to date");
});
test("a sticker saved long ago as an emoji shows its picture, and an unknown one stays as it is", () => {
  assert.match(stickerHtml("🕊️"), /pics\/dove\.webp/);
  assert.match(stickerHtml("🕊"), /pics\/dove\.webp/);
  assert.match(stickerHtml("vox:priest-bless"), /pics\/priest-bless\.webp/);
  assert.match(stickerHtml("art:mary"), /art\/mary\.svg/);
  assert.equal(stickerHtml("🪞"), "🪞");
});
