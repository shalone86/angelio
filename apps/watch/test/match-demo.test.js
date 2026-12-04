// The first match question's example (match-demo.js), on a tiny pretend page.
import { test } from "node:test";
import assert from "node:assert/strict";
import { showMatchExample } from "../public/js/match-demo.js";

function fakePage() {
  const listeners = {};
  const make = (tag) => {
    const kids = [], cls = new Set();
    return {
      tag, hidden: false, isConnected: true, style: {}, textContent: "", kids, cls,
      classList: { add: (...c) => c.forEach((x) => cls.add(x)), remove: (...c) => c.forEach((x) => cls.delete(x)), contains: (c) => cls.has(c), toggle: (c, on) => (on ? cls.add(c) : cls.delete(c)) },
      set className(v) { cls.clear(); String(v).split(/\s+/).filter(Boolean).forEach((c) => cls.add(c)); },
      setAttribute() {}, append(...c) { kids.push(...c); }, remove() { this.isConnected = false; },
      set innerHTML(v) { this.finger = { textContent: "👆" }; }, querySelector() { return this.finger; },
      getBoundingClientRect: () => ({ left: 100, top: 100, width: 80, height: 40, bottom: 140, right: 180 }), contains: () => false,
    };
  };
  const doc = {
    body: make("body"), head: make("head"), createElement: make, getElementById: () => null,
    addEventListener: (t, f) => { (listeners[t] ??= new Set()).add(f); },
    removeEventListener: (t, f) => listeners[t]?.delete(f),
  };
  const win = { document: doc, innerHeight: 800, setTimeout, clearTimeout, requestAnimationFrame: (f) => setTimeout(f, 5), cancelAnimationFrame: clearTimeout };
  return { win, doc, make, tap: () => listeners.pointerdown?.forEach((f) => f()), listeners };
}

test("the example joins one pair with the hand, then puts everything back for the child", async () => {
  const p = fakePage(), box = p.make("div"), l = p.make("button"), r = p.make("button");
  const seen = [], sfx = { select: () => seen.push("select"), right: () => seen.push("right") };
  const run = showMatchExample(box, l, r, { win: p.win, quiet: () => {}, pace: 0.05, sfx });
  await new Promise((res) => setTimeout(res, 40));
  assert.ok(box.cls.has("match-demo"), "cards can't be tapped while it shows");
  const hand = p.doc.body.kids.find((k) => k.cls.has("pt-hand"));
  assert.ok(hand && !hand.hidden, "the pointing hand shows");
  let joined = false;
  for (let i = 0; i < 60 && !joined; i++) { await new Promise((res) => setTimeout(res, 5)); joined = l.cls.has("matched") && r.cls.has("matched"); }
  assert.ok(joined, "the pair joins");
  await run;
  assert.deepEqual(seen, ["select", "right"]);
  for (const x of [l, r, box]) assert.deepEqual([...x.cls], [], "all back as it was");
  assert.equal(hand.isConnected, false, "the hand is gone");
  assert.equal(p.listeners.pointerdown.size, 0);
});

test("a tap skips the example straight away", async () => {
  const p = fakePage(), box = p.make("div"), l = p.make("button"), r = p.make("button");
  const t0 = Date.now();
  const run = showMatchExample(box, l, r, { win: p.win, quiet: () => {}, pace: 1 });
  await new Promise((res) => setTimeout(res, 30));
  p.tap();
  await run;
  assert.ok(Date.now() - t0 < 500);
  for (const x of [l, r, box]) assert.deepEqual([...x.cls], []);
});

test("nothing happens if the question is gone before the voice finishes", async () => {
  const p = fakePage(), box = p.make("div"), l = p.make("button"), r = p.make("button");
  box.isConnected = false;
  await showMatchExample(box, l, r, { win: p.win, quiet: () => {} });
  assert.equal(p.doc.body.kids.length, 0);
});
