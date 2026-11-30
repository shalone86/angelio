// "Who's playing?" (angelio.org/kids/): pick a kid, add one, or (grown-ups, hold the button) rename, change or remove one.
// The swap itself lives in /js/kids.js (a copy of kit/kids.js); it only ever runs here, never in the middle of a game.
import { FACES, GRADES, gradeName, kidsState, addKid, updateKid, switchKid, removeKid, greeting, safeBack } from "/js/kids.js";

const app = document.getElementById("app");
const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ESC[c]);
let store = null;
try { store = localStorage; } catch { /* blocked */ }
const back = safeBack(new URLSearchParams(location.search).get("back"));
document.getElementById("home").href = back === "/" ? "/" : back;
document.getElementById("home").setAttribute("aria-label", back === "/" ? "Angelio home" : "Back to what you were playing");

let view = { mode: "pick" }; // pick | form {id?, face, name, grade} | confirm {id}
let grown = false, busy = false, lastHello = -1, message = "";
let said = "";

// ───────── voice: the games' read-aloud voice, else the device's own ─────────
let audio = null, seq = 0;
async function say(text) {
  const mine = ++seq;
  said = text;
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

const kidName = (k) => k.name || "Friend";

// ───────── screens ─────────
function render() {
  const st = store ? kidsState(store) : null;
  if (view.mode === "form") return renderForm(st);
  if (view.mode === "confirm") return renderConfirm(st);
  const kids = st?.list ?? [];
  const lead = kids.length ? "Tap your face to play!" : "Give everyone their own stickers and progress. Add a kid to start.";
  const cards = kids.map((k) => `<div class="card">
      <button class="kid${st.active === k.id ? " on" : ""}" style="--kc:${esc(k.color)}" data-pick="${esc(k.id)}" aria-label="${esc(kidName(k))}${k.grade ? `, ${esc(gradeName(k.grade))}` : ""}${st.active === k.id ? ", playing now" : ""}">
        <span class="f" aria-hidden="true">${esc(k.face)}</span>
        <span class="n">${esc(k.name)}</span>
        ${k.grade ? `<small>${k.grade === "PreK" || k.grade === "K" ? esc(k.grade) : `Grade ${esc(k.grade)}`}</small>` : ""}
      </button>
      ${grown ? `<div class="tools"><button data-edit="${esc(k.id)}">Change</button><button class="danger" data-remove="${esc(k.id)}">Remove</button></div>` : ""}
    </div>`).join("");
  app.innerHTML = `<p class="lead">${esc(lead)}</p>
    ${message ? `<p class="err" role="alert">${esc(message)}</p>` : ""}
    <div class="grid">${cards}</div>
    <button class="big" data-add>➕ Add a kid</button>
    ${kids.length ? "" : `<p class="note">Stickers and progress already on this device go to the first kid you add.</p>`}
    ${grown ? `<button class="big plain" data-done>✔ Done</button>`
      : `<button class="big plain hold" data-grown aria-label="Grown-ups: press and hold to open"><i></i>🔒 Grown-ups (hold)</button>`}
    <p class="note">Everything stays on this device. No accounts.</p>`;
  said = lead;
  wire();
}

function renderForm() {
  const f = view;
  app.innerHTML = `<div class="panel">
      <h2>${f.id ? "Change this kid" : "Add a kid"}</h2>
      <label>Pick a face</label>
      <div class="faces" role="group" aria-label="Faces">${FACES.map((e) => `<button class="face-pick" data-face="${e}" aria-pressed="${f.face === e}" aria-label="${e}">${e}</button>`).join("")}</div>
      <label for="nm">First name (you can leave it empty)</label>
      <input id="nm" type="text" maxlength="20" autocomplete="off" autocapitalize="words" value="${esc(f.name)}">
      <label>Grade</label>
      <div class="chips" role="group" aria-label="Grade">${GRADES.map((g) => `<button class="chip" data-grade="${g}" aria-pressed="${f.grade === g}">${g}</button>`).join("")}</div>
      ${!f.id && !kidsState(store) ? `<p class="note">Stickers and progress already on this device will belong to this kid.</p>` : ""}
      <div class="row"><button class="big plain" data-cancel>Cancel</button><button class="big" data-save>Save</button></div>
    </div>`;
  said = "Pick a face, and type a name if you like.";
  const nm = document.getElementById("nm");
  nm.oninput = () => { f.name = nm.value; };
  app.querySelectorAll("[data-face]").forEach((b) => b.onclick = () => { f.face = b.dataset.face; app.querySelectorAll("[data-face]").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); });
  app.querySelectorAll("[data-grade]").forEach((b) => b.onclick = () => {
    f.grade = f.grade === b.dataset.grade ? "" : b.dataset.grade;
    app.querySelectorAll("[data-grade]").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.grade === f.grade)));
  });
  app.querySelector("[data-cancel]").onclick = () => { view = { mode: "pick" }; render(); };
  app.querySelector("[data-save]").onclick = () => {
    try {
      if (f.id) updateKid(store, f.id, { name: nm.value, face: f.face, grade: f.grade });
      else addKid(store, { name: nm.value, face: f.face, grade: f.grade });
      message = "";
    } catch { message = "Could not save. Is this browser blocking storage?"; }
    view = { mode: "pick" }; render();
    say(f.id ? "All changed!" : "Hooray! Now tap your face to play.");
  };
}

function renderConfirm(st) {
  const k = st?.list.find((x) => x.id === view.id);
  if (!k) { view = { mode: "pick" }; return render(); }
  const only = st.list.length === 1;
  app.innerHTML = `<div class="panel">
      <h2>Are you sure?</h2>
      <p class="kid-line"><span style="font-size:2.4rem">${esc(k.face)}</span> <b>${esc(kidName(k))}</b></p>
      <p>This erases ${esc(kidName(k))}'s stickers, bells and progress in every app on this device. It cannot be undone.${only ? " Everyone else's saves are not affected, because nobody else is here." : ""}</p>
      <div class="row"><button class="big plain" data-cancel>No, keep</button><button class="big" data-yes style="background:#ffb3ad;box-shadow:0 5px 0 #d97d76;color:#4a0f0a">Yes, remove</button></div>
    </div>`;
  said = `Remove ${kidName(k)}? Are you sure?`;
  app.querySelector("[data-cancel]").onclick = () => { view = { mode: "pick" }; render(); };
  app.querySelector("[data-yes]").onclick = () => {
    let ok = false;
    try { ok = removeKid(store, k.id); } catch { /* fall through */ }
    message = ok ? "" : "Could not remove. Nothing was changed.";
    view = { mode: "pick" }; render();
  };
}

function wire() {
  app.querySelectorAll("[data-pick]").forEach((b) => b.onclick = () => pick(b.dataset.pick));
  app.querySelector("[data-add]")?.addEventListener("click", () => {
    const n = kidsState(store)?.list.length ?? 0;
    view = { mode: "form", face: FACES[n % FACES.length], name: "", grade: "" }; render();
  });
  app.querySelectorAll("[data-edit]").forEach((b) => b.onclick = () => {
    const k = kidsState(store).list.find((x) => x.id === b.dataset.edit);
    view = { mode: "form", id: k.id, face: k.face, name: k.name, grade: k.grade }; render();
  });
  app.querySelectorAll("[data-remove]").forEach((b) => b.onclick = () => { view = { mode: "confirm", id: b.dataset.remove }; render(); });
  app.querySelector("[data-done]")?.addEventListener("click", () => { grown = false; render(); });
  const h = app.querySelector("[data-grown]");
  if (h) {
    let t = 0;
    const start = (e) => { if (e.repeat) return; h.classList.add("go"); t = setTimeout(() => { grown = true; render(); }, 1200); };
    const stop = () => { clearTimeout(t); h.classList.remove("go"); };
    h.addEventListener("pointerdown", start);
    ["pointerup", "pointerleave", "pointercancel"].forEach((n) => h.addEventListener(n, stop));
    h.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); start(e); } });
    h.addEventListener("keyup", stop);
    h.addEventListener("contextmenu", (e) => e.preventDefault());
  }
}

async function pick(id) {
  if (busy) return;
  busy = true;
  const k = kidsState(store)?.list.find((x) => x.id === id);
  if (!k) { busy = false; return; }
  let ok = false;
  try { ok = switchKid(store, id); } catch { /* undone below */ }
  if (!ok) {
    message = "Hmm, that did not work, and nothing was lost. Let's try again.";
    busy = false; render(); say(message); return;
  }
  const g = greeting(k, lastHello);
  lastHello = g.i;
  render();
  await Promise.race([say(g.text), new Promise((r) => setTimeout(r, 3200))]);
  await new Promise((r) => setTimeout(r, 250));
  location.href = back;
}

document.getElementById("hear").onclick = () => say(said || "Who's playing?");
render();
