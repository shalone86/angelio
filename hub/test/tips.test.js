// Tips for grown-ups (js/tips.js) and the home page's "Did you know?" card (js/did-you-know.js).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { takeTip, closeTip, tipDone, tipHtml, TIP_TIMES, TIP_KEY } from "../public/js/tips.js";
import { FACTS, nextFact, factHtml, DYK_KEY } from "../public/js/did-you-know.js";

const mem = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; };

test("a tip shows a few times, then it's gone", () => {
  const s = mem();
  const seen = Array.from({ length: TIP_TIMES + 3 }, () => takeTip(s, "a"));
  assert.deepEqual(seen, [...Array(TIP_TIMES).fill(true), false, false, false]);
  assert.ok(tipDone(s, "a"));
  assert.equal(takeTip(s, "b"), true, "each tip counts on its own");
});

test("after: 1 waits for the second visit", () => {
  const s = mem();
  assert.deepEqual([1, 2, 3, 4, 5].map(() => takeTip(s, "q", { after: 1, times: 3 })), [false, true, true, true, false]);
});

test("✕ closes a tip for good; bad saved data doesn't break anything", () => {
  const s = mem();
  assert.ok(takeTip(s, "a"));
  closeTip(s, "a");
  assert.equal(takeTip(s, "a"), false);
  assert.ok(tipDone(s, "a"));
  s.setItem(TIP_KEY, "{not json");
  assert.equal(takeTip(s, "a"), true);
  assert.equal(takeTip(null, "a"), false, "no storage: no tip (it could never go away)");
});

test("a tip has a ✕ and its id", () => {
  const h = tipHtml("today-builder", "Hi");
  assert.match(h, /data-tip="today-builder"/);
  assert.match(h, /data-tip-close/);
});

test("Did you know? is a different fact each visit, round and round", () => {
  const s = mem();
  const ids = Array.from({ length: FACTS.length + 1 }, () => nextFact(s).id);
  assert.equal(new Set(ids.slice(0, FACTS.length)).size, FACTS.length, "every fact once before any repeats");
  assert.equal(ids[FACTS.length], ids[0]);
  s.setItem(DYK_KEY, "garbage");
  assert.equal(nextFact(s).id, FACTS[0].id);
  assert.ok(nextFact(null), "no storage still gives a fact");
});

test("every fact is one short sentence, with a working link or the Skill Search button", () => {
  assert.equal(new Set(FACTS.map((f) => f.id)).size, FACTS.length);
  for (const f of FACTS) {
    assert.ok(f.text.length <= 130, `${f.id} is short`);
    assert.ok(f.go && f.em, f.id);
    const h = factHtml(f);
    assert.match(h, /Did you know\?/);
    if (f.skill) { assert.match(h, /data-skill-open/); continue; }
    const page = f.href.split("#")[0];
    const file = page === "/watch/" ? "../../apps/watch/public/index.html" : `../public${page}index.html`;
    assert.ok(fs.existsSync(new URL(file, import.meta.url)), `${f.id}: ${f.href} is a real page`);
  }
});

test("the home page has the card at the top of For grown-ups, and Today's Lesson uses the tips", () => {
  const home = fs.readFileSync(new URL("../public/index.html", import.meta.url), "utf8");
  assert.match(home, /id="grownups"[^\n]*\n\s*<aside class="dyk" id="dyk"/);
  const today = fs.readFileSync(new URL("../public/today/today-page.js", import.meta.url), "utf8");
  for (const id of ["today-builder", "today-moved-up"]) assert.match(today, new RegExp(`takeTip\\(store, "${id}"`));
});
