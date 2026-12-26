// The songs he writes in the Studio's Song Maker, sung in the Songbook beside the coded hymns.
import { test } from "node:test";
import assert from "node:assert/strict";
import { loadSongs, withOwn } from "../public/js/songs.js";
import { singableHymns, shelvesFor, buildTrack, TURNS } from "../public/js/songbook.js";

const mine = { id: "song-a", title: "Mine", bpm: 96, seasons: null, own: true, catechism: true, shelf: "echo", lines: [{ n: "do mi", w: "Je- sus", turn: "call" }, { n: "mi do", w: "A- men", turn: "answer" }] };

test("a song with a coded hymn's id takes its place; a new one comes first", () => {
  const got = withOwn([{ id: "a", v: 1 }, { id: "b", v: 1 }], [{ id: "b", v: 2 }, { id: "c", v: 2 }]);
  assert.deepEqual(got, [{ id: "c", v: 2 }, { id: "a", v: 1 }, { id: "b", v: 2 }]);
});

test("once loaded, his songs are in the Songbook's list and on their shelf; a broken one is left out", async () => {
  const before = singableHymns().length;
  await loadSongs(async () => ({ ok: true, json: async () => ({ songs: [mine, { id: "bad" }, { id: "none", lines: [] }] }) }));
  assert.equal(singableHymns().length, before + 1);
  assert.ok(shelvesFor("ordinary").find((s) => s.id === "echo").hymns.some((h) => h.id === "song-a"));
  const tr = buildTrack(singableHymns()[0]);
  assert.deepEqual(tr.turns, ["call", "answer"]);
  assert.ok(TURNS.answer);
});
