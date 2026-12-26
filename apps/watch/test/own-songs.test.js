// The cards of the songs he writes in the Studio's Song Maker, laid over the made hymn cards.
import { test } from "node:test";
import assert from "node:assert/strict";
import { layOver, loadOwnCards } from "../public/js/own-songs.js";

const card = (id, title = id) => ({ id, title, notes: [], seasons: [] });
const shop = (v) => ({ v, getItem() { return this.v ?? null; }, setItem(_, x) { this.v = x; } });

test("new songs come first in their order, the same id takes the old card's place, broken ones are left out", () => {
  const cards = [card("a"), card("b")];
  layOver(cards, [card("x"), card("y"), card("b", "new b"), { id: "bad" }, null]);
  assert.deepEqual(cards.map((c) => c.title), ["x", "y", "a", "new b"]);
});

test("offline, broken or slow: the last cards are used and nothing is thrown", async () => {
  const store = shop();
  await loadOwnCards([], { get: async () => ({ ok: true, json: async () => ({ cards: [card("x")] }) }), store });
  assert.deepEqual((await loadOwnCards([card("a")], { get: async () => { throw new Error("offline"); }, store })).map((c) => c.id), ["x", "a"]);
  assert.deepEqual((await loadOwnCards([], { get: () => new Promise(() => {}), wait: 10, store })).map((c) => c.id), ["x"]);
  assert.deepEqual(await loadOwnCards([], { get: async () => ({ ok: false }), store: shop("not json") }), []);
});
