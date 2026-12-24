// The pictures inside the learning apps' questions (tools/front-pics/questions.mjs): the app, the drawing list, the files
// and the offline list all agree, and every thing a question shows has a picture of its own.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { QUESTIONS } from "../../tools/front-pics/question-list.mjs";

const at = (p) => new URL(`../../apps/${p}`, import.meta.url);
for (const app of Object.keys(QUESTIONS)) test(`${app}: every question picture is drawn, used and kept offline`, async () => {
  const { FILES } = await import(at(`${app}/public/js/things.js`)), drawn = Object.keys(QUESTIONS[app]).sort();
  assert.deepEqual([...FILES].sort(), drawn);
  assert.deepEqual(fs.readdirSync(at(`${app}/public/things`)).map((f) => f.replace(".webp", "")).sort(), drawn);
  const listed = [...fs.readFileSync(at(`${app}/public/sw.js`), "utf8").matchAll(/"things\/([\w-]+)\.webp"/g)].map((m) => m[1]);
  assert.deepEqual(listed.sort(), drawn);
});
test("snap: every shape an answer shows is drawn, and every topic has a host", async () => {
  const { FILES, HOSTS, shapePic, longPic } = await import(at("snap/public/js/things.js")), { TOPICS, PREK_LEVELS, makePrekLevel } = await import(at("snap/public/js/prek.js"));
  const file = (html) => html.match(/things\/([\w-]+)\.webp/)[1];
  for (const t of TOPICS) assert.ok(HOSTS[t.id], t.id);
  const look = (v) => { if (Array.isArray(v)) v.forEach(look); else if (v?.shape && v?.color) assert.ok(FILES.includes(file(shapePic(v))), JSON.stringify(v)); };
  for (const l of PREK_LEVELS) for (let seed = 1; seed < 80; seed++) for (const q of makePrekLevel(l, seed)) {
    Object.values(q).forEach(look);
    if (q.dim === "long") for (const s of q.sizes) assert.ok(FILES.includes(file(longPic(q.thing, s))));
  }
});
test("snap: every thing in a question has a picture", async () => {
  const { THING_PICS } = await import(at("snap/public/js/things.js")), { WORLD, THINGS, PREK_LEVELS, makePrekLevel } = await import(at("snap/public/js/prek.js"));
  for (const e of [...WORLD.map((w) => w[1]), ...THINGS.map((t) => t[1])]) assert.ok(THING_PICS[e], e);
  for (const l of PREK_LEVELS) for (let seed = 1; seed < 80; seed++) for (const q of makePrekLevel(l, seed)) if (q.emoji) assert.ok(THING_PICS[q.emoji], `${l.id}: ${q.emoji}`);
});
