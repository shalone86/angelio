import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { PAGES, pageById } from "../public/js/book.js";
import { RINGERS, ringerById, ringerOpen } from "../public/js/ringers.js";
import { floorById, FLOORS } from "../public/js/floors.js";
import { mix } from "../public/js/tower.js";

const src = ["app.js", "play.js", "floors.js"].map((f) => fs.readFileSync(new URL(`../public/js/${f}`, import.meta.url), "utf8")).join("\n");

test("the Bell Ringer's Book: unique pages, each with a line to read aloud", () => {
  const ids = PAGES.map((p) => p.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const p of PAGES) assert.ok(p.icon && p.title && /[.!]$/.test(p.line), p.id);
});

test("every page the game learns is in the book, and every page can be learned", () => {
  const used = new Set([...src.matchAll(/(?:fact: |learn\()"([a-z0-9-]+)"/g)].map((m) => m[1]));
  for (const id of used) assert.ok(pageById(id), `the game learns "${id}", but the book has no such page`);
  for (const p of PAGES) assert.ok(used.has(p.id), `nothing in the game teaches "${p.id}"`);
});

test("ringers: two start open, every saint opens with 3 stars on a floor that exists", () => {
  const ids = RINGERS.map((r) => r.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(RINGERS.filter((r) => !r.opens).map((r) => r.id), ["brother", "sister"]);
  for (const r of RINGERS) {
    assert.ok(r.name && r.slug && r.blurb && r.say && r.look, r.id);
    if (r.opens?.floor) {
      assert.equal(floorById(r.opens.floor).id, r.opens.floor, `${r.id} opens on ${r.opens.floor}`);
      assert.ok(!ringerOpen(r, () => 1));
      assert.ok(!ringerOpen(r, (f) => (f === r.opens.floor ? 2 : 0)));
      assert.ok(ringerOpen(r, (f) => (f === r.opens.floor ? 3 : 0)));
    } else if (r.opens) { // King David: Amens, not a floor
      assert.ok(!ringerOpen(r, () => 3, r.opens.amens - 1) && ringerOpen(r, () => 0, r.opens.amens));
    }
  }
  assert.equal(ringerById("nobody"), RINGERS[0]);
  const floors = RINGERS.filter((r) => r.opens?.floor).map((r) => r.opens.floor);
  assert.equal(new Set(floors).size, floors.length, "one saint per floor");
  assert.equal(RINGERS.length, 12);
  assert.ok(FLOORS.length > 0);
});

test("colors mix without color-mix() (older tablets)", () => {
  assert.equal(mix("#000000", "#ffffff", 0.5), "#808080");
  assert.equal(mix("#e5484d", "#b9863a", 1), "#e5484d");
  assert.equal(mix("#e5484d", "#b9863a", 0), "#b9863a");
});
