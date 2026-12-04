// The home page's Jesse Tree button: beside Today's Lesson, only in Advent; a tap opens the tree's panel.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const html = fs.readFileSync(new URL("../public/index.html", import.meta.url), "utf8");

test("the Jesse Tree button sits right beside Today's Lesson, with the tree's panel under them", () => {
  const row = html.slice(html.indexOf('<div class="lesson-row">'), html.indexOf("</div>", html.indexOf('id="jesse-btn"')));
  assert.ok(row.includes('href="/today/"') && row.includes('id="jesse-btn"'), "both in one row");
  assert.ok(row.indexOf('href="/today/"') < row.indexOf('id="jesse-btn"'), "Today's Lesson first");
  assert.ok(html.indexOf('id="jesse-btn"') < html.indexOf('<section id="jesse"'), "the panel opens under the button");
  assert.match(html, /<button type="button" class="world-banner jesse-banner" id="jesse-btn" hidden/);
  assert.match(html, /<section id="jesse" class="panel jesse" hidden/);
});

test("stacked on a phone, each card grows to fit its words (no zero-height flex basis)", () => {
  const css = fs.readFileSync(new URL("../public/css/hub.css", import.meta.url), "utf8");
  const phone = css.match(/@media \(max-width: 640px\) \{ \.lesson-row \{ flex-direction: column; \}(.*?)\} \}/)?.[1] ?? "";
  assert.match(phone, /\.lesson-row > \.world-banner \{ flex: none; /, "a column with flex-basis 0 squashes the cards and their text spills out");
});

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let loads = 0;
async function home(day) {
  const els = {};
  const el = (id) => (els[id] ??= { id, hidden: ["jesse", "jesse-btn"].includes(id), textContent: "", dataset: {}, attrs: {}, l: {}, style: {},
    setAttribute(k, v) { this.attrs[k] = v; }, addEventListener(t, f) { this.l[t] = f; }, scrollIntoView() { this.scrolled = true; }, classList: { add() {} } });
  const docL = {};
  globalThis.document = { getElementById: el, addEventListener(t, f) { (docL[t] ??= []).push(f); } };
  globalThis.location = { search: `?jesse=${day}` };
  globalThis.localStorage = { getItem: () => null, setItem() {} };
  globalThis.matchMedia = () => ({ matches: true });
  globalThis.fetch = async () => ({ ok: false });
  await import(`../public/js/jesse-home.js?day=${day}&n=${++loads}`);
  await wait(20);
  const key = (k) => { for (const f of docL.keydown ?? []) f({ key: k }); };
  return { btn: el("jesse-btn"), panel: el("jesse"), line: el("jesse-btn-line"), close: el("jesse-close"), key };
}

test("shown in Advent only: from the first Sunday of Advent to Christmas Eve", async () => {
  for (const day of ["2026-11-29", "2026-12-03", "2026-12-24"]) assert.equal((await home(day)).btn.hidden, false, day);
  for (const day of ["2026-11-28", "2026-12-25", "2027-01-06", "2026-07-01"]) assert.equal((await home(day)).btn.hidden, true, day);
});

test("a tap opens the panel under it (and the tree loads only then); a second tap folds it away", async () => {
  const { btn, panel, line } = await home("2026-12-03");
  assert.equal(line.textContent, "5 boxes are waiting for you!");
  assert.equal(panel.hidden, true);
  btn.l.click();
  assert.equal(panel.hidden, false); assert.equal(btn.attrs["aria-expanded"], "true"); assert.ok(panel.scrolled);
  btn.l.click();
  assert.equal(panel.hidden, true); assert.equal(btn.attrs["aria-expanded"], "false");
});

test("the panel's own ✕ Close (and Escape) folds it away and brings you back to the button", async () => {
  const { btn, panel, close, key } = await home("2026-12-04");
  btn.l.click();
  assert.equal(panel.hidden, false);
  close.l.click();
  assert.equal(panel.hidden, true); assert.equal(btn.attrs["aria-expanded"], "false"); assert.ok(btn.scrolled, "back at the button");
  btn.l.click(); assert.equal(panel.hidden, false);
  key("Escape");
  assert.equal(panel.hidden, true);
  const html = fs.readFileSync(new URL("../public/index.html", import.meta.url), "utf8");
  assert.match(html, /<section id="jesse"[^>]*>\s*<button type="button" class="jesse-close" id="jesse-close" aria-label="Close the Jesse Tree">✕ Close<\/button>/);
});
