// Pure simulation engine for Parish Kitchen (apps/kitchen).
// Zero DOM / Three.js dependencies so tests verify every mechanic and Daily Challenge is deterministic.
import { DISH_POOL, ING_MAP, STATIONS, SIDE_DRINKS, formatMeasure } from "./recipes.js";
import { STAGES, stageById } from "./stages.js";
import { CHEFS, chefById } from "./chefs.js";

export function mulberry32(seed) {
  let a = (seed >>> 0) || 1;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function computeOrderPatience(g) {
  let base = g.stage.orderPatience;
  if (g.stage.endless) {
    const steps = Math.floor(g.t / 30);           // his note (Dec 16): every 30 seconds the orders come faster
    base = Math.max(10, g.stage.orderPatience - steps * 5);
  }
  return g.chef.id === "patient" ? Math.round(base * 1.5) : base;
}

// The small gifts of the newer chefs (chefs.js): each is one number or one extra, so no stage's star scores are re-tuned for them.
export const WELCOME_BONUS = 40, WELCOME_BONUS_BRIGID = 60; // the quick-serve bonus (up to this many points): St. Brigid's is 50% bigger
export const ROSE_EVERY = 3, ROSE_POINTS = 25;              // St. Elizabeth: every 3rd dish in a row blooms
export const SIDE_EXTRA = 25;                               // St. Anthony: each Side Drink is worth this much more
/** How fast this chef's timers run at a station: St. Paschal 2× everywhere, St. Honoratus 1.5× at the Oven. */
/** What a Side Drink is worth to this chef. */
export const sidePoints = (g, sd) => sd.pts + (g.chef.id === "anthony" ? SIDE_EXTRA : 0);
export const cookRate = (g, station) => (g.chef.id === "fastcook" ? 2 : g.chef.id === "honoratus" && station === "oven" ? 1.5 : 1);

export function currentStep(g) {
  return g.dish?.steps[g.stepIdx] ?? null;
}

export function neededIngredients(g) {
  const step = currentStep(g);
  if (!step || g.measuring || g.cooking || g.burntStation) return [];
  if (step.type === "gather") return step.needs.filter((id) => !g.gathered.includes(id));
  if (step.type === "measure") return [step.ing];
  return [];
}

export function shortNextPrompt(g) {
  if (!g || g.over) return "";
  if (g.burntStation) return "Toss it in trash!";
  if (g.measuring) {
    if (g.measuring.current < g.measuring.target) return "Tap scoop!";
    if (g.measuring.current === g.measuring.target) return "Tap pour!";
    return "Tap dump!";
  }
  if (g.cooking) {
    if (g.cooking.done && g.expertTimers && !g.cooking.isProcessor) return "Tap the plate!";
    if (g.sideDrink) return "Tap the kettle!";
    return "";
  }
  const step = currentStep(g);
  if (!step) return "";
  if (step.type === "gather") {
    const needed = neededIngredients(g);
    return needed.length ? `Tap ${ING_MAP[needed[0]].name}!` : "";
  }
  if (step.type === "measure") return `Tap ${ING_MAP[step.ing].name}!`;
  if (step.type === "chop") return "Chop the board!";
  if (step.type === "move" || step.type === "cook") return `Tap the ${STATIONS[step.station].label.toLowerCase()}!`;
  if (step.type === "process") return "Tap the processor!";
  if (step.type === "brew") return "Tap the kettle!";
  if (step.type === "plate") return "Tap the plate!";
  if (step.type === "serve") return "Ring the bell!";
  return "";
}

export function timeLeft(g) {
  if (g.stage.endless) return Infinity;
  return Math.max(0, g.stage.length - g.t);
}

/** The streak cheer by the score ("🔥 3" from three in a row). A cheer only: it adds no points, so it never shows a ×. */
export function streakCheer(streak) {
  return streak >= 3 ? `🔥 ${streak}` : "";
}

export function starsFor(g) {
  if (g.score >= g.stage.star3) return 3;
  if (g.score >= g.stage.star2) return 2;
  if (g.dishesDone >= 1 || g.score > 0 || !g.stage.endless) return 1;
  return 0;
}

export function pickNextDish(g, avoidId) {
  const stg = g.stage;
  if (!stg.endless && g.dishesDone < stg.featured.length) {
    return DISH_POOL[stg.featured[g.dishesDone]];
  }
  const classics = stg.pool.filter((id) => !stg.featured.includes(id) && id !== avoidId);
  const fresh = stg.featured.filter((id) => id !== avoidId);
  const useClassic = classics.length > 0 && (fresh.length === 0 || g.rng() < 0.5);
  const bucket = useClassic ? classics : fresh.length > 0 ? fresh : stg.pool.filter((id) => id !== avoidId);
  const id = bucket[Math.floor(g.rng() * bucket.length)] || stg.pool[0];
  return DISH_POOL[id];
}

function resetDishState(g, dishObj) {
  g.dish = dishObj;
  g.stepIdx = 0;
  g.gathered = [];
  g.chopCount = 0;
  g.choppedIngs = [];
  g.measuring = null;
  g.boardItems = [];
  g.processorItems = [];
  g.kettleItems = [];
  g.skilletItems = [];
  g.skilletCooked = false;
  g.ovenHasItem = false;
  g.cooking = null;
  g.platedDish = null;
  g.burntStation = null;
  g.orderMaxPatience = computeOrderPatience(g);
  g.orderPatience = g.orderMaxPatience;
  g.autoDelay = 0;
  scheduleChefAuto(g);
}

/** A two-player cook takes an order from the rail: `patience` is what's left of the guest's patience. */
export function assignDish(g, dish, patience, maxPatience) {
  resetDishState(g, dish);
  g.orderMaxPatience = maxPatience;
  g.orderPatience = patience;
}
/** A two-player cook with nothing on the counter (after serving, or when the guest left). */
export function idleCook(g) { resetDishState(g, null); }

function scheduleChefAuto(g) {
  g.autoAction = null;
  g.autoDelay = 0;
  if (g.over || g.burntStation || g.cooking || g.measuring) return;
  const step = currentStep(g);
  if (!step) return;
  if (g.chef.id === "autochop" && step.type === "chop") {
    g.autoAction = "autochop";
    g.autoDelay = 0.32;
  } else if (g.chef.id === "autoskillet" && (step.type === "cook" || step.type === "move") && step.station === "skillet") {
    g.autoAction = "autoskillet";
    g.autoDelay = 0.28;
  } else if (g.chef.id === "autobake" && step.type === "cook" && step.station === "oven") {
    g.autoAction = "autobake";
    g.autoDelay = 0.28;
  } else if (g.chef.id === "autoplate" && step.type === "plate") {
    g.autoAction = "autoplate";
    g.autoDelay = 0.26;
  }
}

export function newGame({ stage = STAGES[0], chef = CHEFS[0], expertTimers = false, seed = null, rng: rngIn = null, co = null } = {}) {
  const stg = typeof stage === "string" ? stageById(stage) : stage;
  const ch = typeof chef === "string" ? chefById(chef) : chef;
  const rng = rngIn ?? (seed != null ? mulberry32(seed) : Math.random);
  const g = {
    stage: stg,
    chef: ch,
    expertTimers: !!expertTimers,
    rng,
    t: 0,
    score: 0,
    dishesDone: 0,
    streak: 0,
    bestStreak: 0,
    wrong: 0,
    hearts: stg.endless ? (stg.maxHearts ?? 3) : 0,
    maxHearts: stg.endless ? (stg.maxHearts ?? 3) : 0,
    dish: null,
    stepIdx: 0,
    gathered: [],
    chopCount: 0,
    choppedIngs: [],
    measuring: null,
    boardItems: [],
    processorItems: [],
    kettleItems: [],
    skilletItems: [],
    skilletCooked: false,
    ovenHasItem: false,
    cooking: null,
    platedDish: null,
    burntStation: null,
    sideDrink: null,
    sideDrinksServed: 0,
    orderMaxPatience: stg.orderPatience,
    orderPatience: stg.orderPatience,
    autoAction: null,
    autoDelay: 0,
    over: false,
    co,
  };
  // a cook in a two-player kitchen starts with no dish: the order rail hands them one (coop.js)
  resetDishState(g, co ? null : pickNextDish(g, null));
  return g;
}

function advanceStep(g, events) {
  const dish = g.dish;
  g.gathered = [];
  g.chopCount = 0;
  g.measuring = null;
  g.stepIdx += 1;
  if (g.stepIdx >= dish.steps.length) {
    const ratio = g.orderMaxPatience > 0 ? Math.max(0, g.orderPatience / g.orderMaxPatience) : 0;
    const speedBonus = Math.round(ratio * (g.chef.id === "brigid" ? WELCOME_BONUS_BRIGID : WELCOME_BONUS));
    const rose = g.chef.id === "elizabeth" && (g.co ? g.co.streak + 1 : g.streak + 1) % ROSE_EVERY === 0 ? ROSE_POINTS : 0; // (her bread turned to roses)
    const pts = dish.points + speedBonus + rose;
    if (g.co) {
      // two cooks share one rail of orders (coop.js): the dish is served for both, then this cook waits for the next order
      g.co.served(g, dish, pts, speedBonus, events);
      resetDishState(g, null);
      return;
    }
    g.score += pts;
    g.dishesDone += 1;
    g.streak += 1;
    if (g.streak > g.bestStreak) g.bestStreak = g.streak;
    events.push({
      type: "serve",
      dish,
      points: pts,
      speedBonus,
      rose,
      banner: { badge: `+${pts} pts`, title: dish.name, body: rose ? `🌹 Roses! +${rose}. ${dish.liner}` : dish.liner, error: false },
    });
    resetDishState(g, pickNextDish(g, dish.id));
  } else {
    scheduleChefAuto(g);
  }
}

function markBoardChopped(g) {
  for (const id of g.boardItems) {
    if (!g.choppedIngs.includes(id)) g.choppedIngs.push(id);
  }
}

function deliverIngredient(g, ingId, stationId, events) {
  if (stationId === "board") g.boardItems.push(ingId);
  else if (stationId === "processor") g.processorItems.push(ingId);
  else if (stationId === "kettle") g.kettleItems.push(ingId);
  else if (stationId === "skillet") g.skilletItems.push(ingId);
  events.push({ type: "arc", ingId, stationId });
}

export function tapIngredient(g, id) {
  const events = [];
  if (g.over || g.measuring) return { events };
  if (!g.stage.unlockedIngs.includes(id)) return { events };

  if (g.burntStation) {
    g.wrong += 1;
    events.push({ type: "sfx", name: "error" });
    events.push({ type: "banner", badge: "Burnt!", title: "Toss it first", body: "Tap Trash to clear burnt food.", error: true });
    return { events };
  }
  if (g.cooking) {
    events.push({ type: "sfx", name: "error" });
    events.push({ type: "banner", badge: "Wait!", title: "Busy...", body: "Let the current station finish first!", error: true });
    return { events };
  }

  const step = currentStep(g);
  if (!step) return { events };

  if (step.type === "measure") {
    events.push({ type: "bounce", ingId: id });
    if (id === step.ing) {
      if (g.chef.id === "automeasure") {
        events.push({ type: "sfx", name: "pop", idx: 3 });
        deliverIngredient(g, id, step.station, events);
        advanceStep(g, events);
      } else {
        events.push({ type: "sfx", name: "pop", idx: 1 });
        g.measuring = { ing: id, unit: step.unit, target: step.target, current: 0, station: step.station };
      }
    } else {
      g.wrong += 1;
      events.push({ type: "sfx", name: "error" });
      events.push({ type: "banner", badge: "Wrong Ingredient", title: `Need ${ING_MAP[step.ing].name}`, body: step.label, error: true });
    }
    return { events };
  }

  if (step.type !== "gather") {
    events.push({ type: "sfx", name: "error" });
    events.push({ type: "banner", badge: "Next Step", title: "Tap the Flashing Station", body: step.label, error: true });
    return { events };
  }

  if (!step.needs.includes(id) || g.gathered.includes(id)) {
    g.wrong += 1;
    events.push({ type: "bounce", ingId: id });
    events.push({ type: "sfx", name: "error" });
    events.push({ type: "banner", badge: "Oops!", title: "Wrong Ingredient", body: `${ING_MAP[id].name} isn't needed right now.`, error: true });
    return { events };
  }

  g.gathered.push(id);
  events.push({ type: "bounce", ingId: id });
  events.push({ type: "sfx", name: "pop", idx: g.gathered.length - 1 });
  deliverIngredient(g, id, step.station, events);
  if (g.gathered.length === step.needs.length) advanceStep(g, events);
  return { events };
}

export function measureAdd(g) {
  const events = [];
  const m = g.measuring;
  if (!m || g.over) return { events };
  if (m.unit === "cup" && m.current < 4) m.current += 1;
  else if (m.unit === "ml" && m.current < 200) m.current += 50;
  else if (m.unit === "dash" && m.current < 3) m.current += 1;
  events.push({ type: "sfx", name: "scoop", idx: m.unit === "ml" ? m.current / 50 : m.current });
  return { events };
}

export function measureDump(g) {
  const events = [];
  if (!g.measuring || g.over) return { events };
  g.measuring.current = 0;
  events.push({ type: "sfx", name: "trash" });
  return { events };
}

export function measurePour(g) {
  const events = [];
  const m = g.measuring;
  if (!m || g.over) return { events };
  if (m.current === m.target) {
    events.push({ type: "sfx", name: "pop", idx: 3 });
    deliverIngredient(g, m.ing, m.station, events);
    advanceStep(g, events);
  } else {
    g.wrong += 1;
    events.push({ type: "sfx", name: "error" });
    events.push({
      type: "banner",
      badge: "Wrong Measure!",
      title: `Measured ${formatMeasure(m.unit, m.current)}`,
      body: `Need ${formatMeasure(m.unit, m.target)}—adjust or Dump!`,
      error: true,
    });
  }
  return { events };
}

export function tapStation(g, id) {
  const events = [];
  if (g.over || g.measuring) return { events };
  if (!g.stage.unlockedStations.includes(id)) return { events };

  if (id === "trash") {
    if (g.burntStation || g.boardItems.length || g.processorItems.length || g.skilletItems.length || g.ovenHasItem) {
      g.burntStation = null;
      g.cooking = null;
      g.measuring = null;
      g.chopCount = 0;
      g.choppedIngs = [];
      g.boardItems = [];
      g.processorItems = [];
      g.kettleItems = [];
      g.skilletItems = [];
      g.skilletCooked = false;
      g.ovenHasItem = false;
      g.platedDish = null;
      g.gathered = [];
      g.stepIdx = 0;
      scheduleChefAuto(g);
      events.push({ type: "sfx", name: "trash" });
      events.push({ type: "burst", stationId: "trash", color: 0x94a3b8, count: 10 });
      events.push({ type: "banner", badge: "Cleared", title: "Fresh Start", body: "Stations cleared—try this dish again!", error: false });
    }
    return { events };
  }

  if (g.burntStation) {
    g.wrong += 1;
    events.push({ type: "sfx", name: "error" });
    events.push({ type: "shake", stationId: g.burntStation });
    events.push({ type: "banner", badge: "Burnt!", title: "Tap Trash", body: "Tap Trash to toss the burnt food.", error: true });
    return { events };
  }

  const step = currentStep(g);
  if (!step) return { events };

  // Expert timer: pull finished food straight onto Plate
  if (g.cooking && g.cooking.done && g.expertTimers && !g.cooking.isProcessor && id === "plate") {
    const nextStep = g.dish.steps[g.stepIdx + 1];
    g.cooking = null;
    if (nextStep && nextStep.type === "plate") {
      g.stepIdx += 1;
      const res = tapStation(g, "plate");
      events.push(...res.events);
    } else {
      advanceStep(g, events);
    }
    return { events };
  }

  // Optional Side Drink multitasking during Skillet/Oven cook timers
  if (id === "kettle" && g.sideDrink) {
    const sd = g.sideDrink;
    g.sideDrink = null;
    const sidePts = sidePoints(g, sd);
    g.score += sidePts;
    g.sideDrinksServed += 1;
    events.push({ type: "sfx", name: "bell" });
    events.push({ type: "sideServe", sideDrink: sd });
    events.push({ type: "burst", stationId: "kettle", color: 0x38bdf8, count: 12 });
    events.push({ type: "banner", badge: `+${sidePts} Side!`, title: sd.name, body: sd.liner, error: false });
    return { events };
  }

  if (g.cooking && !g.cooking.done) {
    events.push({ type: "sfx", name: "error" });
    events.push({ type: "shake", stationId: g.cooking.station });
    events.push({ type: "banner", badge: "Busy...", title: "Almost ready", body: `Wait for the ${STATIONS[g.cooking.station].label} to finish.`, error: true });
    return { events };
  }

  if (step.type === "chop") {
    if (id === "board") {
      g.chopCount += 1;
      events.push({ type: "knife" });
      events.push({ type: "sfx", name: "chop" });
      events.push({ type: "burst", stationId: "board", color: 0x76d63b, count: 6 });
      if (g.chopCount >= step.taps) {
        markBoardChopped(g);
        advanceStep(g, events);
      }
    } else {
      g.wrong += 1;
      events.push({ type: "sfx", name: "error" });
      events.push({ type: "shake", stationId: id });
      events.push({ type: "banner", badge: "Chop First!", title: "Tap the Board", body: step.label, error: true });
    }
    return { events };
  }

  if (step.type === "brew") {
    if (id === "kettle") {
      g.cooking = {
        station: "kettle",
        elapsed: 0,
        duration: step.duration,
        done: false,
        burnElapsed: 0,
        burnLimit: 99,
        verb: step.verb || "Brewing",
        isProcessor: true,
      };
      events.push({ type: "sfx", name: "whoosh" });
      events.push({ type: "burst", stationId: "kettle", color: 0xfff0e7, count: 10 });
    } else {
      g.wrong += 1;
      events.push({ type: "sfx", name: "error" });
      events.push({ type: "shake", stationId: id });
      events.push({ type: "banner", badge: "Use the Kettle!", title: "Brew Drink", body: "Tap the flashing Kettle to brew!", error: true });
    }
    return { events };
  }

  if (step.type === "process") {
    if (id === "processor") {
      g.cooking = {
        station: "processor",
        elapsed: 0,
        duration: step.duration,
        done: false,
        burnElapsed: 0,
        burnLimit: 99,
        verb: step.verb || "Blending",
        isProcessor: true,
      };
      events.push({ type: "sfx", name: "whirr" });
    } else {
      g.wrong += 1;
      events.push({ type: "sfx", name: "error" });
      events.push({ type: "shake", stationId: id });
      events.push({ type: "banner", badge: "Wrong Appliance!", title: "Use the Processor", body: "Tap the flashing Food Processor to blend!", error: true });
    }
    return { events };
  }

  if (step.type === "move") {
    if (id === step.station) {
      g.skilletItems = g.skilletItems.concat(g.boardItems);
      g.boardItems = [];
      events.push({ type: "sfx", name: "whoosh" });
      events.push({ type: "burst", stationId: id, color: 0xfff0e7, count: 10 });
      advanceStep(g, events);
    } else {
      g.wrong += 1;
      events.push({ type: "sfx", name: "error" });
      events.push({ type: "shake", stationId: id });
      events.push({ type: "banner", badge: "Wrong Station!", title: "Oops!", body: `Move it to the ${STATIONS[step.station].label}, not ${STATIONS[id].label}!`, error: true });
    }
    return { events };
  }

  if (step.type === "cook") {
    if (id === step.station) {
      if (step.fromBoard) {
        g.boardItems = [];
        if (id === "oven") g.ovenHasItem = true;
      } else if (step.fromSkillet) {
        g.skilletItems = [];
        if (id === "oven") g.ovenHasItem = true;
      }
      g.cooking = {
        station: id,
        elapsed: 0,
        duration: step.duration,
        done: false,
        burnElapsed: 0,
        burnLimit: 3.2,
        verb: step.verb || "Cooking",
        isProcessor: false,
      };
      events.push({ type: "sfx", name: "whoosh" });
      events.push({ type: "burst", stationId: id, color: 0xf97316, count: 10 });
      if (g.stage.unlockedStations.includes("kettle") && !g.sideDrink && g.rng() < 0.75) {
        const pick = SIDE_DRINKS[Math.floor(g.rng() * SIDE_DRINKS.length)];
        g.sideDrink = { ...pick, timeLeft: 6.5 };
      }
    } else {
      g.wrong += 1;
      events.push({ type: "sfx", name: "error" });
      events.push({ type: "shake", stationId: id });
      events.push({ type: "banner", badge: "Wrong Heat!", title: "Cooked Wrong", body: `${g.dish.name} needs the ${STATIONS[step.station].label}, not ${STATIONS[id].label}!`, error: true });
    }
    return { events };
  }

  if (step.type === "plate") {
    if (id === "plate") {
      g.boardItems = [];
      g.processorItems = [];
      g.kettleItems = [];
      g.skilletItems = [];
      g.skilletCooked = false;
      g.ovenHasItem = false;
      g.cooking = null;
      g.platedDish = g.dish;
      events.push({ type: "sfx", name: "pop", idx: 2 });
      events.push({ type: "burst", stationId: "plate", color: 0xfbe05c, count: 12 });
      advanceStep(g, events);
    } else {
      g.wrong += 1;
      events.push({ type: "sfx", name: "error" });
      events.push({ type: "shake", stationId: id });
      events.push({ type: "banner", badge: "Plate It!", title: "Tap Plate", body: "Tap the flashing white Plate first!", error: true });
    }
    return { events };
  }

  if (step.type === "serve") {
    if (id === "bell" || id === "plate") {
      events.push({ type: "sfx", name: "bell" });
      events.push({ type: "bell" });
      events.push({ type: "burst", stationId: "bell", color: 0xfbe05c, count: 14 });
      advanceStep(g, events);
    } else {
      g.wrong += 1;
      events.push({ type: "sfx", name: "error" });
      events.push({ type: "shake", stationId: id });
      events.push({ type: "banner", badge: "Serve It!", title: "Ring the Bell", body: "Tap the flashing golden Bell to serve!", error: true });
    }
    return { events };
  }

  if (step.type === "gather" || step.type === "measure") {
    g.wrong += 1;
    events.push({ type: "sfx", name: "error" });
    events.push({ type: "shake", stationId: id });
    events.push({ type: "banner", badge: "Prep First!", title: "Tap an Ingredient", body: step.label, error: true });
  }
  return { events };
}

export function tick(g, dt) {
  const events = [];
  if (g.over || dt <= 0) return { events };

  g.t += dt;
  if (!g.stage.endless && g.t >= g.stage.length) {
    g.t = g.stage.length;
    g.over = true;
    events.push({ type: "finish" });
    return { events };
  }

  // Side drink countdown
  if (g.sideDrink) {
    g.sideDrink.timeLeft -= dt;
    if (g.sideDrink.timeLeft <= 0) g.sideDrink = null;
  }

  // Active cooking timer
  if (g.cooking) {
    const rate = cookRate(g, g.cooking.station);
    if (!g.cooking.done) {
      g.cooking.elapsed += dt * rate;
      if (g.cooking.elapsed >= g.cooking.duration) {
        if (g.cooking.station === "skillet") g.skilletCooked = true;
        if (!g.expertTimers || g.cooking.isProcessor) {
          const stId = g.cooking.station;
          g.cooking = null;
          events.push({ type: "sfx", name: "pop", idx: 2 });
          events.push({ type: "burst", stationId: stId, color: 0xfbe05c, count: 10 });
          advanceStep(g, events);
        } else {
          g.cooking.done = true;
          events.push({ type: "sfx", name: "ding" });
        }
      }
    } else {
      g.cooking.burnElapsed += dt;
      if (g.cooking.burnElapsed >= g.cooking.burnLimit) {
        const stId = g.cooking.station;
        g.burntStation = stId;
        g.cooking = null;
        g.ovenHasItem = false;
        g.skilletItems = [];
        g.wrong += 1;
        g.streak = 0;
        events.push({ type: "sfx", name: "error" });
        events.push({ type: "shake", stationId: stId });
        events.push({ type: "burn", stationId: stId });
        events.push({ type: "banner", badge: "Burnt!", title: "Left too long!", body: "Tap Trash to toss burnt food and try again.", error: true });
      }
    }
  }

  // Auto-chef helper action
  if (g.autoAction && !g.cooking && !g.measuring && !g.burntStation) {
    g.autoDelay -= dt;
    if (g.autoDelay <= 0) {
      const act = g.autoAction;
      g.autoAction = null;
      const step = currentStep(g);
      if (act === "autochop" && step?.type === "chop") {
        events.push({ type: "knife" });
        events.push({ type: "sfx", name: "chop" });
        events.push({ type: "burst", stationId: "board", color: 0x76d63b, count: 10 });
        markBoardChopped(g);
        advanceStep(g, events);
      } else if (act === "autoskillet" && step && (step.type === "cook" || step.type === "move") && step.station === "skillet") {
        events.push(...tapStation(g, "skillet").events);
      } else if (act === "autobake" && step && step.type === "cook" && step.station === "oven") {
        events.push(...tapStation(g, "oven").events);
      } else if (act === "autoplate" && step?.type === "plate") {
        events.push(...tapStation(g, "plate").events);
      }
    }
  }

  // Order patience timer (in a two-player kitchen the shared rail keeps it: coop.js)
  if (g.co) return { events };
  g.orderPatience -= dt;
  if (g.orderPatience <= 0) {
    g.streak = 0;
    if (g.stage.endless) {
      g.hearts = Math.max(0, g.hearts - 1);
      g.wrong += 1;
      events.push({ type: "sfx", name: "error" });
      if (g.hearts <= 0) {
        g.over = true;
        events.push({ type: "finish" });
        return { events };
      }
      events.push({ type: "timeout", hearts: g.hearts });
      events.push({ type: "banner", badge: "Missed Order!", title: `${g.hearts} Heart${g.hearts === 1 ? "" : "s"} Left`, body: "Keep cooking—new parish order up!", error: true });
      resetDishState(g, pickNextDish(g, g.dish?.id));
    } else {
      events.push({ type: "sfx", name: "error" });
      events.push({ type: "timeout" });
      events.push({ type: "banner", badge: "Fresh Order!", title: "Guest moved along", body: "No worries—here's the next dish!", error: true });
      resetDishState(g, pickNextDish(g, g.dish?.id));
    }
  }

  return { events };
}
