// The skill search bar on the home page (grown-ups). The index is built the first time the bar is used, from each app's
// js/today.js (same origin). Everything stays in the browser: nothing is sent anywhere, nothing is stored.
import { TODAY_APPS, GRADE_LABELS } from "./today.js";
import { buildIndex, search, POPULAR } from "./skill-search.js";

const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ESC[c]);
const SHOWN = 8;

export function mountSkillSearch(root) {
  const input = root.querySelector("#skill-q");
  const list = root.querySelector("#skill-results");
  const status = root.querySelector("#skill-status");
  const chips = root.querySelector("#skill-grades");
  const clear = root.querySelector("#skill-clear");
  let index = null, loading = null, grade = "", more = false, timer = 0, active = -1;

  chips.innerHTML = ["", ...GRADE_LABELS].map((g) => `<button type="button" class="chip" data-g="${g}" aria-pressed="${g === grade}">${g ? (g === "PreK" || g === "K" ? g : `Grade ${g}`) : "All grades"}</button>`).join("");

  function load() {
    loading ??= (async () => {
      const modules = {};
      await Promise.all(Object.keys(TODAY_APPS).map(async (a) => { try { modules[a] = await import(`/${a}/js/today.js`); } catch { /* that app isn't reachable: leave it out */ } }));
      index = buildIndex(modules);
    })();
    return loading;
  }

  const row = (e, i) => `<li role="option" id="sk-${i}" aria-selected="${i === active}" class="${i === active ? "on" : ""}"><a href="${esc(e.href)}">
      <span class="sk-em" aria-hidden="true">${esc(e.emoji)}</span>
      <span class="sk-main"><b>${esc(e.appName)} · ${esc(e.gradeLabel)}</b><span class="sk-title">${esc(e.title)}</span>${e.about ? `<small>${esc(e.about)}</small>` : ""}</span>
      <span class="sk-go" aria-hidden="true">▶</span></a></li>`;

  let shown = [];
  function render() {
    const q = input.value.trim();
    clear.hidden = !q;
    root.classList.toggle("has-q", !!q);
    input.setAttribute("aria-expanded", String(!!q));
    if (q.length < 2) { list.innerHTML = ""; status.textContent = ""; shown = []; return; }
    if (!index) { status.textContent = "Loading…"; return; }
    const all = search(index, q, { grade });
    shown = more ? all : all.slice(0, SHOWN);
    active = shown.length ? Math.min(Math.max(active, -1), shown.length - 1) : -1;
    if (!all.length) {
      list.innerHTML = "";
      status.innerHTML = `Nothing for “${esc(q)}”${grade ? " in this grade" : ""}. Try: ${POPULAR.slice(0, 5).map((p) => `<button type="button" class="try" data-q="${esc(p)}">${esc(p)}</button>`).join(" ")}`;
      return;
    }
    status.textContent = `${all.length} ${all.length === 1 ? "game" : "games"} found`;
    list.innerHTML = shown.map(row).join("") + (all.length > shown.length ? `<li class="sk-more"><button type="button" id="sk-more">Show all ${all.length}</button></li>` : "");
    if (active >= 0) input.setAttribute("aria-activedescendant", `sk-${active}`); else input.removeAttribute("aria-activedescendant");
  }

  const schedule = () => { clearTimeout(timer); timer = setTimeout(async () => { await load(); render(); }, 120); };
  input.addEventListener("focus", () => { load(); });
  input.addEventListener("input", () => { more = false; active = -1; schedule(); });
  input.addEventListener("keydown", (ev) => {
    if (ev.key === "Enter") { ev.preventDefault(); const t = shown[active >= 0 ? active : 0]; if (t) location.href = t.href; }
    else if (ev.key === "ArrowDown" || ev.key === "ArrowUp") {
      if (!shown.length) return;
      ev.preventDefault();
      active = ev.key === "ArrowDown" ? Math.min(active + 1, shown.length - 1) : Math.max(active - 1, 0);
      render();
      list.querySelector(".on")?.scrollIntoView({ block: "nearest" });
    } else if (ev.key === "Escape") { input.value = ""; render(); }
  });
  clear.addEventListener("click", () => { input.value = ""; render(); input.focus(); });
  chips.addEventListener("click", async (ev) => {
    const b = ev.target.closest("[data-g]");
    if (!b) return;
    grade = b.dataset.g; more = false; active = -1;
    for (const c of chips.children) c.setAttribute("aria-pressed", String(c === b));
    await load(); render();
  });
  root.addEventListener("click", async (ev) => {
    const t = ev.target.closest(".try");
    if (t) { input.value = t.dataset.q; more = false; active = -1; await load(); render(); input.focus(); }
    if (ev.target.closest("#sk-more")) { more = true; render(); }
  });
  root.addEventListener("submit", (ev) => ev.preventDefault());
}

const root = document.getElementById("skill-search");
if (root) mountSkillSearch(root);
