#!/usr/bin/env node
// Which Way, Lord? (apps/watch/public/which-way.html): packs what its scenes need, so a phone loads it once:
//   data/which-way/people.json   his characters the story uses, every frame (4 bytes a block), undressed: js/which-way/people.js dresses them
//   data/which-way/places.json   the lesson kits to load, in order, and the voxel models some sets place themselves
// Run after changing js/which-way/story.js or people.js, or one of his characters:   node tools/which-way-build.mjs
// (then bump apps/watch/public/sw.js VERSION; npm test fails while the files are out of date).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { figureCells, modelVox, playerLesson } from "../workshop/scripts/three.mjs";
import { newLife, sceneOf, goOn, SCENES } from "../apps/watch/public/js/which-way/story.js";
import { filesOf } from "../apps/watch/public/js/which-way/people.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), OUT = path.join(ROOT, "apps/watch/public/data/which-way");
// The kits, in an order that works: a later one builds on the ones before it.
export const KITS = ["believe", "places-bible", "places-world", "latin", "east", "town", "places", "pentecost", "life-of-jesus", "risen", "the-church", "how-we-live", "mercy", "sacraments", "healing-and-marriage", "heaven-home", "doing-good", "jesus-prayer",
  "constantine-free", "church-life", "lent-easter", "what-is-prayer", "icon-screen", "ash-wednesday", "party-live", "saints", "brave-martyrs", "teachers-monks", "teachers-monks-2", "knights-friars", "knights-friars-2", "clean-monday", "middle-benedict", "history-saints", "mary", "how-we-pray", "whole-world", "life-road", "life-military"];

/** Every scene the story can show: each life it can start, walked down every road by chance, many times over. */
export function everyScene(lives = 3000) {
  const seen = new Map();
  for (let i = 0; i < lives; i++) {
    const L = newLife(i * 7919 + 13); let h = i;
    for (let n = 0; n < 200; n++) {
      const s = sceneOf(L), key = [s.id, s.place, L.sex, L.rite, L.job, L.branch, L.officer, L.mil, L.family, L.want, L.where, L.vow, L.calling, L.sisterWork, L.hermit, L.married, L.single, JSON.stringify(s.opts ?? {}), s.say].join("|");
      if (!seen.has(key)) seen.set(key, { scene: s, life: structuredClone(L) });
      if (s.end) break;
      const c = s.choices.filter((x) => !x.stay); h = (h * 48271 + 11) % 2147483647;
      goOn(L, s, c.length ? c[h % c.length] : null);
    }
  }
  return [...seen.values()];
}

export function build() {
  const scenes = everyScene(), figs = new Map(), sets = new Map(), models = new Set(), foods = new Set();
  for (const { scene } of scenes) {
    for (const c of Object.values(scene.cast ?? {})) for (const f of filesOf(c)) if (!figs.has(f)) figs.set(f, figureCells(f, null));
    for (const p of Object.values(scene.props ?? {})) if (p.model) models.add(p.model);
    for (const f of scene.opts?.food ?? []) foods.add(f);
    if (!sets.has(scene.place)) sets.set(scene.place, scene);
  }
  const people = {};
  for (const [slug, frames] of [...figs].sort(([a], [b]) => a.localeCompare(b))) {
    if (!frames) continue;
    const pal = [], num = (c) => { let i = pal.indexOf(c); if (i < 0) i = pal.push(c) - 1; return i; };
    people[slug] = { frames: frames.map((f) => Buffer.from(f.flatMap(([x, y, z, c]) => [(x + 32) * 2, y * 2, (z + 32) * 2, num(c)])).toString("base64")), pal };
  }
  const places = { kits: KITS, vox: {}, foods: {}, models: {}, sets: {} }, none = { recording: () => null, ttsUrl: () => null, fileUrl: () => null };
  for (const [set, scene] of [...sets].sort(([a], [b]) => a.localeCompare(b))) {
    const { stage } = playerLesson({ title: "Which Way, Lord?", stage: { set, ...(scene.opts ?? {}), food: undefined }, sections: [{ id: "a", say: "Hello." }] }, null, none, { preview: false }).lesson;
    places.statues ??= stage.statues;
    const own = Object.fromEntries(["models", "crowd", "supper"].filter((k) => stage[k]).map((k) => [k, stage[k]]));
    if (own.models) { Object.assign(places.models, own.models); own.models = Object.keys(own.models); }   // each model once: the same houses and trees stand in many places
    if (Object.keys(own).length) places.sets[set] = own;
  }
  for (const m of [...models].sort()) places.vox[m] = modelVox(m);
  for (const f of [...foods].sort()) if (!(places.foods[f] = modelVox(f))) throw new Error(`No dish "${f}".`);
  return { "people.json": JSON.stringify(people), "places.json": JSON.stringify(places), sets: [...sets.keys()], figures: Object.keys(people), rooms: Object.keys(SCENES).length };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const b = build(); fs.mkdirSync(OUT, { recursive: true });
  for (const f of ["people.json", "places.json"]) { fs.writeFileSync(path.join(OUT, f), b[f]); console.log(f, Math.round(b[f].length / 1024), "KB"); }
  console.log(`${b.rooms} scenes, ${b.sets.length} places, ${b.figures.length} figures`); console.log(b.figures.join(" "));
}
