// People who kneel (bow.js): his poses file's kneel frame, the head bowed forward by the game (the master trick: castModel look "down").
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { readVox, toScene } from "../public/js/vox.js";
import { KNEEL_FRAME, BODIES, frameDrawn, kneelModel, withKneels, kneelNames, splitHead, bowAngle, BOW } from "../public/js/bow.js";

const read = (path) => readVox(fs.readFileSync(new URL(`../../../${path}`, import.meta.url)));
const frame = (n) => ({ size: [8, 8, 8], voxels: [[n, 0, 0, 1], [n, 1, 0, 2]] });
const sheet = (drawn = true) => ({ vox: { frames: Array.from({ length: 12 }, (_, i) => frame(i === KNEEL_FRAME ? (drawn ? 9 : 3) : i)), palette: [null, "#fff", "#000"] }, fps: 4 }); // (undrawn: it repeats frame 4, the one before)

test("the kneel is frame 5 (index 4) of the body's poses file", () => {
  assert.equal(KNEEL_FRAME, 4);
  const k = kneelModel({ "man-poses": sheet(true) }, "man");
  assert.equal(k.vox.frames.length, 1); assert.equal(k.vox.frames[0].voxels[0][0], 9);
});

test("a kneel that is not drawn (a copy of the frame before it) or no file: none", () => {
  assert.equal(kneelModel({ "man-poses": sheet(false) }, "man"), null);
  assert.equal(kneelModel({}, "man"), null);
  assert.equal(frameDrawn([], 4), false);
});

test("withKneels adds <body>-pose-kneel; kneelNames tries it before the old kneel, and the old one only after", () => {
  const m = withKneels({ "man-poses": sheet(true), "man-kneel": { vox: {} } });
  assert.ok(m["man-pose-kneel"] && m["man-kneel"] && !m["woman-pose-kneel"]);
  assert.deepEqual(kneelNames("man"), ["man-pose-kneel", "man-kneel", "man-idle"]);
  assert.deepEqual(kneelNames(["man-beard", "man"]).slice(0, 2), ["man-beard-pose-kneel", "man-pose-kneel"]);
  assert.equal(BODIES.length, 7); assert.ok(BODIES.includes("grandfather") && BODIES.includes("grandmother"));
});

test("the head: found from the eyes, whole and only the head, on a pivot at the neck", () => {
  for (const f of ["art/vox/man-poses.vox", "art/vox/woman-poses.vox", "art/vox/child-poses.vox", "art/vox/child-girl-poses.vox"]) {
    const v = read(f), cells = toScene(v, KNEEL_FRAME), sp = splitHead(cells);
    assert.ok(sp, f);
    assert.equal(sp.head.length + sp.body.length, cells.length, `${f}: nothing lost`);
    assert.ok(sp.head.length >= 25 && sp.head.length <= 100, `${f}: ${sp.head.length} voxels in the head`);
    assert.ok(sp.head.every((c) => c[1] > sp.neck - 1.01), `${f}: the head is above the neck`);
    assert.ok(sp.body.every((c) => c[1] < sp.neck + 1 || !sp.head.some((h) => h === c)), f);
    assert.ok(sp.head.some((c) => c[3].toLowerCase() === "#0066ff"), `${f}: the eyes are in it`);
    assert.ok(sp.body.length > 10, `${f}: a body is left`);
  }
});

test("his people who pray (the six new ones) split the same way", () => {
  for (const k of ["mother", "granny", "nun", "monk", "worker", "traveler"]) {
    const v = read(`hub/public/studio/variations/pray-${k}-kneel.vox`), sp = splitHead(toScene(v, 0));
    assert.ok(sp && sp.head.length >= 25 && sp.body.length > 10, k);
  }
});

test("no eyes, no split", () => assert.equal(splitHead([[0, 1, 0, "#ff0000"]]), null));

test("the bow is gentle: it eases in over a second, never reaches a nod, and sways a little", () => {
  assert.equal(bowAngle(0), 0);
  assert.ok(bowAngle(0.3) > 0 && bowAngle(0.3) < bowAngle(1.2));
  for (let t = 0; t < 60; t += 0.1) for (const seed of [0, 2, 5]) { const a = bowAngle(t, seed); assert.ok(a >= 0 && a < 0.6, `${t}: ${a}`); }
  assert.ok(Math.abs(bowAngle(3, 0) - bowAngle(3, 2)) > 0.001, "each person sways on their own beat");
  assert.ok(BOW > 0.2 && BOW < 0.6);
});

test("church.js uses it for kneeling and loads the poses files", () => {
  const src = fs.readFileSync(new URL("../public/js/church.js", import.meta.url), "utf8");
  assert.ok(/from "\.\/bow\.js"/.test(src) && /kneelNames\(/.test(src) && /splitHead\(/.test(src) && /bowAngle\(/.test(src));
  assert.ok(/POSE_BODIES\.map\(\(b\) => `\$\{b\}-poses`\)/.test(src));
});
