// His note (Dec 19): the Sacristan's button slid off in the animation. The cause: a single dark voxel on the stand-in's chest that
// existed in half the frames, and a pin that sat one row lower or higher as the body bobbed. Now every usher model (idle AND walk)
// keeps its brass pin on the same spot of the body in every frame, and the outfits' pieces (outfit-pieces.js) follow each frame's shoulders.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readVox } from "../public/js/vox.js";
import { USHERS } from "../public/js/ushers.js";
import { OUTFITS } from "../public/js/outfits.js";
import { fitOf, outfitPieces } from "../public/js/outfit-pieces.js";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const file = (slug) => [path.join(ROOT, "art/vox", `${slug}.vox`), path.join(ROOT, "hub/public/studio/variations", `${slug}.vox`)].find((f) => fs.existsSync(f));
const frames = (slug) => { const v = readVox(fs.readFileSync(file(slug))); return v.frames.map((f) => f.voxels.map(([x, y, z, c]) => ({ x, y, z, c: v.palette[c].toLowerCase() }))); };
const PIN = "#f2c94c";
/** The top row of the body (the shoulders) on a frame: his eyes sit 2 below the crown, the head is 4 rows. */
const shoulderRow = (f) => Math.max(...f.filter((v) => v.c === "#0066ff").map((v) => v.z)) + 2 - 4;

test("every usher's own model keeps its brass pin on the same spot of the body in every frame of idle and walk", () => {
  for (const u of USHERS.filter((x) => x.pin)) {
    const seen = new Set();
    for (const pose of ["idle", "walk"]) {
      const slug = `${u.model[0]}-${pose}`;
      assert.ok(file(slug), `${slug} exists`);
      frames(slug).forEach((f, i) => {
        const pins = f.filter((v) => v.c === PIN), t = shoulderRow(f);
        assert.equal(pins.length, 1, `${slug} frame ${i}: one pin (a pin that is missing on some frames is the old 'button slides off')`);
        const p = pins[0];
        seen.add(`${p.x},${p.y},${t - p.z}`);
        assert.ok(f.filter((v) => v.y === p.y && Math.abs(v.x - p.x) + Math.abs(v.z - p.z) === 1 && v.c !== "#cccc99").length >= 1, `${slug} frame ${i}: the pin sits in the jacket (cloth around it)`);
      });
    }
    assert.equal(seen.size, 1, `${u.id}: the pin is on one spot (x, y, rows under the shoulders) in every frame: ${[...seen]}`);
  }
});

test("no lone dark voxels on any usher's clothes (only the shoes, on the floor)", () => {
  for (const u of USHERS) for (const pose of ["idle", "walk"]) {
    frames(`${u.model[0]}-${pose}`).forEach((f, i) => {
      for (const v of f) {
        const n = parseInt(v.c.slice(1), 16), lum = ((n >> 16) & 255) + ((n >> 8) & 255) + (n & 255);
        if (lum < 120) assert.equal(v.z, 0, `${u.model[0]}-${pose} frame ${i}: dark voxel ${v.c} at ${v.x},${v.y},${v.z}`);
      }
    });
  }
});

test("each usher has a model of their own (no stand-in left), so the 12 pictures differ", () => {
  const seen = new Map();
  for (const u of USHERS) {
    assert.ok(file(`${u.model[0]}-idle`), `${u.id}: ${u.model[0]}-idle`);
    assert.ok(file(`${u.model[0]}-walk`), `${u.id}: ${u.model[0]}-walk`);
    assert.ok(!seen.has(u.model[0]), `${u.id} shares ${u.model[0]} with ${seen.get(u.model[0])}`);
    seen.set(u.model[0], u.id);
  }
});

test("the outfit pieces sit on each frame's own shoulders: each hangs from them or stands on the floor, whichever way the body bobs", () => {
  for (const u of [USHERS[0], USHERS[1], USHERS.find((x) => x.id === "sacristan")]) {
    const fs0 = frames(`${u.model[0]}-idle`);
    for (const o of OUTFITS) {
      const per = fs0.map((f) => {
        const fit = fitOf(f.map((v) => [v.x - 4, v.z + 0.5, -(v.y - 4 + 0.5), v.c]));
        return outfitPieces(o, fit, { woman: !!u.model[3], ownPin: u.pin }).filter((p) => !p.halo && !p.held).map((p) => ({ top: +(p.y + p.h - fit.S).toFixed(3), bottom: +p.y.toFixed(3), S: fit.S }));
      });
      assert.ok(new Set(per.map((l) => l.length)).size === 1);
      per[0].forEach((p0, k) => {
        const hangs = per.every((l) => l[k].top === p0.top), floor = per.every((l) => l[k].bottom === p0.bottom);
        assert.ok(hangs || floor, `${u.id} / ${o.id} piece ${k}: neither follows the shoulders nor stands on the floor: ${JSON.stringify(per.map((l) => l[k]))}`);
      });
    }
  }
});
