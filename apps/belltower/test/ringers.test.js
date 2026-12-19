// The twelve ringers: each a strength with a catch, a picture, a rule said aloud; the four newest (Gregory, Romanos, Agatha, David).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { RINGERS, ringerById, ringerOpen, ringerItems } from "../public/js/ringers.js";
import { FLOORS, planRun, seeded, floorById } from "../public/js/floors.js";
import { newScore, newHymn, addPar, hit, miss, grace, amen, multFor, buildChart, melodyNotes, starsFor, HOME, FEAST_SECONDS, FEAST_AT, POINTS } from "../public/js/ring.js";
import { pairSide, pairPlan } from "../public/js/pair.js";
import { charTiles, tileSvg, tilePath } from "../../../tools/char-tiles.mjs";

const hex = /^#[0-9a-f]{6}$/i;
const NEW = ["gregory", "romanos", "agatha", "david"];

test("twelve ringers: two start open, each new one has a rule, a say and a fixed look", () => {
  assert.equal(RINGERS.length, 12);
  for (const id of NEW) {
    const r = ringerById(id);
    assert.equal(r.id, id);
    assert.ok(r.blurb.includes("but") && r.say.includes("!"), `${id}: a strength and a catch, said aloud`);
    for (const k of ["hair", "skin", "eyes", "shirt"]) assert.match(r.look[k], hex, `${id} ${k}`);
    assert.notEqual(r.look.hair.toLowerCase(), "#255359", `${id} keeps no marker hair`);
    assert.ok(r.fallbacks.length && r.slug && r.cardBg);
  }
  assert.deepEqual(RINGERS.filter((r) => r.opens).slice(-4).map((r) => r.opens.floor ?? `amens:${r.opens.amens}`), ["carillon", "medley", "change", "amens:8"]);
});

test("St. Gregory: every hymn goes slower, and there are no golden grace notes", () => {
  const g = ringerById("gregory"), guido = floorById("guido");
  const base = planRun(guido, { rand: seeded(3), ringer: RINGERS[0] }), chant = planRun(guido, { rand: seeded(3), ringer: g });
  assert.ok(chant.parts[0].speed < base.parts[0].speed);
  for (const f of FLOORS.filter((f) => !f.endless)) for (const p of planRun(f, { rand: seeded(5), ringer: g, tags: ["ordinary"] }).parts) assert.ok(!p.grace, `${f.name}: no grace notes`);
  assert.ok(planRun(floorById("carillon"), { rand: seeded(5), ringer: RINGERS[0] }).parts.some((p) => p.grace), "others still get them");
  const chart = buildChart(chant.parts.find((p) => p.notes).notes, { bpm: 90, lead: 2, grace: chant.parts.find((p) => p.notes).grace });
  assert.ok(chart.notes.every((n) => !n.grace));
});

test("St. Romanos: going home pays four times, with stricter bells", () => {
  const r = ringerById("romanos"), st = newScore(r), plain = newScore(RINGERS[0]);
  for (const s of [st, plain]) hit(s, "perfect", 0, 6);
  assert.equal(hit(st, "perfect", 1, 7).points, POINTS.perfect + HOME * 4);
  assert.equal(hit(plain, "perfect", 1, 7).points, POINTS.perfect + HOME);
  assert.ok(r.widen < 1, "a catch: narrower windows");
});

test("St. Agatha: the Feast Peal comes after 10 bells but lasts 5 seconds", () => {
  const a = ringerById("agatha"), st = newScore(a);
  let r;
  for (let i = 1; i <= 10; i++) r = hit(st, "perfect", i * 0.5, 2);
  assert.ok(r.feastStarted && st.feasts === 1);
  assert.equal(st.feastUntil, 5 + 5);
  const plain = newScore(RINGERS[0]);
  for (let i = 1; i <= FEAST_AT; i++) hit(plain, "perfect", i * 0.5, 2);
  assert.equal(plain.feastUntil, FEAST_AT * 0.5 + FEAST_SECONDS);
});

test("King David: streaks climb every 3 bells up to ×5, and the Feast Peal needs 32", () => {
  const d = ringerById("david");
  assert.deepEqual([0, 2, 3, 6, 9, 12, 40].map((s) => multFor(s, d.maxMult, d.multStep)), [1, 1, 2, 3, 4, 5, 5]);
  const st = newScore(d);
  for (let i = 1; i < 32; i++) hit(st, "perfect", i * 0.3, 2);
  assert.equal(st.feasts, 0);
  hit(st, "perfect", 10, 2);
  assert.equal(st.feasts, 1);
});

// the same perfect round the way play.js rings it (as ring.test.js plays it), to see the strength and the catch even out
function perfectScore(floor, ringer) {
  const run = planRun(floor, { rand: seeded(7), ringer, tags: ["ordinary"] });
  const st = newScore(ringer);
  let clock = 0;
  for (const part of run.parts) {
    if (part.kind === "demo") { clock += part.notes.reduce((s, n) => s + n.beats, 0) * 60 / part.bpm; continue; }
    if (part.kind === "follow") { for (const ph of part.phrases) { clock += ph.reduce((s, n) => s + n.beats, 0) * 60 / part.bpm + 1; addPar(st, ph.length); for (const n of ph) { clock += 0.45; hit(st, "perfect", clock, n.d); } } continue; }
    if (part.hymn) newHymn(st);
    const chart = buildChart(part.notes, { bpm: part.bpm, speed: part.speed ?? 1, lead: 4, grace: part.kind === "hold" ? null : part.grace, hideLast: !!(part.endsHymn && part.hymn) });
    addPar(st, melodyNotes(chart).length);
    for (const n of chart.notes) { if (n.grace) grace(st); else { hit(st, "perfect", clock + n.t, n.d); if (n.hidden) amen(st); } }
    clock += chart.end + 2;
  }
  return st;
}

test("fair: a perfect round scores within a third of the Brother's with any new ringer, and stars never depend on the ringer", () => {
  for (const f of FLOORS.filter((f) => !f.endless)) {
    const base = perfectScore(f, RINGERS[0]);
    for (const id of NEW) {
      const st = perfectScore(f, ringerById(id)), ratio = st.score / base.score;
      assert.ok(ratio > 0.66 && ratio < 1.55, `${f.name} with ${id}: ${ratio.toFixed(2)}× the Brother's score`);
      assert.equal(starsFor(st), 3, `${f.name} with ${id}`);
    }
  }
});

test("the new rules work for two: each side keeps its ringer's own", () => {
  for (const id of NEW) {
    const p = pairSide(ringerById(id));
    for (const k of ["noGrace", "homeScale", "feastSeconds", "multStep"]) if (ringerById(id)[k] !== undefined) assert.equal(p[k], ringerById(id)[k]);
  }
  assert.ok(planRun(floorById("carillon"), { rand: seeded(1), ringer: pairPlan({ blue: ringerById("gregory"), red: ringerById("gregory") }), two: true }).parts.every((p) => !p.grace));
});

test("ringer items: a picture each, locked ones say how to open them; David counts Amens", () => {
  const items = ringerItems((id) => floorById(id).name);
  assert.equal(items.length, 12);
  assert.equal(items.filter((i) => i.starter).length, 2);
  for (const i of items) { assert.equal(i.img, `img/chars/${i.id}.svg`); assert.ok(i.blurb && i.say && i.swatch && i.category === "ringer"); if (!i.starter) assert.ok(i.goal.text); }
  assert.equal(items.find((i) => i.id === "gregory").goal.text, "Get 3★ in The Carillon");
  assert.deepEqual(items.find((i) => i.id === "david").goal, { title: "Meet King David", text: "Ring 8 Amens", stat: "amens", target: 8 });
});

test("the ringers' pictures match tools/char-tiles.mjs and trip mode saves them", async () => {
  const sw = fs.readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  const tiles = (await charTiles()).filter((t) => t.app === "belltower");
  assert.equal(tiles.length, RINGERS.length);
  for (const t of tiles) {
    assert.equal(fs.readFileSync(tilePath(t), "utf8"), tileSvg(t), `${t.id}.svg drifted: run node tools/char-tiles.mjs`);
    assert.ok(sw.includes(`"img/chars/${t.id}.svg"`), `${t.id}.svg is not in sw.js ASSETS`);
  }
});

test("home: the ringer is a card (WHO), not a row of pills; the picture is the one in play", () => {
  const app = fs.readFileSync(new URL("../public/js/app.js", import.meta.url), "utf8");
  assert.ok(app.includes('kind: "who"') && /wireUnlockDock\(app, \{ \.\.\.RINGER_DOCK, S, starsById, preview: previewRinger/.test(app));
  assert.ok(!app.includes('class="char-dock"') && !app.includes("data-ringer="));
  assert.ok(/renderUnlockDock\(\{ \.\.\.RINGER_DOCK, S, starsById, compact: true, solo: true \}\)/.test(app), "the finish screen has the card too");
  const tower = fs.readFileSync(new URL("../public/js/tower.js", import.meta.url), "utf8");
  assert.ok(tower.includes("RINGER_BIG") && tower.includes(".pull(") && tower.includes('react("cheer")'), "a bigger ringer who pulls and cheers");
  assert.ok(app.includes("view.setRinger("));
});
