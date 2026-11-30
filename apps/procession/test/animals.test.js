// Cats and dogs share one spawn slot: evenly mixed, never a crowd of one kind.
import { test } from "node:test";
import assert from "node:assert/strict";
import { STAGES } from "../public/js/stages.js";
import { newGame, tick, ANIMALS, ANIMAL_MAX, SAME_NEAR, ANIMAL_NEAR, SPAWN_Z } from "../public/js/procession.js";

const lcg = (seed) => { let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };

function run(stage, seed, secs = 120) {
  const g = newGame(stage, { rng: lcg(seed) });
  const seen = new Set(), order = [];
  let worstNear = 0, worstSame = 0;
  for (let t = 0; t < secs; t += 0.05) {
    g.over = false; g.candles = 5;
    tick(g, 0.05);
    for (const o of g.obs) if (!seen.has(o.id)) { seen.add(o.id); if (ANIMALS.includes(o.kind)) order.push(o.kind); }
    const near = g.obs.filter((o) => !o.done && ANIMALS.includes(o.kind) && o.z < SPAWN_Z + ANIMAL_NEAR);
    worstNear = Math.max(worstNear, near.length);
    for (const k of ANIMALS) worstSame = Math.max(worstSame, g.obs.filter((o) => !o.done && o.kind === k && o.z < SPAWN_Z + SAME_NEAR).length);
  }
  return { order, worstNear, worstSame };
}

test("every stage that has animals has both cats and dogs", () => {
  for (const st of STAGES) {
    const has = ANIMALS.filter((k) => st.kinds.includes(k));
    assert.ok(has.length === 0 || has.length === 2, `${st.id} has ${has}`);
  }
  assert.ok(STAGES.find((s) => s.id === "night").kinds.includes("dog"));
});

test("over many seeds cats and dogs are about even, with no long runs", () => {
  for (const st of STAGES.filter((s) => s.kinds.includes("cat"))) {
    let cats = 0, dogs = 0, longest = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const { order, worstNear, worstSame } = run(st, seed * 7919);
      cats += order.filter((k) => k === "cat").length;
      dogs += order.filter((k) => k === "dog").length;
      let r = 0;
      order.forEach((k, i) => { r = i && order[i - 1] === k ? r + 1 : 1; longest = Math.max(longest, r); });
      assert.ok(worstNear <= ANIMAL_MAX, `${st.id} seed ${seed}: ${worstNear} animals close together`);
      assert.ok(worstSame <= 1, `${st.id} seed ${seed}: the same animal twice close together`);
    }
    assert.ok(cats + dogs > 100, `${st.id} spawns animals`);
    assert.ok(Math.abs(cats - dogs) / (cats + dogs) < 0.1, `${st.id}: ${cats} cats vs ${dogs} dogs`);
    assert.ok(longest <= 2, `${st.id}: ${longest} of one kind in a row`);
  }
});
