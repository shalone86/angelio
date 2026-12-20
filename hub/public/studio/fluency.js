// Angelio Studio: Read Together's readings (angelio.org/read-together/). A reading is a sentence, a paragraph or a little
// story (several pages) at one of 9 levels, with up to 3 questions to talk over together after it. Every word must be easy enough for its level, or a heart word (known by sight);
// the rules are /js/fluency-words.js and /js/fluency-content.js, the same ones the server and the page use.
// Words the rules can't split get their chunks added here ("sh|i|p"); they're saved in the same document.
import * as P from "/letters/js/phonics.js";
import { loadDraft, draftJson } from "./draft-merge.js";
const DRAFT_SPEC = { lists: ["passages"], maps: ["words", "hearts"] };
import { makeLexicon, pieces, LEVELS } from "/js/fluency-words.js";
import { checkPassage, validateFluency, kindOf, checkSpec, checkQuiz, textHash, QUIZ_SKILLS, MAX_QUIZ, MIN_QUIZ } from "/js/fluency-content.js";

const $ = (id) => document.getElementById(id);
function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs ?? {})) {
    if (v == null || v === false) continue;
    if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (k === "class") el.className = v;
    else if (k === "html") el.innerHTML = v;
    else if (k in el && typeof v !== "string") el[k] = v;
    else if (k === "value") el.value = v;
    else el.setAttribute(k, v === true ? "" : v);
  }
  for (const kid of kids.flat()) if (kid != null && kid !== false) el.append(kid instanceof Node ? kid : document.createTextNode(String(kid)));
  return el;
}
const toast = (t, ms = 2600) => { const el = $("toast"); el.textContent = t; el.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { el.hidden = true; }, ms); };
const slug = (t) => String(t).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "reading";

let key = (() => { try { return localStorage.getItem("angelio:admin") || sessionStorage.getItem("angelio:admin") || ""; } catch { return ""; } })();
let drafts = {}; // draft questions written for some stories (data/fluency-quiz.json), used by Read Aloud until a reading has its own
let doc = null, version = null, saved = "", savedIds = new Set(), sel = null, query = "";
const notes = new Set(), DRAFT = "studio:fluency:draft";
const list = () => doc.passages;
const current = () => list().find((p) => p.id === sel);
const lexicon = () => makeLexicon(P, doc);

async function api(path, opts = {}) {
  const r = await fetch(`/api/admin/studio${path}`, { ...opts, headers: { "x-admin-key": key, ...(opts.headers ?? {}) } });
  if (r.status === 401) { askKey("That admin key didn't work."); throw new Error("key"); }
  return r;
}
function askKey(msg = "") { $("keyModal").hidden = false; $("keyErr").textContent = msg; $("keyIn").focus(); }
$("keyGo").onclick = () => { key = $("keyIn").value.trim(); try { localStorage.setItem("angelio:admin", key); } catch { /* ignore */ } $("keyModal").hidden = true; load(); };
$("keyIn").onkeydown = (e) => { if (e.key === "Enter") $("keyGo").click(); };

async function load() {
  if (!key) return askKey();
  let j;
  try { j = await (await api("/fluency")).json(); } catch (e) { if (e.message !== "key") $("editCol").innerHTML = `<div class="empty">Couldn't load the readings. Check the internet and reload.</div>`; return; }
  doc = j.library; doc.words ??= {}; doc.hearts ??= {}; version = j.version; saved = JSON.stringify(doc);
  savedIds = new Set(list().map((p) => p.id));
  try {
    const k = loadDraft(localStorage, DRAFT, version, doc, "doc", DRAFT_SPEC, confirm, alert);
    if (k) { doc = k.value; k.notes.forEach((n) => notes.add(n)); localStorage.setItem(DRAFT, draftJson(version, saved, "doc", doc, [...notes])); }
  } catch { /* ignore */ }
  try { const d = await (await fetch("/data/fluency-quiz.json")).json(); if (d && typeof d === "object") drafts = d; } catch { /* no drafts */ }
  sel = new URLSearchParams(location.search).get("id") ?? list()[0]?.id;
  renderList(); renderEditor(); state();
  $("frame").src = "/read-together/?studio=1";
}

const dirty = () => JSON.stringify(doc) !== saved;
let previewTimer, ready = false;
function changed(note, { list: l = true, editor = false } = {}) {
  if (note) notes.add(note);
  try { localStorage.setItem(DRAFT, draftJson(version, saved, "doc", doc, [...notes])); } catch { /* ignore */ }
  if (l) renderList();
  if (editor) renderEditor(); else problems();
  state();
  clearTimeout(previewTimer); previewTimer = setTimeout(sendPreview, 500);
}
function state() {
  const { errors } = validateFluency(doc, P), d = dirty();
  $("saveBtn").disabled = !d || errors.length > 0;
  $("saveBtn").textContent = d ? "Save · make it live" : "Saved";
  $("state").textContent = errors.length ? `⚠️ ${errors.length} thing${errors.length > 1 ? "s" : ""} to fix before saving` : d ? "Not saved yet" : "Everything is live ✓";
}
$("saveBtn").onclick = async () => {
  const note = [...notes].slice(0, 3).join(", ").slice(0, 60);
  $("saveBtn").disabled = true; $("state").textContent = "Saving…";
  let r;
  try { r = await api(`/fluency?base=${encodeURIComponent(version)}&note=${encodeURIComponent(note)}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(doc) }); }
  catch (e) { if (e.message !== "key") toast("Couldn't save: no internet?"); state(); return; }
  const j = await r.json().catch(() => ({}));
  if (r.status === 409) { toast(j.error, 6000); $("state").textContent = "Changed somewhere else: reload the page"; return; }
  if (!r.ok) { toast(j.errors?.[0] ?? j.error ?? `Couldn't save (${r.status})`, 6000); state(); return; }
  version = j.version; saved = JSON.stringify(doc); notes.clear(); savedIds = new Set(list().map((p) => p.id));
  try { localStorage.removeItem(DRAFT); } catch { /* ignore */ }
  state(); toast("Saved. It's live on Read Together ✓");
};
addEventListener("beforeunload", (e) => { if (doc && dirty()) e.preventDefault(); });

addEventListener("message", (e) => { if (e.origin === location.origin && e.data?.type === "fluency-ready") { ready = true; sendPreview(); } });
function sendPreview() { const p = current(); if (ready && p) $("frame").contentWindow.postMessage({ type: "studio", doc, id: p.id }, location.origin); }
$("wideBtn").onclick = () => $("frame").classList.toggle("wide");
$("restartBtn").onclick = () => sendPreview();

// ───────── the list, by level ─────────
$("search").oninput = () => { query = $("search").value.trim().toLowerCase(); renderList(); };
const label = (p) => p.title || p.pages[0]?.slice(0, 40) || p.id;
function renderList() {
  const box = $("list"); box.innerHTML = "";
  const lex = lexicon();
  for (const L of LEVELS) {
    const items = list().filter((p) => p.level === L.id && (!query || `${label(p)} ${p.pages.join(" ")}`.toLowerCase().includes(query)));
    if (!items.length) continue;
    box.append(h("div", { class: "group-title" }, `Level ${L.id} · ${L.name} (${items.length})`));
    for (const p of items) {
      const n = checkPassage(p, lex, P).errors.length;
      box.append(h("button", { class: `item${p.id === sel ? " on" : ""}`, onclick: () => { sel = p.id; history.replaceState(null, "", `?id=${p.id}`); renderList(); renderEditor(); sendPreview(); } },
        h("span", { class: "em" }, { story: "📚", paragraph: "📄", sentence: "💬" }[safeKind(p)]),
        h("span", { class: "t" }, h("span", { class: "tt" }, label(p)), (p.hidden || n) ? h("span", { class: "chips" },
          p.hidden ? h("span", { class: "chip hid" }, "hidden") : null, n ? h("span", { class: "chip warn" }, `${n} to fix`) : null) : null)));
    }
  }
}
const safeKind = (p) => { try { return kindOf({ ...p, pages: p.pages?.length ? p.pages : [""] }); } catch { return "sentence"; } };
$("newBtn").onclick = () => {
  const base = current() ?? list()[0];
  let id = "new-reading", k = 2;
  while (list().some((p) => p.id === id)) id = `new-reading-${k++}`;
  const p = { id, level: base?.level ?? 1, title: "", pages: [""], hidden: true };
  list().splice(base ? list().indexOf(base) + 1 : 0, 0, p);
  sel = id; changed("Added a reading", { editor: true });
  toast("New and hidden: write it, fix what's listed, then untick Hide.");
};

// ───────── the editor ─────────
const card = (title, ...kids) => h("div", { class: "card" }, h("h3", {}, ...[].concat(title)), ...kids);
function input(value, set, attrs = {}) {
  const el = h(attrs.area ? "textarea" : "input", { type: attrs.area ? undefined : "text", placeholder: attrs.placeholder, rows: attrs.rows });
  el.value = value ?? "";
  el.oninput = () => { set(el.value); changed(attrs.note ?? null, { list: attrs.list ?? false }); };
  return el;
}
const labeled = (t, el) => h("div", {}, h("label", { class: "f" }, t), el);

/** Problems with this reading, each word with its fix; and every word as a coloured chip. */
function problems() {
  quizProblems();
  const box = $("problems"), p = current();
  if (!box || !p) return;
  box.innerHTML = "";
  const lex = lexicon(), r = checkPassage(p, lex, P);
  if (r.errors.length && p.hidden) box.append(h("p", { class: "muted", style: "margin:0 0 4px" }, "While it's hidden you can save it unfinished. These need fixing before it can be shown:"));
  const other = r.errors.filter((e) => !r.problems.some((x) => e.includes(`“`) && e.includes(x.word)));
  if (other.length) box.append(h("ul", { class: p.hidden ? "warns" : "problems" }, ...other.map((e) => h("li", {}, e.replace(/^“[^”]*”: /, "")))));
  for (const pr of r.problems) box.append(fixRow(p, pr, lex));
  const chips = h("div", { class: "wchips" });
  const seen = new Set();
  p.pages.forEach((t) => pieces(t).filter((x) => x.word).forEach(({ word, key: k }) => {
    if (seen.has(k)) return; seen.add(k);
    const res = lex.lookup(k, p.level), bad = res.kind !== "heart" && res.kind !== "chunks";
    chips.append(h("span", { class: res.kind === "heart" ? "h" : bad ? "bad" : "", title: res.kind === "heart" ? "heart word: we just know it" : bad ? res.why ?? "too hard here" : `${res.spec} · level ${res.level}` }, res.kind === "heart" ? `❤️ ${word}` : word));
  }));
  $("wordchips").replaceChildren(chips);
}
/** What is wrong with this reading's questions, in the questions card. */
function quizProblems() {
  const box = $("quizErrors"), p = current();
  if (!box || !p) return;
  const errs = checkQuiz(p.quiz);
  box.hidden = !errs.length;
  box.className = p.hidden ? "warns" : "problems";
  box.replaceChildren(...errs.map((e) => h("li", {}, e)));
}
const NEW_QUESTION = () => ({ q: "", choices: ["", "", ""], answer: 0, skill: "who-where" });
/** Questions for Read Aloud: 3 or 4 tap-the-answer questions after a story. */
function quizCard(p) {
  const name = `Questions for “${label(p)}”`, redraw = () => changed(name, { editor: true });
  const draft = !p.quiz && drafts[p.id]?.text === textHash(p.pages) ? drafts[p.id] : null;
  const kids = [h("p", { class: "muted", style: "margin:0" }, `Read Aloud (1st grade) shows this as a story: the child reads it, then taps the right answer to each question. ${MIN_QUIZ} or ${MAX_QUIZ} questions, three answers each, one of them right. Leave it empty for no questions.`)];
  if (draft) kids.push(h("div", { class: "help", style: "margin:8px 0" },
    h("b", {}, `Draft questions are showing in Read Aloud now (${draft.quiz.length}). `), "They go away the moment you save questions of your own, or change this story's words. ",
    h("button", { class: "small blue", onclick: () => { p.quiz = structuredClone(draft.quiz); redraw(); } }, "✏️ Use these to edit"),
    ...draft.quiz.map((x) => h("div", { style: "margin-top:6px" }, h("b", {}, x.q), h("div", { class: "muted" }, x.choices.map((c, i) => `${i === x.answer ? "✓ " : "· "}${c}`).join("   ")))))); // what he'd see in the app
  (p.quiz ?? []).forEach((x, k) => {
    const group = `ans-${p.id}-${k}`;
    kids.push(h("div", { class: "qz" },
      h("div", { class: "row" }, h("b", {}, `Question ${k + 1}`), h("span", { class: "grow" }),
        (() => { const sk = h("select", { title: "What kind of question is it?", onchange: () => { x.skill = sk.value; changed(name, { list: false }); } },
          ...Object.entries(QUIZ_SKILLS).map(([id, t]) => h("option", { value: id, selected: x.skill === id }, t))); return sk; })(),
        h("button", { class: "small danger", title: "Remove this question", onclick: () => { p.quiz.splice(k, 1); if (!p.quiz.length) delete p.quiz; redraw(); } }, "✕")),
      input(x.q, (v) => { x.q = v; }, { note: name, placeholder: "Where did Chad find the chick?" }),
      ...[0, 1, 2].map((i) => h("label", { class: "row qa" },
        h("input", { type: "radio", name: group, checked: x.answer === i, title: "This is the right answer", onchange: () => { x.answer = i; changed(name, { list: false }); } }),
        h("span", { class: "grow" }, input(x.choices[i], (v) => { x.choices[i] = v; }, { note: name, placeholder: i === 0 ? "An answer" : "Another answer" }))))));
  });
  if (p.quiz?.length) kids.push(h("p", { class: "muted", style: "margin:2px 0 6px" }, "The round button marks the right answer."));
  kids.push(h("ul", { id: "quizErrors", hidden: true }));
  kids.push(h("div", { class: "row" },
    (p.quiz?.length ?? 0) < MAX_QUIZ ? h("button", { class: "small", onclick: () => { (p.quiz ??= []).push(NEW_QUESTION()); redraw(); } }, "+ Add a question") : null,
    p.quiz ? h("button", { class: "small danger", onclick: () => { if (!confirm("Remove all the questions from this story?")) return; delete p.quiz; redraw(); } }, "Remove all") : null));
  return card(["❓ Questions for Read Aloud", h("span", { class: "muted" }, `(optional · ${p.quiz?.length ?? 0} so far)`)], ...kids);
}
function fixRow(p, pr, lex) {
  const guess = pr.guess ?? lex.analyze(pr.word).spec ?? pr.word.split("").join("|");
  let spec = guess, lvl = Math.max(p.level, pr.hard ? pr.level : p.level), syl = /^[a-z]/.test(guess) && false;
  const specIn = h("input", { type: "text", value: spec }), sel2 = h("select", {}, ...LEVELS.map((L) => h("option", { value: L.id, selected: L.id === lvl }, `L${L.id}`)));
  const parts = h("label", { class: "row", title: "Chunks are word parts (rab|bit), not single sounds" }, h("input", { type: "checkbox" }), "parts");
  specIn.oninput = () => { spec = specIn.value.trim(); };
  return h("div", { class: "fix" }, h("b", {}, pr.word), specIn, sel2,
    h("button", { class: "small blue", title: "Save these chunks for this word", onclick: () => {
      const s = specIn.value.trim(), isSyl = parts.querySelector("input").checked;
      const bad = checkSpec(pr.word, s, isSyl, P);
      if (bad.length) return toast(bad[0], 5000);
      doc.words[pr.word] = { spec: s, level: Number(sel2.value), ...(isSyl ? { syl: true } : {}) };
      changed(`Chunks for “${pr.word}”`, { editor: true });
    } }, "Add chunks"),
    h("button", { class: "small", title: "A word to know by sight: shown with a heart, no chunks", onclick: () => { doc.hearts[pr.word] = Number(sel2.value); changed(`Heart word “${pr.word}”`, { editor: true }); } }, "❤️ Heart"));
}
function renderEditor() {
  const col = $("editCol"); col.innerHTML = "";
  const p = current();
  if (!p) { col.append(h("div", { class: "empty" }, "Pick a reading on the left, or press + New.")); return; }
  const move = (d) => {
    const same = list().filter((x) => x.level === p.level), other = same[same.indexOf(p) + d];
    if (!other) return;
    const L = list(), a = L.indexOf(p), b = L.indexOf(other);
    [L[a], L[b]] = [L[b], L[a]];
    changed(`Order of Level ${p.level}`, { editor: true });
  };
  const level = h("select", { onchange: () => { p.level = Number(level.value); changed(`Moved “${label(p)}”`, { editor: true }); } }, ...LEVELS.map((L) => h("option", { value: L.id, selected: p.level === L.id }, `Level ${L.id} · ${L.name}`)));
  const title = input(p.title, (v) => { p.title = v; if (!savedIds.has(p.id) && v) { let id = slug(v), k = 2; while (list().some((x) => x !== p && x.id === id)) id = `${slug(v)}-${k++}`; p.id = id; sel = id; } }, { note: "Edited a reading", list: true, placeholder: "Optional, for stories" });
  col.append(h("div", { id: "problems" }));
  col.append(card(["📖 Reading", h("span", { class: "muted" }, { story: "a story", paragraph: "a paragraph", sentence: "one sentence" }[safeKind(p)]), h("span", { class: "space" }),
    h("label", { class: "row", style: "font-weight:800;font-size:.9rem" }, h("input", { type: "checkbox", checked: !!p.hidden, onchange: (e) => { if (e.target.checked) p.hidden = true; else delete p.hidden; changed(`${e.target.checked ? "Hid" : "Showed"} “${label(p)}”`, { editor: true }); } }), "Hide"),
    h("button", { class: "small", title: "Earlier", onclick: () => move(-1) }, "↑"), h("button", { class: "small", title: "Later", onclick: () => move(1) }, "↓"),
    h("button", { class: "small danger", onclick: () => { if (!confirm(`Delete “${label(p)}”? (History can bring it back.)`)) return; list().splice(list().indexOf(p), 1); sel = list()[0]?.id; changed(`Deleted “${label(p)}”`, { editor: true }); } }, "Delete")],
    h("div", { class: "row" }, h("div", { class: "grow" }, labeled("Level", level)), h("div", { class: "grow" }, labeled("Title", title)))));
  const pbox = h("div");
  const draw = () => {
    pbox.innerHTML = "";
    p.pages.forEach((t, k) => pbox.append(h("div", { class: "row", style: "align-items:flex-start;margin:6px 0" },
      h("div", { class: "grow" }, labeled(p.pages.length > 1 ? `Page ${k + 1}` : "Text", input(t, (v) => { p.pages[k] = v; }, { area: true, rows: 3, note: `Text of “${label(p)}”`, placeholder: "Write a sentence, a paragraph or a page of a story. Only words easy enough for the level." }))),
      p.pages.length > 1 ? h("button", { class: "small danger", title: "Remove this page", onclick: () => { p.pages.splice(k, 1); draw(); changed(`Pages of “${label(p)}”`, { editor: true }); } }, "✕") : null)));
    pbox.append(h("button", { class: "small", onclick: () => { p.pages.push(""); draw(); changed(null, { list: false }); } }, "+ another page (makes it a story)"));
  };
  draw();
  col.append(card("✍️ Text", h("p", { class: "muted", style: "margin:0" }, "A page is one or two short paragraphs. Parish life is welcome; keep it warm, not preachy."), pbox));
  col.append(card(["💬 Talk it over", h("span", { class: "muted" }, "(optional)")],
    h("p", { class: "muted", style: "margin:0" }, "Questions to talk over together after the reading, one per line (up to 3). The grown-up asks them, so any words are fine."),
    input((p.talk ?? []).join("\n"), (v) => { const qs = v.split("\n").map((x) => x.trim()).filter(Boolean); if (qs.length) p.talk = qs; else delete p.talk; },
      { area: true, rows: 3, note: `Questions for “${label(p)}”`, placeholder: "What would you have done?\nWhy do you think she smiled?" })));
  col.append(quizCard(p));
  col.append(card(["🔤 Every word", h("span", { class: "muted" }, "(pink: a heart word; red: needs fixing)")], h("div", { id: "wordchips" })));
  const mine = Object.entries(doc.words), hearts = Object.entries(doc.hearts);
  if (mine.length || hearts.length) col.append(card("🧩 Words added here",
    ...mine.map(([w, v]) => h("div", { class: "row", style: "margin:3px 0" }, h("b", { style: "width:90px" }, w), h("code", { class: "grow" }, `${v.spec}${v.syl ? " (parts)" : ""} · L${v.level}`), h("button", { class: "small danger", onclick: () => { delete doc.words[w]; changed(`Removed “${w}”`, { editor: true }); } }, "✕"))),
    ...hearts.map(([w, lv]) => h("div", { class: "row", style: "margin:3px 0" }, h("b", { style: "width:90px" }, w), h("span", { class: "grow" }, `❤️ heart word · L${lv}`), h("button", { class: "small danger", onclick: () => { delete doc.hearts[w]; changed(`Removed “${w}”`, { editor: true }); } }, "✕")))));
  problems();
}

// ───────── history ─────────
$("historyBtn").onclick = async () => {
  $("histModal").hidden = false; $("versions").innerHTML = `<p class="muted">Loading…</p>`;
  let j;
  try { j = await (await api("/fluency/history")).json(); } catch { return; }
  $("versions").innerHTML = "";
  if (!j.versions.length) $("versions").append(h("p", { class: "muted" }, "Nothing yet: the first save starts the history."));
  for (const v of j.versions) $("versions").append(h("div", { class: "ver" },
    h("div", { class: "grow" }, h("b", {}, isNaN(Date.parse(v.at)) ? v.at : new Date(v.at).toLocaleString()), h("div", { class: "muted" }, `Before: ${v.note || "a save"}`)),
    h("button", { class: "small blue", onclick: async () => {
      if (!confirm("Bring that version back? Press Save afterwards to make it live.")) return;
      doc = await (await api(`/fluency/version?key=${encodeURIComponent(v.key)}`)).json(); doc.words ??= {}; doc.hearts ??= {};
      $("histModal").hidden = true; sel = list()[0]?.id;
      changed(`Brought back the version from ${new Date(v.at).toLocaleDateString()}`, { editor: true });
    } }, "↩ Bring back")));
};
document.querySelectorAll("[data-close]").forEach((b) => b.onclick = () => { b.closest(".modal").hidden = true; });

load();
