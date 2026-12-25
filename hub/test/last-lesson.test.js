// Back on Home, every learning app comes back to the lesson the kid last opened (Shalone, Dec 6: "When I go back home on
// all the learning apps, it doesn't snap to the last lesson I picked"). kit/store.js remembers the lesson (settings.lastLesson
// in the app's own save); kit/today.js showLastLesson (called by mountKeepGoing, which every learning app's Home calls)
// brings its card into view instead of scrolling back to the top.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { TODAY_APPS, lessonCard, showLastLesson } from "../public/js/today.js";

const mem = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i], get length() { return m.size; } }; };

test("the store remembers the last lesson opened from its address, in the app's own save", async () => {
  const ls = mem();
  const listeners = [];
  globalThis.localStorage = ls;
  globalThis.window = { location: { hash: "#/play/g4-run-ons" }, addEventListener: (t, f) => { if (t === "hashchange") listeners.push(f); } };
  try {
    const S = await import("../../kit/store.js?last-lesson");
    S.init("grammar:v1");
    assert.equal(S.settings().lastLesson, "g4-run-ons", "opened straight on a lesson (a reload): remembered");
    assert.equal(listeners.length, 1);
    const go = (h) => { window.location.hash = h; listeners.forEach((f) => f()); };
    go("#/");
    assert.equal(S.settings().lastLesson, "g4-run-ons", "Home keeps it");
    go("#/watch/g5-perfect");
    assert.equal(S.settings().lastLesson, "g5-perfect", "Watch how counts");
    go("#/play/k-clocks/go");
    assert.equal(S.settings().lastLesson, "k-clocks", "Measure and Maps add /go");
    go("#/sense/hundreds");
    assert.equal(S.settings().lastLesson, "hundreds", "Regroup's Number Sense cards");
    go("#/sense"); go("#/grownups"); go("#/mat/2");
    assert.equal(S.settings().lastLesson, "hundreds", "other pages don't change it");
    assert.equal(JSON.parse(ls.getItem("grammar:v1")).settings.lastLesson, "hundreds", "saved with the kid's progress");
    S.init("grammar:v1");
    assert.equal(listeners.length, 1, "a second init adds no second listener");
  } finally {
    delete globalThis.window; delete globalThis.localStorage;
  }
});

// A tiny page: cards with links (or Doubles' data-lesson), each with a top and bottom on the page.
function page(cards, { scrollY = 0, innerHeight = 800, hash = "#/" } = {}) {
  const calls = [];
  const timers = [];
  const win = { scrollY, innerHeight, location: { hash }, setTimeout: (f, ms) => timers.push({ f, ms }), scrollTo: (x, y) => calls.push(["top", x, y]) };
  const el = (o, parent = null) => ({
    ...o, parent,
    classList: { contains: (c) => (o.cls ?? []).includes(c) },
    closest(sel) {
      const want = sel.split(",").map((s) => s.trim().replace(/^\./, ""));
      for (let n = this; n; n = n.parent) if ((n.cls ?? []).some((c) => want.includes(c))) return n;
      return null;
    },
    getBoundingClientRect: () => ({ top: o.top - win.scrollY, bottom: o.bottom - win.scrollY }),
    scrollIntoView: (opt) => calls.push(["card", o.name, opt.block]),
  });
  const all = [];
  for (const c of cards) {
    const card = el({ name: c.name, cls: c.cls ?? ["stage-card"], top: c.top, bottom: c.bottom, lesson: c.lesson });
    all.push(card);
    for (const href of c.links ?? []) all.push(el({ name: `${c.name} link`, cls: c.linkCls ?? ["stage-main"], href, top: c.top, bottom: c.bottom }, card));
  }
  const root = {
    isConnected: true,
    ownerDocument: { defaultView: win },
    querySelector(sel) {
      const m = sel.match(/^\[data-lesson="(.+)"\]$/);
      return m ? all.find((n) => n.lesson === m[1]) ?? null : null;
    },
    querySelectorAll(sel) {
      const m = sel.match(/^a\[href="(.+)"\]$/);
      return m ? all.filter((n) => n.href === m[1]) : [];
    },
  };
  return { root, win, calls, run: () => timers.splice(0).forEach((t) => t.f()), timers };
}
const saved = (app, lastLesson) => { const s = mem(); s.setItem(TODAY_APPS[app].save, JSON.stringify({ settings: { lastLesson } })); return s; };

test("the lesson's card is found by its link, never the Keep going or big Play button", () => {
  const p = page([
    { name: "keep going", cls: ["keep-going"], top: 0, bottom: 60, links: ["#/play/g4-a"], linkCls: ["kg-go"] },
    { name: "hero", cls: ["hero"], top: 60, bottom: 300, links: ["#/play/g4-a"], linkCls: ["play-btn"] },
    { name: "G4 A", top: 1500, bottom: 1640, links: ["#/play/g4-a", "#/watch/g4-a"] },
    { name: "Sense", top: 2000, bottom: 2100, links: ["#/sense/hundreds"] },
    { name: "Doubles card", top: 900, bottom: 1000, lesson: "d-3" },
  ]);
  assert.equal(lessonCard(p.root, "g4-a").name, "G4 A");
  assert.equal(lessonCard(p.root, "hundreds").name, "Sense");
  assert.equal(lessonCard(p.root, "d-3").name, "Doubles card");
  assert.equal(lessonCard(p.root, "gone"), null);
  assert.equal(lessonCard(p.root, 'x"] , *'), null, "odd saved ids are ignored");
});

test("Home brings the last lesson to the middle of the screen when it's further down", () => {
  const p = page([{ name: "G5 Perfect tenses", top: 2400, bottom: 2540, links: ["#/play/g5-perfect"] }]);
  showLastLesson(p.root, "grammar", { store: saved("grammar", "g5-perfect") });
  assert.equal(p.timers[0].ms, 40, "after the router's and the app's own scrolling");
  p.run();
  assert.deepEqual(p.calls, [["card", "G5 Perfect tenses", "center"]]);
});

test("when the lesson shows from the top of the page, Home stays at the top (Keep going shows too)", () => {
  const p = page([{ name: "Grade 1 first", top: 420, bottom: 560, links: ["#/play/g1-caps"] }], { scrollY: 380 });
  showLastLesson(p.root, "grammar", { store: saved("grammar", "g1-caps") });
  p.run();
  assert.deepEqual(p.calls, [["top", 0, 0]]);
});

test("nothing remembered, no card for it, or already gone elsewhere: the app's own jump to the grade stands", () => {
  let p = page([{ name: "a", top: 2000, bottom: 2100, links: ["#/play/a"] }], { scrollY: 1800 });
  showLastLesson(p.root, "spell", { store: mem() });
  assert.equal(p.timers.length, 0);
  p = page([{ name: "a", top: 2000, bottom: 2100, links: ["#/play/a"] }], { scrollY: 1800 });
  showLastLesson(p.root, "spell", { store: saved("spell", "removed-lesson") });
  p.run();
  assert.deepEqual(p.calls, []);
  p = page([{ name: "a", top: 2000, bottom: 2100, links: ["#/play/a"] }]);
  showLastLesson(p.root, "spell", { store: saved("spell", "a") });
  p.win.location.hash = "#/play/a";
  p.run();
  assert.deepEqual(p.calls, [], "they tapped a lesson before the jump");
});

test("every learning app's front page has Keep going, comes back to the topic a lesson was opened from, and jumps to its card", () => {
  for (const app of Object.keys(TODAY_APPS).filter((a) => a !== "watch")) { // (Watch & Sing has its own Home)
    const read = (f) => fs.readFileSync(new URL(`../../apps/${app}/public/js/${f}`, import.meta.url), "utf8");
    assert.match(read("app.js"), /\bfront\((app|appEl), \{/, `${app}: Home is the shared front page`);
    assert.match(read("app.js"), /today: \[todayMod/, `${app}: with Keep going`);
    assert.match(read("kit/front.js"), /mountKeepGoing\(root, o\.id/);
    assert.match(read("kit/front.js"), /if \(from\) showLastLesson\(root, o\.id\)/, `${app}: its topic page has the jump`);
    assert.match(read("kit/today.js"), /showLastLesson\(root, appId, opts\)/, `${app}: its kit copy has the jump`);
  }
});
