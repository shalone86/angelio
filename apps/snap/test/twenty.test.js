import { test } from "node:test";
import assert from "node:assert/strict";
import { TWENTY_LEVELS, makeTwentyLevel, tenFrameHtml, pictureHtml, framesOf, dotsIn, word, NUM_WORDS } from "../public/js/twenty.js";
import { TOPICS, PREK_LEVELS, makePrekLevel } from "../public/js/prek.js";
import { stagesFor } from "../public/js/today.js";

const SEEDS = 2500;
const level = (id) => TWENTY_LEVELS.find((l) => l.id === id);
const nums = (s) => (s.match(/\d+/g) ?? []).map(Number);
const words = (s) => s.toLowerCase().match(/[a-z]+/g) ?? [];
const sayNumbers = (s) => words(s).map((w) => NUM_WORDS.indexOf(w)).filter((n) => n >= 0);

test("number names are right", () => {
  assert.deepEqual(NUM_WORDS.slice(10), ["ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"]);
  assert.equal(NUM_WORDS.length, 21);
});

test("pictures: the dots drawn are the number stated, up to 20", () => {
  for (let n = 1; n <= 20; n++) {
    assert.equal(dotsIn(pictureHtml(n)), n, `picture of ${n}`);
    assert.equal(dotsIn(pictureHtml(n, "mini")), n);
    if (n > 10) { const [x, y] = framesOf(n); assert.equal(x, 10); assert.equal(x + y, n); }
  }
  assert.equal(dotsIn(tenFrameHtml(7, 0, { off: 3 })), 7, "hidden dots are not drawn yet");
  assert.equal((tenFrameHtml(7, 0, { off: 3 }).match(/dot b off/g) ?? []).length, 3);
  assert.equal(dotsIn(tenFrameHtml(8, 2)), 10);
  assert.equal((tenFrameHtml(3).match(/class="tcell"/g) ?? []).length, 10);
});

for (const lv of TWENTY_LEVELS) {
  test(`${lv.id}: ${SEEDS} seeds, one right choice, no duplicates, numbers in range, words match`, () => {
    for (let seed = 1; seed <= SEEDS; seed++) {
      const qs = makeTwentyLevel(lv, seed);
      assert.equal(qs.length, 5);
      for (const q of qs) {
        const tag = `${lv.id} seed ${seed}`;
        assert.ok(q.say && q.prompt && q.hint && q.right && q.reveal, tag);
        for (const t of [q.say, q.prompt, q.hint, q.right, q.reveal]) assert.ok(!/undefined|NaN|null/.test(t), `${tag}: ${t}`);
        assert.equal(q.choices.length, 3, tag);
        assert.equal(new Set(q.choices).size, 3, `${tag}: no duplicate choices`);
        assert.equal(q.choices.filter((c) => c === q.choices[q.answer]).length, 1, tag);
        assert.ok(q.answer >= 0 && q.answer < 3, tag);
        assert.deepEqual([...q.choices], [...q.choices].sort((a, b) => a - b));
        const right = q.choices[q.answer];
        if (q.type === "teen-count" || q.type === "teen-ten") {
          assert.ok(q.n >= 11 && q.n <= 20, tag);
          assert.equal(right, q.n, tag);
          assert.equal(dotsIn(pictureHtml(q.n)), right, `${tag}: drawn = answer`);
          assert.equal(q.frames[0] + q.frames[1], q.n); assert.equal(q.frames[0], 10);
          assert.ok(q.choices.every((c) => c >= 11 && c <= 20));
          if (q.type === "teen-ten") {
            assert.ok(q.n <= 19 && q.extra === q.n - 10);
            assert.ok(q.choices.every((c) => c <= 19));
            if (q.ask === "ten") { assert.equal(q.prompt, `10 + ${q.extra}`); assert.deepEqual(sayNumbers(q.say), [10, q.extra], tag); }
            else assert.deepEqual(sayNumbers(q.say), [q.n], tag);
          }
          assert.match(q.right, new RegExp(word(q.n), "i"));
        }
        if (q.type === "teen-match") {
          assert.equal(right, q.n); assert.equal(q.prompt, String(q.n));
          assert.deepEqual(sayNumbers(q.say), [q.n, q.n], tag);
          const drawn = q.choices.map((c) => dotsIn(pictureHtml(c)));
          assert.equal(drawn.filter((d) => d === q.n).length, 1, `${tag}: exactly one picture matches`);
          assert.equal(drawn[q.answer], q.n);
          assert.ok(q.choices.every((c) => c >= 11 && c <= 20));
        }
        if (q.type === "make-ten") {
          assert.ok(q.have >= 1 && q.have <= 9 && q.need === 10 - q.have && right === q.need, tag);
          assert.deepEqual(sayNumbers(q.say), [q.have, 10, 10], tag);
          const html = tenFrameHtml(q.have, 0, { off: q.need });
          assert.equal(dotsIn(html), q.have, "drawn = stated");
          assert.equal(dotsIn(html) + (html.match(/dot b off/g) ?? []).length, 10, "full frame after filling");
          assert.ok(q.choices.every((c) => c >= 1 && c <= 9));
          assert.equal(q.have + right, 10);
        }
        if (q.type === "bridge") {
          assert.ok(q.a >= 6 && q.a <= 9 && q.b >= 1 && q.b <= 9, tag);
          assert.ok(q.a + q.b > 10 && q.a + q.b <= 20, `${tag}: crosses ten, sum <= 20`);
          assert.equal(q.fill, 10 - q.a); assert.equal(q.rest, q.b - q.fill); assert.ok(q.fill >= 1 && q.rest >= 1);
          assert.equal(q.fill + q.rest, q.b);
          assert.equal(right, q.a + q.b); assert.equal(q.sum, right);
          assert.deepEqual(sayNumbers(q.say), [q.a, q.b, 10], tag);
          assert.equal(dotsIn(tenFrameHtml(q.a)) + q.b, q.sum, "dots drawn + dots waiting = sum");
          assert.ok(q.choices.every((c) => c >= 11 && c <= 20));
        }
        // the hint and reveal tell true numbers: every digit/number word in them belongs to this question
        const allowed = new Set([q.n, q.n && q.n - 10, q.extra, q.have, q.need, q.a, q.b, q.fill, q.rest, q.sum, 10, 20, q.n === 20 ? 2 : null].filter((x) => x != null));
        for (const t of [q.hint, q.reveal, q.right]) for (const n of [...nums(t), ...sayNumbers(t.replace(/one at a time|one more/gi, ""))]) assert.ok(allowed.has(n), `${tag}: "${t}" mentions ${n}`);
      }
      const keys = qs.map((q) => q.n ?? q.have ?? `${q.a}+${q.b}`);
      assert.equal(new Set(keys).size, 5, `${lv.id} seed ${seed}: five different questions`);
    }
  });
}

test("the levels are registered: topic, Today's Lesson for Kindergarten only, not for PreK", () => {
  assert.ok(TOPICS.some((t) => t.id === "twenty"));
  assert.equal(new Set(TWENTY_LEVELS.map((l) => l.id)).size, 5);
  assert.ok(TWENTY_LEVELS.every((l) => l.topic === "twenty"));
  const k = stagesFor("K").map((s) => s.id), pre = stagesFor("PreK").map((s) => s.id), one = stagesFor("1").map((s) => s.id);
  for (const l of TWENTY_LEVELS) { assert.ok(k.includes(l.id), l.id); assert.ok(!pre.includes(l.id)); assert.ok(!one.includes(l.id)); }
  // makePrekLevel (what the app calls) goes to the same generator
  assert.equal(makePrekLevel(level("make-10"), 5).length, 5);
  assert.ok(!PREK_LEVELS.some((l) => l.topic === "twenty"));
});
