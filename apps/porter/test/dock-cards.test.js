import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { renderUnlockDock, renderUnlockPair, dockKind } from "../public/js/kit/unlocks.js";
import { closeShot } from "../public/js/gate.js";
import { PORTERS } from "../public/js/porters.js";
import { charTiles, tileSvg, tilePath } from "../../../tools/char-tiles.mjs";

const S = { settings: () => ({ unlocks: { stats: {}, earned: {}, equipped: {} } }), setSetting() {} };
const who = [
  { id: "a", category: "who", name: "Brother with the Dog", icon: "🐕", swatch: "#222", starter: true, img: "img/chars/dog.svg" },
  { id: "b", category: "who", name: "Old Brother", icon: "👴", goal: { title: "A new porter", text: "Get 3 stars in Guest Day.", stat: "n", target: 3 } },
];
const where = [{ id: "x", category: "where", name: "Abbey Stone", icon: "🚪", swatch: "linear-gradient(#aaa,#555)", starter: true }];

test("a WHO card: a big picture (the character's own, emoji underneath), what it changes, the name, a Change button with the count, what opens next", () => {
  const html = renderUnlockDock({ items: who, category: "who", label: "Your porter", kind: "who", S, compact: true });
  assert.match(html, /class="unlock-dock compact ucard who"/);
  assert.match(html, /data-kind="who"/);
  assert.match(html, /<span class="uc-tag">WHO<\/span>/);
  assert.match(html, /<img class="sw-img" data-uimg src="img\/chars\/dog\.svg"/);
  assert.match(html, /<span class="sw-emoji">🐕<\/span>/, "the emoji stays as the fallback");
  assert.match(html, /Your porter/);
  assert.match(html, /<b class="uc-name">Brother with the Dog<\/b>/);
  assert.match(html, /Change <i>1\/2<\/i>/);
  assert.match(html, /Next: 🔒 <b>Old Brother<\/b> — Get 3 stars in Guest Day\./);
  assert.match(html, /data-unlock-open/, "the whole card is the one tap target");
});

test("a WHERE card is the other kind; one card alone is a wide row; a dock with no kind keeps the old one-row look", () => {
  const w = renderUnlockDock({ items: where, category: "where", label: "Your gate", kind: "where", solo: true, S, compact: true });
  assert.match(w, /ucard where solo/);
  assert.match(w, /<span class="uc-tag">WHERE<\/span>/);
  assert.match(w, /class="uc-pic" style="background:linear-gradient\(#aaa,#555\)"/);
  const old = renderUnlockDock({ items: where, category: "where", label: "Style", S, compact: true });
  assert.ok(!old.includes("ucard") && old.includes('class="unlock-open"') && old.includes("unlock-open-go"));
  assert.equal(dockKind("who"), "who"); assert.equal(dockKind("nonsense"), null); assert.equal(dockKind(), null);
  const full = renderUnlockDock({ items: where, category: "where", label: "Style", S });
  assert.ok(full.includes("unlock-pills") && !full.includes("ucard"), "the full (non-compact) dock is untouched");
});

test("two docks sit side by side in one .unlock-pair", () => {
  const html = renderUnlockPair({ items: who, category: "who", label: "Your porter", kind: "who", S }, { items: where, category: "where", label: "Your gate", kind: "where", S });
  assert.ok(html.startsWith('<div class="unlock-pair">') && html.includes("ucard who") && html.includes("ucard where"));
  assert.ok(html.indexOf("ucard who") < html.indexOf("ucard where"));
});

test("a name that is long and has quotes can't break the card", () => {
  const html = renderUnlockDock({ items: [{ id: "q", category: "who", name: 'A "quoted" <b>name</b>', icon: "x", starter: true, img: 'a"b.svg' }], category: "who", label: "L", kind: "who", S, compact: true });
  assert.ok(!html.includes("<b>name</b>") && !html.includes('a"b.svg'));
});

test("the close view frames a person: centered on him, in front, looking at him, and backs off for a narrow picture", () => {
  const sq = closeShot({ x: 5, z: 3 }, 1, { h: 14, w: 10 }), narrow = closeShot({ x: 5, z: 3 }, 0.5, { h: 14, w: 10 });
  assert.equal(sq.look.x, 5); assert.equal(sq.look.z, 3);
  assert.ok(sq.pos.z > sq.look.z && sq.pos.y > sq.look.y, "the camera is in front of him and a little above");
  assert.ok(narrow.dist > sq.dist, "a narrow picture needs more distance to keep his width in");
  // the porter is 14 tall and 10 wide: both fit inside the picture at that distance (fov 40)
  const half = Math.tan((40 * Math.PI) / 360);
  assert.ok(sq.dist * half * 2 >= 14 && sq.dist * half * 2 * 1 >= 10);
});

test("every porter has a look, and a picture on the card (tools/char-tiles.mjs)", () => {
  for (const p of PORTERS) assert.ok(p.look?.hair && p.look.skin && p.look.eyes, `${p.id} look`);
  const mine = Object.fromEntries(PORTERS.map((p) => [p.id, p]));
  assert.equal(Object.keys(mine).length, PORTERS.length);
});

test("each porter's card picture is in the app, the same as the hub's sticker (or baked from his model); trip mode saves them", async () => {
  const sw = fs.readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  const tiles = (await charTiles()).filter((t) => t.app === "porter");
  assert.equal(tiles.length, PORTERS.length);
  for (const t of tiles) {
    assert.ok(fs.existsSync(tilePath(t)), `${t.id}: run node tools/char-tiles.mjs`);
    assert.equal(fs.readFileSync(tilePath(t), "utf8"), tileSvg(t), `${t.id}.svg drifted: run node tools/char-tiles.mjs`);
    assert.ok(sw.includes(`"img/chars/${t.id}.svg"`), `${t.id}.svg is not in sw.js ASSETS`);
  }
});
