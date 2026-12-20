// Animated songs in Watch & Sing: the copy of the data rules is the master's, the library's player is playable, and
// a model becomes the faces you can see (one geometry per frame).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { cleanPlayer, playable, timedLines } from "../public/js/song3d/data.js";
import { frameArrays } from "../public/js/song3d/vox-mesh.js";

test("the data rules are Angelio's (hub/public/js/song-data.js); first line is a note", () => {
  const copy = fs.readFileSync(new URL("../public/js/song3d/data.js", import.meta.url), "utf8").split("\n").slice(1).join("\n");
  assert.equal(copy, fs.readFileSync(new URL("../../../hub/public/js/song-data.js", import.meta.url), "utf8"), "song3d/data.js drifted from the master");
});

test("three.js is the same pinned file Procession uses", () => {
  const mine = fs.readFileSync(new URL("../public/vendor/three-r128.min.js", import.meta.url));
  const theirs = fs.readFileSync(new URL("../../procession/public/vendor/three-r128.min.js", import.meta.url));
  assert.ok(mine.equals(theirs));
});

test("every animated song in the library can play: a tempo, and the audio file", () => {
  const lib = JSON.parse(fs.readFileSync(new URL("../public/data/library.json", import.meta.url), "utf8"));
  const animated = lib.songs.filter((s) => s.player);
  assert.ok(animated.length >= 1, "the prototype song is there");
  for (const s of animated) {
    const c = cleanPlayer(s.player);
    assert.ok(c && playable(c.player), `${s.id} has a beat`);
    assert.deepEqual(c.notes, [], `${s.id}: nothing in its data had to be dropped`);
    assert.ok(c.player.audio || s.downloads.some((d) => /Song \(audio\)/.test(d.kind) && /\.mp3$/.test(d.url)), `${s.id} has audio`);
    assert.ok(!s.credits.written?.some((n) => /Anthony Moran/.test(n)), "his own song");
    // words are his: this prototype never writes them for him
    if (s.id === "8th-commandment-do-not-lie") assert.equal(timedLines(c.player.lines).length, 0, "no words were made up");
  }
});

const vox = (voxels, size = [3, 3, 3]) => ({ frames: [{ size, voxels }], palette: [null, "#ff0000", "#00ff00"] });

test("one block is six faces (24 corners), standing on the floor, centered, front toward the viewer", () => {
  const a = frameArrays(vox([[1, 1, 0, 1]]), 0);
  assert.equal(a.positions.length / 3, 24);
  assert.equal(a.index.length, 36);
  const xs = [], ys = [], zs = [];
  for (let i = 0; i < a.positions.length; i += 3) { xs.push(a.positions[i]); ys.push(a.positions[i + 1]); zs.push(a.positions[i + 2]); }
  assert.deepEqual([Math.min(...xs), Math.max(...xs)], [-0.5, 0.5]);
  assert.deepEqual([Math.min(...ys), Math.max(...ys)], [0, 1]);
  assert.deepEqual([Math.min(...zs), Math.max(...zs)], [-0.5, 0.5]);
  assert.deepEqual([...a.colors.slice(0, 3)], [1, 0, 0]);
});

test("faces between neighbours are skipped, and MagicaVoxel's front (-y) faces the viewer (+z)", () => {
  const two = frameArrays(vox([[0, 1, 0, 1], [1, 1, 0, 2]]), 0);
  assert.equal(two.positions.length / 3, 40, "two blocks side by side: 10 faces");
  const one = frameArrays(vox([[1, 0, 0, 1]]), 0);
  const normals = new Set();
  for (let i = 0; i < one.normals.length; i += 3) normals.add(`${one.normals[i]},${one.normals[i + 1]},${one.normals[i + 2]}`);
  assert.equal(normals.size, 6);
  // the triangle winding agrees with the normal (counter-clockwise from outside)
  for (let t = 0; t < one.index.length; t += 3) {
    const p = (k) => [0, 1, 2].map((c) => one.positions[one.index[t + k] * 3 + c]), n = [0, 1, 2].map((c) => one.normals[one.index[t] * 3 + c]);
    const a = p(0), b = p(1), c = p(2), u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]);
    const cross = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    assert.ok(cross[0] * n[0] + cross[1] * n[1] + cross[2] * n[2] > 0, "faces point outward");
  }
});

test("a superseded mount never touches the host (quick switching can't blank the newer stage)", async () => {
  const { mountSong } = await import("../public/js/song3d/player.js");
  const saved = { window: globalThis.window, fetch: globalThis.fetch };
  globalThis.window = { THREE: {} };
  globalThis.fetch = async () => { throw new Error("offline"); };
  try {
    const touched = [];
    const host = new Proxy({}, { get: (_, k) => { touched.push(String(k)); return () => {}; }, set: (_, k) => { touched.push(String(k)); return true; } });
    let newer = false;
    const slow = mountSong(host, { item: { title: "x" }, player: { characters: [], color: "#fff" }, audioUrl: "a.mp3", stale: () => newer });
    newer = true; // another song/mode took over while it was loading
    assert.equal(await slow, null);
    assert.deepEqual(touched, []);
  } finally { globalThis.window = saved.window; globalThis.fetch = saved.fetch; }
});

test("a failed model download is not remembered; the next open asks again", async () => {
  const { loadModels } = await import("../public/js/song3d/player.js");
  const saved = globalThis.fetch;
  let voxCalls = 0, ok = false;
  globalThis.fetch = async (u) => {
    if (String(u).includes("/api/art/vox")) { voxCalls++; return ok ? new Response(new Uint8Array(8)) : new Response("no", { status: 500 }); }
    return new Response(JSON.stringify({ voxels: { dancer: { saved: "s1", fps: 4 } } }));
  };
  try {
    assert.deepEqual(await loadModels(["dancer"]), {});
    assert.deepEqual(await loadModels(["dancer"]), {});
    assert.equal(voxCalls, 2, "asked again after the failure");
  } finally { globalThis.fetch = saved; }
});
