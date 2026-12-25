// The lesson builder (angelio.org/today/build/, For grown-ups): a grown-up picks the lessons the playing kid practices in
// Today's Lesson, for Language, Math and/or Catechism, for a few days or until changed. Every change is saved at once (custom.js);
// a track with no lessons picked is automatic again. Catechism lessons have no grades: they are picked by course. The games are read from each app's own js/today.js, like the Today page.
import { FACES, GRADES, gradeName, activeKid, faceHtml } from "/js/kids.js";
import { TODAY_APPS, TRACKS, gradeOf, dateKey } from "/js/today.js";
import { DAY_CHOICES, MAX_STEPS, customOf, saveCustom, clearCustom, lastDay } from "../custom.js";

const app = document.getElementById("app");
const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ESC[c]);
let store = null;
try { store = localStorage; } catch { /* blocked */ }

const modules = {}, saves = {};
async function loadApps() {
  const all = Object.values(TRACKS).flatMap((t) => t.order);
  await Promise.all(all.map(async (a) => {
    try {
      const m = await import(`/${a}/js/today.js`);
      await m.ready?.(); // Watch & Sing reads its library first
      modules[a] = m;
    } catch { /* not reachable: left out */ }
    try { saves[a] = JSON.parse(store?.getItem(TODAY_APPS[a].save) ?? "null"); } catch { saves[a] = null; }
  }));
}
/** What an app's lessons are listed by: its grades, or for Watch & Sing its courses ({ id: { title, emoji } }). */
const coursesOf = (a) => (modules[a]?.groups ? Object.fromEntries(modules[a].groups().map((c) => [c.id, c])) : null);
const gradesOf = (a) => (coursesOf(a) ? Object.keys(coursesOf(a)) : modules[a] ? GRADES.filter((g) => (modules[a].stagesFor(g) ?? []).length) : []);
const starsOf = (a, id) => { try { return modules[a]?.starsOf ? modules[a].starsOf(saves[a], id) : modules[a]?.isDone(saves[a], id) ? 3 : 0; } catch { return 0; } };
const stars = (n) => (n > 0 ? "★".repeat(n) + "☆".repeat(3 - n) : "not played yet");
/** How the kid did on it: the stars, or for a video lesson whether it was watched. */
const how = (a, id) => (!TODAY_APPS[a].watched ? stars(starsOf(a, id)) : !modules[a]?.isDone(saves[a], id) ? "not watched yet" : `watched ${starsOf(a, id) ? stars(starsOf(a, id)) : "✓"}`);
const dayName = (key) => { const [y, m, d] = key.split("-").map(Number); return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" }); };
const DAY_LABEL = { 1: "1 day", 2: "2 days", 3: "3 days", 5: "5 days", 7: "1 week", 0: "Until I change it" };
const short = (g) => (g === "PreK" || g === "K" ? g : `Grade ${g}`);

// per track: the lessons (draft = what is saved), how many days, and the open picker { app, grade } or null
const state = {};
function load(t) {
  const c = customOf(t, store);
  state[t] = { steps: c ? c.steps : [], days: c ? c.days : 1, picker: state[t]?.picker ?? null };
}
function save(t) {
  const s = state[t];
  if (s.steps.length) saveCustom(store, t, s.steps, s.days); else clearCustom(store, t);
  load(t);
}

function status(t) {
  const c = customOf(t, store), today = dateKey();
  if (!c) return `<p class="status auto">🤖 <b>Automatic.</b> Today's Lesson picks the lessons by itself.</p>`;
  const when = c.days === 0 ? "every day until you change it"
    : c.days === 1 && c.from === today ? "today only"
    : c.days === 1 ? `on ${esc(dayName(c.from))}` : `every day through ${esc(dayName(lastDay(c)))}`;
  const later = c.from > today ? ` It starts ${esc(dayName(c.from))}: today's ${TRACKS[t].ungraded ? TRACKS[t].title : TRACKS[t].title.toLowerCase()} lesson was already started.` : "";
  return `<p class="status mine">✅ <b>Your lessons</b>, ${when}.${later}</p>`;
}

function picker(t) {
  const s = state[t], p = s.picker;
  const apps = TRACKS[t].order.filter((a) => gradesOf(a).length);
  const grades = gradesOf(p.app);
  const list = modules[p.app]?.stagesFor(p.grade) ?? [], courses = coursesOf(p.app);
  const has = (id) => s.steps.some((x) => x.app === p.app && x.stage === id);
  const full = s.steps.length >= MAX_STEPS;
  return `<div class="picker" role="group" aria-label="Add lessons">
      ${apps.length < 2 && courses ? "" : `<div class="pick-row" role="group" aria-label="Game">${apps.map((a) => `<button class="pill" data-papp="${a}" aria-pressed="${a === p.app}">${TODAY_APPS[a].emoji} ${esc(TODAY_APPS[a].name)}</button>`).join("")}</div>`}
      <div class="pick-row" role="group" aria-label="${courses ? "Course" : "Grade"}">${grades.map((g) => `<button class="pill small" data-pgrade="${esc(g)}" aria-pressed="${g === p.grade}" aria-label="${esc(courses ? courses[g].title : gradeName(g))}">${courses ? `${esc(courses[g].emoji)} ${esc(courses[g].title)}` : esc(short(g))}</button>`).join("")}</div>
      ${full ? `<p class="note">That's ${MAX_STEPS} lessons, the most for one day. Remove one to add another.</p>` : ""}
      <ul class="pick-list">${list.map((st) => {
        const on = has(st.id);
        return `<li><button class="pick${on ? " on" : ""}" data-pstage="${esc(st.id)}" aria-pressed="${on}" ${!on && full ? "disabled" : ""}>
          <span class="tick" aria-hidden="true">${on ? "✓" : "+"}</span><span><b>${esc(st.title)}</b><small>${esc(how(p.app, st.id))}</small></span></button></li>`;
      }).join("") || `<li class="note">No lessons here.</li>`}</ul>
      <button class="go done-pick" data-pclose>✓ Done adding</button>
    </div>`;
}

function card(t, kid) {
  const s = state[t], T = TRACKS[t];
  const rows = s.steps.map((x, i) => `<li><span class="ic" aria-hidden="true">${TODAY_APPS[x.app].emoji}</span>
      <span class="what"><b>${esc(T.ungraded ? x.title : TODAY_APPS[x.app].name)}</b><small>${T.ungraded ? "" : `${esc(x.title)} · `}${esc(how(x.app, x.stage))}</small></span>
      <span class="tools">
        <button class="mini" data-up="${i}" aria-label="Move ${esc(x.title)} up" ${i === 0 ? "disabled" : ""}>↑</button>
        <button class="mini" data-down="${i}" aria-label="Move ${esc(x.title)} down" ${i === s.steps.length - 1 ? "disabled" : ""}>↓</button>
        <button class="mini x" data-remove="${i}" aria-label="Remove ${esc(x.title)}">✕</button></span></li>`).join("");
  return `<section class="lesson ${t}" data-track="${t}" aria-label="${T.title}">
      <div class="lesson-head"><span class="em" aria-hidden="true">${T.emoji}</span><h2>${T.title}</h2><span class="grade-tag">${T.ungraded ? "All ages" : esc(short(gradeOf(kid, store, t) || "1"))}</span></div>
      ${status(t)}
      ${s.steps.length ? `<ol class="steps chosen">${rows}</ol>` : ""}
      ${s.picker ? picker(t) : `<button class="go add" data-add ${s.steps.length >= MAX_STEPS ? "disabled" : ""}>＋ ${s.steps.length ? "Add more lessons" : "Pick lessons"}</button>`}
      ${s.steps.length ? `<h3 class="row-title">How long?</h3>
        <div class="pick-row days" role="group" aria-label="How long">${DAY_CHOICES.map((d) => `<button class="pill small" data-days="${d}" aria-pressed="${d === s.days}">${DAY_LABEL[d]}</button>`).join("")}</div>
        <button class="auto-btn" data-auto>↺ Back to automatic</button>` : ""}
    </section>`;
}

function draw() {
  const kid = store ? activeKid(store) : null;
  const who = kid ? `<a class="who" href="/kids/?back=${encodeURIComponent("/today/build/")}" aria-label="Switch kid. Now: ${esc(kid.name || "a kid")}">
      <span class="face" style="--kc:${esc(kid.color)}" aria-hidden="true">${faceHtml(kid.face)}</span>
      <span class="hi">Lessons for ${esc(kid.name || "this kid")}<small>Switch kid</small></span></a>`
    : `<p class="who"><span class="face" aria-hidden="true">${FACES[0]}</span><span class="hi">Lessons for this device<small><a href="/kids/?back=${encodeURIComponent("/today/build/")}">Add your kids</a> to give each their own.</small></span></p>`;
  app.innerHTML = `${who}
    <p class="lead">Pick what to practice. Today's Lesson uses your lessons, the same ones each day, instead of choosing its own. Leave a subject empty and it stays automatic.</p>
    <div class="cards">${Object.keys(TRACKS).map((t) => card(t, kid)).join("")}</div>
    <p class="note">Saved as you go, with ${kid ? `${esc(kid.name || "this kid")}'s` : "this device's"} progress. A lesson already started today stays as it is.</p>`;
  for (const t of Object.keys(TRACKS)) wire(t, kid);
}

function wire(t, kid) {
  const box = app.querySelector(`[data-track="${t}"]`), s = state[t];
  const on = (sel, fn) => box.querySelectorAll(sel).forEach((b) => b.onclick = () => { fn(b); draw(); });
  on("[data-add]", () => {
    const apps = TRACKS[t].order.filter((a) => gradesOf(a).length);
    if (!apps.length) return; // no internet: nothing to pick from right now
    const a = apps[0], g = gradeOf(kid, store, t);
    s.picker = { app: a, grade: gradesOf(a).includes(g) ? g : gradesOf(a)[0] };
  });
  on("[data-papp]", (b) => {
    const a = b.dataset.papp, gs = gradesOf(a), g = gradeOf(kid, store, t);
    s.picker = { app: a, grade: gs.includes(s.picker.grade) ? s.picker.grade : gs.includes(g) ? g : gs[0] };
  });
  on("[data-pgrade]", (b) => { s.picker.grade = b.dataset.pgrade; });
  on("[data-pstage]", (b) => {
    const id = b.dataset.pstage, a = s.picker.app;
    const at = s.steps.findIndex((x) => x.app === a && x.stage === id);
    if (at >= 0) s.steps.splice(at, 1);
    else if (s.steps.length < MAX_STEPS) {
      const st = modules[a].stagesFor(s.picker.grade).find((x) => x.id === id);
      s.steps.push({ app: a, stage: id, title: st?.title ?? id });
    }
    save(t);
  });
  on("[data-pclose]", () => { s.picker = null; });
  on("[data-up]", (b) => { const i = +b.dataset.up; [s.steps[i - 1], s.steps[i]] = [s.steps[i], s.steps[i - 1]]; save(t); });
  on("[data-down]", (b) => { const i = +b.dataset.down; [s.steps[i + 1], s.steps[i]] = [s.steps[i], s.steps[i + 1]]; save(t); });
  on("[data-remove]", (b) => { s.steps.splice(+b.dataset.remove, 1); save(t); });
  on("[data-days]", (b) => { s.days = +b.dataset.days; save(t); });
  on("[data-auto]", () => { s.steps = []; s.picker = null; save(t); });
}

await loadApps();
for (const t of Object.keys(TRACKS)) load(t);
draw();
