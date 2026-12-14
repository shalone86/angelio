import { test } from "node:test";
import assert from "node:assert/strict";
import {
  FLOORS, floorById, isOpen, EIGHT, BOARD, ENDLESS, seeded, rangeOf, randomPhrase, QUARTERS, quarterNotes, rounds,
  callChange, angelusNotes, planRun, boardKnocks, medleyHymns, medleyPart, hasBeat, metroKey, metroOn, carillonHymns,
} from "../public/js/floors.js";
import { hymnById, notesOf, inSeason } from "../public/js/hymns.js";
import { pageById } from "../public/js/book.js";
import { RINGERS } from "../public/js/ringers.js";
import { LOW, HIGH } from "../public/js/notes.js";
import { dailyStage } from "../public/js/kit/vary.js";

const SEASONS = [["ordinary"], ["advent"], ["christmas"], ["lent"], ["easter", "pascha"], ["pentecost"]];

test("floors have unique ids, and each opens after a floor that exists", () => {
  const ids = FLOORS.map((f) => f.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(!FLOORS[0].after);
  for (const f of FLOORS.slice(1)) assert.ok(ids.includes(f.after), `${f.id} opens after ${f.after}`);
  assert.equal(floorById("nope"), FLOORS[0]);
  for (const id of Object.keys(ENDLESS)) assert.ok(floorById(id).endless, id);
});

test("the first floor is open, and 2 stars open the next", () => {
  const stars = {};
  const starsOf = (f) => stars[f.id] ?? 0;
  assert.ok(isOpen(0, starsOf));
  const clock = FLOORS.findIndex((f) => f.id === "clock");
  assert.ok(!isOpen(clock, starsOf));
  stars["ding-dong"] = 1;
  assert.ok(!isOpen(clock, starsOf));
  stars["ding-dong"] = 2;
  assert.ok(isOpen(clock, starsOf));
});

test("Today's Challenge is always a floor with an end", () => {
  for (let day = 1; day <= 60; day++) assert.ok(!dailyStage(FLOORS, "belltower", `2026-12-${day}`).endless);
});

test("small helpers: seeded randomness, ranges, phrases", () => {
  const a = seeded(5), b = seeded(5);
  assert.deepEqual([a(), a(), a()], [b(), b(), b()]);
  assert.deepEqual(rangeOf([{ d: 4 }, { d: null }, { d: 1 }, { d: BOARD }]), [1, 2, 3, 4]);
  const rand = seeded(2);
  for (let i = 0; i < 50; i++) {
    const p = randomPhrase(rand, [0, 2, 4], 6, 4).map((n) => n.d);
    assert.equal(p[0], 4);
    for (let k = 2; k < p.length; k++) assert.ok(!(p[k] === p[k - 1] && p[k] === p[k - 2]), p.join());
  }
});

test("the Westminster quarters ring 4, 8, 12 and 16 notes", () => {
  assert.deepEqual(QUARTERS.map((_, q) => quarterNotes(q).length), [4, 8, 12, 16]);
});

test("change ringing swaps two neighbouring bells, never the same pair twice running", () => {
  assert.deepEqual(rounds(), [7, 6, 5, 4, 3, 2, 1, 0]);
  const rand = seeded(11);
  let row = rounds(), last = -1;
  for (let i = 0; i < 200; i++) {
    const { row: next, swap } = callChange(row, rand, last);
    assert.notEqual(swap, last);
    assert.deepEqual([...next].sort(), [...row].sort());
    assert.deepEqual(next.filter((d, k) => d !== row[k]).length, 2);
    assert.equal(next[swap], row[swap + 1]);
    row = next; last = swap;
  }
});

test("the Angelus rings the big bell three times three, then a peal down", () => {
  const a = angelusNotes([0, 2, 4]);
  assert.equal(a.threes.length, 3);
  assert.ok(a.threes.flat().every((n) => n.d === 0));
  assert.deepEqual(a.peal.map((n) => n.d), [4, 2, 0]);
});

test("the wooden board starts slow and speeds up, then ends strong", () => {
  const k = boardKnocks();
  assert.ok(k.every((n) => n.d === BOARD));
  assert.ok(k[0].beats > k[5].beats);
  assert.equal(k.at(-1).beats, 2);
});

function checkRun(floor, ctx) {
  const where = `${floor.name} (${(ctx.tags ?? []).join(", ")}${ctx.angelus ? ", Angelus" : ""}${ctx.ringer ? `, ${ctx.ringer.name}` : ""})`;
  const run = planRun(floor, ctx);
  assert.equal(run.title, floor.name);
  assert.ok(run.parts.length, where);
  if (run.sing) assert.ok(hymnById(run.sing)?.lines.length, `${where}: sing-along ${run.sing}`);
  const onBell = (part, d) => {
    if (d === null) return;
    assert.ok(part.bells.includes(d), `${where} · ${part.label}: note ${d} has no bell (${part.bells})`);
  };
  for (const part of run.parts) {
    assert.ok(["follow", "timed", "hold", "demo", "change", "medley"].includes(part.kind), `${where}: ${part.kind}`);
    assert.ok(part.label, where);
    if (part.fact) assert.ok(pageById(part.fact), `${where}: no book page "${part.fact}"`);
    if (part.hymn) assert.ok(hymnById(part.hymn), `${where}: no hymn "${part.hymn}"`);
    if (part.bells) for (const d of part.bells) assert.ok(d === BOARD || (d >= LOW && d <= HIGH), `${where}: bell ${d}`);
    if (part.kind === "follow") {
      assert.ok(part.phrases.length, where);
      for (const ph of part.phrases) { assert.ok(ph.length, where); ph.forEach((n) => onBell(part, n.d)); }
    }
    if (part.kind === "timed" || part.kind === "hold" || part.kind === "demo") {
      assert.ok(part.notes.some((n) => n.d !== null), `${where} · ${part.label}: no notes`);
      for (const n of part.notes) { onBell(part, n.d); (n.chord ?? []).forEach((d) => onBell(part, d)); assert.ok(n.beats > 0); }
      if (part.kind !== "demo") assert.ok(part.speed > 0 && part.bpm > 0, where);
    }
    if (part.kind === "timed") assert.ok(["ropes", "color", "ink", "board"].includes(part.style), `${where}: ${part.style}`);
    if (part.style === "board") assert.ok(part.notes.every((n) => n.d === BOARD), where);
  }
  return run;
}

test("every floor plans a round that only rings bells it hangs, in every season", () => {
  for (const f of FLOORS) for (const tags of SEASONS) {
    for (const angelus of [false, true]) {
      for (const plays of [0, 1, 2, 3]) checkRun(f, { tags, angelus, plays, rand: seeded(plays + 1), hour: (plays * 5) % 12 + 1 });
    }
    for (const ringer of RINGERS) checkRun(f, { tags, ringer, speed: 1.1, rand: seeded(3) });
  }
});

test("floor 1 rings Holy, Holy, Holy, and Silent Night only at Christmas", () => {
  const ding = floorById("ding-dong");
  assert.equal(planRun(ding, { tags: ["ordinary"] }).sing, "holy");
  assert.equal(planRun(ding, { tags: ["christmas"] }).sing, "silent-night");
  for (const tags of SEASONS.filter((t) => !t.includes("christmas"))) {
    const run = planRun(ding, { tags });
    assert.ok(!run.parts.some((p) => p.hymn?.startsWith("silent-night")), tags.join());
  }
  for (const f of FLOORS) for (const tags of SEASONS.filter((t) => !t.includes("christmas"))) {
    const run = planRun(f, { tags, plays: 0 });
    assert.ok(!(run.sing ?? "").startsWith("silent-night") && !run.parts.some((p) => p.hymn?.startsWith("silent-night")), `${f.name} in ${tags}`);
  }
});

test("the clock strikes the hour, and the Angelus only rings when it's near noon", () => {
  const clock = floorById("clock");
  const strike = planRun(clock, { hour: 7 }).parts.find((p) => p.strike);
  assert.equal(strike.notes.length, 7);
  assert.ok(!planRun(clock, {}).parts.some((p) => p.angelus));
  assert.ok(planRun(clock, { angelus: true }).parts.some((p) => p.angelus));
});

test("the Eastern Belfry: big and little bells and the board all year, the choir sings Christ Is Risen at Pascha", () => {
  const east = floorById("eastern");
  const plain = planRun(east, { tags: ["ordinary"], rand: seeded(1) });
  assert.ok(plain.parts.some((p) => p.style === "board"));
  assert.ok(!plain.parts.some((p) => p.kind === "hold"));
  assert.equal(plain.sing, null);
  const pascha = planRun(east, { tags: ["easter", "pascha"], rand: seeded(1) });
  const hold = pascha.parts.find((p) => p.kind === "hold");
  assert.equal(hold.hymn, "christ-risen");
  assert.equal(pascha.sing, "christ-risen");
});

test("the Carillon rings whole hymns, every bell from the tune's lowest to its highest", () => {
  const car = floorById("carillon");
  for (let plays = 0; plays < 6; plays++) for (const tags of SEASONS) {
    const run = planRun(car, { tags, plays, rand: seeded(1) });
    const h = hymnById(run.sing);
    assert.ok(inSeason(h, tags), `${h.id} in ${tags}`);
    const rung = run.parts.filter((p) => p.hymn === h.id).flatMap((p) => p.notes);
    const all = notesOf(h).length; // a short hymn rings twice: in color, then in ink
    assert.equal(rung.length, all < 40 ? all * 2 : all, `${h.id}: whole hymn`);
  }
  assert.equal(planRun(car, { tags: ["christmas"], plays: 0 }).sing, "silent-night");
});

test("the Carillon follows the church year: the season's hymns first, then the all-year ones", () => {
  const car = floorById("carillon");
  const rung = (tags) => [0, 1, 2, 3, 4, 5, 6].map((plays) => planRun(car, { tags, plays, rand: seeded(1) }).sing);
  assert.deepEqual(carillonHymns(["advent"]), ["emmanuel", "creator-stars", "long-expected", "old-hundredth", "joyful"]);
  assert.equal(rung(["advent"])[0], "emmanuel");
  assert.ok(carillonHymns(["christmas"]).includes("boh-predvicnyj"));
  assert.ok(rung(["lent"]).includes("sacred-head") && rung(["lent"]).includes("old-hundredth"));
  assert.deepEqual(carillonHymns(["ordinary"]), ["old-hundredth", "joyful"]);
  assert.equal(carillonHymns(["easter", "pascha"])[0], "christ-risen", "the bells' own Christ Is Risen");
  assert.ok(!carillonHymns(["easter", "pascha"]).includes("christ-risen-1906"));
});

test("a ringer's speed and Today's twist speed the hymns up", () => {
  const guido = floorById("guido");
  const base = planRun(guido, {}).parts[0].speed;
  assert.ok(planRun(guido, { speed: 1.1 }).parts[0].speed > base);
  assert.ok(planRun(guido, { ringer: RINGERS.find((r) => r.speedScale) }).parts[0].speed > base);
});

test("the medley only rings hymns in season, each a little faster", () => {
  for (const tags of SEASONS) {
    const list = medleyHymns(tags);
    assert.ok(list.length >= 3, tags.join());
    for (const h of list) assert.ok(inSeason(h, tags) && h.lines.length, h.id);
  }
  assert.ok(!medleyHymns(["ordinary"]).some((h) => h.id === "silent-night"));
  const h = hymnById("old-hundredth");
  const a = medleyPart(h, 0), b = medleyPart(h, 3);
  assert.ok(b.speed > a.speed);
  for (const n of a.notes) assert.ok(a.bells.includes(n.d));
});

test("the metronome: on for a hymn they haven't rung, off once they choose, only on floors with a beat to keep", () => {
  assert.equal(metroOn(undefined, "joyful"), true);
  assert.equal(metroOn({}, "joyful"), true);
  assert.equal(metroOn({ joyful: false }, "joyful"), false);
  assert.equal(metroOn({ joyful: false }, "holy"), true, "a new hymn starts with it on");
  for (const f of FLOORS) for (const plays of [0, 1, 2]) {
    const run = planRun(f, { tags: ["ordinary"], rand: seeded(7), plays, hour: 10 });
    const timed = run.parts.filter((p) => ["timed", "hold", "medley"].includes(p.kind));
    assert.equal(hasBeat(run), timed.length > 0, f.id);
    assert.ok(metroKey(run, f), f.id);
    // the same seed and count plan the same hymn, so "Try again without the metronome" rings it again
    assert.equal(metroKey(planRun(f, { tags: ["ordinary"], rand: seeded(7), plays, hour: 10 }), f), metroKey(run, f), f.id);
  }
  assert.ok(FLOORS.some((f) => hasBeat(planRun(f, { tags: ["ordinary"], rand: seeded(3), hour: 10 }))));
  assert.ok(!hasBeat(planRun(floorById("change"), { tags: ["ordinary"], rand: seeded(3), hour: 10 })), "change ringing copies rows: no beat");
});
