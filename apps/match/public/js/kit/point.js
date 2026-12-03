// The pointing hand: a big 👆 that shows a kid what to tap next. It's for the Meet lessons (the first lesson of a
// new idea), where a child who can't read yet may not know what to touch: the explore cards, a picture to hear,
// the trade button, the glowing key, then Start.
//
// It's gentle: it waits until the voice is done and the kid has been still for a few seconds, then glides to the
// thing and taps the air over it. Any tap or key hides it, and it comes back after the next quiet spell, pointing at
// whatever is next. It says nothing (no new lines to record) and never points at an answer: the lesson decides
// what next() returns. Garden Givers has its own hand for its game (apps/garden/public/js/guide.js).
//
//   const hand = pointTo(() => grid.querySelector(".card:not(.seen)") ?? grid.querySelector("[data-start]"), { host: grid });
//   hand.stop(); // when the lesson moves on (it also stops by itself once host leaves the page)

import { whenQuiet } from "./tts.js";

/** Quiet seconds (after the voice) before the hand comes. */
export const WAIT_MS = 3000;
/** How far the hand reaches from its fingertip, in px: closer than this to the bottom of the screen, it points down from above. */
export const HAND_PX = 64;

/**
 * Where the fingertip goes for a target's box (a DOMRect) on a screen vh px tall: on the target, a little below its
 * middle so the hand hangs underneath; or, with no room under it (a button at the bottom), a little above its middle
 * with the hand coming down from above (👇).
 */
export function handSpot(r, vh) {
  const x = Math.round(r.left + r.width / 2);
  const down = r.top + r.height * 0.6 + HAND_PX > vh;
  return { x, y: Math.round(r.top + r.height * (down ? 0.4 : 0.6)), down };
}

/** Is this something the hand can point at: on the page, with a size, not switched off? */
export const pointable = (t) => !!t && t.isConnected !== false && !t.disabled && (() => { const r = t.getBoundingClientRect(); return r.width > 0 && r.height > 0; })();

const CSS = `.pt-hand{position:fixed;z-index:60;width:0;height:0;pointer-events:none;animation:ptIn .3s ease-out}
.pt-hand[hidden]{display:none}
.pt-hand.glide{transition:left .7s cubic-bezier(.4,0,.2,1),top .7s cubic-bezier(.4,0,.2,1)}
.pt-finger{position:absolute;left:-.36em;top:-.12em;font-size:3.4rem;line-height:1;filter:drop-shadow(0 4px 3px rgb(0 0 0/.35));--d:-9px;animation:ptPress 1.6s ease-in-out infinite}
.pt-hand.down .pt-finger{top:-.92em;--d:9px}
.pt-ripple{position:absolute;left:-28px;top:-28px;width:56px;height:56px;border-radius:50%;border:5px solid #fff;box-shadow:0 0 10px #ffd45c,inset 0 0 8px #ffd45c;opacity:0;animation:ptRipple 1.6s ease-out infinite}
@keyframes ptIn{from{opacity:0}}
@keyframes ptPress{0%,30%,100%{transform:none}45%{transform:translateY(var(--d)) scale(.9)}62%{transform:none}}
@keyframes ptRipple{0%,44%{opacity:0;transform:scale(.3)}48%{opacity:.95;transform:scale(.35)}100%{opacity:0;transform:scale(1.5)}}
@media (prefers-reduced-motion:reduce){.pt-hand,.pt-finger{animation:none}.pt-hand.glide{transition:none}.pt-ripple{animation:none;opacity:.8;transform:none}}`;

function addCss(doc) {
  if (doc.getElementById?.("pt-hand-css")) return;
  const s = doc.createElement("style");
  s.id = "pt-hand-css";
  s.textContent = CSS;
  doc.head.append(s);
}

/**
 * Point at next() after a quiet spell. next() is asked each time (and while the hand shows), so it can move on as
 * the kid works: return the element to tap, or null for nothing right now. host: an element that belongs to the
 * lesson; once it's off the page, the hand goes away for good. Returns { stop(), get target() }.
 * (win, quiet and wait are for tests.)
 */
export function pointTo(next, { host = null, wait = WAIT_MS, win = typeof window !== "undefined" ? window : null, quiet = whenQuiet } = {}) {
  const doc = win?.document;
  if (!doc?.body) return { stop() {}, get target() { return null; } };
  addCss(doc);
  const el = doc.createElement("div");
  el.className = "pt-hand";
  el.hidden = true;
  el.setAttribute("aria-hidden", "true");
  el.innerHTML = `<span class="pt-ripple"></span><span class="pt-finger">👆</span>`;
  doc.body.append(el);
  const finger = el.querySelector(".pt-finger");
  const reduced = () => !!win.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  let target = null, timer = 0, frame = 0, glideEnd = 0, gen = 0, stopped = false;
  const gone = () => stopped || (host && !host.isConnected);
  const hide = () => {
    el.hidden = true; target = null;
    win.cancelAnimationFrame?.(frame); win.clearTimeout(timer); win.clearTimeout(glideEnd);
  };
  const place = (t) => {
    const s = handSpot(t.getBoundingClientRect(), win.innerHeight);
    el.style.left = `${s.x}px`; el.style.top = `${s.y}px`;
    if (el.classList.contains("down") !== s.down) { el.classList.toggle("down", s.down); finger.textContent = s.down ? "👇" : "👆"; }
  };
  // Covered (under the dock, scrolled away)? Bring it into view first.
  const reveal = (t) => {
    const r = t.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const top = doc.elementFromPoint?.(cx, cy);
    const off = r.bottom < 0 || r.top > win.innerHeight || (top && top !== t && !t.contains(top) && !top.contains?.(t));
    if (off) t.scrollIntoView?.({ block: "center", behavior: reduced() ? "auto" : "smooth" });
  };
  const follow = () => {
    frame = win.requestAnimationFrame?.(() => {
      if (gone()) return stop();
      if (el.hidden) return;
      const t = next();
      if (!pointable(t)) return arm();
      if (t !== target) { // the thing to tap moved on (a tour, a new step): glide over to it
        target = t;
        el.classList.add("glide");
        win.clearTimeout(glideEnd);
        glideEnd = win.setTimeout(() => el.classList.remove("glide"), 750);
      }
      place(t);
      follow();
    }) ?? 0;
  };
  // The quiet spell is over: if the voice was still talking (a tap's own line), give it another spell; else point.
  const show = async (g) => {
    const t0 = Date.now();
    await Promise.resolve(quiet()).catch(() => {});
    if (g !== gen || gone()) return gone() ? stop() : undefined;
    if (Date.now() - t0 > 40) { timer = win.setTimeout(() => show(g), wait); return; }
    const t = next();
    if (!pointable(t)) { timer = win.setTimeout(() => show(g), 1000); return; } // nothing to tap just now: look again soon
    reveal(t);
    target = t;
    el.classList.remove("glide");
    place(t);
    el.hidden = false;
    follow();
  };
  // Start (again) from the top: hide, then a quiet spell.
  function arm() {
    if (gone()) return stop();
    hide();
    const g = ++gen;
    timer = win.setTimeout(() => show(g), wait);
  }
  function stop() {
    if (stopped) return;
    stopped = true;
    gen++;
    hide();
    el.remove();
    doc.removeEventListener("pointerdown", arm, true);
    doc.removeEventListener("keydown", arm, true);
  }
  doc.addEventListener("pointerdown", arm, true);
  doc.addEventListener("keydown", arm, true);
  arm();
  return { stop, get target() { return el.hidden ? null : target; } };
}
