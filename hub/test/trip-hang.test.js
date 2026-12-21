// Trip mode never hangs: the watchdog and time-box helpers in /js/trip.js.
import { test } from "node:test";
import assert from "node:assert/strict";
import { idleTimer, withTimeout, IDLE_MS, WORKER_MS } from "../public/js/trip.js";

const fakeClock = () => {
  let now = 0, next = 1; const q = new Map();
  return {
    setT: (fn, ms) => { q.set(next, { at: now + ms, fn }); return next++; },
    clearT: (id) => { q.delete(id); },
    advance(ms) { now += ms; for (const [id, t] of [...q]) if (t.at <= now) { q.delete(id); t.fn(); } },
  };
};

test("the watchdog fires after a quiet minute, and bytes arriving keep it quiet", () => {
  const c = fakeClock(); let fired = 0;
  const dog = idleTimer(IDLE_MS, () => fired++, c);
  c.advance(IDLE_MS - 1); dog.poke(); c.advance(IDLE_MS - 1); dog.poke(); // a slow big video that keeps sending: fine
  assert.equal(fired, 0); assert.equal(dog.stalled, false);
  c.advance(IDLE_MS);
  assert.equal(fired, 1); assert.equal(dog.stalled, true);
  c.advance(IDLE_MS * 3); assert.equal(fired, 1); // once
});

test("a finished file stops its watchdog", () => {
  const c = fakeClock(); let fired = 0;
  const dog = idleTimer(1000, () => fired++, c);
  dog.stop(); c.advance(5000); dog.poke(); c.advance(5000);
  assert.equal(fired, 0); assert.equal(dog.stalled, false);
});

test("withTimeout passes a result through, passes an error through, and gives up on a stall", async () => {
  const c = fakeClock();
  assert.equal(await withTimeout(Promise.resolve(7), WORKER_MS, "x", c), 7);
  await assert.rejects(withTimeout(Promise.reject(new Error("boom")), WORKER_MS, "x", c), /boom/);
  const stuck = withTimeout(new Promise(() => {}), WORKER_MS, "Games couldn't save", c);
  c.advance(WORKER_MS);
  await assert.rejects(stuck, /Games couldn't save/);
});
