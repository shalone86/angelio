// Monastery Porter for TWO (kit/together.js): two gates side by side on one screen. Blue keeps the left gate (its porter at its left),
// Red keeps the right gate; each has their own line of visitors (animals and special guests too), their own Welcome / Send away / Bell
// buttons on their side of the screen, their own combo and their own brothers walking out. One shared score and one clock. The rules
// are porter.js's `newDuo` (two whole games); gate.js draws the two gates (`createGate(…, {two: true})`); this file is the round for
// two: what happens on each side, the buttons, the taps and swipes (each finger belongs to the half of the screen it began on) and the end screen.
// (The solo round is in app.js.)
import * as S from "./kit/store.js";
import { speak, stop, whenQuiet } from "./kit/tts.js";
import { sfx } from "./kit/sound.js";
import { vary } from "./kit/vary.js";
import { esc, say, showFinish, wireVoiceToggle } from "./kit/ui.js";
import { registerGamepadHandler } from "./kit/gamepad.js";
import { sideOfX, togetherCounters, togetherSummaryHtml, addPlayTogetherAgain, PLAYERS, SIDES } from "./kit/together.js";
import { newDuo, tickDuo, welcome, sendAway, ringBell, waiting, brotherInGate, speedOf, multOf, duoScore, duoTally, starsForDuo } from "./porter.js";
import { WELCOMES, BUMP_LINES } from "./visitors.js";
import { houseWords } from "./house.js";
import { createGate, loadModels, MODELS } from "./gate.js";
import { GATES } from "./gates.js";
import { createRunTracker, mountUnlockReveal } from "./kit/unlocks.js";

const OUT = -1; // people sent away walk off to the OUTSIDE of their own gate (Blue's to the left, Red's to the right)

/** Play one round for two. Returns the function that stops it. `ctx`: the app's pieces (stage, porters {blue, red}, stars, etc.). */
export function playTwo({ app, stage, si, STAGES, porters, gateStyle, starsOf, progressId, bestKey, route, GAMES, porterIsNew = [], PORTERS, porterOpen, starsFor2 }) {
  const clock0 = stage.endless ? "0:00" : `${Math.floor(stage.length / 60)}:${String(stage.length % 60).padStart(2, "0")}`;
  const half = (side) => `
      <div class="half ${side}" data-half="${side}">
        <div class="bubble porter-bubble ${side}" data-bubble="${side}" aria-live="polite"><span class="mascot" aria-hidden="true">⛪</span><p class="say"></p></div>
        <div class="answers ${side}" data-answers="${side}" aria-label="${PLAYERS[side].name}'s buttons">
          <button type="button" class="answer in" data-side="${side}" data-act="welcome"><span aria-hidden="true">👋</span> Welcome</button>
          <button type="button" class="answer later" data-side="${side}" data-act="away"><span aria-hidden="true">🙋</span> Send away</button>
          ${porters[side].bell ? `<button type="button" class="answer bell" data-side="${side}" data-act="bell"><span aria-hidden="true">🔔</span> Bell</button>` : ""}
        </div>
      </div>`;
  app.innerHTML = `
    <section class="porter-play two${stage.night ? " night" : ""}${stage.endless ? " feast" : ""}">
      <canvas class="gate" aria-label="Two monastery gates. Blue keeps the left gate, Red keeps the right gate."></canvas>
      <div class="pins" aria-hidden="true"></div>
      <div class="hud">
        <a class="icon-btn" href="#/" aria-label="Stop and go home">✕</a>
        <div class="clock" aria-label="${stage.endless ? "How long you've kept the gates" : "Time left"}"><span class="clock-label">${stage.endless ? "🎉 Feast" : esc(stage.name)}</span> <b data-clock>${clock0}</b></div>
        <div class="score" aria-label="Your score together"><b data-score>0</b></div>
        <button class="icon-btn toggle" data-voice title="Read aloud">🔊</button>
      </div>
      ${SIDES.map((s) => `<div class="brother-chip ${s}" data-brother="${s}" hidden></div>${stage.endless ? `<div class="line-meter ${s}" data-line="${s}" aria-label="People waiting at ${PLAYERS[s].name}'s gate (when the row fills, the day is over)"></div>` : ""}`).join("")}
      ${half("blue")}${half("red")}
      <div class="pops" aria-hidden="true"></div>
    </section>`;
  document.body.classList.add("in-game", "porter-game");
  wireVoiceToggle(app.querySelector("[data-voice]"));
  const $ = (q) => app.querySelector(q);
  const popsEl = $(".pops"), pinsEl = $(".pins"), canvas = $("canvas.gate");
  const bubble = Object.fromEntries(SIDES.map((s) => [s, $(`[data-bubble="${s}"]`)]));
  const answers = Object.fromEntries(SIDES.map((s) => [s, $(`[data-answers="${s}"]`)]));
  const btn = (s, a) => $(`[data-side="${s}"][data-act="${a}"]`);
  const hw = Object.fromEntries(SIDES.map((s) => [s, (t) => houseWords(t, porters[s].nun)]));
  const tracker = createRunTracker({ S, items: GATES, starsById: starsFor2 });
  let alive = true, raf = 0, gate = null, stopListeners = () => {}, ended = false;

  // what to say: each side has its own bubble. Only one voice can talk at a time, so a line is read aloud when nobody else is being
  // read to (otherwise it is shown only); `force` lines always are.
  let busyUntil = 0;
  const talkers = Object.fromEntries(SIDES.map((s) => {
    let quietUntil = 0; const said = new Set();
    const talk = (text, { urgent = false, mascot = null, aloud = true, force = false } = {}) => {
      const now = performance.now();
      if (!urgent && now < quietUntil) return false;
      quietUntil = now + 2200;
      if (mascot) bubble[s].querySelector(".mascot").textContent = mascot;
      say(bubble[s], text, { speakText: false });
      if (aloud && (force || now >= busyUntil)) { busyUntil = now + Math.min(6500, 900 + String(bubble[s].lastSaid).length * 62); speak(bubble[s].lastSaid); }
      return true;
    };
    talk.once = (key, text, opts) => { if (said.has(key)) return; if (talk(text, opts)) said.add(key); };
    return [s, talk];
  }));

  (async () => {
    for (const s of SIDES) say(bubble[s], "Opening the gates…", { speakText: false });
    const models = await loadModels(MODELS);
    if (!alive) return;
    gate = createGate(canvas, { models, night: stage.night, two: true, porters, tints: { blue: PLAYERS.blue.hex, red: PLAYERS.red.hex }, gateStyle: gateStyle?.id ?? "classic" });
    const fitView = () => {
      const h = Math.max(...SIDES.map((s) => (bubble[s].offsetHeight || 0) + (answers[s].offsetHeight || 0)));
      gate?.resize({ top: ($(".hud")?.offsetHeight ?? 56) + (stage.endless ? 88 : 64), bottom: h + 22 });
    };
    fitView(); addEventListener("resize", fitView);
    const d = newDuo({ seed: Math.floor(Math.random() * 1e9), stage, porters });
    const L = (s) => d.lanes[s];
    window.__porter = { duo: d, game: d, gate }; // (for the browser tests)
    for (const s of SIDES) gate.lanes[s].sync(L(s), speedOf(L(s)));
    const counters = togetherCounters($(".porter-play"), { top: `${($(".hud")?.offsetHeight ?? 56) + 2}px` });
    talkers.blue(hw.blue(`Blue keeps the left gate. ${stage.rule}`), { urgent: true, mascot: stage.icon });
    talkers.red(hw.red(`Red keeps the right gate. ${stage.rule}`), { urgent: true, mascot: stage.icon, aloud: false });
    speak(`Blue keeps the left gate. Red keeps the right gate. ${hw.blue(stage.rule)}`);

    const pop = (text, x, y, cls = "") => { const el = document.createElement("div"); el.className = "pop " + cls; el.textContent = text; el.style.left = x + "px"; el.style.top = y + "px"; popsEl.append(el); setTimeout(() => el.remove(), 1300); };
    const popAt = (s, id, text, cls = "") => { const p = gate.lanes[s].headOf(id); if (p) pop(text, p.x, p.y - 30, `${cls} ${s}`); };
    const popDoor = (s, text, cls = "") => { const p = gate.lanes[s].screenOf(0, 14, 0); pop(text, p.x, p.y, `${cls} ${s}`); };
    const rumbleTimers = new Map();
    const rumble = (s, act) => { const b = btn(s, act); if (!b) return; b.classList.remove("rumble"); void b.offsetWidth; b.classList.add("rumble"); clearTimeout(rumbleTimers.get(b)); rumbleTimers.set(b, setTimeout(() => b.classList.remove("rumble"), 1600)); };

    // ── what happened at one gate (`s`): the rules say, the screen shows it ──
    const handle = (events) => {
      for (const ev of events) {
        const s = ev.side, g = s ? L(s) : null, lane = s ? gate.lanes[s] : null, talk = s ? talkers[s] : null;
        if (ev.type === "end") { ended = true; continue; }
        if (ev.type === "step-up") talk(ev.v.line, { urgent: true, mascot: ev.v.emoji, aloud: true });
        else if (ev.type === "knock") { sfx.tap(); setTimeout(() => alive && sfx.tap(), 200); }
        else if (ev.type === "brother-start") { lane.brotherOut(ev.b); if (!waiting(g)) talk.once("brother-out", hw[s](`Brother is heading out to ${ev.b.place}. Wait for him to pass the gate!`), { mascot: ev.b.emoji }); }
        else if (ev.type === "brother-cross") lane.flash(ev.b.crossDur);
        else if (ev.type === "decided") {
          const v = ev.v, crowded = !!(g.front || g.queue.length);
          if (ev.dog) { tracker.bump("sent", 1); lane.dogChase(); sfx.chime(); popAt(s, v.id, `+${ev.points} 🐕`, "quick"); lane.sendOn(v.id, OUT); say(bubble[s], "Good dog! Woof!", { speakText: false }); continue; }
          if (ev.how === "away") { sfx.whoosh(); lane.sendOn(v.id, OUT); } else lane.enter(v.id, speedOf(g));
          if (ev.bumped && ev.brother) lane.bump(v.id, ev.brother.id);
          if (ev.forgiven) { popAt(s, v.id, "Forgiven! 💛", "good"); talk(`That's all right! ${v.why}`, { urgent: true, mascot: "💛" }); continue; }
          if (ev.correct) {
            if (ev.how === "away") tracker.bump("sent", 1);
            else {
              tracker.bump("welcomed", 1);
              if (ev.special) tracker.bump("specials", 1);
            }
            if (!ev.bumped) {
              if (ev.quick) tracker.bump("quick", 1);
              if (ev.streak) tracker.maxStat("streak", ev.streak);
            }
          }
          if (ev.correct && ev.bumped) { sfx.bonk(); popDoor(s, "Oops! Bump! 💫", "bump"); talk(hw[s](vary("bump", BUMP_LINES)), { urgent: true, mascot: "💫" }); }
          else if (ev.correct) {
            ev.how === "away" ? sfx.chime() : sfx.win();
            if (ev.special) lane.flash(1.2);
            popAt(s, v.id, `+${ev.points}${ev.mult > 1 ? ` ×${ev.mult}` : ""}${ev.quick ? " ⚡" : ""}`, ev.mult > 1 || ev.special ? "good" : ev.quick ? "quick" : "");
            if (ev.special) talk(v.reply, { urgent: true, mascot: v.emoji });
            else if (!crowded) talk(ev.how === "away" ? v.later : hw[s](vary("welcome", WELCOMES)), { urgent: true, mascot: "⛪" });
            else say(bubble[s], ev.how === "away" ? v.later : hw[s](vary("welcome", WELCOMES)), { speakText: false });
          } else {
            sfx.oops(); popAt(s, v.id, `${ev.points}`, "oops"); rumble(s, v.answer === "away" ? "away" : "welcome");
            if (ev.how === "welcome" && v.answer === "away") { lane.alarm(1.5); popDoor(s, "✗", "bad"); }
            talk(`${vary("oops", ["Oh dear! Not quite.", "Hmm, not this time.", "Oops, that wasn't it."])} ${v.why}`, { urgent: false, mascot: "⛪" });
          }
        } else if (ev.type === "leave") {
          lane.giveUp(ev.v.id); sfx.oops(); popAt(s, ev.v.id, "Gave up", "oops");
          if (ev.v.answer !== "away") rumble(s, "welcome");
          talk(vary("gaveup", ["They got tired of waiting and went home. That's okay!", "Oh, they went home. Try to answer a little faster!"]), { mascot: "⛪" });
        } else if (ev.type === "bell") { sfx.win(); popDoor(s, "🔔 Ding, dong!", "good"); talk("Ding, dong! Everyone is patient again.", { urgent: true, mascot: "🔔" }); }
      }
    };
    // ── one quick move per person, on your own side only ──
    const act = (s, what) => {
      if (ended || d.over) return;
      const g = L(s);
      const evs = what === "welcome" ? welcome(g) : what === "bell" ? ringBell(g) : sendAway(g);
      handle(evs.map((e) => ({ ...e, side: s })));
    };
    app.querySelectorAll("[data-answers]").forEach((box) => box.addEventListener("click", (e) => { const b = e.target.closest("[data-act]"); if (b && !b.disabled) act(b.dataset.side, b.dataset.act); }));
    const KEYS = { blue: { w: "welcome", s: "away", b: "bell" }, red: { arrowup: "welcome", arrowdown: "away", m: "bell" } };
    const keys = (e) => {
      if (e.repeat || (e.target.closest?.("button, a") && (e.key === " " || e.key === "Enter"))) return;
      const k = e.key.toLowerCase();
      for (const s of SIDES) if (KEYS[s][k]) { e.preventDefault?.(); act(s, KEYS[s][k]); }
    };
    addEventListener("keydown", keys);
    const stopGp = registerGamepadHandler((cur, prev, _dt, padIdx) => {
      if (ended || d.over) return false;
      const s = padIdx === 1 ? "red" : "blue";
      if ((cur.a && !prev.a) || (cur.up && !prev.up)) act(s, "welcome");
      else if ((cur.b && !prev.b) || (cur.left && !prev.left) || (cur.right && !prev.right)) act(s, "away");
      else if ((cur.x && !prev.x) || (cur.y && !prev.y)) act(s, "bell");
      return true;
    });
    // each finger belongs to the half of the screen it first touched: a tap on your own gate welcomes, a swipe up welcomes, a swipe sideways sends away
    const downs = new Map();
    const sideAt = (x) => { const r = canvas.getBoundingClientRect(); return sideOfX(x - r.left, r.width); };
    canvas.addEventListener("pointerdown", (e) => { if (!ended && !d.over) downs.set(e.pointerId, { x: e.clientX, y: e.clientY, s: sideAt(e.clientX) }); });
    canvas.addEventListener("pointercancel", (e) => downs.delete(e.pointerId));
    canvas.addEventListener("pointerup", (e) => {
      const dn = downs.get(e.pointerId); downs.delete(e.pointerId);
      if (!dn || ended || d.over) return;
      const s = dn.s, g = L(s), at = waiting(g), dx = e.clientX - dn.x, dy = e.clientY - dn.y;
      if (!at) return;
      if (Math.abs(dx) < 24 && Math.abs(dy) < 24) { if (gate.lanes[s].isGate(e.clientX, e.clientY)) act(s, "welcome"); return; }
      if (Math.abs(dx) >= 28 && Math.abs(dx) >= Math.abs(dy)) {
        if (porters[s].dog && g.t < g.dogUntil) { sfx.tap(); popAt(s, at.id, "Woof! 🐕", ""); return; }
        act(s, "away"); return;
      }
      if (dy <= -28 && Math.abs(dy) > Math.abs(dx)) act(s, "welcome");
    });
    stopListeners = () => { stopGp(); removeEventListener("keydown", keys); removeEventListener("resize", fitView); };

    // ── the clock and what's on screen ──
    let last = performance.now();
    const pins = new Map();
    const frame = (now) => {
      if (!alive) return;
      const dt = document.hidden ? 0 : Math.min(0.1, (now - last) / 1000); last = now;
      if (!ended) {
        handle(tickDuo(d, dt));
        for (const s of SIDES) gate.lanes[s].sync(L(s), speedOf(L(s)));
        const secs = stage.endless ? Math.floor(d.t) : Math.max(0, Math.ceil(d.length - d.t));
        $("[data-clock]").textContent = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}`;
        $("[data-score]").textContent = duoScore(d);
        const tally = duoTally(d);
        const seen = new Set();
        for (const s of SIDES) {
          const g = L(s), at = waiting(g), m = multOf(g);
          counters.set(s, tally[s]); counters.extra(s, m > 1 ? `<small>×${m}</small>` : "");
          for (const b of answers[s].querySelectorAll('[data-act="welcome"], [data-act="away"]')) b.disabled = !at;
          if (porters[s].dog) {
            const barking = g.t < g.dogUntil, aw = btn(s, "away");
            if (barking) aw.disabled = true;
            if (aw.classList.contains("barking") !== barking) { aw.classList.toggle("barking", barking); aw.innerHTML = barking ? `<span aria-hidden="true">🐕</span> Woof!` : `<span aria-hidden="true">🙋</span> Send away`; }
          }
          const bb = btn(s, "bell"); if (bb) bb.disabled = g.bellUsed;
          answers[s].classList.toggle("ready", !!at);
          const crossing = brotherInGate(g);
          btn(s, "welcome").classList.toggle("wait-out", !!(crossing && !porters[s].noBump));
          const bc = $(`[data-brother="${s}"]`); bc.hidden = !crossing;
          if (crossing) bc.textContent = `${crossing.emoji} ${hw[s]("Brother")} heading to ${crossing.place}…`;
          const lm = $(`[data-line="${s}"]`);
          if (lm) { const n = Math.min(g.queue.length, stage.maxLine), html = `<span>🚪</span>${"<i class=on></i>".repeat(n)}${"<i></i>".repeat(stage.maxLine - n)}`; if (lm.innerHTML !== html) lm.innerHTML = html; lm.classList.toggle("danger", n >= stage.maxLine - 2); }
          // the picture over each visitor and outgoing brother, and (at the gate) how long they'll wait
          const lane = gate.lanes[s];
          const getPin = (key) => {
            let p = pins.get(key);
            if (!p) { const el = document.createElement("div"); el.className = `pin ${s}`; el.innerHTML = `<span class="pin-pic"></span><span class="patience"><i></i></span>`; pinsEl.append(el); p = { el, pic: el.firstChild, bar: el.querySelector("i") }; pins.set(key, p); }
            return p;
          };
          for (const v of [...g.queue, g.front]) {
            if (!v || !["line", "arriving", "waiting"].includes(v.state)) continue;
            const at2 = lane.headOf(v.id); if (!at2) continue;
            const key = `${s}${v.id}`; seen.add(key);
            const p = getPin(key);
            if (p.pic.textContent !== v.emoji) p.pic.textContent = v.emoji;
            p.el.style.left = at2.x + "px"; p.el.style.top = at2.y + "px";
            const front = v === g.front && v.state === "waiting", f = v.patience / v.max;
            p.el.classList.remove("out", "crossing"); p.el.classList.toggle("front", front);
            if (front) { p.bar.style.width = `${Math.max(0, f * 100)}%`; p.bar.style.background = f > 0.55 ? "#2fa866" : f > 0.28 ? "#e3b341" : "#e0453f"; }
          }
          for (const b of g.outgoing) {
            const at2 = lane.headOf(b.id); if (!at2) continue;
            const key = `${s}${b.id}`; seen.add(key);
            const p = getPin(key), label = `${b.emoji} ↗`;
            if (p.pic.textContent !== label) p.pic.textContent = label;
            p.el.style.left = at2.x + "px"; p.el.style.top = at2.y + "px";
            p.el.classList.remove("front"); p.el.classList.add("out"); p.el.classList.toggle("crossing", b.state === "crossing");
          }
        }
        for (const [key, p] of pins) if (!seen.has(key)) { p.el.remove(); pins.delete(key); }
        if (ended) finish();
      }
      gate.update(dt);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    async function finish() {
      for (const s of SIDES) answers[s].hidden = true;
      pinsEl.replaceChildren(); app.querySelectorAll("[data-brother]").forEach((b) => { b.hidden = true; });
      for (const s of SIDES) say(bubble[s], hw[s](stage.bell), { speakText: s === "blue" });
      sfx.chime();
      await new Promise((r) => setTimeout(r, 3800));
      if (!alive) return;
      const score = duoScore(d), stars = starsForDuo(d), next = STAGES[si + 1], tally = duoTally(d);
      const opens = next && !next.endless && Math.max(stars, starsOf(stage)) >= 2;
      const old = S.settings()[bestKey(stage, true)] || 0, best = Math.max(old, score), newBest = score > old, beatBest = newBest && old > 0;
      S.setSetting(bestKey(stage, true), best);
      cancelAnimationFrame(raf); gate.dispose(); gate = null; stopListeners();
      document.body.classList.remove("porter-game");
      const wrong = d.lanes.blue.wrong + d.lanes.red.wrong;
      showFinish(app, { id: progressId(stage), stars, mistakes: wrong, byStars: true, newBest: beatBest,
        title: newBest ? "A new best!" : stage.endless ? "What a feast day!" : "The gates are kept!",
        done: `Together you scored ${score}.`, again: `#/play/${stage.id}`, onAgain: route, next: opens ? { href: `#/play/${next.id}`, label: `${next.icon} ${next.name}` } : null });
      const sum = togetherSummaryHtml(tally, { verb: "helped", thing: "visitor", score, stars, need: stars < 3 ? `${d.stage.star3} for three stars` : "" });
      const fresh = PORTERS.filter((p) => porterOpen(p, starsFor2) && !porterIsNew.includes(p.id));
      const h1 = app.querySelector(".finish h1");
      h1?.insertAdjacentHTML("afterend", `<p class="final-score">${newBest ? "A new best together!" : `Your best together: ${best}`}</p>
        <p class="muted">${stage.endless ? `kept the gates ${Math.floor(d.t / 60)}:${String(Math.floor(d.t % 60)).padStart(2, "0")} · ` : ""}${d.lanes.blue.welcomed + d.lanes.blue.greeted + d.lanes.red.welcomed + d.lanes.red.greeted} welcomed · ${d.lanes.blue.sentOn + d.lanes.red.sentOn} sent on their way · best combo Blue ${d.lanes.blue.bestStreak}, Red ${d.lanes.red.bestStreak}</p>`);
      h1?.insertAdjacentHTML("afterend", sum.html);
      if (fresh.length) h1?.insertAdjacentHTML("afterend", `<p class="finish-unlock">🎉 You can play as ${fresh.map((p) => `<b>${esc(p.name)}</b>`).join(" and ")} now!</p>`);
      addPlayTogetherAgain(app, { onAgain: route });
      tracker.checkNow({ starsById: starsFor2 });
      const freshGates = tracker.takeFresh();
      if (freshGates.length) mountUnlockReveal(app, { items: freshGates, S, category: "gate" });
      whenQuiet().then(() => { if (alive) speak(sum.spoken); });
      const all = app.querySelector(".finish .finish-links a[href=\"https://angelio.org/\"]"); if (all) all.href = GAMES;
    }
  })();
  return () => { alive = false; cancelAnimationFrame(raf); gate?.dispose(); gate = null; stopListeners(); };
}
