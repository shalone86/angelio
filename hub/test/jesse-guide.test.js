// The Jesse Tree's first-time pointing hand: waits for a quiet spell, points where it's told, hides on any touch.
import { test } from "node:test";
import assert from "node:assert/strict";
import { jesseGuide } from "../public/js/jesse-guide.js";

function fakeWin() {
  const listeners = {};
  const mk = (tag) => {
    const e = { tagName: tag, style: {}, hidden: false, children: [], className: "", _cls: new Set(),
      set innerHTML(v) { this._html = v; }, setAttribute() {}, append(c) { this.children.push(c); },
      querySelector() { return finger; }, remove() { this.removed = true; } };
    e.classList = { toggle: (n, on) => (on ? e._cls.add(n) : e._cls.delete(n)) };
    return e;
  };
  const finger = { textContent: "" };
  const doc = { head: mk("head"), createElement: mk, getElementById: () => null,
    addEventListener: (t, f) => { listeners[t] = f; }, removeEventListener: (t) => { delete listeners[t]; } };
  let ticks = [];
  const win = { document: doc, setInterval: (f) => { ticks.push(f); return ticks.length; }, clearInterval: () => { ticks = []; },
    matchMedia: () => ({ matches: false }) };
  return { win, listeners, finger, step: () => ticks.forEach((f) => f()), get ticking() { return ticks.length; } };
}

test("the hand stays away until the quiet wait has passed, then points at the box", () => {
  const w = fakeWin();
  const stage = { clientWidth: 400, clientHeight: 400, children: [], append(c) { this.children.push(c); } };
  const hand = jesseGuide(stage, () => ({ to: { x: 200, y: 150 } }), { wait: 0, win: w.win });
  w.step();
  assert.equal(hand.shown, "tap");
  assert.equal(hand.el.hidden, false);
  assert.equal(hand.el.style.left, "200px");
  assert.equal(w.finger.textContent, "👆");
});

test("a touch hides it; nothing to point at keeps it hidden; stop() takes it away", () => {
  const w = fakeWin();
  const stage = { clientWidth: 400, clientHeight: 400, children: [], append(c) { this.children.push(c); } };
  let spot = { to: { x: 200, y: 380 } };
  const hand = jesseGuide(stage, () => spot, { wait: 0, win: w.win });
  w.step();
  assert.equal(w.finger.textContent, "👇", "near the bottom it points down");
  w.listeners.pointerdown();
  assert.equal(hand.el.hidden, true);
  spot = null; w.step();
  assert.equal(hand.shown, null);
  hand.stop();
  assert.equal(hand.el.removed, true);
  assert.equal(w.ticking, 0);
});

test("with no window (as in tests), it does nothing", () => {
  const hand = jesseGuide({}, () => ({ to: { x: 1, y: 1 } }), { win: undefined });
  assert.equal(hand.shown, null);
  hand.stop();
});
