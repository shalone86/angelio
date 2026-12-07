// 📖 "How it works" again, from inside the questions (kit/lesson.js): the intro opens over the question, nothing
// underneath can be used while it's up, and "Back to my question ▶" (or Escape) closes it with the question as it was.
import { test } from "node:test";
import assert from "node:assert/strict";
import { openAgain, wireAgain, againIsOpen, AGAIN_BUTTON, BACK_LABEL } from "../public/js/kit/lesson.js";

const tick = () => new Promise((r) => setTimeout(r, 0));

/** A tiny pretend page: elements with children, classes, attributes and clicks; a window with key and page events. */
function fakePage() {
  const make = (tag) => {
    const cls = new Set();
    const el = {
      tag, children: [], parentElement: null, hidden: false, inert: false, attrs: {}, style: {}, textContent: "",
      get isConnected() { let e = this; while (e.parentElement) e = e.parentElement; return e === doc.body || e === doc.head; },
      get className() { return [...cls].join(" "); },
      set className(v) { cls.clear(); String(v).split(/\s+/).filter(Boolean).forEach((c) => cls.add(c)); },
      classList: { add: (c) => cls.add(c), remove: (c) => cls.delete(c), contains: (c) => cls.has(c), toggle: (c, on = !cls.has(c)) => (on ? cls.add(c) : cls.delete(c), on) },
      setAttribute(k, v) { this.attrs[k] = String(v); },
      hasAttribute(k) { return k in this.attrs; },
      append(...kids) { for (const k of kids) { k.parentElement?.children.splice(k.parentElement.children.indexOf(k), 1); k.parentElement = this; this.children.push(k); } },
      remove() { if (this.parentElement) { this.parentElement.children.splice(this.parentElement.children.indexOf(this), 1); this.parentElement = null; } },
      contains(o) { for (let e = o; e; e = e.parentElement) if (e === this) return true; return false; },
      querySelector(sel) {
        const attr = sel.match(/^\[([\w-]+)\]$/)?.[1];
        for (const k of this.children) { if (attr && k.hasAttribute(attr)) return k; const deep = k.querySelector(sel); if (deep) return deep; }
        return null;
      },
      closest(sel) { return sel.split(",").map((s) => s.trim()).includes(this.tag) ? this : this.parentElement?.closest?.(sel) ?? null; },
      focused: false,
      focus() { doc.activeElement = this; this.focused = true; },
      blur() { if (doc.activeElement === this) doc.activeElement = doc.body; this.focused = false; },
      click() { this.onclick?.({ preventDefault() {} }); },
    };
    if (tag === "style") el.id = "";
    return el;
  };
  const doc = { createElement: make };
  doc.body = make("body");
  doc.head = make("head");
  doc.activeElement = doc.body;
  doc.getElementById = (id) => doc.head.children.find((k) => k.id === id) ?? null;
  const listeners = {};
  const win = {
    document: doc,
    addEventListener: (t, f) => (listeners[t] ??= new Set()).add(f),
    removeEventListener: (t, f) => listeners[t]?.delete(f),
  };
  const key = (k, target = doc.body) => {
    const e = { key: k, target, stopped: false, prevented: false, stopImmediatePropagation() { this.stopped = true; }, preventDefault() { this.prevented = true; } };
    listeners.keydown?.forEach((f) => f(e));
    return e;
  };
  const hashchange = () => listeners.hashchange?.forEach((f) => f());
  // The question screen: a top bar with 📖, an answer box the kid typed in, and a dock.
  const app = make("main"), top = make("div"), answer = make("input"), dock = make("div"), btn = make("button");
  top.className = "play-top";
  btn.className = "icon-btn again-btn";
  btn.setAttribute("data-intro-again", "");
  btn.ownerDocument = doc;
  top.append(btn);
  app.append(top, answer);
  doc.body.append(app, dock);
  answer.focus();
  return { win, doc, app, top, answer, dock, btn, key, hashchange, listeners };
}

/** An intro drawn into the box: a card whose main button is "Back to my question ▶". */
function introInto(p, { onDraw } = {}) {
  return (box, onClose) => new Promise((resolve) => {
    const back = p.doc.createElement("button");
    back.setAttribute("data-again-back", "");
    back.textContent = BACK_LABEL;
    back.onclick = () => resolve();
    box.append(back);
    onDraw?.(box, onClose, back);
  });
}

const layerOf = (p) => p.doc.body.children.find((k) => k.classList.contains("again-layer"));

test("the top-bar 📖 is one hidden button that says what it does", () => {
  assert.match(AGAIN_BUTTON, /data-intro-again/);
  assert.match(AGAIN_BUTTON, / hidden /);
  assert.match(AGAIN_BUTTON, /aria-label="How it works"/);
  assert.match(AGAIN_BUTTON, /📖/);
});

test("the intro opens over the question; nothing underneath can be used; back closes it with the question as it was", async () => {
  const p = fakePage();
  let box;
  const done = openAgain(introInto(p, { onDraw: (b) => { box = b; } }), { win: p.win });
  await tick();
  const layer = layerOf(p);
  assert.ok(layer, "a layer over the page");
  assert.equal(layer.attrs["aria-modal"], "true");
  assert.ok(layer.contains(box));
  assert.equal(p.app.inert, true, "the question can't be tapped");
  assert.equal(p.dock.inert, true, "nor the answer buttons");
  assert.equal(p.answer.focused, false, "the typed answer gets no new letters");
  assert.equal(againIsOpen(), true);
  assert.ok(p.doc.getElementById("again-css"), "its styles are on the page");

  box.querySelector("[data-again-back]").click();
  await done;
  assert.equal(layerOf(p), undefined, "the layer is gone");
  assert.equal(p.app.inert, false);
  assert.equal(p.dock.inert, false);
  assert.equal(p.answer.focused, true, "the answer box has the focus back");
  assert.equal(p.app.children.includes(p.answer), true, "the question is still there");
  assert.equal(againIsOpen(), false);
  assert.equal(p.listeners.keydown.size, 0, "no keys left listening");
});

test("Escape goes back; keys never reach the question while the intro is up", async () => {
  const p = fakePage();
  let backed = 0;
  const done = openAgain(introInto(p, { onDraw: (box, onClose, back) => { const was = back.onclick; back.onclick = () => { backed++; was(); }; } }), { win: p.win });
  await tick();
  const typed = p.key("a");
  assert.equal(typed.stopped, true, "a letter is kept from the question underneath");
  assert.equal(backed, 0);
  p.key("Escape");
  await done;
  assert.equal(backed, 1, "Escape pressed Back to my question");
  assert.equal(layerOf(p), undefined);
});

test("Enter on the intro's own buttons is theirs; Enter anywhere else goes back", async () => {
  const p = fakePage();
  let own, backed = 0;
  const done = openAgain(introInto(p, { onDraw: (box, onClose, back) => {
    own = p.doc.createElement("button");
    box.append(own);
    const was = back.onclick; back.onclick = () => { backed++; was(); };
  } }), { win: p.win });
  await tick();
  p.key("Enter", own);
  assert.equal(backed, 0, "Enter on 🔊 Listen again doesn't close it");
  p.key("Enter");
  await done;
  assert.equal(backed, 1);
});

test("leaving the page closes it and runs the intro's clean-ups", async () => {
  const p = fakePage();
  let cleaned = 0;
  const done = openAgain(introInto(p, { onDraw: (box, onClose) => onClose(() => cleaned++) }), { win: p.win });
  await tick();
  p.hashchange();
  await done;
  assert.equal(cleaned, 1, "the walkthrough is stopped");
  assert.equal(layerOf(p), undefined);
  assert.equal(p.app.inert, false);
});

test("only one at a time", async () => {
  const p = fakePage();
  let draws = 0;
  const first = openAgain(introInto(p, { onDraw: () => draws++ }), { win: p.win });
  await openAgain(introInto(p, { onDraw: () => draws++ }), { win: p.win });
  await tick();
  assert.equal(draws, 1);
  assert.equal(p.doc.body.children.filter((k) => k.classList.contains("again-layer")).length, 1);
  p.key("Escape");
  await first;
});

test("wireAgain: 📖 hides until the questions start, opens the intro, and says the question again on the way back", async () => {
  const p = fakePage();
  let said = 0, box;
  const again = wireAgain(p.btn, introInto(p, { onDraw: (b) => { box = b; } }), { win: p.win, onBack: () => said++ });
  assert.equal(p.btn.hidden, true, "hidden during the first intro");
  p.btn.click();
  await tick();
  assert.equal(layerOf(p), undefined, "a hidden 📖 does nothing");

  again.on();
  assert.equal(p.btn.hidden, false);
  assert.equal(p.top.classList.contains("has-again"), true, "the top bar makes room for it");
  p.btn.click();
  await tick();
  assert.ok(layerOf(p), "a tap opens the intro");
  box.querySelector("[data-again-back]").click();
  await tick(); await tick();
  assert.equal(said, 1, "back: the question is said again");

  again.off();
  assert.equal(p.btn.hidden, true);
  assert.equal(p.top.classList.contains("has-again"), false);
});

test("wireAgain with no intro: the 📖 stays hidden", () => {
  const p = fakePage();
  const again = wireAgain(p.btn, null, { win: p.win });
  again.on();
  assert.equal(p.btn.hidden, true);
  assert.ok(p.doc.getElementById("again-css"), "its styles still keep it hidden");
});
