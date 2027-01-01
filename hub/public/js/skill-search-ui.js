// Skill search for grown-ups: one shared script on every hub page. It adds a 🔍 button to the page's header and opens a
// full-screen search (also opened by any [data-skill-open] button, like the card in the home page's parents section).
// The index is built the first time it opens: each app's js/today.js plus Watch & Sing's library (the same
// /watch/data/library.json the Watch app loads, so Studio edits show up). Everything stays in the browser: nothing is
// sent anywhere, nothing is stored.
import { loadOnce } from "/js/load-once.js";
const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ESC[c]);
const SHOWN = 10;

let overlay = null, opener = null;
let lib = null, index = null;
let grade = "", more = false, active = -1, shown = [], timer = 0;

function addCss() {
  if (document.querySelector("link[data-skill-css]")) return;
  const l = document.createElement("link");
  l.rel = "stylesheet"; l.href = "/css/skill-search.css"; l.dataset.skillCss = "";
  document.head.append(l);
}

function addButton() {
  if (document.querySelector(".sk-open")) return;
  const header = document.querySelector("header");
  if (!header) return;
  const b = document.createElement("button");
  b.type = "button"; b.className = "sk-open"; b.dataset.skillOpen = "";
  b.setAttribute("aria-label", "Search skills"); b.setAttribute("aria-haspopup", "dialog"); b.title = "Search skills";
  b.textContent = "🔍";
  const gu = header.querySelector("a.gu");
  if (gu) gu.before(b); else header.append(b);
}

const load = () => loadShared(); // a failed load is forgotten (loadOnce), so the next try loads again
const loadShared = loadOnce(async () => {
  const [{ TODAY_APPS, GRADE_LABELS }, mod] = await Promise.all([import("/js/today.js"), import("/js/skill-search.js")]);
  const modules = {};
  await Promise.all([
    ...Object.keys(TODAY_APPS).map(async (a) => { try { modules[a] = await import(`/${a}/js/today.js`); } catch { /* that app isn't reachable: leave it out */ } }),
    (async () => { try { const r = await fetch("/watch/data/library.json", { cache: "no-cache" }); if (r.ok) lib = await r.json(); } catch { /* Watch & Sing stays out */ } })(),
  ]);
  const { HYMN_CARDS = [] } = await import("/js/hymn-cards.js").catch(() => ({}));
  index = mod.buildIndex(modules, lib, HYMN_CARDS);
  load.mod = mod; load.labels = GRADE_LABELS;
  buildChips();
});

function build() {
  overlay = document.createElement("div");
  overlay.id = "sk-overlay"; overlay.className = "sk-overlay"; overlay.hidden = true;
  overlay.setAttribute("role", "dialog"); overlay.setAttribute("aria-modal", "true"); overlay.setAttribute("aria-label", "Search skills");
  overlay.innerHTML = `<div class="sk-panel">
    <form role="search" autocomplete="off" class="sk-form">
      <label for="skill-q" class="sk-label">🔍 Find a skill, lesson or song</label>
      <div class="sk-row">
        <div class="sk-box"><input id="skill-q" type="search" role="combobox" aria-expanded="false" aria-controls="skill-results" aria-autocomplete="list" enterkeyhint="go" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="rounding, commas, telling time, advent…"><button type="button" id="skill-clear" aria-label="Clear the search" hidden>✕</button></div>
        <button type="button" class="sk-close" aria-label="Close search">✕<span> Close</span></button>
      </div>
      <div id="skill-grades" class="sk-grades" role="group" aria-label="Filter"></div>
    </form>
    <p id="skill-status" class="sk-status" role="status" aria-live="polite"></p>
    <ul id="skill-results" class="sk-list" role="listbox" aria-label="Results"></ul>
  </div>`;
  document.body.append(overlay);
  const $ = (s) => overlay.querySelector(s);
  const input = $("#skill-q");

  buildChips();
  input.addEventListener("input", () => { more = false; active = -1; schedule(); });
  input.addEventListener("keydown", (ev) => {
    if (ev.key === "Enter") { ev.preventDefault(); const t = shown[active >= 0 ? active : 0]; if (t) location.href = t.href; }
    else if (ev.key === "ArrowDown" || ev.key === "ArrowUp") {
      if (!shown.length) return;
      ev.preventDefault();
      active = ev.key === "ArrowDown" ? Math.min(active + 1, shown.length - 1) : Math.max(active - 1, 0);
      render();
      $(".sk-list .on")?.scrollIntoView({ block: "nearest" });
    }
  });
  $("#skill-clear").addEventListener("click", () => { input.value = ""; more = false; active = -1; render(); input.focus(); });
  $(".sk-close").addEventListener("click", close);
  overlay.addEventListener("click", (ev) => { if (ev.target === overlay) close(); });
  $("#skill-grades").addEventListener("click", async (ev) => {
    const b = ev.target.closest("[data-g]");
    if (!b) return;
    grade = b.dataset.g; more = false; active = -1;
    for (const c of b.parentNode.children) c.setAttribute("aria-pressed", String(c === b));
    await load(); render();
  });
  overlay.addEventListener("click", async (ev) => {
    const t = ev.target.closest(".try");
    if (t) { input.value = t.dataset.q; more = false; active = -1; await load(); render(); input.focus(); }
    if (ev.target.closest("#sk-more")) { more = true; render(); }
  });
  overlay.querySelector("form").addEventListener("submit", (ev) => ev.preventDefault());
  overlay.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape") { ev.preventDefault(); close(); return; }
    if (ev.key !== "Tab") return;
    const f = [...overlay.querySelectorAll("button:not([hidden]), input, a[href]")].filter((x) => x.offsetParent !== null);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (ev.shiftKey && document.activeElement === first) { ev.preventDefault(); last.focus(); }
    else if (!ev.shiftKey && document.activeElement === last) { ev.preventDefault(); first.focus(); }
  });
}

function buildChips() {
  const box = overlay?.querySelector("#skill-grades");
  if (!box) return;
  const labels = load.labels ?? ["PreK", "K", "1", "2", "3", "4", "5"];
  const chip = (g, text) => `<button type="button" class="chip" data-g="${g}" aria-pressed="${g === grade}">${text}</button>`;
  box.innerHTML = chip("", "All") + labels.map((g) => chip(g, g === "PreK" || g === "K" ? g : `Grade ${g}`)).join("") + chip("watch", "🎬 Faith &amp; songs");
}

const row = (e, i) => `<li role="option" id="sk-${i}" aria-selected="${i === active}" class="${i === active ? "on" : ""}"><a href="${esc(e.href)}">
    <span class="sk-em" aria-hidden="true">${esc(e.emoji)}</span>
    <span class="sk-main"><b>${esc(e.label)}</b><span class="sk-title">${esc(e.title)}</span>${e.about ? `<small>${esc(e.about)}</small>` : ""}</span>
    <span class="sk-go" aria-hidden="true">▶</span></a></li>`;

function render() {
  const input = overlay.querySelector("#skill-q"), list = overlay.querySelector("#skill-results"), status = overlay.querySelector("#skill-status");
  const q = input.value.trim();
  overlay.querySelector("#skill-clear").hidden = !q;
  input.setAttribute("aria-expanded", String(!!q));
  if (q.length < 2) { list.innerHTML = ""; status.textContent = ""; shown = []; input.removeAttribute("aria-activedescendant"); return; }
  if (!index) { status.textContent = "Loading…"; return; }
  const { search, POPULAR } = load.mod;
  const all = search(index, q, { grade });
  shown = more ? all : all.slice(0, SHOWN);
  active = shown.length ? Math.min(Math.max(active, -1), shown.length - 1) : -1;
  if (!all.length) {
    list.innerHTML = "";
    status.innerHTML = `Nothing for “${esc(q)}”${grade ? " in this filter" : ""}. Try: ${POPULAR.slice(0, 5).map((p) => `<button type="button" class="try" data-q="${esc(p)}">${esc(p)}</button>`).join(" ")}`;
    return;
  }
  status.textContent = `${all.length} ${all.length === 1 ? "result" : "results"} found`;
  list.innerHTML = shown.map(row).join("") + (all.length > shown.length ? `<li class="sk-more"><button type="button" id="sk-more">Show all ${all.length}</button></li>` : "");
  if (active >= 0) input.setAttribute("aria-activedescendant", `sk-${active}`); else input.removeAttribute("aria-activedescendant");
}

const schedule = () => { clearTimeout(timer); timer = setTimeout(async () => { try { await load(); render(); } catch { /* the next keystroke tries again */ } }, 120); };

export function openSearch(from) {
  addCss();
  if (!overlay) build();
  opener = from ?? document.activeElement;
  overlay.hidden = false;
  document.documentElement.classList.add("sk-lock");
  for (const b of document.querySelectorAll("[data-skill-open]")) b.setAttribute("aria-expanded", "true");
  const input = overlay.querySelector("#skill-q");
  input.focus();
  load().then(render).catch(() => { overlay.querySelector("#skill-status").textContent = "Search isn't ready. Please try again."; });
}

export function close() {
  if (!overlay || overlay.hidden) return;
  overlay.hidden = true;
  document.documentElement.classList.remove("sk-lock");
  for (const b of document.querySelectorAll("[data-skill-open]")) b.setAttribute("aria-expanded", "false");
  try { opener?.focus(); } catch { /* the opener is gone */ }
}

// "Who's playing?": a round face in the same top bar, always there (🙂 until a kid is added), so switching kids is never hidden.
async function addKidButton() {
  if (document.querySelector(".kid-btn") || location.pathname.startsWith("/kids")) return;
  const after = document.querySelector(".sk-open");
  if (!after) return;
  let kid = null;
  let kidsMod = null;
  try { kidsMod = await import("/js/kids.js"); kid = kidsMod.activeKid(); } catch { /* no kids module or storage: show 🙂 */ }
  if (document.querySelector(".kid-btn")) return;
  const a = document.createElement("a");
  a.className = "kid-btn";
  a.setAttribute("aria-label", "Who's playing? Switch or add a kid");
  a.title = kid?.name ? `Who's playing? Now: ${kid.name}` : "Who's playing?";
  if (kid?.face && kidsMod) kidsMod.setFace(a, kid.face); else a.textContent = "🙂";
  if (kid?.color) a.style.setProperty("--kc", kid.color);
  const setHref = () => { a.href = `/kids/?back=${encodeURIComponent(location.pathname + location.search + location.hash)}`; };
  setHref();
  addEventListener("hashchange", setHref);
  addEventListener("pageshow", (e) => { if (e.persisted) location.reload(); });
  after.after(a);
}

addCss();
addButton();
addKidButton();
document.addEventListener("click", (ev) => {
  const b = ev.target.closest("[data-skill-open]");
  if (b) { ev.preventDefault(); openSearch(b); }
});
