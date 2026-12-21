import { test } from "node:test";
import assert from "node:assert/strict";
import { BANKS, MARK_IDS, MARKS, spotOf, PILCROW, markSvg } from "../public/js/proof.js";
import { STAGES, makeStage, lessonIntroFor } from "../public/js/grammar.js";

const all = MARK_IDS.flatMap((m) => BANKS[m]);

test("each mark has at least 12 sentences, none repeated", () => {
  for (const m of MARK_IDS) assert.ok(BANKS[m].length >= 12, `${m}: ${BANKS[m].length}`);
  assert.equal(new Set(all.map((i) => i.broken)).size, all.length);
});

test("every sentence has exactly one mistake of its mark, and the fix is a correct sentence", () => {
  for (const item of all) {
    const d = spotOf(item);
    assert.ok(d, `${item.mark}: ${item.broken}`);
    assert.ok(d.spots.length >= 1);
    const words = item.fixed.split(" ").filter((w) => w !== PILCROW);
    if (item.mark === "comma" && /^(Dear|Love)/.test(item.fixed)) continue; // greetings and closings have no end mark
    assert.match(words[0], /^[A-Z]/, item.fixed);
    assert.match(item.fixed, /[.?!]$/, item.fixed);
    // the broken text is right apart from the one mistake: it starts with a capital and ends with a mark, unless that is the mistake
    if (item.mark !== "capital") assert.match(item.broken.split(" ")[0], /^[A-Z]/, item.broken);
    if (item.mark !== "period") assert.match(item.broken, /[.?!]$/, item.broken);
    assert.doesNotMatch(item.broken + item.fixed, /  |undefined/);
  }
});

test("misspellings are not words that appear in any fixed sentence; delete means a repeated word", () => {
  const real = new Set(all.flatMap((i) => i.fixed.toLowerCase().replace(/[^a-z' ]/g, "").split(" ")));
  for (const item of BANKS.spell) { const w = spotOf(item).words[+spotOf(item).spots[0].slice(1)].toLowerCase().replace(/[^a-z]/g, ""); assert.ok(!real.has(w), w); }
  for (const item of BANKS.delete) { const d = spotOf(item); assert.ok(d.spots.length >= 2); const w = d.words; const i = +d.spots[0].slice(1); assert.equal(w[i], w[i + 1]); }
});

test("a missing word is only fixable in one space; a new paragraph splits two and two sentences", () => {
  for (const item of BANKS.insert) assert.equal(spotOf(item).spots.length, 1);
  for (const item of BANKS.paragraph) {
    const [first, second] = item.fixed.split(PILCROW).map((s) => s.trim().split(/(?<=[.!?]) /));
    assert.equal(first.length, 2, item.fixed);
    assert.equal(second.length, 2, item.fixed);
  }
});

test("every mark has a drawing and a name", () => {
  for (const id of MARK_IDS) { assert.match(markSvg(id), /<svg[\s\S]*<\/svg>/); assert.ok(MARKS[id].name && MARKS[id].does && MARKS[id].say); }
});

test("levels: order, cards, and five good questions every time", () => {
  const ids = STAGES.map((s) => s.id);
  assert.ok(ids.indexOf("g2-proof-meet") + 1 === ids.indexOf("g2-proof-mark") && ids.indexOf("g2-proof-mark") < ids.indexOf("g2-mix"));
  assert.ok(ids.indexOf("g3-commas-intro") < ids.indexOf("g3-proof-meet"));
  assert.ok(ids.indexOf("g3-proof-meet") + 1 === ids.indexOf("g3-proof-mark") && ids.indexOf("g3-proof-mark") + 1 === ids.indexOf("g3-proof-mix"));
  assert.ok(ids.indexOf("g3-proof-mix") < ids.indexOf("g3-mix"));
  const levels = STAGES.filter((s) => /^proof-/.test(s.mode));
  assert.equal(levels.length, 5);
  for (const s of levels) {
    assert.ok(lessonIntroFor(s)?.voice && lessonIntroFor(s).exampleHtml, s.id);
    if (/-meet$/.test(s.id)) assert.match(lessonIntroFor(s).title, /^Meet\b/);
    for (let seed = 1; seed < 80; seed++) {
      const qs = makeStage(s, seed, []);
      assert.equal(qs.length, 5, s.id);
      for (const q of qs) {
        assert.ok(q.choices.includes(q.answer) && q.instruction && q.hint && q.spoken && q.speakAll, s.id);
        assert.ok(new Set(q.choices).size === q.choices.length);
        if (q.mode === "proof") { assert.equal(q.choices.length, 4); assert.ok(s.marks.includes(q.answer)); }
        else assert.ok(q.choices.length === 3);
      }
      if (s.mode === "proof-mark") assert.ok(new Set(qs.map((q) => q.key)).size === 5);
    }
  }
});
