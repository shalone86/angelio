// Gamepad helper unit tests: W3C button/stick mapping and 2D spatial focus navigation.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mapStandardButtons, pickSpatialTarget, hintItems, stepSection, readingOrder, sameRow } from "../../kit/gamepad.js";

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

// His note, Dec 23: in Play together, the character pickers and the stage lists, up and down didn't go where he expected.
const b = (id, left, top, width = 80, height = 40) => ({ id, rect: { left, top, width, height } });
test("down goes to the very next row, even when an item further down lines up better", () => {
  // row 1: three buttons; row 2: one button far right; row 3: one under the first
  const cur = b("r1a", 0, 0);
  const items = [b("r1b", 100, 0), b("r1c", 200, 0), b("r2", 300, 60), b("r3", 0, 120)];
  assert.equal(pickSpatialTarget(cur.rect, items, "down").id, "r2");
  assert.equal(pickSpatialTarget(items[3].rect, [cur, ...items.slice(0, 3)], "up").id, "r2");
});
test("Play together: centered rows of different widths, then Play and Not now", () => {
  const row1 = [b("s1", 60, 0), b("s2", 150, 0), b("s3", 240, 0), b("s4", 330, 0)];
  const row2 = [b("h1", 105, 60), b("h2", 195, 60), b("h3", 285, 60)];
  const play = b("play", 40, 120, 380, 50), no = b("no", 150, 180, 160, 36);
  const all = [...row1, ...row2, play, no];
  const from = (id, dir) => pickSpatialTarget(all.find((x) => x.id === id).rect, all.filter((x) => x.id !== id), dir)?.id ?? null;
  assert.equal(from("s1", "down"), "h1");
  assert.equal(from("s4", "down"), "h3");
  assert.equal(from("h2", "down"), "play");
  assert.equal(from("play", "down"), "no");
  assert.equal(from("no", "down"), null); // the bottom: no jump back to the top
  assert.equal(from("h1", "up"), "s1");
  assert.equal(from("s2", "right"), "s3");
  assert.equal(from("s4", "right"), null); // the row's end: moveFocus goes on in reading order
  assert.deepEqual(readingOrder(all).map((x) => x.id), ["s1", "s2", "s3", "s4", "h1", "h2", "h3", "play", "no"]);
});
test("a picker grid moves one tile at a time across and one row at a time down", () => {
  const tiles = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) tiles.push(b(`t${r}${c}`, c * 110, r * 110, 100, 100));
  const from = (id, dir) => pickSpatialTarget(tiles.find((x) => x.id === id).rect, tiles.filter((x) => x.id !== id), dir)?.id ?? null;
  assert.equal(from("t00", "right"), "t01");
  assert.equal(from("t01", "down"), "t11");
  assert.equal(from("t13", "down"), "t23");
  assert.equal(from("t22", "up"), "t12");
  assert.equal(from("t20", "left"), null);
  assert.ok(sameRow(tiles[0].rect, tiles[3].rect) && !sameRow(tiles[0].rect, tiles[4].rect));
});
