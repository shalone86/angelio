// Songbook tests: lyrical hymns filtered cleanly and monotonic beat-aligned note timelines.
import { test } from "node:test";
import assert from "node:assert/strict";
import { singableHymns, buildTrack } from "../public/js/songbook.js";

test("singableHymns includes lyrical hymns and excludes wordless chimes", () => {
  const list = singableHymns();
  assert.ok(list.length >= 6);
  assert.ok(!list.some((h) => h.id === "westminster"), "wordless chime is omitted from Songbook");
  for (const h of list) assert.ok(h.lines.some((l) => l.w), h.id);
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
