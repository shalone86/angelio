// Every page script parses as a module. One stray "};" left by a merge stops a whole app at "Loading…", and the other
// tests import only an app's logic files, never its app.js (Measure was stuck like that from Dec 4 to Dec 6).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";

const root = new URL("../../", import.meta.url).pathname;
function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (e.name !== "kit" && e.name !== "vendor" && e.name !== "node_modules") walk(p, out); } // kit copies match kit/ (npm run kit-check)
    else if (e.name.endsWith(".js") && !e.name.endsWith(".min.js")) out.push(p);
  }
  return out;
}
const files = [path.join(root, "kit"), path.join(root, "hub/public/js"), ...fs.readdirSync(path.join(root, "apps")).map((a) => path.join(root, "apps", a, "public/js"))]
  .filter((d) => fs.existsSync(d)).flatMap((d) => walk(d));

const check = (file) => new Promise((resolve) => {
  const p = spawn(process.execPath, ["--check", "--input-type=module"], { stdio: ["pipe", "ignore", "pipe"] });
  let err = "";
  p.stderr.on("data", (d) => { err += d; });
  p.on("close", (code) => resolve(code === 0 ? null : `${path.relative(root, file)}: ${err.split("\n").find((l) => /Error/.test(l)) ?? err.slice(0, 200)}`));
  p.stdin.end(fs.readFileSync(file));
});

test("every app's page scripts parse", async () => {
  assert.ok(files.length > 100, "found the scripts");
  const broken = [];
  for (let i = 0; i < files.length; i += 12) broken.push(...(await Promise.all(files.slice(i, i + 12).map(check))).filter(Boolean));
  assert.deepEqual(broken, []);
});
