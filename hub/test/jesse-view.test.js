// The Jesse Tree's view, mounted with real three.js math and a stand-in renderer and page.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

new Function(fs.readFileSync(new URL("../public/vendor/three-r128.min.js", import.meta.url), "utf8"))();
let canvas;
class El {
  constructor() { this.l = {}; this.style = {}; this.dataset = {}; this.hidden = false; this.textContent = ""; this.clientWidth = 390; this.clientHeight = 520; }
  addEventListener(t, f) { this.l[t] ??= f; } prepend() {} append() {} focus() {} setAttribute() {} setPointerCapture() {} click() {}
}
globalThis.THREE.WebGLRenderer = class {
  constructor() { canvas = this.domElement = new El(); this.domElement.getBoundingClientRect = () => ({ left: 0, top: 0, width: 390, height: 520 }); }
  setPixelRatio() {} setSize() {} render() {}
};
globalThis.document = { createElement: () => new El(), activeElement: null };
globalThis.devicePixelRatio = 3;
globalThis.matchMedia = () => ({ matches: false }); // motion on, as on most phones
globalThis.ResizeObserver = class { observe() {} };
let stop = false;
globalThis.requestAnimationFrame = (f) => { if (!stop) setTimeout(() => f(performance.now()), 16); return 1; };
globalThis.fetch = async () => ({ ok: false });
const { mountJesseTree } = await import("../public/js/jesse-view.js");
const { jesseDay, cleanSave } = await import("../public/js/jesse-tree.js");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

test("the story scene is shown (the canvas fades back in) while it plays, and the tree comes back after", async () => {
  const ui = Object.fromEntries(["stage", "status", "card", "cardName", "cardRef", "cardLine", "cardSay", "openBtn", "hangBtn"].map((k) => [k, new El()]));
  ui.speak = () => wait(200);
  const view = await mountJesseTree(ui, jesseDay("2026-12-03"), cleanSave(null, 2026), () => {});
  ui.openBtn.l.click();
  const seen = [];
  for (let i = 0; i < 30; i++) { await wait(100); if (view.story) seen.push(canvas.style.opacity); }
  assert.ok(seen.length > 5, "a scene played");
  assert.equal(seen.at(-1), "1", "the scene can be seen");
  ui.skipBtn.l.click();
  await wait(800);
  stop = true;
  assert.equal(view.story, null);
  assert.equal(canvas.style.opacity, "1", "the tree can be seen again");
});

test("the card sits under the tree, not over it, so it never covers a story scene; the scene shows a one-line caption", () => {
  const html = fs.readFileSync(new URL("../public/index.html", import.meta.url), "utf8");
  const stage = html.slice(html.indexOf('id="jesse-stage"'), html.indexOf("</div>", html.indexOf('id="jesse-stage"')));
  assert.ok(!stage.includes("jesse-card"), "the card is outside the stage");
  assert.ok(stage.includes('id="jesse-caption"'), "the caption is on the stage");
  const css = fs.readFileSync(new URL("../public/css/hub.css", import.meta.url), "utf8");
  assert.doesNotMatch(css.match(/\.jesse-card \{[^}]*\}/)[0], /absolute/);
  assert.match(css, /\.jesse-stage\[data-mode="story"\] \.jesse-caption \{ display: block; \}/);
});
