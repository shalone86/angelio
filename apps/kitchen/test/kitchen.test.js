import { test } from "node:test";
import assert from "node:assert/strict";
import { INGREDIENTS, DISH_POOL, formatMeasure } from "../public/js/recipes.js";
import { STAGES, stageById, isOpen } from "../public/js/stages.js";
import { CHEFS, chefById, chefOpen, houseOf, introFor } from "../public/js/chefs.js";
import {
  newGame, tick, tapIngredient, tapStation, measureAdd, measureDump, measurePour,
  currentStep, shortNextPrompt, starsFor, timeLeft, cookRate, sidePoints, WELCOME_BONUS, WELCOME_BONUS_BRIGID, ROSE_POINTS,
} from "../public/js/kitchen.js";
import { FOOD_CATALOG, buildFood, foodToScene } from "../public/js/food-voxels.js";
import { writeVox } from "../../../hub/public/js/voxwrite.js";
import { readVox } from "../public/js/vox.js";
import { recolor } from "../public/js/looks.js";

function completeCurrentDish(g, { fastDt = 0.2 } = {}) {
  let guard = 0;
  const startDishes = g.dishesDone;
  while (g.dishesDone === startDishes && !g.over && guard++ < 200) {
    if (g.measuring) {
      while (g.measuring.current < g.measuring.target) measureAdd(g);
      measurePour(g);
      continue;
    }
    if (g.cooking) {
      tick(g, fastDt);
      if (g.cooking?.done && g.expertTimers && !g.cooking.isProcessor) {
        tapStation(g, "plate");
      }
      continue;
    }
    const step = currentStep(g);
    if (!step) break;
    if (step.type === "gather") {
      const nextIng = step.needs.find((id) => !g.gathered.includes(id));
      tapIngredient(g, nextIng);
    } else if (step.type === "measure") {
      tapIngredient(g, step.ing);
    } else if (step.type === "chop") {
      tapStation(g, "board");
    } else {
      tapStation(g, step.station);
    }
  }
  assert.equal(g.dishesDone, startDishes + 1, `Failed to complete ${g.dish?.id}`);
}

test("8 ingredients, 18 saint dishes, 8 stages, and 13 chefs are valid and complete", () => {
  assert.equal(INGREDIENTS.length, 8);
  assert.equal(Object.keys(DISH_POOL).length, 18);
  assert.equal(STAGES.length, 8);
  assert.equal(CHEFS.length, 13);
  assert.equal(FOOD_CATALOG.length, 27);
  for (const dish of Object.values(DISH_POOL)) {
    assert.ok(FOOD_CATALOG.some((f) => f.id === dish.foodId), `missing food voxel for ${dish.id}`);
    assert.ok(dish.liner.length > 10 && dish.steps.length >= 3);
  }
  assert.equal(formatMeasure("cup", 1), "1/4 cup");
  assert.equal(formatMeasure("ml", 100), "100 ml");
  assert.equal(formatMeasure("dash", 1), "1 dash");
});

test("all 27 food voxels build cleanly, stay grounded, and round-trip through .vox", () => {
  for (const item of FOOD_CATALOG) {
    const model = buildFood(item.id);
    assert.ok(model.voxels.length > 40);
    assert.ok(model.size.every((n) => n >= 1 && n <= 28));
    assert.equal(Math.min(...model.voxels.map((v) => v[2])), 0);
    assert.equal(foodToScene(model).length, model.voxels.length);
    const parsed = readVox(writeVox(model.size, model.voxels));
    assert.deepEqual(parsed.frames[0].size, model.size);
    assert.equal(parsed.frames[0].voxels.length, model.voxels.length);
  }
});

test("stage progression needs 2 stars, chef unlocks need 3", () => {
  const stars = { cold: 1 };
  assert.equal(isOpen(0, (s) => stars[s.id] ?? 0), true);
  assert.equal(isOpen(1, (s) => stars[s.id] ?? 0), false);
  stars.cold = 2;
  assert.equal(isOpen(1, (s) => stars[s.id] ?? 0), true);
  assert.equal(isOpen(7, (s) => stars[s.id] ?? 0), true, "Endless opens after Stage 1 (2★)");

  assert.equal(chefOpen(chefById("novice"), () => 0), true);
  assert.equal(chefOpen(chefById("autochop"), (id) => (id === "chop" ? 1 : 0)), false);
  assert.equal(chefOpen(chefById("autochop"), (id) => (id === "chop" ? 2 : 0)), false);
  assert.equal(chefOpen(chefById("autochop"), (id) => (id === "chop" ? 3 : 0)), true);
});

test("Stage 1 Cold Prep through Stage 7 Roast & Braise complete all featured saint recipes", () => {
  for (const stg of STAGES.filter((s) => !s.endless)) {
    const g = newGame({ stage: stg, chef: "novice", seed: 42 });
    const count = Math.max(2, stg.featured.length);
    for (let i = 0; i < count; i++) {
      completeCurrentDish(g);
    }
    assert.equal(g.dishesDone, count);
    assert.ok(g.score > 0);
  }
});

test("Measure widget supports Add, Dump, Wrong Measure error, and Pour", () => {
  const g = newGame({ stage: "measure", chef: "novice", seed: 7 });
  // patrick_melt starts with 1/4 cup butter
  tapIngredient(g, "butter");
  assert.ok(g.measuring);
  measureAdd(g);
  measureAdd(g); // 1/2 cup (too much)
  const bad = measurePour(g);
  assert.ok(bad.events.some((e) => e.type === "banner" && e.error));
  assert.ok(g.measuring);
  measureDump(g);
  assert.equal(g.measuring.current, 0);
  measureAdd(g);
  const ok = measurePour(g);
  assert.ok(!g.measuring);
  assert.ok(ok.events.some((e) => e.type === "arc"));
});

test("Expert timers burn if left too long and Trash clears burnt station", () => {
  const g = newGame({ stage: "melt", chef: "novice", expertTimers: true, seed: 3 });
  // brigid_glaze starts with butter -> skillet -> cook
  tapIngredient(g, "butter");
  tapStation(g, "skillet");
  assert.ok(g.cooking);
  tick(g, 2.5);
  assert.equal(g.cooking.done, true);
  tick(g, 3.5);
  assert.equal(g.burntStation, "skillet");
  assert.equal(g.cooking, null);
  tapStation(g, "trash");
  assert.equal(g.burntStation, null);
  assert.equal(g.stepIdx, 0);
});

test("Chef powers work: Auto-Chop, Auto-Measure, 2x Cook Speed, and +50% Patience", () => {
  const chopG = newGame({ stage: "chop", chef: "autochop", seed: 5 });
  tapIngredient(chopG, "herb");
  tapIngredient(chopG, "lime");
  assert.equal(currentStep(chopG).type, "chop");
  tick(chopG, 0.4);
  assert.equal(currentStep(chopG).type, "gather"); // auto-chopped!

  const measG = newGame({ stage: "measure", chef: "automeasure", seed: 5 });
  tapIngredient(measG, "butter");
  assert.equal(measG.measuring, null);
  assert.equal(currentStep(measG).type, "cook");

  const flashG = newGame({ stage: "melt", chef: "fastcook", seed: 5 });
  tapIngredient(flashG, "butter");
  tapStation(flashG, "skillet");
  tick(flashG, 1.2); // 1.2 * 2 = 2.4 >= 2.2s
  assert.equal(flashG.cooking, null);

  const novPat = newGame({ stage: "cold", chef: "novice" }).orderMaxPatience;
  const welPat = newGame({ stage: "cold", chef: "patient" }).orderMaxPatience;
  assert.equal(welPat, Math.round(novPat * 1.5));
});

test("Endless Rush tracks 3 hearts and Daily seed is deterministic", () => {
  const a = newGame({ stage: "endless", seed: 123456 });
  const b = newGame({ stage: "endless", seed: 123456 });
  assert.equal(a.dish.id, b.dish.id);
  assert.equal(a.hearts, 3);
  tick(a, 35);
  assert.equal(a.hearts, 2);
  tick(a, 35);
  assert.equal(a.hearts, 1);
  tick(a, 35);
  assert.equal(a.hearts, 0);
  assert.equal(a.over, true);
  assert.equal(timeLeft(a), Infinity);

  const timed = newGame({ stage: stageById("cold") });
  tick(timed, 30);
  assert.equal(timed.over, true);
  assert.equal(starsFor(timed), 1);
});

test("Chopped ingredients track normal, mid-chop, and cut forms and clear on trash/next dish", () => {
  const g = newGame({ stage: "chop", chef: "novice", seed: 5 });
  tapIngredient(g, "herb");
  tapIngredient(g, "lime");
  assert.deepEqual(g.choppedIngs, []);
  tapStation(g, "board"); // tap 1 of 3
  assert.equal(g.chopCount, 1);
  assert.deepEqual(g.choppedIngs, []);
  tapStation(g, "board");
  tapStation(g, "board");
  assert.ok(g.choppedIngs.includes("herb") && g.choppedIngs.includes("lime"));
  tapStation(g, "trash");
  assert.deepEqual(g.choppedIngs, []);

  const autoG = newGame({ stage: "chop", chef: "autochop", seed: 5 });
  tapIngredient(autoG, "herb");
  tapIngredient(autoG, "lime");
  tick(autoG, 0.4);
  assert.ok(autoG.choppedIngs.includes("herb") && autoG.choppedIngs.includes("lime"));
});

test("Skillet cook state tracks melted butter and clears on plate and trash", () => {
  const g = newGame({ stage: "melt", chef: "novice", seed: 5 });
  assert.equal(g.skilletCooked, false);
  tapIngredient(g, "butter");
  tapStation(g, "skillet");
  assert.equal(g.skilletCooked, false);
  tick(g, 2.3);
  assert.equal(g.skilletCooked, true);
  tapIngredient(g, "honey");
  tapIngredient(g, "lime");
  tapStation(g, "plate");
  assert.equal(g.skilletCooked, false);

  const g2 = newGame({ stage: "melt", chef: "novice", seed: 5 });
  tapIngredient(g2, "butter");
  tapStation(g2, "skillet");
  tick(g2, 2.3);
  assert.equal(g2.skilletCooked, true);
  tapStation(g2, "trash");
  assert.equal(g2.skilletCooked, false);
});

test("All 13 chefs carry saint or monastic names", () => {
  assert.deepEqual(
    CHEFS.map((c) => c.name),
    [
      "Sister Teresa",
      "Brother Lawrence",
      "St. Euphrosynos",
      "St. Paschal",
      "St. Lawrence",
      "St. Hildegard",
      "St. Zita",
      "St. Martha",
      "St. Benedict",
      "St. Brigid of Kildare",
      "St. Elizabeth of Hungary",
      "St. Honoratus",
      "St. Anthony of Padua",
    ]
  );
});

test("shortNextPrompt gives concise action-first cues across gather, chop, measure, cook, plate, serve, and trash", () => {
  const chopG = newGame({ stage: "chop", chef: "novice", seed: 5 });
  assert.equal(shortNextPrompt(chopG), "Tap Herb!");
  tapIngredient(chopG, "herb");
  assert.equal(shortNextPrompt(chopG), "Tap Lime!");
  tapIngredient(chopG, "lime");
  assert.equal(shortNextPrompt(chopG), "Chop the board!");

  const measG = newGame({ stage: "measure", chef: "novice", seed: 7 });
  assert.equal(shortNextPrompt(measG), "Tap Butter!");
  tapIngredient(measG, "butter");
  assert.equal(shortNextPrompt(measG), "Tap scoop!");
  measureAdd(measG);
  assert.equal(shortNextPrompt(measG), "Tap pour!");
  measureAdd(measG);
  assert.equal(shortNextPrompt(measG), "Tap dump!");
  measureDump(measG);
  measureAdd(measG);
  measurePour(measG);
  assert.equal(shortNextPrompt(measG), "Tap the skillet!");

  tapStation(measG, "skillet");
  measG.expertTimers = true;
  tick(measG, 2.5);
  assert.equal(shortNextPrompt(measG), "Tap the plate!");
  tick(measG, 3.5);
  assert.equal(shortNextPrompt(measG), "Toss it in trash!");

  const coldG = newGame({ stage: "cold", chef: "novice", seed: 1 });
  tapIngredient(coldG, coldG.dish.steps[0].needs[0]);
  tapIngredient(coldG, coldG.dish.steps[0].needs[1]);
  assert.equal(shortNextPrompt(coldG), "Tap the plate!");
  tapStation(coldG, "plate");
  assert.equal(shortNextPrompt(coldG), "Ring the bell!");
});

test("a sister cooks on first play, and a saved pick stays", () => {
  assert.equal(CHEFS[0].id, "sister");
  assert.equal(chefById(undefined).id, "sister", "no saved pick: the sister");
  assert.equal(chefById("gone").id, "sister");
  assert.equal(chefOpen(CHEFS[0], () => 0), true);
  assert.equal(chefById("novice").name, "Brother Lawrence", "a kid who picked Brother Lawrence keeps him");
  assert.equal(chefOpen(chefById("novice"), () => 0), true, "both starters are open from the start");
  assert.equal(newGame({ stage: "cold" }).chef.id, "sister");
  assert.equal(CHEFS[0].models[0], "kitchen-chef-sister-idle", "she shows her own kitchen variation first");
  assert.equal(CHEFS[0].models[1], "nun-idle", "then his Nun");
  assert.equal(chefById("novice").models[0], "kitchen-chef-novice-idle", "he shows his own kitchen variation first");
  assert.equal(chefById("novice").models[1], "monk-idle", "then his Monk");
});

test("the words follow the chef: sisters, or brothers when a kid picks a monk", () => {
  assert.equal(houseOf(chefById("sister")), "sisters");
  assert.match(introFor(chefById("sister")), /^The sisters are cooking the parish dinner tonight!/);
  assert.match(introFor(chefById("novice")), /^The brothers are cooking the parish dinner tonight!/);
  assert.deepEqual(CHEFS.filter((c) => c.brothers).map((c) => c.id), ["novice", "autochop", "fastcook", "patient", "honoratus", "anthony"]);
  for (const id of ["autoskillet", "automeasure", "autobake", "autoplate", "brigid", "elizabeth"]) assert.equal(houseOf(chefById(id)), "sisters", id);
  // the men use men's models and the women women's (until his chef-idle is drawn)
  const women = new Set(["sister", "automeasure", "autobake", "autoplate", "brigid", "elizabeth"]);
  for (const c of CHEFS) assert.equal(c.models.at(-1), women.has(c.id) ? "woman-idle" : "man-idle", c.id);
});

test("every chef recolors the dress marker so monk habits never stay pink", () => {
  for (const chef of CHEFS) {
    assert.ok(chef.look.dress, `${chef.id} defines look.dress`);
    assert.notEqual(recolor("#ff9966", chef.look, null), "#ff9966", `${chef.id} recolors #ff9966`);
  }
  const lawrence = chefById("novice");
  assert.equal(recolor("#ff9966", lawrence.look, null), "#8b5a2b", "a brown habit");
  assert.equal(recolor("#ff9999", lawrence.look, null), "#2b1d12", "a dark rope: no pale cord that reads as pink");
});

test("every chef shows its own kitchen variation first, then the saint's or his model, and all are listed in scene MODELS", async () => {
  const { MODELS } = await import("../public/js/scene.js");
  const unlockable = CHEFS.filter((c) => c.opens);
  assert.equal(unlockable.length, 11);
  for (const chef of CHEFS) {
    assert.equal(chef.models[0], `kitchen-chef-${chef.id}-idle`, `${chef.id} first model is its kitchen variation`);
    assert.ok(MODELS.includes(chef.models[0]), `scene MODELS includes ${chef.models[0]}`);
  }
  for (const chef of unlockable.filter((c) => !["brigid", "elizabeth", "honoratus", "anthony"].includes(c.id))) {
    assert.match(chef.models[1], /^saint-[a-z-]+-idle$/, `${chef.id} falls back to the saint slug`);
    assert.ok(MODELS.includes(chef.models[1]), `scene MODELS includes ${chef.models[1]}`);
  }
});

test("the newer chefs say what they wear (they hold nothing: their sign hangs in the kitchen, chef-signs.js)", () => {
  const newer = CHEFS.filter((c) => ["brigid", "elizabeth", "honoratus", "anthony"].includes(c.id));
  assert.equal(newer.length, 4);
  for (const c of newer) assert.ok(c.sign && c.sign.length > 8, `${c.id} says what it wears`);
});

test("the four newer chefs' gifts are small and exact", () => {
  // St. Brigid: the same first dish at the same moment earns her a bigger quick-serve bonus (up to 60, not 40)
  const first = (chef) => { const g = newGame({ stage: "cold", chef, seed: 11 }); completeCurrentDish(g); return g; };
  const a = first("novice"), b = first("brigid");
  assert.ok(b.score > a.score, "her bonus is bigger");
  assert.ok(b.score - a.score <= WELCOME_BONUS_BRIGID - WELCOME_BONUS, "by no more than 20 points");
  assert.equal(WELCOME_BONUS_BRIGID, Math.round(WELCOME_BONUS * 1.5));
  // St. Honoratus: the oven 1.5x, the skillet as usual; St. Paschal 2x everywhere
  assert.equal(cookRate({ chef: chefById("honoratus") }, "oven"), 1.5);
  assert.equal(cookRate({ chef: chefById("honoratus") }, "skillet"), 1);
  assert.equal(cookRate({ chef: chefById("fastcook") }, "skillet"), 2);
  assert.equal(cookRate({ chef: chefById("novice") }, "oven"), 1);
  // St. Anthony: a Side Drink is worth 25 more
  const sd = { pts: 50 };
  assert.equal(sidePoints({ chef: chefById("anthony") }, sd), 75);
  assert.equal(sidePoints({ chef: chefById("sister") }, sd), 50);
  // each of the newer chefs opens with 3 stars somewhere, like the others
  for (const id of ["brigid", "elizabeth", "honoratus", "anthony"]) assert.equal(chefById(id).opens.stars, 3);
});

test("St. Elizabeth's roses: every 3rd dish in a row is worth +25, and nobody else gets them", () => {
  const run = (chef, dishes) => { const g = newGame({ stage: "cold", chef, seed: 3 }); for (let k = 0; k < dishes; k++) completeCurrentDish(g); return g.score; };
  for (const n of [1, 2]) assert.equal(run("elizabeth", n), run("sister", n), `no roses after dish ${n}`);
  assert.equal(run("elizabeth", 3) - run("sister", 3), ROSE_POINTS, "roses on the third");
  assert.equal(run("elizabeth", 4) - run("sister", 4), ROSE_POINTS, "and not on the fourth");
  assert.equal(run("elizabeth", 6) - run("sister", 6), 2 * ROSE_POINTS, "again on the sixth");
});


