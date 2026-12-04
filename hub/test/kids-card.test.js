import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { addKid } from "../public/js/kids.js";
import { mountKidsCard } from "../public/js/kids-card.js";

const mem = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i], get length() { return m.size; } }; };
const fakeDoc = () => { const face = { textContent: "🙂", classList: { added: [], add(c) { this.added.push(c); } }, style: { setProperty() {} } }; const card = { attrs: {}, querySelector: () => face, setAttribute(k, v) { this.attrs[k] = v; } }; return { face, card, querySelector: () => card }; };

test("the home page has the Kids & devices card next to the footer link", () => {
  const html = fs.readFileSync(new URL("../public/index.html", import.meta.url), "utf8");
  assert.match(html, /data-kids-card/);
  assert.match(html, /Kids &amp; devices/);
  assert.match(html, /Add a kid, switch kids, sync or move a kid to another device/);
  assert.match(html, /<a href="\/kids\/">🙂 Who’s playing\?<\/a>/);
});

test("the card shows the active kid's face, and stays 🙂 with no kids", () => {
  const empty = fakeDoc();
  assert.equal(mountKidsCard(empty, mem()), null);
  assert.equal(empty.face.textContent, "🙂");
  const store = mem();
  addKid(store, { name: "Mia", face: "🦊" });
  const d = fakeDoc();
  assert.ok(mountKidsCard(d, store));
  assert.equal(d.face.textContent, "🦊");
  assert.match(d.card.attrs["aria-label"], /Mia/);
});
