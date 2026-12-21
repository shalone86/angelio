// Watch & Sing's hymn cards: a made copy of Bell Tower's Songbook, and how the cards are ordered and picked.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { fileText, OUT } from "../../../tools/hymn-cards.mjs";
import { HYMN_CARDS } from "../public/js/hymn-cards.js";
import { SEASONS } from "../public/js/season.js";

test("hymn-cards.js matches Bell Tower's Songbook (run: node tools/hymn-cards.mjs)", () => {
  assert.equal(fs.readFileSync(OUT, "utf8"), fileText());
});

test("every card has a title, notes that fit on the card, and seasons Watch & Sing knows", () => {
  assert.ok(HYMN_CARDS.length >= 20);
  for (const h of HYMN_CARDS) {
    assert.ok(h.id && h.title && h.first, h.id);
    assert.ok(h.notes.length >= 3, `${h.id} notes`);
    for (const [c, x, w, y] of h.notes) assert.ok(/^#[0-9a-f]{6}$/.test(c) && x >= 0 && x + w <= 100 && y >= 0 && y <= 87, `${h.id} note`);
    for (const s of h.seasons) assert.ok(SEASONS[s], `${h.id}: ${s}`);
  }
});
