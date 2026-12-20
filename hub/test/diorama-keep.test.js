import { test } from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_BASES, mergeBases, esc } from "../public/games/diorama/catalog.js";
import { loadDiorama, saveDiorama, defaultDiorama, DIORAMA_KEY } from "../public/games/diorama/store.js";

const mem = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)) }; };
const custom = { id: "studio-moon", name: "Moon & <b>Sun</b>", short: "Moon", emoji: "🌙", blurb: "A \"quiet\" place", starter: false };

test("a Studio world the kid unlocked survives a load + save before the world list is known", () => {
  const store = mem();
  const known = mergeBases(DEFAULT_BASES, [custom]);
  const had = { ...defaultDiorama(known), unlockedBases: [...defaultDiorama(known).unlockedBases, "studio-moon"] };
  store.setItem(DIORAMA_KEY, JSON.stringify(had));
  const early = loadDiorama(store, mergeBases(DEFAULT_BASES, [])); // the page's first load: scenes not fetched yet
  assert.ok(!early.unlockedBases.includes("studio-moon")); // not shown yet…
  saveDiorama({ ...early, seasonSaid: "advent" }, store, { bases: mergeBases(DEFAULT_BASES, []) }); // …but a save in between keeps it
  const later = loadDiorama(store, known);
  assert.ok(later.unlockedBases.includes("studio-moon"));
  assert.equal(later.heldBases, undefined);
  assert.equal(later.seasonSaid, "advent");
});

test("an unlocked id nobody knows is kept through repeated saves", () => {
  const store = mem();
  store.setItem(DIORAMA_KEY, JSON.stringify({ ...defaultDiorama(), unlockedBases: ["chapel", "ghost-world"] }));
  for (let i = 0; i < 3; i++) saveDiorama(loadDiorama(store), store);
  assert.deepEqual(JSON.parse(store.getItem(DIORAMA_KEY)).heldBases, ["ghost-world"]);
});

test("esc makes Studio text safe for innerHTML", () => {
  assert.equal(esc(custom.name), "Moon &amp; &lt;b&gt;Sun&lt;/b&gt;");
  assert.equal(esc(custom.blurb), "A &quot;quiet&quot; place");
  assert.equal(esc(undefined), "");
});
