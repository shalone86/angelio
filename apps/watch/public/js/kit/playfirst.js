// "Play first": the start screen of an arcade game. One tap, nothing to read, then you're playing.
//
//   1. A big ▶ Play button at the top starts the right stage: a new kid gets the first, a returning kid the next one not
//      finished yet (or the one played last when they're all done). `nextStage` picks it; `playButton` draws it.
//   2. Teach by doing: on a kid's first rounds a pointing hand shows each new idea at the moment it first matters, with one
//      spoken line (`createCoach`: tip(id, line, where) … done(id)). Which tips were seen is saved per kid by the game.
//   3. Everything else sits under Play, smaller: `moreSection` (a collapsed "More stages ▾"), `howToButton` (a small ❓ that opens
//      the game's existing "How it works" card).
//
// Candle Rack is the first game on it (apps/candles/public/js/app.js); Usher, Porter, Garden, Procession and Match can follow.
//
//   const stage = nextStage(STAGES, { open: (i) => isOpen(i, starsOf), done: (st) => starsOf(st) >= 2, last: S.settings().lastStage });
//   app.innerHTML = `${playButton({ href: `#/play/${stage.id}`, sub: stage.name })} ${howToButton()} ${moreSection({ title: "More stages", html })}`;

import { pointTo } from "./point.js";

/**
 * Which stage the big Play button starts. stages: [{ id }] in order. open(i): is stage i open? done(stage): finished?
 * last: the id played last. A new kid (nothing finished) gets the first stage; otherwise the first open stage that isn't
 * finished; when every open stage is finished, the one played last (the first if there's none).
 */
export function nextStage(stages, { open = () => true, done = () => false, last = null } = {}) {
  const todo = stages.find((st, i) => open(i) && !done(st));
  if (todo) return todo;
  const i = stages.findIndex((st) => st.id === last);
  return (i >= 0 && open(i) ? stages[i] : null) ?? stages[0];
}

const CSS = `.pf-play{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;width:min(100%,520px);min-height:96px;margin:10px auto 8px;padding:12px 18px;border-radius:28px;
 text-decoration:none;color:var(--accent-ink,#fff);background:linear-gradient(var(--accent,#ff8a00),var(--accent-strong,#d96a00));box-shadow:0 6px 0 var(--accent-strong,#d96a00),0 10px 18px rgb(0 0 0/.18);
 animation:pfPulse 2.4s ease-in-out infinite;transition:transform .08s}
.pf-play:active{transform:translateY(4px);box-shadow:0 2px 0 var(--accent-strong,#d96a00)}
.pf-go{font:800 clamp(2rem,9vw,2.8rem)/1.05 var(--font-display,inherit);letter-spacing:.02em}
.pf-sub{font-weight:800;font-size:1rem;opacity:.92}
.pf-row{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px;margin:4px 0 10px}
.pf-how{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:6px 14px;border-radius:999px;font:inherit;font-weight:800;font-size:.92rem;cursor:pointer;
 background:var(--surface,#fff);color:var(--text,#222);border:1.5px solid var(--border,#ddd);box-shadow:0 2px 0 var(--border,#ddd)}
.pf-how:active{transform:translateY(1px)}
.pf-more{margin:6px 0 10px;border-radius:16px;border:1.5px solid var(--border,#ddd);background:var(--surface,#fff)}
.pf-more>summary{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:48px;padding:8px 14px;font-weight:800;cursor:pointer;list-style:none}
.pf-more>summary::-webkit-details-marker{display:none}
.pf-more>summary::after{content:"▾";font-size:1.1rem;transition:transform .15s}
.pf-more[open]>summary::after{transform:rotate(180deg)}
.pf-more>.pf-body{padding:0 10px 10px}
@keyframes pfPulse{50%{transform:scale(1.025)}}
@media (prefers-reduced-motion:reduce){.pf-play{animation:none}.pf-more>summary::after{transition:none}}`;

/** Add the start-screen styles once (every helper below does it). */
export function style(doc = typeof document !== "undefined" ? document : null) {
  if (!doc?.head || doc.getElementById("pf-css")) return;
  const s = doc.createElement("style");
  s.id = "pf-css";
  s.textContent = CSS;
  doc.head.append(s);
}

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/** The big Play button (HTML): a link to `href`, "▶ Play" large and the stage's name small under it. */
export function playButton({ href, label = "Play", sub = "" } = {}) {
  style();
  return `<a class="pf-play" href="${esc(href)}" data-play aria-label="${esc(sub ? `${label}, ${sub}` : label)}"><span class="pf-go">▶ ${esc(label)}</span>${sub ? `<small class="pf-sub">${esc(sub)}</small>` : ""}</a>`;
}

/** The small ❓ "How to play" button (HTML); wire it with `wireHowTo`. */
export function howToButton(label = "How to play") {
  style();
  return `<button type="button" class="pf-how" data-how>❓ ${esc(label)}</button>`;
}
export function wireHowTo(root, onTap) { root.querySelector("[data-how]")?.addEventListener("click", onTap); }

/** A collapsed section under Play, e.g. "More stages ▾" (HTML; `open` starts it open). */
export function moreSection({ title, html, open = false } = {}) {
  style();
  return `<details class="pf-more"${open ? " open" : ""}><summary>${esc(title)}</summary><div class="pf-body">${html}</div></details>`;
}

/** Something the pointing hand can aim at: a spot on the screen, given by `at()` ({ x, y } or null), about `size` px wide. */
export function spotEl(at, size = 70) {
  const rect = () => { const p = at(); const s = size; return p ? { left: p.x - s / 2, top: p.y - s / 2, width: s, height: s, right: p.x + s / 2, bottom: p.y + s / 2 } : { left: 0, top: 0, width: 0, height: 0, right: 0, bottom: 0 }; };
  return { isConnected: true, getBoundingClientRect: rect, contains: () => true };
}

/**
 * The first-round coach. `seen()` gives the saved list of tip ids, `save(list)` stores it (per kid, in the game's own
 * save), `say(line)` speaks it. tip(id, line, at) says the line and points the hand at `at()` ({x, y}, or null while it
 * isn't known yet) until done(id) is called; it does nothing for a tip already seen, and only one tip shows at a time.
 * done(id) also marks it seen. stop() ends the hand (call it when the round ends). Returns { tip, done, stop, seen, get active }.
 * (`hand` replaces the pointing hand, for tests.)
 */
export function createCoach({ seen, save, say, wait = 700, hand = (next, opts) => pointTo(next, opts) } = {}) {
  let active = null, handle = null;
  const has = (id) => (seen() ?? []).includes(id);
  const end = () => { handle?.stop(); handle = null; active = null; };
  return {
    tip(id, line, at) {
      if (has(id) || active) return false;
      active = id;
      say?.(line);
      if (at) handle = hand(() => spotEl(at), { wait });
      return true;
    },
    done(id) {
      if (active !== id && has(id)) return false;
      if (active === id) end();
      if (!has(id)) save([...(seen() ?? []), id]);
      return true;
    },
    stop: end,
    seen: has,
    get active() { return active; },
  };
}
