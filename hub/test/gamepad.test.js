// Gamepad helper unit tests: W3C button/stick mapping and 2D spatial focus navigation.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mapStandardButtons, pickSpatialTarget } from "../../kit/gamepad.js";

test("mapStandardButtons maps standard face buttons, d-pad, and stick deadzones", () => {
  const pad = {
    buttons: Array.from({ length: 16 }, (_, i) => ({ pressed: i === 0 || i === 3 || i === 14, value: i === 0 || i === 3 || i === 14 ? 1 : 0 })),
    axes: [0.1, -0.7, 0.8, 0.2], // lx within deadzone, ly above deadzone (up)
  };
  const m = mapStandardButtons(pad);
  assert.equal(m.a, true);
  assert.equal(m.b, false);
  assert.equal(m.y, true);
  assert.equal(m.left, true);
  assert.equal(m.up, true);
  assert.equal(m.down, false);
  assert.equal(m.lx, 0);
  assert.equal(m.ly, -0.7);
  assert.equal(m.rx, 0.8);
});

test("pickSpatialTarget selects nearest aligned button in 4 directions", () => {
  const grid = [
    { id: "tl", rect: { left: 0, top: 0, width: 50, height: 50 } },
    { id: "tr", rect: { left: 100, top: 0, width: 50, height: 50 } },
    { id: "bl", rect: { left: 0, top: 100, width: 50, height: 50 } },
    { id: "br", rect: { left: 100, top: 100, width: 50, height: 50 } },
  ];
  assert.equal(pickSpatialTarget(grid[0].rect, grid, "right").id, "tr");
  assert.equal(pickSpatialTarget(grid[0].rect, grid, "down").id, "bl");
  assert.equal(pickSpatialTarget(grid[3].rect, grid, "left").id, "bl");
  assert.equal(pickSpatialTarget(grid[3].rect, grid, "up").id, "tr");
  assert.equal(pickSpatialTarget(grid[0].rect, grid, "left"), null);
});
