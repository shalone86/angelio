// A chef holds nothing: the saint's sign (spoon, pot, branch...) is a small plaque in the kitchen's backdrop (chef-signs.js),
// built by scene.js `setChef`. St. Brigid keeps her cross of rushes in her model, so she has no plaque.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
const { CHEFS } = await import("../public/js/chefs.js");
const { SIGN_ART, SIGN_IDS, signOf, buildChefSign, SIGN_AT, SIGN_AT_CLOSE, COLS, ROWS } = await import("../public/js/chef-signs.js");
const THREE = (() => { const m = { exports: {} }; new Function("module", "exports", fs.readFileSync(new URL("../public/vendor/three-r128.min.js", import.meta.url), "utf8"))(m, m.exports); return m.exports; })();
const read = (f) => fs.readFileSync(new URL(f, import.meta.url), "utf8");

test("every chef but St. Brigid has a sign picture, and nobody else does", () => {
  for (const c of CHEFS) {
    if (c.id === "brigid") { assert.equal(signOf(c.id), null, "Brigid keeps her cross in her model"); continue; }
    const art = signOf(c.id);
    assert.ok(art, `${c.id} has a sign`);
    assert.equal(art.length, ROWS, `${c.id}: ${ROWS} rows`);
    for (const row of art) assert.equal(row.length, COLS, `${c.id}: rows are ${COLS} wide`);
    assert.ok(art.join("").replace(/\./g, "").length > 12, `${c.id}: the picture is not empty`);
  }
  assert.deepEqual([...SIGN_IDS].sort(), CHEFS.filter((c) => c.id !== "brigid").map((c) => c.id).sort());
});

test("the signs are all different pictures", () => {
  assert.equal(new Set(Object.values(SIGN_ART).map((a) => a.join("|"))).size, SIGN_IDS.length);
});

test("a plaque builds with the real three.js, lights nothing, hangs in front of the back wall and behind the counter's front, and swaps clean", () => {
  const scene = new THREE.Scene();
  for (const id of SIGN_IDS) for (const closeUp of [false, true]) {
    const s = buildChefSign(THREE, scene, id, { closeUp });
    assert.ok(s, id);
    let lights = 0, meshes = 0; s.group.traverse((o) => { if (o.isLight) lights++; if (o.isMesh) meshes++; });
    assert.equal(lights, 0); assert.ok(meshes >= 1 && meshes < 8, `${id}: ${meshes} meshes`);
    const at = closeUp ? SIGN_AT_CLOSE : SIGN_AT;
    assert.deepEqual([s.group.position.x, s.group.position.y, s.group.position.z], [at.x, at.y, at.z], "same spot for every chef");
    assert.ok(at.z < -1.4, "never over the counter or the stations");
    s.dispose();
  }
  assert.equal(scene.children.length, 0, "dispose takes it off the scene");
  assert.equal(buildChefSign(THREE, scene, "brigid"), null);
});

test("scene.js hangs the sign in setChef, swaps it, and frees it; the service worker lists the module", () => {
  const scene = read("../public/js/scene.js");
  assert.match(scene, /import \{ buildChefSign \} from "\.\/chef-signs\.js"/);
  assert.match(scene, /chefSign\?\.dispose\(\); chefSign = buildChefSign\(THREE, scene, chefObj\.id/);
  assert.match(scene, /decor\.dispose\(\);\s*chefSign\?\.dispose\(\)/);
  assert.match(read("../public/sw.js"), /"js\/chef-signs\.js"/);
});

test("the chefs hold nothing in their models (only St. Brigid keeps her cross)", () => {
  const py = read("../../../tools/char-variation.py");
  const body = py.slice(py.indexOf("def kitchen_chef("), py.indexOf("KITCHEN_CHEFS = ("));
  const props = body.match(/_kitchen_props\(/g) ?? [];
  assert.equal(props.length, 1, "only Brigid's cross goes through _kitchen_props");
  assert.match(body, /kind == "brigid"[\s\S]*_kitchen_props\(/);
});
