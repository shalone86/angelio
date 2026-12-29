#!/usr/bin/env node
// The cats and dogs are one design everywhere (his picks, Dec 28): the code that builds them lives in workshop/three/core.js between
// "pets:begin" and "pets:end", and this copies it into the games' animals.js (Diorama, Monastery Porter, Procession).
// Run: node tools/pets.mjs, then node tools/lesson-animals.mjs. hub/test/pets.test.js fails until you do.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const MASTER = "hub/public/games/diorama/animals.js", COPIES = ["apps/porter/public/js/animals.js", "apps/procession/public/js/animals.js"];
export function petsBlock(core = read("workshop/three/core.js")) {
  const a = core.indexOf("\n", core.indexOf("  // pets:begin")) + 1, b = core.indexOf("  // pets:end");
  if (a < 1 || b < a) throw new Error("core.js has no pets:begin / pets:end lines");
  return core.slice(a, b).replace(/^ {2}/gm, "");
}
export function withPets(src, block = petsBlock()) {
  const a = src.indexOf("\n", src.indexOf("// pets:begin")) + 1, b = src.indexOf("// pets:end");
  if (a < 1 || b < a) throw new Error("animals.js has no pets:begin / pets:end lines");
  return src.slice(0, a) + block + src.slice(b);
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = withPets(read(MASTER)); fs.writeFileSync(path.join(ROOT, MASTER), out);
  for (const f of COPIES) { const head = read(f).split("\n")[0]; fs.writeFileSync(path.join(ROOT, f), head + "\n" + out); }
  console.log("pets: the games' cats and dogs are the lessons' ones.");
}
