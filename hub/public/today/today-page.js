// Today's Lesson (angelio.org/today/): a few short stages from different apps for the kid's grade, one plan for language and
// one for math, and one Catechism lesson from Watch & Sing (the same for every grade). Each app's own js/today.js says which stages it has for a grade and which are done; the picking rules, the
// grade table and the running plan live in /js/today.js (a copy of kit/today.js). The apps do the playing.
import { FACES, GRADES, gradeName, activeKid, updateKid, faceHtml } from "/js/kids.js";
import {
  TODAY_APPS, TRACKS, appsFor, startPlan, stageHref, readPlan, endToday, gradeOf, saveGrade, doneToday, recordDone, doneLine, dateKey,
  readSaved, savePlan, progressOf, stepKey,
} from "/js/today.js";
import { trackView, readSaves } from "./track-view.js";
import { initGamepad } from "/js/gamepad.js";
import { takeTip, tipHtml, wireTips } from "/js/tips.js";

initGamepad();

const app = document.getElementById("app");
const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ESC[c]);
let store = null;
try { store = localStorage; } catch { /* blocked */ }
const params = new URLSearchParams(location.search);

// ───────── voice: the games' read-aloud voice, else the device's own ─────────
let audio = null, seq = 0, said = "";
async function say(text) {
  const mine = ++seq;
  try { speechSynthesis.cancel(); audio?.pause(); audio = null; } catch { /* ignore */ }
  try {
    const r = await fetch(`/regroup/api/tts?voice=helena&text=${encodeURIComponent(text)}`);
    if (!r.ok) throw new Error("no voice");
    const blob = await r.blob();
    if (mine !== seq) return;
    const url = URL.createObjectURL(blob);
    const a = new Audio(url);
    audio = a;
    await new Promise((res) => { a.onended = a.onerror = res; a.play().catch(res); });
    URL.revokeObjectURL(url);
  } catch {
    if (mine !== seq) return;
    try { await new Promise((res) => { const u = new SpeechSynthesisUtterance(text); u.rate = 0.95; u.onend = u.onerror = res; speechSynthesis.speak(u); }); } catch { /* no voice */ }
  }
}
document.getElementById("hear").onclick = () => say(said);

// ───────── what each app offers today ─────────
const saves = {};
const modules = {};
/** A slow internet never keeps the whole page waiting for one app. */
const soon = (p, ms = 8000) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error("too slow")), ms))]);
/** grades = { language, math, catechism } (each track can have its own grade). */
async function loadApps(grades) {
  const wanted = [...new Set(Object.keys(TRACKS).flatMap((t) => appsFor(t, grades[t])))];
  await Promise.all(wanted.map(async (a) => {
    try {
      const m = await import(`/${a}/js/today.js`);
      if (m.ready) await soon(m.ready()); // Watch & Sing reads its library first
      modules[a] = m;
    } catch { /* that app isn't reachable: leave it out */ }
    try { saves[a] = JSON.parse(store?.getItem(TODAY_APPS[a].save) ?? "null"); } catch { saves[a] = null; }
  }));
}
const star = (n) => "★".repeat(n) + "☆".repeat(3 - n);
/** A small, kind line for parents on why this stage is here: "New", "Practice again ★☆☆", "Next grade: Grade 4". */
const gname = (g) => { const n = gradeName(g); return n.charAt(0).toUpperCase() + n.slice(1); };
const whyText = (w) => (!w ? "" : w.kind === "picked" ? "Picked by a grown-up" : w.kind === "season" ? `For ${w.label}` : w.kind === "rewatch" ? "Watch again" : w.kind === "next" ? `Next grade: ${gname(w.grade)}` : w.kind === "again" ? `Practice again ${star(Math.max(0, Math.min(3, w.stars | 0)))}${w.threes === 1 ? " · once more" : ""}${w.grade ? ` · ${gname(w.grade)}` : ""}` : "New");
const cap = (t) => TRACKS[t].ungraded; // Catechism: one lesson, named by its own title, with a capital C
const word = (t) => (cap(t) ? TRACKS[t].title : TRACKS[t].title.toLowerCase());
const join = (names) => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`);

async function beginTrack(t, v) {
  const p = v?.plan;
  if (!p || v.state === "done" || v.state === "sticker") return false;
  let at = 0;
  if (!v.fresh) { // resume: the same stages, at the first one not finished (steps finished outside the plan are kept as done too)
    const sv = readSaved(t, store);
    savePlan(store, p, { now: sv?.t ?? Date.now(), done: p.steps.filter((_, k) => v.flags[k]).map(stepKey) });
    at = Math.max(0, v.first);
  } else savePlan(store, p); // a new plan for the day: remembered per kid, so leaving doesn't lose it
  startPlan(p, undefined, at);
  location.href = stageHref(p.steps[at]);
  return true;
}

async function launchTrack(track) {
  const kid = store ? activeKid(store) : null;
  const grade = gradeOf(kid, store, track);
  if (!grade) return false;
  await loadApps({ [track]: grade });
  const v = trackView(track, grade, { store, saves, modules, done: doneToday(store) });
  if (v.state === "sticker") { location.replace(`/today/?done=1&track=${track}`); return true; }
  return beginTrack(track, v);
}

// ───────── screens ─────────
async function home() {
  const kid = store ? activeKid(store) : null;
  const grade = gradeOf(kid, store), grades = Object.fromEntries(Object.keys(TRACKS).map((t) => [t, gradeOf(kid, store, t)]));
  if (!grade) return askGrade(kid);
  await loadApps(grades);
  const done = doneToday(store);
  // Each track: today's set (picked once, then kept for the day), and whether it is started, finished or done (see track-view.js).
  const info = Object.fromEntries(Object.keys(TRACKS).map((t) => [t, trackView(t, grades[t], { store, saves, modules, done })]));
  const shown = Object.values(info).filter((v) => v.state !== "empty");
  const allDone = shown.length > 0 && shown.every((v) => v.state === "done");
  const who = kid ? `<a class="who" href="/kids/?back=${encodeURIComponent("/today/")}" aria-label="Who's playing? Now playing: ${esc(kid.name || "a kid")}">
      <span class="face" style="--kc:${esc(kid.color)}" aria-hidden="true">${faceHtml(kid.face)}</span>
      <span class="hi">${kid.name ? `Hi, ${esc(kid.name)}!` : "Hi there!"}</span></a>` : `<p class="who"><span class="face" aria-hidden="true">${FACES[0]}</span><span class="hi">Hi there!</span></p>`;
  // A tip for grown-ups, a few times only: an app moved a kid up a grade, and they may want to pick the lessons instead.
  const upTrack = Object.keys(TRACKS).find((t) => info[t].fresh && info[t].plan?.steps.some((s) => s.why?.kind === "next"));
  const upTip = upTrack && takeTip(store, "today-moved-up")
    ? tipHtml("today-moved-up", `Moved up a grade in ${esc(TRACKS[upTrack].title)}. Not ready? <a href="/today/build/">Pick their lessons yourself</a>.`) : "";
  const card = (t) => {
    const v = info[t], p = v.plan, T = TRACKS[t];
    if (v.state === "empty") return `<section class="lesson ${t}"><div class="lesson-head"><span class="em" aria-hidden="true">${T.emoji}</span><h2>${T.title}</h2></div><p class="empty">${cap(t) ? "This one needs the internet right now. Try again in a little while." : `Nothing here for ${esc(gradeName(grades[t]))} yet.`}</p></section>`;
    const steps = p ? `<ol class="steps">${p.steps.map((s, k) => `<li${v.flags[k] ? ` class="done" data-done` : ""}><span class="ic" aria-hidden="true">${v.flags[k] ? "✓" : TODAY_APPS[s.app].emoji}</span><span><b>${esc(cap(t) ? s.title : TODAY_APPS[s.app].name)}</b><small>${esc(cap(t) ? TODAY_APPS[s.app].name : s.title)}</small>${s.why && v.fresh ? `<small class="why" data-why="${esc(s.why.kind)}">${esc(whyText(s.why))}</small>` : ""}</span></li>`).join("")}</ol>` : "";
    const foot = v.state === "done" ? `<div class="all-done" data-all-done="${t}" role="status"><span class="party-em" aria-hidden="true">🎉</span><span><b>All done for today!</b><small>Come back tomorrow for a new ${word(t)} lesson.</small></span></div>`
      : v.state === "sticker" ? `<a class="go" data-sticker="${t}" href="/today/?done=1&track=${t}">🎉 Get your sticker</a>`
      : v.state === "going" ? `<button class="go" data-start="${t}">▶ Keep going · ${v.count} of ${v.total} done</button>`
      : `<button class="go" data-start="${t}">▶ Start ${T.title}</button>`;
    return `<section class="lesson ${t}${v.state === "done" ? " finished" : ""}" aria-label="${T.title} lesson">
      <div class="lesson-head"><span class="em" aria-hidden="true">${T.emoji}</span><h2>${T.title}</h2>${v.state === "done" ? `<span class="done-badge">✔ Done today</span>` : ""}
        <button class="hear-card" data-hear="${t}" aria-label="Read the ${T.title} lesson to me">🔊</button></div>
      ${steps}${t === upTrack ? upTip : ""}${foot}</section>`;
  };
  const sayCard = (t) => {
    const v = info[t], T = TRACKS[t];
    if (v.state === "empty") return "";
    if (v.state === "done") return `${T.title}: all done for today! Great job!`;
    if (v.state === "sticker") return `${T.title}: you finished ${v.total > 1 ? `all ${v.total}` : "it"}! Tap to get your sticker!`;
    if (v.state === "going") return `${T.title}: you finished ${v.count} of ${v.total}. Tap Keep going!`;
    if (cap(t)) return `${T.title}: ${v.total > 1 ? `${v.total} lessons.` : v.plan.steps[0].title.replace(/([^.?!])$/, "$1.")}`;
    return `${T.title}: ${join(v.plan.steps.map((s) => TODAY_APPS[s.app].say))}.`;
  };
  const intro = allDone ? `${kid?.name ? `Wow, ${kid.name}! ` : "Wow! "}You did all of today's lesson! Come back tomorrow for a new one.`
    : `${kid?.name ? `Hi, ${kid.name}! ` : "Hi! "}Here is today's lesson for ${gradeName(grade)}${grades.math !== grade ? `, and ${gradeName(grades.math)} math` : ""}.`;
  const anyStart = shown.some((v) => v.state === "ready" || v.state === "going");
  const sayAll = allDone ? intro : [intro, ...Object.keys(TRACKS).map(sayCard), anyStart ? "Tap Start to begin!" : ""].filter(Boolean).join(" ");
  app.innerHTML = `${who}
    ${allDone ? `<div class="day-done" role="status"><span class="party-em" aria-hidden="true">🌟</span><span><b>All done for today!</b><small>You did ${esc(join(Object.keys(TRACKS).filter((t) => info[t].state === "done").map((t) => TRACKS[t].title)))}. See you tomorrow!</small></span></div>`
      : `<p class="lead">Pick one to start. You can do them in any order.</p>`}
    <div class="cards">${Object.keys(TRACKS).map(card).join("")}</div>
    <p class="note"><button class="grade-pill" data-grade-change>${esc(short(grade))}${grades.math !== grade ? ` · Math ${esc(grades.math)}` : ""} · change</button></p>`;
  said = sayAll;
  app.querySelectorAll("[data-start]").forEach((b) => b.onclick = () => beginTrack(b.dataset.start, info[b.dataset.start]));
  app.querySelectorAll("[data-hear]").forEach((b) => b.onclick = () => { said = `${sayCard(b.dataset.hear)}`; say(said); });
  app.querySelector("[data-grade-change]").onclick = () => askGrade(kid, true);
  wireTips(app, store);
  say(sayAll); // may be held back by the browser until the first tap: the 🔊 button always works
}

const short = (g) => (g === "PreK" || g === "K" ? g : `Grade ${g}`);
const chipRow = (attr, cur, label) => `<div class="chips" role="group" aria-label="${esc(label)}">${GRADES.map((g) => `<button class="chip" ${attr}="${g}" aria-pressed="${g === cur}" aria-label="${esc(gradeName(g))}">${g}</button>`).join("")}</div>`;

/** First time: one question, one row (math follows it). Changing (a grown-up's "change"): reading and math, each its own row. */
function askGrade(kid, changing = false) {
  const lead = changing ? "What grade are you in?" : `${kid?.name ? `Hi, ${kid.name}! ` : "Hi! "}What grade are you in?`;
  const cur = gradeOf(kid, store);
  const kidNow = () => (kid && store ? activeKid(store) : null);
  const mathNow = () => gradeOf(kidNow(), store, "math");
  app.innerHTML = changing
    ? `<section class="panel"><h2>${esc(lead)}</h2>
      <p class="note">A grown-up can pick a different grade for math.</p>
      <h3 class="row-title">📖 Language</h3>${chipRow("data-g", cur, "Language grade")}
      <h3 class="row-title">🔢 Math</h3>${chipRow("data-m", mathNow(), "Math grade")}
      <p><button class="grade-pill" data-done>✓ Done</button></p>
      ${takeTip(store, "today-builder") ? tipHtml("today-builder", `Want to pick the lessons yourself? <a href="/today/build/">Lesson builder</a>`)
        : `<p class="note"><a href="/today/build/">📅 Pick the lessons yourself (lesson builder)</a></p>`}</section>`
    : `<section class="panel"><h2>${esc(lead)}</h2>
      <p class="note">Today's Lesson picks games for your grade. A grown-up can change it any time.</p>
      ${chipRow("data-g", cur, "Grade")}</section>`;
  said = lead;
  const press = () => {
    app.querySelectorAll("[data-g]").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.g === gradeOf(kidNow(), store))));
    app.querySelectorAll("[data-m]").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.m === mathNow())));
  };
  app.querySelectorAll("[data-g]").forEach((b) => b.onclick = () => {
    const g = b.dataset.g;
    if (kid && store) updateKid(store, kid.id, { grade: g });
    else saveGrade(store, g); // no kid profile on this device: keep it with the kid's other saves ("today:v1")
    if (kid && store) saveGrade(store, g); // and here too, so a kid removed and re-added keeps it
    say(`${gradeName(g)}. Great!`);
    if (changing) press(); else home();
  });
  app.querySelectorAll("[data-m]").forEach((b) => b.onclick = () => {
    const g = b.dataset.m;
    if (kid && store) updateKid(store, kid.id, { mathGrade: g });
    saveGrade(store, g, "math");
    say(`Math: ${gradeName(g)}. Great!`);
    press();
  });
  app.querySelector("[data-done]")?.addEventListener("click", () => home());
  wireTips(app, store);
  say(lead);
}

function finished() {
  const kid = store ? activeKid(store) : null;
  const plan = readPlan();
  const rec = (() => { try { return JSON.parse(store?.getItem("today:v1") ?? "null")?.last; } catch { return null; } })();
  let track = plan && plan.i >= plan.steps.length ? plan.track : null;
  const asked = params.get("track"); // "Get your sticker": every step is done in the kid's record, but they left before the Finish button
  if (!track && TRACKS[asked]) { // count steps finished outside the plan too, the same way the card did when it offered the sticker
    const sv = readSaved(asked, store);
    if (sv && progressOf(sv, readSaves(sv.steps.map((s) => s.app), store)).first < 0) track = asked;
  }
  if (!track && rec?.date === dateKey() && TRACKS[rec.track]) track = rec.track; // reloading the done page
  if (!track) { location.replace("/today/"); return; }
  const got = recordDone(store, track);
  endToday();
  const line = doneLine(kid?.name);
  const left = Object.keys(TRACKS).filter((t) => !doneToday(store).includes(t)); // what's still to do today
  app.innerHTML = `<section class="party">
      <div class="sticker" aria-hidden="true">${esc(got.e)}</div>
      <h2>You did today's lesson!</h2>
      <p>${esc(TRACKS[track].emoji + " " + TRACKS[track].title)} · ${got.isNew ? "A new sticker for Sticker World!" : "Your sticker is in Sticker World."}</p>
      ${left.length ? "" : `<p class="day-note">✔ ${join(Object.values(TRACKS).map((T) => T.title))} are all done. See you tomorrow!</p>`}
      <div class="actions">
        ${left.map((t) => `<a class="go" data-go-other="${t}" href="/today/?go=${t}">${TRACKS[t].emoji} Do ${TRACKS[t].title} too</a>`).join("")}
        <a class="go plain" href="/stickers/">🌍 Sticker World</a>
        <a class="go plain" href="/">🏠 Home</a>
      </div></section>
    <div class="rain" aria-hidden="true">${Array.from({ length: 26 }, (_, i) => `<i style="left:${(i * 37) % 100}%;animation-duration:${2.4 + (i % 6) * 0.5}s;animation-delay:${(i % 9) * 0.18}s">${["🎉", "⭐", "🌟", "🎈", "✨"][i % 5]}</i>`).join("")}</div>`;
  app.querySelectorAll("[data-go-other]").forEach((b) => b.onclick = async (e) => { e?.preventDefault?.(); if (!(await launchTrack(b.dataset.goOther))) location.href = "/today/"; });
  said = `${line} ${got.isNew ? "You earned a new sticker!" : ""} ${left.length ? "" : "That's all of today's lesson. See you tomorrow!"}`.replace(/\s+/g, " ").trim();
  say(said);
}

const goTrack = params.get("go");
if (params.get("done")) finished();
else if (TRACKS[goTrack]) launchTrack(goTrack).then((ok) => { if (!ok) home(); });
else home();
