#!/usr/bin/env node
// Before making or changing a lesson's scenes: which characters, animals and props on the checklist
// (docs/characters-and-props.md) match the lesson's own words? So a scene uses the Augustine, cat or manger that
// already exists instead of a stand-in or a new one (owner's rule, Dec 19, 2026).
//   node tools/cast-check.mjs <course>/<lesson> [--all]
// Lists every checklist line whose name shares a telling word (one that names few things) with the lesson (its title, what is said, cast and scene
// names), marks the ones the lesson already uses, and warns when a name in the lesson has a character it doesn't use.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const arg = process.argv[2];
if (!arg) { console.error("usage: node tools/cast-check.mjs <course>/<lesson>"); process.exit(2); }
const yml = fs.readFileSync(path.join(ROOT, "workshop/courses", arg, "lesson.yml"), "utf8");
// characters and animals only, unless --all (props and places too: a longer list)
const ALL = process.argv.includes("--all");
let part = "";
const list = fs.readFileSync(path.join(ROOT, "docs/characters-and-props.md"), "utf8").split("\n")
  .filter((l) => { if (l.startsWith("## ")) part = l; return l.startsWith("- `") && (ALL || /Characters|Animals/.test(part)); });
const COMMON = new Set("the and for with from that this what when who his her their our not are was were has have had will can you your one two three day days year years time old new great holy saint st church people man woman child boy girl family father mother son god jesus christ lord little big good first last real about into over under more than them they she him its let lets see say says said tells tell told know look came come went made make give gave born birth birthday really before after around called name named right wrong true false which nine months month march december january".split(" "));
const words = (t) => new Set((t.toLowerCase().match(/[a-z]{4,}/g) ?? []).filter((w) => !COMMON.has(w)));
// the lesson's words: what is said and shown, not the comments
const said = words(yml.split("\n").filter((l) => !l.trim().startsWith("#")).join("\n").replace(/#[0-9a-f]{6}/gi, " "));
const used = new Set([...yml.matchAll(/(?:figure|kit|sheet):\s*["']?([\w-]+)/g)].map((m) => m[1]));
// only telling words count: one that names few things on the list (a saint's name, "manger"), not "bishop" or "point"
const seen = {};
for (const line of list) { const [, slug, name] = line.match(/^- `([^`]+)`: ([^(]*)/) ?? []; if (slug) for (const w of words(slug.replace(/-/g, " ") + " " + name)) seen[w] = (seen[w] ?? 0) + 1; }
const telling = (w) => seen[w] <= 6;
let warn = 0;
for (const line of list) {
  const [, slug, name] = line.match(/^- `([^`]+)`: ([^(]*)/) ?? [];
  if (!slug) continue;
  const hit = [...words(slug.replace(/-/g, " ") + " " + name)].filter((w) => said.has(w) && telling(w));
  if (!hit.length) continue;
  const has = used.has(slug), made = !/not made yet/.test(line);
  if (!has && made && /character|voxel|variation/i.test(line) && /idle/.test(slug)) warn++;
  console.log(`${has ? "  uses " : made ? "  HAVE " : "  (not made) "}${slug}: ${name.trim()}  [${hit.join(", ")}]`);
}
console.log(warn ? `\n${warn} character(s) marked HAVE match this lesson's words and are not in it: use them where the lesson shows that person.` : "\nEvery matching character is already in the lesson.");
