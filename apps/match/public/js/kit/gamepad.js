// Universal Gamepad API controller support across all Angelio games & hub pages.
// Zero dependencies and Node-safe: pure spatial navigation + W3C standard mapping helpers
// can be imported in Node tests; runtime polling runs only when a controller is connected.
//
// Menus work like a TV launcher (Dec 21, 2026, his wish: "picking games with a controller is similar to Steam Big Picture"):
// the D-pad or stick moves a big highlight, A opens, B goes back, LB/RB jump between sections, the page scrolls smoothly
// to keep the highlight in view, and the first press on a page only shows where you are (it never clicks).
// Page markup it understands (all optional):
//   data-gp-tile            one highlight stop for a whole card; A clicks its [data-gp-a] (or its first link/button),
//                           X its [data-gp-x], Y its [data-gp-y]; the card's own buttons aren't separate stops.
//   data-gp-a-label="Play"  the word the hint bar shows for A (on a tile or any button); data-gp-label on a tile's X/Y.
//   data-gp-section         LB/RB jump between these.     data-gp-autofocus   where the highlight starts.
//   data-gp-id="…"          how a stop is remembered, so coming back to the page puts the highlight where it was.
//   <body data-gp-hints>    show the button hint bar at the bottom while a controller is in use.
//   data-gp-no-back         B never clicks this home link.
// Games keep their own controls: registerGamepadHandler(fn) (pass { passive: true } for a handler that only takes a few buttons
// and leaves menus to this module, like the diorama's B). While a game's handler is registered, nothing here changes from before.

const DEADZONE = 0.45;
const INITIAL_REPEAT_MS = 320;
const HOLD_REPEAT_MS = 130;

/** Normalize a standard Gamepad snapshot into buttons and deadzoned sticks. */
export function mapStandardButtons(pad) {
  const b = pad?.buttons ?? [];
  const ax = pad?.axes ?? [];
  const pressed = (i) => Boolean(b[i]?.pressed || (b[i]?.value ?? 0) > 0.5);
  const dead = (v) => (Math.abs(v || 0) >= DEADZONE ? v : 0);
  const lx = dead(ax[0]);
  const ly = dead(ax[1]);
  const rx = dead(ax[2]);
  const ry = dead(ax[3]);
  const up = pressed(12) || ly < -DEADZONE;
  const down = pressed(13) || ly > DEADZONE;
  const left = pressed(14) || lx < -DEADZONE;
  const right = pressed(15) || lx > DEADZONE;
  return {
    a: pressed(0), b: pressed(1), x: pressed(2), y: pressed(3),
    lb: pressed(4), rb: pressed(5), lt: pressed(6), rt: pressed(7),
    back: pressed(8), start: pressed(9),
    up, down, left, right,
    lx, ly, rx, ry,
  };
}

const R = (c) => c.rect ?? c;
const mid = (r) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
/** Two boxes are on one row when they overlap up and down by at least half of the shorter one. */
export function sameRow(a, b) {
  const overlap = Math.min(a.top + a.height, b.top + b.height) - Math.max(a.top, b.top);
  return overlap >= Math.min(a.height, b.height) * 0.5;
}

/**
 * The stop that `dir` (`up`/`down`/`left`/`right`) moves to from `curRect`, from `candidates: [{ id?, rect }]`, the way a
 * TV menu does it (his note, Dec 23: up and down should go to the very next row, with no skips or jumps):
 * up/down go to the nearest row above or below, then the item in it closest across; left/right stay on the same row
 * and go to the next item along. Returns `null` when nothing is that way (moveFocus then goes on in reading order).
 */
export function pickSpatialTarget(curRect, candidates, dir) {
  if (!candidates?.length) return null;
  if (!curRect) return candidates[0];
  const c = mid(curRect);
  if (dir === "up" || dir === "down") {
    const down = dir === "down";
    const ahead = candidates.filter((x) => { const r = R(x); return !sameRow(r, curRect) && (down ? mid(r).y > c.y + 4 : mid(r).y < c.y - 4); });
    if (!ahead.length) return null;
    // the nearest row: the box whose near edge is closest, and everything on its row
    const edge = (r) => (down ? r.top - (curRect.top + curRect.height) : curRect.top - (r.top + r.height));
    const first = ahead.reduce((a, b) => (edge(R(b)) < edge(R(a)) ? b : a));
    const row = ahead.filter((x) => sameRow(R(x), R(first)));
    // across: overlapping the current box beats any distance; then the closest middles
    const across = (r) => Math.max(0, Math.max(r.left, curRect.left) - Math.min(r.left + r.width, curRect.left + curRect.width)) * 1000 + Math.abs(mid(r).x - c.x);
    return row.reduce((a, b) => (across(R(b)) < across(R(a)) ? b : a));
  }
  const right = dir === "right";
  const along = candidates.filter((x) => { const r = R(x); return sameRow(r, curRect) && (right ? mid(r).x > c.x + 4 : mid(r).x < c.x - 4); });
  if (!along.length) return null;
  const gap = (r) => (right ? r.left - (curRect.left + curRect.width) : curRect.left - (r.left + r.width)) + Math.abs(mid(r).y - c.y) * 0.25;
  return along.reduce((a, b) => (gap(R(b)) < gap(R(a)) ? b : a));
}

/** The older loose pick, kept for games' play screens that lean on it (Garden Givers' scattered spots): any stop that way. */
function pickLoose(curRect, candidates, dir) {
  const c = mid(curRect);
  let best = null, bestScore = Infinity;
  for (const x of candidates) {
    const t = mid(R(x)), dx = t.x - c.x, dy = t.y - c.y;
    const [primary, cross] = dir === "left" ? [-dx, Math.abs(dy)] : dir === "right" ? [dx, Math.abs(dy)] : dir === "up" ? [-dy, Math.abs(dx)] : [dy, Math.abs(dx)];
    if (primary <= 4) continue;
    const score = primary + cross * 2.1;
    if (score < bestScore) { bestScore = score; best = x; }
  }
  return best;
}

/** Every stop in reading order: row by row from the top, left to right in each row. */
export function readingOrder(candidates) {
  return [...candidates].sort((a, b) => {
    const ra = R(a), rb = R(b);
    if (sameRow(ra, rb)) return ra.left - rb.left;
    return mid(ra).y - mid(rb).y;
  });
}

/** The button hints for the bar at the bottom: [{ btn, label }] from what each button would do now (null = nothing). */
export function hintItems({ a, b, x, y, sections } = {}) {
  const out = [];
  if (a) out.push({ btn: "A", label: a });
  if (x) out.push({ btn: "X", label: x });
  if (y) out.push({ btn: "Y", label: y });
  if (b) out.push({ btn: "B", label: b });
  if (sections) out.push({ btn: "LB RB", label: sections });
  return out;
}

/** Which section LB (-1) or RB (+1) goes to from section `cur` of `count` (wraps; -1 = none yet). */
export function stepSection(count, cur, dir) {
  if (!count) return -1;
  if (cur < 0) return dir > 0 ? 0 : count - 1;
  return (cur + dir + count) % count;
}

let inited = false;
let rafId = 0;
let focusedEl = null;
let lastMove = null; // { from, to, dir }: the last step, so the opposite step goes straight back
let gpActive = false; // a controller is being used (set by its input, cleared by a tap or click)
const handlers = []; // [{ fn, passive }]
const prevByPad = new Map();
const holdState = new Map(); // key -> { until }
// A game's own controls are on unless a pop-up is open over it (the loop doesn't call the game's handler then either).
const inGame = () => handlers.some((h) => !h.passive) && !activeModal();

function injectStyle() {
  if (typeof document === "undefined" || document.getElementById("angelio-gp-style")) return;
  const st = document.createElement("style");
  st.id = "angelio-gp-style";
  st.textContent = `
    .gp-focus {
      outline: 3.5px solid #f59e0b !important;
      outline-offset: 2px !important;
      box-shadow: 0 0 0 6px rgba(37, 99, 235, 0.28) !important;
    }
    svg .gp-focus {
      outline: none !important;
      filter: drop-shadow(0 0 4px #f59e0b) drop-shadow(0 0 2px #2563eb) !important;
    }
    [data-gp-tile] { transition: transform .14s ease, box-shadow .14s ease; }
    [data-gp-tile].gp-focus {
      transform: scale(1.05) !important; z-index: 3; position: relative;
      outline: 4px solid #fbbf24 !important; outline-offset: 3px !important;
      box-shadow: 0 0 0 9px rgba(251, 191, 36, 0.32), 0 16px 34px rgba(15, 23, 42, 0.28) !important;
    }
    @media (prefers-reduced-motion: reduce) { [data-gp-tile] { transition: none; } [data-gp-tile].gp-focus { transform: none !important; } }
    html.gp-on body[data-gp-hints] { padding-bottom: 76px; }
    #angelio-gp-hints {
      position: fixed; left: 50%; bottom: max(12px, env(safe-area-inset-bottom)); transform: translateX(-50%);
      z-index: 9999; display: flex; gap: 14px; align-items: center; padding: 8px 16px; border-radius: 999px;
      background: rgba(15, 23, 42, 0.86); color: #fff; box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
      font: 800 14px/1.2 Nunito, system-ui, sans-serif; pointer-events: none; white-space: nowrap; max-width: calc(100vw - 16px); overflow: hidden;
    }
    #angelio-gp-hints[hidden] { display: none; }
    #angelio-gp-hints span.gp-h { display: inline-flex; align-items: center; gap: 6px; }
    #angelio-gp-hints i {
      font-style: normal; display: inline-grid; place-items: center; min-width: 24px; height: 24px; padding: 0 6px; border-radius: 999px;
      font: 900 12px/1 system-ui, sans-serif; color: #fff; background: #64748b;
    }
    #angelio-gp-hints i.gp-A { background: #3fae49; } #angelio-gp-hints i.gp-B { background: #e0453f; }
    #angelio-gp-hints i.gp-X { background: #2f7de1; } #angelio-gp-hints i.gp-Y { background: #e0a800; color: #1f1a2e; }
    #angelio-gp-hints i.gp-LB { border-radius: 7px; }
    #angelio-gp-toast {
      position: fixed; left: 50%; top: max(12px, env(safe-area-inset-top)); transform: translateX(-50%);
      z-index: 10000; padding: 7px 14px; border-radius: 999px; background: #183153; color: #fff;
      border: 2px solid #fbbf24; box-shadow: 0 6px 20px rgba(0, 0, 0, 0.25);
      font: 800 13px/1.2 Nunito, system-ui, sans-serif; pointer-events: none;
    }
  `;
  document.head?.appendChild(st);
}

let toastTimer = 0;
function showToast(msg) {
  if (typeof document === "undefined" || !document.body) return;
  let el = document.getElementById("angelio-gp-toast");
  if (!el) { el = document.createElement("div"); el.id = "angelio-gp-toast"; el.setAttribute("role", "status"); document.body.appendChild(el); }
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 2600);
}

const reducedMotion = () => Boolean(globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
const keyOf = (el) => el?.dataset?.gpId || el?.id || el?.getAttribute?.("href") || "";
const memoryKey = () => `angelio-gp:${location.pathname}${location.hash}`;

function setFocus(el) {
  if (focusedEl && focusedEl !== el) focusedEl.classList?.remove("gp-focus");
  focusedEl = el || null;
  if (focusedEl) {
    focusedEl.classList?.add("gp-focus");
    if (inGame()) focusedEl.scrollIntoView?.({ block: "nearest", inline: "nearest" });
    else {
      // Launcher feel: only scroll when the highlight would be cut off, then glide it to the middle.
      const r = focusedEl.getBoundingClientRect?.();
      const bottomRoom = hintsEl && !hintsEl.hidden ? 84 : 16;
      if (r && (r.top < 12 || r.bottom > innerHeight - bottomRoom || r.left < 0 || r.right > innerWidth)) {
        focusedEl.scrollIntoView?.({ block: "center", inline: "nearest", behavior: reducedMotion() ? "auto" : "smooth" });
      }
      const k = keyOf(focusedEl);
      if (k) try { sessionStorage.setItem(memoryKey(), k); } catch { /* private mode */ }
    }
  }
  updateHints();
}

function activeModal() {
  if (typeof document === "undefined") return null;
  const els = [...document.querySelectorAll('[role="dialog"]:not([hidden]), .modal:not([hidden]), .together-modal:not([hidden]), .lesson-card:not([hidden]), #worlds-modal:not([hidden]), #prize-modal:not([hidden])')];
  // the newest one on top wins: a style pop-up opened from the picker sheet takes the controller, not the sheet under it
  for (let i = els.length - 1; i >= 0; i--) {
    const el = els[i];
    if (el.offsetParent !== null || getComputedStyle(el).position === "fixed") return el;
  }
  return null;
}

const FOCUS_SEL = [
  "button:not(:disabled):not([hidden])",
  "a[href]:not([hidden])",
  '[role="button"]:not([aria-disabled="true"]):not([hidden])',
  'input:not([type="hidden"]):not(:disabled)',
  "select:not(:disabled)",
  ".choice-card:not(:disabled)",
  ".tile:not(:disabled)",
  "[data-gp-tile]",
  ".stage.card.locked", // a locked stage is a stop too (it says what opens it), so up and down never skip over one
  ".card-btn:not(:disabled)",
  ".bead-item",
  "[data-pest]",
  "[data-spot]",
  "[data-pew]",
].join(", ");

function getFocusables() {
  const scope = activeModal() ?? document.body;
  if (!scope) return [];
  const out = [];
  const seen = new Set();
  for (const el of scope.querySelectorAll(FOCUS_SEL)) {
    if (seen.has(el)) continue;
    if (el.closest?.("[hidden], [aria-hidden='true']")) continue;
    const tile = el.parentElement?.closest?.("[data-gp-tile]");
    if (tile && scope.contains(tile)) continue; // a card's own buttons: the card is the one stop
    const r = el.getBoundingClientRect?.();
    if (!r || r.width < 4 || r.height < 4) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === "hidden" || cs.pointerEvents === "none") continue;
    seen.add(el);
    out.push({ el, rect: r });
  }
  return out;
}

const tilePart = (el, attr) => (el?.matches?.("[data-gp-tile]") ? el.querySelector(`[${attr}]`) : null);

export function activateElement(el) {
  if (!el) return false;
  if (el.matches?.("[data-gp-tile]")) {
    const target = tilePart(el, "data-gp-a") ?? el.querySelector("a[href], button:not(:disabled)");
    if (target) return activateElement(target);
  }
  if (el.tagName === "SELECT" && el.options?.length) {
    el.selectedIndex = (el.selectedIndex + 1) % el.options.length;
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }
  if (typeof el.click === "function") el.click();
  else el.dispatchEvent?.(new MouseEvent("click", { bubbles: true, cancelable: true }));
  return true;
}

function findFirst(selectors) {
  const scope = activeModal() ?? document;
  for (const s of selectors) {
    for (const el of scope.querySelectorAll(s)) {
      if (el.disabled || el.closest?.("[hidden]")) continue;
      const r = el.getBoundingClientRect?.();
      if (r && r.width > 0 && r.height > 0) return el;
    }
  }
  return null;
}
function clickFirst(selectors) {
  const el = findFirst(selectors);
  return el ? activateElement(el) : false;
}

const BACK = ["[data-close]", "[data-unlock-close]", "[data-no]", ".modal-close", ".jesse-close", "[data-back]", ".qkey-back", 'a[href="#/menu"]', 'a[href="#/"]', ".back-btn", ".exit-btn",
  // the hub's pages: their home link is "back" (the Games home marks its own with data-gp-no-back)
  '.jt-back:not([data-gp-no-back])', 'a.home[href="/"]:not([data-gp-no-back])', '.section-feather[href="/"]:not([data-gp-no-back])'];
const HEAR = ["[data-read]", "[data-hear]", "[data-say]", ".hear-sound", ".hear-big", ".hear-card", ".tile-say"];
const HINT = ["[data-hint]", ".hint-btn", "[data-find-pair]", "#jesse-hang", "[data-intro-again]"];
const START = ["[data-meet-play]", "[data-check]", "[data-next]", "[data-start]", "[data-go]", "#jesse-open", ".btn.primary"];
const CHOSEN = ['[aria-pressed="true"]', ".picked", '[aria-selected="true"]', '[aria-current="page"]'];

function sections() {
  if (activeModal()) return [];
  return [...document.querySelectorAll("[data-gp-section]")].filter((s) => !s.closest("[hidden]") && s.getBoundingClientRect().height > 0);
}

/** Where the highlight goes when it first shows on a page: where it was last time, then the page's pick, then its main button. */
function preferredStop(items) {
  if (!items.length) return null;
  const modal = activeModal();
  let saved = "";
  if (!modal) try { saved = sessionStorage.getItem(memoryKey()) ?? ""; } catch { /* private mode */ }
  const byKey = saved && items.find((x) => keyOf(x.el) === saved);
  if (byKey) return byKey.el;
  const pick = items.find((x) => x.el.matches("[data-gp-autofocus]"));
  if (pick) return pick.el;
  for (const s of START) { const hit = items.find((x) => x.el.matches(s)); if (hit) return hit.el; }
  if (modal) { // a pop-up: the one already chosen (the character you're wearing), else its first button that isn't ✕
    for (const s of CHOSEN) { const hit = items.find((x) => x.el.matches(s)); if (hit) return hit.el; }
    const notClose = items.find((x) => !BACK.some((b) => x.el.matches(b)));
    return (notClose ?? items[0]).el;
  }
  const inMain = items.find((x) => x.el.closest("main, #app") && !x.el.closest("header, nav"));
  return (inMain ?? items[0]).el;
}

function moveFocus(dir, now) {
  const gate = holdState.get(dir) ?? { until: 0 };
  if (now < gate.until) return;
  gate.until = now + (gate.held ? HOLD_REPEAT_MS : INITIAL_REPEAT_MS);
  gate.held = true;
  holdState.set(dir, gate);

  const items = getFocusables();
  if (!items.length) return;
  if (!focusedEl || !items.some((x) => x.el === focusedEl)) {
    setFocus(inGame() ? items[0].el : preferredStop(items));
    return;
  }
  const curRect = focusedEl.getBoundingClientRect();
  const others = items.filter((x) => x.el !== focusedEl);
  if (inGame()) { // a game's play screen moves as it always has (wrapping at the edges)
    const hit = pickLoose(curRect, others, dir) ?? (dir === "down" || dir === "right" ? items[0] : items[items.length - 1]);
    if (hit?.el) setFocus(hit.el);
    return;
  }
  // straight back the way you came lands where you were (down from a stage, then up, is that same stage)
  const opposite = { up: "down", down: "up", left: "right", right: "left" }[dir];
  let hit = lastMove && lastMove.dir === opposite && lastMove.to === focusedEl ? others.find((x) => x.el === lastMove.from) : null;
  if (hit && !(dir === "up" || dir === "down" ? !sameRow(hit.rect, curRect) : sameRow(hit.rect, curRect))) hit = null;
  hit ??= pickSpatialTarget(curRect, others, dir);
  if (!hit && (dir === "left" || dir === "right")) {
    // the end of a row: on to the next item in reading order (the start of the next row), never a jump across the page
    const order = readingOrder(items);
    const at = order.findIndex((x) => x.el === focusedEl);
    hit = order[at + (dir === "right" ? 1 : -1)] ?? null;
  }
  if (hit?.el) { lastMove = { from: focusedEl, to: hit.el, dir }; setFocus(hit.el); }
}

function clearHold(dir) { holdState.delete(dir); }

function jumpSection(dir, items) {
  const secs = sections();
  if (secs.length < 2) { // no sections: LB/RB step through every button in order
    const i = items.findIndex((x) => x.el === focusedEl);
    const n = dir < 0 ? (Math.max(0, i) - 1 + items.length) % items.length : (Math.max(-1, i) + 1) % items.length;
    setFocus(items[n].el);
    return;
  }
  const cur = focusedEl ? secs.findIndex((s) => s.contains(focusedEl)) : -1;
  for (let step = 0, n = cur; step < secs.length; step++) {
    n = stepSection(secs.length, n, dir);
    const first = items.find((x) => secs[n].contains(x.el));
    if (first) { setFocus(first.el); return; }
  }
}

// Closing a pop-up puts the highlight back on what opened it (the "Change" card under a picker, say), like a TV menu.
// The opener is often redrawn while the pop-up is up, so it is found again by its data-* attributes.
let modalSeen = null;
const returnTo = []; // [{ modal, el, loc }]
const attrSel = (e) => [...(e?.attributes ?? [])].filter((a) => a.name.startsWith("data-") && !a.name.startsWith("data-gp-label"))
  .map((a) => `[${a.name}="${String(a.value).replace(/["\\]/g, "\\$&")}"]`).join("");
function locatorOf(el) {
  const self = attrSel(el);
  if (!self) return null;
  let anc = el.parentElement;
  for (let n = 0; anc && n < 6; n++, anc = anc.parentElement) { const a = attrSel(anc); if (a) return { self, anc: a }; }
  return { self, anc: "" };
}
const gone = (m) => !m.isConnected || Boolean(m.closest?.("[hidden]"));
function trackModal() {
  const m = activeModal();
  if (m === modalSeen) return;
  let back = null;
  while (returnTo.length && gone(returnTo[returnTo.length - 1].modal)) back = returnTo.pop();
  // (only when a pop-up opened: closing the picker grid over the Play together sheet shows that sheet again, and what was highlighted is gone)
  if (!back && m && focusedEl && !m.contains(focusedEl) && !returnTo.some((r) => r.modal === m)) returnTo.push({ modal: m, el: focusedEl, loc: locatorOf(focusedEl) });
  modalSeen = m;
  if (!back || !gpActive) return;
  const scope = m ?? document;
  const stops = getFocusables().map((x) => x.el);
  let el = back.el?.isConnected && stops.includes(back.el) ? back.el : null;
  if (!el && back.loc) el = stops.find((c) => c.matches(back.loc.self) && (!back.loc.anc || c.closest(back.loc.anc)) && scope.contains(c)) ?? null;
  if (el) setFocus(el);
}

function handleUniversal(cur, prev, now) {
  trackModal();
  const items = getFocusables();
  if (focusedEl && !items.some((x) => x.el === focusedEl)) setFocus(null);
  // A menu just appeared (or the page changed) while the controller is in use: show where you are.
  if (gpActive && !focusedEl && !inGame() && items.length) setFocus(preferredStop(items));

  for (const d of ["up", "down", "left", "right"]) {
    if (cur[d]) moveFocus(d, now);
    else clearHold(d);
  }
  if (cur.lb && !prev.lb && items.length) jumpSection(-1, items);
  if (cur.rb && !prev.rb && items.length) jumpSection(1, items);
  if (cur.a && !prev.a) {
    if (!focusedEl || !items.some((x) => x.el === focusedEl)) {
      // In a menu the first A only shows the highlight; games keep their old quick start.
      if (!inGame()) { const p = preferredStop(items); if (p) setFocus(p); }
      else if (items[0]) { setFocus(items[0].el); activateElement(items[0].el); }
    } else activateElement(focusedEl);
  }
  if (cur.b && !prev.b && !clickFirst(BACK)) {
    // a pop-up with no ✕ (the "Looks good!" peek, Play together): B taps its dark backdrop, which closes it like a tap outside
    const m = activeModal(), bd = m?.parentElement;
    if (bd && bd !== document.body && getComputedStyle(bd).position === "fixed") activateElement(bd);
  }
  if (cur.x && !prev.x) { const own = tilePart(focusedEl, "data-gp-x"); if (own) activateElement(own); else clickFirst(HEAR); }
  if (cur.y && !prev.y) { const own = tilePart(focusedEl, "data-gp-y"); if (own) activateElement(own); else clickFirst(HINT); }
  if (cur.start && !prev.start) clickFirst(START);
}

// The hint bar (pages with <body data-gp-hints>): what A, X, Y, B and LB/RB do right now.
let hintsEl = null;
let hintsHtml = "";
function hintLabelA(el) {
  if (!el) return null;
  const own = el.dataset?.gpALabel;
  if (own) return own;
  if (el.tagName === "SELECT") return "Change";
  if (el.tagName === "INPUT") return "Choose";
  if (el.tagName === "A") return "Open";
  return "Select";
}
function updateHints() {
  if (typeof document === "undefined") return;
  const want = gpActive && !inGame() && document.body?.hasAttribute("data-gp-hints") && anyConnected();
  document.documentElement.classList.toggle("gp-on", Boolean(gpActive && (tv || anyConnected())));
  if (!want) { if (hintsEl) hintsEl.hidden = true; return; }
  if (!hintsEl) {
    hintsEl = document.createElement("div");
    hintsEl.id = "angelio-gp-hints";
    hintsEl.setAttribute("aria-hidden", "true");
    document.body.appendChild(hintsEl);
  }
  const ownX = tilePart(focusedEl, "data-gp-x");
  const ownY = tilePart(focusedEl, "data-gp-y");
  const items = hintItems({
    a: hintLabelA(focusedEl),
    x: ownX ? ownX.dataset.gpLabel || "Hear" : findFirst(HEAR) ? "Hear" : null,
    y: ownY ? ownY.dataset.gpLabel || "More" : findFirst(HINT) ? "Hint" : null,
    b: findFirst(BACK) ? "Back" : null,
    sections: sections().length >= 2 ? "Jump" : null,
  });
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const html = items.map((h) => `<span class="gp-h">${h.btn.split(" ").map((b) => `<i class="gp-${b}">${b}</i>`).join("")} ${esc(h.label)}</span>`).join("");
  if (html !== hintsHtml) { hintsEl.innerHTML = html; hintsHtml = html; }
  hintsEl.hidden = !html;
}

function anyConnected() {
  const list = globalThis.navigator?.getGamepads?.() ?? [];
  for (const p of list) if (p?.connected) return true;
  return false;
}

const anyInput = (m) => m.a || m.b || m.x || m.y || m.lb || m.rb || m.lt || m.rt || m.back || m.start || m.up || m.down || m.left || m.right;

let lastTick = 0;
let lastHints = 0;
function loop(now) {
  rafId = 0;
  const dt = lastTick ? Math.min(0.1, (now - lastTick) / 1000) : 0.016;
  lastTick = now;
  const pads = navigator.getGamepads?.() ?? [];
  let connected = 0;
  const modalOpen = Boolean(activeModal());
  const top = !modalOpen && handlers.length ? handlers[handlers.length - 1].fn : null;

  for (let i = 0; i < pads.length; i++) {
    const pad = pads[i];
    if (!pad?.connected) continue;
    connected++;
    const cur = mapStandardButtons(pad);
    // A controller that just showed up: the press that woke it isn't a click (Chrome only shows a pad after a press).
    const fresh = !prevByPad.has(i);
    const prev = fresh ? cur : prevByPad.get(i);
    if (fresh || anyInput(cur)) {
      if (!gpActive) { gpActive = true; updateHints(); }
    }
    let consumed = false;
    if (top) {
      try { consumed = Boolean(top(cur, prev, dt, i)); } catch { consumed = false; }
    }
    if (!consumed && i === 0) handleUniversal(cur, prev, now);
    prevByPad.set(i, cur);
  }

  if (now - lastHints > 400) { lastHints = now; updateHints(); }
  if (connected > 0) rafId = requestAnimationFrame(loop);
  else { lastTick = 0; gpActive = false; updateHints(); }
}

function ensureRunning() {
  if (!rafId && anyConnected()) rafId = requestAnimationFrame(loop);
}

/**
 * Register an active game-specific controller handler: fn(cur, prev, dt, padIndex) returns true when it used the input.
 * Returns an unregister() cleanup function. { passive: true } = a handler that only takes a few buttons (menus stay launcher-style).
 */
export function registerGamepadHandler(fn, { passive = false } = {}) {
  if (typeof window === "undefined" || typeof fn !== "function") return () => {};
  initGamepad();
  const h = { fn, passive };
  handlers.push(h);
  ensureRunning();
  updateHints();
  return () => {
    const idx = handlers.lastIndexOf(h);
    if (idx >= 0) handlers.splice(idx, 1);
    updateHints();
  };
}

// ───────── a TV remote (Fire TV first, Dec 26, 2026) ─────────
// A remote is a very small controller: its arrows, OK and Back arrive as keys, and work menus just as the D-pad, A and B do. Only on a TV
// (or with ?tv=1, to try it on a computer), so a keyboard anywhere else works as before. A game's own keys win: it calls preventDefault.
/** Is this a TV? Fire TV's browsers name their model (AFT…), or are a Silk with no touch screen (asking for a computer's page); ?tv=1 turns it
 *  on by hand and ?tv=0 off. The 3D (workshop/three/core.js, `onTv`) has the same rule. */
export function isTv(ua = "", search = "", touch = 1) {
  const by = /[?&]tv=([01])/.exec(search); if (by) return by[1] === "1";
  return /\bAFT[A-Z0-9]+\b|SMART-TV|SmartTV|Tizen.*TV|Web0S|BRAVIA|CrKey|Google ?TV|Android TV|AngelioTV/.test(ua) || (/\bSilk\//.test(ua) && !touch);
}
/** Which controller button a remote's key is: up, down, left, right, a (OK) or b (Back: 4 on older Fire TVs, 27 on newer ones), or null. */
export function remoteButton(e) {
  return { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", Enter: "a", Escape: "b", GoBack: "b", BrowserBack: "b" }[e?.key]
    ?? { 38: "up", 40: "down", 37: "left", 39: "right", 13: "a", 4: "b", 27: "b" }[e?.keyCode] ?? null;
}
/** The TV's Home button only hides the page, and its voice and music would play on under the TV's own menu: they stop here, and the music waits. */
export function quietWhenHidden(win = window) {
  const doc = win.document, sounds = new Set(), clips = new Set(), held = new Set(), play = win.HTMLMediaElement?.prototype.play;
  for (const name of ["AudioContext", "webkitAudioContext"]) { const A = win[name]; if (A) win[name] = class extends A { constructor(...a) { super(...a); sounds.add(this); } }; }
  if (play) win.HTMLMediaElement.prototype.play = function (...a) { clips.add(this); return play.apply(this, a); };
  doc.addEventListener("visibilitychange", () => {
    if (doc.hidden) { for (const s of sounds) if (s.state === "running") { held.add(s); s.suspend(); } for (const c of clips) if (!c.paused) c.pause(); clips.clear(); }
    else { for (const s of held) if (s.state !== "closed") s.resume(); held.clear(); }
  });
}
let tv = false;
export const onTv = () => tv;
function wireRemote() {
  let kept = ""; try { if (/[?&]tv=[01]/.test(location.search)) sessionStorage.setItem("angelio-tv", location.search.match(/tv=[01]/)[0]); kept = sessionStorage.getItem("angelio-tv") ?? ""; } catch { /* private mode */ }
  tv = isTv(navigator.userAgent, kept ? `?${kept}` : location.search, navigator.maxTouchPoints ?? 1); if (!tv) return;
  quietWhenHidden();
  const onKey = (e) => {
    const b = remoteButton(e); if (!b || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    const typing = e.target?.matches?.("input:not([type=range]):not([type=checkbox]):not([type=radio]), textarea");
    if (typing && b !== "up" && b !== "down") return;                    // the letters and the text cursor stay the text box's
    const own = document.activeElement; if (b === "a" && !focusedEl && own && own !== document.body) { return; }   // a page with its own highlight: OK presses that
    e.preventDefault(); if (typing) e.target.blur();
    gpActive = true;
    if (b === "b" && !activeModal() && !findFirst(BACK)) { history.back(); return; }
    if (b === "a" && e.repeat) return;                                   // holding OK is one press
    if (b !== "a" && b !== "b") clearHold(b);
    handleUniversal({ [b]: true }, {}, performance.now()); updateHints();
  };
  // Always the last to hear a key, so a page's or game's own keys come first (they say so with preventDefault).
  window.addEventListener("keydown", () => { window.removeEventListener("keydown", onKey); window.addEventListener("keydown", onKey); }, true);
}

/** Initialize global Gamepad API polling and universal menu/game controls. Idempotent & Node-safe. */
export function initGamepad() {
  if (inited || typeof window === "undefined" || typeof navigator === "undefined") return;
  inited = true;
  injectStyle();
  wireRemote();
  if (!navigator.getGamepads) return;
  window.addEventListener("pointerdown", () => { gpActive = false; setFocus(null); }, { passive: true });
  window.addEventListener("gamepadconnected", (e) => {
    showToast(`🎮 ${e.gamepad?.id ? "Controller connected" : "Controller ready"}`);
    ensureRunning();
  });
  window.addEventListener("gamepaddisconnected", (e) => {
    prevByPad.delete(e.gamepad?.index);
    if (!anyConnected()) { gpActive = false; setFocus(null); }
  });
  ensureRunning();
}
