// Songbook tests: lyrical hymns filtered cleanly and monotonic beat-aligned note timelines.
import { test } from "node:test";
import assert from "node:assert/strict";
import { singableHymns, buildTrack, VERSE_GAP } from "../public/js/songbook.js";

test("singableHymns includes lyrical hymns and excludes wordless chimes", () => {
  const list = singableHymns();
  assert.ok(list.length >= 6);
  assert.ok(!list.some((h) => h.id === "westminster"), "wordless chime is omitted from Songbook");
  for (const h of list) assert.ok(h.lines.some((l) => l.w || l.t), h.id);
});

test("buildTrack produces monotonic timestamps aligned to words for every hymn", () => {
  for (const h of singableHymns()) {
    const tr = buildTrack(h, 0.78);
    assert.ok(tr.totalSec > 3, `${h.id} duration`);
    assert.ok(tr.events.some((e) => e.isWordStart && e.text), `${h.id} has word labels`);
    for (let i = 1; i < tr.events.length; i++) {
      assert.ok(tr.events[i].t0 >= tr.events[i - 1].t0, `${h.id} monotonic`);
    }
  }
});

test("the Songbook shows the whole hymn, not its short part, and sings every verse", () => {
  const ids = singableHymns().map((h) => h.id);
  assert.ok(ids.includes("holy-full") && !ids.includes("holy"), "Holy, Holy, Holy: the whole hymn");
  assert.ok(ids.includes("silent-night") && !ids.includes("silent-night-start"));
  const h = singableHymns().find((x) => x.id === "holy-full");
  const tr = buildTrack(h, 0.78);
  assert.equal(tr.verses, 4);
  assert.equal(tr.words.length, 16, "4 verses of 4 lines");
  const v2 = tr.events.find((e) => e.verse === 1);
  const end1 = tr.events.filter((e) => e.verse === 0).at(-1);
  assert.ok(v2.t0 - end1.t1 >= VERSE_GAP * tr.beatSec - 1e-9, "a breath between verses");
  const said = tr.events.filter((e) => e.isWordStart && e.verse === 1).map((e) => e.text).join(" ");
  assert.ok(said.startsWith("Holy, holy, holy! all the saints adore Thee,"), said);
});

test("a hymn with no other language sings English, and an unknown language falls back to it", () => {
  const h = singableHymns().find((x) => x.id === "joyful");
  assert.equal(buildTrack(h, 0.78, "cu").events.length, buildTrack(h, 0.78).events.length);
});

test("Christ Is Risen: the Songbook sings the whole 1906 troparion in English and Slavonic, the bells keep theirs", () => {
  const ids = singableHymns().map((h) => h.id);
  assert.ok(ids.includes("christ-risen-1906") && !ids.includes("christ-risen"));
  const h = singableHymns().find((x) => x.id === "christ-risen-1906");
  const en = buildTrack(h, 0.78).events.filter((e) => e.isWordStart).map((e) => e.text);
  assert.deepEqual(en, ["Christ is risen from the dead,", "trampling down Death by death,", "and upon those in the tomb", "bestowing life."]);
  const cu = buildTrack(h, 0.78, "cu").events.filter((e) => e.isWordStart).map((e) => e.text).join(" ");
  assert.ok(cu.startsWith("Christos voskrese iz mertvych,"), cu);
});
