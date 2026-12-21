import { test } from "node:test";
import assert from "node:assert/strict";
import { levelById, makeLevel } from "../public/js/measure.js";

const plain = (h) => String(h).replace(/<[^>]+>/g, "");

test("g4-convert-units teaches both directions (shown and spoken)", () => {
  const l = levelById("g4-convert-units");
  assert.match(plain(l.teach), /Small → big: divide/);
  assert.ok(plain(l.teach).length <= 115, "teach fits the phone's two-line clamp");
  assert.match(l.say, /Small to big, divide/);
  assert.match(plain(l.example), /2,000 mL ÷ 1,000 = 2 L/);
  assert.match(levelById("g4-convert-intro").teach, /Small to big, divide/);
  // and the generator still asks the divide direction
  const qs = [...Array(40).keys()].flatMap((i) => makeLevel(l, i + 1));
  assert.ok(qs.some((q) => /Liters/.test(q.prompt)));
});

test("g4-schedules explains elapsed time before asking for it", () => {
  const l = levelById("g4-schedules");
  assert.match(plain(l.teach), /Elapsed time = how long from start to end/);
  assert.ok(plain(l.teach).length <= 115, "teach fits the phone's two-line clamp");
  assert.match(l.say, /Elapsed time is how long it takes from the start to the end/);
  assert.match(plain(l.example), /1 hr 35 min elapsed/);
});

test("k1-clock-intro only shows o'clock and half past cards (what it asks)", () => {
  const l = levelById("k1-clock-intro");
  assert.ok(l.introCards.length >= 5);
  for (const c of l.introCards) assert.ok([0, 30].includes(c.clock.minute), `${c.id} is :00 or :30`);
  assert.ok(!l.introCards.some((c) => /quarter|:15|:45/i.test(c.name + c.badge + c.say)));
});
