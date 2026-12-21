// Gamepad helper unit tests: W3C button/stick mapping and 2D spatial focus navigation.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mapStandardButtons, pickSpatialTarget, hintItems, stepSection } from "../../kit/gamepad.js";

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

test("hintItems lists only the buttons that do something, in A X Y B LB/RB order", () => {
  assert.deepEqual(hintItems({ a: "Play", b: "Back", x: "Hear", y: "Stages", sections: "Jump" }).map((h) => `${h.btn}:${h.label}`),
    ["A:Play", "X:Hear", "Y:Stages", "B:Back", "LB RB:Jump"]);
  assert.deepEqual(hintItems({ a: "Open" }), [{ btn: "A", label: "Open" }]);
  assert.deepEqual(hintItems(), []);
});

test("stepSection wraps LB/RB between sections and starts at an end when nothing is highlighted", () => {
  assert.equal(stepSection(3, 0, 1), 1);
  assert.equal(stepSection(3, 2, 1), 0);
  assert.equal(stepSection(3, 0, -1), 2);
  assert.equal(stepSection(3, -1, 1), 0);
  assert.equal(stepSection(3, -1, -1), 2);
  assert.equal(stepSection(0, 0, 1), -1);
});

test("the Games home marks each game card as one controller stop with Play, Stages and Hear", async () => {
  const fs = await import("node:fs");
  const js = fs.readFileSync(new URL("../public/games/games.js", import.meta.url), "utf8");
  const html = fs.readFileSync(new URL("../public/games/index.html", import.meta.url), "utf8");
  for (const attr of ["data-gp-tile", "data-gp-a ", "data-gp-y", "data-gp-x", "data-gp-autofocus"]) assert.ok(js.includes(attr), attr);
  assert.ok(html.includes("<body data-gp-hints>"));
  assert.ok((html.match(/data-gp-section/g) ?? []).length >= 3);
});
