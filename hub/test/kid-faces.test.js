// The kid faces' looks (tools/kid-faces.mjs): 4 looks per face, each with its picture, kept when saved and synced.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { FACES, FACE_LOOKS, ALL_FACES, isFace, faceEmoji, faceName, faceHtml, addKid, updateKid, kidsState } from "../../kit/kids.js";
import { RECIPES, allFaces, OUT_DIR } from "../../tools/kid-faces.mjs";

process.chdir(new URL("../..", import.meta.url).pathname);

test("every face has 4 looks, each with a recipe and its own name", () => {
  assert.deepEqual(Object.keys(FACE_LOOKS), FACES);
  const ids = Object.values(FACE_LOOKS).flatMap((f) => f.looks.map((l) => l.id));
  assert.equal(ids.length, FACES.length * 4);
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(Object.keys(RECIPES).sort(), [...ids].sort());
  const names = Object.values(FACE_LOOKS).flatMap((f) => f.looks.map((l) => l.name));
  assert.equal(new Set(names).size, names.length);
  for (const { looks } of Object.values(FACE_LOOKS)) {
    const extras = looks.map((l) => RECIPES[l.id].extra[0]);
    assert.equal(new Set(extras).size, 4, `${looks[0].id}: each look wears something different`);
  }
});

test("the pictures are made and up to date (run node tools/kid-faces.mjs)", () => {
  const want = allFaces();
  for (const { file, svg } of want) assert.equal(fs.readFileSync(`${OUT_DIR}/${file}`, "utf8"), svg, file);
  assert.equal(fs.readdirSync(OUT_DIR).filter((f) => f.endsWith(".svg")).length, want.length);
});

test("a look is a face: saved, shown as its picture, its emoji as the fallback", () => {
  assert.ok(isFace("lion-2") && isFace("🦁") && !isFace("lion-9") && !isFace("👾"));
  assert.equal(ALL_FACES.length, FACES.length * 5);
  assert.equal(faceEmoji("cat-3"), "🐱");
  assert.equal(faceEmoji("🐱"), "🐱");
  assert.equal(faceName("cat-2"), "Black cat with a crown");
  assert.equal(faceHtml("🐸"), "🐸");
  assert.match(faceHtml("frog-1"), /<img class="face-look" src="\/faces\/frog-1\.svg" alt="🐸"/);
  const mem = new Map(), store = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
  const a = addKid(store, { name: "Ann", face: "lion-3" });
  const b = addKid(store, { name: "Ben", face: "🦁" });
  updateKid(store, b.id, { face: "lion-1" });
  updateKid(store, a.id, { face: "nope" }); // an unknown face changes nothing
  const st = kidsState(store);
  assert.deepEqual(st.list.map((k) => k.face), ["lion-3", "lion-1"]);
});
