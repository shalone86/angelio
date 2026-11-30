import { test } from "node:test";
import assert from "node:assert/strict";
import {
  isKidKey, kidsState, activeKid, addKid, updateKid, switchKid, removeKid, greeting, safeBack, mountFaceButton, KIDS_KEY, FACES,
} from "../public/js/kit/kids.js";

// A localStorage stand-in; `failOn(op, key, n)` makes one write throw, to test the rollback.
function mem(init = {}) {
  const m = new Map(Object.entries(init));
  const s = {
    failSet: null,
    get length() { return m.size; },
    key: (i) => [...m.keys()][i] ?? null,
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem(k, v) { if (s.failSet?.(k)) throw new Error("quota"); m.set(k, String(v)); },
    removeItem: (k) => { m.delete(k); },
    dump: () => Object.fromEntries(m),
  };
  return s;
}

test("isKidKey: app saves and shared stickers/bells are the kid's; voice, code and settings are the device's", () => {
  for (const k of ["grammar:v1", "porter:v1", "watch:v1", "articulation:v1", "snapsplit:v1", "newapp:v1", "angelio:stickers", "angelio:bells", "angelio:world", "angelio:diorama"]) assert.equal(isKidKey(k), true, k);
  for (const k of ["angelio:voice", "angelio:code", "angelio:world-sound", "angelio:world-intro", "angelio:reading-content", "angelio:admin", "angelio:kids", "angelio:kid:k1", "studio:reading:draft", "speech:model", "ls:draft:x", "", null, undefined]) assert.equal(isKidKey(k), false, String(k));
});

const A = { "grammar:v1": '{"levels":{"a":{"stars":3}}}', "angelio:stickers": '{"grammar/a":{"e":"🦄","big":true}}', "angelio:bells": '{"bells":120}' };

test("the first kid adopts the saves already on the device", () => {
  const s = mem({ ...A, "angelio:voice": "m", "angelio:code": "ABCD" });
  assert.equal(kidsState(s), null);
  const mia = addKid(s, { name: "  Mia ", face: "🦊", grade: "2" });
  assert.equal(activeKid(s).id, mia.id);
  assert.equal(mia.name, "Mia");
  for (const [k, v] of Object.entries(A)) assert.equal(s.getItem(k), v);
});

test("two kids swap back and forth: nothing lost, device keys untouched", () => {
  const s = mem({ ...A, "angelio:voice": "m", "angelio:code": "ABCD", "angelio:world-sound": "off" });
  const mia = addKid(s, { name: "Mia" });
  const leo = addKid(s, { name: "Leo", face: "🐸", grade: "K" });
  assert.equal(activeKid(s).id, mia.id);
  assert.equal(switchKid(s, leo.id), true);
  // Leo starts fresh…
  for (const k of Object.keys(A)) assert.equal(s.getItem(k), null);
  // …and earns his own things
  s.setItem("grammar:v1", '{"levels":{"b":{"stars":1}}}');
  s.setItem("angelio:bells", '{"bells":5}');
  s.setItem("regroup:v1", '{"x":1}');
  assert.equal(switchKid(s, mia.id), true);
  for (const [k, v] of Object.entries(A)) assert.equal(s.getItem(k), v);
  assert.equal(s.getItem("regroup:v1"), null);
  assert.equal(switchKid(s, leo.id), true);
  assert.equal(s.getItem("grammar:v1"), '{"levels":{"b":{"stars":1}}}');
  assert.equal(s.getItem("angelio:bells"), '{"bells":5}');
  assert.equal(s.getItem("regroup:v1"), '{"x":1}');
  assert.equal(s.getItem("angelio:stickers"), null);
  for (let i = 0; i < 4; i++) { switchKid(s, mia.id); switchKid(s, leo.id); }
  switchKid(s, mia.id);
  for (const [k, v] of Object.entries(A)) assert.equal(s.getItem(k), v);
  const d = s.dump();
  assert.equal(d["angelio:voice"], "m"); assert.equal(d["angelio:code"], "ABCD"); assert.equal(d["angelio:world-sound"], "off");
  assert.equal(activeKid(s).name, "Mia");
});

test("a failure part-way puts everything back", () => {
  const s = mem({ ...A, "angelio:voice": "m" });
  const mia = addKid(s, { name: "Mia" });
  const leo = addKid(s, { name: "Leo" });
  switchKid(s, leo.id); s.setItem("grammar:v1", '{"leo":1}'); switchKid(s, mia.id);
  const before = s.dump();
  // loading Leo's saves fails on the second key (after Mia's keys were cleared)
  let n = 0;
  s.failSet = (k) => k === "grammar:v1" && ++n === 1;
  assert.equal(switchKid(s, leo.id), false);
  s.failSet = null;
  assert.deepEqual(s.dump(), before);
  assert.equal(activeKid(s).id, mia.id);
  // and a stash that cannot be written stops before anything is cleared
  s.failSet = (k) => k.startsWith("angelio:kid:");
  assert.equal(switchKid(s, leo.id), false);
  s.failSet = null;
  assert.deepEqual(s.dump(), before);
  assert.equal(switchKid(s, leo.id), true); // works once storage works
  assert.equal(s.getItem("grammar:v1"), '{"leo":1}');
});

test("edit and remove kids", () => {
  const s = mem(A);
  const mia = addKid(s, { name: "Mia" });
  const leo = addKid(s, { name: "Leo" });
  updateKid(s, leo.id, { name: "Leopold", face: "🐰", grade: "3" });
  assert.deepEqual(kidsState(s).list.find((k) => k.id === leo.id), { ...leo, name: "Leopold", face: "🐰", grade: "3" });
  // removing the playing kid hands the device to the other and erases that kid's saves
  assert.equal(removeKid(s, mia.id), true);
  assert.equal(activeKid(s).id, leo.id);
  assert.equal(s.getItem("grammar:v1"), null);
  assert.equal(s.getItem("angelio:kid:" + mia.id), null);
  // the last kid removed: back to a plain one-kid device
  assert.equal(removeKid(s, leo.id), true);
  assert.equal(s.getItem(KIDS_KEY), null);
  assert.equal(kidsState(s), null);
});

test("greetings vary, name or not; back links stay on the site", () => {
  const seen = new Set();
  let last = -1;
  for (let i = 0; i < 40; i++) { const g = greeting({ name: "Mia" }, last); assert.notEqual(g.i, last); last = g.i; seen.add(g.text); assert.match(g.text, /Mia/); }
  assert.ok(seen.size >= 4);
  assert.ok(!/undefined/.test(greeting({ name: "" }).text));
  assert.equal(safeBack("/grammar/#/play/3"), "/grammar/#/play/3");
  for (const bad of ["https://evil.example", "//evil.example", "javascript:alert(1)", "", null, "/\\evil"]) assert.equal(safeBack(bad), "/");
  assert.ok(FACES.length >= 12);
});

test("the face button appears only with 2+ kids", () => {
  const made = [];
  const fakeDoc = () => {
    const bar = { prepend: (e) => made.push(e), querySelectorAll: () => [] };
    return {
      querySelector: (q) => (q === ".kid-face" ? null : bar), getElementById: () => ({}),
      createElement: () => ({ style: { setProperty() {} }, classList: { add() {} }, setAttribute() {} }),
      defaultView: { location: { pathname: "/grammar/", search: "", hash: "#/x" }, addEventListener() {} }, head: { appendChild() {} }, body: { appendChild() {} },
    };
  };
  const s = mem(A);
  assert.equal(mountFaceButton(fakeDoc(), s), null);
  addKid(s, { name: "Mia" });
  assert.equal(mountFaceButton(fakeDoc(), s), null); // one kid: nothing new
  addKid(s, { name: "Leo" });
  const a = mountFaceButton(fakeDoc(), s);
  assert.ok(a);
  assert.equal(a.href, "/kids/?back=%2Fgrammar%2F%23%2Fx");
  assert.equal(a.textContent, activeKid(s).face);
});
