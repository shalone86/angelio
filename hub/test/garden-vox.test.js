import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { CHECKLISTS } from "../public/js/art-content.js";
import { DECOR_IDS } from "../../apps/garden/public/js/decor.js";

// Each garden style is on his Drawings checklist, and tools/garden-vox.mjs has written its scenery (the hats need the network, so they are not required here)
test("every garden style has a checklist item and its scenery .vox", () => {
  const items = new Map(CHECKLISTS.find((l) => l.id === "garden-styles").items.map((i) => [i.slug, i]));
  for (const id of DECOR_IDS) {
    assert.equal(items.get(`garden-style-${id}`)?.download, `garden:${id}`, id);
    assert.ok(fs.existsSync(new URL(`../public/studio/garden/garden-style-${id}.vox`, import.meta.url)), `node tools/garden-vox.mjs: garden-style-${id}.vox is missing`);
  }
  assert.equal(items.size, DECOR_IDS.length);
});
