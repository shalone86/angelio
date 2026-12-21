import { test } from "node:test";
import assert from "node:assert/strict";
import { levelById } from "../public/js/maps.js";

const plain = (h) => String(h).replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">");

test("k1-sides-corners names pentagon, hexagon and octagon (shown and spoken)", () => {
  const l = levelById("k1-sides-corners");
  assert.match(plain(l.teach), /pentagon 5, hexagon 6, octagon 8/);
  assert.match(l.say, /pentagon has five sides, a hexagon has six, and an octagon has eight/);
  assert.match(plain(l.example), /Pentagon: 5/);
});

test("degrees and < > are explained where 90° first appears (lines intro) and on the angles intro", () => {
  for (const id of ["g3-lines-intro", "g3-angles-intro"]) {
    const l = levelById(id);
    assert.match(plain(l.teach), /° means degrees/, id);
    assert.match(l.say, /90 degrees/, id);
  }
  const a = levelById("g3-angles-intro");
  assert.match(plain(a.teach), /< means smaller than, and > means bigger than/);
  assert.match(a.say, /smaller than[^]*bigger than/);
});

test("g3-symmetry-intro says what 'regular' means before 'regular pentagon'", () => {
  const l = levelById("g3-symmetry-intro");
  assert.match(plain(l.teach), /regular shape has all its sides and angles equal/);
  assert.match(l.say, /regular shape has all its sides and angles equal/);
});

test("g2-mirror-grid says what a reflection is (shown and spoken)", () => {
  const l = levelById("g2-mirror-grid");
  assert.match(plain(l.teach), /reflection is the mirror picture/);
  assert.match(l.say, /reflection is the mirror picture/);
});
