import { test } from "node:test";
import assert from "node:assert/strict";
import { houseWords, nunKind } from "../public/js/house.js";
import { VISITORS, WELCOMES, BUMP_LINES, OUTGOING, hintFor } from "../public/js/visitors.js";
import { STAGES } from "../public/js/stages.js";
import { PORTERS } from "../public/js/porters.js";
import { newGame, tick } from "../public/js/porter.js";

const LEFT = /brother|monk|monastery|Father Abbot|\babbot/i;

test("houseWords: brothers become sisters, whole words, capitals kept", () => {
  assert.equal(houseWords("Brother Francis lives here!", true), "Sister Frances lives here!");
  assert.equal(houseWords("I'm Brother Thomas.", true), "I'm Sister Teresa.");
  assert.equal(houseWords("The brothers and the Brothers, a monk, the monks, the monastery", true), "The sisters and the Sisters, a nun, the nuns, the convent");
  assert.equal(houseWords("Please ask Father Abbot first.", true), "Please ask Mother Abbess first.");
  assert.equal(houseWords("the Abbot's room, the abbot", true), "the Abbess's room, the abbess");
  assert.equal(houseWords("Wait for him: a brother walks out.", true), "Wait for her: a sister walks out.");
  assert.equal(houseWords("Brotherhood stays", true), "Brotherhood stays"); // whole words only
  assert.equal(houseWords("The bishop is visiting the brothers — welcome him in!", true), "The bishop is visiting the sisters — welcome him in!"); // (the bishop is still a he)
  assert.equal(houseWords("I'm the visiting abbot.", true), "I'm the visiting abbot.");
});
test("houseWords: with brothers (not a sister) nothing changes", () => {
  for (const t of ["Brother Francis, the monastery, Father Abbot", "wait for him"]) assert.equal(houseWords(t, false), t);
  assert.equal(houseWords("", true), "");
});
test("nunKind: a man's kind becomes a woman's", () => {
  assert.equal(nunKind("man"), "woman"); assert.equal(nunKind("grandfather"), "grandmother"); assert.equal(nunKind("woman"), "woman");
});

test("every string the kid sees or hears reads right in a convent", () => {
  const check = (t, what) => { const s = houseWords(t, true); assert.ok(!LEFT.test(s), `${what}: "${s}"`); };
  for (const v of VISITORS) {
    if (v.sisters) { // the visiting guests have their own words (the visitor from the other house is Father Abbot there)
      for (const [k, t] of Object.entries(v.sisters)) if (v.id === "abbot") assert.ok(!/brother|monk/i.test(t), `${v.id}.${k}`);
      continue;
    }
    for (const k of ["who", "line", "later", "reply"]) if (v[k]) check(v[k], `${v.id}.${k}`);
    for (const t of Object.values(v.why ?? {})) check(t, `${v.id}.why`);
    for (const rules of ["sunday", "guests", "night"]) check(hintFor(v, rules), `${v.id} hint`);
  }
  for (const t of [...WELCOMES, ...BUMP_LINES]) check(t, "line");
  for (const o of OUTGOING) { check(o.line, o.id); check(o.place, o.id); }
  for (const st of STAGES) for (const k of ["blurb", "say", "rule", "bell"]) check(st[k], `${st.id}.${k}`);
  for (const p of PORTERS.filter((p) => p.nun)) { check(p.blurb, p.id); check(p.say, p.id); }
  for (const t of ["Welcome guests at the gate & wait for brothers", "Someone is knocking at the monastery gate! Can you keep the gate? Pick a day.",
    "Watch for <b>brothers walking out</b> through the gate and wait for them first!", "Brother is heading out to the garden. Wait for him to pass the gate!"]) check(t, "app");
});

test("the visiting guests: the other house's abbot comes to a convent, the visiting abbot stays an abbot", () => {
  const mother = VISITORS.find((v) => v.id === "mother"), abbot = VISITORS.find((v) => v.id === "abbot");
  assert.match(mother.sisters.line, /Father Abbot, from the brothers' monastery/);
  assert.match(mother.sisters.why, /Father Abbot/);
  assert.equal(mother.sisters.kind, "grandfather");
  assert.match(abbot.sisters.line, /visiting abbot/); assert.match(abbot.sisters.line, /sisters/);
  assert.ok(!/abbess/i.test(Object.values(abbot.sisters).join(" ")));
});

test("a game with a sister porter: every visitor's words are the convent's, a brother's game is unchanged", () => {
  const seen = (porter) => { const out = []; for (let seed = 1; seed <= 30; seed++) { const g = newGame({ seed, stage: STAGES[seed % 3], porter }); for (let i = 0; i < 4000 && !g.over; i++) { tick(g, 0.1); out.push(...g.queue, ...(g.front ? [g.front] : [])); } } return out; };
  const n = seen(PORTERS.find((p) => p.id === "bell")), b = seen(PORTERS[0]);
  assert.ok(n.length > 10);
  for (const v of n) for (const t of [v.line, v.reply, v.later, v.why, v.who ?? ""]) assert.ok(!/brother|monk|monastery|Father Abbot/.test(t.replace(/^Father Abbot$|Father Abbot, from the brothers' monastery|Peace, Father Abbot! Welcome, welcome!|Welcome, Father! Peace to you and the brothers!|Father Abbot is visiting from the monastery/, "")), `${v.def}: ${t}`);
  assert.ok(n.some((v) => v.habit && /^(woman|grandmother)$/.test(v.kind) && /Sister (Frances|Teresa)/.test(v.line)));
  assert.ok(b.some((v) => v.def === "monk" && /Brother Francis/.test(v.line)));
  assert.ok(b.every((v) => !v.habit));
});

test("at a convent every robed visitor is a nun (never the monk model), and the abbot never wears Mother Abbess", async () => {
  const { visitorModels } = await import("../public/js/gate.js");
  for (const def of VISITORS.filter((d) => d.robe)) {
    const v = { def: def.id, kind: nunKind(def.kind), robe: def.robe, habit: true };
    assert.deepEqual(visitorModels(v).extra, ["nun"], def.id);
  }
  assert.deepEqual(visitorModels({ def: "mother", kind: "grandfather" }).extra, ["abbot", "monk"]);
  assert.deepEqual(visitorModels({ def: "mother", kind: "grandmother" }).extra, ["mother", "nun"]);
  assert.deepEqual(visitorModels({ def: "monk", kind: "man", robe: "#5a4030" }).extra, ["monk", "visitor-monk", "monk"]);
});
