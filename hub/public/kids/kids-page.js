// "Who's playing?" (angelio.org/kids/): pick a kid, add one, or (grown-ups, hold the button) rename, change, move or remove one.
// Moving a kid to another device: /api/move gives a 6-letter code (hub/worker/move.js; the data is deleted when used or after 10 minutes).
// The swap itself lives in /js/kids.js (a copy of kit/kids.js); it only ever runs here, never in the middle of a game.
import { FACES, GRADES, gradeName, kidsState, addKid, updateKid, switchKid, removeKid, exportKid, importKid, greeting, safeBack } from "/js/kids.js";

const app = document.getElementById("app");
const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ESC[c]);
let store = null;
try { store = localStorage; } catch { /* blocked */ }
const back = safeBack(new URLSearchParams(location.search).get("back"));
document.getElementById("home").href = back === "/" ? "/" : back;
document.getElementById("home").setAttribute("aria-label", back === "/" ? "Angelio home" : "Back to what you were playing");

let view = { mode: "pick" }; // pick | form {id?, face, name, grade} | confirm {id} | move {id, state, code, ends} | bring {letters, state}
let grown = false, busy = false, lastHello = -1, message = "";
let said = "";
let notice = "", timer = 0, spellTok = 0, boxLit = -1;
const LETTER_NAMES = { A: "ay", B: "bee", C: "see", D: "dee", E: "ee", F: "eff", G: "gee", H: "aitch", I: "eye", J: "jay", K: "kay", L: "ell", M: "em", N: "en", O: "oh", P: "pee", Q: "cue", R: "are", S: "ess", T: "tee", U: "you", V: "vee", W: "double you", X: "ex", Y: "why", Z: "zee" };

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
  clearInterval(timer);
  const st = store ? kidsState(store) : null;
  if (view.mode === "move") return renderMove(st);
  if (view.mode === "bring") return renderBring();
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
      ${grown ? `<div class="tools"><button data-edit="${esc(k.id)}">Change</button><button class="danger" data-remove="${esc(k.id)}">Remove</button></div>
        <div class="tools"><button data-move="${esc(k.id)}">📲 Move to another device</button></div>` : ""}
    </div>`).join("");
  app.innerHTML = `<p class="lead">${esc(lead)}</p>
    ${notice ? `<p class="ok" role="status">${esc(notice)}</p>` : ""}
    ${message ? `<p class="err" role="alert">${esc(message)}</p>` : ""}
    <div class="grid">${cards}</div>
    <button class="big" data-add>➕ Add a kid</button>
    <button class="big plain" data-bring>📥 Bring a kid here</button>
    ${kids.length ? "" : `<p class="note">Stickers and progress already on this device go to the first kid you add.</p>`}
    ${grown && !kids.length ? `<button class="big plain" data-move-device>📲 Move this device's progress to another device</button>` : ""}
    ${grown ? `<button class="big plain" data-done>✔ Done</button>`
      : `<button class="big plain hold" data-grown aria-label="Grown-ups: press and hold to open"><i></i>🔒 Grown-ups (hold)</button>`}
    <p class="note">Everything stays on this device. No accounts.</p>`;
  said = notice || lead;
  notice = "";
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

// ───────── move a kid to another device ─────────
const fmtLeft = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
async function readCode(code) {
  const tok = ++spellTok;
  await say("Your code is:");
  for (let i = 0; i < code.length; i++) {
    if (tok !== spellTok || view.mode !== "move") return;
    boxLit = i; document.querySelectorAll(".code .ch").forEach((b, j) => b.classList.toggle("lit", j === i));
    await say(LETTER_NAMES[code[i]] || code[i]);
    await new Promise((r) => setTimeout(r, 180));
  }
  boxLit = -1; document.querySelectorAll(".code .ch").forEach((b) => b.classList.remove("lit"));
}

async function startMove(id) {
  if (!store) return;
  let kid = null;
  try {
    if (!kidsState(store)) { kid = addKid(store, {}); id = kid.id; } // saves already here become a kid first, so nothing is lost
    kid = kidsState(store).list.find((k) => k.id === id);
  } catch { /* below */ }
  if (!kid) { message = "Could not get ready to move. Nothing was changed."; return render(); }
  view = { mode: "move", id: kid.id, state: "loading" }; message = ""; render();
  const mine = view;
  try {
    const payload = exportKid(store, kid.id);
    const r = await fetch("/api/move", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
    const body = await r.json().catch(() => ({}));
    if (view !== mine) return;
    if (!r.ok || !body.code) { view = { ...mine, state: "error", error: body.error || "That did not work. Nothing was lost. Let's try again." }; return render(); }
    view = { ...mine, state: "code", code: body.code, ends: Date.now() + (body.ttl || 600) * 1000 };
    render();
    readCode(body.code);
  } catch {
    if (view !== mine) return;
    view = { ...mine, state: "error", error: "We could not reach the internet. Nothing was lost. Let's try again." }; render();
  }
}

function renderMove(st) {
  const v = view;
  const k = st?.list.find((x) => x.id === v.id);
  if (!k) { view = { mode: "pick" }; return render(); }
  const who = `<p class="kid-line"><span style="font-size:2.4rem">${esc(k.face)}</span> <b>${esc(kidName(k))}</b></p>`;
  if (v.state === "loading") {
    app.innerHTML = `<div class="panel"><h2>Getting a code…</h2>${who}<p>Just a moment.</p></div>`;
    said = "Getting a code. Just a moment."; return;
  }
  if (v.state === "error") {
    app.innerHTML = `<div class="panel"><h2>Hmm, not yet</h2>${who}<p class="err" role="alert">${esc(v.error)}</p>
      <div class="row"><button class="big plain" data-cancel>Back</button><button class="big" data-again>Try again</button></div></div>`;
    said = v.error;
    app.querySelector("[data-cancel]").onclick = () => { view = { mode: "pick" }; render(); };
    app.querySelector("[data-again]").onclick = () => startMove(v.id);
    return;
  }
  const expired = Date.now() >= v.ends;
  const boxes = (v.code || "").split("").map((c) => `<span class="ch" aria-hidden="true">${esc(c)}</span>`).join("");
  app.innerHTML = `<div class="panel">
      <h2>Move ${esc(kidName(k))} to another device</h2>${who}
      ${expired ? `<p class="err" role="alert">This code ran out of time. Make a new one?</p>
        <button class="big" data-again>Make a new code</button>`
      : `<div class="code" role="img" aria-label="Your code is ${esc(v.code.split("").join(", "))}">${boxes}</div>
        <p class="timer">Time left: <b id="left">${fmtLeft(v.ends - Date.now())}</b></p>
        <p class="steps">On the other device, open <b>angelio.org/kids</b>, then tap <b>“Bring a kid here”</b> and type these letters.</p>
        <button class="big plain" data-hear-code>🔊 Say the letters again</button>`}
      <p class="note">The code works one time. After that, or after 10 minutes, it is gone from our server.</p>
      <div class="row"><button class="big" data-cancel>✔ Done</button></div>
      <button class="big plain" data-remove-here>Remove ${esc(kidName(k))} from this device?</button>
    </div>`;
  said = expired ? "This code ran out of time." : `The code is ${v.code.split("").map((c) => LETTER_NAMES[c] || c).join(", ")}. On the other device, open angelio dot org slash kids, then tap Bring a kid here.`;
  app.querySelector("[data-cancel]").onclick = () => { spellTok++; view = { mode: "pick" }; render(); };
  app.querySelector("[data-remove-here]").onclick = () => { spellTok++; view = { mode: "confirm", id: v.id }; render(); };
  app.querySelector("[data-again]")?.addEventListener("click", () => startMove(v.id));
  app.querySelector("[data-hear-code]")?.addEventListener("click", () => readCode(v.code));
  if (!expired) timer = setInterval(() => {
    const left = v.ends - Date.now();
    if (left <= 0) { render(); return; }
    const el = document.getElementById("left"); if (el) el.textContent = fmtLeft(left);
  }, 1000);
}

const LETTER = /[A-Za-z]/g;
function renderBring() {
  const v = view;
  const letters = v.letters || [];
  app.innerHTML = `<div class="panel">
      <h2>Bring a kid here</h2>
      <p class="steps">On the other device, open <b>Grown-ups</b>, then <b>“Move to another device”</b>. Type the 6 letters it shows.</p>
      <div class="code in" role="group" aria-label="The 6 letters">${[0, 1, 2, 3, 4, 5].map((i) => `<input class="ch" data-i="${i}" type="text" inputmode="text" maxlength="1" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" aria-label="Letter ${i + 1}" value="${esc(letters[i] || "")}">`).join("")}</div>
      ${v.error ? `<p class="err" role="alert">${esc(v.error)}</p>` : ""}
      <div class="row"><button class="big plain" data-cancel>Cancel</button><button class="big" data-go ${v.state === "loading" ? "disabled" : ""}>${v.state === "loading" ? "One moment…" : "Go!"}</button></div>
    </div>`;
  said = v.error || "Type the six letters from the other device.";
  const boxes = [...app.querySelectorAll(".ch")];
  const read = () => boxes.map((b) => b.value).join("");
  const fill = (text, from) => {
    const ls = (text.match(LETTER) || []).map((c) => c.toUpperCase());
    ls.slice(0, 6 - from).forEach((c, j) => { boxes[from + j].value = c; });
    boxes[Math.min(from + ls.length, 5)].focus();
    if (read().length === 6) go();
  };
  boxes.forEach((b, i) => {
    b.addEventListener("input", () => {
      const ls = (b.value.match(LETTER) || []).map((c) => c.toUpperCase());
      b.value = ls[0] || "";
      if (ls.length > 1) return fill(ls.join(""), i); // autofill or fast typing put several in one box
      if (ls.length && i < 5) boxes[i + 1].focus();
      if (read().length === 6) go();
    });
    b.addEventListener("keydown", (e) => {
      if (e.key === "Backspace" && !b.value && i > 0) { boxes[i - 1].value = ""; boxes[i - 1].focus(); e.preventDefault(); }
      if (e.key === "Enter") go();
    });
    b.addEventListener("paste", (e) => { e.preventDefault(); fill(e.clipboardData?.getData("text") || "", i); });
    b.addEventListener("focus", () => b.select());
  });
  app.querySelector("[data-cancel]").onclick = () => { view = { mode: "pick" }; render(); };
  app.querySelector("[data-go]").onclick = () => go();
  if (!v.state) boxes[letters.length >= 6 ? 5 : Math.min(letters.length, 5)]?.focus();

  async function go() {
    const code = read();
    if (v.state === "loading") return;
    if (code.length !== 6) { view = { ...v, letters: [...code], error: "Please type all 6 letters." }; render(); return say("Please type all six letters."); }
    view = { mode: "bring", letters: [...code], state: "loading" }; render();
    const fail = (error) => { view = { mode: "bring", letters: [...code], error }; render(); say(error); };
    let body = null, ok = false;
    try { const r = await fetch(`/api/move/${code}`); ok = r.ok; body = await r.json().catch(() => ({})); }
    catch { return fail("We could not reach the internet. Let's try again."); }
    if (!ok) return fail(body?.error || "That code didn't work. Codes last 10 minutes.");
    let kid = null;
    try { kid = importKid(store, body); } catch { /* below */ }
    if (!kid) return fail("Hmm, that did not work, and nothing was changed on this device.");
    notice = kid.name ? `${kid.name} is here! Tap the face to play.` : "Your kid is here! Tap the face to play.";
    view = { mode: "pick" }; render();
    say(notice);
  }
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
  app.querySelectorAll("[data-move]").forEach((b) => b.onclick = () => startMove(b.dataset.move));
  app.querySelector("[data-move-device]")?.addEventListener("click", () => startMove(null));
  app.querySelector("[data-bring]")?.addEventListener("click", () => { view = { mode: "bring", letters: [] }; message = ""; render(); });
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

document.getElementById("hear").onclick = () => (view.mode === "move" && view.code && Date.now() < view.ends ? readCode(view.code) : say(said || "Who's playing?"));
render();
