// Today's Lesson (angelio.org/today/): a few short stages from different apps for the kid's grade, one plan for language and
// one for math. Each app's own js/today.js says which stages it has for a grade and which are done; the picking rules, the
// grade table and the running plan live in /js/today.js (a copy of kit/today.js). The apps do the playing.
import { FACES, GRADES, gradeName, activeKid, updateKid } from "/js/kids.js";
import {
  TODAY_APPS, TRACKS, appsFor, pickPlan, startPlan, stageHref, readPlan, endToday, gradeOf, saveGrade, doneToday, recordDone, doneLine, dateKey,
  readSaved, savePlan, progressOf, stepKey,
} from "/js/today.js";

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
async function loadApps(grade) {
  const wanted = [...new Set(Object.keys(TRACKS).flatMap((t) => appsFor(t, grade)))];
  await Promise.all(wanted.map(async (a) => {
    try { modules[a] = await import(`/${a}/js/today.js`); } catch { /* that app isn't reachable: leave it out */ }
    try { saves[a] = JSON.parse(store?.getItem(TODAY_APPS[a].save) ?? "null"); } catch { saves[a] = null; }
  }));
}
// What each track shows: today's plan kept in the kid's record (same stages, never re-picked) while it is unfinished, else a fresh pick.
// { plan, saved, prog }: saved/prog are set when the plan was started today (prog: which steps are done, see progressOf).
function planFor(t, grade, done) {
  const saved = readSaved(t, store);
  if (saved && saved.grade === grade) {
    const prog = progressOf(saved, saves);
    if (prog.first >= 0 || !done.includes(t)) return { plan: { track: t, grade, steps: saved.steps }, saved, prog }; // all done but no sticker yet: still shown (Get your sticker)
  }
  return { plan: pickPlan({ track: t, grade, date: dateKey(), modules, saved: saves }), saved: null, prog: null };
}
const star = (n) => "★".repeat(n) + "☆".repeat(3 - n);
/** A small, kind line for parents on why this stage is here: "New", "Practice again ★☆☆", "Next grade: Grade 4". */
const gname = (g) => { const n = gradeName(g); return n.charAt(0).toUpperCase() + n.slice(1); };
const whyText = (w) => (!w ? "" : w.kind === "next" ? `Next grade: ${gname(w.grade)}` : w.kind === "again" ? `Practice again ${star(Math.max(0, Math.min(3, w.stars | 0)))}${w.grade ? ` · ${gname(w.grade)}` : ""}` : "New");
const join = (names) => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`);

// ───────── screens ─────────
async function home() {
  const kid = store ? activeKid(store) : null;
  const grade = gradeOf(kid, store);
  if (!grade) return askGrade(kid);
  await loadApps(grade);
  const done = doneToday(store);
  const info = Object.fromEntries(Object.keys(TRACKS).map((t) => [t, planFor(t, grade, done)]));
  const ps = Object.fromEntries(Object.keys(TRACKS).map((t) => [t, info[t].plan]));
  const who = kid ? `<a class="who" href="/kids/?back=${encodeURIComponent("/today/")}" aria-label="Who's playing? Now playing: ${esc(kid.name || "a kid")}">
      <span class="face" style="--kc:${esc(kid.color)}" aria-hidden="true">${esc(kid.face)}</span>
      <span class="hi">${kid.name ? `Hi, ${esc(kid.name)}!` : "Hi there!"}</span></a>` : `<p class="who"><span class="face" aria-hidden="true">${FACES[0]}</span><span class="hi">Hi there!</span></p>`;
  const card = (t) => {
    const p = ps[t], T = TRACKS[t], { prog } = info[t];
    if (!p) return `<section class="lesson ${t}"><div class="lesson-head"><span class="em" aria-hidden="true">${T.emoji}</span><h2>${T.title}</h2></div><p class="empty">Nothing here for ${esc(gradeName(grade))} yet.</p></section>`;
    return `<section class="lesson ${t}" aria-label="${T.title} lesson">
      <div class="lesson-head"><span class="em" aria-hidden="true">${T.emoji}</span><h2>${T.title}</h2>${done.includes(t) ? `<span class="done-badge">✔ Done today</span>` : ""}
        <button class="hear-card" data-hear="${t}" aria-label="Read the ${T.title} lesson to me">🔊</button></div>
      <ol class="steps">${p.steps.map((s, k) => `<li${prog?.flags[k] ? ` class="done" data-done` : ""}><span class="ic" aria-hidden="true">${prog?.flags[k] ? "✓" : TODAY_APPS[s.app].emoji}</span><span><b>${esc(TODAY_APPS[s.app].name)}</b><small>${esc(s.title)}</small>${s.why && !prog ? `<small class="why" data-why="${esc(s.why.kind)}">${esc(whyText(s.why))}</small>` : ""}</span></li>`).join("")}</ol>
      ${prog && prog.first < 0 ? `<a class="go" data-sticker="${t}" href="/today/?done=1&track=${t}">🎉 Get your sticker</a>`
        : prog && prog.count > 0 ? `<button class="go" data-start="${t}">▶ Keep going · ${prog.count} of ${prog.total} done</button>`
        : `<button class="go" data-start="${t}">▶ Start ${T.title}</button>`}</section>`;
  };
  const sayCard = (t) => !ps[t] ? "" : info[t].prog?.count > 0 ? `${TRACKS[t].title}: you finished ${info[t].prog.count} of ${info[t].prog.total}. ${info[t].prog.first < 0 ? "Tap to get your sticker!" : "Tap Keep going!"}`
    : `${TRACKS[t].title}: ${join(ps[t].steps.map((s) => TODAY_APPS[s.app].say))}.`;
  const intro = `${kid?.name ? `Hi, ${kid.name}! ` : "Hi! "}Here is today's lesson for ${gradeName(grade)}.`;
  const sayAll = [intro, sayCard("language"), sayCard("math"), "Tap Start to begin!"].filter(Boolean).join(" ");
  app.innerHTML = `${who}
    <p class="lead">Pick one to start. Each one is a few short stages.</p>
    <div class="cards">${card("language")}${card("math")}</div>
    <p class="note"><button class="grade-pill" data-grade-change>${esc(grade === "PreK" || grade === "K" ? grade : `Grade ${grade}`)} · change</button></p>`;
  said = sayAll;
  app.querySelectorAll("[data-start]").forEach((b) => b.onclick = () => {
    const t = b.dataset.start, p = ps[t];
    if (!p) return;
    const { saved, prog } = info[t];
    let at = 0;
    if (saved && prog) { // resume: the same stages, at the first one not finished (steps finished outside the plan are kept as done too)
      savePlan(store, { track: t, grade, steps: saved.steps }, { now: saved.t, done: saved.steps.filter((_, k) => prog.flags[k]).map(stepKey) });
      at = Math.max(0, prog.first);
    } else savePlan(store, p); // a new plan for the day: remembered per kid, so leaving doesn't lose it
    startPlan(p, undefined, at);
    location.href = stageHref(p.steps[at]);
  });
  app.querySelectorAll("[data-hear]").forEach((b) => b.onclick = () => { said = `${sayCard(b.dataset.hear)}`; say(said); });
  app.querySelector("[data-grade-change]").onclick = () => askGrade(kid, true);
  say(sayAll); // may be held back by the browser until the first tap: the 🔊 button always works
}

function askGrade(kid, changing = false) {
  const lead = changing ? "What grade are you in?" : `${kid?.name ? `Hi, ${kid.name}! ` : "Hi! "}What grade are you in?`;
  const cur = gradeOf(kid, store);
  app.innerHTML = `<section class="panel"><h2>${esc(lead)}</h2>
      <p class="note">Today's Lesson picks games for your grade. A grown-up can change it any time.</p>
      <div class="chips" role="group" aria-label="Grade">${GRADES.map((g) => `<button class="chip" data-g="${g}" aria-pressed="${g === cur}" aria-label="${esc(gradeName(g))}">${g}</button>`).join("")}</div></section>`;
  said = lead;
  app.querySelectorAll("[data-g]").forEach((b) => b.onclick = () => {
    const g = b.dataset.g;
    if (kid && store) updateKid(store, kid.id, { grade: g });
    else saveGrade(store, g); // no kid profile on this device: keep it with the kid's other saves ("today:v1")
    if (kid && store) saveGrade(store, g); // and here too, so a kid removed and re-added keeps it
    say(`${gradeName(g)}. Great!`);
    home();
  });
  say(lead);
}

const OTHER = { language: "math", math: "language" };
function finished() {
  const kid = store ? activeKid(store) : null;
  const plan = readPlan();
  const rec = (() => { try { return JSON.parse(store?.getItem("today:v1") ?? "null")?.last; } catch { return null; } })();
  let track = plan && plan.i >= plan.steps.length ? plan.track : null;
  const asked = params.get("track"); // "Get your sticker": every step is done in the kid's record, but they left before the Finish button
  if (!track && TRACKS[asked]) { const sv = readSaved(asked, store); if (sv && progressOf(sv, {}).first < 0) track = asked; }
  if (!track && rec?.date === dateKey() && TRACKS[rec.track]) track = rec.track; // reloading the done page
  if (!track) { location.replace("/today/"); return; }
  const got = recordDone(store, track);
  endToday();
  const line = doneLine(kid?.name);
  const other = OTHER[track];
  const otherDone = doneToday(store).includes(other);
  app.innerHTML = `<section class="party">
      <div class="sticker" aria-hidden="true">${esc(got.e)}</div>
      <h2>You did today's lesson!</h2>
      <p>${esc(TRACKS[track].emoji + " " + TRACKS[track].title)} · ${got.isNew ? "A new sticker for Sticker World!" : "Your sticker is in Sticker World."}</p>
      <div class="actions">
        ${otherDone ? "" : `<a class="go" href="/today/">${TRACKS[other].emoji} Do ${TRACKS[other].title} too</a>`}
        <a class="go plain" href="/stickers/">🌍 Sticker World</a>
        <a class="go plain" href="/">🏠 Home</a>
      </div></section>
    <div class="rain" aria-hidden="true">${Array.from({ length: 26 }, (_, i) => `<i style="left:${(i * 37) % 100}%;animation-duration:${2.4 + (i % 6) * 0.5}s;animation-delay:${(i % 9) * 0.18}s">${["🎉", "⭐", "🌟", "🎈", "✨"][i % 5]}</i>`).join("")}</div>`;
  said = `${line} ${got.isNew ? "You earned a new sticker!" : ""}`.trim();
  say(said);
}

if (params.get("done")) finished();
else home();
