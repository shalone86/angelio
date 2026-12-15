// Seasonal decorations in the Diorama: free in their season, packed away after it, back next year (owner's ask, Dec 15, 2026).
import { test } from "node:test";
import assert from "node:assert/strict";
import { dioramaSeason, DIORAMA_SEASONS } from "../public/games/diorama/seasons.js";
import { SEASON_PIECES, PIECES, pieceById } from "../public/games/diorama/catalog.js";
import { itemVox } from "../public/games/diorama/items.js";
import { loadDiorama, saveDiorama, placePiece, placeOnSpot, packSeason, hasPiece, lockedPieces } from "../public/games/diorama/store.js";
import { fitsSpot } from "../public/games/diorama/spots.js";

const mem = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; };

test("the seasons by date", () => {
  const want = { "2026-12-15": "advent", "2026-12-25": "christmas", "2026-10-20": "hallowtide", "2026-11-02": "hallowtide", "2026-11-03": "",
    "2027-02-10": "lent", "2027-03-27": "lent", "2027-03-28": "easter", "2027-05-16": "easter", "2027-05-17": "", "2026-07-04": "" };
  for (const [d, s] of Object.entries(want)) assert.equal(dioramaSeason(d), s, d);
});

test("every season has props, each made in code; people are his drawings only, never in the Prize Box", () => {
  for (const s of Object.keys(DIORAMA_SEASONS)) assert.ok(SEASON_PIECES.filter((p) => p.season === s && p.item).length >= 3, s);
  for (const p of SEASON_PIECES) {
    assert.equal(pieceById(p.id), p);
    if (p.needsDrawing) assert.ok(!p.item && p.category === "people", p.id);
    else assert.ok(itemVox(p.item)?.voxels.length > 10, p.id);
  }
  assert.ok(!PIECES.some((p) => p.season), "the Prize Box holds no seasonal pieces");
  assert.ok(!lockedPieces({ unlocked: [] }).some((p) => p.season));
});

test("the owner's backdrop picks", () => {
  assert.ok(fitsSpot("prop-bell-tower", "bell") && fitsSpot("prop-bell-tower", "roof-left"));
  assert.ok(fitsSpot("prop-stone-spire", "roof-right") && !fitsSpot("prop-stone-spire", "door"));
  assert.ok(!fitsSpot("prop-lantern", "bell") && fitsSpot("prop-lantern", "wall-left"));
  assert.ok(fitsSpot("item-cross", "bell") && fitsSpot("season-bethlehem-star", "bell"));
});

test("a seasonal piece can be placed only in its season", () => {
  const s = mem();
  const adv = loadDiorama(s, undefined, { season: "advent" });
  assert.ok(hasPiece(adv, "season-advent-wreath"));
  assert.ok(!hasPiece(adv, "season-lilies"));
  assert.equal(placePiece(adv, "chapel", "season-lilies", 0, 0).reason, "locked");
  assert.ok(placePiece(adv, "chapel", "season-jesse-tree", 0, 0).ok);
});

test("after the season they are packed away, and come back next year where they were", () => {
  const s = mem();
  let d = loadDiorama(s, undefined, { season: "advent" });
  d = placePiece(d, "chapel", "season-jesse-tree", 0, 0).diorama;
  d = placeOnSpot(d, "chapel", "season-advent-door-wreath", "door").diorama;
  saveDiorama(d, s);
  const ord = loadDiorama(s, undefined, { season: "" });
  assert.ok(!ord.placed.chapel.some((x) => x.id.startsWith("season-")), "gone from the stage");
  assert.equal(ord.packed.chapel.length, 2, "in the box");
  // meanwhile a pew takes the tree's square: the tree waits in the box, the wreath comes back
  const busy = placePiece({ ...ord, unlocked: [...ord.unlocked, "prop-pew"] }, "chapel", "prop-pew", 0, 0).diorama;
  saveDiorama(busy, s);
  const next = loadDiorama(s, undefined, { season: "advent" });
  assert.ok(next.placed.chapel.some((x) => x.id === "season-advent-door-wreath" && x.spot === "door"));
  assert.ok(!next.placed.chapel.some((x) => x.id === "season-jesse-tree"));
  assert.deepEqual(next.packed.chapel.map((x) => x.id), ["season-jesse-tree"]);
});

test("whoever stood on a packed piece steps down; nothing else is lost", () => {
  const placed = { chapel: [
    { uid: "a", id: "season-manger", gx: 1, gz: 1, rot: 0 },
    { uid: "b", id: "parish-boy", gx: 1, gz: 1, rot: 0, on: "a" },
    { uid: "c", id: "prop-pew", gx: 2, gz: 2, rot: 0 },
  ] };
  const out = packSeason(placed, {}, "");
  assert.deepEqual(out.placed.chapel.map((x) => [x.id, x.on ?? null]), [["parish-boy", null], ["prop-pew", null]]);
  assert.equal(out.packed.chapel[0].id, "season-manger");
});
