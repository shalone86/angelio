#!/usr/bin/env node
// The animals that come by in the 3D lessons are the games' sculpted ones (owner's rule: reuse what's on the checklist,
// docs/characters-and-props.md), not new models. This copies the ones the lessons use into workshop/three/core.js
// (between the "animals:begin" and "animals:end" lines) and names their moving parts: a walker's four legs and tail,
// a bird's wings and legs. Run it after changing those animals; the workshop's test fails until you do.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { animalVariantById } from "../hub/public/games/diorama/animals.js";
import { critterVariantById } from "../apps/garden/public/js/critters.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CORE = path.join(ROOT, "workshop/three/core.js");
const r = (n) => Math.round(n * 100) / 100;

/** A four-legged walker (legs() comes first in its boxes: two boxes a leg). Its tail: what sticks out behind the body. */
function walker(v, { hip, tailFrom }) {
  const parts = {}, boxes = v.boxes.map((b, i) => {
    let [w, h, d, x, y, z, col, glow] = b;
    // the shepherd dog's collar shares its front face with the chest and flickers up close (his note, Dec 26): a little bigger in the lessons
    if (v.name === "Shepherd Dog" && col === "#c83838") { w = 2.7; d = 2; }
    let part = null;
    if (i < 8) { part = `leg${i >> 1}`; parts[part] ??= [x, hip, z]; }
    else if (tailFrom != null && z < tailFrom) { part = "tail"; parts.tail ??= [x, y, z]; }
    return [r(w), r(h), r(d), r(x), r(y), r(z), col, glow ? 1 : 0, part];
  });
  return { boxes, parts };
}
/** A bird: the thin pair at its sides are the wings (they open from the shoulder), the first four boxes its legs. */
function bird(v) {
  const parts = {}, boxes = v.boxes.map((b, i) => {
    const [w, h, d, x, y, z, col, glow] = b;
    let part = null;
    if (i < 4) part = "legs";
    else if (Math.abs(x) > 0.8 && w < 0.4 && d > 1.5) { part = x < 0 ? "wingL" : "wingR"; parts[part] = [r(x - Math.sign(x) * w / 2), r(y + h), r(z)]; }
    return [r(w), r(h), r(d), r(x), r(y), r(z), col, glow ? 1 : 0, part];
  });
  parts.legs = [0, 0.9, 0];
  return { boxes, parts };
}
const plain = (v) => ({ boxes: v.boxes.map(([w, h, d, x, y, z, col, glow]) => [r(w), r(h), r(d), r(x), r(y), r(z), col, glow ? 1 : 0, null]), parts: {} });

/** The lamb's ears end in the same plane as its wool, and flickered up close: a hair wider here. */
const earsOut = (v) => ({ ...v, boxes: v.boxes.map((b) => (Math.abs(b[3]) === 1.45 && b[0] === 1 ? [1.1, ...b.slice(1)] : b)) });
/** id → { name, move, unit (metres a box unit), boxes, parts }. unit keeps them their true size beside his 1.2 m people. */
export function lessonAnimals() {
  const A = animalVariantById, G = critterVariantById;
  const of = (v, how, move, unit) => ({ name: v.name, move, unit, ...how });
  return {
    "cat-a": of(A("cat-a"), walker(A("cat-a"), { hip: 1.4, tailFrom: -2 }), "walk", 0.085),
    "cat-b": of(A("cat-b"), walker(A("cat-b"), { hip: 1.4, tailFrom: -2 }), "walk", 0.085),
    // his sheep from the Diorama and Monastery Porter (his note on the lost sheep, Dec 21: use the good one, let it walk)
    "sheep-a": of(A("sheep-a"), walker(earsOut(A("sheep-a")), { hip: 1.75, tailFrom: -2.2 }), "walk", 0.115),
    "sheep-b": of(A("sheep-b"), walker(A("sheep-b"), { hip: 1.7, tailFrom: -2.2 }), "walk", 0.115),
    // the creatures who come to Brother's party
    ...Object.fromEntries([["goat-c", 0.115, 1.6], ["cow-b", 0.14, 1.8], ["dog-b", 0.1, 1.6], ["pig-a", 0.1, 1.2]].map(([id, unit, hip]) => [id, of(A(id), walker(A(id), { hip, tailFrom: -2.3 }), "walk", unit)])),
    ...Object.fromEntries([["duck-c", 0.085], ["duck-b", 0.085], ["goose-b", 0.1], ["chicken-b", 0.085]].map(([id, unit]) => [id, of(A(id), plain(A(id)), "walk", unit)])),
    "rabbit-a": of(A("rabbit-a"), plain(A("rabbit-a")), "hop", 0.07),
    "rabbit-c": of(A("rabbit-c"), plain(A("rabbit-c")), "hop", 0.07),
    "bird-b": of(G("bird-b"), bird(G("bird-b")), "fly", 0.085),
    "bird-c": of(G("bird-c"), bird(G("bird-c")), "fly", 0.085),
  };
}

export function animalsBlock() {
  const rows = Object.entries(lessonAnimals()).map(([id, a]) => `    ${JSON.stringify(id)}: ${JSON.stringify(a)},`);
  return ["  // animals:begin (made by tools/lesson-animals.mjs from the games' animals; don't edit by hand)", "  const ANIMALS = {", ...rows, "  };", "  // animals:end"].join("\n");
}
export function withBlock(src) {
  const a = src.indexOf("  // animals:begin"), b = src.indexOf("  // animals:end");
  if (a < 0 || b < 0) throw new Error("core.js has no animals:begin / animals:end lines");
  return src.slice(0, a) + animalsBlock() + src.slice(b + "  // animals:end".length);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const src = fs.readFileSync(CORE, "utf8"), out = withBlock(src);
  if (out !== src) fs.writeFileSync(CORE, out);
  console.log(out !== src ? "lesson-animals: core.js updated." : "lesson-animals: core.js already has them.");
}
