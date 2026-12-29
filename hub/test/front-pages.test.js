// The learning apps' front pages (kit/front.js): every topic and lesson has its own picture, no picture is left over,
// and the service worker keeps them all for offline. Articulate keeps its own cream front page: the owner asked for it (Dec 28, 2026).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { PIECES, toVox } from "../../tools/front-pics/vox.mjs";
import { checklistSlugs } from "../public/js/art-content.js";

const load = (app, file) => import(`../../apps/${app}/public/js/${file}.js`);
const ids = (list) => list.map((x) => x.id);
const topics = (list) => list.map((g) => `topic-${g.n ?? g.id}`);
const LESSONS = {
  snap: async () => { const p = await load("snap", "prek"), t = await load("snap", "twenty"), m = await load("snap", "problems"); return [...topics(p.TOPICS), ...ids([...p.PREK_LEVELS, ...t.TWENTY_LEVELS, ...m.LEVELS])]; },
  regroup: async () => { const m = await load("regroup", "math"), s = await load("regroup", "sense"), e = await load("regroup", "estimate"); return [...topics(m.WORLDS), "topic-sense", ...ids([...m.STAGES, ...s.SENSE_LEVELS, ...e.EST_LEVELS])]; },
  doubles: async () => { const m = await load("doubles", "doubles"); return [...topics(m.WORLDS), ...ids(m.STAGES)]; },
  fractions: async () => { const m = await load("fractions", "fractions"); return [...topics(m.GRADES), ...ids(m.STAGES)]; },
  maps: async () => { const m = await load("maps", "maps"); return [...topics(m.GRADES), ...ids(m.LEVELS)]; },
  measure: async () => { const m = await load("measure", "measure"); return [...topics(m.GRADES), ...ids(m.LEVELS)]; },
  grammar: async () => { const m = await load("grammar", "grammar"); return [...topics(m.WORLDS), ...ids(m.STAGES)]; },
  letters: async () => { const m = await load("letters", "reading"); return [...topics(m.GRADES), ...ids(m.STAGES)]; },
  read: async () => { const m = await load("read", "reading"); return [...topics(m.GRADES), ...ids(m.STAGES)]; },
  spell: async () => { const m = await load("spell", "spelling"); return [...topics(m.GRADES), ...ids(m.LEVELS)]; },
  write: async () => { const m = await load("write", "writing"); return [...topics(m.GRADES), ...ids(m.LEVELS)]; },
};
for (const [app, list] of Object.entries(LESSONS)) test(`${app}: a picture for every lesson, and no extras`, async () => {
  const dir = `../apps/${app}/public`, code = fs.readFileSync(`${dir}/js/app.js`, "utf8");
  const have = fs.readdirSync(`${dir}/pics`).map((f) => f.replace(".webp", "")), want = new Set(await list());
  assert.deepEqual([...want].filter((id) => !have.includes(id)), [], "lessons without a picture: add them to tools/front-pics/scenes and draw them");
  // Read Aloud's stories come from the Studio while the app runs, and Free play is a link, not a topic with lessons.
  const known = (n) => n === "hero" || want.has(n) || code.includes(n) || (app === "read" && n.startsWith("story-")) || (app === "snap" && n === "topic-free");
  assert.deepEqual(have.filter((n) => !known(n)), [], "pictures nothing shows");
  const listed = [...fs.readFileSync(`${dir}/sw.js`, "utf8").matchAll(/"pics\/([\w-]+)\.webp"/g)].map((m) => m[1]);
  assert.deepEqual(listed.sort(), have.sort(), "sw.js keeps every picture");
});

test("the pieces in the pictures are on the Drawings checklist, each with its .vox", () => {
  const slugs = checklistSlugs();
  for (const [slug, make] of Object.entries(PIECES)) {
    assert.ok(slugs.includes(slug), slug);
    assert.ok(fs.existsSync(`public/studio/lesson3d/${slug}.vox`), `${slug}.vox: run node tools/front-pics/vox.mjs`);
    assert.ok(toVox(make()).size.every((n) => n <= 256));
  }
});
