// Part A of the upgrade pass (Dec 19, 2026): walking, fixed people, seeing your helper, the picture cards.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { MARCH, IDLE_MAX, FAST_OK, frameAt, drawnCycles, marchFps, idleFps, leanFor, LEAN_MAX } from "../public/js/gait.js";
import { CREW, MARCHERS, crewItems } from "../public/js/crew.js";
import { newGame, tick, setTarget, RUNNER_START_X, PROC_HALF_W, CREW_R } from "../public/js/procession.js";
import { stageById } from "../public/js/stages.js";
import { TURN } from "../public/js/kit/steer.js";
import { charTiles, tileSvg, tilePath } from "../../../tools/char-tiles.mjs";

const read = (f) => fs.readFileSync(new URL(`../public/${f}`, import.meta.url), "utf8");

// What he drew (angelio.org/api/art, Dec 19, 2026): [frames, fps] of each walk the column and the helpers use.
const DRAWN = {
  "server-cross-walk": [8, 4], "server-candle-walk": [8, 4], "priest-mass-walk": [8, 4],
  "man-walk": [2, 4], "woman-walk": [2, 2], "child-walk": [2, 4], "child-girl-walk": [2, 4], "grandfather-walk": [2, 2],
  "crew-sacristan-walk": [4, 4], "crew-monsignor-walk": [4, 4],
};

test("the column marches to one beat: whole cycles in the same time for every marcher, all feet down together", () => {
  const seen = new Set();
  for (const [slug, [frames]] of Object.entries(DRAWN)) {
    seen.add((marchFps(frames) / frames).toFixed(6)); // cycles a second, whatever the frame count
    assert.equal(frameAt(0, frames), 0, `${slug} starts on its first frame`);
    assert.equal(frameAt(0.5 / MARCH * MARCH, frames), Math.floor(frames / 2), `${slug} is half way through a cycle half a cycle in`);
  }
  assert.equal(seen.size, 1, "one cadence");
  // no marcher flips faster than he drew it (within a little), and the old 10 frames a second for the 8-frame walks is gone
  for (const [slug, [frames, fps]] of Object.entries(DRAWN)) assert.ok(marchFps(frames) <= fps * FAST_OK, `${slug}: ${marchFps(frames)} fps vs drawn ${fps}`);
  assert.ok(marchFps(8) < 6, `8-frame walks show ${marchFps(8)} frames a second (they used to flip about 10)`);
});

test("everyone else walks at the speed he drew; standing is calm (the sacristan's idle was 4 flips a second)", () => {
  for (const [slug, [frames, fps]] of Object.entries(DRAWN)) assert.ok(Math.abs(drawnCycles(fps, frames) * frames - fps) < 1e-9, slug);
  assert.equal(idleFps(4), IDLE_MAX);
  assert.ok(IDLE_MAX <= 1.5 && idleFps(1) === 1 && idleFps(2) <= 1.5);
  assert.ok(Array.from({ length: 40 }, (_, i) => frameAt(i / 40 / IDLE_MAX, 2)).filter((k, i, a) => i && k !== a[i - 1]).length <= 2);
});

test("the column leans into a lane change a little, either way, never more than LEAN_MAX", () => {
  assert.equal(leanFor(0), 0);
  assert.ok(leanFor(40) > 0 && leanFor(-40) < 0 && leanFor(-40) === -leanFor(40));
  assert.equal(leanFor(1e6), LEAN_MAX);
  assert.ok(LEAN_MAX < 0.5);
});

test("all walking and turning goes through kit/steer.js (no own turning or snapping left)", () => {
  const road = read("js/road.js"), sim = read("js/procession.js");
  assert.match(sim, /import \{ stepAgents, turnToward \} from "\.\/kit\/steer\.js"/);
  assert.match(road, /import \{ turnToward \} from "\.\/kit\/steer\.js"/);
  assert.doesNotMatch(road, /Math\.min\(1, dt \* 18\)/, "the helper's own easing is gone");
  assert.doesNotMatch(road, /rotation\.y = (facing|o\.vx|\(o\.vx)/, "nobody snaps to face");
  assert.doesNotMatch(road, /strideScale|maxCyclesPerSec|capStepDelta/, "no hand-tuned stride left");
  assert.match(road, /turnVis\(a\.g, facing/); assert.match(road, /turnVis\(cat/); assert.match(road, /turnVis\(pup/);
  assert.match(sim, /c\.rot = turnToward/);
  assert.ok(fs.existsSync(new URL("../public/js/kit/steer.js", import.meta.url)), "the app carries its kit copy of steer.js (npm run kit-sync)");
  assert.ok(read("sw.js").includes('"js/kit/steer.js"') && read("sw.js").includes('"js/gait.js"'));
});

test("the helper turns without a snap: never faster than TURN, and settles facing up the road again", () => {
  const g = newGame(stageById("town"), { rng: () => 0.5 });
  g.spawnTimer = 99; g.lampTimer = 99;
  let worst = 0, last = g.crew.rot;
  setTarget(g, -20, -40, null);
  for (let i = 0; i < 80; i++) {
    tick(g, 0.04);
    worst = Math.max(worst, Math.abs(Math.atan2(Math.sin(g.crew.rot - last), Math.cos(g.crew.rot - last))));
    last = g.crew.rot;
  }
  assert.ok(worst <= TURN * 0.04 + 1e-9, `turned ${worst} in one step`);
  for (let i = 0; i < 60; i++) tick(g, 0.04);
  assert.ok(Math.abs(Math.abs(g.crew.rot) - Math.PI) < 0.05, "faces away again once it stands");
});

test("the two helpers walk to the church steps without walking into each other", () => {
  const g = newGame(stageById("town"), { rng: () => 0.5, players: 2, crewIds: { blue: "sacristan", red: "choir" } });
  g.obs = []; g.spawnTimer = 99; g.lampTimer = 99;
  g.runners[0].x = -2; g.runners[1].x = 2; g.runners[0].z = g.runners[1].z = 10; // side by side, in each other's way
  g.arriving = true; g.arriveT = 0; g.churchZ = 4;
  let min = Infinity;
  for (let i = 0; i < 80; i++) { tick(g, 0.04); min = Math.min(min, Math.hypot(g.runners[0].x - g.runners[1].x, g.runners[0].z - g.runners[1].z)); }
  assert.ok(min > CREW_R * 1.2, `they came within ${min.toFixed(2)}`);
});

test("how long a helper takes to reach a hazard is unchanged (kit/steer.js walks at the crew's speed)", () => {
  const run = (crewId) => {
    const g = newGame(stageById("town"), { rng: () => 0.5, crewId });
    g.obs = []; g.spawnTimer = 99; g.lampTimer = 99;
    g.crew.x = 0; g.crew.z = 0;
    setTarget(g, 0, -36, null);
    let t = 0; while (g.crew.target && t < 5) { tick(g, 0.02); t += 0.02; }
    return t;
  };
  // (measured with the old straight-line code too: 0.78 s and 0.66 s from (0, 0) to (0, -36), 1.12 s to (-20, -40): identical)
  assert.ok(Math.abs(run("sacristan") - 0.78) < 0.021, `(${run("sacristan")} s)`);
  assert.ok(Math.abs(run("hospitality") - 0.66) < 0.021);
  assert.ok(run("hospitality") < run("sacristan") * 0.85, "the Hospitality helper is 25% faster");
});

test("each helper and each of the nine marchers is the same person every round (a fixed look)", () => {
  assert.equal(MARCHERS.length, 9);
  for (const c of CREW) assert.ok(c.look.hair && c.look.skin && c.look.eyes, c.id);
  for (const m of MARCHERS) assert.ok(m.look.hair && m.look.skin && m.look.eyes, m.id);
  for (const m of MARCHERS.filter((x) => !x.server && !x.priest)) assert.ok(m.look.shirt && m.look.dress && m.look.belt && m.look.shoes, `${m.id} has clothes`);
  const key = (l) => `${l.hair}|${l.skin}|${l.eyes}`;
  assert.equal(new Set(CREW.map((c) => key(c.look))).size, CREW.length, "the five helpers look different");
  assert.equal(new Set(MARCHERS.map((m) => key(m.look))).size, 9, "the nine look different");
  const road = read("js/road.js");
  assert.equal((road.match(/randomLook\(/g) ?? []).length, 2, "only the wanderers and the marching band on the road are still random");
  assert.doesNotMatch(road, /baseLook/);
});

test("a new kid can find the helper: it starts beside the column, bigger, on a disc with an arrow", () => {
  assert.ok(RUNNER_START_X > PROC_HALF_W, "beside the column, not in front of its middle");
  assert.equal(newGame(stageById("town")).crew.x, RUNNER_START_X);
  assert.deepEqual(newGame(stageById("town"), { players: 2 }).runners.map((r) => r.x), [-14, 14]);
  const road = read("js/road.js");
  assert.match(road, /HELPER_SCALE = 1\.3/); assert.match(road, /CircleGeometry/); assert.match(road, /ConeGeometry/);
});

test("the home screen shows the helper and the banner as two picture cards; a tap previews the helper close up", () => {
  const src = read("js/app.js"), css = read("css/app.css");
  assert.match(src, /renderUnlockPair\(\{ \.\.\.HELPER_DOCK[^)]*\{ \.\.\.BANNER_DOCK/);
  assert.match(src, /HELPER_DOCK = \{ items: crewItems\(\), category: "crew", label: "Your helper"[^}]*kind: "who"/);
  assert.match(src, /BANNER_DOCK = \{ items: FLAIR, category: "flair", label: "Your banner", icon: "🚩", kind: "what", tag: "BANNER", surprise: true \}/);
  assert.match(src, /\.\.\.HELPER_DOCK, S, starsById, preview: previewHelper/);
  assert.match(src, /closeUp: true/); assert.match(read("js/road.js"), /closeUp = false/);
  assert.doesNotMatch(src + css + read("index.html"), /char-pill|char-dock|char-perk|data-crew/, "the old pill list is gone");
  // finish: one WHO card and the banner card (solo); Play together: a row per player that opens the same grid
  assert.match(src, /renderUnlockDock\(\{ \.\.\.HELPER_DOCK, S, starsById, compact: true, solo: true \}\)/);
  assert.match(src, /renderUnlockDock\(\{ \.\.\.BANNER_DOCK, S, starsById, compact: true, solo: true \}\)/);
  assert.match(src, /playerRows\(\{ \.\.\.HELPER_DOCK[^)]*pick: pair, thing: \"helper\"/); assert.match(src, /\{ \.\.\.BANNER_DOCK, S, starsById, preview: previewRoad, pick: shared, key: \"flair\" \}/);
  assert.match(src, /pairCrews = \{ blue: pair\.blue, red: pair\.red \}/);
});

test("the five helpers are kit items with a picture, a perk and what opens them", () => {
  const items = crewItems();
  assert.equal(items.length, 5);
  for (const i of items) { assert.equal(i.img, `img/chars/${i.id}.svg`); assert.ok(i.blurb && i.say); assert.equal(i.category, "crew"); }
  assert.ok(items[0].starter && !items[0].goal);
  for (const i of items.slice(1)) assert.match(i.goal.text, /^Get 3★ in /);
});

test("each helper's card picture is in the app, baked from his crew model in the helper's own look; trip mode saves it", async () => {
  const sw = read("sw.js");
  const tiles = (await charTiles()).filter((t) => t.app === "procession");
  assert.equal(tiles.length, CREW.length);
  for (const t of tiles) {
    assert.equal(fs.readFileSync(tilePath(t), "utf8"), tileSvg(t), `${t.id}.svg drifted: run node tools/char-tiles.mjs`);
    assert.ok(sw.includes(`"img/chars/${t.id}.svg"`), `${t.id}.svg is not in sw.js ASSETS`);
  }
});
