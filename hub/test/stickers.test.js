import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { loadStickers, pointsFor, normalize, markNew, SHARED } from "../public/stickers/data.js";
import { SCENES, PROPS } from "../public/stickers/scenes.js";
import { VOX_STICKERS, VOX_NAMES, stickerBook } from "../../kit/ui.js";
import { bellsForRound, awardBells } from "../../kit/stickers.js";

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
  assert.match(worldSrc, /startsWith\("vox:"\)/);
  for (const v of VOX_STICKERS) {
    assert.ok(v.startsWith("vox:"), `${v} starts with vox:`);
    const slug = v.slice(4);
    assert.ok(VOX_NAMES[slug], `${slug} has a VOX_NAMES label`);
    assert.ok(worldSrc.includes(`"${slug}"`), `world.js lists ${slug}`);
    const svgPath = new URL(`../public/stickers/vox/${slug}.svg`, import.meta.url);
    assert.ok(fs.existsSync(svgPath), `${slug}.svg exists`);
    const svg = fs.readFileSync(svgPath, "utf8");
    assert.ok(svg.includes("<svg ") && svg.includes("<polygon"), `${slug}.svg renders voxel polygons`);
  }
});

test("arcade stickerBook renders Parish Bells / Voxel Diorama link and learning book does not", () => {
  const arcade = stickerBook({ byStars: true });
  assert.match(arcade, /Voxel Diorama/);
  const learn = stickerBook();
  assert.doesNotMatch(learn, /Voxel Diorama/);

  const store = fakeStore();
  const r = awardBells(bellsForRound(3, true), store);
  assert.equal(r.bells, 85);
  assert.equal(r.ready, false);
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
