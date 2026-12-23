// His note, Dec 23: "There's some flickering in processions outfits." The helpers' capes, sashes, pennants and lanterns sat
// at fixed spots, inside or face to face with some of his models, and showed and hid as the walk frames changed. Now
// crew-fit.js fits them to the body on every frame: checked here on every helper model he has.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { crewFit, accessoryBoxes, STANDIN_BODY } from "../public/js/crew-fit.js";
import { readVox, toScene } from "../public/js/vox.js";
import { CREW } from "../public/js/crew.js";

const root = new URL("../../../", import.meta.url);
const file = (slug) => [`hub/public/studio/variations/${slug}.vox`, `art/vox/${slug}.vox`].map((p) => new URL(p, root)).find((u) => fs.existsSync(u));
/** Every frame's cells of a model, centered as road.js meshFor centers it. */
function framesOf(slug) {
  const f = file(slug); if (!f) return null;
  const v = readVox(fs.readFileSync(f)), all = v.frames.flatMap((_, i) => toScene(v, i));
  const mid = (k) => (Math.min(...all.map((c) => c[k])) + Math.max(...all.map((c) => c[k]))) / 2, cx = mid(0), cz = mid(2);
  return v.frames.map((_, i) => toScene(v, i).map(([x, y, z, c]) => [x - cx, y, z - cz, c]));
}
const touches = (b, c) => { // a box [w, h, d, x, y (bottom), z] and a voxel cell overlap or share a face
  const [w, h, d, x, y, z] = b, e = 0.001;
  return Math.abs(c[0] - x) <= w / 2 + 0.5 + e && c[1] + 0.5 >= y - e && c[1] - 0.5 <= y + h + e && Math.abs(c[2] - z) <= d / 2 + 0.5 + e;
};
const inside = (b, c) => { const [w, , d, x, , z] = b; return Math.abs(c[0] - x) + 0.5 < w / 2 && Math.abs(c[2] - z) + 0.5 < d / 2; }; // (the belt goes round the body: the body is within it, never at its edge)

test("on every helper model, a cape or pennant hangs clear behind the body and a sash or lantern belt wraps clear outside it", () => {
  let checked = 0;
  for (const c of CREW) {
    for (const slug of [`crew-${c.id}-walk`, `crew-${c.id}-idle`, c.voxWalk, c.voxIdle]) {
      const frames = framesOf(slug); if (!frames) continue;
      const fit = crewFit(frames);
      for (const kind of ["cape", "pennant"]) {
        const p = accessoryBoxes(kind, fit), boxes = [...p.fixed, ...p.flap.boxes.map((b) => [b[0], b[1], b[2], p.flap.at[0] + b[3], p.flap.at[1] + b[4], p.flap.at[2] + b[5]])];
        for (const b of boxes) for (const f of frames) for (const cell of f)
          assert.ok(!touches(b, cell), `${slug}: the ${kind} touches the body at ${cell.join(",")}`);
      }
      const flap = accessoryBoxes("sash", fit).flap; // the sash's hanging end, behind him
      for (const b of flap.boxes) for (const f of frames) for (const cell of f)
        assert.ok(!touches([b[0], b[1], b[2], flap.at[0] + b[3], flap.at[1] + b[4], flap.at[2] + b[5]], cell), `${slug}: the sash's end touches the body`);
      for (const kind of ["sash", "lantern"]) {
        const belt = accessoryBoxes(kind, fit).fixed[0];
        for (const f of frames) for (const cell of f) if (touches(belt, cell)) assert.ok(inside(belt, cell), `${slug}: the ${kind} belt meets the body's side at ${cell.join(",")}`);
      }
      checked++;
    }
  }
  assert.ok(checked >= 8, `checked ${checked} models`);
});

test("with no model yet, the stand-in's fit is used", () => {
  assert.deepEqual(crewFit([]), STANDIN_BODY);
  assert.ok(accessoryBoxes("cape").fixed.length && accessoryBoxes("nothing") === null);
});

test("the sash's belt and strap stay on the chest, under the chin, on every helper (his photo, Dec 23: the groundskeeper's crossed his face)", () => {
  let checked = 0;
  for (const c of CREW) for (const slug of [`crew-${c.id}-walk`, `crew-${c.id}-idle`]) {
    const frames = framesOf(slug); if (!frames) continue;
    const fit = crewFit(frames), eyes = frames.flat().filter((q) => ["#0066ff", "#0b346e"].includes(String(q[3]).toLowerCase())).map((q) => q[1]);
    assert.ok(eyes.length, `${slug} has eyes`);
    const chin = Math.min(...eyes) - 1.5;
    for (const kind of ["sash", "lantern"]) for (const b of accessoryBoxes(kind, fit).fixed) {
      const [, h, , , y, , , rz] = b, reach = rz ? (h * Math.cos(rz) + b[0] * Math.sin(rz)) / 2 + y + h / 2 : y + h;
      assert.ok(reach <= chin + 0.01, `${slug}: the ${kind} reaches ${reach.toFixed(2)}, the chin is ${chin}`);
    }
    checked++;
  }
  assert.ok(checked >= 4, `checked ${checked}`);
});
