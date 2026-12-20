// Array/String .at(-1) throws on Safari before 15.4 and Chrome before 92 (old iPads): our own files use [length - 1] or .slice(-1)[0].
// The shared kit copies and the synced 3D engine are not scanned here (they have their own masters).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const SKIP = new Set(["kit", "lesson3d", "vendor", "node_modules"]);
function* walk(dir) {
  for (const n of readdirSync(dir)) {
    if (SKIP.has(n)) continue;
    const p = join(dir, n), st = statSync(p);
    if (st.isDirectory()) yield* walk(p);
    else if (/\.(js|mjs|html)$/.test(n) && !/\.min\.js$/.test(n)) yield p;
  }
}

test("no .at(-…) in the apps' and hub's own browser files", () => {
  const dirs = readdirSync(join(root, "apps")).map((a) => join(root, "apps", a, "public"))
    .concat(["js", "games", "stickers", "trip", "read-together"].map((d) => join(root, "hub/public", d)));
  const bad = [];
  for (const d of dirs) if (existsSync(d)) for (const f of walk(d)) {
    readFileSync(f, "utf8").split("\n").forEach((l, i) => { if (/\.at\(\s*-/.test(l)) bad.push(`${f.slice(root.length + 1)}:${i + 1}`); });
  }
  assert.deepEqual(bad, [], "use list[list.length - 1] or list.slice(-1)[0]");
});
