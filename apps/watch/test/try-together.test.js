// "Try It Together": the no-screen ideas under the lessons.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { loadIdeas, cardHtml } from "../public/js/try-together.js";

const read = (p) => readFileSync(new URL(`../public/${p}`, import.meta.url), "utf8");
const ideas = JSON.parse(read("data/try-together.json"));

test("every idea belongs to a 3D lesson and has all its parts", () => {
  const lessons = new Set(JSON.parse(read("data/library.json")).lessons.filter((l) => l.lesson3d).map((l) => l.id));
  for (const [id, i] of Object.entries(ideas)) {
    assert.ok(lessons.has(id), id);
    for (const k of ["kind", "need", "scatter", "focus"]) assert.ok(i[k]?.trim(), `${id}: ${k}`);
  }
});

test("his rules: no timers or exact times, done right then", () => {
  for (const [id, i] of Object.entries(ideas)) {
    const words = `${i.need} ${i.scatter} ${i.focus}`.replace("where you will see it every day", "");   // a place for a picture, not a job for every day
    assert.doesNotMatch(words, /\b(timer|stopwatch|seconds?|minutes?|hours?|tomorrow|next day|all week|whole week|every day)\b/i, id);
  }
});

test("a song an idea opens is in the Songbook", () => {
  const cards = read("js/hymn-cards.js");
  for (const i of Object.values(ideas)) if (i.song) assert.ok(cards.includes(`"id": "${i.song}"`), i.song);
});

test("the words are escaped, and a failed load is tried again", async () => {
  assert.ok(cardHtml({ kind: "Game", need: "<b>", scatter: "a & b", focus: "c" }).includes("a &amp; b"));
  assert.deepEqual(await loadIdeas(async () => { throw new Error("offline"); }), {});
  assert.deepEqual(await loadIdeas(async () => ({ ok: true, json: async () => ({ x: 1 }) })), { x: 1 });
});
