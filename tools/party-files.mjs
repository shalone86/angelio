#!/usr/bin/env node
// The course parties for Watch & Sing: apps/watch/public/party/<course>.json, the file lesson3d.html plays (voice and models inside).
// The Lesson Studio must be running from this copy:   STUDIO=http://localhost:5178 node tools/party-files.mjs [course …]
// Its picture (party/<course>.jpg, 1280 x 720) is a still of the party. Then bump apps/watch/public/sw.js VERSION.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), OUT = path.join(ROOT, "apps/watch/public/party");
const { PARTIES } = await import("../apps/watch/public/js/party.js");
const { kitNames } = await import("../workshop/scripts/three.mjs");
const only = process.argv.slice(2);
// where each party is made: a course that is one of several `shelves:` says so in its course.yml, `partyFor:` names a section made of several courses, else <course>-3d/party
const YAML = createRequire(path.join(ROOT, "workshop/package.json"))("yaml"), COURSES = path.join(ROOT, "workshop/courses"), MADE = {};
for (const c of fs.readdirSync(COURSES)) { const f = path.join(COURSES, c, "course.yml"); if (!fs.existsSync(f)) continue; const y = YAML.parse(fs.readFileSync(f, "utf8")); for (const s of y?.shelves ?? []) if (s.party) MADE[s.watch] = `${c}/${s.party}`; if (y?.partyFor) MADE[y.partyFor] = `${c}/party`; }
fs.mkdirSync(OUT, { recursive: true });
for (const id of Object.keys(PARTIES)) {
  if (only.length && !only.includes(id)) continue;
  const r = await fetch(`${process.env.STUDIO || "http://localhost:5178"}/three?download=1&id=${MADE[id] || `${id}-3d/party`}`);
  const m = (await r.text()).match(/<script type="application\/json" id="lesson-data">([\s\S]*?)<\/script>/);
  if (!r.ok || !m) throw new Error(`The studio has no party for ${id}.`);
  const lesson = JSON.parse(m[1]), kits = kitNames(lesson).filter((k) => fs.existsSync(path.join(ROOT, "workshop/three/kits", `${k}.js`)));
  if (!lesson.sections.at(-1).loop) throw new Error(`${id}: the last section has no loop.`);
  const text = JSON.stringify({ v: 1, lesson, kits });
  fs.writeFileSync(path.join(OUT, `${id}.json`), text);
  console.log(`party/${id}.json ${(text.length / 1e6).toFixed(2)} MB${fs.existsSync(path.join(OUT, `${id}.jpg`)) ? "" : "   (its picture is missing)"}`);
}
