// "Who's playing?" (angelio.org/kids/): pick a kid, add one, or (grown-ups, hold the button) rename, change, move or remove one.
// Moving a kid to another device: /api/move gives a 6-letter code (hub/worker/move.js; the data is deleted when used or after 10 minutes).
// The swap itself lives in /js/kids.js (a copy of kit/kids.js); it only ever runs here, never in the middle of a game.
import { FACES, FACE_LOOKS, faceEmoji, faceHtml, faceName, GRADES, gradeName, kidsState, addKid, updateKid, switchKid, removeKid, exportKid, importKid, greeting, safeBack } from "/js/kids.js";
import { createCode, linkKid, unlinkKid, syncNow, SYNC_API } from "/js/sync.js";
import { WORDS, CODE_ALPHABET } from "/js/sync-merge.js";
import { syncStatus, syncStateOf, codeParts, sayChar, isFinalWord, parseCodeInput, assembleCode, kidLinkedTo, hasKidSaves } from "/js/sync-ui.js";
import { initGamepad } from "/js/gamepad.js";
initGamepad(); // a game controller moves around this page too (kit/gamepad.js: A opens, B goes back)

const app = document.getElementById("app");
const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ESC[c]);
let store = null;
try { store = localStorage; } catch { /* blocked */ }
const back = safeBack(new URLSearchParams(location.search).get("back"));
document.getElementById("home").href = back === "/" ? "/" : back;
document.getElementById("home").setAttribute("aria-label", back === "/" ? "Angelio home" : "Back to what you were playing");

let view = { mode: "pick" }; // pick | synchub | form {id?, face, name, grade, synced?} | confirm {id, kind?} | move {id, state, code, ends} | bring {letters, state} | sync {id, state, status, showCode} | link {word, chars, state, error, back? (the Add a kid form it came from)}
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
  if (view.mode === "sync") return renderSync(st);
  if (view.mode === "link") return renderLink();
  if (view.mode === "synchub") return renderSyncHub(st);
  const kids = st?.list ?? [];
  const lead = kids.length ? "Tap your face to play!" : "Give everyone their own stickers and progress. Add a kid to start.";
  const cards = kids.map((k) => `<div class="card">
      <button class="kid${st.active === k.id ? " on" : ""}" style="--kc:${esc(k.color)}" data-pick="${esc(k.id)}" aria-label="${esc(kidName(k))}${k.grade ? `, ${esc(gradeName(k.grade))}${k.mathGrade && k.mathGrade !== k.grade ? `, math ${esc(gradeName(k.mathGrade))}` : ""}` : ""}${st.active === k.id ? ", playing now" : ""}">
        <span class="f" aria-hidden="true">${faceHtml(k.face)}</span>
        <span class="n">${esc(k.name)}</span>
        ${k.grade ? `<small>${esc(gradeShort(k.grade))}${k.mathGrade && k.mathGrade !== k.grade ? ` · Math ${esc(k.mathGrade)}` : ""}</small>` : ""}
      </button>
      ${grown ? `<div class="tools"><button data-edit="${esc(k.id)}">Change</button><button class="danger" data-remove="${esc(k.id)}">Remove</button></div>
        <div class="tools"><button data-move="${esc(k.id)}">📲 Move to another device</button></div>
        <div class="tools"><button data-sync="${esc(k.id)}">${k.sync ? "🔄 Synced: manage" : "🔄 Keep in sync on other devices"}</button></div>` : ""}
    </div>`).join("");
  app.innerHTML = `<p class="lead">${esc(lead)}</p>
    ${notice ? `<p class="ok" role="status">${esc(notice)}</p>` : ""}
    ${message ? `<p class="err" role="alert">${esc(message)}</p>` : ""}
    <div class="grid">${cards}</div>
    <button class="big" data-add>➕ Add a kid</button>
    <button class="big plain" data-bring>📥 Bring a kid here</button>
    <button class="big plain" data-synchub>🔄 Sync code</button>
    ${kids.length ? "" : `<p class="note">Stickers and progress already on this device go to the first kid you add.</p>`}
    ${grown && !kids.length ? `<button class="big plain" data-move-device>📲 Move this device's progress to another device</button>` : ""}
    ${grown ? `<button class="big plain" data-done>✔ Done</button>`
      : `<button class="big plain hold" data-grown aria-label="Grown-ups: press and hold to open"><i></i>🔒 Grown-ups (hold)</button>`}
    <p class="note">Everything stays on this device. No accounts.</p>`;
  said = notice || lead;
  notice = "";
  wire();
}

const gradeShort = (g) => (g === "PreK" || g === "K" ? g : `Grade ${g}`);

function renderForm() {
  const f = view;
  app.innerHTML = `<div class="panel">
      <h2>${f.synced ? "Who is this on this device?" : f.id ? "Change this kid" : "Add a kid"}</h2>
      ${f.synced ? `<p class="ok" role="status">Synced! Their progress is here.</p>` : ""}
      ${!f.id && !f.synced ? `<button class="big plain" data-have-code>🔄 Already playing on another device? Use a sync code</button>` : ""}
      <label>Pick a face</label>
      <div class="faces" role="group" aria-label="Faces">${FACES.map((e) => `<button class="face-pick" data-face="${e}" aria-pressed="${faceEmoji(f.face) === e}" aria-label="${FACE_LOOKS[e].animal}">${e}</button>`).join("")}</div>
      <label>Pick a look</label>
      <div class="looks" role="group" aria-label="Looks" data-looks></div>
      <label for="nm">First name (you can leave it empty)</label>
      <input id="nm" type="text" maxlength="20" autocomplete="off" autocapitalize="words" value="${esc(f.name)}">
      <label>📖 Language grade</label>
      <div class="chips" role="group" aria-label="Language grade">${GRADES.map((g) => `<button class="chip" data-grade="${g}" aria-pressed="${f.grade === g}">${g}</button>`).join("")}</div>
      <label>🔢 Math grade</label>
      <div class="chips" role="group" aria-label="Math grade">${GRADES.map((g) => `<button class="chip" data-math="${g}" aria-pressed="${(f.mathGrade || f.grade) === g}">${g}</button>`).join("")}</div>
      ${!f.id && !kidsState(store) ? `<p class="note">Stickers and progress already on this device will belong to this kid.</p>` : ""}
      <div class="row"><button class="big plain" data-cancel>${f.synced ? "Skip" : "Cancel"}</button><button class="big" data-save>Save</button></div>
    </div>`;
  said = f.synced ? (f.name ? `${f.name} is here! Check the name and face, then tap Save.` : "Synced! Pick a name and a face.") : "Pick a face, and type a name if you like.";
  const nm = document.getElementById("nm");
  nm.oninput = () => { f.name = nm.value; };
  // The face, then its look (Dec 21, his ask: brothers and sisters want the same animal): 5 looks of the picked animal, with the
  // looks other kids on this device already have marked with their name. Tapping an animal picks its first look nobody has.
  const others = (kidsState(store)?.list ?? []).filter((k) => k.id !== f.id);
  const takenBy = (face) => others.find((k) => k.face === face);
  function showLooks() {
    const e = faceEmoji(f.face), all = [e, ...FACE_LOOKS[e].looks.map((l) => l.id)];
    app.querySelector("[data-looks]").innerHTML = all.map((id) => {
      const who = takenBy(id);
      const label = `${faceName(id) || `Plain ${FACE_LOOKS[e].animal}`}${who ? `, ${kidName(who)} has this one` : ""}`;
      return `<button class="look-pick${who ? " taken" : ""}" data-look="${esc(id)}" aria-pressed="${f.face === id}" aria-label="${esc(label)}">${faceHtml(id)}${who ? `<small>${esc(kidName(who))}</small>` : ""}</button>`;
    }).join("");
    app.querySelectorAll("[data-look]").forEach((b) => b.onclick = () => { f.face = b.dataset.look; showLooks(); say(faceName(f.face) || `Plain ${FACE_LOOKS[faceEmoji(f.face)].animal}`); });
  }
  showLooks();
  app.querySelectorAll("[data-face]").forEach((b) => b.onclick = () => {
    const e = b.dataset.face;
    if (faceEmoji(f.face) !== e) f.face = [e, ...FACE_LOOKS[e].looks.map((l) => l.id)].find((id) => !takenBy(id)) ?? e;
    app.querySelectorAll("[data-face]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    showLooks();
  });
  app.querySelectorAll("[data-grade]").forEach((b) => b.onclick = () => {
    f.grade = f.grade === b.dataset.grade ? "" : b.dataset.grade;
    showGrades();
  });
  // Math follows the reading grade until a grown-up picks one; once picked it stays its own (it syncs, so it never goes back to blank)
  app.querySelectorAll("[data-math]").forEach((b) => b.onclick = () => { f.mathGrade = b.dataset.math; showGrades(); });
  function showGrades() {
    app.querySelectorAll("[data-grade]").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.grade === f.grade)));
    app.querySelectorAll("[data-math]").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.math === (f.mathGrade || f.grade))));
  }
  app.querySelector("[data-cancel]").onclick = () => { view = { mode: "pick" }; render(); };
  // Grown-ups look for the sync code here when the kid already plays on another device (Shalone, Dec 21): same screen as 🔄 Sync code → I have a code
  app.querySelector("[data-have-code]")?.addEventListener("click", () => { view = { mode: "link", word: "", chars: [], back: f }; message = ""; render(); });
  app.querySelector("[data-save]").onclick = () => {
    try {
      if (f.id) updateKid(store, f.id, { name: nm.value, face: f.face, grade: f.grade, mathGrade: f.mathGrade || "" });
      else addKid(store, { name: nm.value, face: f.face, grade: f.grade, mathGrade: f.mathGrade || "" });
      message = "";
      if (f.synced) notice = `${nm.value.trim() || "Your kid"} is synced here! Tap the face to play.`;
    } catch { message = "Could not save. Is this browser blocking storage?"; }
    view = { mode: "pick" }; render();
    say(f.synced ? "Hooray! Now tap the face to play." : f.id ? "All changed!" : "Hooray! Now tap your face to play.");
  };
}

function renderConfirm(st) {
  const k = st?.list.find((x) => x.id === view.id);
  if (!k) { view = { mode: "pick" }; return render(); }
  const only = st.list.length === 1;
  const kind = view.kind || "remove";
  const danger = `style="background:#ffb3ad;box-shadow:0 5px 0 #d97d76;color:#4a0f0a"`;
  const who = `<p class="kid-line"><span style="font-size:2.4rem">${faceHtml(k.face)}</span> <b>${esc(kidName(k))}</b></p>`;
  if (kind === "erase") {
    app.innerHTML = `<div class="panel"><h2>Are you sure?</h2>${who}
      <p>This stops syncing ${esc(kidName(k))} on every device and erases the online copy. The progress, stickers and bells on each device stay where they are. This cannot be undone.</p>
      ${view.error ? `<p class="err" role="alert">${esc(view.error)}</p>` : ""}
      <div class="row"><button class="big plain" data-cancel>No, keep syncing</button><button class="big" data-yes ${danger}>Yes, erase it</button></div></div>`;
    said = `Stop syncing ${kidName(k)} everywhere and erase the online copy? Are you sure?`;
    app.querySelector("[data-cancel]").onclick = () => { view = { mode: "sync", id: k.id }; render(); };
    app.querySelector("[data-yes]").onclick = async () => {
      try { await unlinkKid(k.id, { erase: true }); notice = `${kidName(k)} is not synced anymore, and the online copy is erased.`; view = { mode: "pick" }; }
      catch (e) { view = { ...view, error: e.kind === "offline" ? "We could not reach the internet. Nothing was changed." : "That did not work. Nothing was changed." }; }
      render();
    };
    return;
  }
  app.innerHTML = `<div class="panel">
      <h2>Are you sure?</h2>${who}
      <p>This erases ${esc(kidName(k))}'s stickers, bells and progress in every app on this device. It cannot be undone.${only ? " Everyone else's saves are not affected, because nobody else is here." : ""}</p>
      ${k.sync ? `<p>${esc(kidName(k))} is synced with other devices. You can keep the online copy (other devices keep working) or erase it too.</p>` : ""}
      ${view.error ? `<p class="err" role="alert">${esc(view.error)}</p>` : ""}
      <div class="row"><button class="big plain" data-cancel>No, keep</button><button class="big" data-yes ${danger}>Yes, remove${k.sync ? " here" : ""}</button></div>
      ${k.sync ? `<button class="big" data-yes-erase ${danger}>Yes, remove and erase the online copy</button>` : ""}
    </div>`;
  said = `Remove ${kidName(k)}? Are you sure?`;
  app.querySelector("[data-cancel]").onclick = () => { view = { mode: "pick" }; render(); };
  const remove = async (erase) => {
    let ok = false;
    try {
      if (erase) await unlinkKid(k.id, { erase: true });
      ok = removeKid(store, k.id);
    } catch (e) { view = { ...view, error: e.kind === "offline" ? "We could not reach the internet to erase the online copy. Nothing was removed." : "That did not work. Nothing was removed." }; return render(); }
    message = ok ? "" : "Could not remove. Nothing was changed.";
    view = { mode: "pick" }; render();
  };
  app.querySelector("[data-yes]").onclick = () => remove(false);
  app.querySelector("[data-yes-erase]")?.addEventListener("click", () => remove(true));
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
  const who = `<p class="kid-line"><span style="font-size:2.4rem">${faceHtml(k.face)}</span> <b>${esc(kidName(k))}</b></p>`;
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
      <p class="note">A moved kid arrives on the other device <b>not synced</b>. To keep two devices up to date, use “Keep in sync on other devices” instead.</p>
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

// ───────── keep a kid in sync with other devices (kit/sync.js; the Worker is hub/worker/sync.js) ─────────
const syncOf = (id) => kidsState(store)?.list.find((k) => k.id === id);
const whoLine = (k) => `<p class="kid-line"><span style="font-size:2.4rem">${faceHtml(k.face)}</span> <b>${esc(kidName(k))}</b></p>`;
const failWords = (e) => (e?.kind === "offline" ? "We could not reach the internet. Nothing was changed." : e?.kind === "slow-down" ? "That's a lot of tries. Please wait a little." : e?.kind === "unknown-code" ? "That code didn't work. Check the letters and try again." : "That did not work. Nothing was changed. Please try again.");

function openSync(id, showCode = false) {
  view = { mode: "sync", id, showCode }; message = ""; render();
  if (syncOf(id)?.sync) refreshSync();
}
async function refreshSync() {
  const mine = view;
  mine.checking = true; render();
  const res = await syncNow(mine.id, { apply: true }); // the picker holds no save in memory, so a merge can be written right away
  if (view !== mine) return;
  mine.checking = false; mine.result = res; render();
}

async function readSyncCode(code) {
  const tok = ++spellTok;
  const [w, a, b] = codeParts(code), chars = [...(a + b)];
  const lit = (i) => document.querySelectorAll(".code .word, .code .ch").forEach((el, j) => el.classList.toggle("lit", j === i));
  await say("Your code is:");
  for (let i = -1; i < chars.length; i++) {
    if (tok !== spellTok || view.mode !== "sync") return;
    lit(i + 1);
    await say(i < 0 ? w.toLowerCase() : sayChar(chars[i]));
    await new Promise((r) => setTimeout(r, 180));
  }
  lit(-1);
}

async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* fall back below */ }
  try {
    const t = document.createElement("textarea"); t.value = text; t.style.position = "fixed"; t.style.opacity = "0"; document.body.appendChild(t); t.select();
    const ok = document.execCommand("copy"); t.remove(); return ok;
  } catch { return false; }
}

function renderSync(st) {
  const v = view, k = st?.list.find((x) => x.id === v.id);
  if (!k) { view = { mode: "pick" }; return render(); }
  const name = kidName(k), who = whoLine(k);
  if (!k.sync) {
    app.innerHTML = `<div class="panel">
        <h2>Keep ${esc(name)} in sync</h2>${who}
        <p>Turn this on to see ${esc(name)}'s progress, stickers and bells on other devices too. They are saved online under a random code.</p>
        <p class="note">Their first name comes along so it shows on the other device. No last name, email or password.</p>
        ${v.error ? `<p class="err" role="alert">${esc(v.error)}</p>` : ""}
        <div class="row"><button class="big plain" data-cancel>Back</button><button class="big" data-on ${v.busy ? "disabled" : ""}>${v.busy ? "One moment…" : "Turn on"}</button></div>
      </div>`;
    said = `Keep ${name} in sync on other devices. Grown-ups, tap Turn on to get a code.`;
    app.querySelector("[data-cancel]").onclick = () => { view = { mode: "pick" }; render(); };
    app.querySelector("[data-on]").onclick = async () => {
      if (v.busy) return;
      v.busy = true; v.error = ""; render();
      try { await createCode(k.id, { apply: true }); v.showCode = true; v.result = null; }
      catch (e) { v.error = failWords(e); }
      v.busy = false; render();
      if (v.showCode) readSyncCode(syncOf(k.id).sync.code);
    };
    return;
  }
  const state = syncStateOf(store, k.id);
  const stt = v.checking ? { kind: "busy", text: "Checking…" } : syncStatus(v.result ?? null, state);
  let codeBlock = "";
  if (v.showCode) {
    const [w, a, b] = codeParts(k.sync.code);
    const cell = (c) => `<span class="ch" aria-hidden="true">${esc(c)}</span>`;
    codeBlock = `<div class="code sync" role="img" aria-label="Your sync code is ${esc(w.toLowerCase())}, ${esc([...(a + b)].join(", "))}">
        <span class="word" aria-hidden="true">${esc(w)}</span><span class="grp">${[...a].map(cell).join("")}</span><span class="grp">${[...b].map(cell).join("")}</span></div>
      <div class="row"><button class="big plain" data-copy>📋 Copy</button><button class="big plain" data-hear-code>🔊 Say it</button></div>
      <ol class="steps"><li>On the other device, open <b>angelio.org/kids</b>.</li><li>Tap <b>🔄 Sync code</b>, then <b>“I have a code”</b>.</li><li>Type this code.</li></ol>`;
  }
  app.innerHTML = `<div class="panel">
      <h2>${esc(name)} is synced</h2>${who}
      <p class="${stt.good ? "ok" : stt.kind === "busy" ? "note" : "err"}" role="status" data-status>${esc(stt.text)}</p>
      ${codeBlock}
      ${v.error ? `<p class="err" role="alert">${esc(v.error)}</p>` : ""}
      <button class="big" data-now ${v.checking ? "disabled" : ""}>🔄 Sync now</button>
      <button class="big plain" data-show>${v.showCode ? "Hide code" : "Show code"}</button>
      <button class="big plain" data-stop>Stop syncing on this device</button>
      <p class="note">This device keeps its progress and the online copy stays for the other devices.</p>
      <button class="big plain" data-erase style="color:#b3261e">Stop syncing everywhere and erase the online copy</button>
      <button class="big" data-cancel>✔ Done</button>
    </div>`;
  said = `${name} is synced. ${stt.text.replace("✓", "")}.`;
  app.querySelector("[data-cancel]").onclick = () => { spellTok++; view = { mode: "pick" }; render(); };
  app.querySelector("[data-now]").onclick = () => { v.error = ""; refreshSync(); };
  app.querySelector("[data-show]").onclick = () => { spellTok++; v.showCode = !v.showCode; render(); };
  app.querySelector("[data-erase]").onclick = () => { spellTok++; view = { mode: "confirm", id: k.id, kind: "erase" }; render(); };
  app.querySelector("[data-stop]").onclick = async () => {
    try { await unlinkKid(k.id); notice = `${name} is not synced on this device anymore. Their progress here stays.`; view = { mode: "pick" }; }
    catch { v.error = "That did not work. Nothing was changed."; }
    render();
  };
  app.querySelector("[data-copy]")?.addEventListener("click", async (e) => {
    const ok = await copyText(k.sync.code);
    e.target.textContent = ok ? "Copied ✓" : "Select and copy it by hand";
  });
  app.querySelector("[data-hear-code]")?.addEventListener("click", () => readSyncCode(k.sync.code));
}

// "🔄 Sync code": one plain place for both sides. On the device with the kid, tap their name to see (or turn on) their code;
// on the new device, "I have a code" types it in.
function renderSyncHub(st) {
  const kids = st?.list ?? [];
  const pickKid = kids.map((k) => `<button class="big plain" data-code-for="${esc(k.id)}"><span aria-hidden="true">${faceHtml(k.face)}</span> ${esc(kidName(k))}${k.sync ? " · synced ✓" : ""}</button>`).join("");
  app.innerHTML = `<div class="panel">
      <h2>🔄 Sync code</h2>
      <p>Keep a kid's progress, stickers and bells the same on two devices.</p>
      <h3>Is the kid on this device?</h3>
      ${kids.length ? `<p class="note">Tap their name to get their code.</p>${pickKid}` : `<p class="note">No kids on this device yet.</p>`}
      <h3>Is the kid on another device?</h3>
      <button class="big" data-have>⌨️ I have a code</button>
      <button class="big plain" data-cancel>Back</button>
    </div>`;
  said = kids.length ? "Sync code. To get a kid's code, tap their name. If you already have a code, tap I have a code." : "Sync code. Tap I have a code, and type the code from the other device.";
  app.querySelectorAll("[data-code-for]").forEach((b) => b.onclick = () => openSync(b.dataset.codeFor, true));
  app.querySelector("[data-have]").onclick = () => { view = { mode: "link", word: "", chars: [] }; message = ""; render(); };
  app.querySelector("[data-cancel]").onclick = () => { view = { mode: "pick" }; render(); };
}

// "I have a code" (from 🔄 Sync code, or from Add a kid): a word and 8 characters. Anything pasted is read forgivingly (spaces, dashes, case).
function renderLink() {
  const v = view;
  const cell = (i) => `<input class="ch" data-i="${i}" type="text" inputmode="text" maxlength="2" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" aria-label="Character ${i + 1}" value="${esc(v.chars[i] || "")}">`;
  app.innerHTML = `<div class="panel">
      <h2>Sync a kid from another device</h2>
      <p class="steps">On the device that has the kid, open <b>angelio.org/kids</b>, tap <b>🔄 Sync code</b>, then the kid's name to see their code. Type it here: first the word, then 8 letters or numbers. You can paste it too.</p>
      <div class="code in sync" role="group" aria-label="The sync code">
        <input class="word" data-w type="text" maxlength="12" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" placeholder="WORD" aria-label="The word" value="${esc(v.word || "")}">
        <span class="grp">${[0, 1, 2, 3].map(cell).join("")}</span><span class="grp">${[4, 5, 6, 7].map(cell).join("")}</span>
      </div>
      ${v.error ? `<p class="err" role="alert">${esc(v.error)}</p>` : ""}
      <div class="row"><button class="big plain" data-cancel>Cancel</button><button class="big" data-go ${v.state === "loading" ? "disabled" : ""}>${v.state === "loading" ? "One moment…" : "Connect"}</button></div>
      <p class="note">This makes a new kid on this device with the same progress and stickers. Names stay on each device: you pick one next.</p>
    </div>`;
  said = v.error || "Type the sync code from the other device: the word first, then eight letters or numbers.";
  const wordEl = app.querySelector("[data-w]"), chs = [...app.querySelectorAll(".ch")];
  const read = () => ({ word: wordEl.value.toUpperCase(), chars: chs.map((b) => b.value.toUpperCase()) });
  const put = (parsed, from) => { // a word (when there is one) and characters starting at box `from`
    if (parsed.word) wordEl.value = parsed.word;
    parsed.chars.forEach((c, j) => { if (from + j < 8) chs[from + j].value = c; });
    const next = Math.min(from + parsed.chars.length, 7);
    if (assembleCode(wordEl.value, chs.map((b) => b.value))) return true;
    chs[next].focus();
    return false;
  };
  wordEl.addEventListener("input", () => {
    const raw = wordEl.value.toUpperCase();
    const clean = raw.replace(/[^A-Z]/g, "");
    if (/[^A-Z]/.test(raw) && parseCodeInput(raw).chars.length) { if (put(parseCodeInput(raw), 0)) go(); return; } // a whole code typed or pasted in here
    wordEl.value = clean;
    if (WORDS.includes(clean) && (clean !== raw || isFinalWord(clean))) chs[0].focus();
  });
  wordEl.addEventListener("paste", (e) => { e.preventDefault(); if (put(parseCodeInput(e.clipboardData?.getData("text") || ""), 0)) go(); });
  wordEl.addEventListener("keydown", (e) => { if (e.key === "Enter") go(); });
  chs.forEach((b, i) => {
    b.addEventListener("input", () => {
      const cs = [...b.value.toUpperCase()].filter((c) => CODE_ALPHABET.includes(c));
      b.value = cs[0] || "";
      if (cs.length > 1) { if (put({ word: "", chars: cs }, i)) go(); return; }
      if (cs.length && i < 7) chs[i + 1].focus();
      if (cs.length && i === 7 && assembleCode(wordEl.value, chs.map((x) => x.value))) go(); // the last character typed: connect
    });
    b.addEventListener("keydown", (e) => {
      if (e.key === "Backspace" && !b.value) { (i > 0 ? chs[i - 1] : wordEl).focus(); if (i > 0) chs[i - 1].value = ""; e.preventDefault(); }
      if (e.key === "Enter") go();
    });
    b.addEventListener("paste", (e) => {
      e.preventDefault();
      const p = parseCodeInput(e.clipboardData?.getData("text") || "");
      if (put(p, p.word ? 0 : i)) go();
    });
    b.addEventListener("focus", () => b.select());
  });
  app.querySelector("[data-cancel]").onclick = () => { view = v.back ? { ...v.back } : { mode: "pick" }; render(); }; // opened from Add a kid: back to it
  app.querySelector("[data-go]").onclick = () => go();
  if (!v.state && !v.error) wordEl.focus();

  async function go() {
    if (v.state === "loading") return;
    const { word, chars } = read();
    const fail = (error) => { view = { mode: "link", word, chars, error, back: v.back }; render(); say(error); };
    const code = assembleCode(word, chars);
    if (!code) return fail("That code doesn't look right. It is a word, then 8 letters or numbers.");
    const here = kidLinkedTo(store, code);
    if (here) return fail(`${kidName(here)} is already synced on this device with that code. Tap their face to play.`);
    view = { mode: "link", word, chars, state: "loading", back: v.back }; render();
    let r;
    try { r = await fetch(`${SYNC_API}/${code}`); } catch { return fail(failWords({ kind: "offline" })); }
    if (r.status === 404) return fail(failWords({ kind: "unknown-code" }));
    if (!r.ok) return fail(failWords({ kind: r.status === 429 ? "slow-down" : "failed" }));
    let kid = null, res = null;
    try {
      if (!kidsState(store) && hasKidSaves(store)) addKid(store, {}); // saves already here become kid 1 first, so nothing is lost
      // Start from the face, color and grade already online, so this device's defaults don't win the merge over them.
      const prof = (await r.json().catch(() => ({})))?.doc?.profile ?? {};
      kid = addKid(store, { name: prof.name?.v, face: prof.face?.v, grade: prof.grade?.v, mathGrade: prof.mathGrade?.v });
      if (prof.color?.v) updateKid(store, kid.id, { color: prof.color.v });
      res = await linkKid(kid.id, code, { apply: true });
    } catch (e) { res = { ok: false, error: e?.kind }; }
    if (!res?.ok) {
      try { if (kid) removeKid(store, kid.id); } catch { /* nothing more to do */ }
      return fail(failWords(res?.offline ? { kind: "offline" } : { kind: res?.error === "slow-down" ? "slow-down" : "failed" }));
    }
    const k = syncOf(kid.id) ?? kid;
    view = { mode: "form", id: kid.id, face: k.face, name: k.name || "", grade: k.grade || "", mathGrade: k.mathGrade || "", synced: true }; message = ""; render();
  }
}

function wire() {
  app.querySelectorAll("[data-pick]").forEach((b) => b.onclick = () => pick(b.dataset.pick));
  app.querySelector("[data-add]")?.addEventListener("click", () => {
    const n = kidsState(store)?.list.length ?? 0;
    view = { mode: "form", face: FACES[n % FACES.length], name: "", grade: "", mathGrade: "" }; render();
  });
  app.querySelectorAll("[data-edit]").forEach((b) => b.onclick = () => {
    const k = kidsState(store).list.find((x) => x.id === b.dataset.edit);
    view = { mode: "form", id: k.id, face: k.face, name: k.name, grade: k.grade, mathGrade: k.mathGrade || "" }; render();
  });
  app.querySelectorAll("[data-move]").forEach((b) => b.onclick = () => startMove(b.dataset.move));
  app.querySelector("[data-move-device]")?.addEventListener("click", () => startMove(null));
  app.querySelector("[data-bring]")?.addEventListener("click", () => { view = { mode: "bring", letters: [] }; message = ""; render(); });
  app.querySelector("[data-synchub]")?.addEventListener("click", () => { view = { mode: "synchub" }; message = ""; render(); });
  app.querySelectorAll("[data-sync]").forEach((b) => b.onclick = () => openSync(b.dataset.sync));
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
  const changed = kidsState(store).active !== id;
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
  location.href = changed ? "/" : back; // a different kid starts at the home page, not in the other kid's game
}

document.getElementById("hear").onclick = () => {
  if (view.mode === "move" && view.code && Date.now() < view.ends) return readCode(view.code);
  const code = view.mode === "sync" && view.showCode ? kidsState(store)?.list.find((x) => x.id === view.id)?.sync?.code : "";
  return code ? readSyncCode(code) : say(said || "Who's playing?");
};
render();
