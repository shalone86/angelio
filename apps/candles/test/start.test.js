import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { darkenForTutorial, TIP_LINES } from "../public/js/start.js";
import { nextStage, pickPlay as pick, neverPlayed, firstVisit, coachFor, spotEl, createCoach, DONE_STARS } from "../public/js/kit/playfirst.js";
import { STAGES, isOpen } from "../public/js/stages.js";
import { newGame, needy } from "../public/js/game.js";

const stars = (o) => (st) => o[st.id] ?? 0;
const pickPlay = ({ starsOf, last }) => pick({ stages: STAGES, isOpen, starsOf, last });
const ids = STAGES.map((s) => s.id); // sunday, liturgy, christmas, pascha, adoration

test("Play: a new kid starts the first stage", () => {
  assert.equal(pickPlay({ starsOf: stars({}), last: undefined }).id, "sunday");
});
test("Play: part way through, the next stage not finished yet (one star isn't finished)", () => {
  assert.equal(pickPlay({ starsOf: stars({ sunday: 1 }), last: "sunday" }).id, "sunday");
  assert.equal(pickPlay({ starsOf: stars({ sunday: DONE_STARS }), last: "sunday" }).id, "liturgy");
  assert.equal(pickPlay({ starsOf: stars({ sunday: 3, liturgy: 2 }), last: "liturgy" }).id, "christmas");
  // a stage that isn't open yet is never picked (Christmas needs two stars on the Liturgy)
  assert.equal(pickPlay({ starsOf: stars({ sunday: 3, liturgy: 1 }), last: "christmas" }).id, "liturgy");
});
test("Play: the chapel opens with Sunday Mass but comes last, so the church year goes first", () => {
  assert.equal(pickPlay({ starsOf: stars({ sunday: 2 }) }).id, "liturgy");
  assert.equal(pickPlay({ starsOf: stars({ sunday: 2, liturgy: 2, christmas: 2, pascha: 2 }) }).id, "adoration");
});
test("Play: when everything is finished, the stage played last (else the first)", () => {
  const all = Object.fromEntries(ids.map((i) => [i, 3]));
  assert.equal(pickPlay({ starsOf: stars(all), last: "pascha" }).id, "pascha");
  assert.equal(pickPlay({ starsOf: stars(all), last: "adoration" }).id, "adoration");
  assert.equal(pickPlay({ starsOf: stars(all) }).id, "sunday");
  assert.equal(pickPlay({ starsOf: stars(all), last: "nonsense" }).id, "sunday");
});
test("the generic pick works for any game's stages", () => {
  const st = [{ id: "a" }, { id: "b" }, { id: "c" }];
  assert.equal(nextStage(st).id, "a");
  assert.equal(nextStage(st, { done: (s) => s.id === "a" }).id, "b");
  assert.equal(nextStage(st, { open: (i) => i < 2, done: () => true, last: "c" }).id, "a"); // the last one played is locked: the first
  assert.equal(nextStage(st, { done: () => true, last: "b" }).id, "b");
});

// a kid's save, as the game keeps it (kit/store.js)
async function storeFor(key, mem = {}) {
  globalThis.localStorage = { getItem: (k) => mem[k] ?? null, setItem: (k, v) => { mem[k] = String(v); } };
  const S = await import(`../public/js/kit/store.js?${key}${Math.random()}`);
  S.init(key, { best: 0 });
  return { S, mem };
}
const stubHand = () => { const log = []; return { log, hand: (next, opts) => { const h = { stopped: false, next, opts, stop() { h.stopped = true; } }; log.push(h); return h; } }; };

test("first-round tips: each shows once per kid, then never again", async () => {
  const { S, mem } = await storeFor("candles:v1");
  const said = [], { log, hand } = stubHand();
  let coach = coachFor(S, (l) => said.push(l), hand);
  const at = () => ({ x: 10, y: 20 });
  assert.equal(coach.tip("light", TIP_LINES.light[0], at), true);
  assert.deepEqual(said, [TIP_LINES.light[0]]);
  assert.equal(coach.active, "light");
  assert.equal(coach.tip("lamp", "x", at), false, "one at a time");
  assert.equal(coach.done("light"), true);
  assert.equal(log[0].stopped, true, "the hand goes away once they've done it");
  assert.equal(coach.active, null);
  assert.equal(coach.tip("light", "again", at), false);
  assert.deepEqual(S.settings().tips, ["light"]);
  assert.equal(coach.tip("lamp", "lamp line", at), true);
  coach.done("lamp");
  // next time the app opens (a fresh coach, the same save): nothing is shown again
  const save = JSON.parse(mem["candles:v1"]);
  assert.deepEqual(save.settings.tips, ["light", "lamp"]);
  const again = (await storeFor("candles:v1", mem)).S;
  const coach2 = coachFor(again, (l) => said.push(l), hand);
  assert.equal(coach2.tip("light", "x", at), false);
  assert.equal(coach2.tip("lamp", "x", at), false);
  assert.equal(coach2.tip("taper", "taper line", at), true); // ideas not seen yet still come
  delete globalThis.localStorage;
});
test("first-round tips are saved per kid (each kid's own save)", async () => {
  const a = await storeFor("candles:v1", {}), b = await storeFor("candles:v1", {});
  coachFor(a.S, () => {}, stubHand().hand).tip("person", "x", () => null);
  a.S.setSetting("tips", ["light", "person"]);
  assert.equal(coachFor(a.S, () => {}, stubHand().hand).tip("light", "x", () => null), false);
  assert.equal(coachFor(b.S, () => {}, stubHand().hand).tip("light", "x", () => null), true);
  delete globalThis.localStorage;
});
test("doing it before the tip comes marks it seen without showing it", () => {
  let list = [];
  const c = createCoach({ seen: () => list, save: (l) => { list = l; }, say: () => {}, hand: () => ({ stop() {} }) });
  assert.equal(c.done("lamp"), true);
  assert.equal(c.tip("lamp", "x", () => null), false);
});
test("the hand aims at a spot on the screen", () => {
  const el = spotEl(() => ({ x: 100, y: 50 }), 60);
  assert.deepEqual([el.getBoundingClientRect().left, el.getBoundingClientRect().top, el.getBoundingClientRect().width], [70, 20, 60]);
  assert.equal(spotEl(() => null).getBoundingClientRect().width, 0, "not known yet: nothing to point at");
});
test("the first round starts with one candle out, so the first tap is obvious", () => {
  const g = newGame({ seed: 7, stage: STAGES[0] });
  assert.equal(needy(g).length, 0);
  const id = darkenForTutorial(g);
  assert.deepEqual(needy(g), [id]);
});

test("#/play with no stage starts the next stage; #/play/<stage> and Today's Challenge are unchanged", () => {
  const src = fs.readFileSync(new URL("../public/js/app.js", import.meta.url), "utf8");
  assert.match(src, /\[\/\^play\(\?:\\\/\(\[a-z\]\+\)\)\?\$\/, viewPlay\]/);
  assert.match(src, /stageId \? stageById\(stageId\) : playStage\(\)/);
  assert.match(src, /if \(!daily && !isOpen\(si, starsOf\)\) \{ location\.hash = "#\/"; return; \}/);
  assert.equal((src.match(/showLesson\(/g) ?? []).length, 0, "no lesson card before a round: the hand teaches");
});
test("the home menu is the stage-card home again (stages, Today's Challenge, Play together, stickers), and a never-played kid skips it once", () => {
  const src = fs.readFileSync(new URL("../public/js/app.js", import.meta.url), "utf8");
  for (const bit of ['class="stages stages-5"', 'class="stage card', 'href="#/play/daily"', "Today's Challenge", "togetherChip()", "stickerBook({ byStars: true })"]) assert.ok(src.includes(bit), bit);
  assert.ok(!src.includes("pf-play") && !src.includes("moreSection"), "the Play-first home is gone");
  assert.match(src, /\[\/\^menu\$\/, \(\) => viewHome\(true\)\]/);
  assert.match(src, /firstVisit\(S, STAGES\)/);
});
test("a kid who never played goes straight in; after a round (or a best score, or Today's Challenge) the menu shows", async () => {
  const { S } = await storeFor("candles:v1");
  assert.equal(neverPlayed(S), true);
  const k = (await import(`../public/js/kit/playfirst.js?fresh${Math.random()}`));
  assert.equal(k.firstVisit(S, STAGES).id, "sunday", "the first, ordinary stage");
  assert.equal(k.firstVisit(S, STAGES), null, "only once per page load: ✕ in the first round shows the menu");
  S.setSetting("lastStage", "sunday"); // starting a round isn't playing one
  assert.equal(neverPlayed(S), true);
  S.finishLevel("rack-sunday", 1);
  assert.equal(neverPlayed(S), false);
  delete globalThis.localStorage;
  for (const set of [(S2) => S2.setSetting("best", 40), (S2) => S2.saveDaily("2026-12-04", 10, 1)]) {
    const { S: S2 } = await storeFor("candles:v1");
    set(S2);
    assert.equal(neverPlayed(S2), false);
    delete globalThis.localStorage;
  }
});
test("remembered choices: the last stage is saved, and Play comes back to it when everything is done", async () => {
  const { S } = await storeFor("candles:v1");
  S.setSetting("lastStage", "christmas");
  const all = Object.fromEntries(ids.map((i) => [i, 3]));
  assert.equal(pickPlay({ starsOf: stars(all), last: S.settings().lastStage }).id, "christmas");
  assert.equal(S.settings().lastStage, "christmas");
  const src = fs.readFileSync(new URL("../public/js/app.js", import.meta.url), "utf8");
  assert.match(src, /S\.setSetting\("lastStage", stage\.id\)/);
  delete globalThis.localStorage;
});
