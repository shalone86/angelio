// Dec 2026: a kid sat through a coins Quick Lesson over and over and never got to the practice, because the animated
// walkthrough looped like a GIF. Now it plays each scene once, stops on the last one, and waits for the kid.
// These run the real player (watch.js) on a pretend page with a pretend clock.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const mem = {};
globalThis.localStorage ??= { getItem: (k) => mem[k] ?? null, setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; } };
const S = await import("../public/js/kit/store.js");
S.setSetting("readAloud", false); // no voice: the steps go by the clock alone
const { mountAnimatedDemo, levelScenes } = await import("../public/js/watch.js");
const { levelById, LEVELS } = await import("../public/js/measure.js");

// A pretend element: enough for the player to draw into.
function fakeEl() {
  return {
    innerHTML: "", textContent: "", style: {}, hidden: false, isConnected: true, clientWidth: 320, clientHeight: 220, onclick: null,
    setAttribute() {}, appendChild() {}, remove() {},
    getBoundingClientRect: () => ({ left: 0, top: 0, right: 320, bottom: 220, width: 320, height: 220 }),
    querySelector: () => null, querySelectorAll: () => [],
  };
}
globalThis.document ??= { createElement: () => fakeEl() }; // the tap ripple
function fakeContainer() {
  const parts = new Map();
  const box = fakeEl();
  box.querySelector = (sel) => { if (!parts.has(sel)) parts.set(sel, fakeEl()); return parts.get(sel); };
  return box;
}
// A pretend clock: run the player's animation frames 50 ms apart.
function clock() {
  let queue = [], now = 0;
  globalThis.requestAnimationFrame = (fn) => { queue.push(fn); return queue.length; };
  globalThis.cancelAnimationFrame = () => {};
  return (ms) => {
    for (const end = now + ms; now < end;) {
      now += 50;
      const run = queue; queue = [];
      for (const fn of run) fn(now);
    }
  };
}

const coinLessons = ["k1-coins-count", "g2-coins-dollar"];

test("the coins Quick Lessons play every scene once, stop, and wait (no loop)", () => {
  for (const id of coinLessons) {
    const level = levelById(id);
    const tick = clock();
    const done = [], ended = [];
    const box = fakeContainer();
    const stopDemo = mountAnimatedDemo(box, level, { autoplay: true, compact: true, onSceneDone: (k) => done.push(k), onDone: () => ended.push(1) });
    tick(30 * 60 * 1000); // half an hour of nobody pressing anything
    const keys = levelScenes(level).map((s) => s.key);
    assert.ok(keys.length >= 1, `${id} has a walkthrough`);
    assert.deepEqual(done, keys, `${id}: each scene once, in order, and no more`);
    assert.equal(ended.length, 1, `${id}: onDone once`);
    assert.equal(box.querySelector("[data-pp]").hidden, true, `${id}: nothing left to pause`);
    stopDemo();
  }
});

test("every level's walkthrough stops at the end, before practice and on a Watch how card", () => {
  for (const level of LEVELS) {
    const keys = levelScenes(level).map((s) => s.key);
    if (!keys.length) continue;
    for (const only of [null, keys.at(-1)]) {
      const tick = clock();
      const done = [];
      let ended = 0;
      const stopDemo = mountAnimatedDemo(fakeContainer(), level, { autoplay: true, only, onSceneDone: (k) => done.push(k), onDone: () => ended++ });
      tick(15 * 60 * 1000);
      assert.deepEqual(done, only ? [only] : keys, `${level.id}${only ? ` (${only})` : ""} plays once`);
      assert.equal(ended, 1, `${level.id}: stops`);
      stopDemo();
    }
  }
});

test("Replay after the end plays the whole walkthrough once more, then stops again", () => {
  const level = levelById("g2-coins-dollar");
  const tick = clock();
  const done = [];
  let ended = 0;
  const box = fakeContainer();
  const stopDemo = mountAnimatedDemo(box, level, { autoplay: true, onSceneDone: (k) => done.push(k), onDone: () => ended++ });
  tick(10 * 60 * 1000);
  box.querySelector("[data-replay]").onclick();
  assert.equal(box.querySelector("[data-pp]").hidden, false, "Pause is back while it plays");
  tick(10 * 60 * 1000);
  const keys = levelScenes(level).map((s) => s.key);
  assert.deepEqual(done, [...keys, ...keys]);
  assert.equal(ended, 2);
  stopDemo();
});

test("the Quick Lesson and Watch how cards point the hand at their button once the walkthrough ends", () => {
  const app = fs.readFileSync(new URL("../public/js/app.js", import.meta.url), "utf8");
  const body = (name) => app.slice(app.indexOf(`function ${name}(`), app.indexOf("\n}\n", app.indexOf(`function ${name}(`)));
  assert.match(body("showAnimatedLesson"), /onDone: \(\) => \{ hand \?\?= pointTo\(\(\) => dock\.querySelector\("\[data-go\]"\)/);
  assert.match(body("showAnimatedLesson"), /hand\?\.stop\(\);/);
  assert.match(body("showWatchHow"), /onDone: \(\) => \{ hand \?\?= pointTo\(\(\) => dock\.querySelector\("\[data-got\]"\)/);
  assert.match(body("showWatchHow"), /hand\?\.stop\(\);/);
  const css = fs.readFileSync(new URL("../public/css/app.css", import.meta.url), "utf8");
  assert.match(css, /\.demo-controls \.btn\[hidden\] \{ display: none; \}/, ".btn's display can't show a hidden Pause");
});
