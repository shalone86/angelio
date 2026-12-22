import { test } from "node:test";
import assert from "node:assert/strict";
import { KINDS, LINK_BE, LINK_ITEMS, ACTION, ABBREVS, LINKING_WORDS, spell, wrongWays } from "../public/js/more.js";
import { STAGES, makeStage, lessonIntroFor } from "../public/js/grammar.js";
import { readFileSync } from "node:fs";

const ids = STAGES.map((s) => s.id);
const words = (t) => t.toLowerCase().replace(/[^a-z' ]/g, "").split(" ");

test("sentence kinds: at least 14 each, the end mark matches the kind, commands start with an action word", () => {
  const seen = new Set();
  for (const [kind, list] of Object.entries(KINDS)) {
    assert.ok(list.length >= 14, kind);
    for (const { text } of list) {
      assert.ok(!seen.has(text), `repeated: ${text}`); seen.add(text);
      assert.match(text, /^[A-Z]/);
      if (kind === "Asking") assert.match(text, /\?$/, text);
      if (kind === "Exclaiming") assert.match(text, /!$/, text);
      if (kind === "Telling" || kind === "Command") assert.match(text, /\.$/, text);
      assert.doesNotMatch(text, /\b(can|could|would|will) you\b/i, `request-question: ${text}`);
    }
  }
  // a command never starts with a subject, and a telling sentence never starts with an action word
  const commandStarts = KINDS.Command.map((c) => words(c.text)[0]);
  for (const w of commandStarts) assert.ok(!/^(i|we|you|he|she|it|they|the|my|our|a|an)$/.test(w), w);
  for (const t of KINDS.Telling) assert.ok(!commandStarts.includes(words(t.text)[0]), t.text);
});

test("linking verbs, level 1: a form of be with a noun or describing word, no -ing or helping use", () => {
  assert.ok(LINK_BE.length >= 14);
  for (const q of LINK_BE) {
    const w = words(q.text);
    assert.ok(["am", "is", "are", "was", "were"].includes(q.verb), q.text);
    assert.equal(w.filter((x) => LINKING_WORDS.includes(x)).length, 1, q.text);
    assert.ok(!w.some((x) => /ing$/.test(x)), q.text);
    assert.equal(w[w.indexOf(q.verb) + 1 + (["a", "an", "my", "the"].includes(w[w.indexOf(q.verb) + 1]) ? 1 : 0)], q.last, q.text);
    assert.ok(w.includes(q.subject.toLowerCase()), q.text);
    assert.equal(new Set([q.verb, q.subject, q.last]).size, 3, q.text);
  }
});

test("action or linking: linking sentences have one linking verb, action sentences have none and no -ing", () => {
  assert.ok(ACTION.length >= 14 && LINK_ITEMS.length - ACTION.length >= 14);
  for (const q of LINK_ITEMS) {
    const n = words(q.text).filter((x) => LINKING_WORDS.includes(x)).length;
    if (q.answer === "Linking verb") assert.equal(n, 1, q.text); else assert.equal(n, 0, q.text);
    assert.ok(!words(q.text).some((x) => /ing$/.test(x)), q.text);
    assert.doesNotMatch(q.text, /\b(look|looked|looks) at\b/);
    assert.ok(q.hint, q.text);
  }
});

test("short forms: capital + period, one accepted form, spoken as letters, wrong ways are clearly wrong", () => {
  assert.ok(ABBREVS.length >= 14);
  assert.equal(new Set(ABBREVS.map((a) => a.short)).size, ABBREVS.length);
  for (const a of ABBREVS) {
    assert.match(a.short, /^[A-Z][a-z]+\.$/, a.short);
    assert.equal(a.word[0], a.short[0], a.short);
    assert.ok(!/^(St\.|Sept\.|Tue\.|Thu\.)$/.test(a.short), "more than one accepted form");
    assert.match(spell(a.short), /^[A-Z]( [A-Z])+$/);
    const [lower, noDot] = wrongWays(a.short);
    assert.ok(lower !== a.short && noDot !== a.short && lower !== noDot);
  }
});

test("levels: order, cards, five good questions every time", () => {
  const before = (a, b) => assert.ok(ids.indexOf(a) >= 0 && ids.indexOf(a) < ids.indexOf(b), `${a} before ${b}`);
  before("g2-commands-meet", "g2-sentence-kinds"); assert.equal(ids.indexOf("g2-commands-meet") + 1, ids.indexOf("g2-sentence-kinds"));
  before("g2-sentence-kinds", "g2-mix"); before("g2-abbrev-meet", "g2-mix");
  before("g3-subject-verb", "g3-linking-meet"); assert.equal(ids.indexOf("g3-linking-meet") + 1, ids.indexOf("g3-linking-pick")); before("g3-linking-pick", "g3-mix");
  before("g3-abbrev-write", "g3-mix");
  const levels = STAGES.filter((s) => s.mode === "more-pick");
  assert.equal(levels.length, 6);
  for (const s of levels) {
    const card = lessonIntroFor(s);
    assert.ok(card?.voice && card.exampleHtml && card.rule, s.id);
    if (/-meet$/.test(s.id)) assert.match(card.title, /^Meet\b/);
    for (let seed = 1; seed < 120; seed++) {
      const qs = makeStage(s, seed, seed % 3 ? [] : makeStage(s, seed + 1, []).map((q) => q.key));
      assert.equal(qs.length, 5, s.id);
      assert.equal(new Set(qs.map((q) => q.key)).size, 5, `${s.id} repeats in a round`);
      for (const q of qs) {
        assert.equal(q.choices.filter((c) => c === q.answer).length, 1, `${s.id}: ${q.prompt}`);
        assert.ok(q.choices.length >= 2 && q.choices.length <= 4 && new Set(q.choices).size === q.choices.length);
        assert.ok(q.instruction && q.prompt && q.hint && q.spoken && q.speakAll, s.id);
        assert.doesNotMatch(q.speakAll, /\b(Dr|Mr|Mrs)\b\.?/, "short forms are spelled, never read as written");
      }
    }
  }
});

test("each abbreviation level asks the right way round", () => {
  for (let seed = 1; seed < 60; seed++) {
    for (const q of makeStage("g2-abbrev-meet", seed, [])) { const a = ABBREVS.find((x) => x.short === q.prompt); assert.equal(q.answer, a.word); assert.ok(q.choices.every((c) => ABBREVS.some((x) => x.word === c))); }
    for (const q of makeStage("g3-abbrev-write", seed, [])) { const a = ABBREVS.find((x) => x.word === q.prompt); assert.equal(q.answer, a.short); }
  }
});

test("every new file is cached for offline play", () => {
  assert.match(readFileSync(new URL("../public/sw.js", import.meta.url), "utf8"), /js\/more\.js/);
});
