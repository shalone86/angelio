// The Jesse Tree's pointing hand, for a child's first time: a big 👆 like the Meet lessons' (kit/point.js), but it
// points into the 3D scene, so it follows a spot on the screen instead of a button. First at the box under the tree
// ("tap it to open"), then, with the ornament held up, it glides from the ornament to a spot on the tree and taps
// there ("put it here"). It waits until nothing is talking or playing and the child has been still for a few
// seconds; any touch hides it, and it comes back after the next quiet spell. It says nothing.
// jesse-view.js starts it while no ornament has been hung yet, and stops it after the first one is hung.
//
//   const hand = jesseGuide(ui.stage, () => ({ to: {x, y} }) or ({ from: {x, y}, to: {x, y} }) or null);
//   hand.stop();

/** Quiet milliseconds (nothing talking, nothing playing, no touch) before the hand comes. */
export const WAIT_MS = 3000;
/** How far the hand reaches below its fingertip, in px: nearer the bottom of the stage than this, it points down. */
export const HAND_PX = 64;

const CSS = `.jg-hand{position:absolute;z-index:4;left:0;top:0;width:0;height:0;pointer-events:none;animation:jgIn .3s ease-out}
.jg-hand[hidden]{display:none}
.jg-hand.glide{transition:left .9s cubic-bezier(.4,0,.2,1),top .9s cubic-bezier(.4,0,.2,1)}
.jg-finger{position:absolute;left:-.36em;top:-.12em;font-size:3.4rem;line-height:1;filter:drop-shadow(0 4px 3px rgb(0 0 0/.35));--d:-9px;animation:jgPress 1.6s ease-in-out infinite}
.jg-hand.down .jg-finger{top:-.92em;--d:9px}
.jg-ripple{position:absolute;left:-28px;top:-28px;width:56px;height:56px;border-radius:50%;border:5px solid #fff;box-shadow:0 0 10px #ffd45c,inset 0 0 8px #ffd45c;opacity:0;animation:jgRipple 1.6s ease-out infinite}
.jg-hand.moving .jg-finger,.jg-hand.moving .jg-ripple{animation:none}
@keyframes jgIn{from{opacity:0}}
@keyframes jgPress{0%,30%,100%{transform:none}45%{transform:translateY(var(--d)) scale(.9)}62%{transform:none}}
@keyframes jgRipple{0%,44%{opacity:0;transform:scale(.3)}48%{opacity:.95;transform:scale(.35)}100%{opacity:0;transform:scale(1.5)}}
@media (prefers-reduced-motion:reduce){.jg-hand,.jg-finger{animation:none}.jg-hand.glide{transition:none}.jg-ripple{animation:none;opacity:.8;transform:none}}`;

/**
 * Point into `stage` (a positioned box) at where(): null for nothing right now, { to } to tap a spot, or { from, to }
 * to show a move (it glides from `from` to `to`, then taps). Points are in stage px. Returns { stop(), get shown() }.
 * (win and wait are for tests.)
 */
export function jesseGuide(stage, where, { wait = WAIT_MS, win = globalThis.window } = {}) {
  const doc = win?.document;
  if (!doc?.createElement || !stage?.append) return { stop() {}, get shown() { return null; } };
  if (!doc.getElementById?.("jg-hand-css") && doc.head) {
    const s = doc.createElement("style");
    s.id = "jg-hand-css";
    s.textContent = CSS;
    doc.head.append(s);
  }
  const el = doc.createElement("div");
  el.className = "jg-hand";
  el.hidden = true;
  el.setAttribute?.("aria-hidden", "true");
  el.innerHTML = `<span class="jg-ripple"></span><span class="jg-finger">👆</span>`;
  stage.append(el);
  const finger = el.querySelector?.(".jg-finger");
  const reduced = () => !!win.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const cls = (name, on) => el.classList?.toggle(name, on);

  let readyAt = Date.now() + wait, shown = null, leg = 0, legT = 0, tick = 0, stopped = false;
  const put = (p) => {
    const down = p.y + HAND_PX > (stage.clientHeight || 0);
    el.style.left = `${Math.round(p.x)}px`;
    el.style.top = `${Math.round(p.y)}px`;
    cls("down", down);
    if (finger) finger.textContent = down ? "👇" : "👆";
  };
  const hide = () => { el.hidden = true; shown = null; cls("glide", false); cls("moving", false); };
  const rest = () => { hide(); readyAt = Date.now() + wait; };

  // a move ({from, to}) loops: start on the ornament, glide to the tree, tap there a while, start again
  const LEG = { start: 500, glide: 950, tap: 1800 };
  function step() {
    if (stopped) return;
    const w = (stage.clientWidth || 0) > 0 ? where() : null;
    if (!w) { if (shown) rest(); else readyAt = Math.max(readyAt, Date.now() + Math.min(wait, 1000)); return; }
    if (!shown) {
      if (Date.now() < readyAt) return;
      shown = w.from ? "move" : "tap"; leg = 0; legT = Date.now();
      put(w.from && !reduced() ? w.from : w.to);
      el.hidden = false;
      if (w.from && !reduced()) cls("moving", true);
      return;
    }
    if (shown === "tap" || !w.from || reduced()) { if (!w.from) shown = "tap"; put(w.to); return; }
    const t = Date.now() - legT;
    if (leg === 0) { put(w.from); if (t > LEG.start) { leg = 1; legT = Date.now(); cls("glide", true); put(w.to); } }
    else if (leg === 1) { if (t > LEG.glide) { leg = 2; legT = Date.now(); cls("glide", false); cls("moving", false); } }
    else { put(w.to); if (t > LEG.tap) { leg = 0; legT = Date.now(); cls("moving", true); } }
  }
  const touch = () => rest();
  doc.addEventListener?.("pointerdown", touch, true);
  doc.addEventListener?.("keydown", touch, true);
  tick = win.setInterval(step, 100);
  return {
    stop() {
      if (stopped) return;
      stopped = true;
      win.clearInterval(tick);
      doc.removeEventListener?.("pointerdown", touch, true);
      doc.removeEventListener?.("keydown", touch, true);
      el.remove?.();
    },
    get shown() { return shown; },
    el,
  };
}
