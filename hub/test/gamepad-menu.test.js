// The controller as a TV-style launcher (kit/gamepad.js) on a tiny pretend page: the Games home's cards, sections and hint bar.
// No browser here, so a small stand-in DOM (just what gamepad.js asks of a page) and a pretend controller drive it frame by frame.
import { test } from "node:test";
import assert from "node:assert/strict";

// --- a very small DOM: elements with tags, attributes, classes, children and a fixed box on screen ---
const parseSel = (sel) => {
  // one compound selector (no spaces): tag, .class, #id, [attr], [attr="v"], :not(...), :disabled
  const parts = [];
  let s = sel.trim();
  const m0 = s.match(/^[a-z]+/i);
  if (m0) { parts.push({ tag: m0[0].toUpperCase() }); s = s.slice(m0[0].length); }
  while (s) {
    let m;
    if ((m = s.match(/^\.([\w-]+)/))) parts.push({ cls: m[1] });
    else if ((m = s.match(/^#([\w-]+)/))) parts.push({ id: m[1] });
    else if ((m = s.match(/^\[([\w-]+)(?:=["']([^"']*)["'])?\]/))) parts.push({ attr: m[1], val: m[2] });
    else if ((m = s.match(/^:not\(((?:[^()]|\([^()]*\))*)\)/))) parts.push({ not: m[1] });
    else if ((m = s.match(/^:disabled/))) parts.push({ disabled: true });
    else throw new Error(`selector not handled: ${sel}`);
    s = s.slice(m[0].length);
  }
  return parts;
};
const splitList = (sel) => { const out = []; let depth = 0, cur = ""; for (const c of sel) { if (c === "(") depth++; if (c === ")") depth--; if (c === "," && !depth) { out.push(cur); cur = ""; } else cur += c; } out.push(cur); return out.map((x) => x.trim()).filter(Boolean); };
class El {
  constructor(tag, attrs = {}, rect = null) {
    this.tagName = tag.toUpperCase(); this.attrs = { ...attrs }; this.children = []; this.parentElement = null; this.rect = rect; this.clicks = 0;
    const self = this;
    this.classList = {
      get set() { return new Set((self.attrs.class ?? "").split(/\s+/).filter(Boolean)); },
      add(c) { const s = this.set; s.add(c); self.attrs.class = [...s].join(" "); },
      remove(c) { const s = this.set; s.delete(c); self.attrs.class = [...s].join(" "); },
      toggle(c, on) { if (on) this.add(c); else this.remove(c); },
      contains(c) { return this.set.has(c); },
    };
  }
  get dataset() { const d = {}; for (const [k, v] of Object.entries(this.attrs)) if (k.startsWith("data-")) d[k.slice(5).replace(/-(\w)/g, (_, c) => c.toUpperCase())] = v; return d; }
  get attributes() { return Object.entries(this.attrs).map(([name, value]) => ({ name, value })); }
  get isConnected() { let p = this; while (p.parentElement) p = p.parentElement; return p === globalThis.document?.body; }
  remove() { if (this.parentElement) { this.parentElement.children = this.parentElement.children.filter((c) => c !== this); this.parentElement = null; } }
  get id() { return this.attrs.id ?? ""; }
  set id(v) { this.attrs.id = v; }
  get disabled() { return "disabled" in this.attrs; }
  set hidden(v) { if (v) this.attrs.hidden = ""; else delete this.attrs.hidden; }
  get hidden() { return "hidden" in this.attrs; }
  set innerHTML(v) { this._html = v; }
  get innerHTML() { return this._html ?? ""; }
  get offsetParent() { return this.hidden ? null : {}; }
  getAttribute(k) { return this.attrs[k] ?? null; }
  setAttribute(k, v) { this.attrs[k] = String(v); }
  hasAttribute(k) { return k in this.attrs; }
  append(...kids) { for (const k of kids) { k.parentElement = this; this.children.push(k); } return this; }
  appendChild(k) { this.append(k); return k; }
  *all() { for (const c of this.children) { yield c; yield* c.all(); } }
  contains(el) { for (let p = el; p; p = p.parentElement) if (p === this) return true; return false; }
  matchesOne(parts) {
    return parts.every((p) => (p.tag ? this.tagName === p.tag : p.cls ? this.classList.contains(p.cls) : p.id ? this.id === p.id
      : p.attr ? p.attr in this.attrs && (p.val === undefined || this.attrs[p.attr] === p.val) : p.not ? !this.matches(p.not) : p.disabled ? this.disabled : true));
  }
  matches(sel) { return splitList(sel).some((one) => this.matchesOne(parseSel(one))); }
  closest(sel) { for (let p = this; p; p = p.parentElement) if (p.matches?.(sel)) return p; return null; }
  querySelectorAll(sel) { return [...this.all()].filter((e) => e.matches(sel)); }
  querySelector(sel) { return this.querySelectorAll(sel)[0] ?? null; }
  getBoundingClientRect() { const r = this.rect ?? { left: 0, top: 0, width: 0, height: 0 }; return { ...r, right: r.left + r.width, bottom: r.top + r.height }; }
  click() { this.clicks++; }
  dispatchEvent() { return true; }
  scrollIntoView(o) { this.scrolled = o; }
}
const box = (left, top, width = 180, height = 200) => ({ left, top, width, height });

function gamesPage() {
  const body = new El("body", { "data-gp-hints": "" }, box(0, 0, 1000, 2000));
  const header = new El("header", { "data-gp-section": "" }, box(0, 0, 1000, 50));
  const home = new El("a", { class: "section-feather", href: "/", "data-gp-no-back": "" }, box(10, 10, 34, 34));
  header.append(home, new El("a", { class: "section-feather", href: "/games/", "aria-current": "page" }, box(50, 10, 34, 34)));
  const grid = new El("section", { id: "games", "data-gp-section": "" }, box(0, 100, 1000, 450));
  const tiles = ["candles", "usher", "porter", "match"].map((g, i) => {
    const t = new El("article", { class: "game-tile", "data-gp-tile": "", "data-gp-id": `game-${g}`, "data-gp-a-label": "Play", ...(i === 0 ? { "data-gp-autofocus": "" } : {}) },
      box(20 + (i % 2) * 220, 120 + Math.floor(i / 2) * 230));
    const r = t.rect;
    t.link = new El("a", { class: "game-link", href: `/${g}/#/menu`, "data-gp-y": "", "data-gp-label": "Stages" }, box(r.left, r.top, 180, 140));
    t.play = new El("a", { class: "game-play", href: `/${g}/#/play`, "data-gp-a": "" }, box(r.left + 10, r.top + 150, 160, 40));
    t.say = new El("button", { class: "tile-say", "data-gp-x": "", "data-gp-label": "Hear", "data-say": g }, box(r.left + 140, r.top + 5, 34, 34));
    t.append(t.link, t.play, t.say);
    return t;
  });
  grid.append(...tiles);
  const banner = new El("section", { "data-gp-section": "" }, box(0, 600, 1000, 120));
  const cta = new El("a", { class: "dio-cta", href: "/games/diorama/" }, box(20, 640, 200, 44));
  banner.append(cta);
  body.append(header, grid, banner);
  return { body, home, tiles, cta };
}

async function setup(page) {
  const pad = { connected: true, index: 0, id: "pad", buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })), axes: [0, 0, 0, 0] };
  let shown = false;
  const listeners = {};
  const store = new Map();
  const frames = [];
  const html = new El("html");
  globalThis.window = { addEventListener: (t, f) => { (listeners[t] ??= []).push(f); } };
  globalThis.document = {
    body: page.body, head: new El("head"), documentElement: html,
    querySelectorAll: (s) => page.body.matches(s) ? [page.body, ...page.body.querySelectorAll(s)] : page.body.querySelectorAll(s),
    querySelector: (s) => document.querySelectorAll(s)[0] ?? null,
    getElementById: (id) => [...page.body.all()].find((e) => e.id === id) ?? null,
    createElement: (t) => new El(t),
    contains: (el) => page.body.contains(el),
  };
  Object.defineProperty(globalThis, "navigator", { value: { getGamepads: () => (shown ? [pad] : []) }, configurable: true });
  globalThis.getComputedStyle = (el) => ({ visibility: "visible", pointerEvents: "auto", position: /-back\b/.test(el?.attrs?.class ?? "") ? "fixed" : "static" });
  globalThis.sessionStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
  globalThis.location = { pathname: "/games/", hash: "" };
  globalThis.innerHeight = 800; globalThis.innerWidth = 1000;
  globalThis.requestAnimationFrame = (f) => { frames.push(f); return frames.length; };
  globalThis.matchMedia = () => ({ matches: false });
  const gp = await import(`../../kit/gamepad.js?t=${Math.random()}`);
  gp.initGamepad();
  let now = 1000;
  const frame = () => { now += 16; const f = frames.shift(); f?.(now); };
  const press = (i, held = 1) => {
    if (!shown) { shown = true; for (const f of listeners.gamepadconnected ?? []) f({ gamepad: pad }); }
    pad.buttons[i].pressed = true;
    for (let k = 0; k < held; k++) frame();
    pad.buttons[i].pressed = false;
    frame(); frame();
    now += 400; // let the repeat gate open again
  };
  const hints = () => document.getElementById("angelio-gp-hints");
  return { gp, press, frame, hints, store, html };
}
const focused = (page) => [...page.body.all()].find((e) => e.classList.contains("gp-focus"));
const B = { A: 0, B: 1, X: 2, Y: 3, LB: 4, RB: 5, UP: 12, DOWN: 13, LEFT: 14, RIGHT: 15 };

test("the first press only shows the highlight on the first game card; nothing is clicked", async () => {
  const page = gamesPage();
  const { press, hints, html } = await setup(page);
  press(B.A);
  assert.equal(focused(page), page.tiles[0]);
  assert.equal(page.tiles[0].play.clicks + page.home.clicks, 0);
  assert.ok(html.classList.contains("gp-on"));
  assert.ok(!hints().hidden);
  assert.match(hints().innerHTML, /gp-A">A<\/i> Play.*gp-X">X<\/i> Hear.*gp-Y">Y<\/i> Stages.*gp-LB">LB<\/i><i class="gp-RB">RB<\/i> Jump/);
  assert.doesNotMatch(hints().innerHTML, /Back/); // the Games home's home link isn't "back"
});

test("cards are one stop each: right and down move between cards, A plays, Y opens stages, X reads it", async () => {
  const page = gamesPage();
  const { press, store } = await setup(page);
  press(B.A);
  press(B.RIGHT);
  assert.equal(focused(page), page.tiles[1]);
  press(B.DOWN);
  assert.equal(focused(page), page.tiles[3]);
  press(B.A);
  assert.equal(page.tiles[3].play.clicks, 1);
  press(B.Y);
  assert.equal(page.tiles[3].link.clicks, 1);
  press(B.X);
  assert.equal(page.tiles[3].say.clicks, 1);
  assert.equal(store.get("angelio-gp:/games/"), "game-match");
});

test("LB and RB jump between the page's sections; B on the Games home goes nowhere", async () => {
  const page = gamesPage();
  const { press } = await setup(page);
  press(B.A);
  press(B.RB);
  assert.equal(focused(page), page.cta);
  press(B.RB);
  assert.equal(focused(page).getAttribute("href"), "/"); // the header, wrapping round
  press(B.LB);
  assert.equal(focused(page), page.cta);
  press(B.B);
  assert.equal(page.home.clicks, 0);
});

test("coming back to the page puts the highlight on the game you left", async () => {
  const page = gamesPage();
  const s1 = await setup(page);
  s1.press(B.A); s1.press(B.RIGHT);
  const saved = s1.store.get("angelio-gp:/games/");
  const page2 = gamesPage();
  const s2 = await setup(page2);
  s2.store.set("angelio-gp:/games/", saved);
  s2.press(B.A);
  assert.equal(focused(page2), page2.tiles[1]);
});

test("while a game's own controls are registered, the hint bar stays away and the game gets the buttons", async () => {
  const page = gamesPage();
  const { gp, press, hints } = await setup(page);
  let got = 0;
  const stop = gp.registerGamepadHandler((cur, prev) => { if (cur.a && !prev.a) got++; return true; });
  press(B.A); press(B.A);
  assert.equal(got, 1); // the press that woke the controller isn't a press
  assert.ok(!hints() || hints().hidden);
  stop();
});

// A character picker like the arcade games' (kit/unlocks.js): a "Change" card opens a sheet of tiles; picking one opens a
// "Looks good!" pop-up on top; closing both puts the highlight back on the card, which the game has redrawn meanwhile.
function pickerPage() {
  const body = new El("body", {}, box(0, 0, 1000, 2000));
  const app = new El("div", { id: "app" }, box(0, 0, 1000, 900));
  const play = new El("a", { class: "btn primary", href: "#/play" }, box(20, 20, 200, 60));
  const dock = new El("section", { "data-unlock-dock": "who" }, box(20, 120, 300, 200));
  const open = () => new El("button", { "data-unlock-open": "" }, box(30, 130, 280, 180));
  dock.append(open());
  app.append(play, dock);
  body.append(app);
  const sheetBack = new El("div", { class: "unlock-sheet-back" }, box(0, 0, 1000, 900));
  const sheet = new El("div", { class: "unlock-sheet", role: "dialog" }, box(200, 100, 560, 600));
  const x = new El("button", { class: "unlock-sheet-x", "data-unlock-close": "" }, box(700, 110, 40, 40));
  const tiles = ["a", "b", "c"].map((id, i) => new El("button", { class: `unlock-tile${i === 1 ? " picked" : ""}`, "data-unlock-pick": id, "aria-pressed": String(i === 1) }, box(220 + i * 120, 200, 100, 100)));
  sheet.append(x, ...tiles); sheetBack.append(sheet);
  const peekBack = new El("div", { class: "style-peek-back" }, box(0, 0, 1000, 900));
  const peek = new El("div", { class: "style-peek", role: "dialog" }, box(300, 200, 400, 400));
  const good = new El("button", { class: "btn primary" }, box(350, 520, 300, 50));
  peek.append(good); peekBack.append(peek);
  return { body, play, dock, open, sheetBack, sheet, x, tiles, peekBack, peek, good };
}

test("in a game's picker the highlight starts on what you're wearing, the pop-up on top takes the controller, and closing goes back to the card", async () => {
  const page = pickerPage();
  const { press, frame } = await setup(page);
  globalThis.location.hash = "#/menu";
  press(B.A); // wake: the highlight shows
  press(B.DOWN);
  assert.equal(focused(page).getAttribute("data-unlock-open"), "");
  // A opens the sheet (here: the game appends it)
  page.body.append(page.sheetBack); frame();
  assert.equal(focused(page), page.tiles[1], "the tile you're wearing");
  // picking opens the peek on top of the sheet: the controller moves there, not the sheet underneath
  page.body.append(page.peekBack); frame();
  assert.equal(focused(page), page.good);
  press(B.RIGHT);
  assert.equal(focused(page), page.good, "nothing under the pop-up can take the highlight");
  // both close and the game redraws its card: the highlight lands on the new card
  page.peekBack.remove(); page.sheetBack.remove();
  page.dock.children = []; const fresh = page.open(); page.dock.append(fresh);
  frame();
  assert.equal(focused(page), fresh);
});

test("Play together: closing a picker grid opened from the setup sheet goes back to that row, not to Play", async () => {
  const page = pickerPage();
  const { press, frame } = await setup(page);
  globalThis.location.hash = "#/menu";
  const tgBack = new El("div", { class: "tg-back" }, box(0, 0, 1000, 900));
  const tg = new El("div", { class: "tg-sheet", role: "dialog" }, box(200, 100, 460, 700));
  const row = new El("button", { class: "tg-pick-open", "data-tg-pick": "flair" }, box(220, 300, 400, 56));
  const go = new El("button", { class: "tg-go btn primary", "data-go": "" }, box(220, 400, 400, 56));
  tg.append(row, go); tgBack.append(tg);
  press(B.A); // wake: the highlight shows
  page.body.append(tgBack); frame();
  press(B.UP); press(B.UP);
  assert.equal(focused(page), row);
  page.body.append(page.sheetBack); frame();
  assert.equal(focused(page), page.tiles[1]);
  page.sheetBack.remove(); frame(); // closed with ✕ or B
  assert.equal(focused(page), row);
  // and with the "see it in the game" pop-up on top: both close at once
  page.body.append(page.sheetBack); frame();
  page.body.append(page.peekBack); frame();
  assert.equal(focused(page), page.good);
  page.peekBack.remove(); page.sheetBack.remove(); frame();
  assert.equal(focused(page), row);
  tgBack.remove(); frame();
});

test("B closes a picker with its ✕, and a pop-up with no ✕ by its backdrop", async () => {
  const page = pickerPage();
  const { press, frame } = await setup(page);
  let backdropClicks = 0;
  page.peekBack.click = () => { backdropClicks++; };
  press(B.A);
  page.body.append(page.sheetBack); frame();
  press(B.B);
  assert.equal(page.x.clicks, 1);
  page.body.append(page.peekBack); frame();
  press(B.B);
  assert.equal(backdropClicks, 1);
});

test("a TV remote: only a TV turns it on, and its keys are the controller's arrows, A and B", async () => {
  const { isTv, remoteButton } = await import("../public/js/gamepad.js");
  assert.ok(isTv("Mozilla/5.0 (Linux; Android 9; AFTKA) AppleWebKit/537.36 Silk/120 like Chrome/120 Safari/537.36"));
  for (const ua of ["Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X)", "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/120", "Mozilla/5.0 (Linux; Android 14; Pixel 8) Chrome/120", "Mozilla/5.0 (Linux; Android 11; KFTRWI) Silk/120"]) assert.ok(!isTv(ua), ua);
  assert.ok(isTv("a computer", "?tv=1")); assert.ok(!isTv("AFTKA", "?tv=0"));
  assert.deepEqual(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Enter", "GoBack", "a"].map((key) => remoteButton({ key })), ["up", "down", "left", "right", "a", "b", null]);
  assert.equal(remoteButton({ key: "Unidentified", keyCode: 4 }), "b"); assert.equal(remoteButton({ key: "", keyCode: 27 }), "b");
});
test("Silk on a TV asks for a computer's page: no touch screen gives it away, and the 3D goes by the same rule", async () => {
  const { isTv } = await import("../public/js/gamepad.js"), silk = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Silk/130.4.1 like Chrome/130.0 Safari/537.36";
  assert.equal(isTv(silk, "", 0), true); assert.equal(isTv(silk, "", 5), false, "a Fire tablet"); assert.equal(isTv(silk, "?tv=0", 0), false);
  assert.equal(isTv(silk.replace("Silk/130.4.1 like ", ""), "", 0), false, "a computer");
  const fs = await import("node:fs"), rule = (f) => /\/(\\bAFT.*?)\/\.test\(ua\) \|\| \(\/(.*?)\/\.test\(ua\)/.exec(fs.readFileSync(new URL(f, import.meta.url), "utf8"))?.slice(1).join(" ");
  assert.ok(rule("../../kit/gamepad.js")); assert.equal(rule("../../workshop/three/core.js"), rule("../../kit/gamepad.js"));
});


test("the TV's Home button: voice and music stop, and the music comes back", async () => {
  const { quietWhenHidden } = await import("../public/js/gamepad.js"), heard = []; let on;
  class AudioContext { state = "running"; suspend() { this.state = "suspended"; } resume() { this.state = "running"; } }
  class HTMLMediaElement { paused = true; play() { this.paused = false; heard.push("play"); } pause() { this.paused = true; } }
  const win = { document: { hidden: false, addEventListener: (_, f) => { on = f; } }, AudioContext, HTMLMediaElement }; quietWhenHidden(win);
  const music = new win.AudioContext(), voice = new HTMLMediaElement(); voice.play();
  win.document.hidden = true; on(); assert.equal(music.state, "suspended"); assert.equal(voice.paused, true);
  win.document.hidden = false; on(); assert.equal(music.state, "running"); assert.equal(voice.paused, true, "the voice isn't started again by itself"); assert.deepEqual(heard, ["play"]);
});
