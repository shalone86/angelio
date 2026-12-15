// Spots to decorate on the backdrops (hub/public/games/diorama/spots.js, findSpots in scene.js, placeOnSpot in store.js).
// The backdrops are the real three.js ones, built in node (as in diorama-stack.test.js).
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import vm from "node:vm";
import fs from "node:fs";
import { BASES, PIECES } from "../public/games/diorama/catalog.js";
import { SPOT_IDS, SPOT_KIND, LAYOUTS, fitsSpot, openSpots, autoLayout } from "../public/games/diorama/spots.js";
import { HOLY, isPerson } from "../public/games/diorama/rules.js";
import { demoDiorama, loadDiorama, saveDiorama, placeOnSpot, placePiece, stackPiece, movePiece, moveOnto, removePiece } from "../public/games/diorama/store.js";

const pub = new URL("../public/", import.meta.url);
register("data:text/javascript," + encodeURIComponent(
    `export async function resolve(s,c,n){ if (s.startsWith("/") && !s.startsWith("//")) return n(${JSON.stringify(pub.href)} + s.slice(1), c); return n(s,c); }`));
vm.runInThisContext(fs.readFileSync(new URL("vendor/three-r128.min.js", pub), "utf8"));
const ctx = new Proxy({}, { get: (t, k) => (/Gradient$/.test(String(k)) ? () => ({ addColorStop() {} }) : () => {}), set: () => true });
globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx }) };
const { findSpots } = await import(new URL("games/diorama/scene.js", pub).href);
const { populateToyboxBoard } = await import(new URL("games/diorama/stages.js", pub).href);
const THREE = globalThis.THREE;
const memStore = () => { const m = {}; return { getItem: (k) => m[k] ?? null, setItem: (k, v) => { m[k] = String(v); } }; };
const board = (base) => { const g = new THREE.Group(); populateToyboxBoard(g, base, {}, new Map()); return g; };
const boxes = (g) => { const out = []; g.updateMatrixWorld(true); g.traverse((o) => { if (o.isMesh && !o.userData.isFloorTile && !o.material.transparent) out.push(new THREE.Box3().setFromObject(o)); }); return out; };

test("every world's backdrop has all six spots, each on something solid, on the backdrop and apart from each other", () => {
  for (const base of BASES) {
    assert.ok(LAYOUTS[base.style], `${base.style} has a layout`);
    const g = board(base), spots = findSpots(g, base.style), solid = boxes(g);
    assert.deepEqual(Object.keys(spots).sort(), [...SPOT_IDS].sort(), `${base.id} has all six`);
    const near = (x, y, z) => solid.some((b) => b.distanceToPoint(new THREE.Vector3(x, y, z)) < 0.12);
    const room = [];
    for (const [id, s] of Object.entries(spots)) {
      assert.ok(near(s.x, s.y, s.z) || s.kind === "wall", `${base.id} ${id} touches something`);
      assert.ok(s.z < -34 && s.y > 0 && s.y < 40, `${base.id} ${id} is on the backdrop`);
      const yMid = s.kind === "wall" ? s.y : s.kind === "roof" ? s.y + s.s / 2 : s.y - s.s / 2;
      room.push({ id, x: s.x, y: yMid, s: s.s });
      if (s.kind === "hang") { // room for a bell: nothing solid where it hangs
        const c = new THREE.Vector3(s.x, s.y - s.s * 0.55, s.z);
        assert.ok(!solid.some((b) => b.containsPoint(c)), `${base.id} ${id} hangs in the open`);
      }
    }
    for (const a of room) for (const b of room) if (a.id < b.id) {
      assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > 4, `${base.id}: ${a.id} and ${b.id} are apart`);
    }
  }
});

test("his own backdrop gets the same six spots from its shape; a plain tabletop gets none", () => {
  for (const base of BASES.filter((b) => b.id !== "theater")) {
    const spots = findSpots(board(base), null);
    assert.deepEqual(Object.keys(spots).sort(), [...SPOT_IDS].sort(), `${base.id} read as an upload`);
  }
  assert.deepEqual(findSpots(board({ ...BASES[0], id: "x", style: "plain", backdropSlug: "none" }), "plain"), {});
  assert.equal(autoLayout([]), null);
});

test("what fits where: the bell in every kind of spot; people, big things and holy things never", () => {
  for (const id of SPOT_IDS) assert.ok(fitsSpot("prop-church-bell", id), id);
  assert.ok(fitsSpot("decor-wreath", "door") && !fitsSpot("decor-wreath", "roof-left"));
  assert.ok(fitsSpot("decor-weathervane", "roof-left") && !fitsSpot("decor-weathervane", "door"));
  const OWNER_PICKS = new Set(["prop-lamp"]); // his call (Dec 15, 2026): the sanctuary lamp may stand on a roof
  for (const p of PIECES) if ((isPerson(p) || HOLY.has(p.id) || p.animal?.startsWith("cow")) && !OWNER_PICKS.has(p.id)) for (const id of SPOT_IDS) assert.equal(fitsSpot(p, id), false, p.id);
  for (const p of PIECES.filter((x) => x.id.startsWith("decor-"))) assert.ok(SPOT_IDS.some((s) => fitsSpot(p, s)), p.id);
  assert.deepEqual([...new Set(Object.values(SPOT_KIND))].sort(), ["hang", "roof", "wall"]);
});

test("hang a bell, save, load, move it to the floor and back, take it away", () => {
  const store = memStore();
  let d = { ...demoDiorama(), base: "chapel" };
  d.placed.chapel = [];
  let r = placeOnSpot(d, "chapel", "prop-church-bell", "bell");
  assert.ok(r.ok);
  const uid = r.item.uid;
  assert.equal(placeOnSpot(r.diorama, "chapel", "decor-wreath", "bell").reason, "occupied");
  assert.ok(!openSpots(r.diorama.placed.chapel, "prop-church-bell").includes("bell"));
  assert.equal(placeOnSpot(d, "chapel", "parish-boy", "door").reason, "rule");
  saveDiorama(r.diorama, store);
  d = loadDiorama(store);
  assert.deepEqual(d.placed.chapel, [{ uid, id: "prop-church-bell", spot: "bell", rot: 0 }]);
  r = movePiece(d, "chapel", uid, 2, 2);
  assert.deepEqual([r.item.gx, r.item.gz, r.item.spot], [2, 2, undefined]);
  const goose = stackPiece(r.diorama, "chapel", "animal-goose-a", uid);
  assert.ok(goose.ok);
  r = placeOnSpot(goose.diorama, "chapel", "prop-church-bell", "roof-left", { fromUid: uid });
  assert.ok(r.ok);
  const left = r.diorama.placed.chapel.find((x) => x.id === "animal-goose-a");
  assert.deepEqual([left.gx, left.gz, left.on], [2, 2, undefined], "the goose stays behind on the floor");
  assert.equal(stackPiece(r.diorama, "chapel", "animal-goose-a", uid).ok, false, "nothing stacks on a decoration up high");
  const pew = placePiece(r.diorama, "chapel", "prop-pew", 5, 5);
  assert.equal(moveOnto(pew.diorama, "chapel", left.uid, uid).ok, false);
  const lamp = placeOnSpot(pew.diorama, "chapel", "prop-lantern", "door");
  const on = moveOnto(lamp.diorama, "chapel", lamp.item.uid, pew.item.uid);
  assert.ok(on.ok);
  assert.deepEqual([on.item.gx, on.item.spot], [5, undefined], "off the door and onto the pew");
  assert.equal(removePiece(r.diorama, "chapel", uid).diorama.placed.chapel.length, 1);
});

test("a bad save: an unknown spot or two on one spot is dropped, the rest stays", () => {
  const store = memStore(), d = demoDiorama();
  d.placed.chapel = [
    { uid: "a", id: "decor-wreath", spot: "door", rot: 0 }, { uid: "b", id: "decor-banner", spot: "door", rot: 0 },
    { uid: "c", id: "decor-wreath", spot: "chimney", rot: 0 }, { uid: "d", id: "prop-pew", gx: 1, gz: 1, rot: 0 },
  ];
  saveDiorama(d, store);
  assert.deepEqual(loadDiorama(store).placed.chapel.map((x) => x.uid).sort(), ["a", "d"]);
});
