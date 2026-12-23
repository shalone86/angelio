// 3D lessons in the Lesson Studio (three/README.md). The first checks need no packages; the ones that read lesson.yml
// need the workshop's own packages (yaml), so the repo-wide npm test skips them and they run on the Mac.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import vm from "node:vm";
import { threeLines, threeSegments, threeQuotes, watchThree } from "../scripts/three-lines.mjs";

const ROOT = path.join(path.dirname(new URL(import.meta.url).pathname), "..");
const THREE = path.join(ROOT, "three");
const KITS = fs.readdirSync(path.join(THREE, "kits")).filter((f) => f.endsWith(".js")).map((f) => f.slice(0, -3));
const hasYaml = await import("yaml").then(() => true, () => false);
const needsYaml = { skip: !hasYaml && "needs the workshop's packages (runs on the Mac)" };

/** core.js and the named kits in a fresh page-like context; its LessonCore. */
function loadCore(kits = []) {
  const ctx = { console, Math, JSON, Object, Array, Map, Set, Number, String, Error, Symbol };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  for (const f of ["core.js", ...kits.map((k) => `kits/${k}.js`)]) vm.runInContext(fs.readFileSync(path.join(THREE, f), "utf8"), ctx, { filename: f });
  return ctx.LessonCore;
}

/** A stand-in for three.js that accepts anything (no drawing): enough to build a set and its props and read their names. */
function fakeThree() {
  const own = new Map();
  return new Proxy(function () {}, {
    get: (t, k) => (k === Symbol.iterator ? function* () {} : k === Symbol.toPrimitive ? () => 0 : own.has(k) ? own.get(k) : (own.set(k, fakeThree()), own.get(k))),
    set: (t, k, v) => (own.set(k, v), true),
    apply: () => fakeThree(),
    construct: () => fakeThree(),
  });
}

const sample = {
  title: "What Is Advent?", slug: "what-is-advent", watch_id: "what-is-advent-3d", stage: { set: "prayer-corner", cast: {} },
  sources: [{ id: "ccc", label: "Catechism", url: "https://www.vatican.va/archive/ENG0015/__P1L.HTM" }],
  sections: [
    { id: "title", hold: 3 },
    { id: "intro", say: "Hi friends. I'm your host." },
    { id: "quote", say: "by sharing in the long preparation", quote: { cite: "Catechism 524" } },
    { id: "comings", say: "How many comings? One, two, or three?", ask: { choose: ["One", { text: "Two", icon: "two" }, "Three"], answer: 2, recap: { say: "How many comings again?" } } },
    { id: "pick", say: "Which one?", ask: { choose: ["A", "B"], answer: 1, recap: { say: "Pick again.", choose: ["X", "Y", "Z"], answer: 3 } } },
    { id: "remember", say: "Let's remember.", recap: "all" },
    { id: "outro", say: "Stay holy, my friends." },
  ],
  claims: [{ says: "Advent gets us ready for two comings.", in: ["comings"], quotes: [{ from: "ccc", cite: "CCC 524", text: "the faithful renew their ardent desire" }] }],
};

test("3D cast: a poses file with frames 13 to 15 walks on four frames and can pray standing up; his 12 frames are as before", () => {
  const C = loadCore(), one = (n) => [[0, 0.5 + n, 0, "#111111"]];
  const tall = C.sheetFrames(Array.from({ length: 16 }, (_, i) => ([0, 2, 3, 4, 5, 12, 13, 14, 15].includes(i) ? one(i) : [])), "#0066ff").ids;
  assert.deepEqual([...tall.walk], [2, 13, 3, 14]);                       // stride, the foot coming through, stride, the other foot
  assert.deepEqual([...tall["pray-stand"]], [15]);
  assert.deepEqual([...tall.point], [12]);
  const his = C.sheetFrames(Array.from({ length: 12 }, (_, i) => one(i)), "#0066ff").ids;
  assert.deepEqual([...his.walk], [2, 3]);
  assert.equal(his["pray-stand"], undefined);                         // the engine shows him standing
  assert.ok("pray-stand" in C.POSES);
  // 16 to 22: the poses of the other sacraments; a sheet without them keeps his reach frame for `pour` and stands for the rest
  const rites = C.sheetFrames(Array.from({ length: 24 }, (_, i) => ([0, 7, 16, 17, 18, 19, 20, 21, 22, 23].includes(i) ? one(i) : [])), "#0066ff").ids;
  assert.deepEqual(["lay", "anoint", "anoint-low", "offer", "pour", "elevate", "bow", "anoint-child"].map((n) => rites[n][0]), [16, 17, 18, 19, 20, 21, 22, 23]);
  assert.deepEqual([...his.pour], [7]);
  for (const n of ["lay", "anoint", "anoint-low", "anoint-child", "offer", "elevate", "bow"]) { assert.equal(his[n], undefined); assert.ok(n in C.POSES); }
  // His own pointing frame (12) is what he points with, tall frames or not. (A slip once joined "else, make a pointing
  // pose from his reach" to the line for frame 15: every one of his people then pointed with a made pose, not his own.)
  const pointing = C.sheetFrames(Array.from({ length: 13 }, (_, i) => one(i)), "#0066ff");
  assert.equal(pointing.ids.point[0], 12);
  assert.match(fs.readFileSync(path.join(THREE, "core.js"), "utf8"), /if \(has\(12\)\) ids\.point = \[12\];\n\s*else if \(has\(7\)\) \{/, "the made pointing pose is only for a body without frame 12");
});

test("3D cast: a doubled head (the grown-up host) turns whole, chin and beard too; his own head splits as before", () => {
  const C = loadCore(), EYE = "#0066ff", HAIR = "#255359", SKIN = "#cccc99", SHIRT = "#ffcc99";
  // a little man like his: shirt rows 0 to 3, a beard row in front of the shirt's top, chin, eyes (two deep), hair
  const man = [];
  for (let y = 0; y < 4; y++) for (let x = -1; x <= 1; x++) for (let z = -1; z <= 0; z++) man.push([x, y + 0.5, z, SHIRT]);
  for (let x = -1; x <= 1; x++) man.push([x, 3.5, 1, HAIR]);
  for (let y = 4; y < 8; y++) for (let x = -1; x <= 1; x++) for (let z = -1; z <= 1; z++)
    man.push([x, y + 0.5, z, y === 5 && x !== 0 && z >= 0 ? EYE : y >= 6 || z < 0 ? HAIR : SKIN]);
  const small = C.splitHead(man, EYE, 1, HAIR);
  assert.equal(small.neck, 4);
  assert.equal(small.head.length, 3 + 4 * 9);                         // the beard row and the four rows of the head
  assert.ok(small.body.every((c) => c[3] === SHIRT));
  // the same man, every block made 2 x 2 x 2 (centers on the half, as his files come in)
  const twice = man.flatMap(([x, y, z, c]) => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [2 * x + (i & 1) - 0.5, 2 * (y - 0.5) + ((i >> 1) & 1) + 0.5, 2 * z + ((i >> 2) & 1) - 0.5, c]));
  const big = C.splitHead(twice, EYE, 2, HAIR);
  assert.ok(big, "32 eye blocks are still his two eyes");
  assert.equal(big.neck, 8);
  assert.equal(big.head.length, 8 * small.head.length);
  assert.ok(big.body.every((c) => c[3] === SHIRT));
  // a tall hat on one of his 8-high people (eyes one row high) keeps the neck it had
  const hat = [...man, ...[8, 9, 10, 11, 12, 13].map((y) => [0, y + 0.5, 0, "#ffffff"])];
  assert.equal(C.splitHead(hat, EYE, 2, HAIR).neck, 5.5 + 4 - 7);
});

/** The few three.js pieces a skin is made of (real numbers, no drawing). */
function tinyThree() {
  class Color { set(c) { if (c instanceof Color) { this.r = c.r; this.g = c.g; this.b = c.b; } else { const n = parseInt(String(c).slice(1), 16); this.r = (n >> 16) / 255; this.g = ((n >> 8) & 255) / 255; this.b = (n & 255) / 255; } return this; } }
  class BufferAttribute { constructor(array, size) { this.array = array; this.itemSize = size; } setXYZ(i, x, y, z) { this.array.set([x, y, z], i * 3); } }
  class BufferGeometry { constructor() { this.attributes = {}; } setAttribute(k, a) { this.attributes[k] = a; } setIndex(a) { this.index = a; } }
  class Mesh { constructor(geometry, material) { this.geometry = geometry; this.material = material; this.userData = {}; } }
  class InstancedMesh extends Mesh { constructor(g, m, count) { super(g, m); this.isInstancedMesh = true; this.count = count; } setMatrixAt() {} setColorAt() {} }
  class Matrix4 { makeTranslation() { return this; } }
  return { Color, BufferAttribute, BufferGeometry, Mesh, InstancedMesh, Matrix4, BoxGeometry: class {}, MeshLambertMaterial: class {} };
}

test("3D smooth look: a model is one skin (only the faces that show, corners shared exactly); without it, his cubes as before", () => {
  const core = loadCore(), T = tinyThree();
  // an L of three blocks and one more block touching only by a corner (middles at whole and half numbers alike)
  const cells = [[0.5, 0, 0, "#ff0000"], [1.5, 0, 0, "#00ff00"], [1.5, 1, 0, "#0000ff"], [2.5, 2, 1, "#ffffff"]];
  assert.ok(core.blocks(T, cells, 0.1, new T.MeshLambertMaterial()).isInstancedMesh, "no smooth asked: cubes");
  for (const smooth of [true, "soft", "round"]) {
    const mat = new T.MeshLambertMaterial(), skin = core.blocks(T, cells, 0.1, mat, smooth), g = skin.geometry;
    assert.ok(!skin.isInstancedMesh && skin.userData.oneSkin && mat.vertexColors, `${smooth}: one plain mesh with its colors on the corners`);
    // 4 blocks have 24 faces; the L hides 2 pairs (4 faces): 20 show, two triangles each
    assert.equal(g.index.array.length, 20 * 6, `${smooth}: only the faces that show`);
    assert.equal(g.attributes.position.array.length, 20 * 4 * 3);
    // the same corner is the very same number for every face that uses it (no hairline gaps): few distinct corners
    const P = g.attributes.position.array, seen = new Set();
    for (let i = 0; i < P.length; i += 3) seen.add(`${P[i]},${P[i + 1]},${P[i + 2]}`);
    assert.ok(seen.size <= 24, `${smooth}: ${seen.size} different corners for 20 faces (shared ones must match exactly)`);
    // every face looks outward: its corners go round counter-clockwise seen from outside (the middle of the L is inside)
    const N = g.attributes.normal.array, I = g.index.array;
    for (let f = 0; f < I.length; f += 3) {
      const [a, b, c] = [I[f], I[f + 1], I[f + 2]].map((k) => [P[k * 3], P[k * 3 + 1], P[k * 3 + 2]]);
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      const face = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const n = [N[I[f] * 3], N[I[f] * 3 + 1], N[I[f] * 3 + 2]];
      assert.ok(face[0] * n[0] + face[1] * n[1] + face[2] * n[2] > 0, `${smooth}: a face is wound the wrong way round`);
      assert.ok(Math.abs(Math.hypot(...n) - 1) < 1e-4, `${smooth}: a normal isn't length 1`);
    }
    // repainting one block (the sad eye does this) changes its faces and nobody else's
    const C = g.attributes.color.array, reds = () => { let k = 0; for (let i = 0; i < C.length; i += 3) if (C[i] === 1 && C[i + 1] === 0 && C[i + 2] === 0) k++; return k; };
    assert.equal(reds(), 5 * 4, "the first block shows five faces");
    skin.setColorAt(0, new T.Color().set("#00ff00"));
    assert.equal(reds(), 0); assert.ok(g.attributes.color.needsUpdate);
  }
  // flat faces keep their own straight normals; soft ones lean
  const flat = core.blocks(T, cells, 0.1, new T.MeshLambertMaterial(), true).geometry.attributes.normal.array;
  assert.ok(flat.every((v) => v === 0 || Math.abs(v) === 1), "flat: every normal is straight along one axis");
  const soft = core.blocks(T, cells, 0.1, new T.MeshLambertMaterial(), "soft").geometry.attributes.normal.array;
  assert.ok(soft.some((v) => v !== 0 && Math.abs(v) < 0.99), "soft: corners lean the way the model slopes");
});

test("3D missal look (`cards: missal`): the missal kit brings a face for every letter weight the player asks for", () => {
  const core = loadCore(["missal"]);
  const have = new Set(core.missalFaces.map((f) => `${f.family}|${f.weight}|${f.style}`));
  const src = fs.readFileSync(path.join(THREE, "player.js"), "utf8"), family = { FONT_T: "Missal", FONT_D: "Missal Display" };
  const asked = new Set();
  // c.font = `800 ${fs}px ${FONT_T}`, `${hl ? 900 : 700} …`, `italic 800 …`
  for (const m of src.matchAll(/`(italic )?([^`]*?)px \$\{(FONT_[DT])\}`/g)) for (const w of m[2].match(/\b[1-9]00\b/g) || []) asked.add(`${family[m[3]]}|${w}|${m[1] ? "italic" : "normal"}`);
  // fitFont(c, text, width, [sizes], 800, FONT_D)
  for (const m of src.matchAll(/\], (\d+), (FONT_[DT])\)/g)) asked.add(`${family[m[2]]}|${m[1]}|normal`);
  assert.ok(asked.size >= 4, "the player's fonts were found");
  for (const a of asked) assert.ok(have.has(a), `the player asks for ${a.replaceAll("|", " ")}: add that face in tools/missal-kit.mjs (or use 700, 800 or 900)`);
  assert.ok(src.includes('LESSON.cards === "missal"'), "the look is asked for with `cards: missal`");
});

test("3D missal look: the page's controls follow too, only for `cards: missal` lessons", () => {
  const page = fs.readFileSync(path.join(THREE, "page.html"), "utf8"), player = fs.readFileSync(path.join(THREE, "player.js"), "utf8");
  assert.match(page, /body\.missal \.btn\{/);
  assert.match(player, /const MISSAL = LESSON\.cards === "missal"/);
  assert.deepEqual(player.match(/.*classList\.add\("missal"\)/g)?.map((l) => l.trim()), ['if (MISSAL) document.body.classList.add("missal")']);
  // a true/false statement gets its paper slip only in the missal look, and never in the recap (its own panel is there)
  assert.match(player, /if \(MISSAL && tf && !a\.recapOf\) \{/);
});

test("3D rooms: `caravaggio:` turns the room's lights down and adds one warm shadow-casting spot; a lesson's own marks and shots join the set's", () => {
  const C = loadCore();
  class Color { constructor(c) { this.c = c; } }
  class Fog { constructor(c, near, far) { Object.assign(this, { c, near, far }); } }
  class Obj { constructor() { this.position = { set: (...a) => { this.at = a; } }; this.userData = {}; } }
  class SpotLight extends Obj { constructor(color, intensity) { super(); Object.assign(this, { isLight: true, isSpotLight: true, color, intensity, castShadow: false, target: new Obj() }); this.shadow = { mapSize: { set() {} }, camera: {} }; } }
  class PointLight extends Obj { constructor(color, intensity) { super(); Object.assign(this, { isLight: true, isPointLight: true, color, intensity }); } }
  const T = { Color, Fog, SpotLight, PointLight };
  const made = () => {
    const sun = { isLight: true, intensity: 1, castShadow: true, userData: {} }, candle = { isLight: true, isPointLight: true, intensity: 1, userData: {} };
    const lamp = { isLight: true, isPointLight: true, intensity: 1, userData: { fill: true } }, pew = { userData: {} };
    const all = [sun, candle, lamp, pew];
    return { sun, candle, lamp, all, scene: { traverse: (f) => all.forEach(f), add: (...o) => all.push(...o) } };
  };
  C.SETS["test-room"] = () => ({ marks: { door: { pos: [0, 0, 0] }, seat: { pos: [1, 0, 0] } }, shots: { wide: { pos: [0, 2, 5], look: [0, 1, 0] } }, solids: [], parts: {} });

  const plain = made(), set0 = C.room(T, plain.scene, { set: "test-room" });
  assert.deepEqual([plain.sun.intensity, plain.candle.intensity, plain.all.length], [1, 1, 4], "a room without it is lit as before");
  assert.deepEqual(Object.keys(set0.marks), ["door", "seat"]);

  const r = made(), set = C.room(T, r.scene, {
    set: "test-room", caravaggio: { from: [1, 3, 1], at: [2, 1, 0], bounce: [0, 0.3, 0] },
    marks: { seat: { pos: [2, 0, 0] }, line: { pos: [3, 0, 0] } }, shots: { close: { pos: [0, 1, 2], look: [0, 1, 0] } },
  });
  assert.deepEqual([r.sun.intensity, r.candle.intensity, r.lamp.intensity].map((v) => +v.toFixed(2)), [0.16, 0.7, 0.2], "the room's light to 16%, candles to 70%, a fill lamp (userData.fill) to 20%");
  assert.equal(r.sun.castShadow, false, "the room's own lights stop casting shadows (two shadow lights mix up)");
  const spots = r.all.filter((o) => o.isSpotLight), bounce = r.all.filter((o) => o.isPointLight && o !== r.candle && o !== r.lamp);
  assert.equal(spots.length, 1); assert.equal(spots[0].castShadow, true); assert.deepEqual(spots[0].at, [1, 3, 1]); assert.deepEqual(spots[0].target.at, [2, 1, 0]);
  assert.equal(bounce.length, 1, "the faint warm bounce from the floor");
  assert.ok(r.scene.background instanceof Color && r.scene.fog instanceof Fog, "the room fades into the dark");
  assert.equal(JSON.stringify(set.marks), JSON.stringify({ door: { pos: [0, 0, 0] }, seat: { pos: [2, 0, 0] }, line: { pos: [3, 0, 0] } }), "the lesson's marks join the set's, and win");
  assert.deepEqual(Object.keys(set.shots), ["wide", "close"]);
});

test("3D quotation over the whole picture (`quotes: motion`): it rests after its last word; candle for a short one, page for a long one", () => {
  // his wish and his pick, Dec 22, 2026: "a full screen motion graphic for catechism quotes where each word is animating in nicely"
  const C = loadCore();
  const mk = (extra, q = {}) => ({ stage: { set: "church", cast: {} }, ...extra, sections: [
    { id: "q", say: "One two three.", words: [[0.5, 0.8, "One"], [0.9, 1.2, "two"], [1.3, 1.9, "three."]], dur: 2.2, quote: { cite: "Catechism 1", ...q } },
    { id: "n", say: "Next.", words: [[0.2, 0.6, "Next."]], dur: 1 }] });
  const len = (l) => { const s = C.compile(l).sections[0]; return +(s.t1 - s.t0).toFixed(2); };
  assert.equal(len(mk({})), 2.8, "a card over the scene: half a second after the words, as before");
  assert.equal(len(mk({ quotes: "motion" })), 4.2, "over the whole picture: it stays while its source comes in");
  assert.equal(len(mk({ quotes: "motion" }, { motion: "off" })), 2.8, "`motion: off` on one quotation: the card, and the card's timing");
  const own = mk({ quotes: "motion" }); own.sections[0].pad = 0.8;
  assert.equal(len(own), 3.1, "a section's own `pad:` still wins");
  const player = fs.readFileSync(path.join(ROOT, "three", "player.js"), "utf8");
  assert.match(player, /const MOTION = LESSON\.quotes === "motion";/);
  assert.match(player, /s\.quote\.motion === "page" \|\| s\.quote\.motion === "candle" \? s\.quote\.motion : s\.words\.length <= 20 \? "candle" : "page"/);
  assert.match(player, /if \(motion\) motionQuote\(c, o, t, qs, qc, kq, motion, W, H\);\n\s+else if \(kq > 0 && qs && MISSAL\)/, "without it, the cards as before");
  assert.match(player, /if \(o\.cc && kq < 0\.3 /, "no captions under a quotation: it is the text");
  for (const look of ["candle", "page"]) assert.match(player, new RegExp(`\\n    ${look}\\(c, t, Q, W, H`), `the "${look}" look`);
});

test("3D thumbnail: `poster: { at }` shows the lesson at that second with only its title, large; without it, the title card as before", () => {
  const player = fs.readFileSync(path.join(ROOT, "three", "player.js"), "utf8");
  assert.match(player, /const POSTER = document\.body\.classList\.contains\("poster"\) && LESSON\.poster \? LESSON\.poster : null;/);
  assert.match(player, /if \(POSTER\) \{ drawPoster\(c, W, H\); c\.restore\(\); return hits; \}/);
  assert.match(player, /t = Math\.min\(POSTER \? \+POSTER\.at \|\| 0 : 1\.5, TL\.duration\);/);
});

test("3D quiz list: it shrinks to fit any picture (his note: it ran off the bottom of the video), the finished list wide first", () => {
  const player = fs.readFileSync(path.join(ROOT, "three", "player.js"), "utf8");
  assert.match(player, /return 28 \* z \+ total <= H - \(H < 600 \? 84 : 122\);/);
  assert.match(player, /if \(!fits\(false, learned \? 18 : 10\) && learned\) fits\(true, 10\);/);
});

test("3D lines: each say and recap line, with its choices and its right answer (counted from 1)", () => {
  const lines = threeLines(sample);
  assert.deepEqual(lines.map((l) => l.name), ["intro", "quote", "comings", "comings-recap", "pick", "pick-recap", "remember", "outro"]);
  const by = Object.fromEntries(lines.map((l) => [l.name, l]));
  assert.equal(by.quote.quote, true);
  assert.equal(by.quote.cite, "Catechism 524");
  assert.deepEqual(by.comings.choices, ["One", "Two", "Three"]);
  assert.equal(by.comings.answer, 2);
  assert.equal(by["comings-recap"].choices, null); // its recap asks the same cards
  assert.equal(by["pick-recap"].answer, 3); // its own cards and answer
  assert.deepEqual(by["pick-recap"].choicePath, ["sections", 4, "ask", "recap", "choose"]);
  const segs = threeSegments(sample);
  assert.deepEqual(segs.map((s) => s.kind), ["intro", "line", "line", "line", "line", "line", "line", "outro"]);
  assert.equal(segs[1].index, 1);
  assert.throws(() => threeLines({ ...sample, sections: [...sample.sections, { id: "intro", say: "Again" }] }), /Two sections/);
});

test("3D lessons: quotes for the quote check, and the Watch & Sing quiz from the questions", () => {
  assert.deepEqual(threeQuotes(sample).map((q) => q.source), [null, "ccc"]);
  const w = watchThree({ lesson: sample, course: { slug: "celebrate-3d", watch: "celebrate" } });
  assert.equal(w.id, "what-is-advent-3d");
  assert.deepEqual(w.sources, [{ label: "Catechism", url: "https://www.vatican.va/archive/ENG0015/__P1L.HTM" }]);
  const quiz = w.quiz;
  assert.equal(quiz[0].answer, 1); // Watch & Sing counts from 0
  assert.equal(quiz[0].why, "Advent gets us ready for two comings.");
  assert.deepEqual(quiz[1].choices, ["X", "Y", "Z"]);
  assert.equal(quiz[1].answer, 2);
});

test("the 3D kits don't take each other's rooms or props", () => {
  const core = loadCore();
  const base = new Set([...Object.keys(core.SETS), ...Object.keys(core.PROPS)]);
  const owner = {};
  for (const k of KITS) {
    const C = loadCore([k]);
    for (const name of [...Object.keys(C.SETS), ...Object.keys(C.PROPS)].filter((n) => !base.has(n))) {
      assert.ok(!owner[name], `"${name}" is in both kits/${owner[name]}.js and kits/${k}.js`);
      owner[name] = k;
    }
  }
  // all of them on one page still works (a lesson may name more than one kit)
  assert.ok(loadCore(KITS).compile);
});

test("every 3D lesson opens and plays: its words, cues, rooms, marks and props", needsYaml, async () => {
  const { loadLesson } = await import("../scripts/lib.mjs");
  const { playerLesson, readTts, kitNames } = await import("../scripts/three.mjs");
  const dirs = fs.readdirSync(path.join(ROOT, "courses")).flatMap((c) => {
    const d = path.join(ROOT, "courses", c);
    return fs.statSync(d).isDirectory() ? fs.readdirSync(d).map((l) => path.join(d, l)).filter((l) => fs.existsSync(path.join(l, "lesson.yml"))) : [];
  });
  let n = 0;
  for (const dir of dirs) {
    const info = loadLesson(dir);
    if (!info.three) continue;
    n++;
    const where = path.relative(ROOT, dir);
    for (const k of kitNames(info.lesson)) assert.ok(KITS.includes(k), `${where}: no kit "${k}"`);
    const deps = { recording: () => null, ttsUrl: (name) => (fs.existsSync(path.join(dir, "tts", `${name}.m4a`)) ? `tts/${name}.m4a` : null), fileUrl: () => null };
    const { lesson, notes } = playerLesson(info.lesson, readTts(dir), deps, { preview: false });
    assert.deepEqual(notes, [], `${where}: a cue's words aren't in its line`);
    // a tall person's look is painted on the model itself: the engine finds the head and the beard by those colors
    // (his note, Dec 22, 2026: the groom's beard stayed on his shirt when he turned his head); and no music there
    for (const [who, c] of [...Object.entries(lesson.stage.cast ?? {}), ...Object.values(lesson.stage.away ?? {}).flatMap((a) => Object.entries(a?.cast ?? {}))]) {
      if (!/^tall-/.test(c.figure ?? "")) continue;
      const colors = new Set((Array.isArray(c.cells?.[0]?.[0]) ? c.cells.flat() : c.cells ?? []).map((x) => String(x[3]).toLowerCase()));
      for (const k of ["skin", "hair", "eyes"]) assert.ok(colors.has(c.look?.[k]), `${where}: ${who}'s ${k} (${c.look?.[k]}) isn't on the model`);
    }
    if (/grown-ups-3d/.test(where)) assert.equal(info.lesson.music, undefined, `${where}: no music in a grown-up lesson (his note, Dec 22, 2026)`);
    if (/grown-ups-3d/.test(where)) assert.equal(info.lesson.quotes, "motion", `${where}: a grown-up lesson's quotations take the whole picture (his pick, Dec 22, 2026)`);
    const C = loadCore(kitNames(info.lesson));
    const tl = C.compile(lesson); // throws on a cue word that isn't in the line, a wrong pose, a question with no right answer
    const set = C.SETS[lesson.stage.set] && C.room(fakeThree(), fakeThree(), lesson.stage);   // the room is built from its spec (table, cast seats, the lesson's own marks and shots)
    assert.ok(set, `${where}: no room "${lesson.stage.set}"`);
    const props = {};
    for (const [name, p] of Object.entries(lesson.stage.props ?? {})) {
      assert.ok(C.PROPS[p.kit], `${where}: prop ${name} has no kit "${p.kit}"`);
      assert.ok(set.marks[p.mark], `${where}: prop ${name} stands on no mark "${p.mark}"`);
      props[name] = C.PROPS[p.kit](fakeThree(), { glow: fakeThree(), Vox: C.Vox, tint: fakeThree(), makeCanvas: fakeThree(), spec: p });
    }
    const cast = [...Object.keys(lesson.stage.cast ?? {}), ...Object.values(lesson.stage.away ?? {}).flatMap((a) => Object.keys(a.cast ?? {}))];
    // in church people never look up (his rule, Dec 19): no head-up cue while the lesson is in a church scene
    {
      let now = 'home';
      const church = (n) => /church/.test(n === 'home' ? (lesson.stage?.set ?? '') : (lesson.stage?.away?.[n]?.set ?? ''));
      for (const sec of lesson.sections ?? []) for (const c of [...(sec.cues ?? []), ...(sec.ask?.recap?.cues ?? [])]) {
        if (c.go) now = c.go;
        for (const v of Object.values(c)) {
          const h = v && typeof v === 'object' ? v.head : null;
          assert.ok(!(church(now) && (/^up/.test(String(h)) || (Array.isArray(h) && h[0] < 0))), `${where}: someone looks up in church (${sec.id})`);
        }
      }
    }
    const marksOf = {};                                   // each person walks on the marks of the scene they're in
    for (const [name, c] of Object.entries(lesson.stage.cast ?? {})) assert.ok(set.marks[c.mark], `${where}: ${name} stands on no mark "${c.mark}"`);
    // away scenes (`stage.away`, cut to with `go:`): their own rooms, shots and parts
    const away = {};
    for (const [name, a] of Object.entries(lesson.stage.away ?? {})) {
      away[name] = C.SETS[a.set] && C.room(fakeThree(), fakeThree(), a); assert.ok(away[name], `${where}: no room "${a.set}" for away scene ${name}`);
      for (const [pn, p] of Object.entries(a.props ?? {})) {                     // props there, on that scene's marks
        assert.ok(C.PROPS[p.kit], `${where}: prop ${pn} has no kit "${p.kit}"`);
        assert.ok(away[name].marks[p.mark], `${where}: prop ${pn} stands on no mark "${p.mark}" in ${a.set}`);
        props[pn] = C.PROPS[p.kit](fakeThree(), { glow: fakeThree(), Vox: C.Vox, tint: fakeThree(), makeCanvas: fakeThree(), spec: p });
      }
      for (const [cn, c] of Object.entries(a.cast ?? {})) assert.ok(away[name].marks[c.mark], `${where}: ${cn} stands on no mark "${c.mark}" in ${a.set}`);
      for (const cn of Object.keys(a.cast ?? {})) marksOf[cn] = away[name].marks;
    }
    const allProps = { ...(lesson.stage.props ?? {}), ...Object.fromEntries(Object.values(lesson.stage.away ?? {}).flatMap((a) => Object.entries(a.props ?? {}))) };
    const parts = new Set([...Object.keys(set.parts ?? {}), ...Object.values(away).flatMap((a) => Object.keys(a.parts ?? {})),
      ...Object.entries(props).flatMap(([n, p]) => Object.keys(p?.parts ?? {}).map((k) => `${n}.${k}`))]);
    for (const cn of Object.keys(lesson.stage.cast ?? {})) marksOf[cn] = set.marks;
    let here = set;
    for (const c of tl.cues) {
      if (c.go) { here = c.go === "home" ? set : away[c.go]; assert.ok(here, `${where} ${c.from}: no away scene "${c.go}"`); }
      if (c.camera) assert.ok(here.shots[c.camera], `${where} ${c.from}: no camera shot "${c.camera}"`);
      for (const a of cast) if (c[a]?.walk) assert.ok(marksOf[a][c[a].walk], `${where} ${c.from}: ${a} walks to no mark "${c[a].walk}"`);
      for (const v of [].concat(c.show ?? [], c.hide ?? [])) assert.ok(v in allProps || cast.includes(v), `${where} ${c.from}: "${v}" isn't on the stage`);
      for (const v of [].concat(c.light ?? [], c.on ?? [], c.off ?? [])) if (typeof v === "string") assert.ok(parts.has(v), `${where} ${c.from}: no part "${v}"`);
    }
    // his intro and outro end the way he always ends them
    const say = Object.fromEntries(info.lesson.sections.map((s) => [s.id, String(s.say ?? "").trim()]));
    if (say.intro) assert.match(say.intro, /I'm your host Shalone Cason, and let's begin in the name of the Father and of the Son and of the Holy Spirit\.$/, `${where}: intro`);
    if (say.outro) assert.match(say.outro, /Thanks for learning with us\. I've been your host Shalone, and until next time, stay holy, my friends\.$/, `${where}: outro`);
    // the computer voice it has is for the words it has now
    const tts = readTts(dir);
    for (const [name, t] of Object.entries(tts.lines ?? {})) {
      const line = threeLines(info.lesson).find((l) => l.name === name);
      assert.ok(line, `${where}: tts/${name}.m4a is for a line that's gone`);
      assert.ok(fs.existsSync(path.join(dir, "tts", `${name}.m4a`)), `${where}: tts/${name}.m4a is missing`);
    }
  }
  assert.ok(n >= 6, `only ${n} 3D lessons`);
});

test("his recording's words line up with the script; a cue whose words are gone moves to the line's start", needsYaml, async () => {
  const { alignWords, fixCues } = await import("../scripts/three.mjs");
  const w = alignWords("So, Advent gets us ready!", [{ w: "so", start: 0.2, end: 0.4 }, { w: "Advent", start: 0.5, end: 1.0 }, { w: "ready", start: 1.6, end: 2.0 }]);
  assert.deepEqual(w.map((x) => x[2]), ["So,", "Advent", "gets", "us", "ready!"]);
  assert.deepEqual(w[1].slice(0, 2), [0.5, 1]);
  assert.ok(w[2][0] >= 1 && w[3][1] <= 1.6, "the words he skipped share the time between");
  const cues = [{ at: "Advent" }, { at: "second coming" }, { at: "end" }, { at: 2 }];
  const notes = fixCues(cues, w, "Explain");
  assert.equal(notes.length, 1);
  assert.deepEqual(cues.map((c) => c.at), ["Advent", 0, "end", 2]);
});

test("the Script tab's edits change a 3D lesson's line and choices, and never a quotation", needsYaml, async () => {
  const { applyEdits } = await import("../scripts/studio.mjs");
  const YAML = (await import("yaml")).default;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "three-edit-"));
  const src = path.join(ROOT, "courses", "celebrate-3d", "04-christmas", "lesson.yml");
  fs.copyFileSync(src, path.join(dir, "lesson.yml"));
  const before = fs.readFileSync(src, "utf8");
  const line = "Merry Christmas, friends! The Catechism tells us where the King of the world was born.";
  const L0 = YAML.parse(before);
  const asked = L0.sections.find((s) => Array.isArray(s.ask?.choose));
  const choices = asked.ask.choose.map((c, i) => (i === 0 ? "A brand new choice" : typeof c === "string" ? c : c.text));
  assert.deepEqual(applyEdits(dir, [{ section: "lead", text: line }, { section: asked.id, choices }]).length, 2);
  const after = fs.readFileSync(path.join(dir, "lesson.yml"), "utf8");
  const L = YAML.parse(after);
  assert.equal(L.sections.find((s) => s.id === "lead").say, line);
  const first = L.sections.find((s) => s.id === asked.id).ask.choose[0];
  assert.equal(typeof first === "string" ? first : first.text, "A brand new choice");
  if (typeof asked.ask.choose[0] === "object") assert.equal(first.icon, asked.ask.choose[0].icon, "a choice keeps its picture");
  // everything else stays as it was, comments too
  const comments = (t) => t.match(/^\s*#.*$/gm);
  assert.deepEqual(comments(after), comments(before));
  const quote = threeLines(L).find((l) => l.quote);
  assert.throws(() => applyEdits(dir, [{ section: quote.name, text: "Something else" }]), /quotation/);
  fs.rmSync(dir, { recursive: true, force: true });
});

test("3D video frames: the cards are drawn over the 3D picture, never on a wiped canvas (both ways of making the video)", () => {
  // drawOverlay() clears its canvas for the screen (the overlay has a canvas of its own there). A video frame has the 3D
  // picture on its canvas already (Dec 21, 2026: videos came out black with cards), so both exports draw the words on a
  // canvas of their own and lay that over the picture; a script that draws straight on the frame says over: true.
  const player = fs.readFileSync(path.join(THREE, "player.js"), "utf8"), exp = fs.readFileSync(path.join(THREE, "export.js"), "utf8");
  assert.match(player, /if \(!o\.over\) c\.clearRect\(0, 0, W, H\);/);
  for (const [name, src] of [["player.js", player], ["export.js", exp]]) {
    const calls = [...src.matchAll(/(\w+)\.drawImage\(xc, 0, 0\);\s*(?:P\.)?drawOverlay\((\w+), ([^;]*)\);\s*(\w+)\.drawImage\((\w+), 0, 0\);/g)];
    assert.ok(calls.length === 1, `${name}: one video frame loop`);
    const [, frame, words, , onto, from] = calls[0];
    assert.notEqual(words, frame, `${name}: the words are not drawn on the frame itself (that wipes the picture)`);
    assert.equal(onto, frame, `${name}: the words are laid over the frame`);
    assert.match(src, new RegExp(`${from} = (?:P\\.)?newCanvas\\(W, H\\), ${words} = ${from}\\.getContext\\("2d"\\)`), `${name}: the words have a canvas of their own`);
  }
});

test("3D speech check: what Whisper hears against the script, word by word; marks, capitals and small numbers don't count", needsYaml, async () => {
  const { sounds, differences } = await import("../scripts/three-speech-check.mjs");
  const said = sounds("Only God forgives sins. ... by virtue of his divine authority he gives this power to men, 3 times.");
  assert.deepEqual(differences(said, sounds(" Only God forgives sins by virtue of his divine authority. He gives this power to men three times")), []);
  assert.deepEqual(differences(said, sounds("Only God forgive sins by virtue of his authority he gives this power to men three times")),
    [{ said: ["forgives"], heard: ["forgive"] }, { said: ["divine"], heard: [] }]);
  assert.deepEqual(differences(sounds("Christ – Our Pascha"), sounds("Christ, our Pasca!")), [{ said: ["pascha"], heard: ["pasca"] }]);
  assert.deepEqual(differences(sounds("the penitent’s three acts"), sounds("The penitent's three acts.")), []);
  assert.deepEqual(differences(sounds("Christ himself, our Saviour, at this hour"), sounds("Christ Himself, our Savior, at this hour.")), []);
  // the voice itself: a "sentence" with nothing to say (the "..." of a shortened quotation) is a pause, never sent to a voice
  const py = fs.readFileSync(path.join(THREE, "voice.py"), "utf8");
  assert.match(py, /if not silent\(x\):\s+by\.setdefault\(who/);          // whoever talks, the "..." goes to no voice
  assert.match(py, /if silent\(sent\):/);
});

test("the lesson animals in core.js match the games' (run node tools/lesson-animals.mjs)", async () => {
  const { withBlock } = await import("../../tools/lesson-animals.mjs");
  const src = fs.readFileSync(path.join(THREE, "core.js"), "utf8");
  assert.equal(withBlock(src), src);
});

test("halo: add gives a saint a halo also when his figure has a little gold trim (Mary's veil), and only one", { skip: !hasYaml }, async () => {
  const { playerLesson, figureCells } = await import("../scripts/three.mjs");
  const gold = (f) => f.filter((v) => String(v[3]).toLowerCase() === "#ffd75e").length;
  if (!figureCells("mary-idle", { eyes: "#2a1a10" })) return;   // his library isn't on this computer
  const cells = (figure) => playerLesson({ title: "t", slug: "t", stage: { set: "void", cast: { m: { body: "woman", figure, halo: "add", look: { eyes: "#2a1a10" } } } }, sections: [] }, {}, { recording: () => null }).lesson.stage.cast.m.cells;
  for (const f of cells("mary-idle")) assert.ok(gold(f) >= 30, "Mary has a halo");
  const risen = figureCells("jesus-risen-idle", { eyes: "#2a1a10" });
  cells("jesus-risen-idle").forEach((f, i) => assert.equal(gold(f), gold(risen[i]), "his own halo stays as it is"));
});

test("every thumbnail of a 3D series has the same background (his rule, Dec 22)", () => {
  for (const c of fs.readdirSync(path.join(ROOT, "courses")).filter((d) => d.endsWith("-3d"))) {
    const dir = path.join(ROOT, "courses", c), seen = new Map();
    for (const l of fs.readdirSync(dir)) {
      const f = path.join(dir, l, "lesson.yml"); if (!fs.existsSync(f)) continue;
      const bg = /^  bg: (\[[^\]]*\])/m.exec(fs.readFileSync(f, "utf8"))?.[1]; if (bg) seen.set(bg, l);
    }
    assert.ok(seen.size <= 1, `${c}: ${[...seen].map(([bg, l]) => `${l} ${bg}`).join("; ")}`);
  }
});
