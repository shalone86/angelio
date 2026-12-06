// The Writer's Checklist must not pass nonsense, but must stay kind to young spellers.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { LEVELS, checkFreeWrite } from "../public/js/writing.js";
import { checkRealWords } from "../public/js/writing-check.js";
import { wordKind } from "../public/js/writing-words.js";

const FREE = LEVELS.flatMap((l) => l.items.filter((it) => (it.type ?? l.kind) === "write-free").map((it) => ({ level: l.id, it })));
const item = (id, i) => FREE.filter((f) => f.level === id)[i].it;
const withStarter = (it, s) => (it.starter && !s.startsWith(it.starter) ? `${it.starter} ${s[0].toLowerCase()}${s.slice(1)}` : s);
const keyWords = (rules) => (rules.vividStems ? [rules.vividStems[0]]
  : rules.groups ? rules.groups.map((g) => (Array.isArray(g) ? g : g.words)[0])
  : rules.becauseReason ? ["because"] : []);
const KIND = (msg) => assert.doesNotMatch(msg, /wrong|bad|incorrect|stupid|silly/i, msg);

test("the sentence from Dad's phone no longer passes 'The night was dark.'", () => {
  const night = item("g4-write-vivid", 6);
  assert.match(night.text, /night was dark/);
  const res = checkFreeWrite("The blaj blaj blah blah blap was happy.", night);
  assert.equal(res.ok, false);
  const pill = Object.fromEntries(res.checks.map((c) => [c.id, c.ok]));
  assert.deepEqual(pill, { caps: true, end: true, length: true, words: false, skill: false });
  assert.match(res.msg, /"blaj" two times in a row/);
});

test("every free-writing question (grades 3 to 5) turns down made-up words, fillers and repeats", () => {
  assert.equal(FREE.length, 36);
  assert.deepEqual([...new Set(FREE.map((f) => f.level))],
    ["g3-write-because", "g3-write-sentence", "g4-write-vivid", "g4-edit-summarize", "g5-write-example"]);
  for (const { level, it } of FREE) {
    const kw = keyWords(it.rules);
    const probes = [
      // the topic's own key words, padded out with made-up ones
      ["Blaj", ...kw.flatMap((k) => [k, "zib"]), "fum", "dax", "quom", "wib"].join(" ") + ".",
      "The blaj blaj blah blah blap was happy.",
      `Zorp fum dax ${kw.join(" ")} quom wib gop.`,
      `Blah blah ${kw.join(" ")} and blah blah blah.`,
      `The ${kw.join(" ")} ${kw.join(" ")} is is very very nice.`,
      `${kw.join(" ")} ${kw.join(" ")} ${kw.join(" ")} ${kw.join(" ")} ${kw.join(" ")} ${kw.join(" ")} ${kw.join(" ")} ${kw.join(" ")}.`,
      "Asdf qwerty zxcv lol idk jk.",
    ];
    for (const p of probes) {
      const s = withStarter(it, p);
      const res = checkFreeWrite(s, it);
      assert.equal(res.ok, false, `${level}: passed nonsense: ${s}`);
      assert.ok(res.msg, `${level}: no message for: ${s}`);
      KIND(res.msg);
    }
    // and the sample still passes, with every pill green
    const good = checkFreeWrite(it.sample, it);
    assert.equal(good.ok, true, `${level}: sample failed: ${it.sample} (${good.msg})`);
  }
});

test("misspelled but real kid sentences still pass", () => {
  const cases = [
    ["g4-write-vivid", 6, [
      "I could not see my hand in front of my face.",
      "The moon hid behind the clowds and evrything was black.",
      "There was no stars in the sky and the owls hooted.",
      "We needed a flashlite to find the path to the house.",
      "Shadows creeped across the yard like big black cats.",
      "The streetlights were off and the sky looked like ink.",
      "Not one star twinkled in the inky blak sky.",
      "Leo tripped over a rock because he couldnt see it.",
    ]],
    ["g4-write-vivid", 0, [
      "Sam's teeth were chatering so hard he could'nt talk.",
      "He pulled his scarf over his nose because of the wind.",
    ]],
    ["g4-write-vivid", 1, ["Max ran in circles and licked my face over and over."]],
    ["g4-write-vivid", 2, ["Grandma was making spagetti and the garlic smelled amazing."]],
    ["g4-write-vivid", 3, ["I covered my ears when the lightning cracked."]],
    ["g4-write-vivid", 4, ["His legs felt like jelly and he flopped on the grass."]],
    ["g4-write-vivid", 5, ["My baby brother smiled so big when he saw the puppy."]],
    ["g4-write-vivid", 7, ["I burned my tongue on the first sip of soup."]],
    ["g3-write-because", 0, ["I like winter because we go sleding with my cuzins.", "I like winter because I get to drink hot coco."]],
    ["g3-write-sentence", 0, ["Honeybees are busy making sweet honey."]],
    ["g5-write-example", 0, ["For example, my dog Rex makes me run around the yard every day."]],
  ];
  for (const [id, i, list] of cases) {
    const it = item(id, i);
    for (const s0 of list) {
      const s = withStarter(it, s0);
      const res = checkFreeWrite(s, it);
      assert.equal(res.ok, true, `${id} ${i}: ${s} -> ${res.msg}`);
    }
  }
});

test("Write It Vivid: a long sentence without a showing word must still be about the prompt", () => {
  for (const it of FREE.filter((f) => f.level === "g4-write-vivid").map((f) => f.it)) {
    assert.ok(it.rules.topicStems?.length >= 15, it.text);
    assert.ok(it.rules.topicMsg, it.text);
    assert.doesNotMatch(it.rules.topicMsg, new RegExp(`\\b${it.rules.avoidWord}\\b`, "i"), "the hint mustn't hand them the telling word");
  }
  const night = item("g4-write-vivid", 6);
  const off = checkFreeWrite("My little brother likes to play with his toys.", night);
  assert.equal(off.ok, false);
  assert.equal(off.msg, night.rules.topicMsg);
  assert.equal(checkFreeWrite("I was so scared I could not see anything at all.", night).ok, true);
  const soup = item("g4-write-vivid", 7);
  assert.equal(checkFreeWrite("My cat likes to eat fish every single day.", soup).ok, false);
});

test("each failed check says which one, in kid words", () => {
  const night = item("g4-write-vivid", 6);
  const msg = (s) => checkFreeWrite(s, night).msg;
  assert.match(msg("The the moon hid behind thick clouds."), /"the" two times in a row/);
  assert.match(msg("The blah moon hid behind the clouds."), /"blah" is a filler word/);
  assert.match(msg("The zib fum moon hid behind clouds."), /I don't know the words "zib" and "fum"/);
  assert.match(msg("The moon and the moon and the moon and the moon."), /same words over and over/);
  // one word it doesn't know is let go, so a single bad typo doesn't block a good sentence
  assert.equal(checkRealWords("The moon hid behind thick grabbly clouds.").ok, true);
  // names and stretched words are fine; "Boom! Boom!" and "very very" are on purpose
  assert.equal(checkRealWords("Zelda and Bartek saw the moooon glow.").ok, true);
  assert.equal(checkRealWords("Boom! Boom! The very very loud thunder shook the house.").ok, true);
  assert.equal(checkRealWords("The thunder went boom boom boom all night.").ok, true);
});

test("word kinds: real, a small typo away, filler, or unknown", () => {
  for (const w of ["the", "shadows", "giggled", "happily", "tried", "couldnt", "backyard", "monstrance", "Theotokos", "sooo", "zzzz"]) {
    assert.equal(wordKind(w), "known", w);
  }
  for (const w of ["nite", "blak", "frend", "verry", "chatterd", "teh", "evrything"]) assert.equal(wordKind(w), "close", w);
  for (const w of ["blah", "blahhh", "lol", "asdf", "qwerty"]) assert.equal(wordKind(w), "filler", w);
  for (const w of ["blaj", "blap", "zib", "fum", "dax", "quom", "flimmer", "zxq"]) assert.equal(wordKind(w), "unknown", w);
});

test("the word list is built, kept with its SCOWL notice, and saved for offline use", () => {
  const list = fs.readFileSync(new URL("../public/js/writing-wordlist.js", import.meta.url), "utf8");
  assert.match(list, /Copyright 2000-2018 by Kevin Atkinson/);
  assert.match(list, /Permission to use, copy, modify, distribute and sell/);
  const sw = fs.readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  assert.match(sw, /"js\/writing-words\.js", "js\/writing-wordlist\.js"/);
  // every word in every sample sentence is in the list (the build adds lesson words)
  for (const { it } of FREE) {
    for (const w of it.sample.match(/[A-Za-z']+/g)) {
      const letters = w.replace(/'/g, "");
      if (/^[A-Z]/.test(letters) && wordKind(letters) === "unknown") continue; // a name
      assert.notEqual(wordKind(letters), "unknown", `${letters} in: ${it.sample}`);
    }
  }
});
