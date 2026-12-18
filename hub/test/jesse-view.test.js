// The Jesse Tree's view, mounted with real three.js math and a stand-in renderer and page.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

new Function(fs.readFileSync(new URL("../public/vendor/three-r128.min.js", import.meta.url), "utf8"))();
let canvas;
class El {
  constructor() { this.l = {}; this.all = {}; this.style = {}; this.dataset = {}; this.hidden = false; this.textContent = ""; this.clientWidth = 390; this.clientHeight = 520; }
  addEventListener(t, f) { this.l[t] ??= f; (this.all[t] ??= []).push(f); } prepend() {} append() {} focus() {} setAttribute() {} setPointerCapture() {} click() {}
  fire(t, e) { for (const f of this.all[t] ?? []) f({ type: t, pointerId: 1, stopPropagation() {}, preventDefault() {}, ...e }); }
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
const { jesseVoice } = await import("../public/js/jesse-voice.js");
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

test("tapping an ornament already on the tree plays its story again, even with a finger just beside it", async () => {
  stop = false;
  const ui = Object.fromEntries(["stage", "status", "card", "cardName", "cardRef", "cardLine", "cardSay", "openBtn", "hangBtn"].map((k) => [k, new El()]));
  const said = []; ui.speak = (t) => { said.push(t); return wait(100); };
  const view = await mountJesseTree(ui, jesseDay("2026-11-29"), cleanSave(null, 2026), () => {});
  ui.openBtn.l.click();
  for (let i = 0; i < 80 && !view.story; i++) await wait(50);
  ui.skipBtn.l.click(); await wait(700);
  ui.hangBtn.l.click(); await wait(1200);
  const [id, at] = Object.entries(view.save.placed)[0];
  assert.equal(view.story, null);
  const q = new globalThis.THREE.Vector3(...at).project(view.camera);
  const x = ((q.x + 1) / 2) * 390 + 14, y = ((1 - q.y) / 2) * 520; // 14 px off: a fingertip, not a pixel-perfect click
  said.length = 0;
  canvas.fire("pointerdown", { clientX: x, clientY: y });
  canvas.fire("pointerup", { clientX: x + 3, clientY: y + 2 });
  assert.equal(said.length, 1, "it is read again, from inside the tap");
  assert.equal(ui.cardName.textContent.length > 0, true);
  for (let i = 0; i < 20 && !view.story; i++) await wait(50);
  assert.ok(view.story, "its scene plays");
  assert.match(ui.caption.textContent, / · /);
  assert.deepEqual(view.save.placed[id], at, "it stays where it was hung");
  ui.skipBtn.l.click(); await wait(700); stop = true;
});

test("the device voice starts inside the tap, and a device that can't speak says so instead of staying silent", async () => {
  const spoken = [];
  class Utterance { constructor(t) { this.text = t; } }
  globalThis.SpeechSynthesisUtterance = Utterance;
  // a working voice: speak() is called before say() first waits on anything
  globalThis.speechSynthesis = { speaking: false, pending: false, getVoices: () => [{ lang: "en-US", localService: true }], addEventListener() {}, resume() {}, cancel() {},
    speak(u) { spoken.push(u.text); if (u.text.trim()) setTimeout(() => { u.onstart?.(); setTimeout(() => u.onend?.(), 5); }, 5); } };
  let silent = 0, sound = 0;
  const v = jesseVoice({ online: false, onSilent: () => silent++, onSound: () => sound++ });
  const done = v.say("Noah. God told Noah to build an ark.");
  assert.deepEqual(spoken, ["Noah."], "the first sentence is started straight from the tap");
  await done;
  assert.deepEqual(spoken, ["Noah.", "God told Noah to build an ark."]);
  assert.equal(silent, 0); assert.ok(sound >= 2);
  // pause() holds the reading; resume() says the sentence it cut again and goes on (the story's ⏸)
  spoken.length = 0;
  let live = null;
  globalThis.speechSynthesis.speak = (u) => { spoken.push(u.text); live = u; globalThis.speechSynthesis.speaking = true; u.onstart?.(); };
  globalThis.speechSynthesis.cancel = () => { globalThis.speechSynthesis.speaking = false; live?.onend?.(); };
  const finish = () => { globalThis.speechSynthesis.speaking = false; live.onend(); };
  const tick = () => new Promise((r) => setTimeout(r, 5));
  const pv = jesseVoice({ online: false });
  let over = false;
  pv.say("Noah. God told Noah to build an ark.").then(() => { over = true; });
  pv.pause(); await tick();
  assert.deepEqual(spoken, ["Noah."]); assert.ok(pv.paused && !over, "it waits while paused");
  pv.resume(); await tick();
  assert.deepEqual(spoken, ["Noah.", "Noah."]);
  finish(); await tick(); finish(); await tick();
  assert.ok(over); assert.deepEqual(spoken, ["Noah.", "Noah.", "God told Noah to build an ark."]);
  globalThis.speechSynthesis.cancel = () => {};
  // a voice that never starts (no voice installed, or the page isn't allowed to speak)
  spoken.length = 0;
  globalThis.speechSynthesis.speak = (u) => spoken.push(u.text);
  const t0 = Date.now();
  await jesseVoice({ online: false, onSilent: () => silent++ }).say("Noah. God told Noah to build an ark.");
  assert.equal(silent, 1); assert.deepEqual(spoken, ["Noah."], "it stops trying after the first line");
  assert.ok(Date.now() - t0 < 5500);
  // a voice stuck "speaking" that never starts the line
  globalThis.speechSynthesis.speaking = true;
  await jesseVoice({ online: false, onSilent: () => silent++ }).say("Noah.");
  assert.equal(silent, 2);
  globalThis.speechSynthesis.speaking = false;
  // no voice at all
  delete globalThis.speechSynthesis;
  await jesseVoice({ online: false, onSilent: () => silent++ }).say("Noah.");
  assert.equal(silent, 3);
});

test("every spot sits outside the canopy foliage, and a save with a buried ornament is rescued on load", async () => {
  stop = false;
  const ui = Object.fromEntries(["stage", "status", "card", "cardName", "cardRef", "cardLine", "cardSay", "openBtn", "hangBtn"].map((k) => [k, new El()]));
  ui.speak = () => wait(20);
  let stored = null;
  const buriedSave = { year: 2026, opened: ["creation"], placed: { creation: [0, 18, 0] } };
  const view = await mountJesseTree(ui, jesseDay("2026-12-03"), buriedSave, (s) => { stored = s; });
  assert.ok(view.spots.length >= 40, `plenty of exterior spots (${view.spots.length})`);
  const rescued = view.save.placed.creation;
  assert.ok(rescued, "creation ornament is placed");
  const movedDist = Math.hypot(rescued[0], rescued[1] - 18, rescued[2]);
  assert.ok(movedDist > 2.5, `buried ornament was rescued out of interior foliage (moved ${movedDist.toFixed(1)})`);
  assert.ok(view.spots.some((s) => Math.hypot(s.x - rescued[0], s.y - rescued[1], s.z - rescued[2]) < 0.05), "rescued position is a clear exterior spot");
  assert.deepEqual(stored?.placed?.creation, rescued, "rescued coordinates are persisted via store()");
  stop = true;
});
