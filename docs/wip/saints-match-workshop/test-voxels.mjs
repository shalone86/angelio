import test from "node:test";
import assert from "node:assert/strict";
import { SIGN_CATALOG, buildSign, signToScene, signStats } from "./js/sign-voxels.js";
import { writeVox } from "./js/voxwrite.js";

test("all 36 Saints Match voxel signs build cleanly under MagicaVoxel limits", () => {
  assert.equal(SIGN_CATALOG.length, 36);
  for (const item of SIGN_CATALOG) {
    const model = buildSign(item.id);
    const stats = signStats(model);
    assert.ok(stats.count >= 80, `${item.id} has only ${stats.count} voxels (expected >= 80)`);
    assert.ok(stats.colors <= 255, `${item.id} exceeds 255 colors (${stats.colors})`);
    assert.ok(
      model.size[0] <= 32 && model.size[1] <= 32 && model.size[2] <= 32,
      `${item.id} size ${model.size.join("x")} exceeds 32`,
    );
    for (const [x, y, z, c] of model.voxels) {
      assert.ok(Number.isInteger(x) && x >= 0 && x < model.size[0], `${item.id} x out of bounds: ${x}`);
      assert.ok(Number.isInteger(y) && y >= 0 && y < model.size[1], `${item.id} y out of bounds: ${y}`);
      assert.ok(Number.isInteger(z) && z >= 0 && z < model.size[2], `${item.id} z out of bounds: ${z}`);
      assert.match(c, /^#[0-9a-f]{6}$/, `${item.id} invalid hex color: ${c}`);
    }
    const sceneVoxels = signToScene(model);
    assert.equal(sceneVoxels.length, model.voxels.length);
    const voxBytes = writeVox(model.size, model.voxels);
    assert.ok(voxBytes instanceof Uint8Array && voxBytes.length > 64, `${item.id} failed .vox export`);
  }
});
