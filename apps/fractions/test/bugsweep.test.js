// Bug-sweep fixes: bar pictures agree with their fractions, "1 wholes", and blanks read aloud.
import { test } from "node:test";
import assert from "node:assert/strict";
import { STAGES, makeStage } from "../public/js/fractions.js";
import { voiceOf } from "../public/js/words.js";

test("g4-decompose (and every stage): a bar picture never shades more parts than it has (500 seeds)", () => {
  for (const st of STAGES.filter((s) => s.id === "g4-decompose" || s.id === "g4-review" || s.make)) {
    for (let seed = 1; seed <= 500; seed++) {
      for (const q of makeStage(st, seed)) {
        for (const r of q.visual?.kind === "bars" ? q.visual.rows : []) {
          assert.ok(r.k <= r.n, `${st.id} seed ${seed}: ${r.k}/${r.n} drawn as a bar: ${q.prompt}`);
        }
      }
    }
  }
});

test("g4-decompose: the fraction in the words matches the picture", () => {
  const st = STAGES.find((s) => s.id === "g4-decompose");
  for (let seed = 1; seed <= 500; seed++) for (const q of makeStage(st, seed)) {
    const row = q.visual?.rows?.[0];
    if (row && /NOT a way to make (\d+)\/(\d+)/.test(q.prompt)) {
      const [, k, n] = q.prompt.match(/make (\d+)\/(\d+)/);
      assert.deepEqual([row.k, row.n], [+k, +n], q.prompt);
    }
  }
});

test("no '1 wholes' in any prompt, hint or explanation (300 seeds, every stage)", () => {
  for (const st of STAGES) for (let seed = 1; seed <= 300; seed++) for (const q of makeStage(st, seed)) {
    for (const f of [q.prompt, q.hint, q.explain]) assert.doesNotMatch(String(f ?? ""), /(^|[^\d/.])1 (wholes|pieces)\b/, `${st.id} seed ${seed}: ${f}`);
  }
});

test("blanks are read as words, not '?/4'", () => {
  assert.equal(voiceOf("3/4 = ?/8."), "three fourths equals how many eighths.");
  assert.equal(voiceOf("1 = 1/4 + ?/4."), "1 equals one fourth + how many fourths.");
  assert.equal(voiceOf("1/2 + 1/4 = ? Write it."), "one half + one fourth equals what Write it.");
  assert.equal(voiceOf("What is 1 − 1/4?"), "What is 1 − one fourth?");
  for (const st of STAGES) for (let seed = 1; seed <= 100; seed++) for (const q of makeStage(st, seed)) {
    assert.doesNotMatch(voiceOf(q.prompt ?? ""), /\?\/|= \?/, `${st.id}: ${q.prompt}`);
  }
});
