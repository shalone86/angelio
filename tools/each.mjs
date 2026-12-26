// Run every part's tests (hub, apps/*, template, workshop). Exits with an error if any fail.
// The workshop's test that plays every 3D lesson takes minutes, so it runs in parts side by side (LESSON_PART=1/16), one per processor core.
import { execFile } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
const LONG = "every 3D lesson opens and plays", PARTS = 16;
const dirs = ["hub", ...fs.readdirSync("apps").map((d) => `apps/${d}`), "template", "workshop"].filter((d) => fs.existsSync(`${d}/test`));
const run = (cwd, args, env = {}) => new Promise((done) => execFile(process.execPath, ["--test", ...args], { cwd, env: { ...process.env, ...env }, maxBuffer: 1 << 28 },
  (e, out) => done(e ? String(out).split("\n").filter((l) => /not ok|Error/.test(l)).slice(0, 10).join("\n") || String(e.message) : null)));
const failed = [], report = (name, err) => { if (err === null) console.log(`✓ ${name}`); else { failed.push(name); console.log(`✗ ${name}\n${err}`); } };
for (const d of dirs) {
  const files = fs.readdirSync(`${d}/test`).filter((f) => f.endsWith(".test.js")).map((f) => `test/${f}`);
  report(d, await run(d, d === "workshop" ? [`--test-skip-pattern=${LONG}`, ...files] : files));
}
if (dirs.includes("workshop")) {
  const parts = Array.from({ length: PARTS }, (_, i) => i + 1), errs = [];
  await Promise.all(Array.from({ length: Math.max(1, os.availableParallelism()) }, async () => {
    for (let p; (p = parts.shift()); ) { const e = await run("workshop", [`--test-name-pattern=${LONG}`, "test/three.test.js"], { LESSON_PART: `${p}/${PARTS}` }); if (e !== null) errs.push(`part ${p}/${PARTS}: ${e}`); }
  }));
  report("workshop: every 3D lesson", errs.length ? errs.join("\n") : null);
}
if (failed.length) { console.log(`\nFailed: ${failed.join(", ")}`); process.exit(1); }
console.log(`\nAll ${dirs.length} passed.`);
