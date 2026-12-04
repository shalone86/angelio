// Stuck on Fix & Type and friends (stuck.js): the hand and one spoken nudge after a long quiet spell.
import { test } from "node:test";
import assert from "node:assert/strict";
import { watchStuck, stuckLine, untouched, placeholderFor, isFix } from "../public/js/stuck.js";
import { LEVELS } from "../public/js/writing.js";

const tick = (ms) => new Promise((r) => setTimeout(r, ms));

// A pretend hand that records what it would point at.
function fakeHand() {
  const h = { next: null, stopped: false };
  return { h, hand: (next) => { h.next = next; return { stop: () => { h.stopped = true; } }; } };
}

function setup(q, { text = q.prefill ?? "", key = "shift" } = {}) {
  const { h, hand } = fakeHand();
  const state = { text, done: false, paints: 0, said: [] };
  const keyBtn = { name: "key" }, writeBox = { name: "box" };
  const s = watchStuck({
    q, getText: () => state.text, isDone: () => state.done, paint: () => state.paints++, tell: (t) => state.said.push(t),
    keyEl: () => (s?.active && key ? keyBtn : null), writeBox, host: {}, wait: 20, quiet: () => {}, hand,
  });
  return { s, h, state, keyBtn, writeBox };
}

const fixQ = { text: "Fix: my brown dog likes mud", answer: "My brown dog likes mud." };

test("after a quiet spell with nothing typed: the hand points at the glowing key and the voice says it once", async () => {
  const { s, h, state, keyBtn } = setup(fixQ);
  assert.equal(h.next(), null, "no hand before the quiet spell");
  await tick(40);
  assert.equal(s.active, true);
  assert.ok(state.paints >= 1, "the app relights the keys");
  assert.equal(h.next(), keyBtn);
  assert.equal(state.said.length, 1);
  assert.match(state.said[0], /keyboard/);
  assert.match(state.said[0], /glowing key/);
  s.poke(); // a tap or a key: help hides
  assert.equal(s.active, false);
  assert.equal(h.next(), null);
  await tick(40);
  assert.equal(s.active, true, "comes back after the next quiet spell");
  assert.equal(state.said.length, 1, "the voice says it only once");
  s.stop();
  assert.ok(h.stopped);
});

test("stuck halfway: the hand helps, the voice stays quiet", async () => {
  const { s, h, state, keyBtn } = setup(fixQ, { text: "My brown" });
  await tick(40);
  assert.equal(h.next(), keyBtn);
  assert.equal(state.said.length, 0);
  s.stop();
});

test("key hints off: the hand points at the writing box and the line doesn't mention a glowing key", async () => {
  const { s, h, state, writeBox } = setup(fixQ, { key: null });
  await tick(40);
  assert.equal(h.next(), writeBox);
  assert.doesNotMatch(state.said[0], /glowing/);
  s.stop();
});

test("a draft to edit: the hand points at the draft until it's touched", async () => {
  const q = { prefill: "your going to love it", answer: "You're going to love it." };
  const { s, h, state, writeBox } = setup(q, { key: null });
  await tick(40);
  assert.equal(h.next(), writeBox);
  assert.match(state.said[0], /draft/);
  state.text = "you're going to love it";
  assert.equal(h.next(), null, "nothing to point at once the kid is editing");
  s.stop();
});

test("nothing once the card is done", async () => {
  const { s, h, state } = setup(fixQ);
  state.done = true;
  await tick(40);
  assert.equal(s.active, false);
  assert.equal(h.next(), null);
  assert.equal(state.said.length, 0);
  s.stop();
});

test("words: fix cards ask for the fixed sentence, join and stretch cards for a new one", () => {
  assert.ok(untouched("  ", {}));
  assert.ok(!untouched("M", {}));
  assert.ok(untouched("a draft", { prefill: "a draft" }));
  assert.equal(placeholderFor(fixQ), "Type the fixed sentence here…");
  assert.equal(placeholderFor({ text: "Run-on: The bell rang everyone lined up." }), "Type the fixed sentence here…");
  assert.equal(placeholderFor({ base: ["A.", "B."] }), "Type your new sentence here…");
  assert.equal(placeholderFor({ model: "The dog ran." }), "Tap keys or type your sentence here…");
  assert.match(stuckLine(fixQ), /right way/);
  assert.match(stuckLine({ base: ["A.", "B."] }), /one new sentence/);
  assert.match(stuckLine({ text: "Short sentence: The cat slept." }), /new sentence/);
  // Every fix-the-sentence card in the app is recognised as one.
  const fixCards = LEVELS.filter((l) => ["g2-fix-type", "g3-rewrite-runons"].includes(l.id)).flatMap((l) => l.items);
  assert.ok(fixCards.length >= 16);
  for (const it of fixCards) assert.ok(isFix(it), it.text);
});
