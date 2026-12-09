// Universal Gamepad API controller support across all Angelio games & hub pages.
// Zero dependencies and Node-safe: pure spatial navigation + W3C standard mapping helpers
// can be imported in Node tests; runtime polling runs only when a controller is connected.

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

/**
 * Pick the best directional focus target from `candidates: [{ id?, rect }]`.
 * Prefers elements strictly in the requested direction (`up`/`down`/`left`/`right`) with small
 * perpendicular offset; returns `null` if nothing lies in that half-plane (caller can wrap).
 */
export function pickSpatialTarget(curRect, candidates, dir) {
  if (!candidates?.length) return null;
  if (!curRect) return candidates[0];
  const cx = curRect.left + curRect.width / 2;
  const cy = curRect.top + curRect.height / 2;
  let best = null;
  let bestScore = Infinity;
  for (const c of candidates) {
    const r = c.rect ?? c;
    const tx = r.left + r.width / 2;
    const ty = r.top + r.height / 2;
    const dx = tx - cx;
    const dy = ty - cy;
    let primary = 0;
    let cross = 0;
    if (dir === "left") { primary = -dx; cross = Math.abs(dy); }
    else if (dir === "right") { primary = dx; cross = Math.abs(dy); }
    else if (dir === "up") { primary = -dy; cross = Math.abs(dx); }
    else if (dir === "down") { primary = dy; cross = Math.abs(dx); }
    if (primary <= 4) continue;
    const score = primary + cross * 2.1;
    if (score < bestScore) { bestScore = score; best = c; }
  }
  return best;
}

let inited = false;
let rafId = 0;
let focusedEl = null;
const handlers = [];
const prevByPad = new Map();
const holdState = new Map(); // key -> { until }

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

function setFocus(el) {
  if (focusedEl && focusedEl !== el) focusedEl.classList?.remove("gp-focus");
  focusedEl = el || null;
  if (focusedEl) {
    focusedEl.classList?.add("gp-focus");
    focusedEl.scrollIntoView?.({ block: "nearest", inline: "nearest" });
  }
}

function activeModal() {
  if (typeof document === "undefined") return null;
  const els = [...document.querySelectorAll('[role="dialog"]:not([hidden]), .modal:not([hidden]), .together-modal:not([hidden]), .lesson-card:not([hidden]), #worlds-modal:not([hidden]), #prize-modal:not([hidden])')];
  return els.find((el) => el.offsetParent !== null || getComputedStyle(el).position === "fixed") ?? null;
}

const FOCUS_SEL = [
  "button:not(:disabled):not([hidden])",
  "a[href]:not([hidden])",
  '[role="button"]:not([aria-disabled="true"]):not([hidden])',
  'input:not([type="hidden"]):not(:disabled)',
  "select:not(:disabled)",
  ".choice-card:not(:disabled)",
  ".tile:not(:disabled)",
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
    const r = el.getBoundingClientRect?.();
    if (!r || r.width < 4 || r.height < 4) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === "hidden" || cs.pointerEvents === "none") continue;
    seen.add(el);
    out.push({ el, rect: r });
  }
  return out;
}

export function activateElement(el) {
  if (!el) return false;
  if (el.tagName === "SELECT" && el.options?.length) {
    el.selectedIndex = (el.selectedIndex + 1) % el.options.length;
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }
  if (typeof el.click === "function") el.click();
  else el.dispatchEvent?.(new MouseEvent("click", { bubbles: true, cancelable: true }));
  return true;
}

function clickFirst(selectors) {
  const scope = activeModal() ?? document;
  for (const s of selectors) {
    for (const el of scope.querySelectorAll(s)) {
      if (el.disabled || el.closest?.("[hidden]")) continue;
      const r = el.getBoundingClientRect?.();
      if (r && r.width > 0 && r.height > 0) return activateElement(el);
    }
  }
  return false;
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
    setFocus(items[0].el);
    return;
  }
  const curRect = focusedEl.getBoundingClientRect();
  let hit = pickSpatialTarget(curRect, items, dir);
  if (!hit) {
    // Wrap gracefully along the directional edge when at a boundary
    if (dir === "down" || dir === "right") hit = items[0];
    else hit = items[items.length - 1];
  }
  if (hit?.el) setFocus(hit.el);
}

function clearHold(dir) { holdState.delete(dir); }

function handleUniversal(cur, prev, now) {
  const items = getFocusables();
  if (focusedEl && !items.some((x) => x.el === focusedEl)) setFocus(null);

  for (const d of ["up", "down", "left", "right"]) {
    if (cur[d]) moveFocus(d, now);
    else clearHold(d);
  }
  if (cur.lb && !prev.lb && items.length) {
    const i = Math.max(0, items.findIndex((x) => x.el === focusedEl));
    setFocus(items[(i - 1 + items.length) % items.length].el);
  }
  if (cur.rb && !prev.rb && items.length) {
    const i = Math.max(-1, items.findIndex((x) => x.el === focusedEl));
    setFocus(items[(i + 1) % items.length].el);
  }
  if (cur.a && !prev.a) {
    if (!focusedEl || !items.some((x) => x.el === focusedEl)) {
      if (items[0]) { setFocus(items[0].el); activateElement(items[0].el); }
    } else activateElement(focusedEl);
  }
  if (cur.b && !prev.b) {
    clickFirst(["[data-close]", ".modal-close", ".jesse-close", "[data-back]", ".qkey-back", 'a[href="#/menu"]', 'a[href="#/"]', ".back-btn", ".exit-btn"]);
  }
  if (cur.x && !prev.x) {
    clickFirst(["[data-read]", "[data-hear]", "[data-say]", ".hear-sound", ".hear-big", ".hear-card", ".tile-say"]);
  }
  if (cur.y && !prev.y) {
    clickFirst(["[data-hint]", ".hint-btn", "[data-find-pair]", "#jesse-hang", "[data-intro-again]"]);
  }
  if (cur.start && !prev.start) {
    clickFirst(["[data-meet-play]", "[data-check]", "[data-next]", "[data-start]", "#jesse-open", ".btn.primary"]);
  }
}

function anyConnected() {
  const list = navigator.getGamepads?.() ?? [];
  for (const p of list) if (p?.connected) return true;
  return false;
}

let lastTick = 0;
function loop(now) {
  rafId = 0;
  const dt = lastTick ? Math.min(0.1, (now - lastTick) / 1000) : 0.016;
  lastTick = now;
  const pads = navigator.getGamepads?.() ?? [];
  let connected = 0;
  const modalOpen = Boolean(activeModal());
  const topHandler = !modalOpen && handlers.length ? handlers[handlers.length - 1] : null;

  for (let i = 0; i < pads.length; i++) {
    const pad = pads[i];
    if (!pad?.connected) continue;
    connected++;
    const cur = mapStandardButtons(pad);
    const prev = prevByPad.get(i) ?? mapStandardButtons(null);
    let consumed = false;
    if (topHandler) {
      try { consumed = Boolean(topHandler(cur, prev, dt, i)); } catch { consumed = false; }
    }
    if (!consumed && i === 0) handleUniversal(cur, prev, now);
    prevByPad.set(i, cur);
  }

  if (connected > 0) rafId = requestAnimationFrame(loop);
  else lastTick = 0;
}

function ensureRunning() {
  if (!rafId && anyConnected()) rafId = requestAnimationFrame(loop);
}

/** Register an active game-specific controller handler. Returns an unregister() cleanup function. */
export function registerGamepadHandler(fn) {
  if (typeof window === "undefined" || typeof fn !== "function") return () => {};
  initGamepad();
  handlers.push(fn);
  ensureRunning();
  return () => {
    const idx = handlers.lastIndexOf(fn);
    if (idx >= 0) handlers.splice(idx, 1);
  };
}

/** Initialize global Gamepad API polling and universal menu/game controls. Idempotent & Node-safe. */
export function initGamepad() {
  if (inited || typeof window === "undefined" || !navigator?.getGamepads) return;
  inited = true;
  injectStyle();
  window.addEventListener("pointerdown", () => setFocus(null), { passive: true });
  window.addEventListener("gamepadconnected", (e) => {
    showToast(`🎮 ${e.gamepad?.id ? "Controller connected" : "Controller ready"}`);
    ensureRunning();
  });
  window.addEventListener("gamepaddisconnected", (e) => {
    prevByPad.delete(e.gamepad?.index);
    if (!anyConnected()) setFocus(null);
  });
  ensureRunning();
}
