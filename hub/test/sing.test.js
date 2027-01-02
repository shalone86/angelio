// The Sing page (angelio.org/sing/): every song in one place, the season's first, each one opening its sing-along.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { HYMN_CARDS } from "../public/js/hymn-cards.js";
import { SHELVES, shelvesOn, songsOfTheDay, findSongs, songHref, songTile } from "../public/js/sing-cards.js";
import { fileText, OWN } from "../../tools/hymn-cards.mjs";
import { SHELVES as BOOK } from "../../apps/belltower/public/js/songbook.js";

const read = (p) => fs.readFileSync(new URL(p, import.meta.url), "utf8");

test("the hub's copies match (run: node tools/hymn-cards.mjs)", () => {
  assert.equal(read("../public/js/hymn-cards.js"), fileText());
  assert.equal(fs.readFileSync(OWN[1], "utf8"), fs.readFileSync(OWN[0], "utf8"));
});
test("every song is on one shelf, whatever the day, and the season's shelf comes first", () => {
  assert.deepEqual(SHELVES.map((s) => s.id).sort(), BOOK.map((s) => s.id).sort(), "the same shelves as the Songbook");
  for (const [day, first] of [["2027-01-02", "christmas"], ["2027-03-10", "lent"], ["2027-04-10", "easter"], ["2027-07-10", "fun"]]) {
    const s = shelvesOn(HYMN_CARDS, day);
    assert.equal(s[0].id, first, day);
    assert.equal(s.flatMap((x) => x.songs).length, HYMN_CARDS.length);
  }
  assert.equal(shelvesOn([{ ...HYMN_CARDS[0], shelf: "new-one" }])[0].id, "hymns", "an unknown shelf is never lost");
});
test("song of the day: never one just for fun, never another season's, a voice first", () => {
  for (let d = 1; d <= 28; d++) {
    const day = `2027-02-${String(d).padStart(2, "0")}`, [a, b, c] = songsOfTheDay(HYMN_CARDS, day, 3);
    assert.equal(new Set([a.id, b.id, c.id]).size, 3);
    for (const x of [a, b, c]) { assert.notEqual(x.kind, "fun"); assert.ok(!x.seasons.includes("christmas") && !x.seasons.includes("easter"), `${day} ${x.id}`); }
  }
  assert.equal(songsOfTheDay(HYMN_CARDS, "2027-07-10", 1, (id) => id === "amazing-grace")[0].id, "amazing-grace");
});
test("finding a song by its title or first words", () => {
  assert.ok(findSongs(HYMN_CARDS, "MANGER").some((c) => c.id === "away-manger"));
  assert.deepEqual(findSongs(HYMN_CARDS, "zzz"), []); assert.deepEqual(findSongs(HYMN_CARDS, " "), []);
});
test("a song opens its sing-along, and ◀ there comes back to Sing", () => {
  assert.equal(songHref({ id: "silent-night" }), "/belltower/?from=sing#/songs/silent-night");
  assert.match(read("../../apps/belltower/public/js/songbook.js"), /sing: \["\/sing\/", "Back to Sing"\]/);
  assert.match(read("../../apps/belltower/public/js/app.js"), /songs-link card" href="\/sing\/"/, "Bell Tower's Songbook button opens it too");
  assert.match(songTile(HYMN_CARDS[0], "Song of the day"), /data-say="Song of the day: /);
});
