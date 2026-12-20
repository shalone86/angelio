// Convent Kitchen for two (kit/together.js): the screen. Blue's counter on the left, Red's on the right, one shared
// rail of orders in the middle (coop.js has the rules). Each counter is its own 3D kitchen with its own chef.
import * as S from "./kit/store.js";
import { whenQuiet } from "./kit/tts.js";
import { vary } from "./kit/vary.js";
import { esc, showFinish, wireVoiceToggle } from "./kit/ui.js";
import { PLAYERS, SIDES, sideOfX, togetherSummaryHtml, addPlayTogetherAgain } from "./kit/together.js";
import { INGREDIENTS, ING_MAP, STATIONS, formatMeasure, stepToEmoji } from "./recipes.js";
import { STAGES, isOpen } from "./stages.js";
import { CHEFS, chefOpen, introForTwo } from "./chefs.js";
import { STYLES } from "./styles.js";
import { createRunTracker, mountUnlockReveal } from "./kit/unlocks.js";
import { currentStep, neededIngredients, shortNextPrompt, tapIngredient, tapStation, measureAdd, measureDump, measurePour, cookRate, sidePoints } from "./kitchen.js";
import { newCoop, coopTick, takeOrder, coopScore, coopStars, coopTimeLeft, heldBy } from "./coop.js";
import { createKitchenScene, loadModels, MODELS } from "./scene.js";
import { playSfx } from "./sfx.js";

const NAME = { blue: "Blue", red: "Red" };
const dishEmoji = (dish) => {
  const ids = [...new Set(dish.steps.flatMap((s) => s.needs ?? (s.ing ? [s.ing] : [])))].slice(0, 3);
  return ids.map((i) => ING_MAP[i].emoji).join("") || "🍽️";
};

/** Run one round for two. `ctx`: app, stage, chefs {blue, red}, sayQueued, route, starsOf, starsById, progressId, GAMES. */
export function viewPlayTogether(ctx) {
  const { app, stage, chefs, styleId = "classic", sayQueued, route, starsOf, starsById, progressId, GAMES } = ctx;
  const si = STAGES.indexOf(stage);
  document.body.classList.add("in-game", "kitchen-game");
  const unlockedBefore = new Set(CHEFS.filter((ch) => chefOpen(ch, starsById)).map((ch) => ch.id));
  const tracker = createRunTracker({ S, items: STYLES, starsById });
  const co = newCoop({ stage, chefs, expertTimers: !!S.settings().expertTimers });
  const st = co.stage; // the stage as played by two (more patience, stars a pair can reach)
  const sound = () => S.settings().sounds !== false;
  const initSec = stage.endless ? 0 : stage.length;

  const paneHtml = (id) => `
    <section class="k2-pane ${id}" data-pane="${id}" aria-label="${NAME[id]}'s counter">
      <div class="k2-head"><span class="k2-who">${PLAYERS[id].dot} ${esc(co.players[id].chef.icon)} ${esc(co.players[id].chef.short)}</span>
        <span class="k2-dish" data-dish></span><span class="strip-steps" data-steps></span><span class="patience-track"><span class="patience-fill" data-pat></span></span></div>
      <div class="canvas-wrap">
        <canvas class="kitchen-canvas" aria-label="${NAME[id]}'s 3D kitchen"></canvas>
        <div class="world-labels" data-labels hidden>
          <div class="world-timer" data-timer hidden><div class="wt-row"><span data-wt-icon>🍳</span><strong data-wt-text>2s</strong></div><div class="wt-bar"><div class="wt-fill" data-wt-fill></div></div></div>
          <div class="world-cue" data-cue hidden></div>
          <div class="world-side-cue" data-side hidden></div>
        </div>
        <div class="measure-box" data-measure hidden>
          <div class="measure-head" data-m-title></div><div class="measure-target" data-m-target></div>
          <div class="measure-gauge"><div class="measure-fill" data-m-fill></div><div class="measure-mark" data-m-mark></div></div>
          <div class="measure-cur" data-m-cur></div>
          <div class="measure-btns"><button type="button" class="m-btn add" data-m-add>+ Scoop</button><button type="button" class="m-btn" data-m-dump>Dump</button><button type="button" class="m-btn pour" data-m-pour>Pour!</button></div>
        </div>
      </div>
      <div class="k2-now" data-now></div>
    </section>`;
  const washHalf = (id) => `
    <div class="k2-wash-half ${id}" data-wash="${id}" role="button" tabindex="0" aria-label="${NAME[id]}: wash your hands">
      <div class="wash-title" data-w-title>${PLAYERS[id].dot} ${NAME[id]}: wash up!</div>
      <div class="wash-sink" data-w-sink aria-hidden="true"><span class="wash-hands" data-w-hands>🤲</span><div class="wash-foam" data-w-foam></div>
        <div class="wash-water"><i></i><i></i><i></i><i></i><i></i></div><div class="wash-sparkles"><i>✨</i><i>✨</i><i>✨</i><i>✨</i></div></div>
      <div class="wash-dots"><span class="w-dot"></span><span class="w-dot"></span><span class="w-dot"></span></div>
      <div class="k2-wash-btn" data-w-btn>🧼 Scrub! (0/3)</div>
    </div>`;

  app.innerHTML = `
    <section class="kitchen-play two">
      <div class="kitchen-hud">
        <a class="icon-btn" href="#/menu" aria-label="Menu">✕</a>
        <div class="clock" aria-label="${stage.endless ? "Time survived" : "Time left"}"><span class="clock-label">${stage.icon} ${esc(stage.name)}</span><b data-clock>${Math.floor(initSec / 60)}:${String(initSec % 60).padStart(2, "0")}</b></div>
        ${stage.endless ? `<div class="hearts" data-hearts aria-label="Hearts">❤️❤️❤️</div>` : ""}
        <div class="score" aria-label="Score together">👥 <b data-score>0</b><span data-combo class="streak"></span></div>
        <button class="icon-btn" data-help aria-label="How to play" title="How to play">❓</button>
        <button class="icon-btn toggle" data-voice title="Read aloud">🔊</button>
      </div>
      <div class="k2-body">
        ${paneHtml("blue")}
        <aside class="k2-rail" aria-label="Orders for both cooks"><div class="k2-rail-title">🍽️ Orders</div><div class="k2-orders" data-orders></div></aside>
        ${paneHtml("red")}
        <div class="k2-wash" data-washall>
          <p class="k2-wash-intro">${esc(introForTwo(chefs.blue, chefs.red))}</p>
          <div class="k2-wash-halves">${washHalf("blue")}${washHalf("red")}</div>
        </div>
        <div class="serve-toast" data-toast hidden aria-live="polite"><div class="serve-toast-top"><span class="serve-badge" data-t-badge></span><strong data-t-title></strong></div><p data-t-body></p></div>
      </div>
    </section>`;
  wireVoiceToggle(app.querySelector("[data-voice]"));
  const $ = (s) => app.querySelector(s);

  const pane = {};
  for (const id of SIDES) {
    const el = $(`[data-pane="${id}"]`), q = (s) => el.querySelector(s);
    const p = (pane[id] = { id, el, q, g: co.players[id], canvas: q("canvas"), scene: null, labels: q("[data-labels]"), nodes: {}, lastAct: performance.now(), hintKey: "", measureOpenedAt: 0 });
    const add = (key, text) => { const d = document.createElement("div"); d.className = "world-tag"; d.textContent = text; p.labels.appendChild(d); p.nodes[key] = d; };
    Object.values(STATIONS).forEach((s) => add(`st_${s.id}`, s.label));
    INGREDIENTS.forEach((i) => add(`ing_${i.id}`, i.name));
  }

  let alive = true, ended = false, raf = 0, handsClean = false, toastTimer = 0, washTimer = 0, lastGentle = 0;
  const toastEl = $("[data-toast]");
  function showToast(badge, title, body, isError, who) {
    $("[data-t-badge]").textContent = badge;
    $("[data-t-title]").textContent = title;
    $("[data-t-body]").textContent = body;
    toastEl.classList.toggle("err", !!isError);
    toastEl.style.borderColor = who && !isError ? PLAYERS[who].hex : "";
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { if (alive) toastEl.hidden = true; }, isError ? 2400 : 3600);
  }

  // ----- washing: both wash together, each scrubs their own hands -----
  const RINSE_MS = 700, SPARKLE_MS = 950;
  const wash = { blue: { taps: 0, done: false }, red: { taps: 0, done: false } };
  let allClean = false;
  const washAll = $("[data-washall]");
  const restart = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
  const startCooking = () => {
    if (!alive || ended || handsClean) return;
    clearTimeout(washTimer);
    handsClean = true;
    washAll.hidden = true;
    for (const id of SIDES) { pane[id].labels.hidden = false; pane[id].lastAct = performance.now(); }
    sayQueued(vary("k2-start", ["Tap an order in the middle to start cooking!", "Pick an order from the middle!", "Take an order and cook it!"]));
  };
  for (const id of SIDES) {
    const half = $(`[data-wash="${id}"]`), w = wash[id];
    const sink = half.querySelector("[data-w-sink]"), hands = half.querySelector("[data-w-hands]"), foam = half.querySelector("[data-w-foam]");
    const btn = half.querySelector("[data-w-btn]"), title = half.querySelector("[data-w-title]");
    const tap = () => {
      if (!alive || ended || handsClean) return;
      if (allClean) { startCooking(); return; } // a tap on the sparkling hands starts right away
      if (w.done || w.taps >= 3) return;
      w.taps += 1;
      half.querySelectorAll(".w-dot").forEach((d, i) => d.classList.toggle("on", i < w.taps));
      if (w.taps < 3) {
        playSfx("wash", w.taps - 1, sound());
        restart(hands, "rub");
        for (let i = 0; i < 4; i++) {
          const b = document.createElement("span");
          b.className = "w-foam";
          const size = 12 + Math.random() * 12;
          b.style.width = b.style.height = `${size.toFixed(0)}px`;
          b.style.left = `${18 + Math.random() * 64}%`;
          b.style.top = `${22 + Math.random() * 52}%`;
          b.style.animationDelay = `${i * 50}ms`;
          foam.appendChild(b);
        }
        btn.textContent = w.taps === 1 ? "🫧 Scrub! (1/3)" : "💧 Rinse! (2/3)";
        return;
      }
      playSfx("rinse", 0, sound());
      sink.classList.add("rinse");
      btn.textContent = "💧 Rinse!";
      setTimeout(() => {
        if (!alive || ended) return;
        w.done = true;
        foam.textContent = "";
        sink.classList.remove("rinse");
        sink.classList.add("sparkle");
        half.classList.add("clean");
        title.textContent = `✨ ${NAME[id]} is clean!`;
        const other = SIDES.find((x) => x !== id);
        if (!wash[other].done) { btn.textContent = `Waiting for ${NAME[other]}…`; return; }
        allClean = true;
        for (const x of SIDES) $(`[data-wash="${x}"] [data-w-btn]`).textContent = "✨ Let's cook!";
        playSfx("ding", 0, sound());
        sayQueued("Sparkling clean!", { dropIfBusy: true });
        washTimer = setTimeout(startCooking, SPARKLE_MS);
      }, RINSE_MS);
    };
    half.addEventListener("click", tap);
    half.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tap(); } });
  }
  sayQueued(`${introForTwo(chefs.blue, chefs.red)} First, wash your hands! Blue taps the left, Red taps the right.`);

  // ----- the rail of orders -----
  const railEl = $("[data-orders]");
  let railSig = "";
  const orderHtml = (o) => {
    const by = o.by;
    return `<div class="k2-order${by ? ` taken ${by}` : ""}" data-order="${o.id}" role="button" tabindex="0" aria-label="${esc(o.dish.name)}${by ? `, ${NAME[by]} is cooking it` : ", tap to cook it"}">
      <span class="k2-o-emoji" aria-hidden="true">${dishEmoji(o.dish)}</span>
      <b class="k2-o-name">${esc(o.dish.shortName)}</b>
      <span class="k2-o-pat"><i data-o-pat></i></span>
      <span class="k2-o-take" aria-hidden="true">${by ? `<span class="k2-o-by ${by}">${PLAYERS[by].dot} ${NAME[by]} cooks</span>` : `<span class="k2-o-half blue">🔵</span><span class="k2-o-half red">🔴</span>`}</span>
    </div>`;
  };
  function renderRail() {
    const sig = co.orders.map((o) => `${o.id}${o.by ?? ""}`).join(",");
    if (sig !== railSig) { railSig = sig; railEl.innerHTML = co.orders.map(orderHtml).join(""); }
    for (const o of co.orders) {
      const bar = railEl.querySelector(`[data-order="${o.id}"] [data-o-pat]`);
      if (!bar) continue;
      const r = Math.max(0, Math.min(1, o.patience / o.max));
      bar.style.width = `${(r * 100).toFixed(0)}%`;
      bar.classList.toggle("low", r < 0.35);
    }
  }
  railEl.addEventListener("pointerdown", (e) => {
    const card = e.target.closest("[data-order]");
    if (!card || !alive || ended || !handsClean) return;
    // the left half of a card is Blue's, the right half Red's
    const r = card.getBoundingClientRect();
    const who = sideOfX(e.clientX - r.left, r.width);
    const res = takeOrder(co, who, Number(card.dataset.order));
    pane[who].lastAct = performance.now();
    handle(res.events, who);
    for (const ev of res.events) if (ev.type === "taken") sayQueued(vary("k2-take", [`${NAME[who]} is cooking ${ev.order.dish.shortName}!`, `${NAME[who]} takes the ${ev.order.dish.shortName}!`, `Go, ${NAME[who]}! ${ev.order.dish.shortName}!`]), { dropIfBusy: true });
    render();
  });

  // ----- per-counter screen bits -----
  function renderPane(p) {
    const g = p.g, dish = g.dish, step = currentStep(g);
    p.q("[data-dish]").textContent = dish ? `${dishEmoji(dish)} ${dish.shortName}` : "👆 Pick an order in the middle";
    p.el.classList.toggle("idle", !dish);
    p.q("[data-steps]").innerHTML = dish ? dish.steps.map((s, i) => `<span class="strip-chip ${i < g.stepIdx ? "done" : i === g.stepIdx ? "now" : ""}">${stepToEmoji(s, i === g.stepIdx, g.chopCount)}</span>`).join("") : "";
    const o = heldBy(co, p.id), r = o ? Math.max(0, Math.min(1, o.patience / o.max)) : 0;
    const pat = p.q("[data-pat]");
    pat.style.width = `${(r * 100).toFixed(0)}%`;
    pat.classList.toggle("low", !!o && r < 0.35);
    const now = p.q("[data-now]");
    now.classList.remove("is-cook", "is-side", "is-warn");
    if (g.burntStation) { now.textContent = "🗑️ Burnt! Tap Trash!"; now.classList.add("is-warn"); }
    else if (g.cooking) {
      const pct = Math.min(100, Math.round((g.cooking.elapsed / g.cooking.duration) * 100));
      now.textContent = g.cooking.done ? `🔔 ${STATIONS[g.cooking.station].label} ready! Tap Plate!` : `⏳ ${g.cooking.verb} (${pct}%)`;
      now.classList.add("is-cook");
    } else if (g.sideDrink) { now.textContent = `☕ Bonus +${sidePoints(g, g.sideDrink)}: tap the Kettle!`; now.classList.add("is-side"); }
    else if (step) now.textContent = `▶ ${step.label}`;
    else now.textContent = handsClean ? "Tap an order in the middle ⟷" : "";
    // measuring widget
    const me = p.q("[data-measure]"), ms = g.measuring;
    if (ms) {
      if (me.hidden) p.measureOpenedAt = performance.now();
      me.hidden = false;
      const maxVal = ms.unit === "cup" ? 4 : ms.unit === "ml" ? 200 : 3;
      p.q("[data-m-title]").textContent = `${ING_MAP[ms.ing].emoji} Measure ${ING_MAP[ms.ing].name}`;
      p.q("[data-m-target]").textContent = `Target: ${formatMeasure(ms.unit, ms.target)}`;
      p.q("[data-m-cur]").textContent = formatMeasure(ms.unit, ms.current);
      p.q("[data-m-fill]").style.width = `${Math.min(100, (ms.current / maxVal) * 100)}%`;
      p.q("[data-m-mark]").style.left = `${Math.min(98, (ms.target / maxVal) * 100)}%`;
      p.q("[data-m-add]").textContent = ms.unit === "cup" ? "+ ¼ Cup" : ms.unit === "ml" ? "+ 50 ml" : "+ 1 Dash";
    } else me.hidden = true;
  }
  const placeClamp = (el, pos, w, h) => { el.style.left = `${Math.max(36, Math.min(w - 36, pos.x))}px`; el.style.top = `${Math.max(30, Math.min(h - 10, pos.y))}px`; };
  function updateLabels(p) {
    const { scene, g } = p;
    if (!scene || !handsClean) return;
    const step = currentStep(g), needed = neededIngredients(g), hi = S.settings().highlights !== false;
    const wrap = p.canvas.parentElement, w = wrap.clientWidth || 200, h = wrap.clientHeight || 300;
    for (const k of Object.keys(STATIONS)) {
      const el = p.nodes[`st_${k}`], pos = scene.projectAnchor("station", k);
      if (!pos) { el.style.display = "none"; continue; }
      el.style.display = "block"; el.style.left = `${pos.x}px`; el.style.top = `${pos.y}px`;
      el.classList.toggle("anchor-bottom", pos.anchor === "bottom");
      const active = !g.cooking && !g.measuring && !g.burntStation && step?.station === k && step.type !== "gather" && step.type !== "measure";
      el.classList.toggle("active-st", active || (g.burntStation && k === "trash"));
      el.classList.toggle("side-st", k === "kettle" && !!g.sideDrink);
    }
    for (const ing of INGREDIENTS) {
      const el = p.nodes[`ing_${ing.id}`], pos = scene.projectAnchor("ingredient", ing.id);
      if (!pos) { el.style.display = "none"; continue; }
      el.style.display = "block"; el.style.left = `${pos.x}px`; el.style.top = `${pos.y}px`;
      el.classList.toggle("anchor-bottom", pos.anchor === "bottom");
      el.classList.toggle("active-ing", hi && needed.includes(ing.id));
    }
    const timerEl = p.q("[data-timer]");
    if (g.cooking) {
      const tPos = scene.projectTop("station", g.cooking.station);
      if (tPos) {
        timerEl.hidden = false; placeClamp(timerEl, tPos, w, h);
        const icon = p.q("[data-wt-icon]"), text = p.q("[data-wt-text]"), fill = p.q("[data-wt-fill]");
        if (!g.cooking.done) {
          const rate = cookRate(g, g.cooking.station);
          timerEl.classList.remove("wt-ready", "wt-burn");
          icon.textContent = STATIONS[g.cooking.station].emoji;
          text.textContent = `${Math.ceil(Math.max(0.1, (g.cooking.duration - g.cooking.elapsed) / rate))}s`;
          fill.style.width = `${Math.min(100, (g.cooking.elapsed / g.cooking.duration) * 100).toFixed(0)}%`;
        } else {
          const bf = Math.min(1, g.cooking.burnElapsed / g.cooking.burnLimit), urgent = bf >= 0.45;
          timerEl.classList.toggle("wt-ready", !urgent); timerEl.classList.toggle("wt-burn", urgent);
          icon.textContent = urgent ? "🔥" : "✅";
          text.textContent = urgent ? `Quick! ${Math.max(0, Math.ceil(g.cooking.burnLimit - g.cooking.burnElapsed))}s` : "Done!";
          fill.style.width = `${((1 - bf) * 100).toFixed(0)}%`;
        }
      } else timerEl.hidden = true;
    } else timerEl.hidden = true;
    let cuePos = null, cueText = "", cueCls = "";
    if (g.burntStation) { cuePos = scene.projectTop("station", "trash"); cueText = "🗑️ Toss!"; cueCls = "cue-warn"; }
    else if (g.cooking && g.cooking.done && g.expertTimers && !g.cooking.isProcessor) { cuePos = scene.projectTop("station", "plate"); cueText = "🍽️ Plate!"; cueCls = "cue-go"; }
    else if (!g.cooking && !g.measuring && step) {
      const at = (kind, id, text, cls = "cue-go") => { cuePos = scene.projectTop(kind, id); cueText = text; cueCls = cls; };
      if (step.type === "chop") at("station", "board", `🔪 Chop! ${g.chopCount}/${step.taps}`, "cue-chop");
      else if (step.type === "move") at("station", step.station, `➡️ ${STATIONS[step.station].emoji} Move!`);
      else if (step.type === "cook") at("station", step.station, `${STATIONS[step.station].emoji} ${step.verb || "Cook"}!`);
      else if (step.type === "process") at("station", "processor", "🌪️ Blend!");
      else if (step.type === "brew") at("station", "kettle", "🫖 Brew!");
      else if (step.type === "plate") at("station", "plate", "🍽️ Plate!");
      else if (step.type === "serve") at("station", "bell", "🔔 Serve!");
      else if (step.type === "measure") at("ingredient", step.ing, "📏 Measure!");
    }
    const cueEl = p.q("[data-cue]");
    if (cuePos && cueText) { cueEl.hidden = false; cueEl.textContent = cueText; cueEl.className = `world-cue ${cueCls}`; placeClamp(cueEl, cuePos, w, h); } else cueEl.hidden = true;
    const sideEl = p.q("[data-side]");
    if (g.sideDrink && g.cooking?.station !== "kettle") {
      const sp = scene.projectTop("station", "kettle");
      if (sp) { sideEl.hidden = false; sideEl.textContent = `☕ +${sidePoints(g, g.sideDrink)}!`; placeClamp(sideEl, sp, w, h); } else sideEl.hidden = true;
    } else sideEl.hidden = true;
  }

  function render() {
    const secs = stage.endless ? Math.floor(co.t) : Math.ceil(coopTimeLeft(co));
    $("[data-clock]").textContent = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}`;
    $("[data-score]").textContent = coopScore(co);
    $("[data-combo]").textContent = co.streak >= 5 ? "×3" : co.streak >= 3 ? "×2" : "";
    const h = $("[data-hearts]");
    if (h) h.textContent = "❤️".repeat(co.hearts) + "🤍".repeat(Math.max(0, co.maxHearts - co.hearts));
    renderRail();
    for (const id of SIDES) renderPane(pane[id]);
  }

  function handle(events, who) {
    for (const ev of events) {
      const to = ev.player ?? who;
      if (ev.type === "sfx") playSfx(ev.name, ev.idx ?? 0, sound());
      else if (ev.type === "banner") {
        showToast(ev.badge, ev.title, ev.body, ev.error, to);
        if (ev.error && to && !ev.soft) { const cue = shortNextPrompt(pane[to].g); if (cue) sayQueued(`${NAME[to]}: ${cue}`, { dropIfBusy: true }); }
        else if (ev.soft && to) sayQueued(`${NAME[to]}: ${ev.title}`, { dropIfBusy: true });
      } else if (ev.type === "serve") {
        tracker.bump("dishes", 1);
        tracker.maxStat("bestStreak", co.streak);
        showToast(ev.banner.badge, ev.banner.title, ev.banner.body, false, ev.player);
        sayQueued(vary("k2-serve", [`${NAME[ev.player]} served ${ev.dish.shortName}!`, `Yum! ${ev.dish.shortName}!`, `Hooray, ${NAME[ev.player]}!`, "Another happy guest!"]), { dropIfBusy: true });
      } else if (ev.type === "sideServe") {
        tracker.bump("sideDrinks", 1);
        showToast(`+${sidePoints(co.players[to] ?? co.players.blue, ev.sideDrink)} Side!`, ev.sideDrink.name, ev.sideDrink.liner, false, to);
      } else if (ev.type === "finish") finish();
      else {
        if (ev.type === "knife") tracker.bump("chops", 1);
        if (to && pane[to]?.scene && ["arc", "bounce", "knife", "bell", "shake", "serve", "sideServe", "burst", "burn", "hop"].includes(ev.type)) pane[to].scene.handleEvents([ev]);
      }
    }
  }

  function finish() {
    if (ended || !alive) return;
    ended = true;
    cancelAnimationFrame(raf);
    for (const id of SIDES) { pane[id].scene?.dispose(); pane[id].scene = null; }
    clearTimeout(toastTimer); clearTimeout(washTimer);
    document.body.classList.remove("kitchen-game");
    const score = coopScore(co), stars = coopStars(co), next = STAGES[si + 1];
    const opens = next && isOpen(si + 1, (s) => (s.id === stage.id ? Math.max(stars, starsOf(s)) : starsOf(s)));
    showFinish(app, {
      id: progressId(stage), stars, mistakes: co.lost, byStars: true, newBest: false,
      title: stage.endless ? "Kitchen Rush Complete!" : "Feast Served, together!",
      done: `You scored ${score} together.`,
      again: `#/play/${stage.id}`, onAgain: route,
      next: opens ? { href: `#/play/${next.id}`, label: `${next.icon} ${next.name}` } : null,
    });
    const fin = app.querySelector(".finish h1");
    const sum = togetherSummaryHtml({ blue: co.by.blue.dishes, red: co.by.red.dishes }, { verb: "served", thing: "dish", things: "dishes", score, stars, need: stars < 3 ? `${st.star3} for three stars` : "" });
    const fresh = CHEFS.filter((ch) => chefOpen(ch, starsById) && !unlockedBefore.has(ch.id));
    if (fresh.length) fin?.insertAdjacentHTML("afterend", `<p class="finish-unlock">🎉 ${fresh.map((ch) => `<b>${esc(ch.name)}</b>`).join(" and ")} joined the kitchen!</p>`);
    fin?.insertAdjacentHTML("afterend", `${sum.html}<p class="muted">best streak ${co.bestStreak}${co.lost ? ` · ${co.lost} ${co.lost === 1 ? "guest" : "guests"} moved along` : ""}</p>`);
    addPlayTogetherAgain(app, { onAgain: route });
    tracker.checkNow({ starsById });
    const freshStyles = tracker.takeFresh();
    if (freshStyles.length) {
      mountUnlockReveal(app, { items: freshStyles, S, category: "kitchenStyle" });
    }
    const all = app.querySelector('.finish .finish-links a[href="https://angelio.org/"]');
    if (all) all.href = GAMES;
    whenQuiet().then(() => { if (alive) sayQueued(sum.spoken); });
  }

  // ----- input: each counter's own canvas belongs to its own player -----
  const cleanups = [];
  for (const id of SIDES) {
    const p = pane[id], g = p.g;
    const guard = (fn) => (e) => { e.stopPropagation(); if (!alive || ended || performance.now() - p.measureOpenedAt < 350) return; p.lastAct = performance.now(); handle(fn(g).events, id); render(); };
    p.q("[data-m-add]").addEventListener("click", guard(measureAdd));
    p.q("[data-m-dump]").addEventListener("click", guard(measureDump));
    p.q("[data-m-pour]").addEventListener("click", guard(measurePour));
    const onTap = (e) => {
      if (!alive || ended || !p.scene || !handsClean) return;
      p.lastAct = performance.now();
      const hit = p.scene.pick(e.clientX, e.clientY);
      if (!hit) return;
      if (!g.dish) { // nothing to cook yet: say so gently (not too often), never an error
        if (performance.now() - lastGentle > 3500) { lastGentle = performance.now(); showToast("Pick an order", `${NAME[id]}, tap an order`, "The orders are in the middle. Tap yours!", false, id); sayQueued(`${NAME[id]}, tap an order in the middle!`, { dropIfBusy: true }); }
        return;
      }
      handle((hit.kind === "ingredient" ? tapIngredient(g, hit.id) : tapStation(g, hit.id)).events, id);
      if (!ended) render();
    };
    p.canvas.addEventListener("pointerdown", onTap);
    cleanups.push(() => p.canvas.removeEventListener("pointerdown", onTap));
  }
  $("[data-help]").addEventListener("click", () => {
    showToast("How to Play", stage.name, "Tap an order in the middle to cook it at your counter. Serve it to the guests together!", false);
    sayQueued(`${stage.rule} Tap an order in the middle to cook it at your counter.`);
  });

  let onResize = null;
  (async () => {
    const models = await loadModels(MODELS);
    if (!alive || ended) return;
    for (const id of SIDES) {
      const p = pane[id];
      p.scene = createKitchenScene(p.canvas, { models, narrow: true, styleId, onContextLost: () => showToast("Display Reset", "Restoring 3D View", "Tap to continue cooking!", true) });
      p.scene.setChef(p.g.chef);
      p.scene.resize();
    }
    render();
    onResize = () => { for (const id of SIDES) pane[id].scene?.resize(); };
    window.addEventListener("resize", onResize);
    let last = performance.now();
    const frame = (now) => {
      if (!alive || ended) return;
      const dt = document.hidden ? 0 : Math.min(0.1, (now - last) / 1000);
      last = now;
      if (!handsClean) {
        for (const id of SIDES) pane[id].scene.update(dt, pane[id].g, { highlights: false });
        raf = requestAnimationFrame(frame);
        return;
      }
      handle(coopTick(co, dt).events);
      if (ended || co.over) return;
      const hi = S.settings().highlights !== false;
      for (const id of SIDES) { const p = pane[id]; p.scene.update(dt, p.g, { highlights: hi }); updateLabels(p); }
      render();
      // gentle voice hints for a cook who has stopped (never for one waiting on a timer)
      for (const id of SIDES) {
        const p = pane[id], g = p.g;
        if (g.cooking && !g.cooking.done && !g.sideDrink) { p.lastAct = now; continue; }
        if (now - p.lastAct < 5000) continue;
        const key = `${g.dish?.id ?? "-"}:${g.stepIdx}:${g.gathered.length}:${g.chopCount}:${g.measuring?.current ?? ""}:${co.orders.length}`;
        if (key === p.hintKey) continue;
        p.hintKey = key;
        const cue = g.dish ? shortNextPrompt(g) : co.orders.some((o) => !o.by) ? "tap an order in the middle!" : "";
        if (cue) sayQueued(`${NAME[id]}, ${cue.charAt(0).toLowerCase()}${cue.slice(1)}`, { dropIfBusy: true });
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
  })();

  return () => {
    alive = false;
    cancelAnimationFrame(raf);
    clearTimeout(toastTimer); clearTimeout(washTimer);
    if (onResize) window.removeEventListener("resize", onResize);
    cleanups.forEach((f) => f());
    for (const id of SIDES) { pane[id].scene?.dispose(); pane[id].scene = null; }
  };
}
