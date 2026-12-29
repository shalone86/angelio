// A line with a number in it ("You scored 340.") is said from recorded parts: its words and the parts of its number, all by one person.
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
const store = {}; globalThis.localStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } };
const { setCopies, setLineIndex, setHostLines, speechPieces, lineId, countKeys, numberKeys } = await import("../../kit/tts.js");
const ids = (...keys) => keys.map((k) => lineId(k).slice(5)).join(" ");
beforeEach(() => { delete store["angelio:voice"]; setHostLines(null); setLineIndex(null); });

test("a number's parts are the ones people say, and only the last sounds finished", () => {
  assert.deepEqual(numberKeys(340), ["#+3 hundred", "#40"]);
  assert.deepEqual(numberKeys(1210), ["#+12 hundred", "#10"]); // "twelve hundred ten"
  assert.deepEqual(numberKeys(1100), ["#11 hundred"]);
  assert.deepEqual(numberKeys(9999), ["#+99 hundred", "#99"]);
  assert.deepEqual(numberKeys(12340), ["#+12 thousand", "#+3 hundred", "#40"]);
  assert.deepEqual(numberKeys(1005), ["#+1 thousand", "#5"]);
  assert.deepEqual(numberKeys(2000), ["#2 thousand"]);
  assert.deepEqual(numberKeys(0), ["#0"]);
  assert.deepEqual(numberKeys(26, true), ["#+26"]);
  assert.equal(numberKeys(100000), null);
});
test("a line's parts; no parts for a time, a fraction or a line with no number", () => {
  assert.deepEqual(countKeys("Together you lit 26 candles!"), ["together you lit #", "#+26", "# candles"]);
  assert.deepEqual(countKeys("You scored 1,340."), ["you scored #", "#+13 hundred", "#40"]);
  for (const t of ["Lunch is at 3:15.", "1/4 cup", "It is 2.5 long.", "No number here."]) assert.equal(countKeys(t), null, t);
});
test("one person says the whole line, or the usual voice does", () => {
  const all = ids("you scored #", "#+3 hundred", "#40");
  setCopies({ f: ids("you scored #", "#+3 hundred"), m: all }, "v1");
  assert.deepEqual(speechPieces("You scored 340.").map((p) => p.clip.split("/")[3]), ["m", "m", "m"]);
  assert.deepEqual(speechPieces("You scored 341.").map((p) => p.clip ?? p.text), ["You scored 341."]);
  setCopies({ f: all, m: all }, "v1");
  assert.deepEqual(speechPieces("You scored 340.").map((p) => p.clip.split("/")[3]), ["f", "f", "f"]);
  store["angelio:voice"] = "robot"; assert.equal(speechPieces("You scored 340.")[0].clip, undefined);
});
test("every score the games say has its parts on the list to record", () => {
  const L = JSON.parse(fs.readFileSync(new URL("../../tools/host-voices/lines-counts.json", import.meta.url)));
  for (const t of ["You scored 0.", "You scored 20999.", ...Array.from({ length: 210 }, (_, i) => `You scored ${i * 100 + 7}.`), ...Array.from({ length: 210 }, (_, i) => `You scored ${i * 100}.`), "You scored 85 together.", "Together you scored 1210 and earned 1 star!", "Together you scored 700 and earned 3 stars!", "Blue 14.", "Red 0.", "Together you seated 1 person!", "Together you served 12 dishes!",
    "New Today's Challenge best: 455!", "You kept watch with Jesus for 1 minute and 7 seconds.", "You ushered for 12 minutes and 0 seconds.", "You rang 14 hymns in a row!", "Blue and Red each found all 8 pairs."])
    for (const k of countKeys(t)) assert.ok(L[lineId(k)], `${t} needs "${k}"`);
});
