// Deploy one app:  npm run deploy -- watch   (or hub, letters, …)
// Refuses when there's uncommitted work, so what's live is always in git and easy to roll back.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
const name = process.argv[2];
// "courses" is the grown-up site (courses/, catholiccourses.org): by hand only, the workflow never sends it.
const dir = name === "hub" || name === "courses" ? name : `apps/${name}`;
if (!name || !fs.existsSync(`${dir}/wrangler.jsonc`)) {
  console.error(`Which app? One of: hub, courses, ${fs.readdirSync("apps").join(", ")}`);
  process.exit(1);
}
if (name === "courses") {                                              // its lessons' click-alongs are made, not kept in git
  const lacks = JSON.parse(fs.readFileSync("courses/public/data/lessons.json", "utf8")).lessons.filter((l) => !fs.existsSync(`courses/public/media/${l.slug}.json`));
  if (lacks.length) { console.error(`Not deploying: no click-along for ${lacks.map((l) => l.slug).join(", ")}. Run: node courses/lessons.mjs`); process.exit(1); }
}
const dirty = execFileSync("git", ["status", "--porcelain", "--", dir], { encoding: "utf8" }).trim();
if (dirty) { console.error(`Not deploying: ${dir} has uncommitted changes. Commit them first:\n${dirty}`); process.exit(1); }
execFileSync(process.execPath, [path.resolve("node_modules/wrangler/bin/wrangler.js"), "deploy", ...process.argv.slice(3)], { cwd: dir, stdio: "inherit" });
