// The entrance at the start of Mass / the Divine Liturgy (his note, Dec 2026: "The altar boys clip thru the server when walking
// up and they clip through the altar once they get up there"). Walks processionPlan() in small steps and checks that nobody
// walks through anybody, the altar, the pews, the people standing in them, the iconostasis or the Holy Table.
import { test } from "node:test";
import assert from "node:assert/strict";
import { processionPlan, FRONT_Z, ROW_GAP, AISLE, STAND_Z, SERVER_SCALE, PRIEST_SCALE, groundAt, DOORS_Z, ICONOSTASIS, HOLY_TABLE_Z, iconostasisFor } from "../public/js/nave.js";
import { iconostasisDoors } from "../public/js/church-kit.js";
import { ROWS, SEATS, TOGETHER } from "../public/js/usher.js";

// footprints (half sizes across x and along z, facing +z), his models scaled as in the game
const SERVER = { hx: 2.5 * SERVER_SCALE, hz: 3 * SERVER_SCALE }; // the cross, candle or fan held out in front
const PRIEST = { hx: 2.5 * PRIEST_SCALE, hz: 2 * PRIEST_SCALE };
const CENSING = { hx: 2.5 * PRIEST_SCALE, hz: 3.5 * PRIEST_SCALE }; // the censer swings out in front
const PERSON = { hx: 2.5 * 0.95, hz: 2 * 0.95 }; // the biggest grown-up in a pew

const corners = (b) => { const c = Math.cos(b.rot), s = Math.sin(b.rot); return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [b.x + i * b.hx * c + j * b.hz * s, b.z - i * b.hx * s + j * b.hz * c]); };
/** Two boxes on the floor (centre x, z, half sizes hx, hz, turned rot around y like three.js) overlap by more than `slack`? */
function overlap(a, b, slack = 0.05) {
  const A = corners(a), B = corners(b);
  for (const P of [A, B]) for (let i = 0; i < 4; i++) {
    const [x1, z1] = P[i], [x2, z2] = P[(i + 1) % 4], nx = -(z2 - z1), nz = x2 - x1, n = Math.hypot(nx, nz);
    const pa = A.map(([x, z]) => (x * nx + z * nz) / n), pb = B.map(([x, z]) => (x * nx + z * nz) / n);
    if (Math.min(...pa) >= Math.max(...pb) - slack || Math.min(...pb) >= Math.max(...pa) - slack) return false;
  }
  return true;
}
const rect = (x0, x1, z0, z1) => ({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, hx: (x1 - x0) / 2, hz: (z1 - z0) / 2, rot: 0 });

/** Where each walker is at time t: {x, z, rot, moving} or null before they appear. */
function at(w, t) {
  if (!w || t < w.at) return null;
  let x = w.x, z = w.z, tt = t - w.at, rot = Math.PI;
  for (const l of w.legs) {
    const d = Math.hypot(l.x - x, l.z - z), dur = Math.max(0.12, d / l.speed);
    if (d > 0.1) rot = Math.atan2(l.x - x, l.z - z);
    if (tt < dur) return { x: x + (l.x - x) * (tt / dur), z: z + (l.z - z) * (tt / dur), rot, moving: true };
    tt -= dur; x = l.x; z = l.z;
  }
  return { x, z, rot: 0, moving: false };
}

function obstacles(byz, seats = SEATS) {
  const ICONOSTASIS = iconostasisFor(seats);
  const out = [];
  for (let r = 0; r < ROWS; r++) for (const sx of [-1, 1]) {
    const z = FRONT_Z + r * ROW_GAP, x0 = AISLE - 0.2, x1 = 60;
    out.push({ what: `pew row ${r}`, ...rect(sx < 0 ? -x1 : x0, sx < 0 ? -x0 : x1, z - 1.5, z + 2.1) });
    const sz = z - STAND_Z, px = AISLE + 3.3 - PERSON.hx; // seat 0's grown-up, standing up
    out.push({ what: `people standing in row ${r}`, ...rect(sx < 0 ? -x1 : px, sx < 0 ? -px : x1, sz - PERSON.hz, sz + PERSON.hz) });
  }
  if (byz) {
    for (const sx of [-1, 1]) {
      // the iconostasis, wall to wall, but for the royal doors and the deacon's door on each side (both stand open)
      const IZ = ICONOSTASIS.z, D = iconostasisDoors(ICONOSTASIS), d0 = D.deaconX - D.deaconW / 2, d1 = D.deaconX + D.deaconW / 2;
      out.push({ what: "iconostasis", ...rect(sx < 0 ? -d0 : 6.16, sx < 0 ? -6.16 : d0, IZ - 0.4, IZ + 0.4) });
      out.push({ what: "iconostasis", ...rect(sx < 0 ? -60 : d1, sx < 0 ? -d1 : 60, IZ - 0.4, IZ + 0.4) });
      out.push({ what: "deacon's door (open)", ...rect(sx < 0 ? -d1 - 0.15 : d1 - 0.3, sx < 0 ? -d1 + 0.3 : d1 + 0.15, IZ - 0.4 - D.deaconW, IZ + 0.4) });
      out.push({ what: "royal door (open)", ...rect(sx < 0 ? -6.3 : 5.7, sx < 0 ? -5.7 : 6.3, IZ - 5.9, IZ + 0.4) });
    }
    out.push({ what: "Holy Table", ...rect(-2.6, 2.6, HOLY_TABLE_Z - 2, HOLY_TABLE_Z + 2) });
  } else {
    out.push({ what: "altar", ...rect(-8.1, 8.1, FRONT_Z - 15.8, FRONT_Z - 9.2) });
  }
  // the usher(s) stepped aside by the doors
  for (const x of [-10, -17, 17]) out.push({ what: "usher", x, z: DOORS_Z - 3, hx: 2.5 * 1.06, hz: 2 * 1.06, rot: Math.PI / 2 });
  return out;
}

for (const seats of [SEATS, TOGETHER.seats]) for (const byz of [false, true]) {
  const name = `${byz ? "Divine Liturgy" : "Mass"} (${seats} to a pew)`;
  test(`${name}: nobody walks through anybody or anything in the entrance`, () => {
    const plan = processionPlan(byz, seats);
    const walkers = [...plan.servers.map((w, i) => w && { w, name: `server ${i}`, box: SERVER }), { w: plan.priest, name: "priest", box: null }].filter(Boolean);
    const obs = obstacles(byz, seats);
    const end = 60;
    for (let t = 0; t <= end; t += 0.02) {
      const now = walkers.map((k) => { const p = at(k.w, t); if (!p) return null; const fp = k.box ?? (byz && p.moving ? CENSING : PRIEST); return { name: k.name, x: p.x, z: p.z, rot: p.rot, ...fp }; }).filter(Boolean);
      for (let i = 0; i < now.length; i++) {
        for (let j = i + 1; j < now.length; j++) assert.ok(!overlap(now[i], now[j]), `${now[i].name} and ${now[j].name} meet at ${t.toFixed(2)}s (${now[i].x.toFixed(1)}, ${now[i].z.toFixed(1)}) / (${now[j].x.toFixed(1)}, ${now[j].z.toFixed(1)})`);
        for (const o of obs) assert.ok(!overlap(now[i], o), `${now[i].name} walks into the ${o.what} at ${t.toFixed(2)}s (${now[i].x.toFixed(1)}, ${now[i].z.toFixed(1)})`);
      }
    }
  });
  test(`${name}: everyone ends up in the sanctuary area, facing the people, on the floor there`, () => {
    const plan = processionPlan(byz, seats);
    for (const w of [...plan.servers, plan.priest].filter(Boolean)) {
      const last = w.legs[w.legs.length - 1];
      assert.ok(last.z < FRONT_Z + 1, `ends near the front (${last.z})`);
      assert.ok(groundAt(last.z, byz) >= 0, "has a floor");
    }
  });
}

test("the sanctuary is raised: people walk up its steps", () => {
  assert.equal(groundAt(0), 0);
  assert.equal(groundAt(FRONT_Z - 10), 1.6);
  assert.equal(groundAt(FRONT_Z - 10, true), 1.2);
  assert.ok(groundAt(FRONT_Z - 2) > 0 && groundAt(FRONT_Z - 2) < 1.6, "a step on the way up");
});

test("Divine Liturgy: the servers come out of the deacon's doors (one each side), only the priest out of the royal doors", () => {
  const plan = processionPlan(true), D = iconostasisDoors(ICONOSTASIS);
  const servers = plan.servers.filter(Boolean);
  assert.deepEqual(servers.map((w) => w.door).sort(), [-1, 1]);
  for (const w of servers) {
    assert.ok(w.z < ICONOSTASIS.z - 3, "starts behind the iconostasis, out of sight");
    assert.ok(Math.abs(Math.abs(w.x) - D.deaconX) < 0.5 && Math.sign(w.x) === w.door, "in line with his door");
    assert.equal(w.legs[0].x, w.x, "walks straight out through it");
    assert.ok(w.legs[0].z > ICONOSTASIS.z + 2, "onto the solea");
  }
  assert.equal(plan.priest.x, 0);
  assert.ok(plan.priest.at > Math.max(...servers.map((w) => w.at)), "the priest comes last");
});
