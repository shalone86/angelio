// The pointing hand of the Meet lessons (kit/point.js), on a tiny pretend page.
import { test } from "node:test";
import assert from "node:assert/strict";
import { pointTo, handSpot } from "../public/js/kit/point.js";
import { isMeetCard } from "../public/js/kit/lesson.js";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function fakePage() {
  const listeners = {};
  const make = (tag) => {
    const kids = [];
    const cls = new Set();
    const el = {
      tag, hidden: false, isConnected: true, style: {}, textContent: "", attrs: {}, kids,
      classList: { add: (c) => cls.add(c), remove: (c) => cls.delete(c), contains: (c) => cls.has(c), toggle: (c, on) => (on ? cls.add(c) : cls.delete(c)) },
      set className(v) { cls.clear(); String(v).split(/\s+/).filter(Boolean).forEach((c) => cls.add(c)); },
      setAttribute(k, v) { this.attrs[k] = v; },
      append(...c) { kids.push(...c); },
      remove() { this.isConnected = false; },
      set innerHTML(v) { this.finger = { textContent: "👆" }; },
      querySelector() { return this.finger; },
      rect: { left: 100, top: 100, width: 80, height: 40 },
      getBoundingClientRect() { return { ...this.rect, bottom: this.rect.top + this.rect.height, right: this.rect.left + this.rect.width }; },
      contains: () => false,
    };
    return el;
  };
  const doc = {
    body: make("body"), head: make("head"),
    createElement: make,
    getElementById: () => null,
    addEventListener: (t, f) => { (listeners[t] ??= new Set()).add(f); },
    removeEventListener: (t, f) => listeners[t]?.delete(f),
  };
  const win = { document: doc, innerHeight: 800, setTimeout, clearTimeout, requestAnimationFrame: (f) => setTimeout(f, 5), cancelAnimationFrame: clearTimeout };
  const hand = () => doc.body.kids.find((k) => k.classList.contains("pt-hand"));
  const tap = () => listeners.pointerdown?.forEach((f) => f());
  return { win, doc, make, hand, tap, listeners };
}

test("the hand's fingertip sits on the target; near the bottom of the screen it points down from above", () => {
  assert.deepEqual(handSpot({ left: 100, top: 100, width: 80, height: 40 }, 800), { x: 140, y: 124, down: false });
  assert.deepEqual(handSpot({ left: 0, top: 740, width: 200, height: 50 }, 800), { x: 100, y: 760, down: true });
});

test("a card is a Meet lesson's when its title starts with Meet", () => {
  assert.equal(isMeetCard({ title: "Meet sixths and eighths" }), true);
  assert.equal(isMeetCard({ title: "<b>Meet</b> the Keyboard" }), true);
  assert.equal(isMeetCard({ title: "Halves and fourths" }), false);
  assert.equal(isMeetCard({ title: "Meeting friends" }), false);
  assert.equal(isMeetCard(null), false);
});

test("the hand waits for a quiet spell, then points at what to tap; a tap hides it and it comes back for the next thing", async () => {
  const p = fakePage();
  const a = p.make("button"), b = p.make("button");
  let next = a;
  const hand = pointTo(() => next, { win: p.win, wait: 30, quiet: () => {} });
  assert.equal(p.hand().hidden, true, "not straight away");
  await sleep(60);
  assert.equal(hand.target, a);
  assert.equal(p.hand().hidden, false);
  assert.equal(p.hand().style.left, "140px");
  p.tap();
  assert.equal(p.hand().hidden, true, "a tap hides it");
  next = b;
  await sleep(60);
  assert.equal(hand.target, b, "then it points at the next thing");
  hand.stop();
  assert.equal(p.hand().isConnected, false);
  assert.equal(p.listeners.pointerdown.size, 0);
});

test("while the voice is still talking, the hand waits for it to finish", async () => {
  const p = fakePage();
  const a = p.make("button");
  let talking = true;
  setTimeout(() => { talking = false; }, 90);
  const quiet = () => (talking ? sleep(90) : undefined);
  const hand = pointTo(() => a, { win: p.win, wait: 20, quiet });
  await sleep(60);
  assert.equal(hand.target, null, "not while talking");
  await sleep(150);
  assert.equal(hand.target, a);
  hand.stop();
});

test("nothing to tap, a switched-off button, or the lesson gone: no hand", async () => {
  const p = fakePage();
  const off = p.make("button");
  off.disabled = true;
  let next = null;
  const hand = pointTo(() => next, { win: p.win, wait: 10, quiet: () => {} });
  await sleep(40);
  assert.equal(hand.target, null);
  next = off;
  await sleep(40);
  assert.equal(hand.target, null);
  hand.stop();

  const host = p.make("div");
  const h2 = pointTo(() => p.make("button"), { win: p.win, wait: 10, quiet: () => {}, host });
  host.isConnected = false;
  await sleep(40);
  assert.equal(h2.target, null);
  assert.equal(p.doc.body.kids.filter((k) => k.classList.contains("pt-hand") && k.isConnected).length, 0, "it took itself away");
});
