// Mom's and Dad's recordings of the words and sentences, tried before the server voice.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { saidUrls, saidId, saidKey, setSaid, splitSentences } from "../public/js/said.js";
import { HOST_LINES } from "../public/js/host-lines.js";
const id = (t) => saidId(saidKey(t));

test("a word or a whole reading in one person's voice, or none of it", () => {
  setSaid({ f: `${id("ship")} ${id("Sit down.")} ${id("Thank you!")}`, m: `${id("ship")} ${id("sheep")}` });
  assert.match(saidUrls("Ship.")[0], /^said\/f\/line-\w+\.m4a\?v=/);
  assert.match(saidUrls("ship", "m")[0], /^said\/m\//);
  assert.match(saidUrls("sheep")[0], /^said\/m\//);
  assert.equal(saidUrls("Sit down. Thank you!").length, 2);
  assert.equal(saidUrls("Sit down. Sheep."), null, "never two voices in one reading");
  assert.equal(saidUrls("ship", "robot"), null);
  assert.equal(saidUrls("chip"), null);
  assert.equal(saidUrls(""), null);
});
test("sounds and lone letters are never on the list to record", () => {
  const L = JSON.parse(fs.readFileSync(new URL("../../../tools/host-voices/lines-articulate.json", import.meta.url)));
  for (const t of [...Object.values(L.words), ...Object.values(L.sentences)]) assert.ok(!/[/ʃθðŋəæ]/.test(t) && !/^[b-hj-z]$/i.test(t), t);
});
test("a tip with a single sound in it leaves that sound to a real recording", () => {
  const T = JSON.parse(fs.readFileSync(new URL("../../../tools/host-voices/lines-tips.json", import.meta.url)));
  for (const [key, t] of Object.entries(T)) {
    assert.equal(key, `line-${id(t.text)}`);
    const spoken = t.say.replace(/\{\w+\}/g, " ");
    assert.ok(!/[/{}ʃθðŋəæ]/.test(spoken) && !/(^|\s)[b-hj-z](?=[\s.,!?]|$)/i.test(spoken), t.say);
    assert.equal(splitSentences(t.text).length, 1, t.text);
  }
});
test("every recording on the list is there", () => {
  for (const [who, ids] of Object.entries(HOST_LINES)) for (const x of ids.split(" ")) assert.ok(fs.existsSync(new URL(`../public/said/${who}/line-${x}.m4a`, import.meta.url)), `${who} ${x}`);
});
test("sentences are split without losing words", () => assert.deepEqual(splitSentences("One. Two! Three"), ["One.", "Two!", "Three"]));
