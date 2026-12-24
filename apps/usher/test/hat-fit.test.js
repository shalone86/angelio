// An usher's own hat isn't her head: outfits sit by the head and shoulders found from his eye marker (his photo, Dec 23:
// the Blue Coat Runner's white collar went across the respected woman usher's face, at her eyes, under her Sunday hat).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { fitOf, outfitPieces, EYE_MARKERS } from "../public/js/outfit-pieces.js";
import { readVox, toScene } from "../public/js/vox.js";
import { USHERS } from "../public/js/ushers.js";
import { OUTFITS } from "../public/js/outfits.js";

const dir = new URL("../../../hub/public/studio/variations/", import.meta.url);
const cellsOf = (slug) => {
  const file = new URL(`${slug}.vox`, dir);
  if (!fs.existsSync(file)) return null;
  const vox = readVox(fs.readFileSync(file));
  return toScene(vox, 0);
};

test("every usher's collars, capes and bands stay below the eyes, hat or no hat", () => {
  let checked = 0;
  for (const u of USHERS) {
    const cells = cellsOf(`${u.model[0]}-idle`);
    if (!cells) continue;
    const eyes = cells.filter((c) => EYE_MARKERS.includes(String(c[3]).toLowerCase())).map((c) => c[1]);
    if (!eyes.length) continue;
    const chin = Math.min(...eyes) - 1.5, fit = fitOf(cells); // (his heads: the eyes two rows above the chin row's bottom)
    for (const o of OUTFITS) for (const p of outfitPieces(o, fit, { woman: !!u.model[3] })) {
      if (p.y >= fit.top - 0.2) continue; // (a woman's Sunday hat or veil top sits on the head, as meant)
      if (p.z + p.d / 2 <= fit.hzb + 0.4) continue; // (behind her head: a veil's hem)
      if (p.h > 2 || p.held || p.halo || !Number.isFinite(p.y + p.h)) continue; // (a veil hangs down the back of the head; a lantern is in the hand)
      assert.ok(p.y + p.h <= chin + 0.01, `${u.id} in ${o.id}: a piece reaches ${(p.y + p.h).toFixed(2)}, the face starts at ${chin}`);
    }
    checked++;
  }
  assert.ok(checked >= 8, `checked ${checked} ushers`);
});

test("the respected woman's Sunday hat doesn't move her shoulders up", () => {
  const her = fitOf(cellsOf("usher-respected-woman-idle")), plain = fitOf(cellsOf("usher-woman-idle"));
  assert.equal(her.S, plain.S);
});
