// The twelve ushers: each a perk with a catch, a picture, a fixed look; the four newest (Greeter, Sacristan, Choir Member, Hospitality).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { USHERS, usherById, usherOpen, usherItems, usherLook, outfitMap } from "../public/js/ushers.js";
import { OUTFITS } from "../public/js/outfits.js";
import { STAGES, stageById } from "../public/js/stages.js";
import { newGame, tick, tapPew, scoot, current, starsFor, familyPoints, QUICK, STAND_POINTS, seat } from "../public/js/usher.js";
import { charTiles, tileSvg, tilePath } from "../../../tools/char-tiles.mjs";

const hex = /^#[0-9a-f]{6}$/i, NEW = ["greeter", "sacristan", "choir", "hospitality"];
const MARKERS = ["#255359", "#0066ff", "#0b346e", "#cccc99", "#fad689"];
const read = (f) => fs.readFileSync(new URL(f, import.meta.url), "utf8");

test("twelve ushers: each has a fixed look (never a marker color), a picture, and says its perk and its catch", () => {
  assert.equal(USHERS.length, 12);
  assert.deepEqual(USHERS.slice(-4).map((u) => u.id), NEW);
  for (const u of USHERS) {
    for (const k of ["hair", "skin", "eyes"]) { assert.match(u.look[k], hex, `${u.id} ${k}`); assert.ok(!MARKERS.includes(u.look[k].toLowerCase()), `${u.id} ${k} is a marker`); }
    assert.equal(u.img, `img/chars/${u.id}.svg`); assert.ok(u.blurb && u.say && u.cardBg && u.model.length === 4);
  }
  for (const id of NEW) { const u = usherById(id); assert.ok(u.blurb.includes("But") || u.blurb.includes("but"), `${id}: a perk and a catch`); assert.ok(u.say.includes("!")); }
  assert.equal(new Set(USHERS.map((u) => JSON.stringify(u.look))).size, 12, "no two ushers look the same");
});

test("the usher in play is never re-rolled: nave.js dresses him from his fixed look", () => {
  const nave = read("../public/js/nave.js");
  const mk = nave.slice(nave.indexOf("const mkUsher"), nave.indexOf("const lanes = {}"));
  assert.ok(mk.includes("usherLook(who, outfit)") && !mk.includes("randomLook"), "no random hair or skin for the usher");
  assert.deepEqual(usherLook(USHERS[0], OUTFITS[1]).shirt, OUTFITS[1].coat);
  assert.equal(outfitMap(USHERS[0], OUTFITS[0]), undefined, "the classic coat is his own");
  assert.equal(outfitMap(USHERS[0], OUTFITS[2])[USHERS[0].coat.toLowerCase()], OUTFITS[2].coat, "his usher's jacket takes the outfit's coat");
});

test("each new usher opens: Greeter with 3★ on Pascha, the others with a count", () => {
  assert.equal(usherById("greeter").opensAfter, "pascha");
  assert.ok(!usherOpen(usherById("greeter"), (id) => (id === "pascha" ? 2 : 3)) && usherOpen(usherById("greeter"), (id) => (id === "pascha" ? 3 : 0)));
  assert.ok(!usherOpen(usherById("sacristan"), () => 3, { people: 199 }) && usherOpen(usherById("sacristan"), () => 0, { people: 200 }));
  assert.ok(!usherOpen(usherById("choir"), () => 3, { together: 24 }) && usherOpen(usherById("choir"), () => 0, { together: 25 }));
  assert.ok(!usherOpen(usherById("hospitality"), () => 3, { standing: 14 }) && usherOpen(usherById("hospitality"), () => 0, { standing: 15 }));
});

test("Greeter: the Quick bonus lasts 14 seconds, not 8 (and she walks slowly)", () => {
  const seatedAt = (usher, wait) => {
    const g = newGame({ seed: 3, regulars: 0, usher });
    const fam = current(g); fam.size = 2; fam.kinds = ["man", "woman"]; fam.stay = [false, false];
    tick(g, wait); tapPew(g, 4); return tapPew(g, 4);
  };
  assert.equal(QUICK, 8);
  assert.equal(seatedAt({}, 10).quick, false); assert.equal(seatedAt(usherById("greeter"), 10).quick, true); assert.equal(seatedAt(usherById("greeter"), 15).quick, false);
  assert.ok(usherById("greeter").speed < 1);
});

test("Sacristan: pews that fit the family glow in the app, but he can't ask anyone to scoot", () => {
  const u = usherById("sacristan"), g = newGame({ seed: 1, regulars: 0, usher: u });
  assert.equal(u.noScoot, true); assert.equal(u.glow, true);
  tapPew(g, 0); assert.equal(scoot(g, 0, 1).type, "shy");
  const app = read("../public/js/app.js");
  assert.ok(/\.glow/.test(app) && /nave\.hintPews\(ids\)/.test(app) && /longestRun\(p\) >= need/.test(app), "the glow is drawn for the pews with room");
  assert.ok(read("../public/js/nave.js").includes("hintPews"));
});

test("Choir Member: a split family loses half as many points (and she walks slowly)", () => {
  const fam = { size: 4, parts: [{ pew: 0, seats: [0, 1] }, { pew: 6, seats: [0, 1] }] };
  const plain = familyPoints(fam), choir = familyPoints(fam, usherById("choir"));
  assert.equal(plain, 40 - 8 - 3 * 3); assert.equal(choir, Math.round(40 - (8 + 9) / 2));
  assert.ok(choir > plain && choir < 40, "still better to seat a family together");
  assert.equal(familyPoints({ size: 3, parts: [{ pew: 0, seats: [0, 1, 2] }] }, usherById("choir")), 30);
  assert.ok(usherById("choir").speed < 1);
});

test("Hospitality: standing room pays 7 a person instead of 4, but the Quick bonus is only 4 seconds", () => {
  const standing = (n) => ({ size: n, parts: [{ pew: 10, seats: Array.from({ length: n }, (_, i) => i) }] });
  assert.equal(familyPoints(standing(3)), 3 * STAND_POINTS); assert.equal(familyPoints(standing(3), usherById("hospitality")), 21);
  assert.ok(familyPoints(standing(3), usherById("hospitality")) < 30, "a seat still pays more");
  assert.ok(usherById("hospitality").quickWindow < QUICK);
});

// a pretend usher (as usher.test.js): picks the pew with the most room, scooting if allowed, every `every` s
function play(every, { seed, smart = true, stage, usher }) {
  const g = newGame({ seed, stage, usher });
  const run = (p) => { let best = 0, n = 0; for (const s of p.seats) { n = s ? 0 : n + 1; best = Math.max(best, n); } return best; };
  let wait = 0;
  while (!g.over && g.t < 1200) {
    tick(g, 0.1); wait -= 0.1; if (wait > 0) continue; wait = every;
    const fam = current(g); if (!fam) continue;
    const need = fam.size - fam.seated;
    if (g.at === null || g.pews[g.at].seats.every(Boolean)) {
      const room = (p) => (smart ? Math.max(run(p), p.seats.filter((s) => !s || !s.stay).length - p.seats.filter((s) => s && !s.stay).length) : run(p));
      const pews = g.pews.filter((p) => p.seats.some((s) => !s)).sort((a, b) => Math.min(room(b), need) - Math.min(room(a), need) || a.id - b.id);
      if (pews.length) tapPew(g, pews[0].id);
    } else if (smart && run(g.pews[g.at]) < need && g.pews[g.at].seats.filter((s) => !s).length > run(g.pews[g.at]) && scoot(g, g.at, +1).type === "scooted") { /* made room */ }
    else tapPew(g, g.at);
  }
  return g;
}

test("fair: with every new usher, idle is 1 star, a slow one gets 2, a quick and careful one gets 3 on most nights; scores stay close to the usher's", () => {
  for (const id of NEW) {
    const u = usherById(id);
    for (const stage of STAGES) {
      let threes = 0, sum = 0, base = 0;
      for (const seed of [1, 2, 3, 7, 42]) {
        assert.equal(starsFor(play(1e9, { seed, stage, usher: u })), 1, `${id} ${stage.id} idle`);
        assert.ok(starsFor(play(6, { seed, smart: false, stage, usher: u })) >= 2, `${id} ${stage.id} slow, seed ${seed}`);
        const q = play(1.2, { seed, stage, usher: u }); if (starsFor(q) === 3) threes++;
        sum += q.score; base += play(1.2, { seed, stage, usher: USHERS[0] }).score;
      }
      assert.ok(threes >= 3, `${id} ${stage.id}: three stars on ${threes} of 5`);
      assert.ok(sum / base > 0.7 && sum / base < 1.3, `${id} ${stage.id}: ${(sum / base).toFixed(2)}× the Usher's score`);
    }
  }
});

test("two players: each side's usher brings its own new rule", () => {
  const g = newGame({ seed: 5, regulars: 0, players: 2, ushers: { blue: usherById("choir"), red: usherById("hospitality") } });
  const a = current(g, "blue"); a.size = 4; a.kinds = ["man", "woman", "child", "child"]; a.stay = [0, 0, 0, 0].map(() => false);
  tapPew(g, 0, "blue"); g.pews[0].seats = [{}, {}, {}, null, null, null, {}]; const r = tapPew(g, 0, "blue");
  assert.ok(["some", "seated"].includes(r.type));
});

test("usher items: a picture each, locked ones say how to open them", () => {
  const items = usherItems((id) => stageById(id).name);
  assert.equal(items.length, 12); assert.equal(items.filter((i) => i.starter).length, 2);
  for (const i of items) { assert.equal(i.img, `img/chars/${i.id}.svg`); assert.ok(i.blurb && i.say && i.swatch && i.category === "usher"); if (!i.starter) assert.ok(i.goal.text); }
  assert.equal(items.find((i) => i.id === "greeter").goal.text, "Get 3★ in Pascha");
  assert.deepEqual(items.find((i) => i.id === "hospitality").goal, { title: "Meet the Hospitality", text: "Seat 15 people at the back", stat: "standing", target: 15 });
});

test("the ushers' pictures (and the outfits on the man and the woman) match tools/char-tiles.mjs and trip mode saves them", async () => {
  const sw = read("../public/sw.js");
  const tiles = (await charTiles()).filter((t) => t.app === "usher");
  assert.equal(tiles.length, USHERS.length + OUTFITS.length * 2);
  for (const t of tiles) {
    assert.equal(fs.readFileSync(tilePath(t), "utf8"), tileSvg(t), `${t.id}.svg drifted: run node tools/char-tiles.mjs`);
    assert.ok(sw.includes(`"img/chars/${t.id}.svg"`), `${t.id}.svg is not in sw.js ASSETS`);
  }
});

test("home: three cards (usher, church, outfit), no rows of pills; the usher's rule is in his card", () => {
  const app = read("../public/js/app.js"), css = read("../public/css/app.css");
  assert.ok(app.includes('kind: "who"') && app.includes('kind: "where"') && app.includes('kind: "what", tag: "OUTFIT"'));
  assert.ok(/renderUnlockPair\(\{ \.\.\.USHER_DOCK, S, starsById \}, \{ \.\.\.CHURCH_DOCK/.test(app) && /renderUnlockDock\(\{ \.\.\.OUTFIT_DOCK, compact: true, solo: true/.test(app));
  assert.ok(/wireUnlockDock\(app, \{ \.\.\.USHER_DOCK, S, starsById, preview: previewUsher/.test(app));
  assert.doesNotMatch(app + css + read("../public/index.html"), /char-pill|char-dock|char-perk|data-usher=/, "the pill list is gone");
  assert.ok(/renderUnlockDock\(\{ \.\.\.USHER_DOCK, S, starsById, compact: true, solo: true \}\)/.test(app), "the finish screen has the usher card too");
  assert.ok(/playerRows\(\{ \.\.\.USHER_DOCK[^)]*pick: pair0, thing: "usher"/.test(app) && /\{ \.\.\.OUTFIT_DOCK[^}]*pick: pick0, key: "outfit"/.test(app), "Play together: an usher each, one outfit");
});
