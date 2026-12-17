// The Studio's "Characters & props" list (tools/asset-list.mjs) must match the code, so models can trust it
// before making anything new. If this fails: node tools/asset-list.mjs, then commit the two files it writes.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { collect, codeView, OUT_JSON, OUT_MD } from "../../tools/asset-list.mjs";
import { CHECKLISTS } from "../public/js/art-content.js";

const ROOT = path.join(import.meta.dirname, "..", "..");
const saved = JSON.parse(fs.readFileSync(path.join(ROOT, OUT_JSON), "utf8"));
const fresh = await collect();
const KINDS = new Set(["character", "animal", "prop", "place"]);

test("the list is up to date with the code (run node tools/asset-list.mjs)", () => {
  assert.deepEqual(codeView(saved), codeView(fresh));
});

test("every item has a unique slug, a name and a known kind", () => {
  const seen = new Set();
  for (const it of saved.items) {
    assert.ok(it.slug && !seen.has(it.slug), `duplicate or empty slug: ${it.slug}`);
    seen.add(it.slug);
    assert.ok(it.name, `${it.slug} has no name`);
    assert.ok(KINDS.has(it.kind), `${it.slug} has kind ${it.kind}`);
    assert.ok(Array.isArray(it.uses) && Array.isArray(it.made), `${it.slug} needs uses and made lists`);
  }
  assert.equal(saved.count, saved.items.length);
});

test("everything on the Drawings checklists is on the list", () => {
  const slugs = new Set(saved.items.map((it) => it.slug));
  for (const g of CHECKLISTS) for (const it of g.items) assert.ok(slugs.has(it.slug), `${it.slug} (${g.title}) missing`);
});

test("the 3D lessons' rooms and props are on the list", () => {
  const names = new Set(saved.items.flatMap((it) => [it.slug, it.aka].filter(Boolean)));
  const core = fs.readFileSync(path.join(ROOT, "workshop/three/core.js"), "utf8");
  const src = core.slice(core.indexOf("const SETS = {"), core.indexOf("root.LessonCore ="));
  assert.ok(src.length > 100, "couldn't find SETS and PROPS in core.js");
  for (const m of src.matchAll(/^ {4}"?([\w-]+)"?\(THREE/gm)) assert.ok(names.has(m[1]) || names.has(`lesson-${m[1]}`), `3D ${m[1]} missing`);
});

test("the notes for models are written and point to the list", () => {
  const md = fs.readFileSync(path.join(ROOT, OUT_MD), "utf8");
  assert.match(md, /node tools\/asset-list\.mjs/);
  assert.match(fs.readFileSync(path.join(ROOT, "CLAUDE.md"), "utf8"), /characters-and-props\.md/);
});

test("the page is linked from the Studio and the Lesson Studio", () => {
  for (const f of ["index.html", "fluency.html", "jesse.html", "reading.html", "candles/index.html", "diorama/index.html", "draw/draw.js"]) {
    assert.match(fs.readFileSync(path.join(ROOT, "hub/public/studio", f), "utf8"), /assets\//, `studio/${f} has no link`);
  }
  assert.match(fs.readFileSync(path.join(ROOT, "workshop/studio/index.html"), "utf8"), /id="tab-assets"/);
  assert.match(fs.readFileSync(path.join(ROOT, "workshop/studio/server.mjs"), "utf8"), /studio', 'assets', 'index\.html'/);
});
