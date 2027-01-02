// Lesson core: turns a lesson file into a timeline, and the timeline into a three.js scene at any moment t.
// Everything on screen is a pure function of t (plus `idle`, used only for flicker and breathing), so the player can
// pause for a child's tap, seek anywhere, and the MP4 export can step frame by frame and get the same picture.
// No DOM here: the same file runs in the browser and in node (headless tests). three.js r128 (Angelio's vendored copy).
(function (root) {
  "use strict";

  // ───────── little helpers ─────────
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const lerp = (a, b, k) => a + (b - a) * k;
  // ───────── keeping clear of the furniture (the same code as the games': kit/steer.js is the master) ─────────
  // <route>
  const grow = (w, by) => ({ x0: w.x - w.w / 2 - by, x1: w.x + w.w / 2 + by, z0: w.z - w.d / 2 - by, z1: w.z + w.d / 2 + by });
  const within = (b, x, z) => x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1;
  /** Does the straight walk from (ax, az) to (bx, bz) go through box b (not just along its edge)? */
  function crosses(b, ax, az, bx, bz) {
    let t0 = 0, t1 = 1;
    for (const [p, d, lo, hi] of [[ax, bx - ax, b.x0, b.x1], [az, bz - az, b.z0, b.z1]]) {
      if (Math.abs(d) < 1e-9) { if (p <= lo || p >= hi) return false; continue; }
      let u0 = (lo - p) / d, u1 = (hi - p) / d;
      if (u0 > u1) [u0, u1] = [u1, u0];
      t0 = Math.max(t0, u0); t1 = Math.min(t1, u1);
      if (t1 - t0 < 1e-9) return false;
    }
    return true;
  }

  /** Is the straight walk from `from` to `to` clear of every wall, for someone `r` wide (half their width)? */
  function clearWalk(from, to, walls = [], r = 0) {
    return walls.every((w) => !crosses(grow(w, r), from.x, from.z, to.x, to.z));
  }

  /**
   * The way from `from` to `to` round the walls, for someone `r` wide: [{ x, z }, …] to walk to in turn, ending at `to`.
   * Straight there when nothing is in the way (so a walk that was already clear doesn't change); else the shortest way
   * round the walls' corners, `pad` clear of them. A wall either end is already standing in may be walked out of (or
   * into): the way is only kept clear of the others. If there is no way round at all, straight there (never stuck).
   */
  function routeAround(from, to, walls = [], r = 0, pad = 0.25) {
    const end = { x: to.x, z: to.z };
    if (!walls.length) return [end];
    const hard = walls.map((w) => grow(w, r)), soft = walls.map((w) => grow(w, r + pad));
    const mine = new Set(hard.filter((b) => within(b, from.x, from.z) || within(b, to.x, to.z)));
    const clear = (a, b) => hard.every((h) => mine.has(h) || !crosses(h, a.x, a.z, b.x, b.z));
    if (clear(from, end)) return [end];
    const nodes = [from, end];
    for (const s of soft) for (const [x, z] of [[s.x0, s.z0], [s.x0, s.z1], [s.x1, s.z0], [s.x1, s.z1]]) if (!hard.some((h) => within(h, x, z))) nodes.push({ x, z });
    const n = nodes.length, far = Array(n).fill(Infinity), prev = Array(n).fill(-1), done = Array(n).fill(false);
    far[0] = 0;
    for (;;) {
      let u = -1;
      for (let i = 0; i < n; i++) if (!done[i] && far[i] < Infinity && (u < 0 || far[i] < far[u])) u = i;
      if (u < 0 || u === 1) break;
      done[u] = true;
      for (let v = 1; v < n; v++) {
        if (done[v]) continue;
        const d = far[u] + Math.hypot(nodes[v].x - nodes[u].x, nodes[v].z - nodes[u].z);
        if (d < far[v] && clear(nodes[u], nodes[v])) { far[v] = d; prev[v] = u; }
      }
    }
    if (far[1] === Infinity) return [end];
    const path = [];
    for (let i = 1; i > 0; i = prev[i]) path.unshift({ x: nodes[i].x, z: nodes[i].z });
    return path;
  }
  // </route>
  // A walk from one mark to another goes straight there, as always, unless a set's furniture (`solids`) is in the way:
  // then round its corners (his note, Dec 18: "clipping into things ... fix this once and for all"). WALK_R is slimmer
  // than anyone, so a walk that was already clear is never changed; a way round keeps WALK_R + WALK_PAD clear.
  const WALK_R = 0.18, WALK_PAD = 0.3;
  /** The points to walk to in turn ([[x, z], …], ending at `to`) from `from` ([x, y, z]) to `to`, round `solids` ([x, z, w, d, h]). */
  /** Feet stand on the ground, never in it (his notes, last Dec 26: "clipping has been a persistent issue"). The low raised ground of a
   *  place (cobbles, a flagstone path, a rug, a doorstep: up to 14 cm) is read from its own blocks into a grid of 5 cm, once, around the
   *  people; `lift(x, y, z)` is how far somebody whose feet are at y must go up there. Nothing to write in a set. */
  function footing(THREE, root, people, area) {
    const C = 0.05, UP = 0.14, [x0, x1, z0, z1, y0, y1] = area, W = Math.ceil((x1 - x0) / C) + 1, D = Math.ceil((z1 - z0) / C) + 1, tops = new Map();
    const put = (i, k, y) => { const n = i + k * W, l = tops.get(n); if (!l) tops.set(n, [y]); else if (!l.includes(y)) l.push(y); };
    const flat = (ax, az, bx, bz, cx, cz, y) => {                          // a level triangle: every grid point under it
      const i0 = Math.max(0, Math.ceil((Math.min(ax, bx, cx) - x0) / C)), i1 = Math.min(W - 1, Math.floor((Math.max(ax, bx, cx) - x0) / C)), k0 = Math.max(0, Math.ceil((Math.min(az, bz, cz) - z0) / C)), k1 = Math.min(D - 1, Math.floor((Math.max(az, bz, cz) - z0) / C));
      for (let i = i0; i <= i1; i++) for (let k = k0; k <= k1; k++) { const x = x0 + i * C, z = z0 + k * C, p = (bx - ax) * (z - az) - (bz - az) * (x - ax), q = (cx - bx) * (z - bz) - (cz - bz) * (x - bx), r = (ax - cx) * (z - cz) - (az - cz) * (x - cx);
        if ((p >= -1e-7 && q >= -1e-7 && r >= -1e-7) || (p <= 1e-7 && q <= 1e-7 && r <= 1e-7)) put(i, k, y); }
    };
    const M = new THREE.Matrix4(), A = new THREE.Vector3(), B = new THREE.Vector3(), E = new THREE.Vector3();
    root.updateMatrixWorld(true);
    root.traverse((o) => {
      const at = o.isMesh && o.geometry?.attributes?.position; if (!at || !o.material || o.material.transparent || o.material.visible === false || o.material.isShaderMaterial || o.userData.billboard || o.userData.ignoreBounds) return;
      for (let q = o; q; q = q.parent) if (!q.visible || people.has(q)) return;
      const ix = o.geometry.index, n = ix ? ix.count : at.count; if (o.isInstancedMesh && n * o.count > 6e6) return;
      for (let c = 0; c < (o.isInstancedMesh ? o.count : 1); c++) {
        if (o.isInstancedMesh) { o.getMatrixAt(c, M); M.premultiply(o.matrixWorld); const e = M.elements; if (e[12] < x0 - 1 || e[12] > x1 + 1 || e[14] < z0 - 1 || e[14] > z1 + 1 || e[13] < y0 - 1 || e[13] > y1 + 1) continue; } else M.copy(o.matrixWorld);
        for (let i = 0; i + 2 < n; i += 3) {
          A.fromBufferAttribute(at, ix ? ix.getX(i) : i).applyMatrix4(M); if (A.y <= y0 + 0.004 || A.y > y1 + UP) continue;
          B.fromBufferAttribute(at, ix ? ix.getX(i + 1) : i + 1).applyMatrix4(M); if (Math.abs(B.y - A.y) > 0.002) continue;
          E.fromBufferAttribute(at, ix ? ix.getX(i + 2) : i + 2).applyMatrix4(M); if (Math.abs(E.y - A.y) > 0.002) continue;
          if ((B.z - A.z) * (E.x - A.x) - (B.x - A.x) * (E.z - A.z) > 0) flat(A.x, A.z, B.x, B.z, E.x, E.z, Math.round(A.y * 500) / 500);
        }
      }
    });
    return (x, y, z, r = 0.16) => {
      const found = []; let all = 0;
      for (let i = Math.ceil((x - r - x0) / C); i <= (x + r - x0) / C; i++) for (let k = Math.ceil((z - r - z0) / C); k <= (z + r - z0) / C; k++) {
        all++; if (i < 0 || k < 0 || i >= W || k >= D) continue; const l = tops.get(i + k * W); if (!l) continue;
        const h = Math.max(...l.map((t) => t - y)); if (h > UP) { const m = l.map((t) => t - y).filter((t) => t <= UP); if (!m.length || h < 0.5) continue; found.push(Math.max(...m)); } else if (h > 0.004) found.push(h);   // a step or a wall beside him is not ground; a tabletop overhead doesn't matter
      }
      if (!found.length) return 0; found.sort((a, b) => a - b);
      const h = found[Math.floor((found.length - 1) * 0.9)], part = found.length / all;   // a blade of grass lifts nobody; a third of the foot on stones does
      return h * smooth((part - 0.08) / (h > 0.07 ? 0.42 : 0.24));
    };
  }

  function walkWay(from, to, solids) {
    const walls = (solids || []).map(([x, z, w, d]) => ({ x, z, w, d }));
    return routeAround({ x: from[0], z: from[2] }, { x: to[0], z: to[2] }, walls, WALK_R, WALK_PAD).map((p) => [p.x, p.z]);
  }
  /** Where someone is `k` (0 to 1) of the way along `way` from `from`: { pos, heading }. */
  function walkAlong(from, way, k) {
    const pts = [[from[0], from[2]], ...way], lens = way.map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
    let d = lens.reduce((n, l) => n + l, 0) * k, i = 0;
    while (i < lens.length - 1 && d > lens[i]) d -= lens[i++];
    const u = lens[i] > 1e-9 ? d / lens[i] : 1, A = pts[i], B = pts[i + 1];
    return { pos: u >= 1 ? [B[0], 0, B[1]] : [lerp(A[0], B[0], u), 0, lerp(A[1], B[1], u)], heading: Math.atan2(B[0] - A[0], B[1] - A[1]) };
  }
  const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9' ]+/g, " ").replace(/\s+/g, " ").trim();
  const hash = (x, y, z) => (((Math.imul(x + 11, 73856093) ^ Math.imul(y + 7, 19349663) ^ Math.imul(z + 3, 83492791)) >>> 0) % 1000) / 1000;

  // ───────── 1. the timeline ─────────
  // Sections play one after another. A section lasts as long as its voice (or `hold` seconds). A section with an
  // `ask` plays its question, then waits for the child at `waitAt`; a right answer jumps the clock to `autoAt`, where
  // the outcome happens. A build question has one step per piece, each with its own wait. Played straight through
  // (or exported), the clock just runs past every wait, so the video shows the outcomes with no one there.
  /** His pose frames: one <body>-poses.vox per body (Angelio's docs/diorama-poses.md). point (10) is new, for hosts. */
  const POSES = { stand: 1, walk: [2, 3], kneel: 4, sit: 5, wave: 6, reach: 7, peek: 8, hold: 9, point: 10, pray: 4, bless: 7, pour: 7, "hold-wide": 9, "hold-close": 9, "hold-one": 9, "hold-left": 9, cross: 1, "cross-east": 1, "sit-long": 5, "sit-cross": 5, "sit-wave": 5, "sit-reach": 5 };
  /** His <body>-poses.vox (Dec 15, 2026): 12 frames, counted from 0 here. stand plays 0 and 1 (his idle); hold is two hands close. */
  const SHEET = { stand: [0, 1], walk: [2, 3], kneel: [4], pray: [4], sit: [5], wave: [6], reach: [7], bless: [7], pour: [7], peek: [8], "hold-wide": [9], "hold-close": [10], hold: [10], "hold-one": [11], point: [0, 1] };
  const HAND = "#00ff00";                                         // his hand voxel in a hold pose: held things sit on it
  // From his poses file: the left-hand hold (his right-hand hold with the arm mirrored); point, until he draws frame 12
  // (his reach with only the reaching arm: the feet and the other arm stay as in stand; his pick, Dec 16); and each arm
  // gesture done over his idle too (what the arm changes from frame 0, put on frame 1), so a figure holding or pointing still bobs.
  const GESTURES = ["wave", "reach", "hold-wide", "hold-close", "hold-one", "hold-left", "point"];
  /** Any pose's second frame, made the way his idle is: one row of the body goes in and everything above it drops a voxel,
   *  arms, hands and held things too. His rule (Dec 21): whoever holds a pose still bobs; frozen people look wrong. Null when
   *  there are no eyes to measure from. `grown`: three rows from shoulder to hand (a child has two). */
  function bobOf(f, eyes, grown) {
    const e = String(eyes || "").toLowerCase(), E = e ? f.filter((c) => String(c[3]).toLowerCase() === e) : [];
    if (!E.length || E.length > 4) return null;
    const row = Math.max(...E.map((c) => c[1])) - (grown ? 3 : 2), zb = Math.max(...E.map((c) => c[2])) - 1, key = (x, y, z) => `${x},${y},${z}`, M = new Map();
    for (const c of f) if (c[1] !== row) { const y = c[1] > row ? c[1] - 1 : c[1]; M.set(key(c[0], y, c[2]), [c[0], y, ...c.slice(2)]); }
    for (const c of f) if (c[1] === row && c[2] !== zb && !M.has(key(c[0], row - 1, c[2]))) M.set(key(c[0], row - 1, c[2]), [c[0], row - 1, ...c.slice(2)]);   // an arm in front or behind, a lock of hair
    return [...M.values()];
  }
  /** A step made from a standing or bobbing frame, the way his own walk models are drawn (joseph-walk): one foot a block
   *  forward and the other a block back, the hands swinging the other way. side: 1 or -1. Null when his feet aren't found. */
  function strideOf(f, eyes, side) {
    const e = String(eyes || "").toLowerCase(), E = e && f ? f.filter((c) => String(c[3]).toLowerCase() === e) : [];
    if (!E.length || E.length > 4) return null;
    const X = E.map((c) => c[0]), cX = (Math.min(...X) + Math.max(...X)) / 2, zb = Math.max(...E.map((c) => c[2])) - 1, y0 = Math.min(...f.map((c) => c[1])), key = (x, y, z) => `${x},${y},${z}`;
    const M = new Map(f.map((c) => [key(c[0], c[1], c[2]), c]));
    if (!M.has(key(cX - 1, y0, zb)) || !M.has(key(cX + 1, y0, zb)) || M.has(key(cX - 2, y0, zb)) || M.has(key(cX + 2, y0, zb))) return null;
    const move = (dx, y, dz) => { const c = M.get(key(cX + dx, y, zb)), to = key(cX + dx, y, zb + dz); if (!c || M.has(to)) return; M.delete(key(cX + dx, y, zb)); M.set(to, [c[0], y, zb + dz, ...c.slice(3)]); };
    for (const s of [-1, 1]) {
      move(s, y0, s * side);
      if (!M.has(key(cX + 2 * s, y0 + 2, zb + 1)) && !M.has(key(cX + 3 * s, y0 + 1, zb))) move(2 * s, y0 + 1, -s * side);   // a hand with something in it stays
    }
    return [...M.values()];
  }
  /** How high his eyes are on a frame, and the top block of each of its columns. */
  function bobInfo(f, eyes) {
    const e = String(eyes || "").toLowerCase(), E = e ? f.filter((c) => String(c[3]).toLowerCase() === e) : [], tops = new Map(); if (!E.length) return null;
    for (const c of f) { const k = `${c[0]},${c[2]}`; if (!(tops.get(k) >= c[1])) tops.set(k, c[1]); }
    return { eye: Math.max(...E.map((c) => c[1])), tops };
  }
  /** Does the second frame only go down (his bob), or does an arm or a censer move in it too? From the tops of the two frames' columns. */
  function onlyBobs(a, b, big) {
    let off = 0, far = 0;                                                // one block drawn a row lower (a hand in a beard) is still only a bob
    for (const [k, y] of a.tops) { const v = b.tops.get(k); if (v == null) off++; else if (Math.abs(v - y) > 2.6 * big) return false; else if (Math.abs(v - y) > 1.6 * big) far++; }
    for (const k of b.tops.keys()) if (!a.tops.has(k)) off++;
    return off <= 8 * big * big && far <= 2 * big * big;
  }
  /** Is this a grown-up's body? From his stand frame: eyes to the floor. */
  const grownUp = (f, eyes) => { const e = String(eyes || "").toLowerCase(), E = f.filter((c) => String(c[3]).toLowerCase() === e); return !E.length || Math.max(...E.map((c) => c[1])) - Math.min(...f.map((c) => c[1])) >= 5; };
  function sheetFrames(list, eyes) {
    const L = list.slice(), ids = { ...SHEET }, key = (c) => `${c[0]},${c[1]},${c[2]}`;
    const map = (f) => new Map(f.map((c) => [key(c), c]));
    const diff = (a, b) => { const A = map(a), B = map(b); return { add: [...B.values()].filter((c) => A.get(key(c))?.[3] !== c[3]), del: [...A.values()].filter((c) => !B.has(key(c))) }; };
    const apply = (f, d, fx = (c) => c) => { const M = map(f); for (const c of d.del) M.delete(key(fx(c))); for (const c of d.add) { const m = fx(c); M.set(key(m), m); } return [...M.values()]; };
    const has = (i) => L[i]?.length;
    if (!has(0)) return { L, ids };
    const xs = L[0].map((c) => c[0]), mid = (Math.min(...xs) + Math.max(...xs)) / 2, floor = Math.min(...L[0].map((c) => c[1]));
    // A reaching hand with only a lock of hair behind it hung in the air (his girl, his note Dec 22): the sleeve comes
    // down from the shoulder under the hair, and the hand goes out from it.
    if (has(7)) {
      const A = map(L[0]), M = map(L[7]), hand = diff(L[0], L[7]).add.filter((c) => c[1] > floor).sort((a, b) => b[2] - a[2])[0];
      if (hand) {
        const [x, y, z] = hand, k = (a, b, c) => `${a},${b},${c}`, behind = M.get(k(x, y, z - 1)), was = A.get(k(x, y, z - 1)), up = A.get(k(x, y, z - 2));
        if (behind && was && behind[3] === was[3] && up && !M.has(k(x, y, z - 2)) && !M.has(k(x, y - 1, z - 2)) && !M.has(k(x, y - 1, z - 1))) {
          M.delete(k(x, y, z));
          M.set(k(x, y, z - 2), up); M.set(k(x, y - 1, z - 2), [x, y - 1, z - 2, ...up.slice(3)]); M.set(k(x, y - 1, z - 1), [x, y - 1, z - 1, ...hand.slice(3)]);
          L[7] = [...M.values()];
        }
      }
    }
    if (has(11)) ids["hold-left"] = [L.push(apply(L[0], diff(L[0], L[11]), (c) => [2 * mid - c[0], ...c.slice(1)])) - 1];
    if (has(12)) ids.point = [12];
    else if (has(7)) {
      const d = diff(L[0], L[7]), up = d.add.filter((c) => c[1] > floor);
      if (up.length) {
        const top = up.reduce((a, c) => (c[1] > a[1] ? c : a)), side = (c) => Math.sign(c[0] - mid) === Math.sign(top[0] - mid);
        const arm = (c) => c[1] > floor && side(c);
        ids.point = [L.push(apply(L[0], { add: d.add.filter(arm), del: d.del.filter(arm) })) - 1];
      }
    }
    // The sign of the cross (his picks, Dec 20): his stand frame with only the right arm moved, the same sleeves and one
    // hand, never longer. Four frames: forehead (the hand reaches the middle of the face), chest, left shoulder, right
    // shoulder. A child's arm is a sleeve and a hand. Found from his eyes; a body without that arm just stands.
    const e = String(eyes || "").toLowerCase(), eyeC = e ? L[0].filter((c) => String(c[3]).toLowerCase() === e) : [];
    if (eyeC.length && eyeC.length <= 4) {
      const ex = eyeC.map((c) => c[0]), cX = (Math.min(...ex) + Math.max(...ex)) / 2, sh = Math.max(...eyeC.map((c) => c[1])) - 2, zf = Math.max(...eyeC.map((c) => c[2])), zb = zf - 1;
      const M = map(L[0]), at = (x, y, z) => M.get(`${x},${y},${z}`), arm = [];
      for (let i = 0; i < 3 && at(cX - 2, sh - i, zb); i++) arm.push(at(cX - 2, sh - i, zb));
      const sleeve = arm[0], hand = arm[arm.length - 1];
      if (arm.length >= 2 && sleeve[3] !== hand[3] && Math.max(...ex) - Math.min(...ex) === 2) {
        const P = arm.length === 3
          ? [[[-2, 0, zf], [-1, 1, zf + 1], [0, 2, zf + 1]], [[-2, 0, zb], [-1, -1, zf], [0, -1, zf]], [[-1, 0, zf], [0, 0, zf], [1, 0, zf]], [[-2, 0, zb], [-2, -1, zb], [-2, 0, zf]]]
          : [[[-1, 1, zf + 1], [0, 2, zf + 1]], [[-1, 0, zf], [0, 0, zf]], [[0, 0, zf], [1, 0, zf]], [[-2, 0, zb], [-2, 0, zf]]];
        const fr = P.map((pts) => apply(L[0], { del: arm, add: pts.map(([dx, dy, z], i) => { const src = i === pts.length - 1 ? hand : sleeve; return [cX + dx, sh + dy, z, ...src.slice(3)]; }) }));
        const [f, c, l, r] = fr.map((x) => L.push(x) - 1);
        ids.cross = [f, c, l, r]; ids["cross-east"] = [f, c, r, l];
      }
    }
    // Raising a hand, or reaching one out, from the couch (his note, Dec 26: "one character stands on the couch, that's not proper"): his sit frame
    // with only the arm of his wave or reach frame, one row lower as his sit frame is.
    if (has(5) && eyeC.length) {
      const eye = (f) => Math.max(...f.filter((c) => String(c[3]).toLowerCase() === e).map((c) => c[1])), dy = eye(L[5]) - eye(L[0]), seat = Math.min(...L[5].map((c) => c[1]));
      for (const [id, k] of [["sit-wave", 6], ["sit-reach", 7]]) if (has(k) && Number.isFinite(dy)) {
        const d = diff(L[0], L[k]), up = d.add.filter((c) => c[1] > floor + 1).reduce((a, c) => (!a || c[1] > a[1] ? c : a), null); if (!up) continue;
        const side = Math.sign(up[0] - mid), arm = (c) => c[1] > floor && Math.sign(c[0] - mid) === side && Math.abs(c[0] - mid) > 1, low = (c) => [c[0], c[1] + dy, ...c.slice(2)], keep = (c) => c[1] >= seat;
        ids[id] = [L.push(apply(L[5], { add: d.add.filter(arm).map(low).filter(keep), del: d.del.filter(arm).map(low) })) - 1];
      }
    }
    // Sitting on the ground (his picks, Dec 20): his sit frame on a floor mark is `sit`; `sit-long` has the legs one voxel
    // longer in front (a dress: the skirt reaches one further); `sit-cross` has the knees out to the sides and the feet
    // tucked in (a dress: the skirt spreads wide). Only the legs change.
    const sitEyes = e && has(5) ? L[5].filter((c) => String(c[3]).toLowerCase() === e) : [];
    if (sitEyes.length && sitEyes.length <= 4) {
      const ex = sitEyes.map((c) => c[0]), cX = (Math.min(...ex) + Math.max(...ex)) / 2, zf = Math.max(...sitEyes.map((c) => c[2])), fl = Math.min(...L[5].map((c) => c[1]));
      const M = map(L[5]), front = L[5].filter((c) => c[1] === fl && c[2] === zf), cloth = M.get(`${cX},${fl},${zf - 1}`) || M.get(`${cX},${fl + 1},${zf - 1}`);
      if (front.length && cloth) {
        const as = (c, x, z) => [x, fl, z, ...c.slice(3)];
        const long = [...front.map((c) => as(cloth, c[0], zf)), ...front.map((c) => as(c, c[0], zf + 1))];
        const cross = front.length === 2 ? [-2, 0, 2].map((dx) => as(cloth, cX + dx, zf)) : [-2, -1, 0, 1, 2].map((dx) => as(front[0], cX + dx, zf));
        ids["sit-long"] = [L.push(apply(L[5], { del: [], add: long })) - 1];
        ids["sit-cross"] = [L.push(apply(L[5], { del: [], add: cross })) - 1];
      }
    }
    if (has(1)) for (const name of GESTURES) {
      const v = ids[name];
      if (v?.length !== 1 || !has(v[0])) continue;
      ids[name] = [v[0], L.push(apply(L[1], diff(L[0], L[v[0]]))) - 1];
    }
    const grown = grownUp(L[0], eyes);
    for (const [name, v] of Object.entries(ids)) {
      if (v.length !== 1 || !has(v[0])) continue;
      const f = bobOf(L[v[0]], eyes, grown);
      if (f) ids[name] = [v[0], L.push(f) - 1];
    }
    return { L, ids };
  }
  // The line shown with a question: its own `q:`, else the first sentence that asks something, else the last sentence.
  const askLine = (say) => {
    const ss = String(say || "").match(/[^.!?]+[.!?]+/g) || [String(say || "")];
    const i = ss.findIndex((x) => x.includes("?")), line = (i >= 0 ? ss[i] : ss[ss.length - 1]).trim();
    // "True or false?" alone says nothing: show it with the sentence it's about
    if (/^true or false\??$/i.test(line)) { const about = ss[i + 1] || ss[i - 1]; if (about) return `True or false? ${about.trim()}`; }
    return boardLine(line, say);
  };
  // "Which sentence goes on the board?" alone doesn't say what the class wants to know: the sentence before it comes too (his note, Dec 27)
  const boardLine = (line, say) => {
    if (!/^(which\b.*\bboard|what (should|can|could|would) (you|we) do)\?$/i.test(line)) return line;
    const ss = String(say || "").match(/[^.!?]+[.!?]+/g) || [], i = ss.findIndex((x) => x.trim() === line);
    return i > 0 ? `${ss[i - 1].trim()} ${line}` : line;
  };

  /** A section with `recap: all` is followed by every earlier question again (each ask's `recap:` block). */
  function expand(lesson) {
    const out = [], withRecap = lesson.sections.filter((s) => s.ask && s.ask.recap);
    for (const s of lesson.sections) {
      out.push(s);
      if (s.recap !== "all") continue;
      withRecap.forEach((q) => {
        const r = q.ask.recap, own = q.ask.choose ? q.ask : {};
        out.push({
          id: `${q.id}-recap`, say: r.say, q: r.q, words: r.words, audio: r.audio, dur: r.dur, recapOf: q.id, cues: r.cues,
          ask: { choose: r.choose || own.choose, answer: r.answer ?? own.answer, auto: r.auto ?? 1.4, hold: r.hold ?? 1.8 },
        });
      });
    }
    return out;
  }

  function compile(lesson) {
    const sections = [], cues = [], asks = [];
    let loop = null;                                                   // a party (`loop: { song, bpm, beats }` on the last section): it plays round and round, on the beat
    const castNames = [...Object.keys((lesson.stage && lesson.stage.cast) || {}),
      ...Object.values((lesson.stage && lesson.stage.away) || {}).flatMap((a) => Object.keys(a.cast || {}))];
    let t = 0, recapAt = null;
    for (const s of expand(lesson)) {
      const words = (s.words || []).map(([a, b, w]) => [t + a, t + b, w]);
      const lastWord = s.words && s.words.length ? s.words[s.words.length - 1][1] : 0;
      const spoken = s.say ? Math.max(lastWord + 0.35, (s.dur || 0) + 0.1) : 0;
      const A = s.ask;
      const kind = !A ? null : A.tap ? "tap" : A.build ? "build" : A.write ? "teach" : "choose";
      const n = kind === "build" ? A.build.length : kind === "tap" && Array.isArray(A.tap) ? A.tap.length : 1;   // tap: [a, b, b]: several taps, one after another
      const auto = A ? A.auto ?? 1.5 : 0, gap = A ? A.gap ?? 1.2 : 0;
      const dur = s.loop ? s.loop.beats * 60 / s.loop.bpm : A ? spoken + auto + (n - 1) * gap + (A.hold ?? 3) : Math.max(spoken + (s.pad ?? 0.5), s.hold ?? 0);
      if (s.loop) loop = { ...s.loop, t0: t, t1: t + dur };
      const sec = { id: s.id, t0: t, t1: t + dur, words, spoken, audio: s.audio, say: s.say, quote: s.quote, src: s, recapOf: s.recapOf, speaks: (s.speaks || []).map(([a, b, who, as]) => [t + a, t + b, who, as]) };
      if (s.recap === "all") recapAt = t;
      if (A) {
        const steps = [];
        for (let i = 0; i < n; i++) {
          const autoAt = Math.min(t + spoken + auto + i * gap, sec.t1 - 0.3);
          steps.push({ i, id: `${s.id}#${i}`, section: s.id, waitAt: i ? autoAt - gap * 0.45 : t + spoken, autoAt });
        }
        const choices = (A.choose || []).map((c, i) => {
          const o = typeof c === "string" ? { text: c } : { ...c };
          o.right = i + 1 === A.answer; o.at = findAt(o.say || o.text, sec);
          return o;
        });
        if ((kind === "choose" || kind === "teach") && !choices.some((c) => c.right)) throw new Error(`Question "${s.id}": answer must be a number from 1 to ${choices.length}.`);
        const tray = kind === "build" ? Object.entries(A.tray).map(([id, p]) => ({ id, ...p })) : [];
        const a = { ...A, kind, section: s.id, steps, waitAt: steps[0].waitAt, autoAt: steps[n - 1].autoAt, choices, tray,
          recapOf: s.recapOf, t0: sec.t0, t1: sec.t1, q: A.q || s.q ? boardLine(A.q || s.q, s.say) : askLine(s.say) };
        if (!s.recapOf) a.qAt = findAt(a.q, sec) ?? findAt(askLine(s.say), sec) ?? null;   // when the written question comes up: as it is asked
        sec.ask = a; asks.push(a);
        if (A.sound !== "none") steps.forEach((st) => cues.push({ ...({ bell: { toll: 1 }, ring: { ring: 3 }, heartbeat: { heartbeat: 1 }, knock: { knock: true } }[A.sound] ?? (A.sound ? { sfx: A.sound } : { chime: kind === "build" ? 0.75 : 1 })), t: st.autoAt, from: s.id }));
        if (kind === "build") A.build.forEach((b, i) => cues.push({ place: b.slot, t: steps[i].autoAt, from: s.id }));
        if (kind === "tap" && A.each) A.each.forEach((e, i) => e && steps[i] && cues.push({ ...e, t: steps[i].autoAt, from: s.id }));   // what each tap does
        if (kind === "teach") cues.push({ write: A.write, text: choices.find((c) => c.right).text, t: a.autoAt, from: s.id });
        if (A.then) cues.push({ ...A.then, t: a.autoAt, from: s.id });
      }
      for (const c of s.cues || []) cues.push({ ...c, t: resolveAt(c.at, sec), from: s.id });
      sections.push(sec);
      t += dur;
    }
    for (const c of cues) for (const name of castNames) {
      const v = c[name];
      const p = typeof v === "string" ? v : v && typeof v === "object" ? v.pose : null;
      if (p && !(p in POSES) && !(p in MADE)) throw new Error(`"${name}: ${p}" in section "${c.from}": the poses are ${[...Object.keys(POSES), ...Object.keys(MADE)].join(", ")}.`);   // the made standing poses are cues too (they were refused here)
    }
    cues.sort((a, b) => a.t - b.t);
    return { lesson, sections, cues, asks, duration: t, recapAt, loop };
  }

  /** `at:` is seconds into the section, "end", or a phrase from the voice (its first word's time). */
  function resolveAt(at, sec) {
    if (at == null || at === 0 || at === "start") return sec.t0;
    if (typeof at === "number") return sec.t0 + at;
    if (at === "end") return sec.t1 - 0.05;
    const found = findAt(at, sec);
    if (found == null) throw new Error(`Section "${sec.id}": I can't find "${at}" in the voice.`);
    return found;
  }
  function findAt(phrase, sec) {
    const want = norm(phrase).split(" ").filter(Boolean);
    const got = sec.words.map((w) => norm(w[2]));
    for (let i = 0; want.length && i + want.length <= got.length; i++) {
      if (want.every((w, j) => got[i + j] === w)) return sec.words[i][0];
    }
    return null;
  }

  // ───────── metal: armor and blades that shine (his ask, Dec 23, 2026, after the Silver Foil cards of Saints Match) ─────────
  // Blocks painted in one of these colors are metal; nothing else ever is, so skin, cloth and leather never shine and no
  // older lesson changes. Bright bands slide over them as they turn, bob or walk, and each block tips the light a little
  // differently, like hammered plate. [shine 0…1]; dark iron (mail) shines least.
  const METALS = { "#c3cbd6": 1, "#a8b2bf": 0.9, "#8a94a2": 0.75, "#6f7885": 0.45, "#cf9752": 0.95, "#ad7b3b": 0.8, "#e9ba42": 1, "#c8992d": 0.85 };
  // Silk (his ask, Dec 26, 2026: Francis's rich clothes, "maybe like holographic"): cloth in one of these colors shimmers, and
  // colors slide over it like the holographic cards. 2 and up in the same block attribute. Nothing else may use these colors.
  const SILKS = { "#c02c4a": 3, "#6a35b0": 3, "#1f7fa8": 3, "#e6b03a": 2.7 };
  // Cloth of light (his note, Dec 26, 2026: "the lady's clothes should be shimmering just like her halo"): the halo's gold band slides over white
  // or blue cloth in one of these colors, which shines by itself. For Our Lady when she appears, and only then. 4 in the same block attribute.
  const LIGHT_CLOTH = { "#fefaef": 4, "#f8f3e5": 4, "#f3ecda": 4, "#4a8bdb": 4, "#a8324c": 4 };   // (the last: her own wine-red veil)
  // Easter sunrise (his pick in the risen Jesus workshop, Dec 27, 2026): the risen Jesus' white robe, and only his, is rose and gold at the hem and
  // white at the shoulders, with little lights rising (`morning`). By the figure's name, not a color: 5 cloth, 6 belt in the block attribute, then its place.
  const RISEN = { "#f2efe4": 5, "#e6dfcc": 6 };
  function risenRobe(c) {
    if (!/^jesus-risen/.test(String(c.figure || ""))) return undefined;
    const to = Object.fromEntries(Object.entries(c.recolor || {}).map(([k, v]) => [k.toLowerCase(), String(c.look?.[v] ?? v).toLowerCase()]));
    return Object.fromEntries(Object.entries(RISEN).map(([k, n]) => [to[k] ?? k, n]));
  }
  const CLOCK = { value: 0 };                                                               // the idle time, for silk and clouds
  const shineOf = (c) => { const k = String(c).toLowerCase().slice(0, 7); return METALS[k] || SILKS[k] || LIGHT_CLOTH[k] || 0; };
  function metalMat(THREE, params) {
    const mat = new THREE.MeshLambertMaterial(params);
    mat.onBeforeCompile = (sh) => {
      sh.uniforms.silkT = CLOCK;
      sh.vertexShader = "attribute vec4 metal;\nvarying vec4 vMetal;\nvarying vec3 vMetalN;\nvarying vec3 vMetalP;\nvarying vec3 vMetalB;\n" + sh.vertexShader.replace("#include <fog_vertex>", `#include <fog_vertex>
        vMetal = metal; vMetalB = sign(position) * 0.5; vMetalN = inverseTransformDirection(transformedNormal, viewMatrix);
        vec4 metalP = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          metalP = instanceMatrix * metalP;
        #endif
        vMetalP = (modelMatrix * metalP).xyz;`);
      sh.fragmentShader = "uniform float silkT;\nvarying vec4 vMetal;\nvarying vec3 vMetalN;\nvarying vec3 vMetalP;\nvarying vec3 vMetalB;\n" + sh.fragmentShader.replace("#include <tonemapping_fragment>", `
        if (vMetal.x > 4.5) {
          vec3 mC = diffuseColor.rgb, mLit = gl_FragColor.rgb, mQ = vMetal.yzw + vMetalB;
          float mShade = clamp(dot(mLit, vec3(0.34)) / dot(max(mC, vec3(0.02)), vec3(0.34)), 0.0, 1.1);
          float mUp = clamp(mQ.y / 4.0 + 0.07 * sin(mQ.x * 1.2 + silkT * 0.7) + 0.05 * sin(silkT * 0.9), 0.0, 1.0);
          vec3 mOut = mix(mix(vec3(1.0, 0.7, 0.64), vec3(1.0, 0.87, 0.58), smoothstep(0.0, 0.36, mUp)), vec3(1.0, 0.985, 0.94), smoothstep(0.3, 0.74, mUp));
          mOut = mOut * mix(0.8, 1.0, mShade) + vec3(1.0, 0.93, 0.75) * pow(max(0.0, cos(mQ.y * 1.1 - silkT * 0.9)), 12.0) * 0.22;
          mOut = mix(mOut, vec3(1.0, 0.82, 0.42), step(5.5, vMetal.x) * 0.35);
          gl_FragColor.rgb = min(mOut, vec3(1.0)) * min(1.0, dot(mC, vec3(0.3333)) / 0.86);   // a robe painted a little darker (before a white sky) stays so
        } else if (vMetal.x > 3.5) {
          vec3 mN = normalize(vMetalN), mV = normalize(cameraPosition - vMetalP), mC = diffuseColor.rgb, mLit = gl_FragColor.rgb;
          float mShade = clamp(dot(mLit, vec3(0.34)) / dot(max(mC, vec3(0.02)), vec3(0.34)), 0.0, 1.1);
          float mE = (vMetalP.x + vMetalP.y * 0.7) * 5.2 + (mN.x * 1.45 + mN.y * 1.15 + (mV.x + mV.y) * 0.35) * 0.5 + silkT * 1.1;
          float mS = pow(max(0.0, cos(mE)), 10.0), mB = pow(max(0.0, cos(mE + 0.95)), 5.0), mW = smoothstep(0.35, 0.75, mC.r);   // white cloth takes the halo's gold beside the bright band; blue stays blue
          float mSpark = pow(max(0.0, sin(silkT * 1.5 + vMetal.w * 21.0)), 24.0) * step(0.0, vMetal.z);
          vec3 mOut = mix(mC * mix(0.72, 0.94, mShade), mix(mC * 1.25, vec3(1.0, 0.79, 0.2), mW), mB * 0.85);
          gl_FragColor.rgb = mix(mOut, vec3(1.0, 0.985, 0.9), clamp(mS * mix(0.55, 1.0, mW) + mSpark * 0.5, 0.0, 1.0));
        } else if (vMetal.x > 1.5) {
          vec3 mN = normalize(normalize(vMetalN) + vMetal.yzw * 0.1), mV = normalize(cameraPosition - vMetalP);
          float mA = 1.0 - max(dot(mN, mV), 0.0), mE = dot(vMetalP, vec3(1.9, 2.6, 1.2)) + mA * 1.6 + silkT * 0.22 + vMetal.y * 0.09;
          vec3 mC = max(diffuseColor.rgb, vec3(0.02)), mLit = gl_FragColor.rgb;
          float mShade = clamp(dot(mLit, vec3(0.34)) / dot(mC, vec3(0.34)), 0.0, 1.2);
          vec3 mHue = 0.5 + 0.5 * cos(6.28318 * (mE * 0.55 + vec3(0.0, 0.36, 0.68)));      // the colors that slide over it
          float mBand = 0.5 + 0.5 * cos(6.28318 * mE * 0.55), mStreak = pow(max(0.0, cos(3.14159 * (mE * 0.8 - silkT * 0.12))), 22.0);
          float mSpark = pow(max(0.0, sin(silkT * 1.7 + vMetal.w * 21.0)), 40.0) * step(0.35, vMetal.z);
          float mHow = vMetal.x - 2.0;
          vec3 mOut = mix(mLit, (mC * 0.8 + mHue * 0.42) * mShade, 0.72 * mHow) + mShade * mHow * (vec3(1.0, 0.93, 0.86) * (0.3 * mStreak + 0.35 * mSpark) + mHue * 0.1 * mBand);
          gl_FragColor.rgb = mix(mOut, 1.0 - exp(-mOut * 1.9), 0.3);
        } else if (vMetal.x > 0.01) {
          vec3 mN = normalize(normalize(vMetalN) + vMetal.yzw * 0.16), mV = normalize(cameraPosition - vMetalP), mR = reflect(-mV, mN);
          float mE = mR.x * 1.35 + mR.y * 0.75 + dot(vMetalP, vec3(1.1, 0.8, 0.5));
          float mBand = smoothstep(-0.35, 0.95, cos(mE * 3.14159));                       // the soft light and dark of a room
          float mStreak = pow(max(0.0, cos(mE * 2.6 + 0.9)), 18.0);                       // the bright line that slides
          float mRim = pow(1.0 - max(dot(mN, mV), 0.0), 3.0);
          vec3 mC = max(diffuseColor.rgb, vec3(0.02)), mLit = gl_FragColor.rgb;
          float mShade = clamp(dot(mLit, vec3(0.34)) / dot(mC, vec3(0.34)), 0.0, 1.25);    // in shadow it shines less
          vec3 mTint = mix(vec3(1.0), mC / max(mC.r, max(mC.g, mC.b)), 0.55);
          vec3 mBase = mix(mLit, mC * mShade, 0.65);                                       // steel stays cool in warm light
          float mLow = mix(0.5, 0.72, smoothstep(0.2, 0.6, mC.r - mC.b));                // gold and bronze stay warm in the dark bands
          vec3 mOut = mBase * mix(mLow, 1.03, mBand) + mTint * mShade * (0.42 * mStreak + 0.12 * mRim);
          mOut = mix(mOut, 1.0 - exp(-mOut * 1.9), 0.45);                                  // bright, but never a flat white
          gl_FragColor.rgb = mix(mLit, mOut, vMetal.x);
        }
        #include <tonemapping_fragment>`);
    };
    mat.customProgramCacheKey = () => "angelio-metal";
    return mat;
  }
  /** The metal blocks of one instanced mesh, by their colors in order; the mesh is left alone when it has none. */
  function shineMetal(THREE, mesh, colors, params = {}, robe = null) {   // robe: { of: risenRobe(), cells, mid, big }
    const cloth = (c) => (robe && robe.of[String(c).toLowerCase()]) || 0;
    if (!colors.some((c) => cloth(c) || shineOf(c))) return mesh;
    const a = new Float32Array(colors.length * 4);
    colors.forEach((c, i) => { if (cloth(c)) { const q = robe.cells[i]; a.set([cloth(c), (q[0] - robe.mid) / robe.big, q[1] / robe.big, q[2] / robe.big], i * 4); return; } a[i * 4] = shineOf(c); for (let k = 1; k < 4; k++) a[i * 4 + k] = hash(i, k, 7) * 2 - 1; });
    const was = mesh.geometry.parameters; mesh.geometry = mesh.geometry.clone(); mesh.geometry.parameters ??= was; mesh.geometry.setAttribute("metal", new THREE.InstancedBufferAttribute(a, 4));
    mesh.material = metalMat(THREE, { color: 0xffffff, ...params });
    return mesh;
  }

  /** The risen Jesus' morning: a soft light behind him, and little lights that rise from his robe. */
  function morning(THREE, V, glow) {
    const g = new THREE.Group(), N = 26, u = V / FIG_V, m4 = new THREE.Matrix4(), r = (i, k) => hash(i, k, 11), back = glow ? glow("#ffe09a", 2.5 * u) : null;
    const bits = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: "#fff0b4", transparent: true, opacity: 0.95 }), N);
    bits.frustumCulled = false; bits.castShadow = false; bits.userData.ignoreBounds = true; g.add(bits);
    if (back) { back.position.y = 0.55 * u; back.material.uniforms.push.value = -0.55 * u; back.userData.ignoreBounds = true; back.renderOrder = 0.5; g.add(back); }   // pushed away from the camera: always behind him
    return { group: g, tick(t) {
      for (let i = 0; i < N; i++) { const p = (t * (0.1 + 0.07 * r(i, 1)) + r(i, 2)) % 1, a = r(i, 3) * 6.283 + t * 0.15, d = (0.36 + 0.2 * r(i, 4) + p * 0.1) * u, s = 0.026 * u * Math.sin(p * Math.PI) * (0.6 + 0.8 * r(i, 5)); bits.setMatrixAt(i, m4.makeScale(s, s, s).setPosition(Math.cos(a) * d, (0.05 + p * 1.25) * u, Math.sin(a) * d)); }
      bits.instanceMatrix.needsUpdate = true; if (back) back.material.uniforms.amt.value = 0.4 + 0.05 * Math.sin(t * 1.5);
    } };
  }

  /** Her veil is drawn as one skin, like hair: where it is cloth of light, it shimmers too. */
  function lightVeil(THREE, geo) {
    const c = geo.attributes.color, L = Object.keys(LIGHT_CLOTH).map((h) => new THREE.Color(h)), a = new Float32Array(c.count * 4); let any = false;
    for (let i = 0; i < c.count; i++) if (L.some((q) => Math.abs(q.r - c.getX(i)) + Math.abs(q.g - c.getY(i)) + Math.abs(q.b - c.getZ(i)) < 0.002)) { any = true; a[i * 4] = 4; for (let k = 1; k < 4; k++) a[i * 4 + k] = hash(i >> 2, k, 7) * 2 - 1; }
    if (!any) return null;
    geo.setAttribute("metal", new THREE.BufferAttribute(a, 4)); return metalMat(THREE, { color: 0xffffff, vertexColors: true });
  }

  // ───────── clouds float across, in every lesson (his note, Dec 26, 2026) ─────────
  // Finds a place's clouds (pale, wider than high, up in the sky, throwing no shadow) and lets each float slowly to the right;
  // past the edge of the view it comes back on the left. `userData.cloud`: true for one it misses, false for a pale thing that is not a cloud.
  function floatClouds(THREE, scene, set) {
    if (!scene.updateMatrixWorld || !THREE.Box3) return [];
    scene.updateMatrixWorld(true); const found = [], v = new THREE.Vector3(), m4 = new THREE.Matrix4();
    scene.traverse((o) => {
      if (!o.isMesh || o.userData.cloud === false || !o.material || (o.material.transparent && o.material.opacity < 0.05) || Array.isArray(o.material) || o.material.isShaderMaterial || !o.geometry?.attributes?.position) return;
      const sure = o.userData.cloud === true; if (!sure && (o.castShadow || !o.material.isMeshLambertMaterial && !o.material.isMeshBasicMaterial)) return;
      const P = o.geometry.attributes.position, inst = o.isInstancedMesh, n = inst ? o.count : P.count; if (n < 24 || n > 400000) return;
      const C = inst ? o.instanceColor : o.geometry.attributes.color, base = o.material.color, X = new Float32Array(n * 3); let low = Infinity, pale = 0, seen = 0;
      for (let i = 0; i < n; i++) { if (inst) { o.getMatrixAt(i, m4); v.setFromMatrixPosition(m4); } else v.fromBufferAttribute(P, i); v.applyMatrix4(o.matrixWorld); X[i * 3] = v.x; X[i * 3 + 1] = v.y; X[i * 3 + 2] = v.z; low = Math.min(low, v.y); }
      if (!sure && low < 3.5) return;
      for (let i = 0; i < n; i += Math.max(1, n >> 8)) { const r = (C ? C.getX(i) : 1) * base.r, g = (C ? C.getY(i) : 1) * base.g, b = (C ? C.getZ(i) : 1) * base.b, hi = Math.max(r, g, b), lo = Math.min(r, g, b); seen++; if (hi > 0.7 && hi - lo < 0.24) pale++; }
      const white = pale >= seen * 0.85;   // a cloud at sunset or by night has another color: then its shape and distance must be plain
      // one number for each cloud of the mesh: blocks that touch are one cloud
      const up = new Int32Array(n).map((_, i) => i), top = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }, join = (a, b) => { a = top(a); b = top(b); if (a !== b) up[a] = b; };
      const G = 0.9, cells = new Map(); for (let i = 0; i < n; i++) { const k = `${Math.floor(X[i * 3] / G)},${Math.floor(X[i * 3 + 1] / G)},${Math.floor(X[i * 3 + 2] / G)}`; if (cells.has(k)) join(i, cells.get(k)); else cells.set(k, i); }
      for (const [k, i] of cells) { const [a, b, c] = k.split(",").map(Number); for (const [p, q, r] of [[1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 0], [1, -1, 0]]) { const j = cells.get(`${a + p},${b + q},${c + r}`); if (j !== undefined) join(i, j); } }
      if (!inst) { const I = o.geometry.index; for (let i = 0; i < (I ? I.count : n) - 2; i += 3) { const a = I ? I.getX(i) : i, b = I ? I.getX(i + 1) : i + 1, c = I ? I.getX(i + 2) : i + 2; join(a, b); join(b, c); } }
      const B = new Map(); for (let i = 0; i < n; i++) { const k = top(i), b = B.get(k) || [Infinity, -Infinity, Infinity, -Infinity, 0]; b[0] = Math.min(b[0], X[i * 3]); b[1] = Math.max(b[1], X[i * 3]); b[2] = Math.min(b[2], X[i * 3 + 1]); b[3] = Math.max(b[3], X[i * 3 + 1]); b[4] = X[i * 3 + 2]; B.set(k, b); }
      const all = [...B.values()]; const shape = (b) => { const w = b[1] - b[0], h = b[3] - b[2], far = Math.hypot(b[4], (b[0] + b[1]) / 2); return h > (white ? 0.4 : 0.8) && w / h > 1.35 && w / h < (white ? 7.5 : 6) && (white ? far > 11 : far > 26 && b[2] > 6.4 && w > 4); };
      if (!sure && (all.length > (white ? 30 : 14) || all.some((b) => b[1] - b[0] < 0.8) || all.filter(shape).length < all.length * 0.7)) return;
      found.push({ o, n, inst, up: top, B, all, white });
    });
    if (!found.length) return found;
    // how far the cameras of this place see to each side, at the clouds' depth
    let W = 8; const shots = Object.values(set?.shots || {}).filter((s) => s?.pos && s?.look);
    for (const { all } of found) for (const b of all) { const half = (b[1] - b[0]) / 2; W = Math.max(W, Math.abs(b[0] + half) + half + 1); for (const s of shots) { const dz = b[4] - s.pos[2], lz = s.look[2] - s.pos[2]; if (dz * lz <= 0) continue; W = Math.max(W, Math.min(60, Math.abs(s.pos[0] + ((s.look[0] - s.pos[0]) / lz) * dz) + Math.abs(dz) * 0.64 + half + 1)); } }
    const few = found.reduce((n, f) => n + f.all.length, 0) <= 4;
    found.forEach(({ o, n, inst, up, B }) => {
      const a = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const id = up(i), b = B.get(id); a[i * 2] = (b[0] + b[1]) / 2; a[i * 2 + 1] = 0.4; }
      o.geometry = o.geometry.clone(); o.geometry.setAttribute("cloud", inst ? new THREE.InstancedBufferAttribute(a, 2) : new THREE.BufferAttribute(a, 2));
      const mat = o.material;   // not a copy: a place may still change its color as evening comes
      mat.onBeforeCompile = (sh) => {
        sh.uniforms.cloudT = CLOCK; sh.uniforms.cloudW = { value: W };
        sh.vertexShader = "attribute vec2 cloud;\nuniform float cloudT;\nuniform float cloudW;\n" + sh.vertexShader.replace("#include <project_vertex>", `#include <project_vertex>
          mvPosition.xyz += (viewMatrix * vec4(mod(cloud.x + cloudT * cloud.y + cloudW, 2.0 * cloudW) - cloudW - cloud.x, 0.0, 0.37 * fract(sin(cloud.x * 12.9898) * 437.585), 0.0)).xyz;   // each cloud at its own depth: level, two that pass flickered
          gl_Position = projectionMatrix * mvPosition;
          gl_Position.z = min(gl_Position.z, gl_Position.w * (0.99995 + 0.00004 * -mvPosition.z / (40.0 - mvPosition.z)));   // seen even past the end of the camera's reach, the nearer one still in front`);
      };
      mat.customProgramCacheKey = () => "angelio-cloud"; o.frustumCulled = false;
      // few clouds would leave the sky empty for a while: the same ones come again half the way behind, a little higher
      if (!inst && few) { const m = new THREE.Mesh(o.geometry.clone(), mat), c = m.geometry.attributes.cloud; for (let i = 0; i < c.count; i++) c.setX(i, c.getX(i) + W); m.geometry.translate(W, 0, 0); m.position.y = 0.7; m.frustumCulled = false; m.renderOrder = o.renderOrder; m.userData.ignoreBounds = true; o.add(m); }
    });
    return found;
  }

  // ───────── 2. the kit: a voxel sculptor ─────────
  class Vox {
    constructor() { this.m = new Map(); }
    set(x, y, z, c) { this.m.set(`${x},${y},${z}`, [x, y, z, typeof c === "function" ? c(x, y, z) : c]); }
    box(x0, y0, z0, x1, y1, z1, c) { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) this.set(x, y, z, c); }
    mesh(THREE, size, opts = {}) {
      const list = [...this.m.values()];
      const geo = new THREE.BoxGeometry(size, size, size);
      const mat = opts.material ?? new THREE.MeshLambertMaterial({ color: 0xffffff, ...opts.mat });   // opts.material: its own (e.g. gold foil)
      const mesh = new THREE.InstancedMesh(geo, mat, list.length);
      const m4 = new THREE.Matrix4(), col = new THREE.Color();
      list.forEach(([x, y, z, c], i) => {
        m4.makeTranslation((x + 0.5) * size, (y + 0.5) * size, (z + 0.5) * size);
        mesh.setMatrixAt(i, m4);
        mesh.setColorAt(i, col.set(c));
      });
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      if (!opts.material) shineMetal(THREE, mesh, list.map((c) => c[3]), opts.mat);
      mesh.castShadow = opts.shadow !== false; mesh.receiveShadow = true;
      return mesh;
    }
  }
  const tint = (hex, amt) => (x, y, z) => {
    const n = parseInt(hex.slice(1), 16), k = 1 + (hash(x, y, z) - 0.5) * 2 * amt;
    const ch = (v) => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, "0");
    return "#" + ch((n >> 16) & 255) + ch((n >> 8) & 255) + ch(n & 255);
  };

  // ───────── soft shadows, for every lesson ─────────
  // three r128's own soft shadows blur 2 shadow-map pixels, whatever the light covers: a hard stair-stepped line. Its
  // Lambert material also takes the light of EVERY lamp away in the shadow of one, so shadows were near black.
  // Here the edge is a set width in the room (SOFT, in meters), and a shadow takes away its own light, plus a share
  // (SHARE) of the lamps that throw none, so people still stand on the floor. Works for the player, the export and tests:
  // buildStage calls softShadows() before anything is drawn, and softLight() for each light.
  const SOFT = 0.075, SHARE = 0.4, TAP = 3;
  function softShadows(THREE) {
    const C = THREE.ShaderChunk, L = THREE.ShaderLib && THREE.ShaderLib.lambert;
    if (!C || !L || C.softShadows) return;
    const swap = (src, from, to) => { if (!src.includes(from)) throw new Error("soft shadows: this three.js is not r128"); return src.split(from).join(to); };
    let f = C.shadowmap_pars_fragment;
    // directional and spot lights: 6 x 6 pixels under a smooth round-topped weight. Each tap is compared with the depth the lit
    // face itself has there (its slope), so a wide edge makes no stripes and needs no big offset that lifts shadows off the feet.
    f = swap(f, "float getShadow( sampler2D", `vec4 softWeight( vec4 d, float r ) { vec4 w = max( vec4( 0.0 ), 1.0 - d * d / ( r * r ) ); return w * w; }
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		vec3 p = shadowCoord.xyz / shadowCoord.w;
		vec2 slope = vec2( 0.0 );
		#if __VERSION__ >= 300
			vec3 px = dFdx( p ), py = dFdy( p );
			float det = px.x * py.y - px.y * py.x;
			if ( abs( det ) > 1e-14 ) slope = vec2( px.z * py.y - py.z * px.y, py.z * px.x - px.z * py.x ) / ( det * shadowMapSize );
			slope = clamp( slope, vec2( 25.0 * shadowBias ), vec2( -25.0 * shadowBias ) );
		#else
			p.z += 3.0 * shadowBias;
		#endif
		p.z += shadowBias;
		if ( p.x < 0.0 || p.x > 1.0 || p.y < 0.0 || p.y > 1.0 || p.z > 1.0 ) return 1.0;
		vec2 at = p.xy * shadowMapSize - 0.5, base = floor( at ), f = at - base;
		#ifdef SHADOWMAP_TYPE_BASIC                                      // a TV (pace): 4 looks at the map, not 36
			#define TV_TAP( X, Y ) texture2DCompare( shadowMap, ( base + vec2( X, Y ) + 0.5 ) / shadowMapSize, p.z + 3.0 * shadowBias )
			return mix( mix( TV_TAP( 0.0, 0.0 ), TV_TAP( 1.0, 0.0 ), f.x ), mix( TV_TAP( 0.0, 1.0 ), TV_TAP( 1.0, 1.0 ), f.x ), f.y );
		#else
		vec4 wx = softWeight( vec4( -1.0, 0.0, 1.0, 2.0 ) - f.x, shadowRadius ), wy = softWeight( vec4( -1.0, 0.0, 1.0, 2.0 ) - f.y, shadowRadius );
		vec4 ox = softWeight( vec4( -2.0, 3.0, 9.0, 9.0 ) - f.x, shadowRadius ), oy = softWeight( vec4( -2.0, 3.0, 9.0, 9.0 ) - f.y, shadowRadius );
		float sum = 0.0;
		for ( int j = 0; j < 6; j ++ ) {
			float y = float( j ) - 2.0, w = j == 0 ? oy.x : j == 1 ? wy.x : j == 2 ? wy.y : j == 3 ? wy.z : j == 4 ? wy.w : oy.y;
			#define SOFT_TAP( X ) texture2DCompare( shadowMap, ( base + vec2( X, y ) + 0.5 ) / shadowMapSize, p.z + dot( slope, vec2( X, y ) - f ) )
			sum += w * ( ox.x * SOFT_TAP( -2.0 ) + wx.x * SOFT_TAP( -1.0 ) + wx.y * SOFT_TAP( 0.0 ) + wx.z * SOFT_TAP( 1.0 ) + wx.w * SOFT_TAP( 2.0 ) + ox.y * SOFT_TAP( 3.0 ) );
		}
		float lit = sum / ( ( dot( wx, vec4( 1.0 ) ) + ox.x + ox.y ) * ( dot( wy, vec4( 1.0 ) ) + oy.x + oy.y ) );
		vec2 edge = min( p.xy, 1.0 - p.xy );                              // the light's own border fades, never a cut line
		return mix( 1.0, lit, smoothstep( 0.0, 0.03, min( edge.x, edge.y ) ) );
		#endif
	}
	float hardShadow( sampler2D`);
    // lamps that throw shadows all round: 20 taps in a spiral, each compared with where its own ray meets the lit face
    f = swap(f, "float getPointShadow( sampler2D", `float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		vec3 p = shadowCoord.xyz; float len = length( p ), range = shadowCameraFar - shadowCameraNear, ty = 0.5 / shadowMapSize.y;
		vec3 d = p / len, n = d;
		#if __VERSION__ >= 300
			n = cross( dFdx( p ), dFdy( p ) ); n = dot( n, n ) > 0.0 ? normalize( n ) : d;
		#endif
		float pn = dot( p, n ), sum = 0.0, all_ = 0.0;
		vec3 u = normalize( cross( d, abs( d.y ) < 0.9 ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 ) ) ), v = cross( d, u );
		#ifdef SHADOWMAP_TYPE_BASIC
			#define LAMP_TAPS 4
		#else
			#define LAMP_TAPS 20
		#endif
		for ( int i = 0; i < LAMP_TAPS; i ++ ) {
			float k = ( float( i ) + 0.5 ) / float( LAMP_TAPS ), a = float( i ) * 2.399963, w = ( 1.0 - k ) * ( 1.0 - k );
			vec3 e = normalize( d + ( u * cos( a ) + v * sin( a ) ) * sqrt( k ) * shadowRadius / len );
			float dn = dot( e, n ), hit = abs( dn ) > 0.02 ? clamp( pn / dn, len - 0.1, len + 0.1 ) : len;
			sum += w * texture2DCompare( shadowMap, cubeToUV( e, ty ), ( hit - shadowCameraNear ) / range + shadowBias ); all_ += w;
		}
		return sum / all_;
	}
	float hardPointShadow( sampler2D`);
    // Lambert: the light that throws the shadow is added up apart from the rest
    const v = C.lights_lambert_vertex.replace(/(NUM_(POINT|SPOT|DIR)_LIGHTS; i \+\+ \) \{)([\s\S]*?)(#pragma unroll_loop_end)/g, (_, head, kind, body, end) =>
      head + body.replace("vLightFront += saturate( dotNL ) * directLightColor_Diffuse;", `#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_${kind}_LIGHT_SHADOWS )
			vKeyFront += saturate( dotNL ) * directLightColor_Diffuse;
			#ifdef DOUBLE_SIDED
				vKeyBack += saturate( -dotNL ) * directLightColor_Diffuse;
			#endif
		#else
			vLightFront += saturate( dotNL ) * directLightColor_Diffuse;
			#ifdef DOUBLE_SIDED
				vLightBack += saturate( -dotNL ) * directLightColor_Diffuse;
			#endif
		#endif`).replace(/(#endif)(\s*)#ifdef DOUBLE_SIDED\s*vLightBack \+= saturate\( -dotNL \) \* directLightColor_Diffuse;\s*#endif(?=\s*\}\s*$)/, "$1$2") + end);
    if ((v.match(/vKeyFront \+=/g) || []).length !== 3) throw new Error("soft shadows: this three.js is not r128");
    const vary = "#ifdef USE_SHADOWMAP\n\tvarying vec3 vKeyFront;\n\t#ifdef DOUBLE_SIDED\n\t\tvarying vec3 vKeyBack;\n\t#endif\n#endif\n";
    const frag = swap(L.fragmentShader, "reflectedLight.directDiffuse *= BRDF_Diffuse_Lambert( diffuseColor.rgb ) * getShadowMask();", `#ifdef USE_SHADOWMAP
		#ifdef DOUBLE_SIDED
			vec3 keyLight = gl_FrontFacing ? vKeyFront : vKeyBack;
		#else
			vec3 keyLight = vKeyFront;
		#endif
		float mask = getShadowMask();
		reflectedLight.directDiffuse = reflectedLight.directDiffuse * mix( 1.0, mask, ${SHARE.toFixed(2)} ) + keyLight * mask;
	#endif
	reflectedLight.directDiffuse *= BRDF_Diffuse_Lambert( diffuseColor.rgb );`);
    C.shadowmap_pars_fragment = f;
    C.lights_lambert_vertex = "#ifdef USE_SHADOWMAP\n\tvKeyFront = vec3( 0.0 );\n\t#ifdef DOUBLE_SIDED\n\t\tvKeyBack = vec3( 0.0 );\n\t#endif\n#endif\n" + v;
    L.vertexShader = vary + L.vertexShader; L.fragmentShader = vary + frag;
    C.softShadows = "// done";   // once: the export builds a second stage on the same page
  }
  /** One light's shadow in room sizes: the map has just enough pixels for the edge (sharper only costs), and the offset that
   *  stops stripes is a centimeter, whatever the light's reach (a reach of 500 made it a whole meter: shadows with no feet). */
  function softLight(l) {
    const s = l.shadow, c = s.camera, range = c.far - c.near;
    s.bias = -0.012 / range; s.normalBias = 0.02;
    if (l.isPointLight) { s.mapSize.set(512, 512); s.radius = SOFT; return; }
    if (!c.isOrthographicCamera) { s.mapSize.set(1024, 1024); s.radius = TAP; return; }
    for (const k of ["left", "right", "top", "bottom"]) c[k] *= 1.25;   // a wider reach: people near the border of a set lost their shadow
    c.updateProjectionMatrix();
    const w = c.right - c.left, h = c.top - c.bottom, px = (m) => Math.min(quick ? 1024 : 2048, Math.ceil(m * TAP / SOFT));
    s.mapSize.set(px(w), px(h)); s.radius = TAP;
  }

  // ───────── a TV's pace ─────────
  /** Is this a TV? The same rule as kit/gamepad.js (isTv): AFT… names a Fire TV, or a Silk with no touch screen; ?tv=1 or ?tv=0 says so by hand. */
  function onTv() {
    if (typeof navigator === "undefined" || typeof location === "undefined") return false;
    let by = /[?&]tv=([01])/.exec(location.search)?.[1]; try { by ??= sessionStorage.getItem("angelio-tv")?.slice(-1); } catch { /* private mode */ }
    if (by) return by === "1";
    const ua = navigator.userAgent || "";
    return /\bAFT[A-Z0-9]+\b|SMART-TV|SmartTV|Tizen.*TV|Web0S|BRAVIA|CrKey|Google ?TV|Android TV|AngelioTV/.test(ua) || (/\bSilk\//.test(ua) && !(navigator.maxTouchPoints ?? 1));
  }
  /** A TV's chip is far weaker than a phone's (his Fire TV, Dec 26, 2026: "the fps is real slow"), so there the picture has fewer pixels, quick
   *  shadows that are redrawn every few frames, and a steady 30 a second. While it keeps up, the picture gets sharper step by step, up to full
   *  HD ("really low poly", his next note); slow, one step lighter, and that sharp isn't tried again. Anywhere else nothing changes.
   *  Lighter that isn't quicker goes back (then it's not the picture that is slow). ?fps=1 shows the numbers in a corner, ?fps=0 hides them.
   *  `ease` (Which Way, Lord? and the lessons, slow on his iPad, Jan 1, 2027): a phone, tablet or computer starts at its best picture, and only when it can't keep up
   *  goes a step down EASE: no shadows and fewer pixels, then fewer pixels again ("do we even need shadows?", Jan 2: no, and they are most of the work).
   *  It stays there (no going back and forth) and starts there next time, for a week. When even the last step is no quicker, the picture isn't what is slow (a battery saver holds it at 30): back to the best one.
   *  ready(now, scene): draw this frame? ratio(h, most): pixels per page pixel. took(think, draw): how long they took, for the corner. */
  const PACE = [{ h: 1080, every: 2 }, { h: 900, every: 2 }, { h: 720, every: 2 }, { h: 540, every: 3 }, { h: 432, every: 0 }], PACE0 = 2;
  const EASE = [{ k: 1, shadows: true }, { k: 0.8, shadows: false }, { k: 0.6, shadows: false }], EASED = "angelio-ease2", EASE_LOW = 0.75;   // never under 3/4 of a page pixel
  function pace(THREE, renderer, { tv = onTv(), ease = false, changed = () => {} } = {}) {
    const keep = (k, v) => { try { const at = k === "angelio-pace5" || k === EASED ? localStorage : sessionStorage; if (v !== undefined) at.setItem(k, v); return at.getItem(k); } catch { return null; } };   // how sharp it got is remembered for next time
    const ask = typeof location === "undefined" ? null : /[?&]fps=([01])/.exec(location.search)?.[1]; if (ask) keep("angelio-fps", ask);
    let level = tv ? Math.min(PACE.length - 1, Math.max(0, Number(keep("angelio-pace5") ?? PACE0) || 0)) : -1, top = 0, last = 0, n = 0, sum = 0, before = 0, settled = false, scene = null, since = 0, count = 0, tag = null, seen = 0, seenAt = 0, think = 0, draw = 0, frames = 0, framesAt = 0, tall = 0;
    const lighter = () => PACE[level], shadows = () => { renderer.shadowMap.enabled = !!lighter().every; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true; };
    if (tv) { quick = true; renderer.shadowMap.type = THREE.BasicShadowMap; renderer.debug.checkShaderErrors = false; shadows(); } else renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    let step = 0, slow = 0, gaps = [], eased = tv || !ease;            // slow: how slow it was at the best picture; eased: done trying
    const madeFor = new WeakMap();                                      // was each scene last made with shadows? A lesson's other rooms change when it cuts to them
    function freshen(sc) { if (!sc) return; const on = renderer.shadowMap.enabled; if ((madeFor.get(sc) ?? true) !== on) sc.traverse((o) => { for (const x of [].concat(o.material ?? [])) x.needsUpdate = true; }); madeFor.set(sc, on); }
    const setStep = (to) => { step = to; renderer.shadowMap.enabled = EASE[to].shadows; };
    function easeTo(to, sc) { setStep(to); keep(EASED, `${to} ${Date.now()}`); freshen(sc); gaps = []; since = last; changed(); }
    function easing(now, sc) {
      if (sc !== scene) { scene = sc; since = now; gaps = []; freshen(sc); }
      const gap = now - last; last = now;
      if (eased || now - since < 1500 || gap > 1000) return;            // a scene just built, or the page was away
      gaps.push(gap); if (gaps.length < 50 && (gaps.length < 8 || now - since < 4000)) return;
      const even = gaps.sort((a, b) => a - b).slice(0, Math.floor(gaps.length * 0.9)), is = even.reduce((a, b) => a + b) / even.length;   // without the odd hiccup
      gaps = []; if (is < 21) return;                                   // 48 a second or more is fine
      if (!step) slow = is;
      if (step < EASE.length - 1) easeTo(step + 1, sc); else { eased = true; if (slow && is > slow * 0.92) { easeTo(0, sc); keep(EASED, `held ${Date.now()}`); } }
    }
    if (!eased) {                                                       // how it went last time: a slow one starts light for a week, a held one isn't tried again for an hour
      const [was, at] = (keep(EASED) ?? "").split(" "), ago = Date.now() - Number(at);
      if (was === "held") eased = ago < 36e5; else if (EASE[was] && ago < 7 * 864e5) setStep(Number(was));   // (only noted: the page isn't ready to be told yet)
    }
    function go(to, sc) {
      const had = renderer.shadowMap.enabled; level = to; keep("angelio-pace5", level); shadows();
      if (had !== renderer.shadowMap.enabled) sc?.traverse((o) => { for (const m of [].concat(o.material ?? [])) m.needsUpdate = true; });
      n = sum = 0; since = last; changed();
    }
    return {
      tv, get level() { return tv ? level : step; },
      ratio: (h, most = 2) => { const full = Math.min((typeof devicePixelRatio === "undefined" ? 1 : devicePixelRatio) || 1, most); tall = (h || 0) * full; return tv && h ? Math.min(full, lighter().h / h) : Math.max(full * EASE[step].k, Math.min(full, EASE_LOW)); },
      ready(now, sc) {
        if (keep("angelio-fps") === "1") { seen++; if (now - seenAt > 1000) { show(now); seenAt = now; seen = 0; } }
        if (!tv) { if (ease) easing(now, sc); return true; }
        if (sc !== scene) { scene = sc; since = now; n = sum = 0; count = 0; }
        const gap = now - last; if (gap < 1000 / 31) return false;       // 30 even steps look calmer than 40 uneven ones
        last = now; if (lighter().every && count++ % lighter().every === 0) renderer.shadowMap.needsUpdate = true;
        if (now - since > 2000 && gap < 1000 && !settled) {              // the first two seconds are still getting ready
          n++; sum += gap;
          if (n >= 75) { const is = sum / n; n = sum = 0; 
            if (before && is > before * 0.92) { settled = true; go(level - 1, sc); }
            else if (is > 40 && level < PACE.length - 1) { before = is; top = level + 1; go(level + 1, sc); }
            else { before = 0; if (is < 35.5 && level > top && lighter().h < tall) go(level - 1, sc); } }
        }
        frames++; return true;
      },
      took(a, b) { think = think * 0.9 + a * 0.1; draw = draw * 0.9 + b * 0.1; },
    };
    function show(now) {
      if (!tag) { tag = document.createElement("div"); tag.style.cssText = "position:fixed;left:8px;top:8px;z-index:99;background:#000c;color:#fff;font:700 18px/1.35 monospace;padding:6px 12px;border-radius:10px;white-space:pre;pointer-events:none"; document.body.append(tag); }
      const s = renderer.getDrawingBufferSize(new THREE.Vector2()), g = renderer.getContext(), x = g.getExtension("WEBGL_debug_renderer_info"), sec = (now - framesAt) / 1000;
      tag.textContent = `${Math.round((tv ? frames : seen) / sec)} pictures a second${tv ? ` (level ${level})` : ease ? ` (step ${step})` : ""}\n${s.x} x ${s.y} on a ${screen.width * devicePixelRatio} x ${screen.height * devicePixelRatio} screen\nthink ${think.toFixed(0)} ms, draw ${draw.toFixed(0)} ms, last build ${(built / 1000).toFixed(1)} s, first picture ${(first / 1000).toFixed(1)} s\n${x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : ""}\n${(/\(([^)]*)\)/.exec(navigator.userAgent) || ["", navigator.userAgent])[1]}`;
      frames = 0; framesAt = now;
    }
  }
  let built = 0, first = 0, quick = false;                                             // how long the last stage took to build, and when the first one was there

  // ───────── 3. the stage ─────────
  /** His mouths (Dec 26, 2026), in small blocks: rows from the top for quiet, a little open and wide open. `open`: dark inside also
   *  when he is quiet; `size`: finer blocks, one number for each; `worry`: brows lifted in the middle. */
  const MOUTH_V = 0.085, MOUTH_IN = "#4a1614", ROUND = [".####.", "######", "######", "######", "######", ".####."];
  const MOUTHS = {
    straight: { rows: [["#####"], ["###", "###"], ["#####", "#####"]] },
    smile: { rows: [["#...#", ".###."], ["#####", ".###."], ["#####", "#####", ".###."]] },
    excited: { open: true, rows: [["#####", "#####", ".###."], ["#####", ".###."], ["#####", "#####", "#####", ".###."]] },
    surprised: { open: true, size: [0.56, 0.42, 0.7], rows: [ROUND, ROUND, ROUND] },
    sad: { rows: [[".###.", "#...#"], [".###.", "#####"], [".###.", "#####", "#####"]] },
    worried: { worry: true, rows: [["###"], ["###", "###"], ["###", "###", "###"]] },
    crooked: { worry: true, rows: [["##..", "..##"], ["###.", ".###"], ["###.", "####", ".###"]] },
    angry: { rows: [["#####", "#...#"], ["#####", "#####"], ["#####", "#####", "#####"]] },
    sing: { open: true, rows: [["###", "###", "###"], ["###", "###"], ["###", "###", "###", "###"]] },
  };
  const mouthGeos = new Map();
  /** One flat piece for a mouth's blocks (shared by everybody), so a crowd costs one small piece a face. */
  function mouthGeo(THREE, rows) {
    const key = rows.join("|"); if (mouthGeos.has(key)) return mouthGeos.get(key);
    const p = [], n = [], W = rows[0].length, H = rows.length;
    rows.forEach((r, j) => { for (let i = 0; i < W; i++) if (r[i] === "#") { const x = i - W / 2, y = H / 2 - j; p.push(x, y - 1, 0, x + 1, y - 1, 0, x + 1, y, 0, x, y - 1, 0, x + 1, y, 0, x, y, 0); for (let q = 0; q < 6; q++) n.push(0, 0, 1); } });
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(n, 3)); mouthGeos.set(key, g); return g;
  }
  /** How far a talking mouth is open at t: it opens once for each syllable of the word being said, and shuts between words. */
  function mouthOpen(words, t) {
    const w = words.find(([a, b]) => t >= a && t < b); if (!w) return 0;
    const n = Math.max(1, (String(w[2]).toLowerCase().replace(/e\b/, "").match(/[aeiouy]+/g) || []).length), f = ((t - w[0]) / Math.max(0.05, w[1] - w[0]) * n) % 1;
    return f < 0.22 ? 1 : f < 0.62 ? 2 : f < 0.88 ? 1 : 0;
  }
  /** Which mouth he has: the cue's or his cast entry's `mouth:`, else what his eyes, his health and his pose say. Most people: a straight face or a smile. */
  function mouthOf(a, s, sings, all) {
    if (s.mouth) return s.mouth;
    if (all === "smile") return "smile";   // `mouths: smile`: a party, everybody is happy
    if (s.sick && s.sick[1] > 0.3) return "worried";
    if (s.eyes === "angry" || s.eyes === "sad") return s.eyes;
    if (s.eyes === "wide") return s.pose === "hands-up" ? "excited" : "surprised";
    if (sings) return "sing";
    return s.pose === "wave" || s.pose === "hands-up" || s.pose === "hold-wide" || /heaven/.test(a.place || "") ? "smile" : "straight";
  }
  /** opts.makeCanvas(w, h): a 2D canvas for the class board and pictures (the browser's by default; node passes one).
   *  opts.images: { name: image or canvas } for the lesson's real pictures (missing ones show a "your picture" card). */
  function buildStage(THREE, lesson, opts = {}) {
    const clock = typeof performance === "undefined" ? Date : performance, from = clock.now(), stage = makeStage(THREE, lesson, opts);
    built = clock.now() - from; first ||= clock.now(); return stage;
  }
  function makeStage(THREE, lesson, opts) {
    softShadows(THREE);
    const tl = compile(lesson);
    const makeCanvas = opts.makeCanvas || ((w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; });
    const images = opts.images || {};
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#120c1e");
    scene.fog = new THREE.Fog("#120c1e", 7, 14);
    const camera = new THREE.PerspectiveCamera(38, 16 / 9, 0.05, 40);
    const set = SETS[lesson.stage.set](THREE, scene, lesson.stage); dressed(THREE, scene, lesson.stage.set);
    if (set.far) camera.far = set.far;   // a wide view over the sea or a plain: how far the camera sees
    // Away scenes (`stage.away: { creation: { set: creation } }`): whole other places the lesson cuts to with a cue
    // `go: creation`, and back with `go: home`. Each is its own scene with its own camera shots and parts.
    const away = {};
    for (const [name, a] of Object.entries(lesson.stage.away || {})) {
      const sc = new THREE.Scene(); sc.background = new THREE.Color("#000000");
      away[name] = { scene: sc, set: SETS[a.set](THREE, sc, a), spec: a }; dressed(THREE, sc, a.set);
    }
    const clouds = [[scene, set, lesson.stage.set], ...Object.values(away).map((a) => [a.scene, a.set, a.spec.set])].map(([sc, st, name]) => [name, floatClouds(THREE, sc, st)]);
    for (const sc of [scene, ...Object.values(away).map((a) => a.scene)]) sc.traverse((o) => { if (o.isLight && o.castShadow && o.shadow) softLight(o); });
    let active = scene;
    const glowMats = [];
    const glow = (color, size) => {
      const mat = new THREE.ShaderMaterial({
        // pulled toward the camera by half its size, so it never cuts through the thing it shines on (no hard edges)
        uniforms: { color: { value: new THREE.Color(color) }, amt: { value: 1 }, push: { value: size * 0.5 } },
        vertexShader: "uniform float push; varying vec2 vUv; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position,1.0); mv.xyz += normalize(-mv.xyz) * min(push, max(0.0, length(mv.xyz) - 0.3)); gl_Position = projectionMatrix * mv; }",
        fragmentShader: "uniform vec3 color; uniform float amt; varying vec2 vUv; void main(){ float d = length(vUv-0.5)*2.0; float a = pow(max(0.0,1.0-d),2.2)*amt; gl_FragColor = vec4(color*a, a); }",
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      });
      glowMats.push(mat);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat);
      m.userData.billboard = true;
      return m;
    };

    // props from the kit
    const props = {};
    // What a prop that moves by itself (the flock) must keep clear of: the set's furniture, and everyone in that scene:
    // where they stand, the lines they walk, and the other props. [x1, z1, x2, z2] each, in the scene's own numbers.
    const nearOf = (S, spec, me) => {
      const M = S.marks, lines = [], cues = (lesson.sections || []).flatMap((s) => [...(s.cues || []), ...(s.ask?.then ? [].concat(s.ask.then) : [])]);
      for (const [n, c] of Object.entries(spec.cast || {})) {
        let at = M[c.mark]?.pos; if (!at) continue; lines.push([at[0], at[2], at[0], at[2]]);
        for (const q of cues) { const to = q?.[n]?.walk && M[q[n].walk]?.pos; if (to) { lines.push([at[0], at[2], to[0], to[2]]); at = to; } }
      }
      for (const [n, c] of Object.entries(spec.props || {})) { const at = n !== me && M[c.mark]?.pos; if (at && at[1] < 1) lines.push([at[0], at[2], at[0], at[2]]); }
      return { solids: S.solids || [], lines, flat: S.flat, mark: M[(spec.props || {})[me].mark] };
    };
    for (const [name, p] of Object.entries(lesson.stage.props || {})) {
      const built = PROPS[p.kit](THREE, { glow, Vox, tint, makeCanvas, spec: p, near: nearOf(set, lesson.stage, name) });
      const mark = set.marks[p.mark];
      built.group.position.set(...mark.pos);
      built.group.rotation.y = mark.face ?? 0;
      scene.add(built.group);
      props[name] = { ...built, spec: p };
    }
    // props in an away scene (`stage.away.<name>.props`): built there, on that scene's marks
    for (const a of Object.values(away)) for (const [name, p] of Object.entries(a.spec.props || {})) {
      const built = PROPS[p.kit](THREE, { glow, Vox, tint, makeCanvas, spec: p, near: a.set.marks[p.mark] && nearOf(a.set, a.spec, name) });
      const mark = a.set.marks[p.mark];
      if (!mark) throw new Error(`No mark "${p.mark}" in the ${a.spec.set} scene (for ${name}).`);
      built.group.position.set(...mark.pos);
      built.group.rotation.y = mark.face ?? 0;
      a.scene.add(built.group);
      props[name] = { ...built, spec: p };
    }
    for (const sc of [scene, ...Object.values(away).map((a) => a.scene)]) untie(THREE, sc);     // before anybody walks in
    // The poses a person really takes in this lesson: only those get built (each one is a whole figure). null: all of them (a party makes up its own dances).
    const usesOf = (name, c) => tl.loop ? null : new Set([c.pose || "stand", ...tl.cues.map((q) => (typeof q[name] === "string" ? q[name] : q[name]?.pose)).filter(Boolean)]);
    // the cast: his characters. Stand-ins are built here only until his <body>-poses.vox files are loaded instead.
    const cast = {};
    for (const [name, c] of Object.entries(lesson.stage.cast || {})) {
      const fig = (opts.figures && opts.figures[name]) || (c.cells ? voxFigure(THREE, c.cells, name, c.size ?? (/^child/.test(c.body) ? 0.8 : 1), false, c.poseCells, { bob: c.bob, ash: c.ash, tattoo: c.tattoo, glasses: c.glasses, walks: c.walks || tl.cues.some((q) => q[name]?.walk), lamp: c.halo !== "add", halo: (c.halo === "add" ? true : c.halo) ?? (isAngel(c) || undefined), angel: isAngel(c), robe: risenRobe(c), glow, eyes: c.look?.eyes ?? "#0066ff", hair: c.look?.hair ?? "#255359", skin: c.look?.skin, crown: c.crown, up: c.pose === "hands-up" || tl.cues.some((q) => q[name] === "hands-up" || q[name]?.pose === "hands-up"), uses: usesOf(name, c) }) : standIn(THREE, /^child/.test(c.body) ? 0.68 : 1, name));
      const mark = set.marks[c.mark];
      fig.group.position.set(...mark.pos);
      fig.group.rotation.y = mark.face ?? 0;
      scene.add(fig.group); glowFigure(THREE, fig, c.glow, c.glowAmount);
      cast[name] = { ...fig, spec: c, home: c.mark, marks: set.marks, solids: set.solids, ground: set.ground };
    }
    // people in an away scene (`stage.away.<name>.cast`): his characters there, on that scene's marks (`lie: true` lies down)
    for (const a of Object.values(away)) for (const [name, c] of Object.entries(a.spec.cast || {})) {
      const fig = c.cells ? voxFigure(THREE, c.cells, name, c.size ?? (/^child/.test(c.body) ? 0.8 : 1), c.lie, c.poseCells, { bob: c.bob, ash: c.ash, tattoo: c.tattoo, glasses: c.glasses, walks: c.walks || tl.cues.some((q) => q[name]?.walk), lamp: c.halo !== "add", halo: (c.halo === "add" ? true : c.halo) ?? (isAngel(c) || undefined), angel: isAngel(c), robe: risenRobe(c), glow, eyes: c.look?.eyes ?? "#0066ff", hair: c.look?.hair ?? "#255359", skin: c.look?.skin, crown: c.crown, up: c.pose === "hands-up" || tl.cues.some((q) => q[name] === "hands-up" || q[name]?.pose === "hands-up"), uses: usesOf(name, c) }) : standIn(THREE, /^child/.test(c.body) ? 0.68 : 1, name);
      a.scene.add(fig.group); glowFigure(THREE, fig, c.glow, c.glowAmount);
      cast[name] = { ...fig, spec: c, home: c.mark, marks: a.set.marks, solids: a.set.solids, ground: a.set.ground, place: Object.keys(away).find((k) => away[k] === a) };
    }

    // How far each person goes up to stand on the ground, not in it (footing). On with `footing: true` in a stage: Which Way, Lord? has it; the lessons get it once each kind of place has been looked at (scripts/feet-check.mjs lists what it changes).
    const lands = new Map(), liftOf = (name, a, s) => {
      const away_ = a.place ? away[a.place] : null, spec = away_ ? away_.spec : lesson.stage, sc = away_ ? away_.scene : scene;
      if (tl.loop || (spec.footing ?? lesson.stage.footing) !== true || a.spec.lie || a.spec.rides || a.spec.footing === false || a.group.parent !== sc || /lying|asleep/.test(a.spec.figure || "") || /^(sit|lie)/.test(s.pose || "")) return 0;
      let land = lands.get(sc); const x = s.pos[0], z = s.pos[2];
      if (!land || x < land.area[0] + 0.4 || x > land.area[1] - 0.4 || z < land.area[2] + 0.4 || z > land.area[3] - 0.4) {
        const M = a.marks, used = [], cues = [...tl.cues]; for (const b of Object.values(cast)) if (b.place === a.place) { if (M[b.spec.mark]) used.push(M[b.spec.mark].pos); }
        for (const n of Object.keys(M)) if (cues.some((c) => Object.values(c).some((v) => v && v.walk === n))) used.push(M[n].pos);
        used.push(s.pos); if (land) used.push([land.area[0], s.pos[1] ?? 0, land.area[2]], [land.area[1], s.pos[1] ?? 0, land.area[3]]);
        const X = used.map((p) => p[0]), Y = used.map((p) => p[1] ?? 0), Z = used.map((p) => p[2]), people = new Set([...Object.values(cast), ...Object.values(props)].map((b) => b.group)); for (const h of Object.values((away_ ? away_.set : set).held || {})) if (h) people.add(h.group || h);
        const area = [Math.min(...X) - 1.5, Math.max(...X) + 1.5, Math.min(...Z) - 1.5, Math.max(...Z) + 1.5, Math.min(...Y), Math.max(...Y)];
        land = footing(THREE, sc, people, area); land.area = area; lands.set(sc, land);
      }
      return land(x, s.pos[1] ?? 0, z, a.spec.size > 1.3 ? 0.22 : 0.16);
    };

    // Every candle gives light (his note, Dec 23: "the candles should always glow"): a soft warm glow on each small flame,
    // whoever made it: a set's flame box, a candle built of voxels, or the candle in a server's hand (`flames`, voxFigure).
    const wicks = [0, 1, 2].map(() => ({ mats: {} }));
    // And every flame is alive (his note, Dec 23: "quasi-realistic flames on these candles with a glow fx", for all videos): the still
    // flame block is taken away, and a flame made of tiny blocks of light burns in its place: blue at the wick, white-hot inside, orange
    // at the edge, its tip leaning and leaping. Nothing to write in a kit: a flame box or flame voxels become this by themselves.
    const fires = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => flameMat(THREE, i * 1.7, i < 5 ? 1 : 0)),   // the last five: wood and coals, no blue at the foot
      unseen = new THREE.MeshBasicMaterial({ visible: false }), burning = [];
    const kindle = (o, bottom, high, n) => {                             // bottom: where the wick is, in o's own space; high: how tall, in meters
      const f = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), fires[n % 5 + (o.userData.flame ? 5 : 0)]), sz = o.getWorldScale(new THREE.Vector3());
      f.position.set(...bottom); f.scale.set(high * 0.72 / sz.x, high / sz.y, 1 / sz.z);
      f.userData.billboard = true; f.userData.ignoreBounds = true; f.userData.fire = true; f.castShadow = false; f.renderOrder = 2; o.add(f); burning.push(f); return f;
    };
    const lightCandles = (sc) => {
      sc.updateMatrixWorld(true);
      const lit = [], found = [], kindles = [], one = new THREE.Box3(), at = new THREE.Vector3(), M = new THREE.Matrix4(), col = new THREE.Color(), sz = new THREE.Vector3();
      const warm = (c) => c.r > 0.95 && (c.g > 0.52 && c.g < 0.9 && c.b < 0.56 || /^ffe(2a0|6a8)$/.test(c.getHexString()));
      sc.traverse((o) => { if (o.userData.billboard) lit.push(o.getWorldPosition(new THREE.Vector3())); });
      sc.traverse((o) => {
        if (o.userData.flames) {   // a candle in a server's hand, a crown of candles: its flame block becomes warm wax, and the flame burns on top of it
          const V = o.geometry.parameters.width, s = V * 1.06, k = o.getWorldScale(sz).y;
          for (const f of o.userData.flames) {
            const b = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), new THREE.MeshBasicMaterial({ color: "#ffdf9e" })); b.position.set(...f); b.userData.ignoreBounds = true; o.add(b);
            const top = [f[0], f[1] + V * 0.5, f[2]]; kindles.push([o, top, V * 1.7 * k]); found.push([o, [f[0], f[1] + V, f[2]], 0.8]);
          } return; }   // his drawn flame, burning
        if (!o.isMesh || !o.material?.color) return;
        // a small flame made of voxels of light, whoever made it: warm, all of it, and taller than it is wide
        if (o.material.isMeshBasicMaterial && !o.userData.billboard && o.geometry.type !== "PlaneGeometry" && !o.userData.stayFlame) {
          const c = o.instanceColor || (o.material.vertexColors && o.geometry.attributes.color);
          if (c && c.count <= 6000) {
            let B = new THREE.Box3(); o.geometry.computeBoundingBox();
            if (o.isInstancedMesh) for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M); B.union(one.copy(o.geometry.boundingBox).applyMatrix4(M)); } else B = o.geometry.boundingBox;
            const k = o.getWorldScale(sz).y, w = (B.max.x - B.min.x) * sz.x, h = (B.max.y - B.min.y) * k; let all = h > 0.02 && h < 0.2 && w < 0.14 && h > w * 0.9;
            for (let i = 0; all && i < c.count; i++) all = c.getX(i) > 0.9 && c.getY(i) > 0.4 && c.getZ(i) < c.getX(i) && c.getX(i) >= c.getY(i);
            if (all) { kindles.push([o, [(B.min.x + B.max.x) / 2, B.min.y, (B.min.z + B.max.z) / 2], h * 1.35, true]); found.push([o, [(B.min.x + B.max.x) / 2, (B.min.y + B.max.y) / 2, (B.min.z + B.max.z) / 2], clamp(h * 6, 0.24, 0.6)]); return; }
          }
        }
        if (o.isInstancedMesh) {                                          // a candle in one piece of voxels: its flame voxels, by their color
          if (!o.instanceColor || o.count > 9000 || o.userData.headPivot) return;
          const V = o.geometry.parameters?.width ?? 1; if (V > 0.05) return;
          const spots = [], key = (x, y, z) => [x, y, z].map((q) => Math.round(q / V * 2)).join(), other = new Set(), mine = [];
          for (let i = 0; i < o.count; i++) { col.fromArray(o.instanceColor.array, i * 3); if (FLAMES.has(col.getHexString())) mine.push(i); }
          if (!mine.length) return;
          for (let i = 0; i < o.count; i++) { col.fromArray(o.instanceColor.array, i * 3); if (FLAMES.has(col.getHexString())) continue; o.getMatrixAt(i, M); at.setFromMatrixPosition(M); other.add(key(at.x, at.y, at.z)); }
          for (const i of mine) { col.fromArray(o.instanceColor.array, i * 3);  o.getMatrixAt(i, M); at.setFromMatrixPosition(M); if ([[V, 0], [-V, 0], [0, V], [0, -V]].some(([a, b]) => other.has(key(at.x + a, at.y, at.z + b)))) continue;   // the middle of a flower
            const s = spots.find((q) => Math.hypot(q.x - at.x, q.z - at.z) < V * 3.1 && Math.abs(q.y - at.y) < V * 5); if (!s) { spots.push(at.clone()); at.is = [i]; spots[spots.length - 1].is = [i]; spots[spots.length - 1].lo = spots[spots.length - 1].hi = at.y; } else { s.is.push(i); s.lo = Math.min(s.lo, at.y); s.hi = Math.max(s.hi, at.y); } }
          if (spots.length <= 24) for (const p of spots) {
            found.push([o, p.toArray(), 0.4]);
            const k = o.getWorldScale(sz).y; kindles.push([o, [p.x, p.lo - V / 2, p.z], Math.max((p.hi - p.lo + V) * 1.75, V * 3.4) * k]);
            for (const i of p.is) { o.getMatrixAt(i, M); at.setFromMatrixPosition(M); o.setMatrixAt(i, M.makeScale(0, 0, 0).setPosition(at)); } o.instanceMatrix.needsUpdate = true;
          }
          return;
        }
        if (o.userData.flame) { o.geometry.computeBoundingBox(); const B = o.geometry.boundingBox; kindles.push([o, [0, B.min.y, 0], o.userData.flame, true]); if (o.userData.flame > 0.35) found.push([o, [0, 0.08, 0], o.userData.flame * 2.4]); return; }   // a kit says how tall its flame is (a fire bowl)
        const g = o.geometry.parameters; if (o.geometry.type !== "BoxGeometry" || !g || !warm(o.material.color)) return;
        const e = o.material.emissive; if (!o.material.isMeshBasicMaterial && !(e && e.r > 0.5)) return;
        o.getWorldScale(sz); const w = g.width * sz.x, h = g.height * sz.y;
        if (h > w && (w <= 0.09 && h <= 0.13 || w <= 0.13 && h <= 0.21 && o.material.color.getHexString() === "ffb347")) { found.push([o, [0, 0, 0], clamp(h * 7.5, 0.24, 0.6)]); kindles.push([o, [0, -g.height / 2, 0], h * 1.9, true]); }
      });
      // one flame to a wick: a flame drawn as two or three boxes, one inside the other, becomes a single tall one
      const spotOf = ([o, p]) => new THREE.Vector3(...p).applyMatrix4(o.matrixWorld), lone = [];
      for (const k of kindles.sort((a, b) => b[2] - a[2])) {
        const w = spotOf(k), near = lone.find((q) => Math.hypot(q.w.x - w.x, q.w.z - w.z) < 0.022 && Math.abs(q.w.y - w.y) < 0.09);
        if (near) { if (k[3]) k[0].material = unseen; } else lone.push({ w, k });
      }
      lone.map((q) => q.k).forEach(([o, p, high, box], i) => { const f = kindle(o, p, high, i); if (box) { f.userData.was = o.material; o.material = unseen; } });
      found.forEach(([o, p, size], i) => {
        at.set(...p).applyMatrix4(o.matrixWorld); if (lit.some((q) => q.distanceTo(at) < 0.16)) return;   // this one glows already
        const W = wicks[i % 3], k = size.toFixed(2), first = !W.mats[k], g = first ? glow("#ffb347", size) : new THREE.Mesh(new THREE.PlaneGeometry(size, size), W.mats[k]);
        if (first) W.mats[k] = g.material;
        g.userData.billboard = true; g.userData.ignoreBounds = true; g.userData.candle = true; g.castShadow = false;
        o.getWorldScale(sz); g.position.set(...p); g.scale.set(1 / sz.x, 1 / sz.y, 1 / sz.z); o.add(g);
      });
    };
    for (const sc of [scene, ...Object.values(away).map((a) => a.scene)]) lightCandles(sc);
    const flicker = (idle) => { for (const m of fires) m.uniforms.t.value = idle; for (const f of burning) { const m = f.userData.was; if (m) f.visible = m.visible !== false && !(m.transparent && m.opacity < 0.05); } wicks.forEach((w, i) => { for (const m of Object.values(w.mats)) m.uniforms.amt.value = 0.85 + Math.sin(idle * (7 + i * 1.3) + i * 2.1) * 0.06 + Math.sin(idle * 2.3 + i) * 0.04; }); };

    // `gear: [roman-spear, roman-scutum]` on a cast entry: what a soldier carries, for as long as the lesson lasts. Each is a
    // prop with a `gear` ({ hand: "weapon" | "shield", grip: how high up it he holds it }); his figure needs a hand held out
    // (an `-armed-idle` figure). The weapon stands in his right hand, the shield hangs before his left arm; both ride along.
    for (const [name, a] of Object.entries(cast)) for (const kit of [].concat(a.spec.gear || [])) {
      if (!a.wear || !PROPS[kit]?.gear) throw new Error(`${name} can't carry "${kit}": gear is one of ${Object.keys(PROPS).filter((k) => PROPS[k].gear).join(", ")}.`);
      a.wear(PROPS[kit](THREE, { glow, Vox, tint, makeCanvas, spec: {} }).group, PROPS[kit].gear);
    }

    // `gear: [roman-spear, roman-scutum]` on a cast entry: what a soldier carries, for as long as the lesson lasts. Each is a
    // prop with a `gear` ({ hand: "weapon" | "shield", grip: how high up it he holds it }); his figure needs a hand held out
    // (an `-armed-idle` figure). The weapon stands in his right hand, the shield hangs before his left arm; both ride along.
    for (const [name, a] of Object.entries(cast)) for (const kit of [].concat(a.spec.gear || [])) {
      if (!a.wear || !PROPS[kit]?.gear) throw new Error(`${name} can't carry "${kit}": gear is one of ${Object.keys(PROPS).filter((k) => PROPS[k].gear).join(", ")}.`);
      a.wear(PROPS[kit](THREE, { glow, Vox, tint, makeCanvas, spec: {} }).group, PROPS[kit].gear);
    }

    // the parts a cue can turn on: "wreath.candle1", "window.dawn"
    const parts = {};
    for (const [name, p] of Object.entries(props)) for (const [k, v] of Object.entries(p.parts || {})) parts[`${name}.${k}`] = v;
    for (const [k, v] of Object.entries(set.parts || {})) parts[k] = v;
    for (const a of Object.values(away)) for (const [k, v] of Object.entries(a.set.parts || {})) parts[k] = v;

    function shot(name, where = set) {
      if (where !== set) return where.shots[name] || Object.values(where.shots)[0];
      if (set.shots[name]) return set.shots[name];
      throw new Error(`No camera shot "${name}" in this set.`);
    }

    // `head:` words: subtle on purpose (his note, Dec 19: "subtle head turns, looking up and down as it fits")
    const HEADS = { ahead: [0, 0], up: [-0.38, 0], down: [0.3, 0], left: [0, 0.5], right: [0, -0.5], "up-left": [-0.3, 0.4], "up-right": [-0.3, -0.4], "down-left": [0.25, 0.4], "down-right": [0.25, -0.4], nod: [0.18, 0] };
    const WAYS = new WeakMap(); // each walk cue's way, per person (walkWay)
    /** Where each actor is at time t, and its pose: walks are worked out from their cues, in order. */
    function actorAt(name, t) {
      const a = cast[name];
      const M = a.marks;
      let pos = M[a.home].pos.slice(), face = M[a.home].face ?? 0, pose = a.spec.pose || "stand", prev = pose, poseAt = -9, walk = null;
      let tilt = 0, tiltFrom = 0, tiltAt = -9, eyeLook = a.spec.eyes || (/-asleep$/.test(a.spec.figure || "") ? "closed" : "normal"), healAt = null, burnAt = null, madAt = null, mouthLook = a.spec.mouth || null, sickLook = a.spec.sick || null, sickAt = -9, wellAt = null;
      let crownNow = a.spec.crown, crownFrom = a.spec.crown, crownAt = -99;
      let head = [0, 0], headFrom = [0, 0], headAt = -9;                 // `head:` on a cue: only the head moves (HEADS, or [tip, turn])
      for (const c of tl.cues) {
        if (c.t > t) break;
        const v = c[name];
        if (v == null) continue;
        if (typeof v === "string") { prev = pose; pose = v; poseAt = c.t; continue; }
        if (v.pose) { prev = pose; pose = v.pose; poseAt = c.t; }
        if (v.tilt != null) { tiltFrom = tilt; tilt = v.tilt; tiltAt = c.t; }
        if (v.eyes != null) { if ((v.eyes === "angry") !== (eyeLook === "angry")) madAt = c.t; eyeLook = v.eyes; }                            // `eyes: sad` (a tear runs down), `eyes: grave` (the same sad eyes with no tear: Jesus on the cross; his note, Jan 2), `eyes: closed` (asleep: the lids stay down), `eyes: angry` (tilted down to the middle, dark brows, a red face; his note, Dec 24), `eyes: normal`
        if (v.mouth != null) mouthLook = v.mouth === "auto" ? null : v.mouth;   // `mouth: smile` (a name of MOUTHS), until `mouth: auto`: his feelings choose it again
        if (v.burned) burnAt = c.t;                                      // `burned: true`: his face turns red, until he is healed
        if (v.sick != null) { if (v.sick) { if (!sickLook || wellAt != null) sickAt = c.t; sickLook = v.sick; wellAt = null; } else if (wellAt == null) wellAt = c.t; }   // `sick: true` (or a look of SICK): he is sick, until `heal: true` or `sick: false`
        if (v.crown != null) { crownFrom = crownNow; crownNow = v.crown; crownAt = c.t; }   // `crown: off` (into his own hands), `on`, somebody's name (into their hands), a mark (laid there), `none` (away)
        if (v.heal) { healAt = c.t; if (sickLook && wellAt == null) wellAt = c.t + 0.5; }                                       // `heal: true`: he is healed now (healing)
        if (v.head != null) { const k = smooth((c.t - headAt) / 0.5); headFrom = [lerp(headFrom[0], head[0], k), lerp(headFrom[1], head[1], k)]; head = HEADS[v.head] ?? (Array.isArray(v.head) ? v.head : [0, 0]); headAt = c.t; }
        else if (v.walk && (head[0] || head[1])) { headFrom = head; head = [0, 0]; headAt = c.t; }     // walking: eyes front again
        else if (v.walk && tilt !== 0) { tiltFrom = tilt; tilt = 0; tiltAt = c.t; }
        if (v.walk) {
          const to = M[v.walk], from = pos;
          // straight there, or round the set's furniture when it's in the way (walkWay; worked out once for each cue)
          let ways = WAYS.get(c); if (!ways) WAYS.set(c, ways = {});
          const way = ways[name] || (ways[name] = walkWay(from, to.pos, a.solids));
          const dist = way.reduce((n, p, i) => n + Math.hypot(p[0] - (i ? way[i - 1][0] : from[0]), p[1] - (i ? way[i - 1][1] : from[2])), 0);
          const dur = dist / (v.speed ?? 0.85);
          const k = clamp((t - c.t) / dur);
          const last = way.length > 1 ? way[way.length - 2] : [from[0], from[2]];
          const heading = Math.atan2(to.pos[0] - last[0], to.pos[2] - last[1]);
          if (k < 1) {
            walk = { phase: (t - c.t) * 6.5 };
            if (way.length === 1) { face = heading; pos = [lerp(from[0], to.pos[0], k), a.spec.up ?? 0, lerp(from[2], to.pos[2], k)]; }   // `up: 0.8` on a cast entry: that high all the way (carried on somebody's back), or low (wading: -0.5)
            else { const w = walkAlong(from, way, k); face = w.heading; pos = w.pos; }
            if (a.ground) pos = [pos[0], a.ground(pos[0], pos[2]), pos[2]];   // up and down a hill, never into it (his note, Dec 22)
          }
          else { pos = to.pos.slice(); face = to.face ?? heading; }
        }
      }
      const hk = smooth((t - headAt) / 0.5);
      return { crown: a.crown ? [crownNow, crownFrom, t - crownAt] : null, pos, face, pose, prev, poseAt, walk, mouth: mouthLook, eyes: eyeLook, healAt, sick: sickLook ? [sickLook, smooth(clamp((t - sickAt) / 0.8)) * (wellAt == null ? 1 : 1 - smooth(clamp((t - wellAt) / 1.6)))] : null, red: burnAt == null ? (eyeLook === "angry" ? 0.62 * (madAt == null ? 1 : smooth(clamp((t - madAt) / 0.7))) : madAt == null ? 0 : 0.62 * (1 - smooth(clamp((t - madAt) / 0.7)))) : smooth(clamp((t - burnAt) / 0.8)) * (healAt >= burnAt && healAt != null ? 1 - smooth(clamp((t - healAt - 0.6) / 1.6)) : 1), tilt: lerp(tiltFrom, tilt, smooth((t - tiltAt) / 0.45)), head: [lerp(headFrom[0], head[0], hk), lerp(headFrom[1], head[1], hk)] };
    }

    /** Everything that depends on t (and only on t). */
    function state(t) {
      const st = { t, camFrom: null, camTo: null, camK: 1, shown: {}, on: {}, placed: {}, written: {}, pictures: {}, holds: {}, card: null, section: null, ask: null, soft: {}, swap: {} };
      let camPrev = null, camCur = null;
      for (const c of tl.cues) {
        if (c.t > t) break;
        if (c.camera) { camPrev = camCur; camCur = c; }
        if (c.go) { st.place = c.go === "home" ? null : c.go; st.placeAt = c.t; if (!c.sing) st.sing = null; }
        if (c.sing) st.sing = c.sing === "none" ? null : { who: c.sing === true ? null : [].concat(c.sing), t: c.t };
        if (c.show) for (const n of [].concat(c.show)) { st.shown[n] = c.t; st.swap[n] = !!c.hide; }
        // People who leave shrink away, never just vanish (his note, Dec 23). At once only where nobody sees it: a cut, another
        // place, or a swap (`hide` and `show` in one cue: the same man in another body).
        if (c.hide) for (const n of [].concat(c.hide)) {
          const was = st.shown[n], seen = was == null ? !cast[n]?.spec.hidden : was >= 0;
          if (seen) st.soft[n] = !(c.go || c.show || (c.camera && (c.ease ?? 1.4) < 0.1));
          if (seen || was == null) st.shown[n] = -c.t;
        }
        if (c.light) for (const n of [].concat(c.light)) st.on[n] = c.t;          // one part, or a list of them
        // `holds: { bread: kid }`: the thing (a prop, or one a set offers as `held`) stays in that person's hand (his
        // #00FF00 voxel in a hold pose) until `holds: { bread: none }`
        // #00FF00 voxel in a hold pose) until `holds: { bread: none }`; handed to someone else, it goes over hand to hand
        if (c.holds) for (const [thing, who] of Object.entries(c.holds)) st.holds[thing] = { who: who === "none" ? null : who, from: st.holds[thing]?.who ?? null, at: c.t };
        if (c.unlight) for (const n of [].concat(c.unlight)) delete st.on[n];
        if (c.place) st.placed[c.place] = c.t;
        if (c.write) st.written[c.write] = { t: c.t, text: c.text };
        if (c.picture) st.pictures[c.picture] = { image: c.image, t: c.t };
        if (c.card) st.card = c.card === "none" ? { off: c.t, was: st.card }
          : typeof c.card === "object" ? { kind: "image", ...c.card, at: c.t, from: c.from } : { kind: c.card, at: c.t, from: c.from };
      }
      st.camTo = camCur ? camCur.camera : "wide";
      st.camFrom = camPrev ? camPrev.camera : st.camTo;
      st.camK = camCur ? smooth((t - camCur.t) / (camCur.ease ?? (camPrev ? 1.4 : 0.01))) : 1;
      // a cut to another place: no easing from a shot that was somewhere else
      if (st.placeAt != null && camCur && camCur.t < st.placeAt) { st.camTo = st.place ? "" : st.camTo; st.camFrom = st.camTo; st.camK = 1; }
      else if (st.placeAt != null && camPrev && camPrev.t < st.placeAt) { st.camFrom = st.camTo; st.camK = 1; }
      st.section = tl.sections.find((s) => t >= s.t0 && t < s.t1) || tl.sections[tl.sections.length - 1];
      st.ask = st.section.ask || null;
      return st;
    }

    const tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3(), tmpQ = new THREE.Quaternion();
    const faceCam = (o, rootScene) => {
      o.quaternion.copy(camera.quaternion);
      if (o.parent && o.parent !== rootScene) { o.parent.getWorldQuaternion(tmpQ); o.quaternion.premultiply(tmpQ.invert()); }
    };
    let still = false;
    function update(t, idle = t) {
      const st = state(t); flicker(idle); root.LessonCore.waterClock.value = (idle || 0) % 3600;
      // camera: ease from the last shot to this one
      const here = st.place ? away[st.place] : null;
      active = here ? here.scene : scene;
      const A = shot(st.camFrom, here ? here.set : set), B = shot(st.camTo, here ? here.set : set), k = st.camK;
      camera.position.copy(tmpA.fromArray(A.pos).lerp(tmpB.fromArray(B.pos), k));
      const look = tmpA.fromArray(A.look).lerp(tmpB.fromArray(B.look), k);
      // a slow drift so held shots breathe (a pure function of t)
      const drift = set.still ? 0 : tl.loop ? idle : t;                 // (a party: by the clock that never jumps back; `still`: a child who asked for less motion)
      camera.position.x += Math.sin(drift * 0.21) * 0.03; camera.position.y += Math.sin(drift * 0.17) * 0.015;
      camera.lookAt(look);
      // props appearing (a little pop) or hidden, pieces placed, the board written, pictures shown
      for (const [name, p] of Object.entries(props)) {
        const at = st.shown[name];
        if (p.spec.hidden) {
          const k = at != null && at >= 0 ? clamp((t - at) / 0.6) : 0;
          p.group.visible = k > 0;
          p.group.scale.setScalar(0.3 + 0.7 * smooth(k) + Math.sin(k * Math.PI) * 0.15);
        } else p.group.visible = !(at != null && at < 0);
        if (p.places) for (const [k, pl] of Object.entries(p.places)) {
          const when = st.placed[`${name}.${k}`];
          pl.set(p.spec.start === "empty" ? (when != null ? clamp((t - when) / 0.5) : 0) : 1);
        }
        if (p.write) { const w = st.written[name]; p.write(w ? w.text : "", w ? clamp((t - w.t - 0.2) / (w.text.length / 22)) : 0); }
        if (p.picture) { const pc = st.pictures[name] || (p.spec.image ? { image: p.spec.image, t: -9 } : null); p.picture(pc ? images[pc.image] || null : null, pc ? pc.image : null); }
        if (p.tick) p.tick(t, idle);
      }
      // parts switched on (candles, dawn light…), each with its own fade
      for (const [key, part] of Object.entries(parts)) part.set(st.on[key] != null ? clamp((t - st.on[key]) / (part.fade ?? 0.5)) : 0, idle);
      // who is talking, and how far his mouth is open now (only for `stage: { mouths: true }`)
      let talker = null, talk = 0, singing = false;
      if (lesson.stage.mouths) {
        const sec = tl.sections.find((x) => t >= x.t0 && t < x.t1), sp = sec && !sec.recapOf && sec.speaks.find(([a, b]) => t >= a && t <= b);
        if (sp) { talker = speaker(sp[2], st, sp[3]); talk = mouthOpen(sec.words, t); }
        else if (sec && storyteller && cast[storyteller].group.visible && !st.place) { talker = storyteller; talk = mouthOpen(sec.words, t); }
        singing = Object.values(props).some((p) => /song-notes/.test(p.spec.kit || "") && p.group.visible);
      }
      const choir = singers(st, t);
      // people: hidden ones pop in when shown (`instant: true`: a swap of bodies in one place, with no growing: a man whose cloak was just cut)
      for (const [name, a] of Object.entries(cast)) {
        const at = st.shown[name];
        let vis = 1;
        if (at != null && at < 0) vis = st.soft[name] ? 1 - clamp((t + at) / 0.6) : 0;
        else if (a.spec.hidden) vis = at == null ? 0 : a.spec.instant && st.swap[name] && at >= 0 ? 1 : clamp((t - at) / (st.swap[name] ? 0.45 : 0.7));
        a.group.visible = vis > 0;
        const s = actorAt(name, t);
        if (tl.loop && set.direct) set.direct(name, s, tl, t, a);          // a party: the set says where everybody is and how they dance (kits/party-pray.js)
        a.group.position.set(s.pos[0], (s.pos[1] ?? 0) + (vis > 0 ? liftOf(name, a, s) : 0), s.pos[2]);
        a.group.rotation.order = "YXZ";
        a.group.rotation.y = s.face;
        a.group.rotation.x = s.tilt || 0;
        if (tl.loop) a.group.rotation.z = s.roll || 0;                     // swaying from side to side
        a.group.scale.setScalar(vis >= 1 ? 1 : st.swap[name] && at >= 0 ? 0.5 + 0.5 * smooth(vis) : Math.max(0.02, smooth(vis)));
        const lifts = s.crown && s.crown[1] === "on" && s.crown[0] !== "on" && s.crown[2] < 1.2 && a.made?.includes("hands-up") && !s.walk;   // he reaches for his crown first
        a.pose(lifts ? "hands-up" : s.pose, clamp((t - s.poseAt) / 0.35), a.spec.rides ? null : s.walk, s.clock ?? idle, s.prev, t - s.poseAt, s.carrying || Object.values(st.holds).some((h) => h.who === name));
        const sway = still || a.spec.head === false ? 0 : 1;
        // Standing still (his picks, Dec 21, 2026), all from the clock, each person at his own moment: he breathes
        // (children a little faster); standing, he leans his weight to one side now and then; and, sparingly ("not to
        // distract": about once a minute each, never while a cue turns his head), he glances aside.
        const id = a.group.id, quietHead = Math.abs(s.head[0]) + Math.abs(s.head[1]) < 0.01, standing = !s.walk && !/kneel|pray|sit|peek|cross|bless|pour/.test(s.pose);
        let glance = [0, 0], thinkK = !s.walk && s.pose === "think" && a.made?.includes("think") ? smooth((t - s.poseAt) / 0.35) : 0;
        if (a.life && !still) {
          const breath = 0.5 - 0.5 * Math.cos((idle + id * 1.9) * 2 * Math.PI / (/^child/.test(a.spec.body) ? 3.1 : 4.2));
          const lu = idle / 7.5 + id * 0.37, ln = Math.floor(lu), lp = (lu - ln) * 7.5, lh = hash(ln, id, 5);
          a.life(idle, s.walk ? 0 : breath * (/^child/.test(a.spec.body) ? 1.7 : 1),   // a child's chest is one small row: at the grown-up strength it did not show ("kids in the classroom aren't using fidget animations")
             standing && lh < 0.45 ? (lh < 0.225 ? -1 : 1) * smooth(lp / 1.2) * smooth((7.5 - lp) / 1.2) : 0);
          const gu = idle / 12 + id * 0.61, gn = Math.floor(gu), gp = (gu - gn) * 12;
          if (sway && standing && quietHead && !thinkK && hash(gn, id, 9) < 0.2 && gp > 3 && gp < 5.2) {
            const k = smooth((gp - 3) / 0.45) * smooth((5.2 - gp) / 0.45);
            glance = [(-0.08 + 0.14 * hash(gn, id, 12)) * k, (hash(gn, id, 10) < 0.5 ? -1 : 1) * (0.25 + 0.2 * hash(gn, id, 11)) * k];
          }
        }
        const illBow = s.sick && !s.walk && (s.pose === "pray-standing" || !/^(kneel|pray|sit)/.test(s.pose)) ? Math.max(0, 0.34 * s.sick[1] - Math.max(0, s.head[0])) : 0;   // sick and on his feet: his head hangs (his note, Dec 26)
        if (a.setHead) a.setHead(s.head[0] + illBow + glance[0] + thinkK * THINK_HEAD[0] + sway * Math.sin(idle * 0.5 + id) * 0.03, s.head[1] + glance[1] + thinkK * THINK_HEAD[1] + sway * Math.sin(idle * 0.31 + id * 1.7) * 0.07);   // and a tiny slow sway, so nobody is a statue
        // a blink every 3 to 5 seconds, each person at his own moment (a pure function of the clock)
        if (a.eyes) a.eyes(s.eyes, idle);
        if (a.redden) a.redden(s.red);
        const ill = s.sick && a.sick ? a.sick(s.sick[1], s.sick[0], idle) : null;   // his face shows that he is sick; a shiver moves all of him a little
        if (lesson.stage.mouths && a.mouth && a.group.visible) { const sings = choir ? choir.includes(name) : singing && !s.walk && s.pose !== "hands-back"; a.mouth(mouthOf(a, s, sings, lesson.stage.mouths), name === talker ? talk : sings ? 1 + (Math.sin(idle * 5 + id) > 0) : 0); }
        if (ill?.shiver) a.group.position.x += ill.shiver;
        if (a.blink) { const every = 3.2 + (a.group.id % 7) * 0.3, p = (idle + a.group.id * 1.37) % every; a.blink(still || s.eyes === "closed" ? 0 : Math.max(ill?.lids ?? 0, p < 0.09 ? p / 0.09 : p < 0.2 ? 1 : p < 0.3 ? 1 - (p - 0.2) / 0.1 : 0)); }
        if (s.healAt != null || a.healing) (a.healing ??= healing(THREE, a, glow)).tick(s.healAt == null ? -1 : t - s.healAt);
        if (a.censer) (a.smoke ??= smoke(THREE, a)).tick(t);          // incense from his censer
      }
      if (choir || notes) {                                               // music notes over the people who sing
        const seen = (choir || []).filter((n) => { if (!cast[n].group.visible) return false; const q = anchor(n).project(camera); return q.z < 1 && Math.abs(q.x) < 1 && Math.abs(q.y) < 1; }), spots = seen.map((n) => anchor(n));   // only over people in the picture
        if (spots.length) {
          const [lo, hi] = [0, 1, 2].reduce((m, i) => { const q = spots.map((v) => v.getComponent(i)); m[0].push(Math.min(...q)); m[1].push(Math.max(...q)); return m; }, [[], []]);
          notes ??= songNotes(THREE, scene);
          const home = cast[seen[0]].group.parent; if (notes.group.parent !== home) home.add(notes.group);   // each place is its own group
          home.worldToLocal(notes.group.position.set((lo[0] + hi[0]) / 2, hi[1] + 0.2, (lo[2] + hi[2]) / 2));
          // the row of notes runs along the picture, whichever way the camera looks
          camera.getWorldPosition(tmpA); notes.group.rotation.y = Math.atan2(tmpA.x - (lo[0] + hi[0]) / 2, tmpA.z - (lo[2] + hi[2]) / 2);
          notes.tick(idle, clamp(Math.hypot(hi[0] - lo[0], hi[2] - lo[2]) / 2 + 0.25, 0.45, 2.4), smooth((t - st.sing.t) / 0.4));
        } else if (notes) notes.group.visible = false;
      }
      CLOCK.value = idle % 3600;
      // glows always face the camera
      scene.traverse((o) => { if (o.userData.billboard) faceCam(o, scene); });
      if (set.tick) set.tick(t, idle, t, cast);
      if (here) {
        here.scene.traverse((o) => { if (o.userData.billboard) faceCam(o, here.scene); });
        if (here.set.tick) here.set.tick(t, idle, t - st.placeAt, cast);   // `cast`: so a place can follow someone (the donkey under its rider)
      }
      for (const [name, a] of Object.entries(cast)) if (a.crown) wearCrown(a, actorAt(name, t).crown);
      for (const [thing, h] of Object.entries(st.holds)) {
        const obj = props[thing]?.group ?? (here ? here.set.held?.[thing] : null) ?? set.held?.[thing];
        // put down again (`userData.back`): from the hands back to where it lies, the way it came
        if (obj?.parent && !h.who && obj.userData.back && obj.userData.rest && h.from && cast[h.from]?.hand && (cast[h.from].place ?? null) === (st.place ?? null) && t - h.at < 0.8) {
          const k = smooth((t - h.at) / 0.8), lay = obj.quaternion.clone(), on = onHand(obj, cast[h.from], tmpA); on.lerp(tmpB.set(...obj.userData.rest), k); obj.quaternion.slerp(lay, k); obj.position.copy(obj.parent.worldToLocal(on)); continue;
        }
        if (!obj?.parent || !h.who || !cast[h.who]?.hand) continue;
        const lay = obj.quaternion.clone(), on = onHand(obj, cast[h.who], tmpA), k = smooth((t - h.at) / 0.8), way = obj.quaternion.clone();
        if (h.from && cast[h.from]?.hand && k < 1 && cast[h.from].place === cast[h.who].place) { const [up, fwd] = obj.userData.arc || [0.12, 0], s = Math.sin(k * Math.PI); on.lerp(onHand(obj, cast[h.from], tmpB), 1 - k); on.y += s * up; on.z += s * fwd; obj.quaternion.slerp(way, k); }   // `arc`: how it swings from hand to hand, up and toward us. Only between people in the same place: it never flies in from another scene
        if (!h.from && obj.userData.rest && k < 1) { on.lerp(tmpB.set(...obj.userData.rest), 1 - k); if (obj.userData.arc) { const s = Math.sin(k * Math.PI); on.y += s * obj.userData.arc[0]; on.z += s * obj.userData.arc[1]; } if (obj.userData.turn != null) obj.quaternion.copy(lay).slerp(way, k); }   // picked up from where it lies
        obj.position.copy(obj.parent.worldToLocal(on));
      }
      return st;
    }

    /** His crown, on his head, off it, or on its way: his arms go up as far as they reach, then the crown floats by itself (his note, Dec 25). */
    const cA = new THREE.Vector3(), cB = new THREE.Vector3(), cC = new THREE.Vector3(), cQ = new THREE.Quaternion(), cG = new THREE.Quaternion();
    function wearCrown(a, [now, from, u]) {
      const { gold, V } = a.crown, on = now === "on", was = from === "on", ring = Math.max(0, u - 0.6);
      const up = on ? (was ? 0 : 1 - smooth((u - 0.9) / 0.3)) : was ? (u < 0.6 ? 0 : 1 - Math.exp(-ring * 2.8) * Math.cos(ring * 10.5)) : 1;
      const seated = a.group.visible && a.crown.seat(cA, cQ, up); if (gold.parent !== a.group.parent) a.group.parent?.add(gold);
      gold.visible = seated && now !== "none"; if (!gold.visible) return;
      a.group.getWorldQuaternion(cG); gold.scale.set(1.05, 1.12, 1.06).multiplyScalar(a.group.scale.x * (from === "none" && !on ? Math.max(0.02, smooth(u / 0.4)) : 1));
      const spot = (w, out) => {
        const p = w === "off" || w === "none" ? a : cast[w], m = Array.isArray(w) ? { pos: w } : a.marks?.[w];
        if (p?.hand) { p.group.updateMatrixWorld(true); p.hand.getWorldPosition(out); return out.add(cC.set(0, V * 0.3, V * (p === a ? 1.9 : 2.7)).applyQuaternion(p.group.getWorldQuaternion(new THREE.Quaternion()))); }
        return m ? out.set(...m.pos) : out.copy(cA);
      };
      const facing = (w) => (!cast[w] && a.marks?.[w]?.face != null ? new THREE.Quaternion().setFromEuler(new THREE.Euler(0, a.marks[w].face, 0)) : cG.clone());   // laid down: turned the way its mark faces
      if (on && was) gold.position.copy(cA);
      else if (on || was) {                                              // between his head and somewhere else: straight up first (or down last), and in front of his face in between
        const go = on ? 1 - smooth(u / 0.9) : smooth((u - 1.15) / 0.95), lift = on ? 1 - smooth((u - 0.85) / 0.35) : smooth((u - 0.5) / 0.65), arc = Math.sin(go * Math.PI);
        spot(on ? from : now, cB); cA.y += lift * V * 1.6; gold.position.lerpVectors(cA, cB, go).add(cC.set(0, arc * V * (on ? 2.6 : 1), arc * V * 3).applyQuaternion(cG)); cQ.slerp(cG, go);
      } else { const go = smooth(u / 0.9); spot(now, cB); spot(from === "none" ? now : from, cA); gold.position.lerpVectors(cA, cB, go); gold.position.y += Math.sin(go * Math.PI) * V * 1.2; cQ.copy(facing(from === "none" ? now : from)).slerp(facing(now), go); }
      gold.quaternion.copy(cQ); if (gold.parent) gold.parent.worldToLocal(gold.position);
    }

    /** Where a held thing goes: on top of that person's hand voxel, its back at the hand's middle (so it rests on the hand
     *  in front of the body, not through it), turned the way the person faces. */
    function onHand(obj, a, out) {
      if (!obj.userData.box) { const q = obj.quaternion.clone(); obj.quaternion.identity(); obj.updateMatrixWorld(true); obj.userData.box = new THREE.Box3().setFromObject(obj).getSize(new THREE.Vector3()); obj.quaternion.copy(q); }
      const b = obj.userData.box, V = a.hand.userData.V ?? 0.15;
      a.group.updateMatrixWorld(true);
      obj.quaternion.copy(a.group.getWorldQuaternion(new THREE.Quaternion()));
      // `grip` [out, up, forward]: how a thing sits in the hand when not simply on top (a candle: its cup on the hand, its
      // flame clear of the face when the head turns); out is away from the body, on whichever side the hand is
      const g = obj.userData.grip || [0, 0, 0], side = a.hand.position.x < 0 ? -1 : 1, k = V / 0.15;
      return a.hand.localToWorld(out.set(side * g[0] * k, V / 2 + b.y / 2 + g[1], b.z / 2 + g[2] * k));
    }

    /** What a tap can hit: "wreath.candle1" → its (generous) hit box. */
    function target(key) {
      const [prop, part] = key.split(".");
      return props[prop] && props[prop].hits && props[prop].hits[part];
    }
    /** The one who tells the lesson: whoever stands on the mark `host` (or `lectern-side`) at home (or `stage: { host: name }`, `host: false` for nobody). His
     *  mouth moves for every word that isn't somebody else's, questions too (the owner's note, Dec 26, 2026). */
    const storyteller = lesson.stage.host === false ? null : lesson.stage.host ?? Object.keys(cast).find((n) => !cast[n].place && /^(host|lectern-side)$/.test(cast[n].spec.mark)) ?? null;
    /** Who on stage now is the one talking: `who` is a name in voice.cast; the same person is `martha` at home and
     *  `martha-r` on the road. `as`: the name he goes by on stage, if it's another (voice.cast `on_stage`). */
    function speaker(who, st, as = who) {
      const here = (n) => (cast[n].place || null) === (st.place || null) && cast[n].group.visible;
      return Object.keys(cast).find((n) => n === as && here(n)) ?? Object.keys(cast).find((n) => (n.startsWith(`${as}-`) || n.endsWith(`-${as}`)) && here(n)) ?? null;
    }
    /** Who sings now: `sing: [mom, dad]` on a cue (`sing: true`: everybody we see there), until the section ends, a `go:`, or `sing: none`. */
    function singers(st, t) {
      if (!st.sing) return null;
      const sec = tl.sections.find((x) => st.sing.t >= x.t0 - 0.01 && st.sing.t < x.t1); if (sec && t >= sec.t1) return null;
      return st.sing.who || Object.keys(cast).filter((n) => (cast[n].place || null) === (st.place || null) && cast[n].group.visible);
    }
    for (const c of tl.cues) for (const n of Array.isArray(c.sing) || (typeof c.sing === "string" && c.sing !== "none") ? [].concat(c.sing) : []) if (!cast[n]) throw new Error(`"sing" names "${n}", who is not in this lesson.`);
    let notes = null;
    /** A point in the scene for the overlay: where to draw a label or a hint ring. */
    function anchor(key) {
      if (cast[key]) return cast[key].head.getWorldPosition(new THREE.Vector3());
      const [prop, part] = key.split(".");
      const spot = props[prop] && props[prop].spots && props[prop].spots[part];
      if (spot) return spot.getWorldPosition(new THREE.Vector3());
      const hit = target(key);
      if (hit) return hit.getWorldPosition(new THREE.Vector3());
      return null;
    }

    /**
     * Who walks or stands inside someone or something (his rule, as in his games: nobody overlaps). Steps through the
     * whole lesson and returns [{ t, a, b, place }]: each pair once, with the first time it happens. People are their
     * visible blocks; props too (lights and glows don't count); furniture drawn by a set is its `solids`
     * ([x, z, width, depth, height], named by `solidNames`). A lying figure (the Child in the manger) and pairs in
     * `stage.touch` ([["mary", "baby"]]) may touch.
     */
    function collisions(step = 0.25, margin = 0.01) {
      const B = (o) => {
        const box = new THREE.Box3(), b = new THREE.Box3();
        o.updateMatrixWorld(true);
        o.traverse((m) => {
          if (!m.isMesh || !m.visible || m.userData.billboard || m.userData.ignoreBounds || !m.material || m.material.visible === false || m.material.transparent || m.material.isShaderMaterial) return;
          let p = m; while (p) { if (!p.visible) return; p = p.parent; }
          if (m.isInstancedMesh) {                                   // every block, not just the first
            if (!m.userData.localBox) {
              const lb = new THREE.Box3(), one = new THREE.Box3(), mm = new THREE.Matrix4();
              if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
              for (let k = 0; k < m.count; k++) { m.getMatrixAt(k, mm); one.copy(m.geometry.boundingBox).applyMatrix4(mm); lb.union(one); }
              m.userData.localBox = lb;
            }
            b.copy(m.userData.localBox).applyMatrix4(m.matrixWorld);
          } else b.setFromObject(m);
          box.union(b);
        });
        return box.isEmpty() ? null : box.expandByScalar(-margin);
      };
      const touch = new Set((lesson.stage.touch || []).map((p) => [...p].sort().join("|")));
      const places = [[null, scene, set], ...Object.entries(away).map(([n, a]) => [n, a.scene, a.set])];
      const found = new Map(), end = tl.sections.length ? tl.sections[tl.sections.length - 1].t1 : 0;
      for (let t = 0; t <= end; t += step) {
        still = true; update(t, t); still = false;                  // the idle head sway is not part of where people stand
        for (const [place, sc, st] of places) {
          const things = [];
          for (const [n, a] of Object.entries(cast)) if (a.group.parent === sc && a.group.visible && !a.spec.lie && !/lying/.test(a.spec.figure || "") && !/^sit/.test(actorAt(n, t).pose)) {   // someone sitting was put on a seat on purpose, close to the table and the others
            // a person is a circle on the floor (his blocks' width, not the box around them when turned)
            if (a.r == null) { const rot = a.group.rotation.y; a.group.rotation.y = 0; const lb = B(a.group); a.group.rotation.y = rot;
              a.r = lb ? Math.max(lb.max.x - lb.min.x, lb.max.z - lb.min.z) / 2 * 0.95 + 0.03 : 0.3; }
            const b = B(a.group); if (b) things.push({ n, b, person: true, x: a.group.position.x, z: a.group.position.z, r: a.r });
          }
          // a prop made of things standing apart (a flock) lists them as `pieces`: each is checked on its own
          for (const [n, p] of Object.entries(props)) if (p.group.parent === sc && p.group.visible) for (const o of (p.group.updateMatrixWorld(true), p.pieces || [p.group])) { const b = B(o); if (b) things.push({ n, b }); }
          (st.solids || []).forEach(([x, z, w, d, h], i) => things.push({ n: (st.solidNames || [])[i] || `furniture ${i + 1}`,
            b: new THREE.Box3(new THREE.Vector3(x - w / 2, 0, z - d / 2), new THREE.Vector3(x + w / 2, h, z + d / 2)).expandByScalar(-margin) }));
          for (let i = 0; i < things.length; i++) for (let j = i + 1; j < things.length; j++) {
            const A = things[i], C = things[j];
            if (!A.person && !C.person) continue;
            const key = [A.n, C.n].sort().join("|");
            if (touch.has(key) || found.has(key)) continue;
            const hitCircle = (P, Q) => {                                  // a person against a person, or against a box
              if (Q.person) return Math.hypot(P.x - Q.x, P.z - Q.z) < P.r + Q.r;
              if (P.b.min.y > Q.b.max.y || P.b.max.y < Q.b.min.y) return false;
              const cx = Math.max(Q.b.min.x, Math.min(P.x, Q.b.max.x)), cz = Math.max(Q.b.min.z, Math.min(P.z, Q.b.max.z));
              return Math.hypot(P.x - cx, P.z - cz) < P.r;
            };
            if (!(A.person ? hitCircle(A, C) : hitCircle(C, A))) continue;
            found.set(key, { t: Math.round(t * 10) / 10, a: A.n, b: C.n, place: place || "home" });
          }
        }
      }
      return [...found.values()];
    }

    return { THREE, burning, get scene() { return active; }, clouds, home: scene, away, camera, timeline: tl, update, state, target, anchor, speaker, cast, props, glowMats, images, collisions };
  }

  // ───────── 4. a stand-in person (until his <body>-poses.vox is loaded) ─────────
  // A plain grey mannequin built from voxels, the size of his characters, with his pose frames' names. His file swaps
  // whole frames (stand = 1, walk = 2 and 3 in turn, … point = 10); the stand-in eases between them instead.
  function standIn(THREE, scale, name) {
    const V = 0.062 * scale;
    const group = new THREE.Group();
    const body = new Vox(), lArm = new Vox(), rArm = new Vox(), head = new Vox(), lLeg = new Vox(), rLeg = new Vox();
    const grey = tint("#8c97a3", 0.06), dark = tint("#5d6670", 0.06), light = tint("#c5ccd4", 0.04);
    // feet at y=0; 28 voxels tall at scale 1 (about 1.74 m)
    lLeg.box(-3, -12, -1, -1, -1, 1, dark); rLeg.box(1, -12, -1, 3, -1, 1, dark);
    body.box(-3, 0, -2, 3, 9, 2, grey);
    body.box(-1, 10, -1, 1, 10, 1, light);
    head.box(-3, 0, -3, 3, 5, 3, light);
    head.set(-1, 3, 3, "#2a2f36"); head.set(1, 3, 3, "#2a2f36");
    lArm.box(-1, -10, -1, 0, 0, 0, grey); rArm.box(0, -10, -1, 1, 0, 0, grey);
    const hips = new THREE.Group(); group.add(hips);                 // everything above the legs hangs from the hips
    const part = (vx, parent, x, y) => { const g = new THREE.Group(); g.add(vx.mesh(THREE, V)); g.position.set(x * V, y * V, 0); parent.add(g); return g; };
    hips.position.y = 12 * V;
    const torso = new THREE.Group(); hips.add(torso);
    const bodyG = part(body, torso, 0, 0);
    const legL = part(lLeg, hips, 0, 0), legR = part(rLeg, hips, 0, 0);
    const armL = part(lArm, torso, -4, 9), armR = part(rArm, torso, 4, 9);
    const headG = part(head, torso, 0, 11);
    const headTop = new THREE.Object3D(); headTop.position.set(0, 7 * V, 0); headG.add(headTop);
    // each pose: [right arm x, right arm z], [left arm x, left arm z], lean forward, hips down (voxels), legs x
    const P = (idle) => ({
      stand: [[0, -0.06], [0, 0.06], 0, 0, 0],
      point: [[-1.0, 0.8], [0, 0.06], 0, 0, 0],
      wave: [[-2.6, 0.35 + Math.sin(idle * 7) * 0.35], [0, 0.06], 0, 0, 0],
      reach: [[-2.0, 0.1], [-0.3, 0.06], 0.12, 0, 0],
      peek: [[-2.5, 0.95], [0, 0.06], 0.28, 0, 0],
      hold: [[-1.25, 0.2], [-1.25, -0.2], 0, 0, 0],
      sit: [[-0.6, -0.1], [-0.6, 0.1], 0, 10.5, -Math.PI / 2],
      kneel: [[-0.25, -0.06], [-0.25, 0.06], 0, 5.5, 1.15],
    });
    function pose(name, k, walk, idle, prev) {
      const all = P(idle), A = all[prev] || all.stand, B = all[name] || all.stand, e = smooth(k);
      const L = (i, j) => lerp(j == null ? A[i] : A[i][j], j == null ? B[i] : B[i][j], e);
      const breathe = Math.sin(idle * 1.9 + scale * 3) * 0.012;
      bodyG.scale.y = 1 + breathe;
      armR.rotation.x = L(0, 0); armR.rotation.z = L(0, 1);
      armL.rotation.x = L(1, 0); armL.rotation.z = L(1, 1);
      torso.rotation.x = L(2);
      hips.position.y = (12 - L(3)) * V;
      legL.rotation.x = legR.rotation.x = L(4);
      if (name === "kneel") legR.rotation.x = lerp(A[4], 0.25, e);         // one knee up
      if (walk) {                                                        // frames 2 and 3, in turn
        const s = Math.sin(walk.phase) * 0.5;
        legL.rotation.x = s; legR.rotation.x = -s;
        armL.rotation.x = -s * 0.9; if (name === "stand") armR.rotation.x = s * 0.9;
      }
    }
    return { group, pose, head: headTop, standIn: true, label: name };
  }

  // ───────── 4b. his own character, from one of his idle .vox files (until his <body>-poses.vox has every pose) ─────────
  // `cells`: his idle's frames, each [[x, y, z, "#color"]] (y up, centered, standing on y = 0, facing +z), already in
  // the lesson's look. It plays its two idle frames; walking bobs it along. His other poses come with his poses file.
  function dressed(THREE, scene, name) { const o = root.LessonCore.DRESS?.[name]; if (o && !scene.userData.dressed) { scene.userData.dressed = true; root.LessonCore.voxels.dress(THREE, scene, o); } }
  // NO TWO FACES TIE. Two blocks that overlap often have faces in exactly the same plane (the bars of a window, books on a shelf),
  // and then the screen can't decide which is in front: they flicker as the camera drifts, which no still picture shows (his note,
  // Dec 27, 2026). So once a scene is built, each pair like that is found, and one of the two
  // comes first, always the same one. Only those: growing every block made hairlines between neighbors. It happens once and costs no frame.
  // A piece by itself doesn't grow at all: it is only drawn as a hair nearer (`ahead`), since the side of even a tiny step catches the
  // light now and then. A block in a row of many can't be told apart that way, so it grows, by less than a sheet of paper.
  const HAIR = 0.00013, untied = new WeakSet();
  function ahead(o, n) {
    if (Object.prototype.hasOwnProperty.call(o, "onBeforeRender")) return;
    o.onBeforeRender = (r, s, c, g, m) => { m.polygonOffset = true; m.polygonOffsetFactor = -0.02 * n; m.polygonOffsetUnits = -2 * n; };   // the material may be shared, so it is put back right after
    o.onAfterRender = (r, s, c, g, m) => { m.polygonOffset = false; m.polygonOffsetUnits = 0; };
  }
  function untie(THREE, scene) {
    const M = new THREE.Matrix4(), W = new THREE.Matrix4(), I = new THREE.Matrix4(), c = new THREE.Vector3(), X = [0, 1, 2].map(() => new THREE.Vector3()), size = new THREE.Vector3(), mid = new THREE.Vector3(), col = new THREE.Color(), rooms = new Map();
    const straight = (m) => { const e = m.elements; for (let k = 0; k < 3; k++) { const q = [e[k * 4], e[k * 4 + 1], e[k * 4 + 2]].map(Math.abs).sort((x, y) => x - y); if (q[1] > q[2] * 1e-4) return false; } return true; };
    scene.updateMatrixWorld(true);
    scene.traverse((o) => {
      const g = o.geometry, m = [].concat(o.material)[0];
      if (!o.isMesh || untied.has(o) || g?.type !== "BoxGeometry" || !m || m.isShaderMaterial || m.transparent || m.polygonOffset || o.children.length) return; untied.add(o);
      if (!g.boundingBox) g.computeBoundingBox(); g.boundingBox.getSize(size); g.boundingBox.getCenter(mid);
      const n = o.isInstancedMesh ? o.count : 1; if (n > 4000) return;                            // small blocks on one grid: they only touch
      const here = straight(o.matrixWorld) || o.isInstancedMesh ? null : o.parent, room = rooms.get(here) || rooms.set(here, []).get(here); W.copy(here ? o.matrix : o.matrixWorld);   // a turned group is looked at in its own directions
      for (let i = 0; i < n; i++) {
        M.copy(W); if (o.isInstancedMesh) { o.getMatrixAt(i, I); M.multiply(I); } if (!straight(M)) continue;
        c.copy(mid).applyMatrix4(M); M.extractBasis(...X); const h = [0, 0, 0]; X.forEach((v, k) => { const l = size.getComponent(k) / 2; h[0] += Math.abs(v.x) * l; h[1] += Math.abs(v.y) * l; h[2] += Math.abs(v.z) * l; });
        if (o.isInstancedMesh && o.instanceColor) o.getColorAt(i, col); else if (m.color) col.copy(m.color);
        room.push({ o, i, a: [c.x - h[0], c.y - h[1], c.z - h[2]], b: [c.x + h[0], c.y + h[1], c.z + h[2]], col: col.getHex(), m, up: 0 });
      }
    });
    let ties = 0;
    // pieces made of small blocks share one grid, so where two of them run through each other whole faces tie: each such piece gets its own place in the row
    const big = []; scene.traverse((o) => { const g = o.geometry, m = [].concat(o.material)[0]; if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || untied.has(o) || g?.type !== "BufferGeometry" || !m || m.isShaderMaterial || m.transparent || m.polygonOffset) return; untied.add(o); if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox.clone().applyMatrix4(o.matrixWorld); if (b.max.y - b.min.y > 0.07) big.push({ o, b, up: 0 }); });   // (flat things on a floor have their own heights already)
    big.forEach((q, n) => { const taken = new Set(); for (let i = 0; i < n; i++) if (big[i].b.intersectsBox(q.b)) taken.add(big[i].up); while (taken.has(q.up) && q.up < 6) q.up++; if (q.up) { ahead(q.o, q.up); ties++; } });
    for (const room of rooms.values()) {
      const planes = new Map();
      room.forEach((q, n) => { for (let k = 0; k < 6; k++) { const v = Math.round((k < 3 ? q.a[k] : q.b[k - 3]) * 5000) * 6 + k, l = planes.get(v); if (l) l.push(n); else planes.set(v, [n]); } });
      const foes = new Map(), add = (x, y) => { (foes.get(x) || foes.set(x, new Set()).get(x)).add(y); };
      for (const [key, l] of planes) if (l.length > 1) {
        const k = (((key % 6) + 6) % 6) % 3, u = (k + 1) % 3, w = (k + 2) % 3; l.sort((x, y) => room[x].a[u] - room[y].a[u]);
        for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const p = room[l[i]], q = room[l[j]]; if (q.a[u] > p.b[u] - 0.002) break;
          if ((p.col !== q.col || p.m !== q.m) && Math.min(p.b[u], q.b[u]) - q.a[u] > 0.002 && Math.min(p.b[w], q.b[w]) - Math.max(p.a[w], q.a[w]) > 0.002) add(Math.max(l[i], l[j]), Math.min(l[i], l[j])); }
      }
      for (const n of [...foes.keys()].sort((x, y) => x - y)) {
        const q = room[n], taken = new Set([...foes.get(n)].map((f) => room[f].up)); while (taken.has(q.up)) q.up++; if (!q.up) continue; ties++;
        const { o, i } = q; o.geometry.boundingBox.getSize(size); const grow = (len) => (len > 1e-3 ? 1 + 2 * HAIR * Math.min(q.up, 5) / len : 1);
        if (o.isInstancedMesh) { o.getMatrixAt(i, I); I.extractBasis(...X); c.setFromMatrixPosition(I); X.forEach((v, k) => v.multiplyScalar(grow(v.length() * size.getComponent(k)))); I.makeBasis(...X).setPosition(c); o.setMatrixAt(i, I); o.instanceMatrix.needsUpdate = true; }
        else ahead(o, q.up);
      }
    }
    return ties;
  }
  const FIG_V = 0.15;                                                   // one of his voxels: a grown-up (8 tall) is 1.2 high
  // His models are 8 blocks tall; one made at double detail (16 tall, like Mary holding Jesus) is drawn at half the
  // block size, so everyone stands the same height. `poses` ({ walk, kneel }: his walk and kneel models' frames) are
  // shown while walking and for the kneel/pray pose.
  // `glow: "#ffe7a8"` on a cast member: their whole body gives off that light (the Child in the manger)
  // `glow: <color>` on a cast entry: the figure shines and lights what is near. `glowAmount` (default 0.3) is how
  // strongly its own colors wash toward the glow: keep it near 0.12 for a grown figure so the face stays readable.
  function glowFigure(THREE, fig, color, amt = 0.3) {
    if (!color) return;
    fig.group.traverse((o) => { if (o.isMesh && o.material?.emissive) { o.material.emissive = new THREE.Color(color); o.material.emissiveIntensity = amt; } });
    const l = new THREE.PointLight(color, 0.9, 1.6, 2); l.position.y = 0.25; fig.group.add(l);
  }

  /** The color of a head cloth held by a cord (a shepherd's): cloth on top, a row of cord under it. Null for anything else. */
  function cordCloth(cells, big = 1) {
    const low = (c) => String(c[3]).toLowerCase().slice(0, 7), top = Math.max(...cells.map((c) => c[1])), row = (k) => cells.filter((c) => c[1] === top - k * big).map(low);
    const a = row(0), b = row(1), cloth = a[0], cord = b[0];
    return a.length > 3 && a.every((c) => c === cloth) && b.filter((c) => c === cord).length > 6 && cord !== cloth && !b.includes(cloth) && row(2).includes(cloth) ? cloth : null;
  }
  /** The head of one frame: { head, body, neck, mid } (cells; the neck's height and the head's middle front to back), or
   *  null when his eyes can't be told apart (no eye color given, or it is used for much more than two eyes). */
  /** What hangs from the head below the neck: the two locks before the shoulders, long hair or a veil down the back. It turns with the
   *  head as one piece (his pick on the hair and veil page, Dec 25: the ends stayed on the body while the head turned). A block belongs
   *  only when it has the color of the head right above it, so a sleeve held in front or a cape stays on the body. A gold hem right
   *  under a lock goes with it (the Virgin Mary's veil: his note, Dec 26). */
  /** One number for a place (whole or half steps): much quicker to look up than "x,y,z" (building people was half of a slow start on his TV). */
  const placeKey = (x, y, z) => ((x + 2048) * 8192 + (y + 2048) * 2) * 8192 + (z + 2048) * 2;
  function hanging(head, body, neck, big, eyeCells, skinCols) {
    const low = (c) => String(c[3]).toLowerCase(), key = placeKey, ex = eyeCells.map((c) => c[0]), cx = (Math.min(...ex) + Math.max(...ex)) / 2, front = Math.max(...eyeCells.map((c) => c[2]));
    const no = new Set([...skinCols, low(eyeCells[0]), HALO]), hair = (c) => !no.has(low(c)) && !shineOf(c);
    const hem = (c) => low(c) === HALO, may = new Map(body.filter((c) => (hair(c) || hem(c)) && c[1] <= neck && c[1] > neck - 2 * big && ((c[2] > front - 0.1 && c[2] < front + 0.9 * big && Math.abs(c[0] - cx) > 1.6 * big && Math.abs(c[0] - cx) < 3.6 * big) || c[2] <= front - 2.9 * big)).map((c) => [key(c[0], c[1], c[2]), c]));
    const got = new Set(), todo = head.filter(hair);
    while (todo.length) { const c = todo.pop(); for (const [a, b, d] of [[1, 0, 0], [-1, 0, 0], [0, -1, 0], [0, 0, -1], [0, 0, 1], [0, -1, -1], [1, -1, 0], [-1, -1, 0]]) { const n = may.get(key(c[0] + a, c[1] + b, c[2] + d)); if (!n || got.has(n)) continue; if (low(n) === low(c)) { got.add(n); todo.push(n); } else if (hem(n) && a === 0 && b === -1 && d === 0) for (let m = n; m && hem(m); m = may.get(key(m[0], m[1] - 1, m[2]))) got.add(m); } }
    return got;
  }
  // gray strands in dark hair or a dark beard (host-dad, host-mom), and his beard itself (#2c292b): they go with the hair. A gray spot under his chin stayed
  // on the hoodie while the head bobbed (his note, Dec 26). Only these grays, so nobody's gray shirt is taken for hair.
  const STRANDS = new Set(["#75716f", "#4e4b4a", "#8f8b8c", "#5f5b5d", "#2c292b"]);
  function splitHead(cells, eyes, big = 1, hair = null) {
    const e = String(eyes || "").toLowerCase(); if (!e) return null;
    const topAll = Math.max(...cells.map((c) => c[1]));
    const eyeCells = cells.filter((c) => String(c[3]).toLowerCase() === e && c[1] > topAll - 7 * big);
    if (!eyeCells.length || eyeCells.length > 4 * big * big) return null;
    const top = Math.max(...eyeCells.map((c) => c[1])) + 2 * big, neck = top - 3.5 * big, key = (c) => placeKey(c[0], c[1], c[2]);
    // a beard hangs a row below the chin: it goes with the head (his note on Jesse), so it never stays behind on the shirt
    const h = String(hair || "").toLowerCase(), isBeard = (c) => oldBeard?.has(c) || (h && c[1] > neck - big && c[1] <= neck && (String(c[3]).toLowerCase().slice(0, 7) === h || STRANDS.has(String(c[3]).toLowerCase().slice(0, 7))));
    // An old man's white or gray beard is painted its own color, so the hair color misses it (Peter's stayed on his shirt
    // while his face turned; his note, Dec 21): blocks of one gray right under the chin, a color the body hardly has anywhere else.
    const exs = eyeCells.map((c) => c[0]), mx = (Math.min(...exs) + Math.max(...exs)) / 2, face = Math.max(...eyeCells.map((c) => c[2]));
    const low7 = (c) => String(c[3]).toLowerCase().slice(0, 7), underChin = (c) => c[1] > neck - big && c[1] <= neck && Math.abs(c[0] - mx) < 1.6 * big;
    const isGray = (g) => /^#[0-9a-f]{6}$/.test(g) && ((v) => Math.max(...v) - Math.min(...v) < 34 && Math.min(...v) > 90 && Math.min(...v) < 228)([1, 3, 5].map((k) => parseInt(g.slice(k, k + 2), 16)));
    const chin = cells.filter((c) => underChin(c) && c[2] > face - 0.1 && isGray(low7(c))), g = chin.length && low7(chin[0]);
    const inBeard = (c) => underChin(c) && c[2] > face - 1.1 * big && low7(c) === g;   // (Saint Nicholas has a block of it behind)
    // two are enough (a thinking hand covers the third), and a little trim of the same white on a robe is allowed
    const oldBeard = chin.length >= 2 * big && chin.every((c) => low7(c) === g) && cells.filter((c) => c[1] <= neck && !inBeard(c) && low7(c) === g).length < 3 * big * big ? new Set(cells.filter(inBeard)) : null;
    // a corded head cloth is one piece: what falls on the shoulders and back goes with the head, never on its own
    // (the shepherd's hem wiggled loose from the rest; his note, Dec 21)
    const cloth = cordCloth(cells, big), isHem = (c) => cloth && c[1] <= neck && c[1] > neck - 3 * big && String(c[3]).toLowerCase().slice(0, 7) === cloth;
    const above = new Map(cells.filter((c) => c[1] > neck || isBeard(c) || isHem(c)).map((c) => [key(c), c])), inHead = new Set(), todo = eyeCells.filter((c) => above.has(key(c)));
    while (todo.length) {
      const c = todo.pop(), k = key(c), [x, y, z] = c; if (inHead.has(k)) continue; inHead.add(k);
      for (const [dx, dy, dz] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) { const n = placeKey(x + dx, y + dy, z + dz); if (above.has(n) && !inHead.has(n)) todo.push(above.get(n)); }
    }
    // A raised hand, or a staff, lily, candle or wing, that touches the hair is joined to the head too, but it stays with
    // the body: Jesus' blessing hand turned with his head on one idle frame and not on the other (his note, Dec 21). His
    // heads are 5 wide, so out past that (or in front of the face, below the eyes; a red nose in the middle is his) skin is a hand, and a color the head
    // has nowhere else that stands on something of the body (Gabriel's lily: with a lock of hair between) is a held thing. What joins them goes along, never the
    // head's own colors (hair, a veil, a hat, a halo).
    const low = (c) => String(c[3]).toLowerCase(), at = new Map(cells.map((c) => [key(c), c])), cell = (k) => at.get(k);
    const ex = eyeCells.map((c) => c[0]), cx = (Math.min(...ex) + Math.max(...ex)) / 2, eyeLow = Math.min(...eyeCells.map((c) => c[1])), front = Math.max(...eyeCells.map((c) => c[2]));
    const beside = (c) => Math.abs(c[0] - cx) > 2.5 * big, outside = (c) => beside(c) || c[2] > front + 0.1;
    const under = (c) => placeKey(c[0], c[1] - 1, c[2]);
    const skin = new Set(eyeCells.map((c) => cell(under(c))).filter((c) => c && c[2] > front - 0.1 && low(c) !== e && low(c) !== h).map(low));
    const own = new Set([h, "#ffd75e", ...[...inHead].map(cell).filter((c) => !outside(c) && c[2] > front - 3.5 * big && !skin.has(low(c))).map(low)]);
    const around = (c) => { const r = []; for (let dx = -1; dx < 2; dx++) for (let dy = -1; dy < 2; dy++) for (let dz = -1; dz < 2; dz++) { const n = cell(placeKey(c[0] + dx, c[1] + dy, c[2] + dz)); if (n && n !== c && outside(n)) r.push(n); } return r; };
    const onBody = (c) => { let u = cell(under(c)); for (let i = 0; i < 2 * big && u && own.has(low(u)); i++) u = cell(under(u)); return (u && !inHead.has(key(u)) && !own.has(low(u))) || around(c).some((n) => skin.has(low(n)) && !inHead.has(key(n))); };
    const held = [...inHead].map(cell).filter((c) => outside(c) && (skin.has(low(c)) ? beside(c) || c[1] < eyeLow : !own.has(low(c)) && ((!beside(c) && c[1] < eyeLow && Math.abs(c[0] - cx) > 0.6 * big) || onBody(c))));
    while (held.length) { const c = held.pop(); if (inHead.delete(key(c))) held.push(...around(c).filter((n) => inHead.has(key(n)) && !own.has(low(n)))); }
    let head = cells.filter((c) => inHead.has(key(c))), body = cells.filter((c) => !inHead.has(key(c)));
    if (!head.length || !body.length) return null;
    // a monk's hood lies on his shoulders: it touches his hair behind the neck but is not on his head, so it stays with the body
    const onHead = new Set(head.filter((c) => c[1] > neck + big || c[2] > face - 0.1).map(low)), hood = new Set(head.filter((c) => c[1] <= neck + big && c[2] < face - big && !onHead.has(low(c)) && !skin.has(low(c)) && low(c) !== h && !cloth && !isBeard(c)));
    if (hood.size > 2 * big) { head = head.filter((c) => !hood.has(c)); body = [...body, ...hood]; }
    const hang = hanging(head, body, neck, big, eyeCells, skin); if (hang.size) { head = [...head, ...hang]; body = body.filter((c) => !hang.has(c)); }
    const hangCols = new Set([...hang].map(low));
    const zs = head.filter((c) => c[1] > neck).map((c) => c[2]), mid = (Math.min(...zs) + Math.max(...zs)) / 2, beard = head.filter(isBeard);
    // a bearded head lifts a little as it bows (`lift`: how far its beard sticks out in front of the neck), so the beard
    // slides over the shirt instead of into it (his note, Dec 19)
    return { head, body, neck, mid, cloth, hangCols, hung: hang.size, lift: beard.length ? Math.max(...beard.map((c) => c[2])) + 0.5 - mid : 0, wide: beard.length ? Math.max(...beard.map((c) => c[0])) - Math.min(...beard.map((c) => c[0])) + 1 : 0 };
  }

  // ANGELS ALWAYS LOOK THE SAME (his note, Dec 20, 2026; the Jesse Tree's look, hub/public/js/jesse-play.js `finishOf`):
  // a little see-through with a soft warm glow, and a glowing halo. Any cast member whose figure is an angel gets it
  // (angel, gabriel, michael, raphael, seraph, cherub); `angel: true` / `angel: false` on a cast entry overrides.
  const isAngel = (c) => c.angel ?? /(^|-)(angel|gabriel|michael|raphael|seraph|cherub)/.test(String(c.figure || ""));
  const angelMat = (THREE) => new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.82, emissive: new THREE.Color("#fff1c8"), emissiveIntensity: 0.14 });   // gentler than the Jesse Tree (0.4): lesson rooms are bright, and 0.4 washed the faces out
  // Drawn first and writing only depth, so the see-through body shows what is behind the angel and never its own insides.
  const angelDepth = (THREE, of) => {
    const d = new THREE.InstancedMesh(of.geometry, new THREE.MeshBasicMaterial({ colorWrite: false }), of.count);
    d.instanceMatrix = of.instanceMatrix; d.renderOrder = 1; d.userData.ignoreBounds = true; return d;
  };
  // STANDING STILL (his picks on the try-out pages, Dec 21, 2026; docs/3d-tricks.md). Four standing poses made from his
  // stand frame the way the sign of the cross is: only the arms move, the same sleeve and hand colors. Cues: `dad: pockets`,
  // `hands-back`, `arms-crossed`, `think`. Each arm: [dx from his middle, dy from the shoulder row, plane, kind]; `both`
  // is his right arm, mirrored for the left. Plane 0 is the body's, 1 the face's (just in front of the chest), -1 behind
  // the back. Kind: s sleeve, h hand. `3`: grown-ups (sleeve, sleeve, hand); `2`: children (sleeve, hand).
  // No hand on hip (he said no), and never a hand on the face: skin on skin disappears, so the thinking hand sits under the chin.
  const FLAMES = new Set(["ffb347", "ff9a2a", "ffb03a", "ffcf6a"]);        // the flame colors of candles made of voxels (lightCandles)
  const MADE = {
    pockets: { trousers: true, 3: { both: [[-2, 0, 0, "s"], [-2, -1, 0, "s"]] }, 2: { both: [[-2, 0, 0, "s"]] } },   // the hands are in the trousers: not in a dress
    "hands-back": { 3: { both: [[-2, 0, 0, "s"], [-2, -1, -1, "s"], [-1, -2, -1, "h"]] }, 2: { both: [[-2, 0, 0, "s"], [-1, -1, -1, "h"]] } },
    "arms-crossed": { 3: { R: [[-2, 0, 0, "s"], [-2, -1, 0, "s"], [-1, -1, 1, "h"]], L: [[2, 0, 0, "s"], [2, -1, 0, "s"], [1, -1, 1, "s"], [0, -1, 1, "s"]] },
      2: { R: [[-2, 0, 0, "s"], [-1, 0, 1, "h"]], L: [[2, 0, 0, "s"], [1, 0, 1, "s"], [0, 0, 1, "s"]] } },
    think: { 3: { R: [[-2, 0, 0, "s"], [-1, -1, 1, "s"], [-1, 0, 1, "h"]], L: [[2, 0, 0, "s"], [1, -1, 1, "s"], [0, -1, 1, "h"]] }, 2: { R: [[-2, 0, 0, "s"], [-1, 0, 1, "h"]] } },
    // standing with his hands together, as his `mary-pray` has them (`pray` alone is the kneeling one); no beard in the way
    "pray-standing": { 3: { R: [[-2, 0, 0, "s"], [-1, 0, 1, "s"], [0, 0, 2, "h"]], L: [[2, 0, 0, "s"], [1, 0, 1, "s"]] }, 2: { R: [[-2, 0, 0, "s"], [-1, 0, 1, "s"], [0, 0, 2, "h"]], L: [[2, 0, 0, "s"], [1, 0, 1, "s"]] } },
    // both hands out in front, holding something up between them (`holds: { bread: jesus }`)
    "hold-out": { 3: { both: [[-2, 0, 0, "s"], [-2, 0, 1, "s"], [-2, 0, 2, "h"]] }, 2: { both: [[-2, 0, 0, "s"], [-2, 0, 1, "s"], [-2, 0, 2, "h"]] } },
    // one arm up at his side, holding a pole or a torch clear of his face; the other arm stays down (his note, Dec 27). -left: his other arm
    "hold-side": { 3: { R: [[-2, 0, 0, "s"], [-3, 0, 1, "s"], [-3, 0, 2, "h"]] }, 2: { R: [[-2, 0, 0, "s"], [-3, 0, 1, "h"]] } },
    "hold-side-left": { 3: { L: [[2, 0, 0, "s"], [3, 0, 1, "s"], [3, 0, 2, "h"]] }, 2: { L: [[2, 0, 0, "s"], [3, 0, 1, "h"]] } },
    // the same one row lower, for a woman whose hair or veil hangs in front of her shoulders (`hold-out` is refused there)
    "hold-low": { 3: { both: [[-2, 0, 0, "s"], [-2, -1, 0, "s"], [-2, -1, 1, "s"], [-2, -1, 2, "h"]] }, 2: { both: [[-2, 0, 0, "s"], [-2, -1, 0, "s"], [-2, -1, 1, "h"]] } },
    // the same, lifted high for everyone to see (the priest with the Host, then the chalice). From `hold-out` to `hold-high` and back the hands go up and down smoothly
    "hold-high": { 3: { both: [[-2, 0, 0, "s"], [-2, 0, 1, "s"], [-2, 1, 2, "s"], [-2, 2, 2, "h"]] } },
    // both arms up at his sides: somebody who takes a crown off (`crown:`), or who is amazed (`pose: hands-up, eyes: wide`; his note, Dec 25). His rule (Dec 25): a limb never gets longer than its own blocks
    "hands-up": { 3: { both: [[-2, 0, 0, "s"], [-3, 0, 0, "s"], [-3, 1, 0, "h"]] } },
  };
  const HANDS_AT = { "hold-out": 3, "hold-low": 4, "hold-high": 0, "hold-side": 3, "hold-side-left": 3 };      // rows under his eyes: where the held thing's hands are

  // A beard covers the place under the chin (the pose was refused, so a bearded man just stood): his hand is on the beard.
  const BEARD_THINK = { R: [[-2, 0, 0, "s"], [-1, -1, 1, "s"], [-1, 0, 2, "h"]], L: [[2, 0, 0, "s"], [1, -1, 1, "s"], [0, -1, 1, "h"]] };
  // The same for hands joined in prayer: a bearded man's sleeves come in under his beard, his hands just in front (his note, Dec 21).
  const BEARD_PRAY = { R: [[-2, 0, 0, "s"], [-1, -1, 1, "s"], [0, -1, 2, "h"]], L: [[2, 0, 0, "s"], [1, -1, 1, "s"]] };
  const BEARDED = { think: BEARD_THINK, "pray-standing": BEARD_PRAY, "hands-up": { both: [[-2, 0, 0, "s"], [-3, 0, 0, "s"], [-4, 1, 0, "h"]] } };   // hands-up: past long hair
  const UP_FRONT = { both: [[-2, 0, 0, "s"], [-3, 0, 1, "s"], [-3, 1, 1, "h"]] };
  // A child's idle frame has only the hand left of his arm: the same pose one row lower, its sleeve color from the stand frame.
  const CHILD_IDLE = { pockets: MADE.pockets[2], "hands-back": { both: [[-2, 0, 0, "s"], [-1, 0, -1, "h"]] }, "arms-crossed": MADE["arms-crossed"][2], think: MADE.think[2] };
  const THINK_HEAD = [-0.1, 0.3];                                       // thinking: the head tips up and turns a little
  /** His stand frame in a made pose, or null when this body can't do it (no plain arms, a dress for pockets, something in the way). */
  function madeFrame(cells, id, eyes, stand = null, use = null) {
    const P = MADE[id], e = String(eyes || "").toLowerCase(), low = (c) => String(c[3]).toLowerCase(), key = (x, y, z) => `${x},${y},${z}`;
    const eyeC = e ? cells.filter((c) => low(c) === e) : [];
    if (!P || !eyeC.length || eyeC.length > 4) return null;
    const ex = eyeC.map((c) => c[0]), cX = (Math.min(...ex) + Math.max(...ex)) / 2, sh = Math.max(...eyeC.map((c) => c[1])) - 2, zb = Math.max(...eyeC.map((c) => c[2])) - 1;
    const M = new Map(cells.map((c) => [key(c[0], c[1], c[2]), c])), arms = {};
    for (const s of [-1, 1]) { const a = []; for (let i = 0; i < 3 && M.get(key(cX + 2 * s, sh - i, zb)); i++) a.push(M.get(key(cX + 2 * s, sh - i, zb))); arms[s] = a; }
    const n = arms[-1].length; if (use && n < 2) return null;              // those are grown-up arms
    if (n === 1 && arms[1].length === 1 && stand) {                      // a child's idle frame: the sleeve is one above the hand in his stand frame
      const S = new Map(stand.map((c) => [key(c[0], c[1], c[2]), c]));
      for (const s of [-1, 1]) { const hand = arms[s][0], up = S.get(key(hand[0], hand[1] + 1, hand[2])), was = S.get(key(...hand)); if (!up || !was || low(was) !== low(hand)) return null; arms[s] = [up, hand]; }
    }
    const spec = use || (n === 1 ? CHILD_IDLE[id] : P[n]), last = arms[-1].length - 1;
    if (last < 1 || arms[1].length !== last + 1 || low(arms[-1][0]) === low(arms[-1][last]) || Math.max(...ex) - Math.min(...ex) !== 2 || !spec) return null;
    if (P.trousers && M.has(key(cX, Math.min(...cells.map((c) => c[1])), zb))) return null;
    const sides = spec.both ? [[-1, spec.both], [1, spec.both.map(([dx, ...r]) => [-dx, ...r])]] : [[-1, spec.R], [1, spec.L]].filter((x) => x[1]);
    for (const [s] of sides) for (const c of arms[s]) M.delete(key(c[0], c[1], c[2]));
    // the sleeve is the robe's color, the one right above his hand: the gold trim on the Mass priest's shoulder, seen on one
    // frame only, made his arms blink green and gold (his note, Dec 23). A bare forearm keeps the sleeve above it.
    const sleeve = {}; for (const s of [-1, 1]) sleeve[s] = last === 2 && low(arms[s][1]) !== low(arms[s][2]) ? arms[s][1] : arms[s][0];
    // his idle frame may have lost that row (the head dips onto it) and keep only the shoulder: then the sleeve is the one of his stand frame, or a bishop's arms blink gold and red (his note, Dec 24)
    if (last === 1 && stand && n === 2) { const E = stand.filter((c) => low(c) === e), y = Math.max(...E.map((c) => c[1])) - 2, S = new Map(stand.map((c) => [key(c[0], c[1], c[2]), c]));
      for (const s of [-1, 1]) { const a = [0, 1, 2].map((i) => S.get(key(cX + 2 * s, y - i, zb))); if (a.every(Boolean) && low(a[1]) !== low(a[2])) sleeve[s] = a[1]; } }
    for (const [s, pts] of sides) for (const [dx, dy, pl, kind] of pts) {
      const x = cX + dx, y = sh + dy, z = zb + pl, k = key(x, y, z);
      if (M.has(k)) return null;
      M.set(k, [x, y, z, ...(kind === "h" ? arms[s][last] : sleeve[s]).slice(3)]);
    }
    return [...M.values()];
  }
  // His fidgets, at the strength he set on the page (0.4): small on purpose, so nobody pulls the eye from the story.
  const BREATH = 0.024, BREATH_DEEP = 0.028, LEAN = 0.018, HAIR_AMT = 0.4, HAIR_BOUNCE = 0.4;   // the bounce again less than half ("less prominent", his note on the Advent lesson: it pulses with every bob)
  /** What each hair voxel of a head may do (hair = the look's hair color, joined to the head's hair): m = how loose
   *  (0 on the scalp; 1 to 3 down a lock or the tail), n = the way out from the head, up = a scalp voxel with nothing
   *  on top (it may grow a little). A beard (hair right under skin) never moves. */
  function hairPlan(split, hairCol, big, eyeCol) {
    let hc = String(hairCol || "").toLowerCase(); const low = (c) => String(c[3]).toLowerCase().slice(0, 7), key = placeKey;
    // A veil, a head cloth or painted grey hair is not the look's hair color, so nothing on that head moved (Mary,
    // grandma, grandpa: his note, Dec 21, 2026). Then the cover is what the top of the head is made of, unless that
    // is skin (a bald head) or gold (a crown).
    // Hair color only in a beard, under a cloth that hangs past the eyes: the cloth is what moves (a hat stays still).
    const eyeY = Math.max(...split.head.filter((c) => low(c) === String(eyeCol || "").toLowerCase()).map((c) => c[1]));
    const beardOnly = hc && split.head.some((c) => low(c) === hc) && !split.head.some((c) => low(c) === hc && c[1] >= eyeY);
    if (!hc || beardOnly || !split.head.some((c) => low(c) === hc)) {
      const top = Math.max(...split.head.map((c) => c[1])), n = {}, ec = String(eyeCol || "").toLowerCase();
      for (const c of split.head) if (c[1] === top) n[low(c)] = (n[low(c)] || 0) + 1;
      let cover = Object.keys(n).sort((p, q) => n[q] - n[p])[0] || ""; const skin = new Set();
      // a gold crown on a veil: the veil under it is what moves, or its ends stay behind when she turns her head (Olga: his note, Dec 24)
      if (cover === "#e9ba42") { const m = {}; for (const c of split.head) if (c[1] < top && c[1] > eyeY && !shineOf(low(c))) m[low(c)] = (m[low(c)] || 0) + 1; const v = Object.keys(m).sort((p, q) => m[q] - m[p])[0]; if (v && split.head.some((c) => low(c) === v && c[1] < eyeY)) cover = v; }
      for (const e of split.head) if (low(e) === ec) for (const c of split.head) if (c[1] === e[1] - 1 && c[0] === e[0] && c[2] === e[2]) skin.add(low(c));
      const r = parseInt(cover.slice(1, 3), 16), g = parseInt(cover.slice(3, 5), 16), bl = parseInt(cover.slice(5, 7), 16);
      const none = skin.has(cover) || cover === ec || !!shineOf(cover) || (r > 180 && g > 130 && bl < 110);
      if (!beardOnly) hc = none ? "" : cover;
      else if (!none && split.head.some((c) => low(c) === cover && c[1] < eyeY)) hc = cover;
    }
    if (split.cloth) return [];                                        // the cord holds it: it only bobs with him
    const HC = new Set([hc, ...(split.hangCols || [])]); HC.delete(""); if (hc) for (const s of STRANDS) HC.add(s); const isHair = (c) => HC.has(low(c));
    const headHair = split.head.filter(isHair), solid = split.head.filter((c) => !isHair(c));
    if (!headHair.length || !solid.length) return [];
    const SIDES = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], S = new Set(solid.map((c) => key(c[0], c[1], c[2])));
    const H = new Map(), may = new Map(split.body.map((c, j) => [key(c[0], c[1], c[2]), [c, j]]).filter(([, v]) => (low(v[0]) === hc || (hc && STRANDS.has(low(v[0])))) && v[0][1] > split.neck - 2 * big));
    split.head.forEach((c, j) => { if (isHair(c)) H.set(key(c[0], c[1], c[2]), { c, j, head: true }); });
    const grow = [...H.values()];
    while (grow.length) { const { c } = grow.pop(); for (const [a, b, d] of SIDES) { const k = key(c[0] + a, c[1] + b, c[2] + d); if (may.has(k) && !H.has(k)) { const [bc, j] = may.get(k), e = { c: bc, j, head: false }; H.set(k, e); grow.push(e); } } }
    const depth = new Map(), todo = [];
    for (const [k, e] of H) if (SIDES.some(([a, b, d]) => S.has(key(e.c[0] + a, e.c[1] + b, e.c[2] + d)))) { depth.set(k, 0); todo.push(e); }
    while (todo.length) { const e = todo.shift(), d0 = depth.get(key(e.c[0], e.c[1], e.c[2])); for (const [a, b, d] of SIDES) { const k = key(e.c[0] + a, e.c[1] + b, e.c[2] + d); if (H.has(k) && !depth.has(k)) { depth.set(k, d0 + 1); todo.push(H.get(k)); } } }
    const bottom = Math.min(...solid.map((c) => c[1])), xs = solid.map((c) => c[0]), cx = (Math.min(...xs) + Math.max(...xs)) / 2;
    return [...H.values()].map(({ c, j, head }) => {
      const [x, y, z] = c, beard = S.has(key(x, y + 1, z));
      const m = beard ? 0 : Math.min(3, Math.max(0, (depth.get(key(x, y, z)) ?? 2) - 1) + (y < bottom ? 1 : 0));
      const len = Math.hypot(x - cx, z - split.mid), n = len < 0.01 ? [0, -1] : [(x - cx) / len, (z - split.mid) / len];
      return { j, head, x, y, z, m, n, up: !m && head && !beard && !S.has(key(x, y + 1, z)) && !H.has(key(x, y + 1, z)) };
    });
  }
  /** Blocks as one skin: only the outside faces, and neighbors share their corners. A see-through halo shows no walls between
   *  its blocks, and hair that moves bends instead of coming apart (his notes, Dec 21, 2026). cells: [x, y, z, color].
   *  corners[i] = { x, y, z, of: the cells touching it }; at[v] = the corner of vertex v. */
  function skinOf(THREE, cells, V) {
    const key = placeKey, has = new Set(cells.map((c) => key(c[0], c[1], c[2]))), corners = [], byKey = new Map(), at = [], nor = [], color = [], index = [], col = new THREE.Color();
    const corner = (x, y, z) => { const k = key(x, y, z); if (!byKey.has(k)) { byKey.set(k, corners.length); corners.push({ x, y, z, of: [] }); } return byKey.get(k); };
    const FACES = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
    cells.forEach(([x, y, z, c], j) => {
      for (const a of [-0.5, 0.5]) for (const b of [-0.5, 0.5]) for (const d of [-0.5, 0.5]) corners[corner(x + a, y + b, z + d)].of.push(j);
      col.set(c);
      for (const n of FACES) {
        if (has.has(key(x + n[0], y + n[1], z + n[2]))) continue;
        const u = [n[1], n[2], n[0]].map(Math.abs), w = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]], v0 = at.length;
        for (const [p, q] of [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]]) {
          at.push(corner(...[x, y, z].map((o, i) => o + n[i] / 2 + u[i] * p + w[i] * q))); nor.push(...n); color.push(col.r, col.g, col.b);
        }
        index.push(v0, v0 + 1, v0 + 2, v0, v0 + 2, v0 + 3);
      }
    });
    const geo = new THREE.BufferGeometry(), F = (a) => new THREE.BufferAttribute(new Float32Array(a), 3);
    geo.setAttribute("position", F(at.flatMap((i) => [corners[i].x * V, corners[i].y * V, corners[i].z * V]))); geo.setAttribute("normal", F(nor)); geo.setAttribute("color", F(color)); geo.setIndex(index);
    return { geo, corners, at, nor };
  }
  // His halo: 37 blocks of this gold behind a head (Mary's 3 gold blocks are her trim, and a held baby's 24 are blanket or trim).
  const HALO = "#ffd75e", hasHalo = (cells) => cells.filter((c) => String(c[3]).toLowerCase() === HALO).length >= 30;
  /** A halo is light, not a block: see-through, its own light (no shade on it), brightest by the head and fainter toward
   *  the edge. One skin, and its depth goes first, so no walls show inside. Lessons and thumbnails both draw it with this.
   *  "Shining gold", his pick in the halo workshop (Dec 23): a bright band slides over the gold with time and as the head turns. */
  const haloClock = { value: 0 };
  function haloLight(THREE, cells, V) {
    const geo = skinOf(THREE, cells, V).geo, g = new THREE.Group(), xs = cells.map((c) => c[0]), ys = cells.map((c) => c[1]);
    const mid = (a) => (Math.min(...a) + Math.max(...a)) / 2 * V, r = (Math.max(...xs) - Math.min(...xs) + 1) / 2 * V;
    const depth = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ colorWrite: false, transparent: true, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 44 }));   // a little behind the light: in front of it, it hides the whole halo
    const light = new THREE.Mesh(geo, new THREE.ShaderMaterial({
      uniforms: { mid: { value: new THREE.Vector2(mid(xs), mid(ys)) }, r: { value: r }, t: haloClock }, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 40, premultipliedAlpha: true,   // (level with a wing's front, the two flickered: the light is behind)
      vertexShader: "varying vec3 vP; varying vec3 vN; varying float vT; void main(){ vP = position; vN = normal; vec4 w = modelMatrix * vec4(position,1.0); vec3 n = normalize(mat3(modelMatrix) * vec3(0.0,0.0,1.0)), v = normalize(cameraPosition - w.xyz); vT = n.x * 1.45 + n.y * 1.15 + (v.x + v.y) * 0.35; gl_Position = projectionMatrix * viewMatrix * w; }",
      // adds light and covers it like gold, but fades toward the edge, so what is behind it still shows through
      fragmentShader: "uniform vec2 mid; uniform float r, t; varying vec3 vP; varying vec3 vN; varying float vT; void main(){ vec2 p = (vP.xy - mid) / r; float d = clamp(length(p) / 1.15, 0.0, 1.0), k = mix(0.78, 0.3, smoothstep(0.35, 1.0, d)) * (abs(vN.z) > 0.5 ? 1.0 : 0.8), e = (p.x + p.y * 0.7) * 2.2 + vT * 3.0 + t * 0.9, s = pow(max(0.0, cos(e)), 10.0), b = smoothstep(-0.5, 1.0, cos(e * 0.5 + 0.6)); vec3 c = mix(vec3(0.96, 0.66, 0.2), vec3(1.0, 0.9, 0.52), b) + vec3(1.0, 0.96, 0.82) * s * 0.75; k = min(1.3, k * (1.1 + 0.25 * s)); gl_FragColor = vec4(c * k, min(1.0, k * 0.98)); }",
    }));
    depth.renderOrder = 1.9; light.renderOrder = 2; depth.userData.ignoreBounds = light.userData.ignoreBounds = true;
    g.add(depth, light); return g;
  }
  /** The white shine in each eye of a still figure (the thumbnails): [{ x, y, z, w, h }] in his voxels, the middle of each
   *  shine. The highest pair of eyes is his own; a baby in someone's arms, lying on his side, has one block over the other. */
  /** The cross of ashes: small squares across (x) and up (y) from the middle of the forehead; 1 dark, 0 smudged. */
  const ASH_V = 0.17, ASH = [[0, 2, 1], [0, 1, 1], [0, 0, 1], [0, -1, 1], [0, -2, 0], [-1, 1, 1], [1, 1, 1], [-2, 1, 0], [2, 1, 1], [1, 0, 0], [-1, -1, 0]];
  /** The little cross of the Copts, in blue-black ink on the inside of the right wrist (his note, Dec 26, 2026): small squares from its middle. */
  const INK_V = 0.15, INK = [[0, 0], [0, 1], [0, 2], [0, -1], [0, -2], [1, 0], [2, 0], [-1, 0], [-2, 0]];
  /** The voxel it sits on: his rightmost skin (hands, never the feet row) with nothing in front; `body` is him without his head. */
  function inkSpot(body, cells, skin, big = 1) {
    const sk = String(skin).toLowerCase(), has = new Set(cells.map((c) => `${c[0]},${c[1]},${c[2]}`)), floor = Math.min(...body.map((c) => c[1])) + big - 1;
    return body.filter((c) => String(c[3]).toLowerCase() === sk && c[1] > floor && !has.has(`${c[0]},${c[1]},${c[2] + 1}`)).sort((a, b) => a[0] - b[0] || b[2] - a[2] || a[1] - b[1])[0];
  }
  function eyeShines(cells, eyes) {
    const e = String(eyes || "#2a1a10").toLowerCase(), has = new Set(cells.map((c) => `${c[0]},${c[1]},${c[2]}`)), out = [], blobs = [];
    const open = new Map(cells.filter((c) => String(c[3]).toLowerCase() === e && !has.has(`${c[0]},${c[1]},${c[2] + 1}`)).map((c) => [`${c[0]},${c[1]},${c[2]}`, c]));
    while (open.size) {
      const todo = [open.values().next().value], b = [];
      while (todo.length) { const c = todo.pop(), k = `${c[0]},${c[1]},${c[2]}`; if (!open.delete(k)) continue; b.push(c); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = open.get(`${c[0] + dx},${c[1] + dy},${c[2]}`); if (n) todo.push(n); } }
      const xs = b.map((c) => c[0]), ys = b.map((c) => c[1]), x0 = Math.min(...xs) - 0.5, y0 = Math.min(...ys) - 0.5, w = Math.max(...xs) + 0.5 - x0, h = Math.max(...ys) + 0.5 - y0;
      if (w <= 2 && h <= 2 && b.length === w * h) blobs.push({ x0, y0, w, h, z: b[0][2] + 0.5 });
    }
    const pairs = (ok) => blobs.flatMap((a, i) => blobs.slice(i + 1).filter((b) => a.z === b.z && a.w === b.w && a.h === b.h && ok(a, b)).map((b) => [a, b]));
    const own = pairs((a, b) => a.y0 === b.y0 && Math.abs(a.x0 - b.x0) > a.w && Math.abs(a.x0 - b.x0) <= 3 * a.w).sort((p, q) => q[0].y0 - p[0].y0)[0];
    for (const b of own || []) out.push({ x: b.x0 + 0.72 * b.w, y: b.y0 + 0.74 * b.h, z: b.z, w: 0.3 * b.w, h: 0.3 * b.h });
    const baby = own && pairs((a, b) => a.x0 === b.x0 && Math.abs(a.y0 - b.y0) === 2 * a.h && Math.max(a.y0, b.y0) < own[0].y0 - own[0].h)[0];
    for (const b of baby || []) out.push({ x: b.x0 + 0.74 * b.w, y: b.y0 + 0.28 * b.h, z: b.z, w: 0.3 * b.w, h: 0.3 * b.h });
    return out;
  }
  // A crown that comes off (`crown: on` in the cast, then `eliz-k: { crown: off }` on a cue). His crowned figures have the crown in
  // place of the top of the hair, so without it the head was flat and bald (his note, Dec 25). His pick: the crown presses the hair
  // flat, and the hair springs back up when it comes off.
  const CROWN_COLS = new Set(["#e9ba42", "#c8992d", "#a3121c"]);
  function crownParts(cells, eyes, hair) {
    const low = (c) => String(c[3]).toLowerCase(), E = cells.filter((c) => low(c) === String(eyes).toLowerCase()); if (!E.length) return null;
    const x0 = Math.min(...E.map((c) => c[0])), cx = (x0 + Math.max(...E.map((c) => c[0]))) / 2, ye = Math.max(...E.map((c) => c[1])), zf = Math.max(...E.map((c) => c[2]));
    const mine = (c) => c[1] >= ye + 2 && CROWN_COLS.has(low(c)) && Math.abs(c[0] - cx) <= 3 && c[2] <= zf + 0.5;
    const crown = cells.filter(mine), bare = cells.filter((c) => !mine(c)); if (!crown.length) return null;
    const top = bare.filter((c) => c[1] === ye + 1 && c[2] < zf - 0.5 && Math.abs(c[0] - cx) <= 2), n = {}; for (const c of top) n[low(c)] = (n[low(c)] || 0) + 1;   // hair, or the veil over it
    const cover = Object.entries(n).sort((a, b) => b[1] - a[1])[0]?.[0] ?? hair, tuft = [];
    for (let x = 0; x < 4; x++) for (let z = 0; z < 3; z++) tuft.push([x0 + x - cx, 0.5, 1.5 - z, cover]);
    return { bare, tuft, crown: crown.map((c) => [c[0] - cx, c[1] - ye - 1.5, c[2] - zf + 1.5, c[3]]), spot: [cx, ye + 1.5, zf - 1.5], head: { ye } };
  }
  // The looks of somebody sick; `sick: true` is SICK_LOOK. A look can also be written out: `sick: { cheeks: true, sweat: true }`.
  const SICK = {
    green: { face: "#a6d65c", strong: 0.68, sleepy: true },
    fever: { cheeks: true, sweat: true, sleepy: true },
    chills: { face: "#a8c8f0", strong: 0.68, sleepy: true, shiver: true },
    cloth: { cheeks: true, sleepy: true, cloth: true },
    greenfever: { face: "#a6d65c", strong: 0.62, sleepy: true, cheeks: true, sweat: true },
    dizzy: { face: "#a6d65c", strong: 0.55, sleepy: true, swirl: true },
  }, SICK_LOOK = "dizzy";   // his pick, Dec 26, 2026
  function sickParts(THREE, f, V, plane, flatMat) {
    const u = f.big * V, add = (m, into = f.host) => { m.userData.ignoreBounds = true; m.castShadow = false; into.add(m); return m; };
    const cheeks = f.eyes.map((x, i) => { const m = add(new THREE.Mesh(plane, flatMat("#e2453a", 2))); m.material.transparent = true; m.scale.set(0.86 * u, 0.5 * u, 1); m.position.set(x * V + (i ? 0.08 : -0.08) * u, f.y * V - 0.86 * u, f.z * V + 0.02 * u); return m; });
    const drops = [-1.5, 1.55, 0.15].map((x) => { const m = add(new THREE.Mesh(plane, flatMat("#7cc8ff", 4, true))); m.material.transparent = true; m.scale.set(0.26 * u, 0.4 * u, 1); m.position.set(f.x * V + x * u, f.y * V, f.z * V + 0.04 * u); return m; });
    const box = (w, h, d, c, x, y, z, into) => { const m = add(new THREE.Mesh(new THREE.BoxGeometry(w * u, h * u, d * u), new THREE.MeshLambertMaterial({ color: c })), into); m.position.set(x * u, y * u, z * u); return m; };
    const cloth = add(new THREE.Group()); cloth.position.set(f.x * V, f.y * V + (f.flat ? 0.98 : 1.15) * u, f.z * V); box(3.7, 0.95, 0.5, "#f4f7fa", 0, 0, 0.12, cloth); box(3.74, 0.18, 0.54, "#6fb0d8", 0, -0.2, 0.12, cloth); box(1.7, 0.5, 0.3, "#e2eaf0", 0.5, 0.12, 0.42, cloth);
    const swirl = add(new THREE.Group()), spin = add(new THREE.Group(), swirl); swirl.userData.billboard = true; if (f.flat) swirl.position.set(f.x * V, f.y * V + 0.9 * u, f.z * V + 2.7 * u); else swirl.position.set(f.x * V, f.top * V + 1.35 * u, f.z * V - 1.2 * u);
    for (let i = 0; i < 24; i++) { const a = i * 0.46, r = 0.1 + i * 0.05; box(0.3, 0.3, 0.26, ["#4f8a2c", "#66a83a", "#82c44e"][i % 3], Math.cos(a) * r, Math.sin(a) * r, 0, spin); }
    return { cheeks, drops, cloth, swirl, spin };
  }
  function voxFigure(THREE, cells, name, size = 1, lie = false, poses = {}, opts = {}) {
    let frames = (Array.isArray(cells[0]?.[0]) ? cells : [cells]).filter((f) => f.length);
    const regal = opts.crown ? crownParts(frames[0], opts.eyes, opts.hair) : null;
    if (regal) { const bare = (f) => crownParts(f, opts.eyes, opts.hair)?.bare ?? f; frames = frames.map(bare); if (poses?.sheet) poses = { ...poses, sheet: poses.sheet.map((f) => (f?.length ? bare(f) : f)) }; }
    // `bob: true` on a cast entry: his idle moves (a flame) but the head never dips, so each frame is followed by its bob
    // (not when his file already dips it: twice sinks him into the floor, his note, Dec 23)
    const eyeTop = (f) => Math.max(...f.filter((c) => String(c[3]).toLowerCase() === String(opts.eyes).toLowerCase()).map((c) => c[1])), dips = frames.length > 1 && frames.some((f) => eyeTop(f) !== eyeTop(frames[0]));
    if (opts.bob && !dips) { const g = grownUp(frames[0], opts.eyes); frames = frames.flatMap((f) => [f, bobOf(f, opts.eyes, g) ?? f]); }
    const group = new THREE.Group(), body = new THREE.Group(); group.add(body);
    const tall = Math.max(...frames[0].map((c) => c[1])) + 0.5;
    const V = FIG_V * size * (tall > 12 ? 8 / Math.round(tall / 8) / 8 : 1), geo = new THREE.BoxGeometry(V, V, V), m4 = new THREE.Matrix4(), col = new THREE.Color();
    const torsoZs = lie ? frames[0].filter((c) => c[1] <= 3.0).map((c) => c[2]) : [];
    const lieMinZ = lie ? (torsoZs.length ? Math.min(...torsoZs) : Math.min(...frames[0].map((c) => c[2]))) : -Infinity;
    const haloCol = typeof opts.halo === "string" ? opts.halo.toLowerCase() : opts.halo === true || (opts.halo !== false && hasHalo(frames[0])) ? HALO : null;
    let haloGlowAdded = false;
    // His eyes get a white shine and a lid that blinks (his picks on the eye page, Dec 20): flat pieces smaller than a
    // voxel, just in front of the eye, riding on the head. Flat planes with a depth nudge, so no edge shows and nothing flickers.
    const lids = [], eyeList = [], faceSpots = [], mouthSpots = [], plane = new THREE.PlaneGeometry(1, 1), eyeCol = String(opts.eyes || "").toLowerCase();
    const flatMat = (c, n, basic) => new THREE[basic ? "MeshBasicMaterial" : "MeshLambertMaterial"]({ color: c, polygonOffset: true, polygonOffsetFactor: -2 * n, polygonOffsetUnits: -2 * n });
    /** He lies on his back: two eyes with nothing above them and his forehead (or chin) in front of them. */
    function facesUp(cells) {
      const at = new Map(cells.map((c) => [`${c[0]},${c[1]},${c[2]}`, String(c[3]).toLowerCase()])), E = eyeCol ? cells.filter((c) => String(c[3]).toLowerCase() === eyeCol) : [];
      const up = E.filter((c) => !at.has(`${c[0]},${c[1] + 1},${c[2]}`)), front = (c) => at.get(`${c[0]},${c[1]},${c[2] + 1}`);
      return up.length === 2 && up.every((c) => front(c) && front(c) !== eyeCol);   // somebody standing has his eyes in front (a hollow head has eye blocks behind them)
    }
    function eyeParts(cells, split, mesh) {
      if (!eyeCol) return;
      // his lying figures (joseph-asleep) look straight up: the eyes are on top, so the crying face goes there, turned
      // to lie with him (his note, Dec 22). They shine and blink like everybody's; a sleeper (`eyes: closed`, or any
      // `-asleep` figure not told otherwise) keeps his lids down (his notes, Dec 24).
      const has = new Set(cells.map((c) => `${c[0]},${c[1]},${c[2]}`));
      const flat = !split && facesUp(cells);
      let face = null;
      if (flat) { cells = cells.map(([x, y, z, ...q]) => [x, -z, y, ...q]); face = new THREE.Group(); face.rotation.x = -Math.PI / 2; mesh.add(face); }
      const topAll = Math.max(...cells.map((c) => c[1])), big = tall > 12 ? 2 : 1, low = (c) => String(c[3]).toLowerCase();
      let ec = cells.filter((c) => low(c) === eyeCol && c[1] > topAll - 7 * big);
      // A mother with her baby in her arms has two faces (his note, Dec 22: Mary and Jesus had no eye shine). The top
      // eyes are hers. Eyes well below them, with skin beside them, are the baby's, who lies on his side.
      const topEye = Math.max(...ec.map((c) => c[1])), baby = flat ? [] : babyEyes(cells, cells.filter((c) => low(c) === eyeCol && c[1] < topEye - 1.5 * big));
      if (baby.length) {
        const zf = baby[0][2], bx = baby[0][0], hairCol = String(opts.hair || "").toLowerCase().slice(0, 7), hairOn = (s) => cells.filter((c) => c[2] === zf && low(c).slice(0, 7) === hairCol && Math.sign(c[0] - bx) === s).length;
        const up = hairOn(1) >= hairOn(-1) ? 1 : -1, turned = (c) => [-up * c[1], up * c[0], ...c.slice(2)], g = new THREE.Group(); g.rotation.z = -up * Math.PI / 2; mesh.add(g);   // his own up is toward his hair
        const all = split ? split.body : cells;
        eyeFace(cells.map(turned), baby.map(turned), { host: g, oy: 0, oz: 0, inst: mesh, list: all.map(turned), big: 1, baby: true });
        ec = ec.filter((c) => c[1] >= topEye - 1.5 * big && !has.has(`${c[0]},${c[1]},${c[2] + 1}`));     // hers: only the ones that show
      }
      if (!ec.length || ec.length > 4 * big * big) return;
      eyeFace(cells, ec, { host: face || (split ? mesh.userData.headPivot : mesh), oy: split ? split.neck : 0, oz: split ? split.mid : 0, inst: split ? mesh.userData.headPivot.children[0] : mesh, list: split ? split.head : cells, big, flat });
    }
    /** The front eyes of a baby lying on his side in someone's arms: two single blocks, one above the other, a block of skin between them. */
    function babyEyes(cells, low) {
      if (low.length < 2 || low.length > 8) return [];
      const zf = Math.max(...low.map((c) => c[2])), e = low.filter((c) => c[2] === zf);
      if (e.length !== 2 || e[0][0] !== e[1][0] || Math.abs(e[0][1] - e[1][1]) !== 2) return [];
      return cells.some((c) => c[2] === zf && c[0] === e[0][0] && c[1] === (e[0][1] + e[1][1]) / 2) ? e : [];
    }
    function eyeFace(cells, ec, { host, oy, oz, inst, list, big, flat, baby }) {
      const low = (c) => String(c[3]).toLowerCase();
      const zf = Math.max(...ec.map((c) => c[2])), front = ec.filter((c) => c[2] === zf).sort((a, b) => a[0] - b[0]), groups = [];
      for (const c of front) { const g = groups[groups.length - 1]; if (g && c[0] - g[g.length - 1][0] <= 1) g.push(c); else groups.push([c]); }
      if (groups.length !== 2) return;
      const ymid = front.reduce((a, c) => a + c[1], 0) / front.length, xmid = front.reduce((a, c) => a + c[0], 0) / front.length;
      const near = cells.filter((c) => c[2] === zf && low(c) !== eyeCol && Math.abs(c[1] - ymid) < big).sort((a, b) => Math.abs(a[0] - xmid) - Math.abs(b[0] - xmid))[0];
      const lidCol = new THREE.Color(near ? near[3] : "#e0b080").multiplyScalar(0.86);
      for (const g of groups) {
        const xs = g.map((c) => c[0]), ys = g.map((c) => c[1]), x0 = Math.min(...xs) - 0.5, y0 = Math.min(...ys) - 0.5, w = Math.max(...xs) + 0.5 - x0, h = Math.max(...ys) + 0.5 - y0, z = (zf + 0.5 - oz) * V;
        const shine = new THREE.Mesh(plane, flatMat("#d6d6d6", 2, true)); shine.scale.set(0.3 * w * V, 0.3 * h * V, 1); shine.position.set((x0 + 0.72 * w) * V, (y0 + 0.74 * h - oy) * V, z + 0.02 * V);
        const lid = new THREE.Mesh(plane, flatMat(lidCol, 3)); lid.position.set((x0 + w / 2) * V, 0, z + 0.03 * V); lid.visible = false; lid.receiveShadow = true;   // a lid in a shadowed face is shadowed too (his note, Dec 21)
        lid.userData = { top: (y0 + h - oy) * V, w: w * V, h: h * V };
        // the sad eye (his pick): the voxel itself turns skin and a dark eye shape, tilted up toward the middle, sits in
        // its place; a tear runs down from the eye on his right
        const side = groups.indexOf(g) ? 1 : -1, dark = g[0][3];
        const sad = new THREE.Mesh(plane, flatMat(dark, 1)); sad.scale.set(w * V, 0.72 * h * V, 1); sad.position.set((x0 + 0.5 * w) * V, (y0 + 0.46 * h - oy) * V, z + 0.01 * V); sad.rotation.z = -side * 0.32; sad.visible = false;
        const brow = new THREE.Mesh(plane, flatMat(new THREE.Color(opts.hair || dark).multiplyScalar(0.55), 2)); brow.scale.set(1.25 * w * V, 0.26 * h * V, 1); brow.position.set((x0 + 0.5 * w) * V, (y0 + 1.02 * h - oy) * V, z + 0.025 * V); brow.rotation.z = side * 0.4; brow.visible = false;
        // amazed (`eyes: wide`, his note, Dec 25): the eye a little taller, with a big shine
        const wide = new THREE.Mesh(plane, flatMat(dark, 1)); wide.scale.set(1.06 * w * V, 1.4 * h * V, 1); wide.position.set((x0 + 0.5 * w) * V, (y0 + 0.7 * h - oy) * V, z + 0.01 * V); wide.visible = false;
        const tear = side < 0 ? new THREE.Mesh(plane, new THREE.MeshBasicMaterial({ color: "#8fd0ff", transparent: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })) : null;
        if (tear) { tear.scale.set(0.3 * w * V, 0.42 * h * V, 1); tear.position.set((x0 + 0.5 * w) * V, 0, z + 0.01 * V); tear.visible = false; }
        const low3 = (c) => `${c[0]},${c[1]},${c[2]}`, keys = new Set(g.map(low3));
        const eye = { shine, sad, wide, brow, tilt: side * 0.32, tear, mesh: inst, idx: list.map((c, j) => (keys.has(low3(c)) ? j : -1)).filter((j) => j >= 0), dark, skin: near ? near[3] : dark, x0, y0: y0 - oy, w, h, mode: false };
        for (const o of [shine, lid, sad, wide, brow, tear]) if (o) { o.userData.ignoreBounds = true; host.add(o); }
        lids.push(lid);
        eyeList.push(eye);
      }
      {
        const skin = near ? low(near) : null, idx = skin ? list.flatMap((c, j) => (low(c) === skin && Math.abs(c[0] - xmid) <= 3.6 * big && c[1] - ymid <= 4 * big && c[1] - ymid >= (flat ? -2.2 : -4) * big && c[2] >= zf - 5 * big ? [j] : [])) : [];
        const over = cells.filter((c) => Math.abs(c[0] - xmid) <= 2 * big && c[1] > ymid), side = (g) => g.reduce((a, c) => a + c[0], 0) / g.length;
        faceSpots.push({ host, inst, idx, skin, x: xmid, y: ymid - oy, z: zf + 0.5 - oz, big, eyes: groups.map(side), top: (over.length ? Math.max(...over.map((c) => c[1])) : ymid + 2 * big) + 0.5 - oy, flat: !!flat });
        // where his mouth goes (`stage.mouths`): the block under and between his eyes, or his beard in front of it
        const chin = cells.filter((c) => Math.abs(c[0] - xmid) <= 0.5 * big && Math.abs(c[1] - ymid + big) <= 0.5 * big && c[2] >= zf - big && c[2] <= zf + 1.5 * big).sort((a, b) => b[2] - a[2])[0];
        if (chin) mouthSpots.push({ host, x: xmid, y: ymid - big - oy, z: chin[2] + 0.5 - oz, big, on: chin[3], skin: near ? near[3] : chin[3], baby: !!baby });
      }
      // `glasses: true` on a cast entry (or a color): thin round frames before both eyes, a bridge, and the bars to his ears, riding on the head (Bishop Takach, Jan 2)
      if (opts.glasses) { const c = typeof opts.glasses === "string" ? opts.glasses : "#c9a24a", zg = (zf + 0.5 - oz) * V + 0.07 * big * V, bar = (x, y, w, h, d = 0.07, z = zg) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w * big * V, h * big * V, d * big * V), new THREE.MeshLambertMaterial({ color: c })); m.position.set((xmid + x * big) * V, (ymid + y * big - oy) * V, z); m.userData.ignoreBounds = true; host.add(m); }, T = 0.085;
        for (const g of groups) { const x = (g.reduce((a, q) => a + q[0], 0) / g.length - xmid) / big, R = 0.66, s = Math.sign(x); for (const k of [-1, 1]) { bar(x, k * R, 0.8, T); bar(x + k * R, 0, T, 0.8); for (const j of [-1, 1]) { bar(x + k * 0.47, j * 0.57, 0.2, T); bar(x + k * 0.57, j * 0.47, T, 0.2); } } bar(s * (Math.abs(x) + R + 0.42), 0.18, 0.84, T); } bar(0, 0.1, Math.max(0.1, 2 * (Math.abs(groups[0].reduce((a, q) => a + q[0], 0) / groups[0].length - xmid) / big - 0.66)), T); }
      // Ash Wednesday (`ash: true` on a cast entry): a small smudged cross of ashes on the forehead, over the eyes, riding on the head
      if (opts.ash) for (const [x, y, k] of ASH) { const m = new THREE.Mesh(plane, flatMat(k ? "#3c3734" : "#5a504a", 2)); m.scale.set(ASH_V * big * V, ASH_V * big * V, 1); m.position.set((xmid + x * ASH_V * big) * V, (ymid + (1 + y * ASH_V) * big - oy) * V, (zf + 0.5 - oz) * V + 0.02 * V); m.userData.ignoreBounds = true; host.add(m); }
    }
    /** The look of the eyes: "sad" (tilted, with a tear running down), "angry" (tilted the other way, with brows) or the everyday eye. t moves the tear. */
    function eyes(mode, t) {
      for (const e of eyeList) {
        // asleep: the block itself is the lid (the lid's color all the way round), so no dark edge shows from the side
        const mad = mode === "angry", sadNow = mode === "sad" || mode === "grave" || mad, shut = mode === "closed";   // the angry eye is the sad one tilted the other way, under a brow, with no tear
        if (sadNow) e.sad.rotation.z = mad ? e.tilt : -e.tilt; e.brow.visible = mad;
        if (!!e.shut !== shut) { e.shut = shut; illNow = -1; e.shine.visible = !shut; if (e.mode === sadNow) { shut ? col.set(e.skin).multiplyScalar(0.86) : col.set(e.dark); for (const j of e.idx) e.mesh.setColorAt(j, col); if (e.mesh.instanceColor) e.mesh.instanceColor.needsUpdate = true; } }
        if (e.mode !== sadNow) {
          e.mode = sadNow; illNow = -1;   // the blocks behind the eyes were just painted his own skin: a sick face paints them again (Dec 26)
          col.set(sadNow || shut ? e.skin : e.dark); if (shut) col.multiplyScalar(0.86);
          for (const j of e.idx) e.mesh.setColorAt(j, col);
          if (e.mesh.instanceColor) e.mesh.instanceColor.needsUpdate = true;
          e.sad.visible = sadNow;
          const k = sadNow ? 0.24 : 0.3; e.shine.scale.set(k * e.w * V, k * e.h * V, 1); e.shine.position.x = (e.x0 + 0.72 * e.w) * V; e.shine.position.y = (e.y0 + (sadNow ? 0.6 : 0.74) * e.h) * V;
        }
        const big = mode === "wide";
        if (!!e.big !== big) { e.big = big; e.wide.visible = big; e.shine.visible = !shut;   // a blink right then had hidden the shine, and nothing brought it back (his note on Saint Maximilian, Dec 26)
          const k = big ? 0.42 : 0.3; e.shine.scale.set(k * e.w * V, k * e.h * V, 1); e.shine.position.y = (e.y0 + (big ? 1.02 : 0.74) * e.h) * V; }
        if (e.tear) { e.tear.visible = mode === "sad"; if (mode === "sad") { const p = (t * 0.45) % 1; e.tear.position.y = (e.y0 + (-0.2 - p * 0.6) * e.h) * V; e.tear.material.opacity = p < 0.85 ? 1 : (1 - p) / 0.15; } }
      }
    }
    // His face turns red and back (his note, Dec 24: the emperor's burned face): k 0 (his own skin) to 1 (red). Only the head's skin.
    const faces = [], RED = new THREE.Color("#d8261c"), own = new THREE.Color(opts.skin || "#e0b080"), now = new THREE.Color(); let redNow = 0;
    function redden(k) {
      if (k <= 0 && !redNow) return;
      redNow = k > 0 ? k : 0; now.copy(own).lerp(RED, 0.72 * redNow);
      for (const f of faces) { for (const j of f.idx) f.mesh.setColorAt(j, now); f.mesh.instanceColor.needsUpdate = true; }
      for (const e of eyeList) if (e.mode || e.shut) { col.copy(now); if (e.shut) col.multiplyScalar(0.86); for (const j of e.idx) e.mesh.setColorAt(j, col); e.mesh.instanceColor.needsUpdate = true; }
      for (const l of lids) l.material.color.copy(now).multiplyScalar(0.86);
    }
    // Somebody is sick (his note on Guadalupe, Dec 26, 2026: "so its obvious when people are sick"): SICK's look on every frame's face,
    // k 0 (well) to 1 (sick). Returns how far his lids hang and his shiver, for the caller.
    const ill = new THREE.Color(); let illNow = -1, illLook = null;
    function sick(k, look, t) {
      const L = typeof look === "object" ? look : SICK[look] || SICK[SICK_LOOK];
      if (k !== illNow || L !== illLook) {
        illNow = k; illLook = L;
        for (const f of faceSpots) {
          if (!f.skin) continue;
          ill.set(f.skin); if (L.face) ill.lerp(new THREE.Color(L.face), (L.strong ?? 0.5) * k);
          for (const j of f.idx) f.inst.setColorAt(j, ill); if (f.inst.instanceColor) f.inst.instanceColor.needsUpdate = true;
        }
        for (const l of lids) l.material.color.copy(ill).multiplyScalar(0.86);
        for (const e of eyeList) if (e.mode || e.shut) { col.copy(ill); if (e.shut) col.multiplyScalar(0.86); for (const j of e.idx) e.mesh.setColorAt(j, col); e.mesh.instanceColor.needsUpdate = true; }
      }
      for (const f of faceSpots) {
        const P = f.sick ??= sickParts(THREE, f, V, plane, flatMat);
        const u = f.big * V;
        P.cheeks.forEach((m) => { m.visible = !!L.cheeks && k > 0.02; m.material.opacity = 0.8 * k; });
        P.drops.forEach((m, i) => { const p = (t * 0.32 + i * 0.37) % 1, on = !!L.sweat && k > 0.3; m.visible = on; if (on) { m.position.y = f.y * V + (1.35 - 2.5 * p * p) * u; m.material.opacity = 0.95 * k * Math.min(1, p * 8, (1 - p) * 6); } });
        P.cloth.visible = !!L.cloth && k > 0.02; P.cloth.scale.setScalar(Math.max(0.01, k));
        P.swirl.visible = !!L.swirl && k > 0.02; P.swirl.scale.setScalar(Math.max(0.01, k)); P.spin.rotation.z = -t * 1.5;
      }
      const burst = (t % 2.8) < 1.3 ? Math.sin(((t % 2.8) / 1.3) * Math.PI) : 0;
      return { lids: L.sleepy ? 0.42 * k : 0, shiver: L.shiver ? Math.sin(t * 46) * 0.011 * burst * k : 0 };
    }
    /** His mouth (his picks, Dec 26, 2026: small blocks, there when he is quiet, too). look: a name of MOUTHS; k: 0 quiet, 1 a
     *  little open, 2 wide open. Only lessons with `stage: { mouths: true }` call it; nothing is made before the first call. */
    function mouth(look, k) {
      const L = MOUTHS[look] || MOUTHS.straight;
      for (const q of mouthSpots) {
        const M = q.baby ? MOUTHS.smile : L, n = q.baby ? 0 : k, u = MOUTH_V * (M.size ? M.size[n] : 1) * q.big * V;
        if (!q.mesh) {
          q.mesh = new THREE.Mesh(mouthGeo(THREE, M.rows[n]), flatMat(MOUTH_IN, 2)); q.mesh.userData.ignoreBounds = true; q.mesh.position.set(q.x * V, q.y * V, (q.z + 0.02) * V); q.host.add(q.mesh);
          const beard = new THREE.Color(q.on), skin = new THREE.Color(q.skin), dark = beard.r + beard.g + beard.b < 0.55 * (skin.r + skin.g + skin.b);   // over a dark beard his lips are the lighter thing
          const deep = skin.r * 0.3 + skin.g * 0.59 + skin.b * 0.11 < 0.42;
          // one color, quiet or talking (his note, Dec 26: "always be black", like the eyes): on brown skin nearly black; over a dark beard, where black can't be seen, his skin's
          q.lips = dark ? skin.lerp(new THREE.Color(MOUTH_IN), 0.35) : deep ? new THREE.Color("#120303") : skin.lerp(new THREE.Color(MOUTH_IN), 0.78); q.in = dark || deep ? q.lips : new THREE.Color(MOUTH_IN);
        }
        q.mesh.geometry = mouthGeo(THREE, M.rows[n]); q.mesh.scale.set(u, u, 1);
        if (n || M.open) q.mesh.material.color.copy(q.in); else q.mesh.material.color.copy(q.lips);
      }
      for (const e of eyeList) if (!!e.worry !== !!L.worry) {   // worried: the brows lifted in the middle
        e.worry = !!L.worry; const w = e.worry; e.brow.rotation.z = w ? -e.tilt : Math.sign(e.tilt) * 0.4;
        e.brow.scale.set((w ? 1.05 : 1.25) * e.w * V, (w ? 0.2 : 0.26) * e.h * V, 1); e.brow.position.y = (e.y0 + (w ? 1.28 : 1.02) * e.h) * V;
      }
      if (L.worry) for (const e of eyeList) e.brow.visible = true;
    }
    /** Blink: k 0 (open) to 1 (shut); the lid comes down from the top of the eye and covers the shine. */
    function blink(k) { for (const e of eyeList) if (e.big) { e.wide.visible = k < 0.3; e.shine.visible = k < 0.3; } for (const e of eyeList) if (e.mode) e.sad.visible = k < 0.5; for (const l of lids) { const u = l.userData; l.visible = k > 0.02; if (l.visible) { l.scale.set(u.w, u.h * k, 1); l.position.y = u.top - u.h * k / 2; } } }
    const build = (f0, i) => {
      // his #00FF00 voxel is the hand: drawn in the skin color three.mjs gives it (c[4]), else the nearest other voxel's
      const isHand = (c) => String(c[3]).toLowerCase() === HAND, hand = f0.filter(isHand), rest = f0.filter((c) => !isHand(c));
      const d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
      let f = hand.length ? [...rest, ...hand.map((h) => [h[0], h[1], h[2], h[4] ?? rest.reduce((a, c) => (d2(c, h) < d2(a, h) ? c : a))[3]])] : rest;
      if (lie) {
        const occ = new Set(f.filter((c) => c[2] >= lieMinZ).map((c) => `${c[0]}|${c[1]}|${c[2]}`));
        const flat = [];
        for (const c of f) {
          if (c[2] >= lieMinZ) { flat.push(c); continue; }
          const k = `${c[0]}|${c[1]}|${lieMinZ}`;
          if (!occ.has(k)) { occ.add(k); flat.push([c[0], c[1], lieMinZ, c[3], c[4], c[5]]); }
        }
        f = flat;
      }
      // a tall church candle is wax on a brass pole (his yellow voxels read as neon), and a censer is brass: its coal only shows as smoke
      const at = new Map(f.map((c) => [`${c[0]},${c[1]},${c[2]}`, c])), wickAt = f.filter((c) => /^#ff(6666|8c00)$/i.test(c[3]) && String(at.get(`${c[0]},${c[1] - 1},${c[2]}`)?.[3]).toLowerCase() === "#ffff33" && !at.has(`${c[0]},${c[1] + 1},${c[2]}`)), paint = new Map();
      for (const w of wickAt) for (let n = 1, c; (c = at.get(`${w[0]},${w[1] - n},${w[2]}`)) && String(c[3]).toLowerCase() === "#ffff33"; n++) paint.set(c, n < 3 ? "#f3e8cc" : n === 3 ? "#e9ba42" : "#c8992d");
      for (const c of f) if (c[5] === 1) paint.set(c, "#c8992d");
      if (paint.size) f = f.map((c) => (paint.has(c) ? Object.assign([...c], { 3: paint.get(c) }) : c));
      const haloCells = haloCol ? f.filter((c) => String(c[3]).toLowerCase() === haloCol) : [];
      const bodyCells = haloCells.length ? f.filter((c) => String(c[3]).toLowerCase() !== haloCol) : f;
      const drawCells = bodyCells.length ? bodyCells : f;
      // The head turns on its own (his trick from the Jesse scenes, docs/3d-tricks.md): everything above the neck that is
      // joined to his eyes (hair, a hat, a beard's top row), never a staff beside it. Found in each frame, so a bowed or
      // seated frame turns its own head. No eyes found (or a lying figure): the head stays part of the body.
      const split = lie || facesUp(drawCells) ? null : splitHead(drawCells, opts.eyes, tall > 12 ? 2 : 1, opts.hair);
      const torso = split ? split.body : drawCells;
      const mesh = new THREE.InstancedMesh(geo, opts.angel ? angelMat(THREE) : new THREE.MeshLambertMaterial({ color: 0xffffff }), torso.length);
      if (split) {
        const hm = new THREE.InstancedMesh(geo, opts.angel ? angelMat(THREE) : new THREE.MeshLambertMaterial({ color: 0xffffff }), split.head.length), piv = new THREE.Group();
        piv.position.set(0, split.neck * V, split.mid * V);
        if (opts.skin) { const idx = split.head.flatMap((c, j) => (String(c[3]).toLowerCase() === String(opts.skin).toLowerCase() ? [j] : [])); if (idx.length) faces.push({ mesh: hm, idx }); }
        split.head.forEach(([x, y, z, c], j) => { m4.makeTranslation(x * V, (y - split.neck) * V, (z - split.mid) * V); hm.setMatrixAt(j, m4); hm.setColorAt(j, col.set(c)); });
        if (!opts.angel) shineMetal(THREE, hm, split.head.map((c) => c[3])); split.mesh = hm; hm.castShadow = true; hm.receiveShadow = true; piv.add(hm); if (opts.angel) hm.add(angelDepth(THREE, hm)); mesh.add(piv); mesh.userData.headPivot = piv; piv.userData.y = split.neck * V; piv.userData.lift = split.lift * V; piv.userData.wide = split.wide / 2 * V; piv.userData.z = piv.position.z; piv.userData.V = V;
      }
      if (split) {                                                      // what breathes (the two rows under the neck) and what hair may move
        const big = tall > 12 ? 2 : 1, plan = hairPlan(split, opts.hair, big, opts.eyes), hair = plan.some((h) => h.m || h.up) ? plan : [], mine = new Set(hair.filter((h) => !h.head).map((h) => h.j));
        if (hair.length) {
          // the hair is one skin over head and body: a corner that touches his face or hat stays on it, one below the head
          // follows its turn less and less, so nothing tears between the two
          const k = skinOf(THREE, hair.map((h) => [h.x, h.y, h.z, (h.head ? split.head : torso)[h.j][3]]), V), sk = new THREE.Mesh(k.geo, opts.angel ? angelMat(THREE) : lightVeil(THREE, k.geo) || new THREE.MeshLambertMaterial({ color: 0xffffff }));
          sk.material.vertexColors = true; Object.assign(sk.material, { polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: -6 });   // hair that brushes a raised hand or a wing is in front, or the two flicker
          sk.castShadow = true; sk.receiveShadow = true; sk.frustumCulled = false; mesh.add(sk);
          if (opts.angel) { const d = new THREE.Mesh(k.geo, new THREE.MeshBasicMaterial({ colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 4 })); d.frustumCulled = false; d.renderOrder = 1; d.userData.ignoreBounds = true; sk.add(d); }
          const mineHead = new Set(hair.filter((h) => h.head).map((h) => h.j)), pins = new Set(), near = (c, f) => { for (const a of [-0.5, 0.5]) for (const b of [-0.5, 0.5]) for (const d of [-0.5, 0.5]) f(placeKey(c[0] + a, c[1] + b, c[2] + d)); };
          split.head.forEach((c, j) => { if (!mineHead.has(j)) near(c, (q) => pins.add(q)); });
          const low = Math.min(...split.head.map((c) => c[1])) - 0.5;
          for (const c of k.corners) {
            const under = c.of.filter((j) => hair[j].y < c.y), drop = (low - c.y) / big;
            c.pin = pins.has(placeKey(c.x, c.y, c.z)); c.top = under.filter((j) => hair[j].up).length / Math.max(1, c.of.length);
            c.w = c.of.some((j) => hair[j].head) || drop <= 0 ? 1 : drop <= 1 ? 0.45 : drop <= 2 ? 0.12 : 0; c.d = [0, 0, 0]; c.q = [0, 0, 0];
          }
          for (const h of hair) { const M = h.head ? split.mesh : mesh, y = h.head ? h.y - split.neck : h.y, z = h.head ? h.z - split.mid : h.z; h.hide = () => M.setMatrixAt(h.j, m4.makeScale(0, 0, 0).setPosition(h.x * V, y * V, z * V)); h.d = [0, 0, 0]; }
          mesh.userData.skin = k;
        }
        mesh.userData.split = split; mesh.userData.hair = hair; mesh.userData.waist = split.neck - 2 * big;
        mesh.userData.chest = torso.map((c, j) => [j, c]).filter(([j, c]) => c[1] > split.neck - 2 * big && !mine.has(j));
      }
      if (!lie) eyeParts(drawCells, split, mesh);
      // `tattoo: true` on a cast entry: the cross on his right hand, on the side we see, in every pose (joined hands: on their right half)
      if (!lie && opts.tattoo && opts.skin) {
        const big = tall > 12 ? 2 : 1, h = inkSpot(torso, drawCells, opts.skin, big);
        if (h) for (const [x, y] of INK) { const m = new THREE.Mesh(plane, flatMat("#1f3a4a", 2)), o = (big - 1) / 2; m.scale.set(INK_V * big * V, INK_V * big * V, 1); m.position.set((h[0] + o + x * INK_V * big) * V, (h[1] + o + y * INK_V * big) * V, (h[2] + 0.5) * V + 0.02 * V); m.userData.ignoreBounds = true; mesh.add(m); }
      }
      if (!lie) mesh.userData.bob = bobInfo(drawCells, opts.eyes);
      const on = new Map(drawCells.map((c) => [`${c[0]},${c[1]},${c[2]}`, String(c[3]).toLowerCase()])), wick = wickAt;
      if (wick.length) mesh.userData.flames = wick.map((c) => [c[0] * V, c[1] * V, c[2] * V]);   // the candle in his hand (server-candle): it glows
      const crown = split ? drawCells.filter((c) => String(c[3]).toLowerCase() === "#ffcf6a" && on.get(`${c[0]},${c[1] - 1},${c[2]}`) === "#fffdf2" && !on.has(`${c[0]},${c[1] + 1},${c[2]}`)) : [];
      if (crown.length) split.mesh.userData.flames = crown.map((c) => [c[0] * V, (c[1] - split.neck) * V, (c[2] - split.mid) * V]);   // a crown of candles (saint-lucy) glows and turns with her head
      { const E = drawCells.filter((c) => String(c[3]).toLowerCase() === eyeCol); if (E.length) mesh.userData.mid = E.reduce((a, c) => a + c[0], 0) / E.length * V; }   // the middle of his face
      if (hand.length) mesh.userData.hand = [0, 1, 2].map((k) => hand.reduce((a, c) => a + c[k], 0) / hand.length * V);
      const cen = f0.find((c) => c[5] === 1);                         // his censer voxel (three.mjs marks it): the smoke's source
      if (cen) mesh.userData.censer = [cen[0] * V, (cen[1] + 0.6) * V, cen[2] * V];
      torso.forEach(([x, y, z, c], j) => { m4.makeTranslation(x * V, y * V, z * V); mesh.setMatrixAt(j, m4); mesh.setColorAt(j, col.set(c)); });
      const eyesAt = opts.robe ? drawCells.filter((c) => String(c[3]).toLowerCase() === String(opts.eyes).toLowerCase()).map((c) => c[0]) : [];
      if (!opts.angel) shineMetal(THREE, mesh, torso.map((c) => c[3]), {}, opts.robe ? { of: opts.robe, cells: torso, mid: eyesAt.length ? (Math.min(...eyesAt) + Math.max(...eyesAt)) / 2 : 0, big: tall > 12 ? 2 : 1 } : null);
      for (const h of mesh.userData.hair || []) h.hide();             // the skin draws these
      mesh.castShadow = true; mesh.receiveShadow = true; mesh.visible = i === 0; body.add(mesh);
      if (opts.angel) mesh.add(angelDepth(THREE, mesh));
      if (haloCells.length && bodyCells.length) {
        mesh.add(mesh.userData.halo = haloLight(THREE, haloCells, V));
        if (!haloGlowAdded) {
          haloGlowAdded = true;
          const center = [0, 1, 2].map((k) => haloCells.reduce((s, c) => s + c[k], 0) / haloCells.length * V);
          if (!opts.angel && opts.lamp !== false) { const hl = new THREE.PointLight(haloCol, 1.0, 2.8, 1.6); hl.position.set(...center); body.add(hl); }   // an angel glows by itself (a choir would be a dozen lamps)
          if (opts.glow) {
            const hg = opts.glow(haloCol, V * 15);
            hg.material.uniforms.amt.value = opts.angel ? 0.35 : 0.45; hg.material.uniforms.push.value = 0;   // light behind the head, never over the face
            hg.position.set(...center);
            hg.renderOrder = 1;
            body.add(hg);
          }
        }
      }
      return mesh;
    };
    const meshes = frames.map(build);
    const extra = {}, does = (...ids) => !opts.uses || ids.some((id) => opts.uses.has(id));   // opts.uses: the poses to build (null: every one)
    let sheetIds = SHEET;
    for (const [k, list] of Object.entries(poses || {})) {
      const fr = (Array.isArray(list?.[0]?.[0]) ? list : [list]).filter((f) => f?.length);
      if (k === "sheet") { const { L, ids } = sheetFrames(list, opts.eyes); const on = new Set([0, ...Object.keys(ids).filter((id) => id === "stand" || id === "walk" || does(id)).flatMap((id) => ids[id])]); extra.sheet = L.map((f, i) => (f?.length && on.has(i) ? build(f, 1) : null)); sheetIds = ids; continue; }   // frame numbers matter here
      if ((k === "kneel" && !does("kneel", "pray")) || (k === "bless" && !does("bless", "pour"))) continue;
      if (fr.length === 1 && k !== "walk" && !lie) { const f = bobOf(fr[0], opts.eyes, grownUp(frames[0], opts.eyes)); if (f) fr.push(f); }
      if (fr.length) extra[k] = fr.map((f) => build(f, 1));
    }
    // nobody drew him walking: his steps are made from his two standing frames (Jesus slid along, his note, Dec 23)
    if (opts.walks && !lie && !opts.angel && !extra.sheet && !extra.walk) {
      const down = frames[1] || bobOf(frames[0], opts.eyes, grownUp(frames[0], opts.eyes)), a = strideOf(frames[0], opts.eyes, -1), b = strideOf(down, opts.eyes, 1);
      if (a && b) extra.walk = [build(a, 1), build(b, 1)];
    }
    // his made standing poses (MADE), from his stand frame, and from his idle frame too where its arms allow, so a
    // posed person still bobs (he kept his bob, Dec 21), a child too
    const made = {}, carry = {}, bySheet = poses?.sheet?.[0]?.length, standCells = bySheet ? poses.sheet[0] : frames[0], idleCells = bySheet ? poses.sheet[1] : frames[1];
    if (!lie) for (const id of Object.keys(MADE)) {
      if (id === "hands-up" ? !opts.crown && !opts.up : !does(id)) continue;
      let f = madeFrame(standCells, id, opts.eyes); let beard = (!f && BEARDED[id]) || null;
      if (beard) f = madeFrame(standCells, id, opts.eyes, null, beard);
      if (!f && beard && id === "hands-up") f = madeFrame(standCells, id, opts.eyes, null, (beard = UP_FRONT));   // long hair at both shoulders: up in front of it
      // his idle frame drops a beard onto the arms: then they go one row lower, as on the stand frame
      let f1 = null; if (f && idleCells?.length) for (const use of [beard || (id === "think" && grownUp(standCells, opts.eyes) ? MADE[id][3] : null), MADE[id][3], BEARDED[id]]) if ((f1 = madeFrame(idleCells, id, opts.eyes, standCells, use))) break;
      if (beard && !f1) f = null;                                       // something in front of him on the idle frame (a jar): he keeps standing and bobbing
      if (f && !f1) f1 = bobOf(f, opts.eyes, grownUp(standCells, opts.eyes));   // still nothing: made from the pose itself
      if (f) {
        const m = build(f, 1); made[id] = [m, f1 ? build(f1, 1) : m];
        if ((id === "hold-out" || id === "hold-low") && opts.walks && !opts.angel) { const a = strideOf(f, opts.eyes, -1), b = strideOf(f1 || f, opts.eyes, 1); if (a && b) carry[id] = [build(a, 1), build(b, 1)]; }   // walking with something in his hands
        // the thing he holds is between his two hands, and dips with them
        if (id in HANDS_AT) [f, f1].forEach((g, i) => { const E = (g || []).filter((c) => String(c[3]).toLowerCase() === String(opts.eyes).toLowerCase()); if (E.length) { const side = id === "hold-side" ? -3 : id === "hold-side-left" ? 3 : 0; made[id][i].userData.hand = [(E.reduce((a, c) => a + c[0], 0) / E.length + side) * V, (Math.max(...E.map((c) => c[1])) - HANDS_AT[id]) * V, (Math.max(...E.map((c) => c[2])) + (side ? 1 : 0.5)) * V]; } });
      }
    }
    const all = [...new Set([...meshes, ...Object.values(extra).flat().filter(Boolean), ...Object.values(made).flat(), ...Object.values(carry).flat()])];
    let cur = meshes[0], rise = 0, headLean = 0; const worn = [];
    // Only the head dips (his pick in the idle workshop, Dec 25): his second idle frame leaves out a row of the body, so a robe with a pattern changed with
    // every bob. Now the first frame stays, clothes, arms and held things too, and the head with its beard goes down half a block. A second frame that
    // really moves something (a censer, a sprinkler) is still played as he drew it.
    const BIG = tall > 12 ? 2 : 1, DIP = 0.5 * BIG; let dip = 0;
    const pairUp = (list) => {
      const L = (list || []).filter((m) => m?.userData.bob && m.userData.headPivot), hi = Math.max(...L.map((m) => m.userData.bob.eye));
      L.forEach((m, i) => { if (m.userData.bob.eye >= hi - 0.1 || m.userData.up) return; const u = L.slice(0, i).reverse().concat(L).find((q) => q.userData.bob.eye >= hi - 0.1); if (u && onlyBobs(u.userData.bob, m.userData.bob, BIG)) m.userData.up = u; });
    };
    if (!lie) { [meshes, extra.kneel, extra.bless, ...Object.values(made)].forEach(pairUp); if (extra.sheet) for (const [k, v] of Object.entries(sheetIds)) if (k !== "walk" && !/^cross/.test(k)) pairUp(v.map((i) => extra.sheet[i])); }
    const still1 = (m) => m.userData.up || m;
    const show = (m0) => { const m = still1(m0); dip = m === m0 ? 0 : 1; all.forEach((x) => { x.visible = false; }); m.visible = true; cur = m; if (worn.length) carryGear(); };
    if (lie) {                                                          // lying on his back, head toward -z (back hair squished flush with torso)
      body.rotation.x = -Math.PI / 2; body.position.y = (-lieMinZ + 0.5) * V;
    }
    const top = Math.max(...frames[0].map((c) => c[1])) + 0.5;
    const head = new THREE.Object3D(); head.position.y = top * V; group.add(head);
    const handSpot = new THREE.Object3D(); handSpot.userData.V = V; body.add(handSpot);          // his #00FF00 voxel in a hold pose: held things go here
    // `gear` (buildStage): the weapon in the held-out hand, the shield before the other arm. Shown on the frames with that hand only.
    function wear(thing, { hand = "weapon", grip = 0, half = 0, depth = 0 } = {}) { thing.scale.multiplyScalar(V / FIG_V); thing.userData.gear = { hand, grip, half, depth }; body.add(thing); worn.push(thing); carryGear(); }
    function carryGear() {
      const h = cur.userData.hand, mid = cur.userData.mid ?? 0;
      for (const o of worn) { const g = o.userData.gear, k = V / FIG_V; o.visible = !!h; if (!h) continue; if (g.hand === "shield") o.position.set(mid + Math.sign(mid - h[0]) * (2.6 * V + g.half * k), Math.max(0.02, h[1] - 0.45 * V - g.grip * k), h[2] + 2.05 * V + g.depth * k); else o.position.set(h[0] - Math.sign(mid - h[0]) * 0.32 * V, h[1] - g.grip * k, h[2] + 0.5 * V); }
    }
    const S_cross = (n) => sheetIds[n]?.length === 4;
    const dawn = opts.robe && !lie ? morning(THREE, V, opts.glow) : null; if (dawn) group.add(dawn.group);
    function pose(poseName, k, walk, idle, prev, since = 0, carrying = false) {
      haloClock.value = idle || 0; dawn?.tick(idle || 0);
      // walking: his walk frames in step (else the idle, bobbing); kneel or pray: his kneel model; else his idle
      // his poses file has them all: each pose its frames (SHEET), the hand where he painted it
      if (walk && carrying && carry[poseName]) { const m = Math.floor(walk.phase / Math.PI) % 2; show(carry[poseName][m]); if (made[poseName][m].userData.hand) handSpot.position.set(...made[poseName][m].userData.hand); body.position.y = 0; return; }
      if (!walk && (poseName === "hold-high" || prev === "hold-high") && prev !== poseName && since < 1 && made[poseName]?.[0].userData.hand && made[prev]?.[0].userData.hand) {   // lifting it up, or bringing it down
        const n = Math.floor(idle / 0.6) % 2, u = smooth(since), a = made[prev][n], b = made[poseName][n]; show(u < 0.5 ? a : b); handSpot.position.set(...still1(a).userData.hand).lerp(new THREE.Vector3(...still1(b).userData.hand), u); body.position.y = 0; return;
      }
      if (!walk && made[poseName]) { show(made[poseName][Math.floor(idle / 0.6) % 2]); if (cur.userData.hand) handSpot.position.set(...cur.userData.hand); body.position.y = 0; return; }
      if (extra.sheet) {
        // the sign of the cross plays once (0.7 s a touch) from its cue, then he stands
        const step = Math.floor(since / 0.7), sign = !walk && /^cross/.test(poseName) && S_cross(poseName) && step < 4;
        const S = sheetIds, ids = (walk ? S.walk : sign ? [S[poseName][step]] : (!/^cross/.test(poseName) && S[poseName]) || S.stand).filter((k) => extra.sheet[k]);
        const k = walk ? Math.floor(walk.phase / Math.PI) % ids.length : Math.floor(idle / 0.6) % ids.length;
        const m = extra.sheet[ids[k]] ?? extra.sheet[0] ?? meshes[0];
        show(m);
        if (cur.userData.hand) handSpot.position.set(...cur.userData.hand);
        if (!lie) body.position.y = 0;
        return;
      }
      const set = walk && extra.walk ? extra.walk
        : !walk && (poseName === "kneel" || poseName === "pray") && extra.kneel ? extra.kneel
        : !walk && (poseName === "bless" || poseName === "pour") && extra.bless ? extra.bless
        : meshes;
      const f = walk && set === extra.walk ? Math.floor(walk.phase / Math.PI) % set.length
        : set === extra.bless ? Math.floor(idle / 0.28) % set.length
        : walk ? 0 : Math.floor(idle / 0.6) % set.length;
      show(set[f]); if (cur.userData.hand) handSpot.position.set(...cur.userData.hand);      // a figure with no pose sheet holds things too (the kneeling man's ring)
      if (!lie) body.position.y = walk && set !== extra.walk ? Math.abs(Math.sin(walk.phase)) * V * 0.8 : 0;
    }
    // incense: the middle of where his censer swings, in the body's own space (one steady column, not one per swing)
    const cens = meshes.map((m) => m.userData.censer).filter(Boolean);
    const censer = cens.length ? new THREE.Vector3(...[0, 1, 2].map((k) => cens.reduce((a, c) => a + c[k], 0) / cens.length)) : null;
    /** Turn only the head: rx tips it (minus looks up, plus bows), ry turns it (plus is to his own left). */
    function setHead(rx, ry) { for (const m of all) { const p = m.userData.headPivot; if (p) { p.rotation.set(rx, ry, headLean); p.position.y = p.userData.y + rise - dip * DIP * V + (rx > 0 ? Math.sin(rx) * p.userData.lift : 0); p.position.z = p.userData.z + beardRoom(p.userData, ry) + bowRoom(p.userData, rx); } } const h = cur.userData.halo; if (h && cur.userData.headPivot) h.position.y = (h.userData.y0 ??= h.position.y) - dip * DIP * V; drape(cur); }
    /** A bowed chin swings back into the robe, which then showed through the face (his note on Rafqa, Dec 26): the head comes forward by just that much. */
    function bowRoom({ lift, V: v }, rx) { return rx > 0 ? lift * (1 - Math.cos(rx)) + Math.min(1, rx / 0.15) * 0.14 * v : 0; }
    /** A turned beard swings its far corner back into the shirt, which then showed through it (his note, Dec 21): the head comes forward just enough. */
    function beardRoom({ lift, wide, V: v }, ry) {
      if (!wide) return 0;
      const s = Math.abs(Math.sin(ry)), c = Math.cos(ry), d = lift - v, x = Math.min(2.5 * v, (wide + d * s) / c);   // d: the shirt's front; x: how far out it still lies behind the beard
      return Math.min(v, Math.max(0, x * s + d * c - lift + 0.12 * v) / c);
    }
    // Standing still, alive (his picks, Dec 21, 2026, on top of the dip of his head): he breathes (the chest rows grow a part of a block and the head
    // rides up), leans his weight a little (the head stays level), and his hair trails on two springs: `swing` moves
    // the loose parts (a tail, shoulder locks) when he walks, stops or kneels; `bounce` lifts the top and flares them
    // when his head drops. The hair is one skin (skinOf), so it bends and never comes apart. No block changes place at rest. Call after pose() and before setHead().
    const hs = { p1: null, v1: [0, 0, 0], p2: null, v2: [0, 0, 0], t: null }, anchor = new THREE.Vector3(), hq = new THREE.Quaternion(), hv = new THREE.Vector3(), one = new THREE.Vector3(), q0 = new THREE.Quaternion();
    const SPRINGS = [["p1", "v1", (2 * Math.PI * 1.5) ** 2, 2 * 0.2 * 2 * Math.PI * 1.5], ["p2", "v2", (2 * Math.PI * 2.6) ** 2, 2 * 0.28 * 2 * Math.PI * 2.6]];
    function life(clock, breath = 0, lean = 0) {
      const m = cur, u = m.userData;
      if (lie || !u.split) return;
      const r = BREATH * breath, deep = BREATH_DEEP * breath;
      if (dip && !u.under) { const H = new Set(u.split.head.map((c) => `${c[0]},${c[1] - 1},${c[2]}`)); u.under = new Set(u.chest.filter(([, c]) => H.has(`${c[0]},${c[1]},${c[2]}`)).map(([j]) => j)); }   // the blocks his chin and beard come down on make room
      if (u.chest.length && (r || u.breathed || dip || u.dipped)) {
        for (const [j, c] of u.chest) { const d = dip && u.under.has(j) ? Math.min(DIP, 0.999) : 0; hv.set(c[0] * V, (u.waist + (c[1] - d / 2 - u.waist) * (1 + r)) * V, c[2] * V); one.set(1 + r / 3, (1 + r) * (1 - d), 1 + deep); m.setMatrixAt(j, m4.compose(hv, q0, one)); }
        m.instanceMatrix.needsUpdate = true; u.breathed = r > 0; u.dipped = dip > 0;
      }
      rise = 2 * (tall > 12 ? 2 : 1) * r * V; headLean = -lean * LEAN;
      body.rotation.z = lean * LEAN; body.position.x = -lean * LEAN * 0.3 * V * 8;
      if (!u.hair.length) return;
      // the springs: a weight tied to the back of his head; how far it trails (in blocks, as his body sees it) moves the hair
      const Vw = V * Math.max(0.05, group.scale.x), dt = hs.t == null ? 0 : clock - hs.t; hs.t = clock;
      m.updateWorldMatrix(true, false); anchor.set(0, (u.split.neck + 1.5 - dip * DIP) * V, (u.split.mid - 2) * V).applyMatrix4(m.matrixWorld); m.getWorldQuaternion(hq).invert();
      const a = [anchor.x, anchor.y, anchor.z], fresh = !hs.p1 || !(dt > 0) || dt > 0.25, tr = [];
      for (const [P, Vl, k, c] of SPRINGS) {
        if (fresh) { hs[P] = a.slice(); hs[Vl] = [0, 0, 0]; }
        const p = hs[P], v = hs[Vl], n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n;
        if (!fresh) for (let s = 0; s < n; s++) for (let i = 0; i < 3; i++) { v[i] += (-k * (p[i] - a[i]) - c * v[i]) * h; p[i] += v[i] * h; }
        for (let i = 0; i < 3; i++) { const d = p[i] - a[i], lim = 2.2 * Vw; if (Math.abs(d) > lim) { p[i] = a[i] + Math.sign(d) * lim; v[i] *= 0.5; } }
        tr.push(hv.set(p[0] - a[0], p[1] - a[1], p[2] - a[2]).applyQuaternion(hq).divideScalar(Vw).toArray());
      }
      const [sw, bo] = tr;
      const b = clamp(bo[1], -0.6, 1.2) * HAIR_BOUNCE, up = clamp(bo[1] * 0.4 * HAIR_AMT * HAIR_BOUNCE, -0.18, 0.55);
      for (const c of u.hair) {
        if (!c.m) continue;
        const f = Math.max(0, b) * c.m * 0.35 * HAIR_AMT, far = 0.85 * c.m;
        let dx = sw[0] * c.m * 0.8 * HAIR_AMT + c.n[0] * f, dz = sw[2] * c.m * 0.8 * HAIR_AMT + c.n[1] * f, dy = b * c.m * 0.5 * HAIR_AMT;
        const len = Math.hypot(dx, dz); if (len > far) { dx *= far / len; dz *= far / len; }
        const inward = dx * c.n[0] + dz * c.n[1]; if (inward < 0) { dx -= c.n[0] * inward * 0.9; dz -= c.n[1] * inward * 0.9; }   // never into his neck or back
        c.d[0] = dx; c.d[1] = dy + 0.22 * Math.hypot(dx, dz); c.d[2] = dz;
      }
      // a corner moves by the middle of its blocks, so the hair bends as one piece; on his face it stays
      for (const c of u.skin.corners) for (let i = 0; i < 3; i++) c.d[i] = c.pin ? 0 : c.of.reduce((a, j) => a + u.hair[j].d[i], 0) / c.of.length + (i === 1 ? up * c.top : 0);
    }
    /** The hair's skin where the head and the springs have it now (after setHead). */
    const hN = new THREE.Vector3(), hR = new THREE.Vector3();
    function drape(m) {
      const u = m.userData, k = u.skin, p = u.headPivot; if (!k || !p) return;
      p.updateMatrix();
      for (const c of k.corners) {
        const x = (c.x + c.d[0]) * V, y = (c.y + c.d[1]) * V, z = (c.z + c.d[2]) * V;
        hv.set(x, y - u.split.neck * V, z - u.split.mid * V).applyMatrix4(p.matrix);
        c.q[0] = x + (hv.x - x) * c.w; c.q[1] = y + (hv.y - y) * c.w; c.q[2] = z + (hv.z - z) * c.w;
      }
      const P = k.geo.attributes.position, N = k.geo.attributes.normal;
      for (let i = 0; i < k.at.length; i++) {
        const c = k.corners[k.at[i]]; P.setXYZ(i, ...c.q);
        hN.fromArray(k.nor, i * 3); hR.copy(hN).applyQuaternion(p.quaternion); hN.lerp(hR, c.w).normalize(); N.setXYZ(i, hN.x, hN.y, hN.z);
      }
      P.needsUpdate = N.needsUpdate = true;
    }
    let crown = null;
    if (regal) {
      const lump = (list) => { const m = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ color: 0xffffff }), list.length); list.forEach(([x, y, z, c], i) => { m.setMatrixAt(i, m4.makeTranslation(x * V, y * V, z * V)); m.setColorAt(i, col.set(c)); }); shineMetal(THREE, m, list.map((c) => c[3])); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.userData.ignoreBounds = true; return m; };
      const gold = new THREE.Group(), tuft = new THREE.Group(), [cx, ty, cz] = regal.spot, neck0 = meshes[0].userData.split?.neck ?? 0, mid0 = meshes[0].userData.split?.mid ?? 0; gold.add(lump(regal.crown)); tuft.add(lump(regal.tuft));
      /** The top of his skull in the world now, the way it is turned; the hair there, `up` of its height (0 pressed flat, 1 as it grows). */
      crown = { gold, V, seat(pos, quat, up) {
        const p = cur.userData.headPivot; if (!p) return false;
        if (tuft.parent !== p) p.add(tuft);
        tuft.position.set(cx * V, (ty - neck0) * V, (cz - mid0) * V); tuft.scale.set(1 + (1 - up) * 0.08, Math.max(0.06, up), 1 + (1 - up) * 0.08);
        group.updateMatrixWorld(true); p.localToWorld(pos.copy(tuft.position)); p.getWorldQuaternion(quat); return true;
      } };
    }
    return { crown, group, pose, head, setHead, life, redden: opts.skin ? redden : null, sick: faceSpots.length ? sick : null, made: Object.keys(made), blink: lids.length ? blink : null, eyes: eyeList.length ? eyes : null, mouth: mouthSpots.length ? mouth : null, hand: handSpot, wear, standIn: false, label: name, censer, V };
  }

  // Incense smoke (like the Candle Rack game's): soft gray-white puffs rise from a censer, spread and fade. Worked out from
  // the clock alone (puff i is born every 0.13 s and lives 2.6 s), so a video frame at any time is always the same.
  let smokeTex = null;
  function smoke(THREE, a) {
    if (!smokeTex) {
      const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d");
      const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(245,245,250,.9)"); gr.addColorStop(0.5, "rgba(225,225,235,.45)"); gr.addColorStop(1, "rgba(220,220,230,0)");
      x.fillStyle = gr; x.fillRect(0, 0, 64, 64); smokeTex = new THREE.CanvasTexture(c);
    }
    const N = 20, EVERY = 0.13, LIFE = N * EVERY, u = a.V;   // u: one voxel of this figure, in meters
    const puffs = Array.from({ length: N }, () => new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, transparent: true, depthWrite: false, opacity: 0 })));
    const at = new THREE.Vector3();
    return {
      tick(t) {
        const parent = a.group.parent;
        for (const s of puffs) if (s.parent !== parent) parent?.add(s);
        a.group.updateMatrixWorld(true); at.copy(a.censer); a.group.children[0].localToWorld(at);
        for (let i = 0; i < N; i++) {
          const born = Math.floor((t - i * EVERY) / LIFE) * LIFE + i * EVERY, life = t - born, seed = (Math.floor(born / LIFE) * 7 + i * 13) % 6;
          const s = puffs[i];
          s.visible = a.group.visible && life >= 0;
          s.position.set(at.x + Math.sin(life * 2 + seed) * 0.3 * u * Math.min(1, life), at.y + life * 2.3 * u, at.z);
          const k = (0.55 + life * 0.8) * u; s.scale.set(k, k, 1);
          s.material.opacity = 0.85 * Math.max(0, 1 - life / LIFE);
        }
      },
    };
  }

  /** A living wood fire: small blocks rise in tongues and shrink, white-hot at the heart, then gold, orange and red at the tips; coals that
      breathe and sparks that fly up. All worked out from the clock. Returns what moves it: `(idle, on)`,
      `on` from 0 (out) to 1. `k`: its size. `into`: the scene, or a prop's group. */
  const livingFire = (THREE, into, x, y, z, k = 1) => {
    const hash = (i, j) => (((Math.imul(i + 11, 73856093) ^ Math.imul(j + 7, 19349663) ^ 250478373) >>> 0) % 1000) / 1000;
    const N = 340, S = 16, C = 46, geo = new THREE.BoxGeometry(1, 1, 1), m = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff }), N + S + C), M = new THREE.Matrix4(), q = new THREE.Quaternion(), at0 = new THREE.Vector3(), sz = new THREE.Vector3(), col = new THREE.Color(), mixed = new THREE.Color();
    const RAMP = ["#fff6d0", "#ffe27a", "#ffbe3c", "#ff8a1e", "#f05a14", "#b8300e"].map((c) => new THREE.Color(c)), TONGUE = [[0, 0, 0.8, 0.12], [-0.11, 0.05, 0.52, 0.08], [0.12, 0.03, 0.58, 0.08], [0.02, 0.12, 0.44, 0.08], [-0.03, -0.11, 0.6, 0.08]];
    const ramp = (u) => { const f = Math.max(0, Math.min(0.999, u)) * (RAMP.length - 1), i = Math.floor(f); return mixed.copy(RAMP[i]).lerp(RAMP[i + 1], f - i); };
    m.castShadow = false; m.frustumCulled = false; m.position.set(x, y, z); m.scale.setScalar(k); m.userData.ignoreBounds = true; into.add(m);
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(3 * k, 3 * k), new THREE.ShaderMaterial({ uniforms: { c: { value: new THREE.Color("#ff9a3c") }, amt: { value: 0.5 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: "varying vec2 u; void main(){ u = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: "uniform vec3 c; uniform float amt; varying vec2 u; void main(){ float a = amt * pow(max(0.0, 1.0 - length(u)), 2.0); gl_FragColor = vec4(c * a, a); }" }));
    glow.position.set(x, y + 0.3 * k, z - 0.12); glow.userData.ignoreBounds = true; glow.renderOrder = 6; into.add(glow);
    return (idle, on = 1) => {
      on = Math.max(0, Math.min(1, on)); m.visible = glow.visible = on > 0.02; if (!m.visible) return; m.scale.set(k * (0.55 + 0.45 * on), k * on, k * (0.55 + 0.45 * on));
      for (let i = 0; i < N; i++) {
        const [tx, tz, H, R] = TONGUE[i % 5 === 4 ? 4 : i % 5], u = (idle * (0.75 + hash(i, 1) * 0.5) + hash(i, 2)) % 1, a = hash(i, 3) * 6.283, r = Math.sqrt(hash(i, 4)), leap = 0.82 + 0.18 * Math.sin(idle * 3.1 + (i % 5) * 2.2) + 0.08 * Math.sin(idle * 7.3 + (i % 5));
        const wide = R * Math.pow(1 - u, 0.75) * (0.75 + Math.sin(u * 3.14) * 0.6), sway = Math.sin(idle * 3.4 - u * 5 + (i % 5) * 1.9) * 0.055 * u, s = (0.026 + 0.05 * Math.pow(1 - u, 0.8)) * Math.min(1, u * 8) * Math.min(1, (1 - u) * 6);
        at0.set(tx * (1 - u * 0.55) + Math.cos(a) * r * wide + sway, 0.05 + u * H * leap * (1.05 - r * 0.42), tz * (1 - u * 0.55) + Math.sin(a) * r * wide + sway * 0.5); sz.set(s, s * 1.25, s); M.compose(at0, q, sz); m.setMatrixAt(i, M); m.setColorAt(i, col.copy(ramp(u * 0.72 + r * 0.34 - 0.04)));
      }
      for (let i = 0; i < S; i++) { const j = N + i, u = (idle * (0.22 + hash(i, 5) * 0.2) + hash(i, 6)) % 1, s = 0.016 * (1 - u) + 0.004; at0.set((hash(i, 7) - 0.5) * 0.2 + Math.sin(idle * 1.7 + i * 2.4) * 0.12 * u, 0.4 + u * 1.15, (hash(i, 8) - 0.5) * 0.2 + Math.cos(idle * 1.3 + i) * 0.08 * u); sz.set(s, s, s); M.compose(at0, q, sz); m.setMatrixAt(j, M); m.setColorAt(j, col.copy(ramp(0.3 + u * 0.6))); }
      for (let i = 0; i < C; i++) { const j = N + S + i, a = hash(i, 9) * 6.283, r = Math.sqrt(hash(i, 10)) * 0.24, s = 0.045 + hash(i, 11) * 0.03; at0.set(Math.cos(a) * r, -0.075, Math.sin(a) * r); sz.set(s, s * 0.8, s); M.compose(at0, q, sz); m.setMatrixAt(j, M); m.setColorAt(j, col.copy(ramp(0.72 + 0.2 * Math.sin(idle * 1.6 + i * 1.3) + r * 0.5))); }
      m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; glow.material.uniforms.amt.value = on * (0.5 + Math.sin(idle * 8) * 0.04 + Math.sin(idle * 12.7) * 0.03);
    };
  };

  /** One living candle flame, on a plane that faces the camera (lightCandles). Drawn on a grid, so it is made of small blocks like everything else. */
  const flameMat = (THREE, ph, wick = 1) => new THREE.ShaderMaterial({
    uniforms: { t: { value: 0 }, ph: { value: ph }, wick: { value: wick } }, transparent: true, depthWrite: false,
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position, 1.0); mv.z += 0.02; gl_Position = projectionMatrix * mv; }",
    fragmentShader: `uniform float t, ph, wick; varying vec2 vUv;
      void main(){
        vec2 g = vec2(15.0, 24.0), p = (floor(vUv * g) + 0.5) / g; float y = p.y, T = t + ph * 3.0;
        float top = 0.86 + 0.09 * sin(T * 5.3) + 0.05 * sin(T * 11.7 + 1.0);
        float lean = (sin(T * 2.1 - y * 2.5) * 0.22 + sin(T * 6.7 - y * 6.0) * 0.1) * y * y;
        float x = (p.x - 0.5) * 2.0 - lean, u = clamp(y / top, 0.0, 1.0);
        float w = 0.66 * (0.62 + 0.38 * smoothstep(0.0, 0.3, u)) * pow(1.0 - u * u, 0.9) * (1.0 - 0.28 * u);
        float d = abs(x) / max(w, 0.001); if (d > 1.0 || y > top) discard;
        float heat = (1.0 - d * d) * (1.0 - 0.55 * u);
        vec3 c = mix(vec3(0.98, 0.42, 0.08), vec3(1.0, 0.70, 0.16), smoothstep(0.05, 0.35, heat));
        c = mix(c, vec3(1.0, 0.90, 0.48), smoothstep(0.35, 0.62, heat)); c = mix(c, vec3(1.0, 0.98, 0.86), smoothstep(0.62, 0.85, heat));
        c = mix(c, mix(vec3(0.30, 0.45, 0.95), c, smoothstep(0.02, 0.16, u + (1.0 - d) * 0.06)), wick);
        gl_FragColor = vec4(c, 0.96);
      }` });

  /** Music notes that float up over people who sing (his note, Dec 26, 2026: "show music notes when they sing"), for `sing:` on a cue. */
  const NOTE = [["....#..", "....##.", "....#.#", "....#.#", "....#..", "....#..", ".####..", "#####..", ".###..."], ["..######.", "..######.", "..#....#.", "..#....#.", "..#....#.", ".##...##.", "###..###.", "##...##.."]];
  function songNotes(THREE, scene) {
    const group = new THREE.Group(), N = ["#e8485a", "#f0b830", "#4a9ad8", "#5ab85a", "#b06ad0", "#f08a3a", "#ffffff"].map((c, i) => {
      const g = new THREE.Group(), v = new Vox(); NOTE[i & 1].forEach((r, j) => [...r].forEach((b, x) => { if (b === "#") { v.set(x, 9 - j, 0, c); v.set(x, 9 - j, 1, c); } }));
      const m = v.mesh(THREE, 0.034, { shadow: false, mat: { emissive: new THREE.Color(c).multiplyScalar(0.4) } }); m.position.set(-0.12, -0.16, 0); m.userData.ignoreBounds = g.userData.ignoreBounds = true; m.castShadow = m.receiveShadow = false; g.add(m); group.add(g); return g;
    });
    scene.add(group);
    const mod = (a, n) => ((a % n) + n) % n;
    return { group, tick(idle, w, k) {
      group.visible = k > 0;
      const few = w < 0.8 ? 4 : N.length;                                 // one or two people: four notes are plenty
      N.forEach((g, i) => {
        const u = mod(idle * 0.2 + i / few, 1); g.visible = i < few;
        g.position.set(-w + (mod(i * 3, few) / (few - 1)) * 2 * w + Math.sin(idle * 1.3 + i * 2) * 0.1, u * 1.05, Math.sin(i * 2.3) * 0.12);
        g.rotation.z = Math.sin(idle * 1.8 + i) * 0.22; g.scale.setScalar(Math.max(0.01, k * Math.min(1, u * 6, (1 - u) * 6)));
      });
    } };
  }
  /** Somebody is healed (his ask, Dec 23, 2026: "we need a healing fx"): `mother: { heal: true }` on a cue. Small gold and white
   *  blocks of light rise around the person in a slow spiral, a warm glow comes up behind, and the person shines softly for a
   *  moment; after HEAL_FOR seconds nothing is left. It fits anybody (grown-up, child, lying down): it is measured from the figure.
   *  The light comes on by itself, from above: no wand, no beam from anybody's hand (God heals). */
  const HEAL_FOR = 4.4;
  function healing(THREE, a, glow) {
    const N = 46, m4 = new THREE.Matrix4(), rot = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), pos = new THREE.Vector3(), size = new THREE.Vector3();
    // the figure's own size, whatever way it stands or lies
    const keep = [a.group.position.clone(), a.group.quaternion.clone(), a.group.scale.clone()];
    a.group.position.set(0, 0, 0); a.group.quaternion.identity(); a.group.scale.setScalar(1); a.group.updateMatrixWorld(true);
    const box = new THREE.Box3(), one = new THREE.Box3(), lit = [];
    a.group.traverse((o) => {
      if (!o.isMesh || o.userData.billboard || !o.material?.isMeshLambertMaterial) return;
      if (!lit.some((l) => l.m === o.material)) lit.push({ m: o.material, color: o.material.emissive.clone(), k: o.material.emissiveIntensity });
      let shown = true; for (let p = o; p && p !== a.group; p = p.parent) shown &&= p.visible;
      if (!shown || !o.isInstancedMesh) return;
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m4); box.union(one.copy(o.geometry.boundingBox).applyMatrix4(m4).applyMatrix4(o.matrixWorld)); }
    });
    a.group.position.copy(keep[0]); a.group.quaternion.copy(keep[1]); a.group.scale.copy(keep[2]); a.group.updateMatrixWorld(true);
    if (box.isEmpty()) box.set(new THREE.Vector3(-0.2, 0, -0.2), new THREE.Vector3(0.2, 0.5, 0.2));
    const mid = box.getCenter(new THREE.Vector3()), dim = box.getSize(new THREE.Vector3()), H = dim.y, rx = dim.x / 2 + 0.05, rz = dim.z / 2 + 0.05, V = a.V || 0.05;
    const bits = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff }), N), col = new THREE.Color();
    for (let i = 0; i < N; i++) bits.setColorAt(i, col.set(["#ffd34d", "#fff6d8", "#ffe28a", "#ffffff"][i % 4]));
    bits.frustumCulled = false; bits.userData.ignoreBounds = true; bits.castShadow = false;
    const halo = glow("#ffe9a8", Math.max(H, dim.x) * 2.8); halo.position.set(mid.x, mid.y, mid.z); halo.userData.ignoreBounds = true;
    halo.material.blending = THREE.NormalBlending; halo.material.fragmentShader = halo.material.fragmentShader.replace("2.2)*amt", "0.9)*amt").replace("vec4(color*a, a)", "vec4(color, min(a, 0.85))");   // it must show in full daylight too
    halo.material.uniforms.push.value = -rz * 1.5;                                        // behind the person, never over the face
    a.group.add(bits, halo);
    const warm = new THREE.Color("#ffd98a");
    let was = false;
    return {
      tick(s) {
        const on = s >= 0 && s < HEAL_FOR; bits.visible = halo.visible = on;
        if (!on) { if (was) for (const l of lit) { l.m.emissive.copy(l.color); l.m.emissiveIntensity = l.k; } was = false; return; }
        was = true;
        const k = smooth(clamp(s / 0.9)) * smooth(clamp((HEAL_FOR - s) / 1.6));
        halo.material.uniforms.amt.value = 1.25 * k;
        for (const l of lit) { l.m.emissive.copy(l.color).multiplyScalar(l.k).lerp(warm, 0.14 * k); l.m.emissiveIntensity = 1; }
        for (let i = 0; i < N; i++) {
          const born = (i / N) * (HEAL_FOR - 1.9), p = clamp((s - born) / 1.9), turn = i * 2.4 + p * 2.6, big = i % 3 ? 0.5 : 0.8;
          pos.set(mid.x + Math.cos(turn) * rx * (1.12 - 0.3 * p), box.min.y + p * (H + 5 * V), mid.z + Math.sin(turn) * rz * (1.12 - 0.3 * p));
          const y = (pos.y - box.min.y) / H;
          size.setScalar(Math.max(1e-4, V * big * Math.sin(Math.PI * p) ** 0.6 * (1 - 0.85 * smooth(Math.sin(turn) * 1.6) * smooth((y - 0.3) * 8) * smooth((1.05 - y) * 8))));   // tiny in front of the face, never a block over the eyes
          bits.setMatrixAt(i, m4.compose(pos, rot.setFromAxisAngle(up, turn), size));
        }
        bits.instanceMatrix.needsUpdate = true;
      },
    };
  }

  // ───────── the world outside a window (every room's window shows the same one) ─────────
  // outside(THREE, scene, { x, z, day }): behind a back wall at depth z (the window around x), rolling grass, hills, a
  // few trees, clouds and the sky; at night stars and a moon. Everything out there is unlit by the room (it only gets
  // brighter or darker with the time of day). Returns setDay(k): 0 night … 1 day (dawn on the way).
  function outside(THREE, scene, { x = 0, z = -2.6, day = 0 } = {}) {
    const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
    const tinted = [];                                                  // materials that go dark at night
    const vox = (V, size, nightCol) => { const m = V.mesh(THREE, size, { shadow: false }); m.castShadow = false; m.receiveShadow = false;
      m.material = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }); tinted.push({ mat: m.material, night: new THREE.Color(nightCol) }); g.add(m); return m; };
    // the sky: a big dome-like backdrop
    const skyMat = new THREE.ShaderMaterial({
      uniforms: { day: { value: day } }, depthWrite: false,
      vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
      fragmentShader: `uniform float day; varying vec2 vUv;
        void main(){ float y = clamp((vUv.y - 0.25) / 0.75, 0.0, 1.0);
          vec3 nTop = vec3(0.03,0.04,0.14), nLow = vec3(0.10,0.11,0.30);
          vec3 aTop = vec3(0.32,0.36,0.66), aLow = vec3(1.0,0.66,0.45);
          vec3 dTop = vec3(0.30,0.56,0.92), dLow = vec3(0.70,0.86,0.98);
          vec3 night = mix(nLow, nTop, y), dawn = mix(aLow, aTop, pow(y, 0.8)), noon = mix(dLow, dTop, y);
          vec3 c = day < 0.5 ? mix(night, dawn, day * 2.0) : mix(dawn, noon, day * 2.0 - 1.0);
          gl_FragColor = vec4(c, 1.0); }`,
    });
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(60, 26), skyMat); sky.position.set(0, 8, -18); g.add(sky);
    // stars and the moon
    const starMat = new THREE.MeshBasicMaterial({ color: "#fff6d8", transparent: true, fog: false });
    const starGeo = new THREE.BoxGeometry(0.09, 0.09, 0.09);
    for (let i = 0; i < 90; i++) { const st = new THREE.Mesh(starGeo, starMat); st.position.set((hash(i, 3, 1) - 0.5) * 34, 2.6 + hash(i, 8, 2) * 10, -17.5); st.scale.setScalar(0.6 + hash(i, 1, 9) * 0.9); g.add(st); }
    const moonMat = new THREE.MeshBasicMaterial({ color: "#f4f0d8", transparent: true, fog: false });
    const moon = new THREE.Mesh(new THREE.CircleGeometry(0.75, 24), moonMat); moon.position.set(-2.2, 6.4, -17.4); g.add(moon);
    const bite = new THREE.Mesh(new THREE.CircleGeometry(0.66, 24), skyMat); bite.position.set(-1.9, 6.6, -17.38); g.add(bite);   // a crescent
    const moonGlow = (() => { const mat = new THREE.ShaderMaterial({ uniforms: { amt: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
      fragmentShader: "uniform float amt; varying vec2 vUv; void main(){ float d = length(vUv-0.5)*2.0; float a = pow(max(0.0,1.0-d),2.0)*0.35*amt; gl_FragColor = vec4(vec3(0.8,0.85,1.0)*a, a); }" });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), mat); m.position.set(-2.2, 6.4, -17.45); g.add(m); return mat; })();
    // clouds: soft white voxel puffs
    const clouds = new Vox();
    [[-9, 34, -2], [4, 40, 3], [16, 30, -1], [-20, 42, 1], [28, 38, 0]].forEach(([cx, cy], n) => {
      for (let i = -7; i <= 7; i++) for (let j = 0; j <= 3; j++) for (let k = -2; k <= 2; k++) {
        const r = (i * i) / 49 + ((j - 1) * (j - 1)) / 6 + (k * k) / 6;
        if (r <= 1 + (hash(i + n, j, k) - 0.5) * 0.4) clouds.set(cx + i, cy + j, k + n * 3, hash(i, j, k + n) < 0.5 ? "#ffffff" : "#eef2f8");
      }
    });
    const cm = vox(clouds, 0.25, "#3a4266"); cm.position.set(0, -4, -15);
    // the land: grass near, rolling hills behind, and a few trees
    const land = new Vox();
    for (let i = -40; i <= 40; i++) for (let k = -48; k <= -1; k++) {
      const hill = Math.max(0, Math.round(1.3 * Math.sin(i * 0.12 + 1.3) + 1.0 * Math.sin(i * 0.05 - 0.6) + (k < -40 ? (-40 - k) * 0.3 : 0) - 0.5));
      for (let y = 0; y <= hill; y++) land.set(i, y, k, y === hill ? (hash(i, y, k) < 0.5 ? "#5fa83e" : "#55993a") : "#4a8a34");
    }
    const lm = vox(land, 0.35, "#1e3050"); lm.position.set(0, -0.36, 0);
    const trees = new Vox();
    const tree = (tx, tz, h, r) => {
      for (let y = 0; y < h; y++) trees.set(tx, y, tz, "#6b4528");
      for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) for (let k = -r; k <= r; k++)
        if (i * i + j * j * 1.2 + k * k <= r * r + 0.5) trees.set(tx + i, h + j, tz + k, hash(tx + i, j, tz + k) < 0.5 ? "#2f7a34" : "#3a8f3e");
    };
    [[-15, -38, 4, 2], [-6, -44, 5, 3], [4, -40, 4, 2], [12, -46, 5, 3], [19, -39, 4, 2], [-24, -45, 5, 3], [27, -44, 5, 3]].forEach((t) => tree(...t));
    const tm = vox(trees, 0.35, "#162640"); tm.position.set(0, -0.36, 0);
    function setDay(k) {
      skyMat.uniforms.day.value = k;
      const n = clamp(1 - k * 1.6);                                    // stars and moon fade out by morning
      starMat.opacity = n; moonMat.opacity = n; moonGlow.uniforms.amt.value = n;
      for (const t of tinted) t.mat.color.set("#ffffff").lerp(t.night, clamp(1 - k * 1.25));
    }
    setDay(day);
    return { setDay, group: g };
  }

  // ───────── 4b. furniture: pieces any room can use (his note, Dec 18: the rooms were bare) ─────────
  // Every piece keeps its boxes from sharing a face: overlapping boxes are inset or a hair thinner, so nothing flickers
  // (docs/3d-tricks.md, "No flicker where boxes cross"). Each returns a Group already in the scene.
  // ───────── 4c. furniture for any room (his note, Dec 18: rooms full like a YouTuber's set, never bare) ─────────
  // Each piece is a group built facing +z (into the room from a back wall); `face` turns it. Nothing shares a face plane
  // where it overlaps another box (no flicker): fronts and tops step out by a centimeter or more.
  const furnishMats = new Map();
  const fbox = (THREE, g, w, h, d, color, x, y, z, { cast = true, glow } = {}) => {
    const key = color + (glow || "");
    if (!furnishMats.has(key)) furnishMats.set(key, new THREE.MeshLambertMaterial(glow ? { color, emissive: new THREE.Color(glow) } : { color }));
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), furnishMats.get(key));
    m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; g.add(m); return m;
  };
  const fgroup = (THREE, scene, x, y, z, face = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = face; scene.add(g); return g; };
  const BOOKS = ["#7a2f3a", "#2f4a7a", "#3f6b4a", "#c9a24a", "#5b2d86", "#8a5a32", "#e8e0cc", "#a33a2a", "#264a5a", "#d9cdb0", "#6a7a3a"];
  /** A row of books standing from x0 to x1 on a board at height y, their backs at depth zb. */
  function bookRow(THREE, g, x0, x1, y, zb, seed, maxH = 0.24) {
    let x = x0, k = seed * 31;
    while (x < x1 - 0.03) {
      if (hash(k, seed, 1) < 0.1 && x1 - x > 0.24) {                 // now and then a little stack lying down
        for (let s = 0; s < 3; s++) fbox(THREE, g, 0.2 - s * 0.02, 0.03, 0.15 - s * 0.01, BOOKS[(k + s) % BOOKS.length], x + 0.11 + s * 0.006, y + 0.015 + s * 0.031, zb + 0.08);
        x += 0.25; k += 3; continue;
      }
      const w = 0.03 + hash(k, 2, seed) * 0.028, h = Math.min(maxH, 0.13 + hash(k, 3, seed) * 0.11), d = 0.12 + hash(k, 4, seed) * 0.05;
      if (x + w > x1) break;
      fbox(THREE, g, w, h, d, BOOKS[Math.floor(hash(k, 5, seed) * BOOKS.length)], x + w / 2, y + h / 2, zb + d / 2);
      x += w + 0.004; k++;
    }
  }
  const furnish = {
    /** A wooden stool. h: its top. A seated person (pose: sit) goes on a mark at [x, h, z]: his sit pose rests on its seat. */
    stool(THREE, scene, x, z, { h = 0.12, color = "#8a5a32", dark = "#6e4526", w = 0.3 } = {}) {
      const g = fgroup(THREE, scene, x, 0, z);
      fbox(THREE, g, w, 0.035, w, color, 0, h - 0.0225, 0);              // the top, a hair below the person's seat
      const i = w / 2 - 0.035;
      for (const sx of [-i, i]) for (const sz of [-i, i]) fbox(THREE, g, 0.035, h - 0.04, 0.035, dark, sx, (h - 0.04) / 2, sz);
      if (h > 0.15) for (const sz of [-i, i]) fbox(THREE, g, 2 * i - 0.034, 0.025, 0.025, dark, 0, h * 0.35, sz);   // a rung on the tall ones
      return g;
    },
    /** A potted plant, a different kind in each room: bush, tall (a little tree), snake (upright blades), fern
     *  (wide and drooping), flowers (a vase of blooms; `bloom` their color). */
    plant(THREE, scene, x, z, { size = 1, y = 0, parent, tall = false, kind = tall ? "tall" : "bush", bloom = "#e8574a", pot = "#b8643a" } = {}) {
      const v = new Vox(), dk = "#" + new THREE.Color(pot).multiplyScalar(0.84).getHexString();
      if (kind === "flowers") v.box(-2, 0, -2, 2, 7, 2, (a, b2, c) => (b2 > 5 ? dk : pot));
      else v.box(-3, 0, -3, 3, 5, 3, (a, b2, c) => (b2 === 5 ? dk : hash(a, b2, c) < 0.5 ? pot : dk));
      const leaf = (a, b2, c) => (hash(c, a, b2) < 0.5 ? "#3f8a3e" : "#2f7334");
      if (kind === "snake") {                                              // upright blades, yellow at the edge
        for (let k = 0; k < 9; k++) { const a = Math.round((hash(k, 1, 9) - 0.5) * 5), c = Math.round((hash(k, 2, 9) - 0.5) * 5), h = 12 + Math.round(hash(k, 3, 9) * 12);
          for (let b2 = 6; b2 <= 6 + h; b2++) { v.set(a, b2, c, b2 % 4 ? "#3a7a48" : "#2f6238"); if (b2 < 4 + h) v.set(a + 1, b2, c, "#c9c45a"); } }
      } else if (kind === "fern") {                                        // fronds arching out and down
        for (let k = 0; k < 12; k++) { const ang = k * 0.524 + hash(k, 4, 2), len = 8 + hash(k, 5, 2) * 4;
          for (let s = 0; s <= len; s++) { const u = s / len, a = Math.round(Math.cos(ang) * s), c = Math.round(Math.sin(ang) * s), b2 = Math.round(7 + Math.sin(u * 2.4) * 7);
            v.set(a, b2, c, s % 2 ? "#4a9a46" : "#357a38"); if (s > 2) v.set(a, b2 - 1, c, "#2f6f33"); } }
      } else if (kind === "flowers") {
        for (let k = 0; k < 7; k++) { const a = Math.round((hash(k, 6, 3) - 0.5) * 8), c = Math.round((hash(k, 7, 3) - 0.5) * 8), h = 13 + Math.round(hash(k, 8, 3) * 6);
          for (let b2 = 8; b2 < h; b2++) v.set(Math.round(a * (b2 - 8) / (h - 8)), b2, Math.round(c * (b2 - 8) / (h - 8)), "#3f8a3e");
          v.box(a - 1, h, c - 1, a + 1, h + 1, c + 1, k % 3 === 2 ? "#f4efe2" : bloom); v.set(a, h + 2, c, "#f0c040"); }
      } else {
        const top = kind === "tall" ? 30 : 17, mid = kind === "tall" ? 20 : 11, ry = kind === "tall" ? 11 : 6.5;
        if (kind === "tall") for (let b2 = 6; b2 < 12; b2++) v.set(0, b2, 0, "#5a4028");
        for (let a = -6; a <= 6; a++) for (let b2 = 6; b2 <= top; b2++) for (let c = -6; c <= 6; c++) {
          const r = Math.hypot(a / 6, (b2 - mid) / ry, c / 6);
          if (r <= 1 && hash(a, b2, c) < 0.78 - r * 0.35) v.set(a, b2, c, leaf(a, b2, c));
        }
      }
      const m = v.mesh(THREE, 0.035 * size); m.position.set(x, y, z); (parent || scene).add(m); return m;
    },
    /** Ivy in a hanging pot: its cord from the ceiling (ceil), the pot at height y, vines trailing down. */
    ivy(THREE, scene, x, y, z, { ceil = 3, size = 1 } = {}) {
      const g = fgroup(THREE, scene, x, 0, z);
      fbox(THREE, g, 0.01, ceil - y - 0.12, 0.01, "#6a5a40", 0, (ceil + y + 0.12) / 2, 0, { cast: false });
      const v = new Vox(); v.box(-3, 0, -3, 3, 3, 3, "#e8e0cc");
      for (let k = 0; k < 10; k++) { const ang = k * 0.63, len = 6 + Math.round(hash(k, 1, 4) * 12), a = Math.round(Math.cos(ang) * 4), c = Math.round(Math.sin(ang) * 4);
        v.set(Math.round(a * 0.7), 4, Math.round(c * 0.7), "#3f8a3e");
        for (let s = 0; s < len; s++) v.set(a + (s % 5 === 4 ? 1 : 0), 3 - s, c, s % 3 ? "#3f8a3e" : "#57a44e"); }
      v.box(-2, 4, -2, 2, 5, 2, (a, b2, c) => (hash(a, b2, c) < 0.5 ? "#3f8a3e" : "#2f7334"));
      const m = v.mesh(THREE, 0.03 * size); m.position.set(0, y, 0); g.add(m); return g;
    },
    /** A table lamp (on a shelf, a desk, a nightstand): its foot at (x, y, z). */
    tableLamp(THREE, scene, x, y, z, { shade = "#f2dfb0", base = "#c9a24a", parent, lit = true } = {}) {
      const g = fgroup(THREE, parent || scene, x, y, z);
      fbox(THREE, g, 0.1, 0.03, 0.1, base, 0, 0.015, 0); fbox(THREE, g, 0.04, 0.17, 0.04, base, 0, 0.115, 0);
      fbox(THREE, g, 0.2, 0.15, 0.2, shade, 0, 0.27, 0, lit ? { glow: "#a07030" } : {});
      return g;
    },
    /** A wall lamp: a little arm and a glowing shade, its back on the wall at depth z. */
    sconce(THREE, scene, x, y, z, { shade = "#ffe3a0", face = 0 } = {}) {
      const g = fgroup(THREE, scene, x, y, z, face);
      fbox(THREE, g, 0.06, 0.12, 0.02, "#4a2f1c", 0, 0, 0.01); fbox(THREE, g, 0.025, 0.025, 0.09, "#4a2f1c", 0, -0.03, 0.06);
      fbox(THREE, g, 0.11, 0.13, 0.11, shade, 0, 0.05, 0.11, { glow: "#c08a30", cast: false });
      return g;
    },
    /** A blessed palm tucked behind a cross (from Palm Sunday): (x, y) is the middle of the cross, z just in front of the wall. */
    palm(THREE, scene, x, y, z) {
      const g = fgroup(THREE, scene, x, y, z);
      for (const [dx, rot, len] of [[-0.09, 0.5, 0.5], [0.1, -0.42, 0.46], [-0.02, 0.12, 0.56]]) {
        const m = fbox(THREE, g, 0.035, len, 0.008, "#9aa84a", dx, 0.02, 0.004 + Math.abs(rot) * 0.004, { cast: false }); m.rotation.z = rot; }
      return g;
    },
    /** A rosary hanging from a peg on the wall: a loop of beads and a little cross below. */
    rosary(THREE, scene, x, y, z, { bead = "#3a2a5a", face = 0 } = {}) {
      const g = fgroup(THREE, scene, x, y, z, face);
      fbox(THREE, g, 0.025, 0.025, 0.04, "#4a2f1c", 0, 0, 0.02);
      for (let k = 0; k < 14; k++) { const a = (k / 14) * Math.PI * 2; fbox(THREE, g, 0.016, 0.016, 0.016, k % 5 === 0 ? "#c9a24a" : bead, Math.sin(a) * 0.055, -0.1 + Math.cos(a) * 0.1, 0.03, { cast: false }); }
      for (let k = 0; k < 3; k++) fbox(THREE, g, 0.016, 0.016, 0.016, bead, 0, -0.225 - k * 0.025, 0.03, { cast: false });
      fbox(THREE, g, 0.018, 0.075, 0.012, "#c9a24a", 0, -0.335, 0.03, { cast: false }); fbox(THREE, g, 0.05, 0.018, 0.013, "#c9a24a", 0, -0.32, 0.03, { cast: false });
      return g;
    },
    /** A holy water font on the wall by a door: a little shell bowl under a cross. */
    holyWater(THREE, scene, x, y, z, { face = 0 } = {}) {
      const g = fgroup(THREE, scene, x, y, z, face);
      fbox(THREE, g, 0.11, 0.2, 0.02, "#f4efe2", 0, 0.05, 0.01); fbox(THREE, g, 0.02, 0.09, 0.012, "#c9a24a", 0, 0.08, 0.026, { cast: false }); fbox(THREE, g, 0.06, 0.02, 0.013, "#c9a24a", 0, 0.095, 0.026, { cast: false });
      fbox(THREE, g, 0.13, 0.05, 0.08, "#f4efe2", 0, -0.045, 0.05); fbox(THREE, g, 0.09, 0.012, 0.05, "#7ab8e0", 0, -0.016, 0.053, { cast: false });
      return g;
    },
    /** A framed holy picture: an emblem, never a face. kind: heart (the Sacred Heart: a heart, flames, a cross),
     *  marian (the M under a cross, with stars), or cross (a gold cross with rays). */
    holyPicture(THREE, scene, x, y, z, { kind = "heart", w = 0.3, frame = "#c9a24a", face = 0 } = {}) {
      const W = 13, H = 17, h = w * H / W, g = fgroup(THREE, scene, x, y, z, face), v = new Vox();
      fbox(THREE, g, w + 0.05, h + 0.05, 0.03, frame, 0, 0, 0.015);
      const bg = kind === "marian" ? "#2f4a8a" : kind === "heart" ? "#f2e6c8" : "#7a2f3a", gold = "#e0b040";
      for (let a = 0; a < W; a++) for (let b = 0; b < H; b++) v.set(a, b, 0, bg);
      const cross = (cx, top, len, arm) => { for (let b = top - len + 1; b <= top; b++) v.set(cx, b, 0, gold); for (let a = cx - arm; a <= cx + arm; a++) v.set(a, top - Math.max(1, Math.round(len / 3)), 0, gold); };
      if (kind === "heart") {
        for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) { const X = a / 3.7, Y = (b + 0.6) / 3.7; if ((X * X + Y * Y - 1) ** 3 - X * X * Y ** 3 <= 0) v.set(6 + a, 6 + b, 0, "#c0262d"); }
        for (const [a, b] of [[5, 11], [6, 11], [7, 11], [6, 12], [5, 12], [7, 12]]) v.set(a, b, 0, a === 6 ? "#f0c040" : "#ef8a2a");   // flames
        cross(6, 16, 4, 1);
        for (const a of [3, 4, 8, 9]) v.set(a, 7, 0, "#6a3a1e"); for (const a of [4, 5, 6, 7, 8]) v.set(a, 8 - (a % 2), 0, "#6a3a1e");   // the crown of thorns across it
        for (const [a, b] of [[1, 3], [11, 3], [0, 9], [12, 9], [1, 14], [11, 14]]) v.set(a, b, 0, gold);                                  // rays
      } else if (kind === "marian") {
        for (let b = 2; b <= 8; b++) { v.set(3, b, 0, gold); v.set(9, b, 0, gold); } v.set(4, 7, 0, gold); v.set(5, 6, 0, gold); v.set(6, 5, 0, gold); v.set(7, 6, 0, gold); v.set(8, 7, 0, gold);
        for (let a = 2; a <= 10; a++) v.set(a, 9, 0, gold);
        cross(6, 15, 6, 2);
        for (const [a, b] of [[1, 15], [11, 15], [0, 11], [12, 11], [1, 1], [11, 1], [6, 0]]) v.set(a, b, 0, "#fff3c4");                     // stars
      } else { cross(6, 14, 12, 3); for (const [a, b] of [[2, 14], [10, 14], [1, 5], [11, 5], [3, 2], [9, 2]]) v.set(a, b, 0, gold); }
      const pic = v.mesh(THREE, w / W, { shadow: false }); pic.scale.z = 0.3; pic.position.set(-w / 2 + w / W / 2, -h / 2 + w / W / 2, 0.031); g.add(pic);
      return g;
    },
    /** His statue (cells from three.mjs: opts.statues.mary) in his own colors, small, like a painted home statue: feet at (x, y, z). */
    statue(THREE, scene, cells, x, y, z, { S = 0.045, face = 0 } = {}) {
      if (!cells) return null;
      const f = Array.isArray(cells[0]?.[0]) ? cells[0] : cells, tall = Math.max(...f.map((c) => c[1])) + 0.5, s = S * (tall > 12 ? 8 / Math.round(tall / 8) / 8 : 1);
      const m4 = new THREE.Matrix4(), col = new THREE.Color(), mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(s, s, s), new THREE.MeshLambertMaterial({ color: 0xffffff }), f.length);
      const MARK = { "#cccc99": "#f0d8c0", "#fad689": "#f0d8c0", "#00ff00": "#f0d8c0", "#0066ff": "#2a1a10" };          // his skin and eye markers
      f.forEach(([cx, cy, cz, c], j) => { m4.makeTranslation(cx * s, cy * s, cz * s); mesh.setMatrixAt(j, m4); const k = String(c).toLowerCase(); mesh.setColorAt(j, col.set(MARK[k] || k)); });
      mesh.castShadow = true; mesh.position.set(x, y, z); mesh.rotation.y = face; scene.add(mesh); return mesh;
    },
    /** A votive candle in colored glass. */
    votive(THREE, scene, x, y, z, { color = "#b01e28", parent } = {}) {
      const g = fgroup(THREE, parent || scene, x, y, z);
      fbox(THREE, g, 0.06, 0.08, 0.06, color, 0, 0.04, 0, { glow: "#" + new THREE.Color(color).multiplyScalar(0.45).getHexString() }); fbox(THREE, g, 0.015, 0.025, 0.015, "#ffd27a", 0, 0.09, 0, { glow: "#ffb030", cast: false });
      return g;
    },
    /**
     * Stools round a supper table for a family of any size (his note, Dec 19: big families, grandparents, a priest, monk
     * or nun as a guest). The table's middle is (cx, cz), `len` long and `depth` deep. Seats: back-1… (facing the
     * camera), end-l and end-r (the heads of the table), front-1… (backs to the camera: for kids; fill the outer ones first). A stool is built
     * for each seat someone in `spec.cast` sits on (children's taller), or the first four when nobody is cast.
     * Returns { marks, solids, solidNames } to merge into the set's.
     */
    supper(THREE, scene, spec, { cx = 0, cz = -0.7, len = 1.6, depth = 0.9 } = {}) {
      const big = len > 2, seats = {}, hx = len / 2;
      const back = big ? [-1.12, -0.45, 0.45, 1.12] : [-Math.max(0.42, len * 0.31), Math.max(0.42, len * 0.31)];
      const front = big ? [-0.86, 0.86, -0.3, 0.3] : [-0.55, 0.55];   // the outer ones first: the middle of the table stays in view
      back.forEach((x, k) => { seats[`back-${k + 1}`] = [cx + x, cz - depth / 2 - 0.27, 0]; });
      seats["end-l"] = [cx - hx - 0.42, cz, Math.PI / 2]; seats["end-r"] = [cx + hx + 0.42, cz, -Math.PI / 2];   // far enough that seated knees stay out of the table (his note, Dec 19)
      front.forEach((x, k) => { seats[`front-${k + 1}`] = [cx + x, cz + depth / 2 + 0.27, Math.PI]; });
      const alias = { "dad-seat": big ? "back-2" : "back-1", "mom-seat": big ? "back-3" : "back-2", "kid-seat": "end-l", "sis-seat": "end-r" };
      const who = {};                                                    // seat → the one sitting there
      for (const c of Object.values(spec?.cast || {})) { const s = alias[c?.mark] || c?.mark; if (seats[s]) who[s] = c; }
      const empty = !Object.keys(spec?.cast || {}).length;   // stools for an empty room (the set tour); a lesson whose people stand gets none
      const used = Object.keys(who).length || !empty ? who : { [alias["dad-seat"]]: {}, [alias["mom-seat"]]: {}, "end-l": { body: "child" }, "end-r": { body: "child" } };
      const height = (c) => 0.12 + (1 - (c?.size ?? (/^child/.test(c?.body || "") ? 0.8 : 1))) * 0.4;   // the smaller the person, the taller the stool (a teen: the grown-up's model at 0.9)
      const marks = {}, solids = [], solidNames = [];
      for (const [name, [x, z, face]] of Object.entries(seats)) {
        const h = used[name] ? height(used[name]) : 0.12;
        marks[name] = { pos: [x, h, z], face };
        if (used[name]) { this.stool(THREE, scene, x, z, { h }); solids.push([x, z, 0.3, 0.3, h]); solidNames.push("a stool"); }
      }
      for (const [a, s] of Object.entries(alias)) marks[a] = marks[s];
      return { marks, solids, solidNames };
    },
    /** A framed family photo on a wall: (x, y) on the wall's face at depth z. */
    photo(THREE, scene, x, y, z, { w = 0.26, h = 0.2, frame = "#6e4526", seed = 1, face = 0 } = {}) {
      const g = fgroup(THREE, scene, x, y, z, face);
      fbox(THREE, g, w + 0.04, h + 0.04, 0.025, frame, 0, 0, 0);
      // a tiny voxel picture: sky, a green hill and two or three little people
      const v = new Vox(), W = 12, H = 9;
      for (let a = 0; a < W; a++) for (let b2 = 0; b2 < H; b2++) v.set(a, b2, 0, b2 < 3 ? "#6a9a4a" : seed % 3 === 2 ? "#e8c890" : "#a9cdea");
      const tops = [["#3a2414", "#3f6fb0"], ["#6a3a1e", "#c0262d"], ["#5a3a1e", "#f0b632"]];
      [2, 5, 8].slice(0, 2 + (seed % 2)).forEach((a, k) => {             // a grown-up (taller) or a child: shirt, face, hair
        const [hair, shirt] = tops[(k + seed) % 3], t = k === 2 ? 0 : 1;
        for (let b2 = 2; b2 <= 3 + t; b2++) v.set(a, b2, 0, shirt);
        v.set(a, 4 + t, 0, "#e2b085"); v.set(a, 5 + t, 0, hair);
      });
      const pic = v.mesh(THREE, w / W, { shadow: false }); pic.scale.z = 0.3; pic.position.set(-w / 2, -h / 2 + (h - H * w / W) / 2, 0.013); g.add(pic);
      return g;
    },
    /** Curtains on both sides of a window centered at wx (width ww, from y0 to y1), hanging just in front of depth z. */
    curtains(THREE, scene, wx, ww, y0, y1, z, { color = "#7a2f3a", rod = "#4a2f1c" } = {}) {
      const g = fgroup(THREE, scene, 0, 0, 0), light = "#" + new THREE.Color(color).lerp(new THREE.Color("#ffffff"), 0.16).getHexString();
      fbox(THREE, g, ww + 0.7, 0.035, 0.035, rod, wx, y1 + 0.1, z + 0.06, { cast: false });
      for (const s of [-1, 1]) for (let k = 0; k < 4; k++)                // each side four folds, every other one a little forward
        fbox(THREE, g, 0.075, y1 - y0 + 0.08 - k * 0.003, 0.03, k % 2 ? color : light, wx + s * (ww / 2 + 0.06 + k * 0.07), (y0 + y1) / 2 + 0.04, z + 0.02 + (k % 2) * 0.018, { cast: false });
      return g;
    },
    /** A floating wall shelf (its back on the wall at depth z): books, and at one end a candle, a little vase or plant. */
    shelf(THREE, scene, x, y, z, w = 0.9, { seed = 1, face = 0, wood = "#7a4b28", things = true, books = true } = {}) {
      const g = fgroup(THREE, scene, x, y, z, face);
      fbox(THREE, g, w, 0.035, 0.22, wood, 0, 0, 0.11);
      for (const sx of [-w / 2 + 0.1, w / 2 - 0.1]) fbox(THREE, g, 0.03, 0.12, 0.03, "#4a2f1c", sx, -0.075, 0.025);
      const flip = seed % 2 ? -1 : 1, end = things ? w * 0.42 : 0;           // books on one side, little things on the other
      if (books) bookRow(THREE, g, flip > 0 ? -w / 2 + 0.03 : -w / 2 + end + 0.02, flip > 0 ? w / 2 - end - 0.02 : w / 2 - 0.03, 0.0175, 0.02, seed);
      if (things) {
        const cx = flip * (w / 2 - end / 2);
        if (seed % 3 === 0) { fbox(THREE, g, 0.07, 0.12, 0.07, "#f2eadc", cx - 0.08, 0.078, 0.11); fbox(THREE, g, 0.012, 0.025, 0.012, "#ffd27a", cx - 0.08, 0.152, 0.11, { glow: "#ffb030", cast: false }); }
        else { fbox(THREE, g, 0.08, 0.13, 0.08, seed % 3 === 1 ? "#2f6a8a" : "#c9a24a", cx - 0.08, 0.083, 0.11); fbox(THREE, g, 0.05, 0.03, 0.05, seed % 3 === 1 ? "#3d7a9a" : "#d9b45a", cx - 0.08, 0.162, 0.11); }
        this.plant(THREE, scene, cx + 0.09, 0.11, { size: 0.32, y: 0.0175, parent: g });
      }
      return g;
    },
    /** A bookcase against a wall: its back at depth z (or turned by `face`), full of books, a plant on top. */
    bookcase(THREE, scene, x, z, { w = 0.9, h = 1.7, d = 0.3, face = 0, seed = 1, wood = "#7a4b28", top = "bush" } = {}) {
      const g = fgroup(THREE, scene, x, 0, z, face), t = 0.035;
      for (const sx of [-w / 2 + t / 2, w / 2 - t / 2]) fbox(THREE, g, t, h, d, wood, sx, h / 2, d / 2);
      fbox(THREE, g, w + 0.03, t, d + 0.02, wood, 0, h + t / 2, d / 2 + 0.01);
      fbox(THREE, g, w - 2 * t, h - 0.02, 0.012, "#5a3a20", 0, h / 2, 0.006, { cast: false });   // the back panel
      const n = Math.max(3, Math.round(h / 0.38)), step = (h - 0.08) / n;
      for (let k = 0; k < n; k++) {
        const y = 0.06 + k * step;
        fbox(THREE, g, w - 2 * t, 0.03, d - 0.032, wood, 0, y, 0.012 + (d - 0.032) / 2);
        bookRow(THREE, g, -w / 2 + t + 0.015, w / 2 - t - 0.015 - (k % 2 ? 0.18 : 0), y + 0.015, 0.03, seed * 5 + k, step - 0.05);
        if (k % 2) this.plant(THREE, scene, w / 2 - t - 0.1, d / 2, { size: 0.3, y: y + 0.015, parent: g });
      }
      if (top) this.plant(THREE, scene, w / 2 - 0.2, d / 2, { size: 0.5, y: h + t, parent: g, kind: top === true ? "bush" : top });
      return g;
    },
    /** A low sideboard against a wall (back at depth z): two doors, knobs, and a lamp and a few things on top. */
    sideboard(THREE, scene, x, z, { w = 1.1, h = 0.7, d = 0.36, face = 0, wood = "#7a4b28", seed = 1 } = {}) {
      const g = fgroup(THREE, scene, x, 0, z, face);
      const bh = h - 0.085, by = 0.05 + bh / 2;
      fbox(THREE, g, w, bh, d, wood, 0, by, d / 2);
      fbox(THREE, g, w + 0.04, 0.035, d + 0.03, "#5e3a1e", 0, h - 0.0175, d / 2 + 0.015);
      for (const sx of [-w / 4, w / 4]) { fbox(THREE, g, w / 2 - 0.05, bh - 0.1, 0.015, "#8a5a32", sx, by, d + 0.0075); fbox(THREE, g, 0.025, 0.025, 0.02, "#d9b45a", sx + (sx < 0 ? w / 4 - 0.06 : -w / 4 + 0.06), h / 2 + 0.02, d + 0.025); }
      for (const sx of [-w / 2 + 0.05, w / 2 - 0.05]) fbox(THREE, g, 0.04, 0.05, 0.04, "#4a2f1c", sx, 0.025, d / 2);
      // a little lamp, a stack of books, a bowl
      fbox(THREE, g, 0.08, 0.2, 0.08, "#c9a24a", -w / 2 + 0.2, h + 0.1, d / 2); fbox(THREE, g, 0.24, 0.16, 0.24, "#f2dfb0", -w / 2 + 0.2, h + 0.27, d / 2, { glow: "#a07030" });
      for (let s = 0; s < 3; s++) fbox(THREE, g, 0.22 - s * 0.02, 0.035, 0.16, BOOKS[(seed + s * 3) % BOOKS.length], 0.05 + s * 0.006, h + 0.0175 + s * 0.036, d / 2);
      fbox(THREE, g, 0.18, 0.06, 0.18, "#2f6a8a", w / 2 - 0.2, h + 0.03, d / 2); fbox(THREE, g, 0.1, 0.03, 0.1, "#d86b3a", w / 2 - 0.2, h + 0.075, d / 2);
      return g;
    },
    /** A red oil lamp (lampada) hanging on three thin chains before an icon or a cross: its cup at height y. */
    lampada(THREE, scene, x, y, z) {
      const g = fgroup(THREE, scene, x, y, z);
      fbox(THREE, g, 0.08, 0.08, 0.08, "#b01e28", 0, 0, 0, { glow: "#801010" });
      fbox(THREE, g, 0.1, 0.02, 0.1, "#d9b45a", 0, -0.05, 0); fbox(THREE, g, 0.015, 0.02, 0.015, "#ffd27a", 0, 0.05, 0, { glow: "#ffb030", cast: false });
      for (const [cx, cz] of [[-0.035, -0.02], [0.035, -0.02], [0, 0.035]]) fbox(THREE, g, 0.006, 0.22, 0.006, "#c9a24a", cx, 0.15, cz, { cast: false });
      return g;
    },
    /** Hanging bulbs on long cords from the ceiling (ceil), their warm glow at height y. */
    pendant(THREE, scene, x, y, z, { ceil = 3, shade } = {}) {
      const g = fgroup(THREE, scene, x, 0, z);
      fbox(THREE, g, 0.012, ceil - y - 0.07, 0.012, "#222", 0, (ceil + y + 0.07) / 2, 0, { cast: false });
      fbox(THREE, g, 0.04, 0.05, 0.04, "#3a3a3a", 0, y + 0.07, 0, { cast: false });
      fbox(THREE, g, 0.07, 0.09, 0.07, "#ffe3a0", 0, y, 0, { glow: "#e0a040", cast: false });
      if (shade) { fbox(THREE, g, 0.3, 0.05, 0.3, shade, 0, y + 0.03, 0, { cast: false }); fbox(THREE, g, 0.2, 0.06, 0.2, shade, 0, y + 0.085, 0, { cast: false }); }   // a wide shade
      else for (const sx of [-1, 1]) fbox(THREE, g, 0.006, 0.12, 0.09, "#2a2a2a", sx * 0.05, y - 0.005, 0, { cast: false });   // or a little wire cage
      return g;
    },
    /** A round wall clock (an eight-sided voxel round), its face at depth z. */
    clock(THREE, scene, x, y, z, { r = 0.17, rim = "#4a2f1c", face = 0 } = {}) {
      const g = fgroup(THREE, scene, x, y, z, face);
      fbox(THREE, g, r * 2, r * 1.2, 0.03, rim, 0, 0, 0.015); fbox(THREE, g, r * 1.2, r * 2, 0.03, rim, 0, 0, 0.015);
      fbox(THREE, g, r * 1.7, r * 1.0, 0.03, "#f4efe2", 0, 0, 0.025, { cast: false }); fbox(THREE, g, r * 1.0, r * 1.7, 0.03, "#f4efe2", 0, 0, 0.026, { cast: false });
      fbox(THREE, g, 0.012, r * 0.7, 0.008, "#222", 0, r * 0.3, 0.047, { cast: false });
      const hand = fbox(THREE, g, 0.014, r * 0.5, 0.008, "#222", r * 0.17, r * 0.12, 0.05, { cast: false }); hand.rotation.z = -1.1;
      return g;
    },
    /** A rug on the floor: a border and a field with two stripes, each layer a few millimeters higher. */
    rug(THREE, scene, x, z, w, d, { colors = ["#7a2f3a", "#d9b45a", "#2f4a7a"], face = 0 } = {}) {
      const g = fgroup(THREE, scene, x, 0, z, face);
      fbox(THREE, g, w, 0.008, d, colors[0], 0, 0.004, 0, { cast: false });
      fbox(THREE, g, w - 0.14, 0.008, d - 0.14, colors[2], 0, 0.007, 0, { cast: false });
      for (const s of [-1, 1]) fbox(THREE, g, w - 0.24, 0.008, 0.05, colors[1], 0, 0.01, s * (d / 2 - 0.2), { cast: false });
      return g;
    },
  };

  // ───────── 4d-1. the same animals, sculpted from small blocks (his note, Dec 28: "some older animals are low voxel"; the horse is "a good middle ground") ─────────
  // Each keeps its colors, size and stance from ANIMALS, about as many blocks as the horse has: three to a box unit. Measured in those units, looking toward +z.
  // blob: a block with rounded corners (p: 2 round, 5 square); chain: blobs from one point to another; eyes: one dark block at each front corner of the face, with white beside it.
  // pets:begin (the games' cats and dogs are built from this same code: node tools/pets.mjs copies it into hub/public/games/diorama/animals.js and its copies)
  const SQ = 3;
  function sculptor(re = (c) => c) {
    const P = {}, part = (n) => (P[n] ??= { at: [0, 0, 0], m: new Map() }), shade = (hex, k) => "#" + [1, 3, 5].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * k))).toString(16).padStart(2, "0")).join("");
    const S = {
      P, c: (hex, k = 1) => shade(re(hex), k), at(n, x, y, z) { part(n).at = [x, y, z]; return S; },
      set(n, i, j, k, c) { part(n).m.set(i + "," + j + "," + k, [i, j, k, c]); },
      blob(n, x, y, z, rx, ry, rz, c, p = 4, keep) { const f = Math.floor, m = part(n).m; for (let i = f((x - rx) * SQ); i <= f((x + rx) * SQ); i++) for (let j = f((y - ry) * SQ); j <= f((y + ry) * SQ); j++) for (let k = f((z - rz) * SQ); k <= f((z + rz) * SQ); k++) { const a = (i + 0.5) / SQ, b = (j + 0.5) / SQ, d = (k + 0.5) / SQ; if (Math.abs((a - x) / rx) ** p + Math.abs((b - y) / ry) ** p + Math.abs((d - z) / rz) ** p > 1 || (keep && !keep(a, b, d, i, j, k))) continue; const col = typeof c === "function" ? c(a, b, d, i, j, k) : c; if (col) m.set(i + "," + j + "," + k, [i, j, k, col]); } return S; },
      box(n, x0, y0, z0, x1, y1, z1, c) { const r = (v) => Math.round(v * SQ); for (let i = r(x0); i < Math.max(r(x1), r(x0) + 1); i++) for (let j = r(y0); j < Math.max(r(y1), r(y0) + 1); j++) for (let k = r(z0); k < Math.max(r(z1), r(z0) + 1); k++) S.set(n, i, j, k, typeof c === "function" ? c((i + 0.5) / SQ, (j + 0.5) / SQ, (k + 0.5) / SQ) : c); return S; },
      two(f) { for (const s of [-1, 1]) f(s, (a, b) => (s > 0 ? [a, b] : [-b, -a])); return S; },
      chain(n, a, b, ra, rb, c, p = 4, N = 5) { for (let i = 0; i < N; i++) { const t = i / (N - 1), q = (u, v) => u + (v - u) * t; S.blob(n, q(a[0], b[0]), q(a[1], b[1]), q(a[2], b[2]), q(ra[0], rb[0]), q(ra[1], rb[1]), q(ra[2], rb[2]), c, p); } return S; },
      /** Draw on the front of what is there (nostrils, a mouth, a blaze). */
      face(n, x0, y0, x1, y1, c) { const r = (v) => Math.round(v * SQ), top = new Map(); for (const v of part(n).m.values()) if (v[0] >= r(x0) && v[0] < r(x1) && v[1] >= r(y0) && v[1] < Math.max(r(y1), r(y0) + 1)) { const q = top.get(v[0] + "," + v[1]); if (!q || q[2] < v[2]) top.set(v[0] + "," + v[1], v); } for (const v of top.values()) v[3] = c; return S; },
      /** Recolor what is there. */
      paint(n, f) { for (const v of part(n).m.values()) v[3] = f((v[0] + 0.5) / SQ, (v[1] + 0.5) / SQ, (v[2] + 0.5) / SQ, v[3], v) || v[3]; return S; },
      /** The four legs, each with its hoof or paw; `top`: what the thigh is made of. */
      legs(x, zs, hip, r, c, hoof, { up = 0.6, thigh = c, toe = 0 } = {}) { let n = 0; for (const s of [-1, 1]) for (const z of zs) { const L = "leg" + n++; S.at(L, s * x, hip, z); S.box(L, s * x - r, 0, z - r, s * x + r, hip + 0.35, z + r, c); S.box(L, s * x - r, 0, z - r, s * x + r, up, z + r + toe, hoof); S.blob(L, s * x, hip + 0.1, z, r + 0.24, 0.75, r + 0.3, thigh, 3.4); } return S; },
      /** A bird's leg and foot, a block clear of the other: webbed, or with three toes and a spur. */
      web(n, s, h, c, toes) { const x = (i) => (s > 0 ? i : -1 - i); for (let j = 0; j < h * SQ; j++) S.set(n, x(2), j, 0, c); for (const i of [1, 2, 3]) for (let k = toes ? (i === 2 ? -2 : 1) : -1; k <= (i === 2 ? 3 : 2); k++) S.set(n, x(i), 0, k, toes ? c : k === 2 && i === 2 ? S.c(c, 0.9) : c); return S; },
      /** Eyes at the front corners of a face: `w` half its width, `z` its front, `y` the bottom of the eye. */
      eyes(w, y, z, dark, lid, { white = "#fffaf2", h = 2, front = false } = {}) { const W = Math.round(w * SQ), Y = Math.round(y * SQ), Z = Math.round(z * SQ), H = S.P.head.at; S.lids = []; for (const s of [-1, 1]) { const i = (q) => (s > 0 ? W - 1 - q : -W + q); for (let j = 0; j < h; j++) { S.set("head", i(0), Y + j, Z - 1, dark); if (front) S.set("head", i(1), Y + j, Z - 1, white); S.set("head", i(0), Y + j, Z - 2, white); } S.lids.push([s * (W - 1) / SQ - H[0], (Y + h / 2) / SQ - H[1], (Z - 1) / SQ - H[2], 2.14 / SQ, (h + 0.1) / SQ, 2.14 / SQ, shade(lid, parseInt(lid.slice(1, 3), 16) < 90 ? 1.6 : 0.84)]); } return S; },
    };
    return S;
  }
  /** The cats and dogs (his picks, Dec 28): three cats (the old cat's shape in small blocks, a fluffy one, a kitten) in eight coats, and three dogs. */
  const PETS = (() => {
    const T = 1 / 3;
    const lids = (S, list) => { const H = S.P.head.at; S.lids = list.map(([x, y, z, h, c, w = 1]) => [x - H[0], y - H[1], z - H[2], (w + .14) * T, (h + .1) * T, 1.14 * T, c]); };
    // a box with its long edges trimmed by one block
    const slab = (S, n, x0, y0, z0, x1, y1, z1, c, cut = () => false) => { const r = (v) => Math.round(v * 3), [a, b, d, e, f, g] = [x0, y0, z0, x1, y1, z1].map(r); for (let i = a; i < e; i++) for (let j = b; j < f; j++) for (let k = d; k < g; k++) { const X = i === a || i === e - 1, Y = j === f - 1, B = j === b, Z = k === d || k === g - 1; if (cut(X, Y, B, Z, k === g - 1)) continue; S.set(n, i, j, k, typeof c === "function" ? c((i + .5) / 3, (j + .5) / 3, (k + .5) / 3, i, j, k) : c); } };
    const COATS = {
      ginger: { f: "#e08a38", d: "#c4702a", w: "#f7f1e6", eye: "#fff08a", stripes: 1 }, tuxedo: { f: "#32353d", d: "#282a31", w: "#f8f6f0", eye: "#9ff06b", bib: 1 },
      gray: { f: "#8d929c", d: "#6b707b", w: "#f1f1ee", eye: "#b8f07a", stripes: 1 }, calico: { f: "#f6efe2", d: "#e08a38", w: "#fffaf0", eye: "#ffe07a", patch: ["#e08a38", "#3a3430"] },
      siamese: { f: "#ecdcc0", d: "#5a4030", w: "#ecdcc0", eye: "#7fd0ff", points: "#5a4030", nose: "#2e1f18" }, black: { f: "#2b2c33", d: "#23242a", w: "#2b2c33", eye: "#ffd84a" }, white: { f: "#f6f2ea", d: "#e6e0d4", w: "#fffdf8", eye: "#86d4ff" }, brown: { f: "#9a6b42", d: "#6f4a2c", w: "#f3e6d0", eye: "#d8f07a", stripes: 1 } };
    const paint = (o) => (x, y, z, i, j, k) => { if (o.bib && z > .9 && y < 2.67 && Math.abs(x) < .68) return o.w; if (o.patch) { const p = Math.sin(x * 1.1 + z * 1.5 + 1) + Math.sin(y * 1.3 - z * 1.1); if (p > .95) return o.patch[0]; if (p < -1.0) return o.patch[1]; return o.f; } if (o.stripes && y > 2.0 && (((k % 4) + 4) % 4 === 1)) return o.d; return o.f; };
    const headPaint = (o) => (x, y, z, i, j, k) => (o.stripes && y > 4.3 && z > 1.6 && (i === 0 || i === -1) ? o.d : o.patch && x > 0 && y > 3.6 + Math.max(0, 1.6 - z) ? o.patch[0] : o.patch && x < -T && y > 3.3 + Math.max(0, z - 1.5) * 1.4 ? o.patch[1] : o.f);
    const ears = (S, o, y, tall, z = 1.33) => S.two((s, b) => { const c = o.points || (o.patch ? o.patch[s > 0 ? 0 : 1] : o.f), [x0, x1] = b(T, 1), [a, d] = b(2 * T, 1); S.box("head", x0, y, z, x1, y + T, z + 2 * T, c); S.box("head", a, y + T, z, d, y + (tall ? 3 : 2) * T, z + T * (tall ? 1 : 2), c); S.box("head", a, y, z + T, d, y + T, z + 2 * T, "#f0a0b0"); S.box("head", ...(s > 0 ? [T, y, z + T, 2 * T] : [-2 * T, y, z + T, -T]), y + T, z + 2 * T, c); });
    const eyes = (S, o, y, z, h = 2, pupil) => { const l = []; for (const s of [-1, 1]) { const i = s > 0 ? 1 : -2; for (let j = 0; j < h; j++) S.set("head", i, Math.round(y * 3) + j, Math.round(z * 3) - 1, o.eye); if (pupil) for (let j = 0; j < h; j++) S.set("head", s > 0 ? 2 : -3, Math.round(y * 3) + j, Math.round(z * 3) - 1, "#1b1c22"); l.push([s * (pupil ? 2 : 1.5) * T, y + h * T / 2, z - T / 2, h, S.c(o.f, parseInt(o.f.slice(1, 3), 16) < 90 ? 1.6 : .84), pupil ? 2 : 1]); } lids(S, l); };
    const leg = (S, o, zs, r0 = 2) => { let n = 0; const c = o.points || o.f, p = o.points || o.w; for (const s of [-1, 1]) for (const z of zs) { const L = "leg" + n++, x0 = s > 0 ? T : -1, x1 = s > 0 ? 1 : -T; S.at(L, s * .67, 1.4, z); S.box(L, x0, 0, z - T, x1, 1.67, z + T, c); S.box(L, x0, 0, z - T, x1, T, z + T, p); } };
    // B. the old cat's own shape, in small blocks
    const neat = (C) => (S) => { const o = COATS[C]; leg(S, o, [-1.33, 1.33]);
      slab(S, "body", -1, 1.33, -2, 1, 3.33, 2, paint(o), (X, Y, B, Z) => (X && Y) || (X && B) || (Z && (X || Y)));
      S.at("head", 0, 2.9, 1.1); slab(S, "head", -1, 2.67, .67, 1, 4.67, 2.67, headPaint(o), (X, Y, B, Z) => (X && Y) || (X && B && Z));
      slab(S, "head", -2 * T, 2.67, 2.67, 2 * T, 3.67, 3, o.points || o.w); S.box("head", -T, 3.33, 2.67, T, 3.67, 3, o.nose || "#eb889c"); S.box("head", -T, 2.67, 2.67, T, 3, 3, S.c(o.points || o.w, .84));
      eyes(S, o, 3.67, 2.67); ears(S, o, 4.67, 0);
      S.at("tail", 0, 2.9, -1.9); for (const [y, z, h] of [[2.67, -2.33, 2], [3, -2.67, 4], [4.33, -2.67, 1], [4.33, -3, 1]]) S.box("tail", -T / 2 - .17, y, z, T / 2 + .17, y + h * T, z + T, o.points || o.f); S.box("tail", -T, 4.67, -3, T, 5.33, -2.67, o.points || o.w); };
    // C. the fluffy cat: cheeks, a ruff and a plume for a tail
    const fluffy = (C) => (S) => { const o = COATS[C], c = paint(o); leg(S, o, [-1.33, 1.33]);
      S.blob("body", 0, 2.4, -.1, 1.3, 1.15, 2.1, c, 3); S.blob("body", 0, 2.3, 1.45, 1.05, 1.05, .8, o.points ? o.f : o.w, 2.8);
      S.at("head", 0, 3, 1.1); S.blob("head", 0, 3.75, 1.6, 1.36, 1.1, 1.1, headPaint(o), 3.4); S.two((s) => S.blob("head", s * 1.2, 3.2, 1.8, .5, .45, .55, o.f, 3)); slab(S, "head", -2 * T, 2.67, 2.67, 2 * T, 3.67, 3, o.points || o.w); S.box("head", -T, 3.33, 2.67, T, 3.67, 3, o.nose || "#eb889c"); S.box("head", -T, 2.67, 2.67, T, 3, 3, S.c(o.points || o.w, .84));
      slab(S, "head", -1, 3.33, 2.33, 1, 4.33, 2.67, headPaint(o)); slab(S, "head", -2 * T, 3.33, 2.67, 2 * T, 3.67, 3, o.points || o.w); S.box("head", -T, 3.33, 2.67, T, 3.67, 3, o.nose || "#eb889c"); eyes(S, o, 3.67, 2.67); ears(S, o, 4.67, 0);
      S.at("tail", 0, 2.7, -1.9); S.chain("tail", [0, 2.8, -2.1], [0, 4.6, -3.0], [.5, .5, .5], [.75, .7, .7], o.points || o.f, 2.8, 6); S.blob("tail", 0, 5.2, -3.0, .5, .55, .5, o.points || o.w, 2.8); };
    // D. the kitten: a big head on a small body
    const kitten = (C) => (S) => { const o = COATS[C]; leg(S, o, [-1, 1]);
      slab(S, "body", -1, 1, -1.67, 1, 2.67, 1.33, paint(o), (X, Y, B, Z) => (X && Y) || (X && B) || (Z && (X || Y)));
      S.at("head", 0, 2.4, .8); slab(S, "head", -4 * T, 2.33, 0, 4 * T, 4.67, 2.33, headPaint(o), (X, Y, B, Z) => (X && Y) || (X && B) || (X && Z) || (Y && Z)); slab(S, "head", -2 * T, 2.33, 2.33, 2 * T, 3, 2.67, o.points || o.w); S.box("head", -T, 2.67, 2.33, T, 3, 2.67, o.nose || "#eb889c");
      { const l = []; for (const s of [-1, 1]) { for (const i of [1, 2]) for (let j = 0; j < 3; j++) S.set("head", s > 0 ? i : -1 - i, 9 + j, 6, i === 1 && j < 2 ? "#1b1c22" : o.eye); l.push([s * 2 * T, 3.5, 2.33 - T / 2, 3, S.c(o.f, parseInt(o.f.slice(1, 3), 16) < 90 ? 1.6 : .84), 2]); } lids(S, l); }
      ears(S, { ...o }, 4.67, 0, .67); S.at("tail", 0, 2.3, -1.5); for (const [y, z, h] of [[2, -2, 2], [2.33, -2.33, 4]]) S.box("tail", -T, y, z, T, y + h * T, z + T, o.points || o.f); S.box("tail", -T, 3.67, -2.33, T, 4, -2, o.points || o.w); };
    const dog = (o) => (S) => { S.legs(.9, [-1.6, 1.5], 1.65, .34, o.leg, o.paw, { up: .45, toe: .33 }); S.blob("body", 0, 3.1, -.1, 1.3, 1.2, 2.4, o.coat, 3.6); S.blob("body", 0, 3.1, 1.7, 1.15, 1.15, .85, (x, y, z) => (z > 1.8 || y < 2.9 ? o.chest : o.coat(x, y, z)), 3.2);
      S.at("head", 0, 3.7, 1.5); S.blob("head", 0, 3.8, 1.6, 1.0, .75, .95, o.neck, 3.6); S.blob("head", 0, 4.9, 2.0, 1.3, 1.15, 1.2, o.head, 4.2); if (o.blaze) S.face("head", -T, 5, T, 6.1, o.blaze); S.blob("head", 0, 4.4, 3.4, .72, .6, .8, o.muzzle, 4); S.box("head", -T, 4.67, 4, T, 5, 4.34, "#241d19"); if (o.tongue) S.box("head", -T, 3.67, 3.67, T, 4, 4.34, o.tongue);
      S.two((s, b) => { const [a, c] = b(4 * T, 5 * T); S.box("head", a, 4, 1.67, c, 5.67, 2.67, o.ear); S.box("head", a, 3.67, 1.67, c, 4, 2.33, o.ear); const [p, q] = b(1, 5 * T); S.box("head", p, 5.67, 1.67, q, 6, 2.33, o.ear); });
      S.eyes(1, 4.67, 3.33, "#231c18", o.lid, { front: true }); S.at("tail", 0, 3.7, -2.2); S.chain("tail", [0, 3.7, -2.3], [0, 5.0, -3.0], [.4, .4, .4], [.36, .4, .36], o.tail, 3.4, 6); S.blob("tail", 0, 5.4, -3.05, .36, .4, .36, o.tip, 3.4); };
    const out = { "cat-a": neat("ginger"), "cat-b": neat("tuxedo") };
    for (const [k, f] of Object.entries({ neat, fluffy, kitten })) for (const C of Object.keys(COATS)) if (k !== "neat" || (C !== "ginger" && C !== "tuxedo")) out[`cat-${k}-${C}`] = f(C);
    out["dog-a"] = dog({ leg: "#bd7b38", paw: "#f4efe2", coat: (x, y) => (y < 2.3 ? "#f5ead6" : "#c88642"), chest: "#f5ead6", neck: "#c88642", head: "#c88642", muzzle: "#f5ead6", ear: "#7d4a22", tail: "#c88642", tip: "#c88642", tongue: "#e86b7f", lid: "#c88642" });
    out["dog-c"] = dog({ leg: "#f5efe6", paw: "#d8cfc2", coat: (x, y, z) => (y > 2.6 && z < 1 && z > -1.8 ? "#362f2c" : y > 3.3 ? "#b86b32" : "#f5efe6"), chest: "#f5efe6", neck: "#b86b32", head: "#b86b32", blaze: "#f5efe6", muzzle: "#f5efe6", ear: "#4d2f1a", tail: "#b86b32", tip: "#ffffff", lid: "#b86b32" });
    out["dog-b"] = (S) => {
        const f = S.c("#e3b26f"), b = S.c("#c9924d"), leg = S.c("#d8a45e"), w = S.c("#fbf3e3"), e = S.c("#7d4f28"), m = S.c("#4c382a");
        S.legs(0.9, [-1.7, 1.5], 1.7, 0.34, leg, S.c("#f7ecd7"), { up: 0.45, toe: 0.33 }); S.blob("body", 0, 3.25, -0.1, 1.35, 1.2, 2.5, (x, y, z) => (y > 4.0 && z < 1.2 ? b : y < 2.4 ? w : f), 3.6); S.blob("body", 0, 3.35, 1.75, 1.2, 1.2, 0.9, (x, y, z) => (z > 1.9 || y < 3 ? w : f), 3.2);
        S.at("head", 0, 3.9, 1.5); S.blob("head", 0, 3.95, 1.6, 1.05, 0.75, 0.95, f, 3.6); S.box("head", -1.0, 3.67, 0.8, 1.0, 4.0, 2.67, S.c("#c83838")); S.box("head", -0.34, 3.33, 2.67, 0.34, 3.67, 3.0, S.c("#e9ba42")); S.blob("head", 0, 5.15, 2.0, 1.3, 1.15, 1.2, f, 4.2); S.blob("head", 0, 4.6, 3.45, 0.72, 0.58, 0.85, (x, y) => (y < 4.4 ? w : m), 4); S.box("head", -0.34, 4.8, 4.2, 0.34, 5.13, 4.34, S.c("#241d19"));
        S.two((s, b2) => { for (const [a, c, y] of [[0.34, 1.33, 6.0], [0.34, 1.0, 6.33], [0.67, 1.0, 6.67]]) { const [x0, x1] = b2(a, c); S.box("head", x0, y, 1.33, x1, y + 0.33, 2.0, e); } });
        S.eyes(1, 5.0, 3.33, "#231c18", f, { front: true }); S.at("tail", 0, 3.8, -2.3); S.chain("tail", [0, 3.8, -2.4], [0, 4.8, -3.3], [0.45, 0.45, 0.45], [0.55, 0.6, 0.55], b, 3.4, 5); S.blob("tail", 0, 5.4, -3.35, 0.36, 0.42, 0.4, w, 3);
      };
    return out;
  })();
  // pets:end
  const SCULPT = (() => {
    const curl = (i, j, k) => (((i + j * 2) % 5) + 5) % 5 === 0 && ((k + j) & 1) === 0;   // the little shaded curls in wool
    const sheep = (S, o) => {
      const w = S.c(o.wool), hi = S.c(o.light), lo = S.c(o.wool, 0.88), f = S.c(o.face), wool = (x, y, z, i, j, k) => (y < o.low ? lo : curl(i, j, k) ? lo : curl(i + 2, j + 1, k + 1) ? hi : w);
      S.legs(1.15, [-1.5, 1.4], 1.75, 0.34, f, S.c(o.hoof), { up: 0.45, thigh: wool });
      S.blob("body", 0, 3.15, -0.1, o.w, 1.62, 2.55, wool, 3.2); for (const [x, y, z, r] of [[0, 4.65, -1.3, 1], [0, 4.7, 0.3, 1.05], [1.3, 3.9, -1.2, 0.95], [1.35, 3.8, 0.6, 0.95], [1.45, 2.9, -0.4, 0.8], [0.9, 3.3, -2.1, 0.8]]) for (const s of x ? [-1, 1] : [1]) S.blob("body", s * x, y, z, r, r * 0.62, r, wool, 2.4);   // the fleece is in puffs
      S.at("head", 0, 3.4, 1.4); S.blob("head", 0, 3.55, 1.6, 1.25, 1.25, 1.15, wool, 3); S.blob("head", 0, 3.95, 2.55, 1.02, 1.12, 1.1, f, 4.5); S.blob("head", 0, 3.35, 3.55, 0.7, 0.62, 0.62, S.c(o.nose), 4.5); S.face("head", -0.34, 3.0, 0.34, 3.32, S.c(o.nose, 0.7));
      S.blob("head", 0, 5.0, 2.2, 1.2, 0.62, 1.05, wool, 2.8); S.blob("head", 0, 4.95, 3.0, 0.7, 0.4, 0.5, wool, 2.8); S.two((s) => S.face("head", s > 0 ? 0.33 : -0.67, 3.34, s > 0 ? 0.67 : -0.33, 3.67, S.c(o.face, 0.6)));
      S.two((s) => { const n = s > 0 ? "ear1" : "ear0"; S.at(n, s * 1.0, o.ear, 2.2); S.blob(n, s * 1.5, o.ear - 0.12 - (o.droop || 0), 2.2, 0.62, 0.3 + (o.droop || 0), 0.36, f, 3.4); S.blob(n, s * 1.5, o.ear - 0.16 - (o.droop || 0), 2.45, 0.36, 0.17 + (o.droop || 0) * 0.6, 0.2, S.c("#c98a8c"), 4); });
      S.eyes(1, 3.99, 3.67, "#08090c", f, { front: true }); S.at("tail", 0, 3.8, -2.4); S.blob("tail", 0, 3.45, -2.75, 0.55, 0.75, 0.5, wool, 2.8);
    };
    const duck = (S, o) => {
      const b = S.c(o.body), lo = S.c(o.body, 0.88), feather = (x, y, z, i, j, k) => (((k + (j & 1) * 2) % 4 + 4) % 4 === 0 ? lo : b), F = S.c(o.foot);
      S.two((s) => { const n = s < 0 ? "leg0" : "leg1"; S.at(n, s * 0.67, 1.5, 0); S.web(n, s, 1.6, F); });
      S.blob("body", 0, 2.2, -0.05, 1.4, 1.05, 2.1, feather, 3); if (o.breast) S.blob("body", 0, 2.5, 1.15, 1.2, 0.95, 0.95, S.c(o.breast), 3); S.blob("body", 0, 2.75, -2.0, 0.75, 0.5, 0.75, S.c(o.tail), 3); S.box("body", -0.34, 3.0, -2.6, 0.34, 3.6, -2.3, S.c(o.tail));
      S.at("head", 0, 3.2, 1.3); if (o.ring) S.blob("head", 0, 3.2, 1.35, 0.88, 0.34, 0.85, S.c(o.ring), 4); else S.blob("head", 0, 3.1, 1.35, 0.9, 0.5, 0.88, b, 4); S.blob("head", 0, 4.3, 1.55, 1.05, 1.0, 1.05, (x, y, z, i, j, k) => (y > 4.9 && o.crown ? S.c(o.crown) : S.c(o.head)), 3.6);
      S.box("head", -0.67, 3.67, 2.33, 0.67, 4.0, 3.67, S.c(o.bill)); S.box("head", -0.34, 4.0, 2.33, 0.34, 4.33, 3.0, S.c(o.bill)); S.box("head", -0.67, 3.34, 2.33, 0.67, 3.67, 3.33, S.c(o.bill, 0.82)); S.eyes(1, 4.33, 2.33, "#16171b", S.c(o.head));
      S.two((s) => { const n = s > 0 ? "wing1" : "wing0"; S.at(n, s * 1.25, 2.9, -0.1); S.blob(n, s * 1.5, 2.25, -0.2, 0.36, 0.72, 1.45, (x, y, z) => (o.bar && z < -0.5 && y < 2.2 ? S.c(o.bar) : y < 1.95 ? S.c(o.wing, 0.82) : S.c(o.wing)), 3); S.box(n, s > 0 ? 1.33 : -1.67, 2.33, -2.0, s > 0 ? 1.67 : -1.33, 2.67, -1.4, S.c(o.wing, 0.82)); });
    };
    const rabbit = (S, o) => {
      const f = S.c(o.fur), lo = S.c(o.fur, 0.9), w = S.c("#ffffff"), pink = S.c("#f2b0bf"), coat = (x, y, z) => (o.band && z > 0.35 && z < 1.4 ? S.c(o.band) : y < 0.9 ? lo : f);
      S.at("back", 0, 0.7, -0.5).at("front", 0, 1.0, 1.1); S.two((s, b) => { const [x0, x1] = b(0.67, 1.33); S.box("back", x0, 0, -1.33, x1, 0.4, 0.33, S.c(o.feet)); S.blob("back", s * 1.0, 0.95, -0.75, 0.5, 0.85, 0.85, f, 3); const [a0, a1] = b(0.34, 1.0); S.box("front", a0, 0, 0.8, a1, 1.2, 1.33, S.c(o.paws)); S.box("front", a0, 0, 1.33, a1, 0.33, 1.67, S.c(o.paws)); });
      S.blob("body", 0, 1.65, -0.35, 1.28, 1.22, 1.55, coat, 2.8); S.blob("body", 0, 1.6, 0.75, 1.05, 1.0, 0.85, coat, 3); S.blob("body", 0, 1.4, -1.95, 0.5, 0.5, 0.45, w, 2.6);
      S.at("head", 0, 2.6, 0.7); S.blob("head", 0, 3.05, 1.2, 1.18, 1.0, 1.08, f, 3.6); S.blob("head", 0, 2.6, 2.0, 0.7, 0.45, 0.5, o.blaze ? S.c(o.blaze) : S.c(o.fur, 1.06), 3.4); if (o.blaze) S.face("head", -0.34, 3.0, 0.34, 4.0, S.c(o.blaze)); S.face("head", -0.34, 2.67, 0.34, 2.99, S.c("#f08ea6"));
      S.at("ears", 0, 4.0, 0.85); S.two((s, b) => { const [x0, x1] = b(0.34, 1.0); S.box("ears", x0, 3.7, 0.67, x1, 6.0, 1.0, f); S.box("ears", s > 0 ? 0.34 : -0.67, 6.0, 0.67, s > 0 ? 0.67 : -0.34, 6.33, 1.0, f); S.face("ears", s > 0 ? 0.34 : -0.67, 4.33, s > 0 ? 0.67 : -0.34, 5.67, pink); });
      S.eyes(1, 3.0, 2.0, "#1e1f24", f, { front: true });
    };
    return {
      ...PETS,
      "sheep-a": (S) => sheep(S, { wool: "#f5f1e6", light: "#fffaf0", face: "#363840", hoof: "#1e1f24", nose: "#4c4e59", w: 1.95, low: 2.0, ear: 4.35 }),
      "sheep-b": (S) => sheep(S, { wool: "#fbf6eb", light: "#fffdf8", face: "#3a3634", hoof: "#242120", nose: "#524c49", w: 2.1, low: 1.95, ear: 4.3, droop: 0.25 }),
      "goat-c": (S) => {
        const w = S.c("#ede8de"), lo = S.c("#e0d6c6"), d = S.c("#423a35"), k0 = S.c("#241e1a"), horn = S.c("#756a5e"), coat = (x, y, z, i, j, k) => (z > 0.55 + ((j & 1) ? 0.34 : 0) ? d : y > 4.2 && Math.abs(x) < 0.4 ? d : y < 2.7 ? lo : w);
        S.legs(0.95, [-1.7, 1.65], 1.75, 0.34, d, k0, { up: 0.5 }); S.P.leg0 && ["leg0", "leg2"].forEach((n) => S.paint(n, (x, y) => (y > 1.45 ? w : null))); S.blob("body", 0, 3.35, 0, 1.36, 1.25, 2.4, coat, 4); S.blob("body", 0, 2.1, -0.4, 0.9, 0.4, 1.5, lo, 4, (x, y, z, i, j, k) => ((i + k) & 1) === 0 || y > 2.0);   // its shaggy belly
        S.at("head", 0, 4.1, 1.5); S.chain("head", [0, 4.0, 1.5], [0, 5.5, 2.1], [0.95, 0.9, 0.95], [0.75, 0.8, 0.8], d, 4); S.blob("head", 0, 6.2, 2.45, 1.02, 1.0, 1.12, (x, y, z) => (Math.abs(x) < 0.34 ? d : w), 4.4); S.blob("head", 0, 5.7, 3.7, 0.7, 0.62, 0.75, lo, 4.2); S.face("head", -0.67, 5.0, 0.67, 5.33, S.c("#e0d6c6", 0.82)); S.two((s) => S.face("head", s > 0 ? 0.33 : -0.67, 5.67, s > 0 ? 0.67 : -0.33, 6, d));
        S.box("head", -0.34, 4.67, 3.33, 0.34, 5.1, 3.99, k0); S.box("head", -0.34, 4.0, 3.33, 0.34, 4.67, 3.67, k0); S.box("head", -0.99, 4.67, 1.0, 0.99, 5.0, 2.67, S.c("#8a4a2a")); S.box("head", -0.34, 4.0, 2.67, 0.34, 4.67, 3.33, S.c("#d4a634")); S.box("head", -0.34, 4.0, 2.67, 0.34, 4.33, 3.33, S.c("#a87e20"));
        S.two((s, b) => { [[7.0, 2.33, 0], [7.33, 2.0, 0], [7.67, 2.0, 1], [8.0, 1.67, 0], [8.33, 1.33, 1], [8.67, 1.0, 0]].forEach(([y, z, ring], n) => { const [x0, x1] = b(n > 3 ? 0.67 : 0.34, n > 3 ? 1.33 : 1.0); S.box("head", x0, y, z, x1, y + 0.33, z + (n > 4 ? 0.33 : 0.67), ring ? S.c("#756a5e", 0.78) : horn); }); const n = s > 0 ? "ear1" : "ear0"; S.at(n, s * 0.95, 6.6, 1.9); S.blob(n, s * 1.5, 6.5, 1.9, 0.62, 0.3, 0.36, d, 3.4); S.blob(n, s * 1.5, 6.5, 2.15, 0.36, 0.17, 0.2, S.c("#c08a80"), 4); });
        S.eyes(1, 6.0, 3.33, "#231e1b", w); S.at("tail", 0, 4.3, -2.2); S.box("tail", -0.34, 4.2, -2.67, 0.34, 5.33, -2.2, d); S.box("tail", -0.34, 4.67, -3.0, 0.34, 5.0, -2.67, w);
      },
      "pig-a": (S) => {
        const p = S.c("#f6adc0"), hi = S.c("#f8b8c8"), d = S.c("#eb7f99"), lo = S.c("#f29fb2"), nose = S.c("#9c3e55");
        S.legs(1.1, [-1.5, 1.4], 1.25, 0.38, lo, S.c("#6e4c44"), { up: 0.42, thigh: p }); S.blob("body", 0, 2.8, -0.1, 1.85, 1.5, 2.7, (x, y, z) => (y < 1.67 ? lo : y > 4.0 ? hi : p), 3); S.blob("body", 0, 2.7, -1.5, 1.95, 1.45, 1.2, (x, y) => (y < 1.67 ? lo : y > 3.99 ? hi : p), 3);   // round hams
        S.at("head", 0, 3.0, 1.7); S.blob("head", 0, 3.05, 2.3, 1.5, 1.4, 1.35, hi, 3.6); S.two((s) => S.blob("head", s * 1.0, 2.45, 2.75, 0.6, 0.6, 0.75, hi, 3)); S.blob("head", 0, 2.75, 3.75, 0.95, 0.7, 0.62, d, 4.4); S.two((s) => S.face("head", s > 0 ? 0.33 : -0.67, 2.67, s > 0 ? 0.67 : -0.33, 3.33, nose)); 
        S.two((s, b) => { const n = s > 0 ? "ear1" : "ear0"; S.at(n, s * 1.0, 4.25, 2.0); for (const [y, a, c, z] of [[4.0, 0.67, 1.67, 1.67], [4.33, 0.67, 1.67, 1.67], [4.33, 0.67, 1.67, 2.0], [4.67, 1.0, 1.67, 2.0], [4.67, 1.0, 1.67, 2.33], [4.33, 1.0, 1.67, 2.33], [4.33, 1.0, 1.67, 2.67]]) { const [x0, x1] = b(a, c); S.box(n, x0, y, z, x1, y + 0.33, z + 0.34, d); } });
        S.eyes(1.33, 3.33, 3.67, "#231f20", hi, { front: true }); S.at("tail", 0, 3.4, -2.6); for (const [x, y, z] of [[0, 3.33, -3.0], [0.33, 3.33, -3.0], [0.33, 3.67, -3.33], [0.33, 4.0, -3.33], [0, 4.0, -3.33], [-0.33, 4.0, -3.0], [-0.33, 4.33, -3.0]]) S.box("tail", x - 0.01, y, z, x + 0.3, y + 0.3, z + 0.3, d);
      },
      "cow-b": (S) => {
        const f = S.c("#d88a4a"), hi = S.c("#d88a4a", 1.08), lo = S.c("#c47536"), w = S.c("#fbf7ee"), muz = S.c("#f3d5bd"), horn = S.c("#f0e5d1"), ear = S.c("#8c5024"), dark = S.c("#4a2c16");
        const patch = (y, z) => (y - 5.1) ** 2 / 1.5 + (z - 0.1) ** 2 / 1.9 < 1 || (y - 4.2) ** 2 / 0.7 + (z + 2.4) ** 2 / 0.6 < 1, coat = (x, y, z) => (patch(y, z) && Math.abs(x) > 0.3 ? w : y < 3.0 ? lo : y > 5.95 ? hi : f);
        S.legs(1.45, [-2.5, 2.2], 2.6, 0.45, f, S.c("#3a271a"), { up: 0.6 }); S.blob("body", 0, 4.45, 0, 2.15, 1.9, 3.65, coat, 4); S.blob("body", 0, 4.6, 2.2, 2.2, 1.75, 1.3, coat, 3.4); S.blob("body", 0, 5.7, -2.6, 1.6, 0.75, 0.9, coat, 3.4); S.blob("body", 0, 3.0, 2.9, 0.65, 0.85, 0.8, lo, 3);   // shoulders, hips, brisket
        S.at("head", 0, 5.0, 2.6); S.chain("head", [0, 4.8, 2.6], [0, 5.7, 3.8], [1.4, 1.45, 1.1], [1.2, 1.2, 1.0], lo, 3.6); S.blob("head", 0, 6.15, 4.55, 1.5, 1.45, 1.35, (x, y, z) => (z > 5.3 && Math.abs(x) < 0.4 && y > 6 ? w : f), 4.2); S.blob("head", 0, 5.35, 6.05, 1.2, 0.85, 0.9, muz, 3.8); S.face("head", -0.99, 4.67, 0.99, 5.0, S.c("#f3d5bd", 0.76)); S.two((s) => S.face("head", s > 0 ? 0.33 : -0.99, 5.34, s > 0 ? 0.99 : -0.33, 5.67, S.c("#f3d5bd", 0.55)));
        S.blob("head", 0, 7.6, 4.5, 0.85, 0.42, 0.8, lo, 3); S.box("head", -1.33, 3.99, 3.33, 1.33, 4.33, 4.0, dark); S.box("head", -0.34, 3.33, 3.67, 0.34, 3.99, 4.33, S.c("#e3b341")); S.box("head", -0.34, 3.33, 3.67, 0.34, 3.66, 4.33, S.c("#e3b341", 0.8));
        S.two((s, b) => { for (const [a, c, y, col] of [[1.0, 1.67, 7.33, horn], [1.33, 2.0, 7.67, horn], [1.67, 2.0, 8.0, horn], [1.67, 2.0, 8.33, dark]]) { const [x0, x1] = b(a, c); S.box("head", x0, y, 4.0, x1, y + 0.33, 4.0 + (y < 8 ? 0.67 : 0.34), col); } const n = s > 0 ? "ear1" : "ear0"; S.at(n, s * 1.4, 6.75, 3.9); S.blob(n, s * 2.1, 6.6, 3.9, 0.75, 0.4, 0.36, ear, 3.2); S.blob(n, s * 2.1, 6.55, 4.2, 0.45, 0.2, 0.2, S.c("#d8a090"), 4); });
        S.eyes(1.33, 6.33, 5.67, "#241911", f); S.at("tail", 0, 5.7, -3.5); S.box("tail", -0.17, 3.0, -4.0, 0.17, 5.9, -3.67, f); S.blob("tail", 0, 2.75, -3.85, 0.4, 0.65, 0.4, dark, 3.4);
      },
      "duck-c": (S) => duck(S, { body: "#9c948c", breast: "#753f28", ring: "#f7f4ec", head: "#1f6e3f", crown: "#267d49", bill: "#f0c22e", tail: "#2f2f35", foot: "#e87e22", wing: "#857d76", bar: "#3d62a8" }),
      "duck-b": (S) => duck(S, { body: "#fff29c", head: "#fff29c", bill: "#f07e22", tail: "#f2dc72", foot: "#e87820", wing: "#f2dc72" }),
      "goose-b": (S) => {
        const b = S.c("#f6f3ec"), hi = S.c("#fffdf8"), lo = S.c("#e3ded1"), F = S.c("#ee8a22");
        S.two((s) => { const n = s < 0 ? "leg0" : "leg1"; S.at(n, s * 0.75, 1.5, -0.1); S.web(n, s, 1.6, F); });
        S.blob("body", 0, 2.4, 0, 1.55, 1.15, 2.4, (x, y, z, i, j, k) => (y < 1.7 ? lo : ((k + (j & 1) * 2) % 4 + 4) % 4 === 0 ? lo : b), 3); S.blob("body", 0, 2.75, 1.6, 1.3, 1.1, 1.05, hi, 3); S.blob("body", 0, 3.05, -2.4, 0.85, 0.5, 0.85, (x, y, z) => (z < -2.7 ? hi : lo), 3);
        S.at("head", 0, 3.3, 2.0); S.chain("head", [0, 3.2, 1.9], [0, 5.3, 2.5], [0.82, 0.7, 0.8], [0.6, 0.6, 0.6], b, 3.6, 7); S.blob("head", 0, 6.0, 2.9, 0.86, 0.75, 1.0, b, 3.6); S.box("head", -0.34, 6.0, 3.67, 0.34, 6.33, 4.67, S.c("#f39a1f")); S.box("head", -0.67, 5.67, 3.67, 0.67, 6.0, 4.99, S.c("#f39a1f")); S.box("head", -0.34, 5.34, 3.67, 0.34, 5.67, 4.67, S.c("#e8801a")); S.box("head", -0.34, 6.33, 3.33, 0.34, 6.67, 4.0, S.c("#e8801a"));
        S.eyes(0.67, 6.0, 3.67, "#16161a", b, { white: "#ffffff" }); S.two((s) => { const n = s > 0 ? "wing1" : "wing0"; S.at(n, s * 1.4, 3.2, -0.2); S.blob(n, s * 1.7, 2.45, -0.3, 0.36, 0.85, 1.85, (x, y, z) => (y < 1.95 ? hi : y < 2.35 ? lo : b), 3); S.box(n, s > 0 ? 1.34 : -1.67, 2.33, -2.6, s > 0 ? 1.67 : -1.34, 2.67, -1.9, lo); });
      },
      "chicken-b": (S) => {
        const b = S.c("#c87138"), lo = S.c("#a85624"), hi = S.c("#d47e42"), F = S.c("#df9822"), red = S.c("#cf2924"), t = S.c("#2c4c3b");
        S.two((s) => { const n = s < 0 ? "leg0" : "leg1"; S.at(n, s * 0.67, 1.9, 0.1); S.web(n, s, 2.0, F, true); });
        S.blob("body", 0, 2.75, -0.05, 1.42, 1.22, 1.8, (x, y, z, i, j, k) => (((k + (j & 1) * 2) % 4 + 4) % 4 === 0 ? lo : b), 2.8); S.blob("body", 0, 3.7, -1.5, 0.6, 0.9, 0.7, lo, 3); for (const [y, z] of [[3.67, -2.33], [4.0, -2.67], [4.33, -2.67], [4.67, -2.33], [4.67, -2.0]]) S.box("body", -0.34, y - 0.34, z, 0.34, y + 0.33, z + 0.67, y > 4.4 ? S.c("#3c6450") : t);
        S.at("head", 0, 3.5, 0.8); S.blob("head", 0, 3.6, 0.95, 1.0, 0.95, 0.95, (x, y, z, i, j) => ((i + j) & 1 ? hi : S.c("#e09a58")), 3); S.blob("head", 0, 4.65, 1.05, 0.86, 0.75, 0.9, hi, 3.6); for (const [z, h] of [[0.33, 1], [0.67, 2], [1.0, 1], [1.33, 2], [1.67, 1]]) S.box("head", -0.17, 5.33, z, 0.17, 5.33 + h * 0.33, z + 0.33, red); S.box("head", -0.34, 4.33, 2.0, 0.34, 4.67, 2.67, S.c("#f5be32")); S.box("head", -0.34, 3.67, 1.67, 0.34, 4.33, 2.33, red);
        S.eyes(0.67, 4.67, 2.0, "#1e1f24", hi, { h: 1 }); S.two((s) => { const n = s > 0 ? "wing1" : "wing0"; S.at(n, s * 1.3, 3.4, 0); S.blob(n, s * 1.6, 2.75, -0.15, 0.36, 0.75, 1.25, (x, y, z, i, j, k) => (y < 2.4 ? S.c("#a85624", 0.82) : (k & 1) && y < 2.8 ? S.c("#a85624", 0.9) : lo), 3); });
      },
      "rabbit-a": (S) => rabbit(S, { fur: "#dcd5c8", feet: "#c4bbb0", paws: "#c4bbb0" }),
      "rabbit-c": (S) => rabbit(S, { fur: "#34353c", feet: "#34353c", paws: "#f7f5f0", band: "#f7f5f0", blaze: "#f7f5f0" }),
    };
  })();
  /** All its blocks in one piece, for the Drawings checklist (tools/lesson3d-props.mjs). */
  const animalVox = (id) => { const S = sculptor(), m = new Map(); SCULPT[id](S); for (const p of Object.values(S.P)) for (const [k, v] of p.m) m.set(k, v); return { m }; };
  /** One of them, in the shape animal() gives. Its skins are kept, so a flock shares them. */
  function sculpted(THREE, id, { size = 1, recolor } = {}) {
    const V = root.LessonCore.voxels, group = new THREE.Group(), body = new THREE.Group(), parts = {}, pts = [], u = ANIMALS[id].unit * size, key = "beast " + id + JSON.stringify(recolor || "");
    const S = V.again(key, () => { const S = sculptor((c) => recolor?.[c] || c); SCULPT[id](S); for (const p of Object.values(S.P)) { const L = V.fineLayer(1); for (const [i, j, k, c] of p.m.values()) L.set(i, j, k, c); p.mesh = L.mesh(THREE, { under: true }); p.pts = supports([...p.m.values()].map(([i, j, k]) => [i, j, k])); p.low = Math.min(...[...p.m.values()].map((v) => v[1])) / SQ; } return S; });
    group.add(body); body.scale.setScalar(u); group.userData.animal = id;
    let e = 0; for (const [n, p] of Object.entries(S.P)) { e++; const m = p.mesh.clone(), g = (parts[n] = new THREE.Group()), on = /^ear/.test(n) ? S.P.head.at : [0, 0, 0]; m.scale.setScalar(1 / SQ); m.position.set(-p.at[0] + e * 0.011, -p.at[1] + (/^leg/.test(n) ? 0 : e * 0.009), -p.at[2] + e * 0.013);   // a hair out of line, so two parts never share a plane and flicker
       g.position.set(p.at[0] - on[0], p.at[1] - on[1], p.at[2] - on[2]); g.add(m); g.userData.y = g.position.y; pts.push([m, p.pts, /^(head|ear)/.test(n) ? "head" : /^leg/.test(n) ? "leg" : "body"]); }
    for (const [n, g] of Object.entries(parts)) (/^ear/.test(n) ? parts.head : body).add(g);
    const shut = (S.lids || []).map(([x, y, z, w, h, d, c]) => { const m = new THREE.Mesh(V.again("lid " + [w, h, d], () => new THREE.BoxGeometry(w, h, d)), V.again("lid " + c, () => new THREE.MeshLambertMaterial({ color: c }))); const q = (Object.keys(S.P).indexOf("head") + 1); m.position.set(x + q * 0.011, y + q * 0.009, z + q * 0.013); m.visible = false; parts.head.add(m); return m; });
    return { group, body, parts, pts, lids: shut, H: [S.P.head.at[1], S.P.head.at[2]], belly: S.P.body.low, walk(phase, k = 1) { const w = Math.sin(phase); stepLegs(parts, w * 0.5 * k); body.position.y = Math.abs(w) * 0.012 * k; } };
  }
  /** The corners of a voxel shape that can ever be its lowest point as it nods and tips. */
  function supports(list) { const out = new Map(); for (let a = 0; a < 20; a++) for (const s of [-1, 1]) { const y = Math.cos((a / 20) * 6.2832), z = Math.sin((a / 20) * 6.2832); let best = -1e9, at = null; for (const [i, j, k] of list) { const q = (j + (y > 0 ? 1 : 0)) * y + (k + (z > 0 ? 1 : 0)) * z + (i + (s > 0 ? 1 : 0)) * s * 0.12; if (q > best) { best = q; at = [i + (s > 0 ? 1 : 0), j + (y > 0 ? 1 : 0), k + (z > 0 ? 1 : 0)]; } } if (at) out.set(at.join(), at); } return [...out.values()]; }

  /** One of the games' animals (ANIMALS), standing at its group's origin and facing +z: { group, body, parts, walk(phase, k) }.
   *  walk: its four legs swing cross-wise, k 0 (standing) to 1 (walking). For a prop that is an animal. */
  const stepLegs = (P, a) => { for (let i = 0; i < 4; i++) if (P["leg" + i]) P["leg" + i].rotation.x = i === 0 || i === 3 ? a : -a; };   // like a real walk
  function animal(THREE, id, { size = 1, mats = {}, recolor } = {}) {
    if (SCULPT[id]) return sculpted(THREE, id, { size, recolor });
    const a = ANIMALS[id], group = new THREE.Group(), body = new THREE.Group(), parts = {}, unitBox = new THREE.BoxGeometry(1, 1, 1);
    const mat = (col, glow) => mats[col + glow] ??= new THREE.MeshLambertMaterial(glow ? { color: col, emissive: col, emissiveIntensity: 0.6 } : { color: col });
    group.add(body); body.scale.setScalar(a.unit * size); group.userData.animal = id;
    // a rabbit's boxes name no parts: its back feet, front paws and ears are found by where they are
    const RABBIT = { back: [0, 0.7, -0.5], front: [0, 1.0, 1.1], ears: [0, 4.05, 0.85] };
    // a goose, duck or hen: its two shins and feet are found the same way, and step in turn from the hip (his note, Dec 26: "the goose feet should actually move")
    const shin = /^(duck|goose|chicken)/.test(id) ? a.boxes.find(([w, , , x, y]) => x < 0 && x > -0.9 && w < 0.6 && y < 0.4) : null;
    if (shin) { const [, h, , x, y, z] = shin; RABBIT.leg0 = [x, y + h + 0.3, z]; RABBIT.leg1 = [-x, y + h + 0.3, z]; }
    for (const [w, h, d, x, y, z, col, glow, named] of a.boxes) {
      const m = new THREE.Mesh(unitBox, mat(col, glow)); m.scale.set(w, h, d); m.castShadow = a.move !== "fly";
      const part = named || (a.move === "hop" ? (y === 0 ? (z < 0 ? "back" : "front") : y >= 4 ? "ears" : null) : shin && y < 0.4 && Math.abs(x) < 0.9 && x !== 0 ? (x < 0 ? "leg0" : "leg1") : null);
      const piv = part && (a.parts?.[part] || RABBIT[part]);
      if (piv) {
        if (!parts[part]) { parts[part] = new THREE.Group(); parts[part].position.set(...piv); body.add(parts[part]); }
        m.position.set(x - piv[0], y + h / 2 - piv[1], z - piv[2]); parts[part].add(m);
      } else { m.position.set(x, y + h / 2, z); body.add(m); }
    }
    return { group, body, parts, walk(phase, k = 1) { const w = Math.sin(phase); stepLegs(parts, w * 0.5 * k); body.position.y = Math.abs(w) * 0.012 * k; } };
  }

  // ───────── 4d-2. animals that are alive: each kind does what its kind does (his notes, Dec 26 and 28: "idles that cows or dogs would do", "a few idles for each animal") ─────────
  // beastFree(THREE, scene, id, x, z, face, size, y, recolor, to, { acts, still }): one of the games' animals. `to`: [x, z], the other end of its run or stroll (without it the animal stays in its place).
  // voxBeast(THREE, "donkey" | "horse" | "llama", parts, opts): one of the voxel animals, cut into a body, a head, ears, legs and a tail. Both give tick(idle, i, f): i sets its own clock apart from the others';
  // f: { act, D, t } plays one act now, { act: "step", phase, amp } walks on the spot while a kit moves the group. `still: true`: the kit places the group itself (a ridden or harnessed animal).
  // Every pose is worked out from the clock and set down so its lowest block touches the ground. ACTS: what each kind does, in turn, and for how many seconds.
  const ACTS = {
    dog: [["look", 2.4], ["stretch", 3.4], ["go", 3.2], ["look", 1.2], ["go", 3.0], ["sit", 4], ["lie", 5.5], ["roll", 6.5], ["go", 3.0], ["stretch", 3], ["go", 3.2]], cat: [["sit", 6], ["stretch", 3.6], ["lie", 10], ["look", 2.5]], cow: [["graze", 8], ["go", 7], ["graze", 7], ["look", 2.5], ["go", 7], ["lie", 12], ["look", 2]],
    ox: [["lie", 15], ["look", 2.6], ["shake", 1.8], ["graze", 7], ["look", 2.2]],
    donkey: [["look", 2.8], ["nod", 2.6], ["paw", 3], ["graze", 7], ["shake", 1.7], ["call", 2.8], ["look", 2.4], ["lie", 11]],
    horse: [["look", 2.6], ["paw", 3.2], ["graze", 8], ["shake", 1.8], ["nod", 2.6], ["graze", 6], ["call", 2.4]],
    llama: [["graze", 6], ["look", 3], ["shake", 1.6], ["nod", 2.4], ["graze", 5], ["lie", 11], ["look", 2.4]],
    sheep: [["graze", 7], ["go", 4.4], ["look", 2.2], ["graze", 5], ["shake", 1.6], ["go", 4.4], ["lie", 9], ["hop", 2.4]],
    goat: [["look", 2], ["graze", 5.5], ["hop", 2.6], ["go", 4], ["stretch", 3], ["shake", 1.5], ["graze", 5], ["go", 4], ["lie", 8]],
    pig: [["root", 6.5], ["go", 4.6], ["look", 2], ["root", 5], ["roll", 6.5], ["shake", 1.5], ["go", 4.6], ["lie", 9]],
    hen: [["peck", 4], ["go", 3], ["scratch", 3.4], ["peck", 3.4], ["look", 1.5], ["flap", 1.8], ["go", 3], ["preen", 3.2], ["nest", 7]],
    duck: [["look", 1.8], ["preen", 3.6], ["go", 3.4], ["flap", 2], ["peck", 3.6], ["shake", 1.5], ["go", 3.4], ["nest", 8]],
    rabbit: [["sniff", 4], ["situp", 3.6], ["go", 3], ["sniff", 3], ["wash", 4.4], ["go", 3], ["nest", 7]],
    other: [["graze", 6], ["go", 4.5], ["look", 2], ["graze", 5], ["go", 4.5], ["lie", 8]],
  };
  // where each head turns, in the animal's own boxes: [lowest box that belongs to it, pivot height, pivot depth, how far forward it starts]; EARS: how far out and how high its ears sit
  const HEADS = { "dog-b": [4.2, 3.9, 1.5], "cow-b": [4.5, 5.0, 2.6], "cat-a": [2.9, 2.9, 1.1], "cat-b": [2.9, 2.9, 1.1], "sheep-a": [3.1, 3.4, 1.4], "sheep-b": [3.1, 3.4, 1.4], "goat-c": [4.1, 4.1, 1.5], "pig-a": [2.7, 3.0, 1.7], "chicken-b": [3.2, 3.5, 0.8, 0.8], "duck-c": [3.1, 3.2, 1.3], "duck-b": [3.1, 3.2, 1.3], "goose-b": [3.4, 3.3, 2.0], "rabbit-a": [2.8, 2.6, 0.7], "rabbit-c": [2.8, 2.6, 0.7] };
  const EARS = { "cow-b": [1.8, 6.4], "sheep-a": [1.45, 3.7], "sheep-b": [1.25, 3.1], "goat-c": [1.35, 6.3], "pig-a": [1.1, 4.0] };
  const ON_FEET = new Set(["look", "graze", "root", "nod", "shake", "call", "paw", "hop", "peck", "scratch", "flap", "preen", "sniff", "step", "go"]);
  const mod1 = (a, n) => ((a % n) + n) % n, soft1 = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
  /** The clockwork. R: { group, body (scale u), legs, L0, tail, head, H, ears, wings, back, ear2, lids, kind, belly, C, s (blocks in one box of the games' animals), meshes: [mesh, middle, half size] }. */
  function alive(THREE, R, { x = 0, y = 0, z = 0, face = 0, to = null, acts: own, still = false, calm = false } = {}) {   // `calm`: slow and small, for a big animal close behind people (his note, Dec 28: "the ox should move slower and a lot less")
    const { kind, legs, L0, H, s, u, body, head, ears = [], wings = [], lids = [], C } = R, two = kind === "hen" || kind === "duck", four = legs.length === 4, dog = kind === "dog", cowish = kind === "cow" || kind === "ox", old = /^(dog|cat|cow)$/.test(kind), turn = new THREE.Group(); R.group.userData.beast = kind; R.group.add(turn); turn.add(body); body.position.y = -C * u; turn.position.y = C * u;
    const tuck = four && !two ? Math.max(0, R.belly + 0.36 * s * (cowish ? 1.3 : 1) - L0[0]) : 0, near = (a, b) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)), list = (own || ACTS[kind] || ACTS.other).filter(([n]) => to || n !== "go"), T = list.reduce((q, a) => q + a[1], 0), out = to ? Math.atan2(to[0] - x, to[1] - z) : 0, away = Math.sin(face) * Math.sin(out) >= 0 ? face : -face, bent = R.voxel ? 1 : 0;
    const all = (v) => legs.map(() => v), feet = R.box;
    return (idle, i = 0, f) => {
      if (calm) idle *= 0.45;
      let t = mod1(idle + i * 7.3 + 1, T), n = 0, there = 0; while (t > list[n][1]) { t -= list[n][1]; if (list[n][0] === "go") there = 1 - there; n++; } let [act, D] = list[n]; if (f) { act = f.act; D = f.D ?? 1e6; t = f.t ?? 1e3; there = f.there ?? 0; }
      const e = smooth(Math.min(t / 0.8, (D - t) / 0.8)), P = { px: there, yaw: f?.yaw ?? (there ? away : face), pitch: 0, roll: 0, up: 0, hx: 0, hy: Math.sin(idle * 0.8 + i * 1.9) * 0.22, hz: 0, hd: 0, hf: 0, tk: 0, tail: Math.sin(idle * 9 + i) * 0.4, legs: [0, 0, 0, 0], sink: 0, wing: 0, back: 0, paws: 0, flop: 0, ear: 0 };
      if (act === "look") { P.hy = Math.sin((t / D) * 6.28) * 0.55 * e; P.hz = dog || kind === "goat" || two ? Math.sin((t / D) * 6.28 + 1) * 0.2 * e : 0; }
      if (act === "stretch") { const q = e * (0.94 + Math.sin(t * 5) * 0.06); P.pitch = 0.42 * q; P.legs = [-0.42 * q, -1.15 * q, -0.42 * q, -1.15 * q]; P.hx = -0.62 * q; }
      if (act === "sit") { P.pitch = -0.6 * e; P.legs = [-0.95 * e, 0.6 * e, -0.95 * e, 0.6 * e]; P.hx = 0.5 * e; P.hz = Math.sin(t * 1.5) * 0.16 * e; }
      if (act === "lie") { const nap = smooth((t - 1.6) / 1.2) * smooth((D - 1.6 - t) / 0.8); P.tk = e; P.legs = legs.map((_, k) => (kind === "llama" && k & 1 ? 1.5708 : -1.5708) * e); if (cowish || bent) { P.hx = 0.1 * e + Math.sin(t * 5) * 0.035 * e; } else { P.hd = -1.15 * nap * (kind === "sheep" ? 0.45 : kind === "pig" ? 0.3 : 1); P.hf = 0.35 * nap; P.hy *= 1 - nap; } P.tail *= 1 - nap * 0.8; }
      if (act === "roll") { const r = smooth((t - 0.8) / 1.0), b = smooth((t - D + 1.9) / 1.0), on = r * (1 - b); P.tk = e * (1 - on); P.roll = (i % 2 ? -1 : 1) * (Math.PI * (r + b) + Math.sin(t * 7) * 0.2 * on); P.legs = legs.map((_, k) => -1.5708 * e * (1 - on) + on * ((k & 1 ? 0.5 : -0.4) + Math.sin(t * 8 + k * 1.7) * 0.4)); P.hx = (kind === "pig" ? 0.9 : 1.6) * on; P.hy *= 1 - e; }
      if (act === "graze") { const g = e; if (bent) { P.hx = (R.reach + Math.sin(t * 3.4) * 0.05) * g; P.hd = -(R.dip || 0) * g; } else { const q = { sheep: [0.42, 1.5, 0.35], goat: [1.35, 1.5, 0.5] }[kind] || [0.95, 1.25, 0.5]; P.hx = (q[0] + Math.sin(t * 3.4) * 0.05) * g; P.hd = -q[1] * g; P.hf = q[2] * g; } P.hy = Math.sin(t * 0.9) * 0.16 * g; }
      if (act === "root") { P.hx = (0.4 + Math.sin(t * 6) * 0.09) * e; P.hd = -0.75 * e; P.hf = (0.15 + Math.sin(t * 6) * 0.12) * e; P.hy = Math.sin(t * 1.3) * 0.3 * e; }
      if (act === "nod") { P.hx = (0.12 + Math.sin(t * 4.6) * 0.16) * e; P.hy *= 0.4; }
      if (act === "shake") { const q = smooth(t / 0.25) * smooth((D - t) / 0.5), r = Math.sin(t * 21); P.hz = r * 0.26 * q; P.hy = Math.sin(t * 21 + 1) * 0.16 * q; P.ear = r * 0.5 * q; if (!R.rider && !cowish) P.roll = Math.sin(t * 21 - 0.8) * 0.055 * q; P.wing = two ? Math.abs(r) * 0.22 * q : 0; }
      if (act === "call") { P.hx = ((bent ? -0.2 : -0.34) + Math.sin(t * 7) * 0.05) * e; P.hy *= 0.3; P.flop = -0.45 * e; }
      if (act === "paw") { const k = i & 1 ? 3 : 1; P.legs[k] = e * (-0.3 + Math.sin(t * 5.2) * 0.42); P.hx = 0.14 * e; }
      if (act === "hop") { const q = Math.abs(Math.sin(t * 5.2)), a = Math.sin(t * 5.2) > 0 ? 1 : -1; P.up = q * 0.9 * e; P.pitch = Math.cos(t * 10.4) * 0.12 * e; P.legs = [0.45 * q * e, -0.45 * q * e, 0.45 * q * e, -0.45 * q * e]; P.yaw += Math.sin(t * 2.6) * 0.3 * e * (still ? 0 : 1); P.hz = a * 0.08 * q * e; P.hy = 0; }
      if (act === "peck") { const p = Math.max(0, Math.sin(t * 4.2)) ** 2 * e; P.pitch = (kind === "duck" ? 0.5 : 0.62) * p; P.legs = all(-P.pitch); P.hx = 0.95 * p; }
      if (act === "scratch") { const k = Math.sin(t * 1.9) > 0 ? 0 : 1; P.pitch = 0.2 * e; P.legs = all(-0.2 * e); P.legs[k] = (-0.2 + Math.max(0, Math.sin(t * 11)) * 0.95) * e; P.hx = 0.35 * e; P.hy *= 0.3; }
      if (act === "flap") { const q = smooth(t / 0.3) * smooth((D - t) / 0.4); P.wing = (0.75 + Math.sin(t * 24) * 0.55) * q; P.pitch = -0.24 * q; P.legs = all(0.24 * q); P.hx = 0.1 * q; }
      if (act === "preen") { const d = i & 1 ? -1 : 1; P.hy = d * 1.75 * e; P.hx = (0.42 + Math.sin(t * 9) * 0.1) * e; P.wing = 0.16 * e; }
      if (act === "nest") { P.sink = e; P.hx = kind === "rabbit" ? 0.08 * e : 0; P.flop = -0.75 * e; P.hy *= 1 - 0.6 * e; }
      if (act === "sniff") { P.hx = (0.1 + Math.sin(t * 13) * 0.05) * e; P.ear = Math.sin(t * 1.7) * 0.12 * e; }
      if (act === "situp" || act === "wash") { P.pitch = -0.62 * e; P.back = 0.62 * e; P.paws = 0.5 * e; P.hx = 0.45 * e; if (act === "wash") { P.hx = (0.72 + Math.sin(t * 9) * 0.14) * e; P.paws = (-1.35 + Math.sin(t * 9) * 0.3) * e; P.hy = Math.sin(t * 1.4) * 0.35 * e; } else P.hy = Math.sin((t / D) * 6.28) * 0.6 * e; }
      if (act === "step") { const a = f.amp ?? 0.42, k = f.k ?? 1; P.legs = (four ? [1, -1, -1, 1] : [1, -1]).map((q) => q * Math.sin(f.phase) * a * k); P.hx = Math.sin(f.phase * 2) * 0.035 * k; P.hy *= 1 - k * 0.7; }
      if (act === "go") { const w = 0.7, q = smooth((t - w * 0.7) / (D - w * 1.4)), h = there ? out + Math.PI : out, y0 = there ? away : face, y1 = f ? f.yaw : there ? face : away, a = near(y0, h), b = near(a, y1), m = smooth((t - w * 0.4) / 0.5) * smooth((D - w * 0.4 - t) / 0.5); P.px = there ? 1 - q : q; P.yaw = y0 + (a - y0) * smooth(t / w) + (b - a) * smooth((t - D + w) / w);
        if (dog) { const g = t * 13; P.up = Math.abs(Math.sin(g / 2)) * 1.3 * m; P.pitch = Math.sin(g) * 0.14 * m; P.legs = [Math.sin(g) * 0.8 * m, -Math.sin(g) * 0.8 * m, Math.sin(g + 0.5) * 0.8 * m, -Math.sin(g + 0.5) * 0.8 * m]; P.hy = 0; }
        else if (kind === "rabbit") { const g = Math.sin(t * 9); P.up = Math.max(0, g) * 2.6 * m; P.pitch = -Math.cos(t * 9) * 0.22 * m; P.back = Math.max(0, g) * 0.8 * m; P.paws = Math.max(0, g) * 0.5 * m; P.flop = -Math.max(0, g) * 0.45 * m; P.hy = 0; }
        else { const g = t * (cowish ? 5 : 9); P.legs = (four ? [1, -1, -1, 1] : [1, -1]).map((q) => q * Math.sin(g) * 0.42 * m); P.hx = Math.sin(g) * 0.05 * m; P.hy = 0; if (two) P.roll = Math.sin(g) * 0.07 * m; } }
      if (calm) { P.hy *= 0.4; P.hz *= 0.4; P.tail *= 0.5; }
      if (!still) { R.group.position.set(x + (to ? (to[0] - x) * P.px : 0), y, z + (to ? (to[1] - z) * P.px : 0)); R.group.rotation.y = P.yaw; }
      turn.rotation.set(P.pitch, 0, P.roll); turn.position.y = C * u; legs.forEach((l, k) => { l.rotation.x = P.legs[k] || 0; l.position.y = L0[k] + tuck * P.tk; l.scale.y = 1 - 0.85 * P.sink - (kind === "llama" ? 0.48 * P.tk : 0); });
      if (R.tail) { const q = dog ? P.tail : kind === "pig" ? Math.sin(idle * 7 + i) * 0.3 * (mod1(idle + i, 5) < 2.4 ? 1 : 0.2) : Math.sin(idle * 2.2 + i) * 0.35; R.tail.rotation.set(bent ? (R.tailUp || 0) + P.tk * 1.2 : 0, 0, act === "roll" && kind === "pig" ? 0 : q); }
      if (R.back) { R.back.rotation.x = P.back; R.back.scale.y = 1 - 0.5 * P.sink; } if (R.front) { R.front.rotation.x = P.paws; R.front.scale.y = 1 - 0.8 * P.sink; } if (R.lop) R.lop.rotation.x = P.flop + (mod1(idle + i * 2.3, 4.7) < 0.4 ? Math.sin(idle * 25) * 0.12 : 0);
      if (!old || kind === "cow") ears.forEach((g, k) => { const a = mod1(idle + i * 1.7, k ? 4.3 : 3.1), flick = a < 0.45 ? Math.sin((a / 0.45) * 9.42) * 0.38 : 0; g.rotation.set(P.flop + Math.sin(idle * 0.6 + k * 2 + i) * 0.1 * bent, 0, (k ? -1 : 1) * flick + P.ear); });
      wings.forEach((g, k) => { g.rotation.z = (k ? 1 : -1) * P.wing * 1.6; }); const shut = mod1(idle + i * 1.3, 3.9) < (calm ? 0.07 : 0.14) || (act === "lie" && P.hf > 0.2) /* a blink, or a nap */; for (const m of lids) m.visible = shut;
      if (head) { head.rotation.set(P.hx, P.hy, P.hz); head.position.set(0, H[0] + P.hd * (bent ? 1 : s), H[1] + P.hf * s); }
      // set it down on its feet (his note, Dec 28: "many animals rise up off the ground when doing eat animation"): a head that goes down stops at the grass, it never pushes the animal up.
      // Lying, sitting and rolling, it rests on whatever is lowest.
      R.group.updateWorldMatrix(true, true); const g = R.group.matrixWorld.elements, k = Math.hypot(g[4], g[5], g[6]) || 1, onFeet = ON_FEET.has(act), over = act === "roll";
      const low = (which) => { let m = 1e9; for (const [o, pts, w] of feet) if (which(w)) { const q = o.matrixWorld.elements; for (const [a, b, d] of pts) m = Math.min(m, q[13] + q[1] * a + q[5] * b + q[9] * d); } return m; };
      const base = low((w) => (onFeet && legs.length ? w === "leg" : over || w !== "head")); turn.position.y += (g[13] - base) / k + P.up * u * s;
      if (head && !over) { const air = act === "graze" ? Math.max(0, Math.sin(t * 3.4)) * 0.16 * s * u * k : 0, isHead = (w) => w === "head", lever = 2.6 * s * u * k; for (let n = 0; n < 4; n++) { const d = base + air - low(isHead) + (P.up < 0.01 ? 0 : -P.up * u * s * k); if (d <= 0.004 * k) break; head.rotation.x -= Math.min(0.5, d / lever); head.updateWorldMatrix(false, true); } }
    };
  }
  const corners = (m, h) => { const out = []; for (const a of [-1, 1]) for (const b of [-1, 1]) for (const d of [-1, 1]) out.push([m[0] + a * h[0], m[1] + b * h[1], m[2] + d * h[2]]); return out; }, isPart = (o, g) => { for (; o; o = o.parent) if (o === g) return true; return false; };
  function beastFree(THREE, scene, id, x, z, face, size = 1, y = 0, recolor, to, opts = {}) {
    const c = animal(THREE, id, { size, recolor }), fine = !!c.pts; if (recolor && !fine) c.group.traverse((o) => { if (o.material?.color) { const q = recolor["#" + o.material.color.getHexString()]; if (q) { o.material = o.material.clone(); o.material.color.set(q); } } });
    const kind = opts.kind || (/^(chicken)/.test(id) ? "hen" : /^(duck|goose)/.test(id) ? "duck" : /^(dog|cat|cow|sheep|goat|pig|rabbit)/.exec(id)?.[1] || "other"), H = fine ? null : HEADS[id], kids = c.body.children.filter((o) => o.isMesh), trunk = kids.slice().sort((a, b) => b.scale.x * b.scale.y * b.scale.z - a.scale.x * a.scale.y * a.scale.z)[0], head = new THREE.Group(), ears = [], wings = [], cow = kind === "cow" || kind === "ox";
    const into = (o, g, px, py, pz) => { o.position.x -= px; o.position.y -= py; o.position.z -= pz; g.add(o); };
    if (H) { head.position.set(0, H[1], H[2]); const E = EARS[id]; if (E) for (const q of [-1, 1]) { const g = new THREE.Group(), list = kids.filter((o) => Math.abs(o.position.x - q * E[0]) < 0.06 && o.position.y >= E[1] && o.scale.z < 0.7 && o.scale.z > 0.3 && o.scale.y > 0.4); if (!list.length) continue; const m = list[0], ix = m.position.x - q * m.scale.x / 2, iy = m.position.y; g.position.set(ix, iy - H[1], m.position.z - H[2]); const pz = m.position.z; for (const o of list) { o.userData.ear = true; into(o, g, ix, iy, pz); } head.add(g); ears.push(g); }
      for (const o of kids) if (o !== trunk && !o.userData.ear && ((o.position.y >= H[0] && o.position.z > (H[3] ?? 1)) || (cow && o.position.z > 3.4))) into(o, head, 0, H[1], H[2]);
      if (c.parts.ears) into(c.parts.ears, head, 0, H[1], H[2]);
      if (cow) { const n = new THREE.Mesh(trunk.geometry, trunk.material); n.scale.set(2.5, 2.4, 2.9); n.position.set(0, -0.2, 0.35); n.castShadow = true; head.add(n); }
      if (kind === "goat" || kind === "sheep") { const m = kids.find((o) => o.parent === head && o.scale.y > 1.8) || trunk, n = new THREE.Mesh(trunk.geometry, m.material); n.scale.set(kind === "goat" ? 1.7 : 1.9, kind === "goat" ? 1.8 : 1.6, 1.5); n.position.set(0, -0.3, -0.35); n.castShadow = true; head.add(n); }   // a neck, so the head stays joined when it goes down
      if (kind === "hen" || kind === "duck") for (const q of [-1, 1]) { const list = kids.filter((o) => o.parent === c.body && Math.sign(o.position.x) === q && Math.abs(o.position.x) > 1.3 && o.scale.z > 1.5); if (!list.length) continue; const g = new THREE.Group(), top = Math.max(...list.map((o) => o.position.y + o.scale.y / 2)), px = q * (Math.abs(list[0].position.x) - list[0].scale.x / 2), pz = list[0].position.z; g.position.set(px, top, pz); for (const o of list) into(o, g, px, top, pz); c.body.add(g); wings.push(g); }
      c.body.add(head); }
    const legs = [0, 1, 2, 3].map((k) => c.parts["leg" + k]).filter(Boolean), box = []; scene.add(c.group); if (fine) box.push(...c.pts); else c.group.traverse((o) => { if (o.isMesh) box.push([o, corners([0, 0, 0], [0.5, 0.5, 0.5]), isPart(o, head) ? "head" : legs.some((l) => isPart(o, l)) ? "leg" : "body"]); });
    if (fine) { const p = c.parts, R = { group: c.group, body: c.body, u: c.body.scale.x, s: 1, kind, legs, L0: legs.map((l) => l.position.y), tail: p.tail, head: p.head, H: c.H, ears: [p.ear1, p.ear0].filter(Boolean), wings: [p.wing0, p.wing1].filter(Boolean), lids: c.lids, back: p.back, front: p.front, lop: p.ears, belly: c.belly, C: ANIMALS[id].boxes.reduce((m, b) => (b[0] * b[1] * b[2] > m[0] ? [b[0] * b[1] * b[2], b[4] + b[1] / 2] : m), [0, 0])[1], box }, tick = alive(THREE, R, { x, y, z, face, to, acts: opts.acts, still: opts.still, calm: opts.calm }); tick.group = c.group; tick.parts = p; return tick; }
    const R = { group: c.group, body: c.body, u: c.body.scale.x, s: 1, kind, legs, L0: legs.map((l) => l.position.y), tail: c.parts.tail, head: H ? head : null, H: H && [H[1], H[2]], ears, wings, back: c.parts.back, front: c.parts.front, lop: c.parts.ears, belly: trunk.position.y - trunk.scale.y / 2, C: trunk.position.y, box };
    const tick = alive(THREE, R, { x, y, z, face, to, acts: opts.acts, still: opts.still, calm: opts.calm }); tick.group = c.group; tick.parts = c.parts; return tick;
  }
  // The voxel animals. V: { body, head, legs: [back, front, back, front], tail, ears: [left, right] }, each a Vox with its own turning point at 0, 0, 0 and its middle on x = 0, looking toward +z; `at`: where each turning point is, in voxels.
  function voxBeast(THREE, kind, V, { D, at, reach = 1.1, dip = 0, tailUp = 0, s = 5, belly = 8, middle = 11, lids = [], rider = false, acts, still = true } = {}) {
    const group = new THREE.Group(), body = new THREE.Group(), box = [], piece = (v, into, p, what = "body") => { const g = new THREE.Group(), L = fine1(v); if (p) g.position.set(...p); if (L) { g.add(L.mesh); box.push([L.mesh, L.pts, what]); } into.add(g); return g; }, fine1 = (v) => { if (!v?.m.size) return null; const L = root.LessonCore.voxels.fineLayer(1); for (const [x, y, z, c] of v.m.values()) L.set(x, y, z, c); const mesh = L.mesh(THREE, { under: true }); mesh.position.x = -0.5; return { mesh, pts: supports([...v.m.values()]) }; };
    body.scale.setScalar(D); group.add(body); piece(V.body, body); const head = piece(V.head, body, at.head, "head"), ears = (V.ears || []).map((v, k) => piece(v, head, at.ears[k], "head")), legs = V.legs.map((v, k) => piece(v, body, at.legs[k], "leg")), tail = V.tail ? piece(V.tail, body, at.tail) : null;
    const shut = lids.map(([x, y, z, w, h, d, c]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color: c })); m.position.set(x, y, z); m.visible = false; head.add(m); return m; });
    const tick = alive(THREE, { group, body, u: D, s, kind, voxel: true, rider, reach, dip, tailUp, legs, L0: legs.map((l) => l.position.y), tail, head, H: [at.head[1], at.head[2]], ears, lids: shut, belly, C: middle, box }, { acts, still }); return { group, tick, head };
  }

  // ───────── 4d. critters: one or two animals that come by now and then outside (his note, Dec 18) ─────────
  // They are the games' sculpted animals (his rule, Dec 19: use what's on the checklist, never rough new ones; they are
  // drawn bigger than 8x8 and shrunk down), copied in below by tools/lesson-animals.mjs with their moving parts named.
  // animals:begin (made by tools/lesson-animals.mjs from the games' animals; don't edit by hand)
  const ANIMALS = {
    "dog-a": {"name":"Parish Pup","move":"walk","unit":0.096,"boxes":[[2.6,2.5,4.8,0,2,0,"#e3b26f",0,null]],"parts":{}},
    "dog-b": {"name":"Shepherd Dog","move":"walk","unit":0.1,"boxes":[[2.6,2.5,4.8,0,2,0,"#e3b26f",0,null]],"parts":{}},
    "dog-c": {"name":"Abbey Hound","move":"walk","unit":0.096,"boxes":[[2.6,2.5,4.8,0,2,0,"#e3b26f",0,null]],"parts":{}},
    "cat-a": {"name":"Ginger Tabby","move":"walk","unit":0.085,"boxes":[[2,1.9,3.9,0,1.4,0,"#e08a38",0,null]],"parts":{}},
    "cat-b": {"name":"Tuxedo Cat","move":"walk","unit":0.085,"boxes":[[2,1.9,3.9,0,1.4,0,"#e08a38",0,null]],"parts":{}},
    "cat-neat-gray": {"name":"Gray Tabby Cat","move":"walk","unit":0.085,"boxes":[[2,1.9,3.9,0,1.4,0,"#e08a38",0,null]],"parts":{}},
    "cat-neat-calico": {"name":"Calico Cat","move":"walk","unit":0.085,"boxes":[[2,1.9,3.9,0,1.4,0,"#e08a38",0,null]],"parts":{}},
    "cat-neat-siamese": {"name":"Siamese Cat","move":"walk","unit":0.085,"boxes":[[2,1.9,3.9,0,1.4,0,"#e08a38",0,null]],"parts":{}},
    "cat-neat-black": {"name":"Black Cat","move":"walk","unit":0.085,"boxes":[[2,1.9,3.9,0,1.4,0,"#e08a38",0,null]],"parts":{}},
    "cat-neat-white": {"name":"White Cat","move":"walk","unit":0.085,"boxes":[[2,1.9,3.9,0,1.4,0,"#e08a38",0,null]],"parts":{}},
    "cat-neat-brown": {"name":"Brown Tabby Cat","move":"walk","unit":0.085,"boxes":[[2,1.9,3.9,0,1.4,0,"#e08a38",0,null]],"parts":{}},
    "cat-fluffy-ginger": {"name":"Fluffy Ginger Cat","move":"walk","unit":0.085,"boxes":[[2,1.9,3.9,0,1.4,0,"#e08a38",0,null]],"parts":{}},
    "cat-fluffy-tuxedo": {"name":"Fluffy Tuxedo Cat","move":"walk","unit":0.085,"boxes":[[2,1.9,3.9,0,1.4,0,"#e08a38",0,null]],"parts":{}},
    "cat-fluffy-gray": {"name":"Fluffy Gray Tabby Cat","move":"walk","unit":0.085,"boxes":[[2,1.9,3.9,0,1.4,0,"#e08a38",0,null]],"parts":{}},
    "cat-fluffy-calico": {"name":"Fluffy Calico Cat","move":"walk","unit":0.085,"boxes":[[2,1.9,3.9,0,1.4,0,"#e08a38",0,null]],"parts":{}},
    "cat-fluffy-siamese": {"name":"Fluffy Siamese Cat","move":"walk","unit":0.085,"boxes":[[2,1.9,3.9,0,1.4,0,"#e08a38",0,null]],"parts":{}},
    "cat-fluffy-black": {"name":"Fluffy Black Cat","move":"walk","unit":0.085,"boxes":[[2,1.9,3.9,0,1.4,0,"#e08a38",0,null]],"parts":{}},
    "cat-fluffy-white": {"name":"Fluffy White Cat","move":"walk","unit":0.085,"boxes":[[2,1.9,3.9,0,1.4,0,"#e08a38",0,null]],"parts":{}},
    "cat-fluffy-brown": {"name":"Fluffy Brown Tabby Cat","move":"walk","unit":0.085,"boxes":[[2,1.9,3.9,0,1.4,0,"#e08a38",0,null]],"parts":{}},
    "cat-kitten-ginger": {"name":"Ginger Kitten","move":"walk","unit":0.08,"boxes":[[2,1.9,3.9,0,1.4,0,"#e08a38",0,null]],"parts":{}},
    "cat-kitten-tuxedo": {"name":"Tuxedo Kitten","move":"walk","unit":0.08,"boxes":[[2,1.9,3.9,0,1.4,0,"#e08a38",0,null]],"parts":{}},
    "cat-kitten-gray": {"name":"Gray Tabby Kitten","move":"walk","unit":0.08,"boxes":[[2,1.9,3.9,0,1.4,0,"#e08a38",0,null]],"parts":{}},
    "cat-kitten-calico": {"name":"Calico Kitten","move":"walk","unit":0.08,"boxes":[[2,1.9,3.9,0,1.4,0,"#e08a38",0,null]],"parts":{}},
    "cat-kitten-siamese": {"name":"Siamese Kitten","move":"walk","unit":0.08,"boxes":[[2,1.9,3.9,0,1.4,0,"#e08a38",0,null]],"parts":{}},
    "cat-kitten-black": {"name":"Black Kitten","move":"walk","unit":0.08,"boxes":[[2,1.9,3.9,0,1.4,0,"#e08a38",0,null]],"parts":{}},
    "cat-kitten-white": {"name":"White Kitten","move":"walk","unit":0.08,"boxes":[[2,1.9,3.9,0,1.4,0,"#e08a38",0,null]],"parts":{}},
    "cat-kitten-brown": {"name":"Brown Tabby Kitten","move":"walk","unit":0.08,"boxes":[[2,1.9,3.9,0,1.4,0,"#e08a38",0,null]],"parts":{}},
    "sheep-a": {"name":"Woolly Lamb","move":"walk","unit":0.115,"boxes":[[0.65,1.25,0.65,-1.15,0.45,-1.5,"#363840",0,"leg0"],[0.71,0.45,0.71,-1.15,0,-1.5,"#1e1f24",0,"leg0"],[0.65,1.25,0.65,-1.15,0.45,1.4,"#363840",0,"leg1"],[0.71,0.45,0.71,-1.15,0,1.4,"#1e1f24",0,"leg1"],[0.65,1.25,0.65,1.15,0.45,-1.5,"#363840",0,"leg2"],[0.71,0.45,0.71,1.15,0,-1.5,"#1e1f24",0,"leg2"],[0.65,1.25,0.65,1.15,0.45,1.4,"#363840",0,"leg3"],[0.71,0.45,0.71,1.15,0,1.4,"#1e1f24",0,"leg3"],[3.6,2.9,4.6,0,1.7,0,"#f5f1e6",0,null],[3.9,2.2,3.8,0,2,0,"#fffaf0",0,null],[2.2,1.2,2.2,0,4.3,1.6,"#fffaf0",0,null],[2.1,2,1.9,0,2.9,2.2,"#363840",0,null],[1.4,1.1,0.9,0,2.9,3.1,"#4c4e59",0,null],[1.1,0.65,0.55,-1.45,3.8,2,"#363840",0,null],[1.1,0.65,0.55,1.45,3.8,2,"#363840",0,null],[1.2,1.2,0.9,0,3.2,-2.5,"#fffaf0",0,"tail"],[0.64,0.58,0.18,-0.62,3.81,3.11,"#fffaf2",0,null],[0.36,0.44,0.25,-0.62,3.85,3.16,"#14151a",0,null],[0.64,0.58,0.18,0.62,3.81,3.11,"#fffaf2",0,null],[0.36,0.44,0.25,0.62,3.85,3.16,"#14151a",0,null]],"parts":{"leg0":[-1.15,1.75,-1.5],"leg1":[-1.15,1.75,1.4],"leg2":[1.15,1.75,-1.5],"leg3":[1.15,1.75,1.4],"tail":[0,3.2,-2.5]}},
    "sheep-b": {"name":"Fluffy Ewe","move":"walk","unit":0.115,"boxes":[[0.7,1.25,0.7,-1.2,0.4,-1.55,"#3a3634",0,"leg0"],[0.76,0.4,0.76,-1.2,0,-1.55,"#242120",0,"leg0"],[0.7,1.25,0.7,-1.2,0.4,1.45,"#3a3634",0,"leg1"],[0.76,0.4,0.76,-1.2,0,1.45,"#242120",0,"leg1"],[0.7,1.25,0.7,1.2,0.4,-1.55,"#3a3634",0,"leg2"],[0.76,0.4,0.76,1.2,0,-1.55,"#242120",0,"leg2"],[0.7,1.25,0.7,1.2,0.4,1.45,"#3a3634",0,"leg3"],[0.76,0.4,0.76,1.2,0,1.45,"#242120",0,"leg3"],[3.8,3,4.6,0,1.65,0,"#fbf6eb",0,null],[4.3,2.1,3.5,0,2.1,-0.1,"#f2eadb",0,null],[3,0.7,3.4,0,4.5,-0.2,"#fffdf8",0,null],[2.3,2.2,2,0,3,2.25,"#3a3634",0,null],[1.8,0.9,1.4,0,4.9,2,"#fffdf8",0,null],[0.55,1.1,0.65,-1.25,3.2,2,"#3a3634",0,null],[0.55,1.1,0.65,1.25,3.2,2,"#3a3634",0,null],[1.3,1.3,1,0,3,-2.6,"#fbf6eb",0,"tail"],[0.64,0.58,0.18,-0.68,3.91,3.2,"#fffaf2",0,null],[0.36,0.44,0.25,-0.68,3.95,3.25,"#19191c",0,null],[0.64,0.58,0.18,0.68,3.91,3.2,"#fffaf2",0,null],[0.36,0.44,0.25,0.68,3.95,3.25,"#19191c",0,null]],"parts":{"leg0":[-1.2,1.7,-1.55],"leg1":[-1.2,1.7,1.45],"leg2":[1.2,1.7,-1.55],"leg3":[1.2,1.7,1.45],"tail":[0,3,-2.6]}},
    "goat-c": {"name":"Bell Goat","move":"walk","unit":0.115,"boxes":[[0.65,1.55,0.65,-0.95,0.55,-1.7,"#423a35",0,"leg0"],[0.71,0.55,0.71,-0.95,0,-1.7,"#241e1a",0,"leg0"],[0.65,1.55,0.65,-0.95,0.55,1.65,"#423a35",0,"leg1"],[0.71,0.55,0.71,-0.95,0,1.65,"#241e1a",0,"leg1"],[0.65,1.55,0.65,0.95,0.55,-1.7,"#423a35",0,"leg2"],[0.71,0.55,0.71,0.95,0,-1.7,"#241e1a",0,"leg2"],[0.65,1.55,0.65,0.95,0.55,1.65,"#423a35",0,"leg3"],[0.71,0.55,0.71,0.95,0,1.65,"#241e1a",0,"leg3"],[2.6,2.5,4.5,0,2.1,0,"#ede8de",0,null],[2.7,2.1,1.9,0,2.6,1.35,"#423a35",0,null],[1.9,2.5,1.5,0,3.6,1.9,"#423a35",0,null],[2.1,2.2,2,0,5.3,2.3,"#ede8de",0,null],[1.5,0.45,2.05,0,6.2,2.35,"#423a35",0,null],[1.3,1.2,1.2,0,5.1,3.5,"#e0d6c6",0,null],[0.55,1.5,0.6,0,3.7,3.4,"#241e1a",0,null],[0.75,0.65,0.6,0,4.1,2.9,"#d4a634",0,null],[0.45,2,0.45,-0.65,7.2,2,"#756a5e",0,null],[0.9,0.5,0.4,-1.35,6.4,1.95,"#423a35",0,null],[0.45,2,0.45,0.65,7.2,2,"#756a5e",0,null],[0.9,0.5,0.4,1.35,6.4,1.95,"#423a35",0,null],[0.55,1.2,0.8,0,4.3,-2.4,"#423a35",0,"tail"],[0.66,0.56,0.18,-0.7,6.16,3.23,"#fffaf2",0,null],[0.38,0.42,0.25,-0.7,6.2,3.28,"#231e1b",0,null],[0.66,0.56,0.18,0.7,6.16,3.23,"#fffaf2",0,null],[0.38,0.42,0.25,0.7,6.2,3.28,"#231e1b",0,null]],"parts":{"leg0":[-0.95,1.6,-1.7],"leg1":[-0.95,1.6,1.65],"leg2":[0.95,1.6,-1.7],"leg3":[0.95,1.6,1.65],"tail":[0,4.3,-2.4]}},
    "cow-b": {"name":"Jersey Cow","move":"walk","unit":0.14,"boxes":[[0.88,2,0.88,-1.45,0.6,-2.5,"#d88a4a",0,"leg0"],[0.94,0.6,0.94,-1.45,0,-2.5,"#3a271a",0,"leg0"],[0.88,2,0.88,-1.45,0.6,2.2,"#d88a4a",0,"leg1"],[0.94,0.6,0.94,-1.45,0,2.2,"#3a271a",0,"leg1"],[0.88,2,0.88,1.45,0.6,-2.5,"#d88a4a",0,"leg2"],[0.94,0.6,0.94,1.45,0,-2.5,"#3a271a",0,"leg2"],[0.88,2,0.88,1.45,0.6,2.2,"#d88a4a",0,"leg3"],[0.94,0.6,0.94,1.45,0,2.2,"#3a271a",0,"leg3"],[4.3,3.8,7.2,0,2.6,0,"#d88a4a",0,null],[4.4,1.9,2.4,0,3.5,0.3,"#fbf7ee",0,null],[2.8,2.7,1.8,0,3.8,2.9,"#c47536",0,null],[3,3,2.7,0,4.6,4.2,"#d88a4a",0,null],[2.3,1.6,1.5,0,4.4,5.6,"#f3d5bd",0,null],[0.95,0.75,0.7,0,3.4,3.9,"#e3b341",0,null],[0.5,1.1,0.5,-1,7.4,4,"#f0e5d1",0,null],[1.1,0.65,0.6,-1.8,6.5,3.8,"#8c5024",0,null],[0.5,1.1,0.5,1,7.4,4,"#f0e5d1",0,null],[1.1,0.65,0.6,1.8,6.5,3.8,"#8c5024",0,null],[0.45,2.4,0.45,0,3.5,-3.7,"#d88a4a",0,"tail"],[0.65,0.85,0.65,0,2.9,-3.9,"#4a2c16",0,"tail"],[0.76,0.66,0.18,-0.9,6.06,5.5,"#fffaf2",0,null],[0.48,0.52,0.25,-0.9,6.1,5.55,"#241911",0,null],[0.76,0.66,0.18,0.9,6.06,5.5,"#fffaf2",0,null],[0.48,0.52,0.25,0.9,6.1,5.55,"#241911",0,null]],"parts":{"leg0":[-1.45,1.8,-2.5],"leg1":[-1.45,1.8,2.2],"leg2":[1.45,1.8,-2.5],"leg3":[1.45,1.8,2.2],"tail":[0,3.5,-3.7]}},
    "pig-a": {"name":"Rosy Piglet","move":"walk","unit":0.1,"boxes":[[0.72,0.93,0.72,-1.1,0.42,-1.5,"#f29fb2",0,"leg0"],[0.78,0.42,0.78,-1.1,0,-1.5,"#6e4c44",0,"leg0"],[0.72,0.93,0.72,-1.1,0.42,1.4,"#f29fb2",0,"leg1"],[0.78,0.42,0.78,-1.1,0,1.4,"#6e4c44",0,"leg1"],[0.72,0.93,0.72,1.1,0.42,-1.5,"#f29fb2",0,"leg2"],[0.78,0.42,0.78,1.1,0,-1.5,"#6e4c44",0,"leg2"],[0.72,0.93,0.72,1.1,0.42,1.4,"#f29fb2",0,"leg3"],[0.78,0.42,0.78,1.1,0,1.4,"#6e4c44",0,"leg3"],[3.5,2.9,5,0,1.35,0,"#f6adc0",0,null],[3,2.6,2.2,0,1.85,2.3,"#f8b8c8",0,null],[1.75,1.25,1,0,2.15,3.4,"#eb7f99",0,null],[0.32,0.42,0.25,-0.42,2.6,3.85,"#9c3e55",0,null],[0.7,1,0.55,-1.1,4.1,2.1,"#eb7f99",0,null],[0.32,0.42,0.25,0.42,2.6,3.85,"#9c3e55",0,null],[0.7,1,0.55,1.1,4.1,2.1,"#eb7f99",0,null],[0.45,0.95,0.45,0,3.1,-2.7,"#eb7f99",0,"tail"],[0.65,0.45,0.45,0.35,3.85,-2.9,"#eb7f99",0,"tail"],[0.68,0.62,0.18,-0.88,3.26,3.35,"#fffaf2",0,null],[0.4,0.48,0.25,-0.88,3.3,3.4,"#231f20",0,null],[0.68,0.62,0.18,0.88,3.26,3.35,"#fffaf2",0,null],[0.4,0.48,0.25,0.88,3.3,3.4,"#231f20",0,null]],"parts":{"leg0":[-1.1,1.2,-1.5],"leg1":[-1.1,1.2,1.4],"leg2":[1.1,1.2,-1.5],"leg3":[1.1,1.2,1.4],"tail":[0,3.1,-2.7]}},
    "duck-c": {"name":"Mallard Drake","move":"walk","unit":0.085,"boxes":[[0.36,1.05,0.36,-0.65,0.24,0,"#e87e22",0,null],[1.1,0.25,1.25,-0.65,0,0.35,"#e87e22",0,null],[0.42,1.2,2.4,-1.45,1.6,-0.1,"#3d62a8",0,null],[0.36,1.05,0.36,0.65,0.24,0,"#e87e22",0,null],[1.1,0.25,1.25,0.65,0,0.35,"#e87e22",0,null],[0.42,1.2,2.4,1.45,1.6,-0.1,"#3d62a8",0,null],[2.6,1.95,3.8,0,1.2,0,"#9c948c",0,null],[2.1,1.4,1.6,0,1.95,1.2,"#753f28",0,null],[1.78,0.45,1.5,0,3.1,1.45,"#f7f4ec",0,null],[1.9,1.8,1.8,0,3.5,1.55,"#1f6e3f",0,null],[1.4,0.45,1.2,0,3.75,2.75,"#f0c22e",0,null],[0.9,0.8,0.9,0,2.6,-2.1,"#2f2f35",0,null],[0.54,0.52,0.18,-0.92,4.36,1.9,"#fffaf2",0,null],[0.26,0.38,0.25,-0.92,4.4,1.95,"#191a1d",0,null],[0.54,0.52,0.18,0.92,4.36,1.9,"#fffaf2",0,null],[0.26,0.38,0.25,0.92,4.4,1.95,"#191a1d",0,null]],"parts":{}},
    "duck-b": {"name":"Sunny Duckling","move":"walk","unit":0.085,"boxes":[[0.36,1.05,0.36,-0.65,0.24,0,"#e87820",0,null],[1.1,0.25,1.25,-0.65,0,0.35,"#e87820",0,null],[0.42,1.25,2.5,-1.45,1.65,-0.1,"#f2dc72",0,null],[0.36,1.05,0.36,0.65,0.24,0,"#e87820",0,null],[1.1,0.25,1.25,0.65,0,0.35,"#e87820",0,null],[0.42,1.25,2.5,1.45,1.65,-0.1,"#f2dc72",0,null],[2.6,2,3.9,0,1.2,0,"#fff29c",0,null],[1.9,1.8,1.85,0,3.2,1.55,"#fff29c",0,null],[1.5,0.48,1.2,0,3.45,2.8,"#f07e22",0,null],[1.2,0.85,0.9,0,2.45,-2.1,"#fff29c",0,null],[0.28,0.4,0.25,-0.92,4.1,1.95,"#1b1c20",0,null],[0.28,0.4,0.25,0.92,4.1,1.95,"#1b1c20",0,null]],"parts":{}},
    "goose-b": {"name":"White Farm Goose","move":"walk","unit":0.1,"boxes":[[0.42,1,0.42,-0.75,0.25,-0.1,"#ee8a22",0,null],[1.3,0.25,1.5,-0.75,0,0.35,"#ee8a22",0,null],[0.42,1,0.42,0.75,0.25,-0.1,"#ee8a22",0,null],[1.3,0.25,1.5,0.75,0,0.35,"#ee8a22",0,null],[2.9,2,4.4,0,1.25,0,"#f6f3ec",0,null],[2.96,0.8,3.2,0,1.25,0.3,"#fffdf8",0,null],[2.5,1.9,1.3,0,1.9,2,"#f6f3ec",0,null],[0.5,1.8,3.4,-1.6,1.5,-0.3,"#e3ded1",0,null],[0.54,0.45,3.3,-1.62,1.45,-0.3,"#fbf8f1",0,null],[0.5,1.8,3.4,1.6,1.5,-0.3,"#e3ded1",0,null],[0.54,0.45,3.3,1.62,1.45,-0.3,"#fbf8f1",0,null],[1.5,0.9,1.5,0,2.5,-2.5,"#e3ded1",0,null],[1.6,0.5,0.45,0,2.3,-3,"#fffdf8",0,null],[1.1,1.7,1.1,0,2.9,2.2,"#f6f3ec",0,null],[1,1.4,1,0,4.5,2.55,"#f6f3ec",0,null],[1.5,1.3,1.7,0,5.5,3,"#f6f3ec",0,null],[0.95,0.5,1.4,0,5.7,4.25,"#f39a1f",0,null],[0.7,0.5,0.6,0,6.2,3.7,"#e8801a",0,null],[0.3,0.45,0.45,-0.78,6.1,3.45,"#16161a",0,null],[0.3,0.45,0.45,0.78,6.1,3.45,"#16161a",0,null]],"parts":{}},
    "chicken-b": {"name":"Red Hen","move":"walk","unit":0.085,"boxes":[[0.38,1.35,0.38,-0.65,0.25,0.1,"#df9822",0,null],[0.9,0.28,1.1,-0.65,0,0.35,"#df9822",0,null],[0.45,1.55,2.2,-1.5,2,-0.1,"#a85624",0,null],[0.38,1.35,0.38,0.65,0.25,0.1,"#df9822",0,null],[0.9,0.28,1.1,0.65,0,0.35,"#df9822",0,null],[0.45,1.55,2.2,1.5,2,-0.1,"#a85624",0,null],[2.7,2.35,3.3,0,1.55,0,"#c87138",0,null],[1.8,1.8,1.75,0,3.25,1,"#d47e42",0,null],[0.48,0.85,1.25,0,4.95,0.95,"#cf2924",0,null],[0.65,0.5,0.85,0,3.65,2.1,"#f5be32",0,null],[0.45,0.65,0.45,0,3,1.9,"#cf2924",0,null],[0.85,1.9,1.25,0,2.9,-1.8,"#2c4c3b",0,null],[0.25,0.38,0.25,-0.88,4.2,1.4,"#1e1f24",0,null],[0.25,0.38,0.25,0.88,4.2,1.4,"#1e1f24",0,null]],"parts":{}},
    "rabbit-a": {"name":"Cottontail Bunny","move":"hop","unit":0.07,"boxes":[[0.65,0.45,1.55,-0.85,0,-0.45,"#c4bbb0",0,null],[0.55,1.1,0.55,-0.65,0,1.1,"#c4bbb0",0,null],[0.55,2.2,0.5,-0.62,4,0.85,"#dcd5c8",0,null],[0.28,1.55,0.18,-0.62,4.15,1.05,"#f2b0bf",0,null],[0.65,0.45,1.55,0.85,0,-0.45,"#c4bbb0",0,null],[0.55,1.1,0.55,0.65,0,1.1,"#c4bbb0",0,null],[0.55,2.2,0.5,0.62,4,0.85,"#dcd5c8",0,null],[0.28,1.55,0.18,0.62,4.15,1.05,"#f2b0bf",0,null],[2.5,2.25,3.4,0,0.45,-0.1,"#dcd5c8",0,null],[2.2,1.95,2,0,2.15,1.15,"#dcd5c8",0,null],[0.6,0.42,0.25,0,2.75,2.18,"#f08ea6",0,null],[0.95,0.95,0.95,0,0.9,-1.9,"#ffffff",0,null],[0.66,0.58,0.18,-0.72,3.21,2.1,"#fffaf2",0,null],[0.38,0.44,0.25,-0.72,3.25,2.15,"#231e1f",0,null],[0.66,0.58,0.18,0.72,3.21,2.1,"#fffaf2",0,null],[0.38,0.44,0.25,0.72,3.25,2.15,"#231e1f",0,null]],"parts":{}},
    "rabbit-c": {"name":"Dutch Bunny","move":"hop","unit":0.07,"boxes":[[0.65,0.45,1.5,-0.85,0,-0.5,"#34353c",0,null],[0.55,1.3,0.55,-0.65,0,1.1,"#f7f5f0",0,null],[0.52,2.2,0.48,-0.6,4.15,0.9,"#34353c",0,null],[0.65,0.45,1.5,0.85,0,-0.5,"#34353c",0,null],[0.55,1.3,0.55,0.65,0,1.1,"#f7f5f0",0,null],[0.52,2.2,0.48,0.6,4.15,0.9,"#34353c",0,null],[2.5,2.3,3.4,0,0.6,-0.1,"#34353c",0,null],[2.58,2.35,1.45,0,0.6,0.9,"#f7f5f0",0,null],[2.2,1.95,2,0,2.3,1.2,"#34353c",0,null],[0.7,1.4,0.3,0,2.75,2.2,"#f7f5f0",0,null],[0.55,0.38,0.25,0,2.85,2.3,"#f08ea6",0,null],[0.95,0.95,0.95,0,1.05,-1.9,"#ffffff",0,null],[0.66,0.58,0.18,-0.72,3.31,2.13,"#fffaf2",0,null],[0.38,0.44,0.25,-0.72,3.35,2.18,"#1e1f24",0,null],[0.66,0.58,0.18,0.72,3.31,2.13,"#fffaf2",0,null],[0.38,0.44,0.25,0.72,3.35,2.18,"#1e1f24",0,null]],"parts":{}},
    "bird-b": {"name":"Orchard Blue Jay","move":"fly","unit":0.085,"boxes":[[0.24,0.75,0.24,-0.4,0.1,0,"#363a45",0,"legs"],[0.55,0.18,0.65,-0.4,0,0.15,"#363a45",0,"legs"],[0.24,0.75,0.24,0.4,0.1,0,"#363a45",0,"legs"],[0.55,0.18,0.65,0.4,0,0.15,"#363a45",0,"legs"],[1.55,1.25,2.1,0,0.85,0,"#f2efe8",0,null],[1.6,0.65,2.1,0,1.55,-0.05,"#3678c4",0,null],[0.32,0.85,1.75,-0.9,1.2,-0.1,"#2a60a6",0,"wingL"],[0.32,0.85,1.75,0.9,1.2,-0.1,"#2a60a6",0,"wingR"],[1.18,1,1.15,0,1.9,0.9,"#3678c4",0,null],[1.24,0.3,1.2,0,1.95,0.85,"#23262e",0,null],[0.6,0.55,0.65,0,2.85,0.7,"#478ee0",0,null],[0.45,0.35,0.8,0,2.2,1.7,"#2a2d36",0,null],[0.85,0.45,1.35,0,1.55,-1.5,"#3678c4",0,null],[0.2,0.24,0.22,-0.52,2.5,1.1,"#16171c",0,null],[0.2,0.24,0.22,0.52,2.5,1.1,"#16171c",0,null]],"parts":{"wingL":[-0.74,2.05,-0.1],"wingR":[0.74,2.05,-0.1],"legs":[0,0.9,0]}},
    "bird-c": {"name":"Orchard Robin","move":"fly","unit":0.085,"boxes":[[0.26,0.8,0.26,-0.42,0.1,0,"#4a382b",0,"legs"],[0.55,0.18,0.65,-0.42,0,0.15,"#4a382b",0,"legs"],[0.26,0.8,0.26,0.42,0.1,0,"#4a382b",0,"legs"],[0.55,0.18,0.65,0.42,0,0.15,"#4a382b",0,"legs"],[1.6,1.2,2.15,0,0.85,0,"#59483b",0,null],[1.4,0.95,1.1,0,0.9,0.65,"#d85f32",0,null],[0.32,0.9,1.8,-0.92,1.15,-0.1,"#3b3028",0,"wingL"],[0.32,0.9,1.8,0.92,1.15,-0.1,"#3b3028",0,"wingR"],[1.18,1.05,1.15,0,1.85,0.95,"#46392f",0,null],[0.48,0.38,0.82,0,2.2,1.78,"#f0b828",0,null],[0.88,0.42,1.25,0,1.55,-1.45,"#3b3028",0,null],[0.2,0.24,0.22,-0.52,2.48,1.15,"#ffffff",0,null],[0.2,0.24,0.22,0.52,2.48,1.15,"#ffffff",0,null]],"parts":{"wingL":[-0.76,2.05,-0.1],"wingR":[0.76,2.05,-0.1],"legs":[0,0.9,0]}},
  };
  // animals:end
  // Each goes from `from` to `to` ([x, y, z]) every `every` seconds, the first time after `first`, then waits out of
  // sight; keep their lanes clear of the people's marks. across: true when both ends are outside the picture (no growing in and out). is: an id above (cat-a, cat-b, rabbit-a, rabbit-c, bird-b, bird-c).
  // Walkers swing their legs and tail, rabbits hop, birds open their wings and flap. Returns tick(idle) for the set's tick.
  function critters(THREE, scene, list) {
    const mats = {};
    const made = list.map((c) => {
      const a = ANIMALS[c.is]; if (!a) return null;
      const { group: g, body, parts } = animal(THREE, c.is, { size: c.size, mats }); g.visible = false; scene.add(g);
      if (a.move === "fly" && parts.legs) parts.legs.visible = false;                      // tucked up in flight
      const [x0, , z0] = c.from, [x1, , z1] = c.to, dist = Math.hypot(x1 - x0, z1 - z0);
      g.rotation.y = Math.atan2(x1 - x0, z1 - z0);
      const speed = c.speed ?? { walk: 0.7, hop: 0.8, fly: 2.2 }[a.move];
      return { ...c, move: a.move, g, body, parts, dist, takes: dist / speed };
    }).filter(Boolean);
    return (idle) => {
      for (const c of made) {
        const t = idle - (c.first ?? 3), k = t < 0 ? -1 : t % (c.every ?? 20);
        c.g.visible = k >= 0 && k < c.takes;
        if (!c.g.visible) continue;
        const u = k / c.takes, P = c.parts;
        let y = lerp(c.from[1], c.to[1], u);
        c.g.scale.setScalar(c.across ? 1 : Math.min(1, u * 8 + 0.001, (1 - u) * 8 + 0.001));   // it grows in and out, never a sudden blink; `across`: both ends are out of the picture, so it just comes and goes
        let go = u;
        if (c.move === "fly") {
          y += Math.sin(idle * 1.7) * 0.07;
          const f = Math.sin(idle * 14) * 0.7;                                              // wings out to the sides, beating
          if (P.wingL) { P.wingL.rotation.z = -Math.PI / 2 - f; P.wingL.scale.set(1, 1.7, 1); }
          if (P.wingR) { P.wingR.rotation.z = Math.PI / 2 + f; P.wingR.scale.set(1, 1.7, 1); }
        } else if (c.move === "hop") {
          // a real hop: crouch, push off with the back legs, stretch out in the air, land on the front paws, gather, rest
          const hops = Math.max(1, Math.round(c.dist / 0.45)), n = Math.min(hops - 1, Math.floor(u * hops)), q = u * hops - n;
          const ease = (a, b) => { const k = Math.max(0, Math.min(1, (q - a) / (b - a))); return k * k * (3 - 2 * k); };
          const air = Math.max(0, Math.min(1, (q - 0.16) / 0.52)), up = Math.sin(air * Math.PI), crouch = ease(0, 0.12) - ease(0.12, 0.24) + 0.8 * (ease(0.62, 0.72) - ease(0.74, 0.92));
          const pitch = -0.34 * (ease(0.1, 0.26) - ease(0.32, 0.5)) + 0.26 * (ease(0.46, 0.62) - ease(0.68, 0.84)), unit = ANIMALS[c.is].unit * (c.size ?? 1);
          go = (n + air) / hops;                                                             // it moves only while it is in the air
          y += up * 0.2 + Math.abs(Math.sin(pitch)) * 1.35 * unit;
          c.body.rotation.x = pitch; c.body.scale.set(unit * (1 + crouch * 0.05), unit * (1 - crouch * 0.14), unit * (1 + up * 0.08));
          if (P.back) P.back.rotation.x = 1.0 * (ease(0.14, 0.28) - ease(0.36, 0.6));         // kicked out behind, then swung under
          if (P.front) P.front.rotation.x = 0.75 * (ease(0.14, 0.28) - ease(0.32, 0.46)) - 0.55 * (ease(0.34, 0.5) - ease(0.6, 0.7));   // tucked, then reaching
          if (P.ears) P.ears.rotation.x = -0.5 * (ease(0.14, 0.34) - ease(0.56, 0.74)) + 0.16 * (ease(0.64, 0.74) - ease(0.78, 0.95));  // blown back, then a flop
        } else {
          const bird = /^(duck|goose|chicken)/.test(c.is), w = Math.sin(idle * (bird ? 7 : 9)); stepLegs(P, w * 0.5);
          if (bird) { for (const [q, k] of [["leg0", Math.cos(idle * 7)], ["leg1", -Math.cos(idle * 7)]]) if (P[q]) P[q].position.y = P[q].userData.y ??= P[q].position.y, P[q].position.y = P[q].userData.y + Math.max(0, -k) * 0.35; c.body.rotation.z = w * 0.07; }   // the foot that comes forward is lifted, and it waddles
          if (P.tail) P.tail.rotation.x = -0.15 + Math.sin(idle * 2.3) * 0.2;
          c.body.position.y = Math.abs(w) * 0.008;
        }
        c.g.position.set(lerp(c.from[0], c.to[0], go), y, lerp(c.from[2], c.to[2], go));
      }
    };
  }

  // ───────── 5. sets ─────────
  const SETS = {
    // A family prayer corner at night: plank floor, a window on the back wall, a table for the wreath, a lectern.
    "prayer-corner"(THREE, scene, opts = {}) {
      const box = (w, h, d, color, x, y, z, o = {}) => {
        const { cast, ...mo } = o;
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color, ...mo }));
        m.position.set(x, y, z); m.castShadow = cast ?? true; m.receiveShadow = true; scene.add(m); return m;
      };
      // floor planks
      for (let i = 0; i < 24; i++) {
        const c = ["#6b4528", "#734b2b", "#5f3d23", "#7a5130"][i % 4];
        box(0.26, 0.04, 6, c, -3.1 + i * 0.27, -0.02, 0, { cast: false });
      }
      box(6.5, 0.02, 6, "#2a1810", 0, -0.06, 0, { cast: false });   // boards under them: the bright grass outside blinked through the cracks (his note, Dec 28)
      // walls: back wall with a window opening, left wall, a darker skirting
      const wall = "#d9c9b0", wx = 1.55, ww = 1.0, wy = 1.0, wh = 1.25;
      box(wx - ww / 2 + 3.2, 3.2, 0.12, wall, (-3.2 + wx - ww / 2) / 2, 1.6, -2.56);
      box(3.2 - (wx + ww / 2), 3.2, 0.12, wall, (wx + ww / 2 + 3.2) / 2, 1.6, -2.56);
      box(ww, wy, 0.12, wall, wx, wy / 2, -2.56);
      box(ww, 3.2 - wy - wh, 0.12, wall, wx, wy + wh + (3.2 - wy - wh) / 2, -2.56);
      box(0.12, 3.2, 5.2, "#cfbea4", -3.2, 1.6, 0);
      box(0.12, 3.2, 5.2, "#cfbea4", 3.2, 1.6, 0, { cast: false });
      box(6.4, 0.14, 0.05, "#4a2f1c", 0, 0.07, -2.49);
      box(0.05, 0.14, 5.2, "#4a2f1c", -3.13, 0.07, 0);
      // window frame, sill and the sky behind it (night that can turn to dawn)
      box(ww + 0.12, 0.08, 0.2, "#efe6d4", wx, wy - 0.02, -2.46);
      box(ww + 0.12, 0.06, 0.16, "#efe6d4", wx, wy + wh, -2.5);
      box(0.06, wh, 0.16, "#efe6d4", wx - ww / 2, wy + wh / 2, -2.5);
      box(0.06, wh, 0.16, "#efe6d4", wx + ww / 2, wy + wh / 2, -2.5);
      box(0.04, wh, 0.08, "#efe6d4", wx, wy + wh / 2, -2.52);
      box(ww, 0.04, 0.07, "#efe6d4", wx, wy + wh * 0.55, -2.52);   // a little thinner than the upright, so the two never tie where they cross
      const world = outside(THREE, scene, { x: wx, z: -2.62, day: opts.sky === "day" ? 1 : 0 });   // the same world in every window
      // table with an Advent-purple runner
      box(1.3, 0.06, 0.75, "#8a5a32", 0.2, 0.74, -1.45);
      for (const [x, z] of [[-0.38, -1.75], [0.78, -1.75], [-0.38, -1.15], [0.78, -1.15]]) box(0.06, 0.72, 0.06, "#6e4526", x, 0.36, z);
      box(0.42, 0.012, 0.8, "#5b2d86", 0.2, 0.776, -1.45, { cast: false });
      box(0.42, 0.25, 0.012, "#5b2d86", 0.2, 0.66, -1.06, { cast: false });
      // lectern with an open book
      // (lectern-high: about his chest, never his face; it stands clear of his shoulder)
      const LX = -1.35, LZ = -0.7, LH = 0.66;
      box(0.1, LH, 0.1, "#6e4526", LX, LH / 2, LZ);
      box(0.44, 0.05, 0.36, "#6e4526", LX, 0.03, LZ);
      const top = box(0.5, 0.05, 0.38, "#8a5a32", LX, LH + 0.04, LZ); top.rotation.x = 0.35;
      const page = (x) => { const p = box(0.2, 0.02, 0.27, "#f4ecd8", LX + x, LH + 0.08, LZ + 0.01); p.rotation.x = 0.35; p.rotation.z = x > 0 ? -0.05 : 0.05; };
      page(-0.105); page(0.105);
      const ribbon = box(0.015, 0.005, 0.2, "#b8262f", LX + 0.02, LH + 0.09, LZ + 0.13, { cast: false }); ribbon.rotation.x = 0.6;
      // a bookshelf on the left wall
      box(0.32, 1.5, 1.0, "#5c3a21", -2.96, 0.75, 0.9);
      const bookC = ["#2f5d8a", "#8c2f2f", "#d0a24a", "#3f6b3a", "#6a3d8a", "#c9c2b0"];
      for (let row = 0; row < 3; row++) {
        box(0.3, 0.03, 0.96, "#4a2f1c", -2.92, 0.32 + row * 0.42, 0.9);
        let z = 0.45;
        for (let i = 0; z < 1.32; i++) {
          const w = 0.05 + hash(i, row, 3) * 0.04, h = 0.22 + hash(row, i, 7) * 0.1;
          box(0.2, h, w, bookC[(i * 3 + row) % bookC.length], -2.88, 0.335 + row * 0.42 + h / 2, z, { cast: false });
          z += w + 0.008;
        }
      }
      // a wooden cross on the back wall, a round rug, a floor lamp
      box(0.07, 0.55, 0.04, "#7a4b28", -0.55, 2.05, -2.48); box(0.34, 0.07, 0.04, "#7a4b28", -0.55, 2.17, -2.48);
      const rug = new Vox();
      for (let x = -14; x <= 14; x++) for (let z = -9; z <= 9; z++) {
        const r = Math.hypot(x / 14, z / 9);
        if (r <= 1) rug.set(x, 0, z, r > 0.86 ? "#7d2f3f" : r > 0.7 ? "#e2c27a" : tint("#a8455a", 0.05));
      }
      const rugM = rug.mesh(THREE, 0.06, { shadow: false }); rugM.scale.y = 0.15; rugM.position.set(0.9, 0, 0.55); scene.add(rugM);
      box(0.05, 1.5, 0.05, "#2e2a26", 2.55, 0.75, -1.9); box(0.3, 0.05, 0.3, "#2e2a26", 2.55, 0.03, -1.9);
      box(0.42, 0.28, 0.42, "#f2d7a1", 2.55, 1.58, -1.9, { emissive: new THREE.Color("#a8742c"), cast: false });
      // a lived-in Catholic home (his notes, Dec 18 and 19): layers on every wall, like a YouTuber's set. A blessed palm
      // behind the cross and a red lamp under it, his Mary on her own little shelf with candles, the Sacred Heart, a
      // rosary on its peg, holy water by the door; books, family photos, a clock; a fern (each room its own plants and lamps)
      furnish.curtains(THREE, scene, wx, ww, wy, wy + wh, -2.33, { color: "#7a2f3a" });
      furnish.plant(THREE, scene, -1.7, -2.2, { kind: "fern", pot: "#8a6a4a" });
      furnish.photo(THREE, scene, -2.35, 1.72, -2.487, { seed: 1 }); furnish.photo(THREE, scene, -1.88, 1.98, -2.487, { w: 0.22, h: 0.28, seed: 2 });
      // a lesson that hangs its own icon over the table (mark `icon`) needs that wall: Mary stands on the left shelf instead
      const iconHung = Object.values(opts.props || {}).some((p) => p?.mark === "icon" || p?.mark === "icon-high");
      const [mx, my] = iconHung ? [-2.0, 1.25] : [0.2, 1.72];
      furnish.shelf(THREE, scene, -2.2, 1.25, -2.495, 1.0, iconHung ? { things: false, books: false } : { seed: 1 });
      furnish.palm(THREE, scene, -0.55, 2.05, -2.494);
      furnish.lampada(THREE, scene, -0.55, 1.62, -2.36);
      furnish.holyPicture(THREE, scene, -1.25, 1.62, -2.495, { kind: "heart", w: 0.26 });
      if (!iconHung) furnish.shelf(THREE, scene, 0.2, 1.72, -2.495, 0.56, { things: false, books: false });
      furnish.statue(THREE, scene, opts.statues?.mary, mx, my + 0.0175, -2.38);
      for (const dx of [-0.19, 0.19]) furnish.votive(THREE, scene, mx + dx, my + 0.0175, -2.37, { color: "#2f5a9a" });
      furnish.rosary(THREE, scene, 0.72, 1.62, -2.495);
      furnish.holyWater(THREE, scene, -3.135, 1.3, -0.55, { face: Math.PI / 2 });
      furnish.clock(THREE, scene, -0.98, 2.4, -2.495);
      for (const [x, y] of [[-1.55, 2.3], [-2.55, 2.45]]) furnish.pendant(THREE, scene, x, y, -2.2, { ceil: 3.2 });
      if (!opts.clearCorner) furnish.bookcase(THREE, scene, -3.135, -1.75, { w: 0.9, h: 1.8, seed: 7, face: Math.PI / 2, top: "snake" });   // Epiphany's door and Theophany's priest need that corner

      // light: warm lamp, a little moonlight through the window, soft fill
      scene.add(new THREE.HemisphereLight("#ffd9b8", "#2a1a2e", 0.42));
      const lamp = new THREE.PointLight("#ffc07a", 1.0, 6, 1.6); lamp.position.set(2.45, 1.55, -1.7); scene.add(lamp);
      const key = new THREE.DirectionalLight("#ffd2a0", 0.42);
      key.position.set(2.5, 3.2, 2.0); key.target.position.set(-0.6, 0.6, -1.2);
      key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
      Object.assign(key.shadow.camera, { left: -3.5, right: 3.5, top: 3.5, bottom: -3.5, near: 0.5, far: 10 });
      key.shadow.bias = -0.002; key.shadow.normalBias = 0.02;
      scene.add(key, key.target);
      const moon = new THREE.DirectionalLight("#8fa2ff", 0.18); moon.position.set(1.5, 2.5, -4); scene.add(moon);

      return {
        marks: {
          "lectern-side": { pos: [-2.1, 0, -0.9], face: 0.6 },
          rug: { pos: [1.15, 0, 0.75], face: -0.3 },
          "table-front": { pos: [1.1, 0, -0.6], face: -2.4 },
          table: { pos: [0.2, 0.78, -1.45] },
          window: { pos: [wx, wy + 0.82, -2.85] },
          icon: { pos: [0.22, 1.66, -2.49] },
          board: { pos: [2.62, 0, 0.35], face: -Math.PI / 2 },
          "board-side": { pos: [2.15, 0, -0.5], face: -0.75 },
          "class-a": { pos: [1.05, 0, 1.05], face: 1.9 },
          "class-b": { pos: [1.05, 0, 0.2], face: 1.38 },
          "window-floor": { pos: [1.5, 0, -2.05], face: -0.25 },   // on the floor under the window (shoes for Saint Nicholas)
        },
        shots: {
          wide: { pos: [0.7, 1.85, 3.7], look: [-0.3, 0.95, -1.1] },
          dad: { pos: [-0.95, 1.2, 1.55], look: [-1.8, 0.78, -0.8] },
          lectern: { pos: [-0.7, 1.3, 1.0], look: [-1.65, 0.72, -0.8] },
          window: { pos: [0.75, 1.35, 0.55], look: [1.5, 1.65, -2.6] },
          wreath: { pos: [-0.6, 1.5, 0.15], look: [0.2, 0.84, -1.45] },
          "wreath-close": { pos: [-0.2, 1.36, -0.3], look: [0.18, 0.93, -1.45] },
          end: { pos: [0.2, 2.15, 4.2], look: [-0.1, 0.9, -1.2] },
          icon: { pos: [0.1, 1.55, -0.85], look: [0.22, 1.5, -2.5] },
          class: { pos: [-0.2, 1.75, 2.4], look: [2.3, 0.75, 0.2] },
          "window-floor": { pos: [1.2, 0.5, -1.0], look: [1.5, 0.15, -2.05] },   // down low, at what stands under the window
          board: { pos: [1.05, 1.45, 0.05], look: [2.62, 1.08, 0.4] },   // square on to the wall: never past the room's open front (his note, Dec 19)
        },
        parts: {
          "window.dawn": {
            fade: 2.5,
            set(k) { world.setDay(opts.sky === "day" ? 1 : k * 0.85); moon.color.set("#8fa2ff").lerp(new THREE.Color("#ffb38a"), k); moon.intensity = 0.18 + k * 0.35; },
          },
        },
        solids: [[0.2, -1.45, 1.3, 0.75, 0.78], [-1.35, -0.7, 0.44, 0.4, 0.75], [-2.96, 0.9, 0.32, 1.0, 1.5], [2.55, -1.9, 0.42, 0.42, 1.7], [-1.7, -2.2, 0.44, 0.44, 0.62], ...(opts.clearCorner ? [] : [[-2.97, -1.75, 0.34, 0.92, 1.8]])],
        solidNames: ["the table", "the lectern", "the bookshelf", "the lamp", "the plant", "the corner bookcase"],
        tick(t, idle) { lamp.intensity = 1.0 + Math.sin(idle * 2.3) * 0.02; },
      };
    },
  };

  // ───────── 6. props ─────────
  const PROPS = {
    // An Advent wreath: fir ring with berries, three purple candles and one rose one. candle1..4 can be lit, and
    // placed (`start: empty` leaves the four brass holders bare until a build question puts each candle in).
    "advent-wreath"(THREE, { glow, Vox, tint }) {
      const V = 0.026, group = new THREE.Group();
      const ring = new Vox();
      const R = 8.2, r = 2.6;
      for (let x = -12; x <= 12; x++) for (let z = -12; z <= 12; z++) for (let y = 0; y <= 5; y++) {
        if (Math.hypot(Math.hypot(x, z) - R, (y - 1.6) * 1.15) <= r) {
          const h = hash(x, y, z);
          ring.set(x, y, z, h < 0.06 ? "#d63a3a" : h < 0.4 ? "#1f6b34" : h < 0.7 ? "#2b8741" : "#175a2a");
        }
      }
      // a purple bow at the front
      ring.box(-2, 3, 10, 2, 4, 11, "#6a35a0"); ring.set(-3, 4, 11, "#7d45b8"); ring.set(3, 4, 11, "#7d45b8"); ring.box(-1, 1, 11, -1, 2, 11, "#6a35a0"); ring.box(1, 1, 11, 1, 2, 11, "#6a35a0");
      const angles = [-Math.PI * 0.25, -Math.PI * 0.75, Math.PI * 0.75, Math.PI * 0.25]; // candle1 front left, then round
      for (const a of angles) {                                          // a brass holder under each candle
        const cx = Math.round(Math.sin(a) * R), cz = Math.round(Math.cos(a) * R);
        ring.box(cx - 2, 3, cz - 2, cx + 1, 3, cz + 1, (x, y, z) => (hash(x, y, z) < 0.5 ? "#c9a24a" : "#b08a3a"));
        for (let x = cx - 2; x <= cx + 1; x++) for (let z = cz - 2; z <= cz + 1; z++) for (let y = 4; y <= 6; y++) ring.m.delete(`${x},${y},${z}`);
      }
      const ringM = ring.mesh(THREE, V); ringM.position.set(-0.5 * V, 0, -0.5 * V); group.add(ringM);
      const parts = {}, hits = {}, places = {}, spots = {};
      const colors = ["#6a2fa3", "#6a2fa3", "#e58fb5", "#6a2fa3"];
      angles.forEach((a, i) => {
        const cg = new THREE.Group();
        const c = new Vox();
        c.box(-1, 0, -1, 0, 8, 0, tint(colors[i], 0.05));
        c.set(-1, 9, -1, "#3a2a20");
        const cm = c.mesh(THREE, V); cg.add(cm);
        const baseY = 4 * V;
        cg.position.set(Math.sin(a) * R * V, baseY, Math.cos(a) * R * V);
        group.add(cg);
        places[`candle${i + 1}`] = {
          set(k) {                                                         // drops in from above with a little bounce
            cg.visible = k > 0.001;
            const e = smooth(k);
            cg.position.y = baseY + (1 - e) * 0.3 + Math.sin(clamp((k - 0.6) / 0.4) * Math.PI) * 0.025;
          },
        };
        // the flame: two voxels and a glow, and its light
        const flame = new THREE.Group();
        const outer = new THREE.Mesh(new THREE.BoxGeometry(V * 1.6, V * 3, V * 1.6), new THREE.MeshBasicMaterial({ color: "#ff9a2a" }));
        const inner = new THREE.Mesh(new THREE.BoxGeometry(V * 0.9, V * 1.8, V * 0.9), new THREE.MeshBasicMaterial({ color: "#fff4c2" }));
        outer.position.y = V * 11.6; inner.position.y = V * 11.2;
        const halo = glow("#ffb347", 0.5); halo.position.y = V * 11.8;
        flame.add(outer, inner, halo); flame.position.set(-0.5 * V, 0, -0.5 * V);
        cg.add(flame);
        const light = new THREE.PointLight("#ffa04a", 0, 2.2, 2); light.position.set(0, V * 12, 0); cg.add(light);
        // a hit box bigger than the candle, for small fingers
        const spot = new THREE.Object3D(); spot.position.set(cg.position.x, baseY + 0.14, cg.position.z); group.add(spot);
        spots[`candle${i + 1}`] = spot;                                    // where the candle stands, placed or not
        const hit = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.42, 0.16), new THREE.MeshBasicMaterial({ visible: false }));
        hit.position.y = 0.14; cg.add(hit);
        hits[`candle${i + 1}`] = hit;
        parts[`candle${i + 1}`] = {
          fade: 0.45,
          set(k, idle) {
            flame.visible = k > 0.001;
            const f = 1 + Math.sin(idle * 13 + i) * 0.08 + Math.sin(idle * 7.3 + i * 2) * 0.06;
            flame.scale.set(k, k * f, k);
            halo.material.uniforms.amt.value = k * (0.85 + Math.sin(idle * 9 + i) * 0.1);
            light.intensity = k * 1.3 * f;
          },
        };
      });
      return { group, parts, hits, places, spots };
    },

    // The star of Bethlehem, seen through the window.
    "night-star"(THREE, { glow, Vox }) {
      const group = new THREE.Group();
      const s = new Vox();
      for (let x = -7; x <= 7; x++) for (let y = -7; y <= 7; y++) {
        const a = Math.atan2(y, x), r = Math.hypot(x, y);
        const spike = 3.2 + 3.6 * Math.pow(Math.abs(Math.cos(a * 2.5)), 6);
        if (r <= spike) s.set(x, y, 0, r < 2 ? "#fffbe6" : "#ffd35c");
      }
      const m = s.mesh(THREE, 0.022, { mat: { emissive: new THREE.Color("#ffcf4a") }, shadow: false });
      group.add(m);
      const g = glow("#ffd77a", 1.0); g.position.z = 0.02; group.add(g);
      return { group, tick(t, idle) { m.rotation.z = Math.sin(idle * 0.6) * 0.06; g.material.uniforms.amt.value = 0.8 + Math.sin(idle * 2.1) * 0.15; } };
    },

    // A chalkboard on an easel, for "now you teach": `title` is chalked at the top; a teach question writes its answer.
    chalkboard(THREE, { makeCanvas, spec }) {
      const group = new THREE.Group(), bw = 1.1, bh = 0.72, by = 0.78;
      const wood = new THREE.MeshLambertMaterial({ color: "#7a4b28" });
      const add = (w, h, d, mat, x, y, z, rx = 0) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.rotation.x = rx;
        m.castShadow = true; m.receiveShadow = true; group.add(m); return m;
      };
      add(0.05, 1.72, 0.05, wood, -0.46, 0.86, 0.02); add(0.05, 1.72, 0.05, wood, 0.46, 0.86, 0.02);
      add(0.05, 1.7, 0.05, wood, 0, 0.84, -0.12, 0.14);   // the back leg: its foot on the floor, short of the wall behind (his note, Dec 19)
      add(bw + 0.14, 0.04, 0.1, wood, 0, by - 0.05, 0.08);
      add(bw + 0.08, bh + 0.08, 0.035, wood, 0, by + bh / 2, 0.05);
      const chalk = new THREE.MeshLambertMaterial({ color: "#f4efe2" });
      add(0.08, 0.018, 0.018, chalk, 0.3, by - 0.02, 0.1); add(0.06, 0.018, 0.018, chalk, 0.4, by - 0.02, 0.09);
      const W = 1024, H = Math.round(W * bh / bw), cv = makeCanvas(W, H), c = cv.getContext("2d");
      const tex = new THREE.CanvasTexture(cv); tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false;
      const mat = new THREE.MeshLambertMaterial({ map: tex, emissive: new THREE.Color("#4a4a4a"), emissiveMap: tex });
      const surf = new THREE.Mesh(new THREE.PlaneGeometry(bw, bh), mat);
      surf.position.set(0, by + bh / 2, 0.07); surf.receiveShadow = true; group.add(surf);
      const FONT = "'Baloo 2', 'Trebuchet MS', sans-serif";
      let drawn = null;
      function write(text, k) {
        const n = Math.round(text.length * clamp(k)), key = text.slice(0, n);
        if (key === drawn) return;
        drawn = key;
        c.fillStyle = "#24392d"; c.fillRect(0, 0, W, H);
        for (let i = 0; i < 16; i++) {                                    // old chalk smudges
          c.fillStyle = `rgba(255,255,255,${0.025 + hash(i, 2, 3) * 0.03})`;
          c.beginPath(); c.ellipse(hash(i, 1, 1) * W, hash(i, 4, 2) * H, 60 + hash(i, 3, 3) * 150, 18 + hash(i, 5, 5) * 40, hash(i, 6, 6) * 3, 0, Math.PI * 2); c.fill();
        }
        c.fillStyle = "rgba(255,250,235,0.93)"; c.textAlign = "center"; c.textBaseline = "alphabetic";
        let px = 104; do c.font = `800 ${px}px ${FONT}`; while (c.measureText(spec.title || "").width > W - 110 && (px -= 4) > 40);   // a long title gets smaller, never cut off at the edges (his note on Guadalupe, Dec 26)
        c.fillText(spec.title || "", W / 2, 128);
        c.fillRect(W / 2 - 150, 146, 300, 6);
        c.textAlign = "left"; c.font = `800 70px ${FONT}`;
        const lines = [], sp = c.measureText(" ").width; let line = "";
        for (const word of text.split(" ")) { const tryL = line ? line + " " + word : word; if (line && c.measureText(tryL).width > W - 120) { lines.push(line); line = word; } else line = tryL; }
        if (line) lines.push(line);
        let left = n, y = 260, x = 60;
        for (const l of lines) {
          if (left <= 0) break;
          const part = l.slice(0, left); left -= l.length + 1;
          c.fillText(part, 60, y); x = 60 + c.measureText(part).width; y += 88;
        }
        if (n > 0 && n < text.length) { c.fillStyle = "#ffffff"; c.fillRect(x + 6, y - 88 - 34, 12, 34); }   // the chalk tip
        tex.needsUpdate = true;
      }
      write("", 0);
      return { group, write, hits: { surface: surf } };
    },

    // A framed picture on the wall: one of the lesson's real images (an icon, a painting, a photo).
    "picture-frame"(THREE, { makeCanvas, spec }) {
      const group = new THREE.Group(), w = spec.w ?? 0.44, h = spec.h ?? 0.56, b = 0.045;
      const gold = new THREE.MeshLambertMaterial({ color: "#c79a3e", emissive: new THREE.Color("#3a2810") });
      const add = (x, y, sx, sy) => { const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, 0.04), gold); m.position.set(x, y, 0.02); m.castShadow = true; group.add(m); };
      add(0, h / 2 + b / 2, w + 2 * b, b); add(0, -h / 2 - b / 2, w + 2 * b, b); add(-w / 2 - b / 2, 0, b, h); add(w / 2 + b / 2, 0, b, h);
      const cv = makeCanvas(400, Math.round(400 * h / w)), tex = new THREE.CanvasTexture(cv);
      tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false;
      const surf = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: tex, emissive: new THREE.Color("#555555"), emissiveMap: tex }));
      surf.position.z = 0.015; group.add(surf);
      let last = undefined;
      function picture(img, name) {
        if (img === last) return;
        last = img; drawPicture(cv.getContext("2d"), cv.width, cv.height, img, name); tex.needsUpdate = true;
      }
      return { group, picture, hits: { picture: surf } };
    },
  };

  /** A real picture, cropped to fill w × h; until there is one, a plain card that says which picture goes here. */
  function drawPicture(c, w, h, img, name) {
    c.save();
    if (img && (img.naturalWidth || img.width)) {
      const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height, s = Math.max(w / iw, h / ih);
      c.drawImage(img, (w - iw * s) / 2, (h - ih * s) / 2, iw * s, ih * s);
    } else {
      const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#2b2350"); g.addColorStop(1, "#5a3f78");
      c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.strokeStyle = "rgba(255,240,210,0.55)"; c.lineWidth = Math.max(3, w / 90); c.setLineDash([w / 30, w / 45]);
      c.strokeRect(w * 0.06, h * 0.06, w * 0.88, h * 0.88); c.setLineDash([]);
      const cx = w / 2, cy = h * 0.4, r = Math.min(w, h) * 0.16;            // a little star over a stable roof
      c.fillStyle = "#ffd35c"; c.beginPath();
      for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.42 : r; c.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
      c.fill();
      c.fillStyle = "rgba(255,240,210,0.85)"; c.beginPath(); c.moveTo(w * 0.28, h * 0.68); c.lineTo(cx, h * 0.56); c.lineTo(w * 0.72, h * 0.68); c.closePath(); c.fill();
      c.fillRect(w * 0.33, h * 0.68, w * 0.34, h * 0.1);
      c.fillStyle = "#fff4e0"; c.textAlign = "center"; c.font = `800 ${Math.round(w / 9)}px Nunito, sans-serif`;
      c.fillText("Your picture", cx, h * 0.88);
    }
    c.restore();
  }

  root.LessonCore = { compile, buildStage, pace, onTv, resolveAt, SETS, PROPS, Vox, POSES, drawPicture, outside, furnish, critters, animal, animalVox, animalIds: Object.keys(SCULPT), beastFree, voxBeast, walkWay, walkAlong, onlyBobs, bobInfo, splitHead, voxFigure, eyeShines, ASH, ASH_V, INK, INK_V, inkSpot, madeFrame, UP_FRONT, haloLight, hasHalo, HALO, METALS, shineMetal, SICK, healing, livingFire };
  // ───────── building blocks for the kits: small voxels drawn as one skin, cut stone, trees, jars, things for a hand ─────────
  // Old places of big plain boxes, and how they are dressed in small blocks (`dress`, below). A name here is all it takes: no kit and no lesson changes.
  const DRESS = root.LessonCore.DRESS = {
    "jerusalem-gate": { rug: false }, "myra-house": { wall: "plaster" }, "nazareth-home": { wall: "plaster" }, "mary-home": { wall: "plaster" }, "nazareth-boy": { wall: "plaster" }, "macrina-house": { wall: "plaster" },
    giving: { rug: false }, "kings-street": { ground: "paving", rug: false }, "kings-street-day": { ground: "paving", rug: false }, "hallow-street": { ground: "paving", rug: false }, "souling-lane": { ground: "paving", rug: false }, "mercy-street": { ground: "paving", rug: false },
    heaven: { rug: false }, "chief-bed": {}, "monk-cell": {}, "macrina-evening": {}, "brothers-cell": {}, "dominic-cell": {}, "dunstan-cell": {}, "martin-dream": {}, "jericho-road": { wall: "rock" }, "thomas-road": { wall: "rock" }, wilderness: { wall: "rock" }, "lent-desert": { wall: "rock" }, sinai: { wall: "rock" }, "church-green": { rug: false }, santiago: { rug: false }, "mercy-green": { rug: false }, "cross-green": { rug: false }, "apostles-room": {}, "last-supper": {}, "john-supper": {}, "eucharist-supper": {}, "forty-days": {}, "pentecost-room": {}, "upper-room-prayer": {}, "capernaum-house": {}, "matthews-house": {}, "temple-court": { ground: "paving", rug: false }, "temple-steps": { ground: "paving", rug: false }, "house-supper": {}, "bethany-home": {}, "thomas-room": {}, "mary-room": {}, "john-ephesus": {}, "ignatius-ephesus": {}, "bethany-supper": {}, "feet-washing": {},
  };
  root.LessonCore.waterClock = { value: 0 };       // moves all the water (waterMat, below)
  root.LessonCore.voxels = (() => {
  const hash = (i, j, k = 0) => (((Math.imul(i + 11, 73856093) ^ Math.imul(j + 7, 19349663) ^ Math.imul(k + 3, 83492791)) >>> 0) % 1000) / 1000;
  const toward = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const boxer = (THREE, into) => (w, h, d, color, x, y, z, o = {}) => {
    const { cast, recv, ry, rx, rz, ...mo } = o;
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color, ...mo }));
    m.position.set(x, y, z); m.rotation.set(rx || 0, ry || 0, rz || 0); m.castShadow = cast ?? true; m.receiveShadow = recv ?? true; into.add(m); return m;
  };
  const sun = (THREE, scene, color, power, at, to, r = 7) => {
    const key = new THREE.DirectionalLight(color, power); key.position.set(...at); key.target.position.set(...to); scene.add(key, key.target);
    key.castShadow = true; Object.assign(key.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 0.5, far: 26 }); return key;
  };
  // Voxels drawn as one skin: only the outside faces, so a whole courtyard of small blocks stays light on a phone.
  const fineLayer = (V) => {
    const m = new Map(), K = (x, y, z) => (x + 2048) * 16777216 + (y + 2048) * 4096 + (z + 2048), r = (a) => Math.round(a / V);
    const L = {
      V, m, r,
      set(x, y, z, c) { m.set(K(x, y, z), [x, y, z, typeof c === "function" ? c(x, y, z) : c]); },
      del(x, y, z) { m.delete(K(x, y, z)); },
      has: (x, y, z) => m.has(K(x, y, z)),
      /** From corner to corner, in meters. */
      box(x0, y0, z0, x1, y1, z1, c) { for (let x = r(x0); x < Math.max(r(x1), r(x0) + 1); x++) for (let y = r(y0); y < Math.max(r(y1), r(y0) + 1); y++) for (let z = r(z0); z < Math.max(r(z1), r(z0) + 1); z++) L.set(x, y, z, c); },
      cut(x0, y0, z0, x1, y1, z1, when = () => true) { for (let x = r(x0); x < r(x1); x++) for (let y = r(y0); y < r(y1); y++) for (let z = r(z0); z < r(z1); z++) if (when((x + 0.5) * V, (y + 0.5) * V, (z + 0.5) * V)) L.del(x, y, z); },
      ball(cx, cy, cz, rx, ry, rz, c, rough = 0) { for (let x = r(cx - rx); x <= r(cx + rx); x++) for (let y = r(cy - ry); y <= r(cy + ry); y++) for (let z = r(cz - rz); z <= r(cz + rz); z++) { const d = ((x + 0.5) * V - cx) ** 2 / rx ** 2 + ((y + 0.5) * V - cy) ** 2 / ry ** 2 + ((z + 0.5) * V - cz) ** 2 / rz ** 2; if (d <= 1 - rough * hash(x, y, z)) L.set(x, y, z, c); } },
      mesh(THREE, o = {}) {
        // only outside faces, and same-colored neighbors joined into one large face. Most of the wait for a new scene is here, so it counts in
        // plain grids of bytes, not in maps of words (Dec 29, 2026: his Fire TV); the faces and their order are the same either way.
        const pos = [], nor = [], col = [], idx = [], C = new THREE.Color(), planes = new Map(), shades = new Map();
        const F = [[1, 0, 0, 0, 1, 0, 0, 0, 1], [-1, 0, 0, 0, 0, 1, 0, 1, 0], [0, 1, 0, 0, 0, 1, 1, 0, 0], [0, -1, 0, 1, 0, 0, 0, 0, 1], [0, 0, 1, 1, 0, 0, 0, 1, 0], [0, 0, -1, 0, 1, 0, 1, 0, 0]];
        let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
        for (const v of m.values()) { const x = v[0], y = v[1], z = v[2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; }
        x0--; y0--; z0--; const nz = z1 - z0 + 2, ny = (y1 - y0 + 2) * nz, cells = m.size ? (x1 - x0 + 2) * ny : 0, full = cells <= 3e7 ? new Uint8Array(cells) : null;   // a rim of empty cells all around
        if (full) for (const v of m.values()) full[(v[0] - x0) * ny + (v[1] - y0) * nz + v[2] - z0] = 1;
        const step = F.map(([a, b, d]) => a * ny + b * nz + d);
        for (const [x, y, z, c] of m.values()) {
          const here = (x - x0) * ny + (y - y0) * nz + z - z0; let shade = shades.get(c); if (shade === undefined) shades.set(c, (shade = shades.size));
          for (let k = 0; k < 6; k++) {
            const D = F[k]; if ((full ? full[here + step[k]] : m.has(K(x + D[0], y + D[1], z + D[2]))) || (k === 3 && y <= 0 && !o.under)) continue;   // nobody sees under what stands on a floor; `under: true` for what sits up, tips or is held
            const at = k < 2 ? x : k < 4 ? y : z, key = (shade * 4096 + at + 2048) * 6 + k, u = D[3] * x + D[4] * y + D[5] * z, w = D[6] * x + D[7] * y + D[8] * z;
            let P = planes.get(key); if (!P) planes.set(key, (P = { k, at, c, u0: u, u1: u, w0: w, w1: w, s: [] }));
            if (u < P.u0) P.u0 = u; else if (u > P.u1) P.u1 = u; if (w < P.w0) P.w0 = w; else if (w > P.w1) P.w1 = w; P.s.push(u, w);
          }
        }
        let grid = new Uint8Array(4096);
        for (const { k, at, c, u0, u1, w0, w1, s } of planes.values()) {
          const [a, b, d, ux, uy, uz, wx, wy, wz] = F[k], nw = w1 - w0 + 2, nu = u1 - u0 + 1, size = nu * nw, side = at + (a + b + d > 0 ? 1 : 0); C.set(c);
          if (grid.length < size) grid = new Uint8Array(size * 2);
          const qs = new Int32Array(s.length / 2); for (let i = 0; i < qs.length; i++) grid[(qs[i] = (s[i * 2] - u0) * nw + s[i * 2 + 1] - w0)] = 1;
          qs.sort();
          for (let t = 0; t < qs.length; t++) {
            const q = qs[t]; if (!grid[q]) continue;
            const j = q % nw, i = (q - j) / nw; let w = 1, h = 1; while (grid[q + w]) w++;
            grow: for (; i + h < nu; h++) for (let n = 0, e = q + h * nw; n < w; n++) if (!grid[e + n]) break grow;
            for (let e = 0; e < h; e++) grid.fill(0, q + e * nw, q + e * nw + w);
            const U0 = i + u0, W0 = j + w0, n0 = pos.length / 3;
            for (let v = 0; v < 4; v++) { const U = v === 1 || v === 2 ? U0 + h : U0, W = v > 1 ? W0 + w : W0; pos.push((Math.abs(a) * side + ux * U + wx * W) * V, (Math.abs(b) * side + uy * U + wy * W) * V, (Math.abs(d) * side + uz * U + wz * W) * V); nor.push(a, b, d); col.push(C.r, C.g, C.b); }
            idx.push(n0, n0 + 1, n0 + 2, n0, n0 + 2, n0 + 3);
          }
        }
        const g = new THREE.BufferGeometry(), f = (v) => new THREE.BufferAttribute(new Float32Array(v), 3);
        g.setAttribute("position", f(pos)); g.setAttribute("normal", f(nor)); g.setAttribute("color", f(col)); g.setIndex(idx);
        const mesh = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true, ...o.mat }));
        mesh.castShadow = o.cast !== false; mesh.receiveShadow = o.recv !== false; return mesh;
      },
    };
    return L;
  };
  // a few millimeters out of line, so blocks of two sizes never share a plane and flicker
  const aside = (m, k = 1) => { m.position.set(0.003 * k, -0.004 * k, 0.003 * k); return m; };
  const mix = (hex, amt) => (x, y, z) => { const n = parseInt(hex.slice(1), 16), k = 1 + (Math.round(hash(x, y, z) * 4) / 4 - 0.5) * 2 * amt; return "#" + [16, 8, 0].map((s) => Math.max(0, Math.min(255, Math.round(((n >> s) & 255) * k))).toString(16).padStart(2, "0")).join(""); };
  const pick = (list, x, y, z = 0) => list[Math.floor(hash(x, y, z) * list.length)];
  /** Cut stones in rows, each its own shade, with the joints a little darker. `along`: which way the wall runs. */
  const ashlar = (tones, along = "x", h = 4, w = 8) => (x, y, z) => {
    const row = Math.floor(y / h), u = (along === "x" ? x : z) + (row % 2 ? w / 2 : 0), n = Math.floor(u / w);
    const joint = ((y % h) + h) % h === 0 || ((u % w) + w) % w === 0;
    return pick(tones, n, row, 5).replace(/^#.*/, (c) => (joint ? "#" + [1, 3, 5].map((i) => Math.round(parseInt(c.slice(i, i + 2), 16) * 0.9).toString(16).padStart(2, "0")).join("") : c));
  };
  const CREAM = ["#e6dac0", "#dfd2b6", "#ebe0c8", "#d9ccb0"], WARM = ["#d2c4a4", "#c8b896", "#dacdb0", "#beae8c"], ROOF = ["#b8623a", "#a85632", "#c4714a", "#9c4e2e", "#b45c36"];
  const LEAF = ["#4f8a44", "#437a3c", "#5f9a50", "#3a6e38"], BLOOM = ["#e8574a", "#f0d060", "#fbf6ee", "#b07ad0", "#f0a0b8", "#f08a3c"];
  // the well: a round stone ring, a tiled roof on two posts, a rope and a bucket. Voxels stand on y 0, the middle at 0.
  const wellVox = () => {
    const v = new Vox(), R = 9;
    for (let x = -R; x <= R; x++) for (let z = -R; z <= R; z++) {
      const d = Math.hypot(x, z), a = Math.floor((Math.atan2(z, x) + Math.PI) / (Math.PI / 7));
      if (d <= R + 0.3 && d > 6.4) { for (let y = 0; y < 9; y++) v.set(x, y, z, mix(pick(WARM, a + (Math.floor(y / 3) % 2), Math.floor(y / 3), 3), y % 3 === 0 ? 0.02 : 0.05)(x, y, z)); v.set(x, 9, z, mix("#e2d6ba", 0.04)); }
      else if (d <= 6.4) v.set(x, 6, z, d < 5 && hash(x, 1, z) > 0.8 ? "#6fa8cc" : "#3f7aa0");
    }
    for (const s of [-1, 1]) { v.box(s * 8 - (s < 0 ? 1 : 0), 10, -1, s * 8 + (s > 0 ? 1 : 0), 27, 0, mix("#7a5232", 0.08)); }
    v.box(-8, 22, -1, 8, 22, 0, mix("#6a4528", 0.08));                                               // the winding beam, its rope and bucket
    for (let x = -2; x <= 2; x++) for (const [y, z] of [[23, -1], [23, 0], [21, -1], [21, 0], [22, 1], [22, -2]]) v.set(x, y, z, x % 2 ? "#cbb27c" : "#b89c66");
    v.box(0, 16, 0, 0, 20, 0, "#cbb27c");
    for (let y = 11; y <= 15; y++) for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) if (Math.abs(x) + Math.abs(z) < 4) v.set(x, y, z, y === 12 || y === 15 ? "#5a5650" : mix("#9a6a3e", 0.1)(x, 0, z));
    for (let k = 0; k <= 8; k++) for (let x = -12; x <= 12; x++) for (const s of [-1, 1]) { const z = s < 0 ? -9 + k : 8 - k; v.set(x, 26 + k, z, pick(ROOF, x >> 1, k, s)); if (k % 2 === 0 && x % 2 === 0) v.set(x, 27 + k, z, pick(ROOF, x, k, 4)); }
    v.box(-12, 35, -1, 12, 35, 0, "#8a4428");
    for (const [x, y, z] of [[-10, 10, 3], [-10, 9, 4], [-10, 8, 4], [-10, 7, 5], [-10, 11, 1], [-9, 12, 1], [-10, 13, 0], [-10, 14, 0], [-10, 16, 0], [-10, 17, -1], [-10, 5, 5], [-10, 4, 4], [-10, 3, 4], [-10, 19, 0]]) v.set(x, y, z, y % 4 === 1 ? "#f0a0b8" : pick(LEAF, x, y, z));
    return v;
  };
  // a fruit tree: a forked trunk and a round crown of leaves in light and shade, apples in it
  const treeVox = (seed = 1, fruit = "#d8402e") => {
    const v = new Vox(), bark = mix("#6e4c30", 0.12);
    for (let y = 0; y < 15; y++) { const w = y < 2 ? 2 : 1; for (let x = -w; x < w; x++) for (let z = -w; z < w; z++) if (y || (x + z) % 2) v.set(x, y, z, bark); }
    for (let k = 0; k < 7; k++) { v.set(-2 - (k >> 1), 11 + k, 0, bark); v.set(1 + (k >> 1), 12 + k, -1, bark); v.set(0, 14 + k, 1 + (k >> 2), bark); }
    const balls = [[0, 23, 0, 9], [-7, 19, 2, 6.2], [7, 20, -1, 6.4], [1, 19, 6, 5.6], [-2, 20, -6, 5.6], [3, 28, 1, 5.4], [-4, 27, -1, 5]];
    for (const [cx, cy, cz, r] of balls) for (let x = Math.floor(cx - r); x <= cx + r; x++) for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let z = Math.floor(cz - r); z <= cz + r; z++) {
      const d = Math.hypot(x - cx, (y - cy) * 1.12, z - cz); if (d > r - hash(x + seed, y, z) * 1.5 || d < r - 3.4) continue;
      const lit = (y - cy) / r + hash(x, y + seed, z) * 0.7;
      v.set(x, y, z, hash(x + seed, z, y) > 0.975 && d > r - 2.2 ? fruit : lit > 0.75 ? "#7ab854" : lit > 0.25 ? "#5f9f48" : lit > -0.3 ? "#4a8a3e" : "#3a7236");
    }
    return v;
  };
  // a cypress: a tall flame of dark green, ragged at the edge
  const cypressVox = (seed = 1, H = 58) => {
    const v = new Vox(); v.box(-1, 0, -1, 0, 6, 0, mix("#5a4430", 0.1));
    for (let y = 4; y < H; y++) { const t = (y - 4) / (H - 4), r = 7.2 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.14 + t * 0.86)), 0.8) * (1 - t * 0.35) + 0.4;
      for (let x = -8; x <= 8; x++) for (let z = -8; z <= 8; z++) { const d = Math.hypot(x + 0.5, z + 0.5); if (d < r - hash(x + seed, y >> 1, z) * 1.5 && d > r - 3.6) v.set(x, y, z, pick(["#3f6a44", "#48784a", "#365e3c", "#548452"], x + seed, y >> 1, z)); } }
    return v;
  };
  const asProp = (vox, size) => { const P = (THREE, { spec } = {}) => { const group = new THREE.Group(); group.add(vox().mesh(THREE, spec?.size ?? size)); return { group }; }; P.vox = vox; return P; };
  // a donkey a grown-up can ride (his note, Dec 22), and alive in the stable (his note, Dec 28)
  const donkeyVox = (plain = false) => {
    const v = new Vox(), coat = (x, y, z) => pick(["#8f8a86", "#87827e", "#96918c"], x, y, z), dark = "#4a4542", pale = "#ddd5c8";
    for (const [x, z] of [[-11, -4], [8, -4], [-11, 2], [8, 2]]) { v.box(x, 0, z, x + 2, 1, z + 2, "#3a3532"); v.box(x, 2, z, x + 2, 7, z + 2, (a, y, c) => (y === 5 && x > 0 ? "#6a6561" : coat(a, y, c))); }
    for (let x = -13; x <= 12; x++) for (let y = 6; y <= 14; y++) for (let z = -5; z <= 5; z++) { const end = x < -11 || x > 10 ? 1 : 0, r = Math.hypot(z / (5.6 - end), (y - 10.2) / (4.9 - end)); if (r <= 1) v.set(x, y, z, y <= 7 ? pale : coat(x, y, z)); }
    for (let x = -12; x <= 9; x++) v.set(x, 14, 0, dark);
    for (let k = 0; k <= 6; k++) v.box(8 + k, 10 + k, -2, 14 + k, 12 + k, 2, coat);                     // a thick neck that leans forward, and the stiff mane along it
    for (let k = 0; k <= 7; k++) { v.box(6 + k, 13 + k, 0, 8 + k, 14 + k, 0, dark); if (k % 2) v.set(6 + k, 15 + k, 0, dark); }
    v.box(14, 15, -3, 20, 21, 3, coat); v.box(20, 14, -2, 24, 18, 2, coat); v.box(23, 13, -3, 26, 17, 3, pale); v.box(13, 22, -1, 17, 22, 1, dark);   // a big head and a pale nose
    for (const s of [-1, 1]) {
      v.set(27, 16, s * 2, "#5a4f4a"); v.box(17, 18, s * 4, 18, 19, s * 4, "#1a1410"); v.set(18, 19, s * 4, "#ffffff"); v.box(16, 17, s * 4, 19, 17, s * 4, pale); v.set(19, 18, s * 4, pale); v.set(16, 18, s * 4, pale);
      for (let k = 0; k < 9; k++) { const x = 14 - (k >> 2), z = s * (3 + (k >> 1)), w = k > 7 ? 0 : k > 0 && k < 6 ? 2 : 1; v.box(x, 21 + k, z, x + w, 21 + k, z, k > 7 ? dark : coat); if (k > 1 && k < 7) v.set(x + w, 21 + k, z, "#d8b8a8"); if (k < 8) v.box(x, 21 + k, z - s, x + w - 1, 21 + k, z - s, coat); }   // long ears that spread apart, pink inside
      if (plain) continue; v.box(22, 13, s * 3, 22, 18, s * 3, "#7a4c28"); v.box(14, 16, s * 4, 21, 16, s * 4, "#7a4c28");
      for (let k = 0; k <= 9; k++) v.set(13 - k, 15 - (k > 2 && k < 7 ? 1 : 0), s * (k > 6 ? 3 : 4), "#c9a86a");
    }
    if (!plain) {
    v.box(22, 19, -2, 22, 19, 2, "#7a4c28");
    const cloth = ["#a8322c", "#a8322c", "#e8c25a", "#2f5a8a", "#e8c25a", "#a8322c"];                   // the riding blanket: over the back and down both sides
    for (let x = -7; x <= 5; x++) { const c = cloth[(x + 7) % 6]; v.box(x, 15, -5, x, 15, 5, c); for (const s of [-1, 1]) { v.box(x, 8, s * 6, x, 15, s * 6, c); if (x % 2) v.box(x, 7, s * 6, x, 7, s * 6, "#e8c25a"); } }
    }
    v.box(-14, 9, 0, -14, 13, 0, coat); v.box(-15, 5, 0, -14, 9, 0, coat); v.box(-15, 2, -1, -14, 5, 1, dark);
    return v;
  };
  /** The donkey, alive: { group, tick(idle, i, f) }, nose toward +x like its model. plain: no blanket or bridle; rider: somebody sits on it, so it never lies down or shakes its whole body. */
  // inside the neck, a piece of the body reaches up: when the head goes up or down no gap opens at the throat
  const collar = (body, head, y0, z0, h) => { const m = head.m; for (const [x, y, z, c] of [...m.values()]) if (y <= h && z <= 3 && [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([a, b]) => m.has(`${x + a},${y},${z + b}`)) && m.has(`${x},${y + 1},${z}`)) body.set(x, y + y0, z + z0, c); };
  const RIDDEN = [["look", 2.8], ["nod", 2.6], ["shake", 1.7], ["paw", 3], ["look", 2.4], ["call", 2.4]];
  const donkeyIn = (THREE, { D = 0.045, plain = false, rider = false, acts, face = Math.PI / 2 } = {}) => {
    const all = donkeyVox(plain), P = { body: new Vox(), head: new Vox(), tail: new Vox(), ears: [new Vox(), new Vox()], legs: [0, 1, 2, 3].map(() => new Vox()) }, L = [[-11, -4], [8, -4], [-11, 2], [8, 2]];
    for (const [x, y, z, c] of all.m.values()) { const l = y <= 7 && x > -13 ? L.findIndex((q) => x >= q[0] && x <= q[0] + 2 && z >= q[1] && z <= q[1] + 2) : -1;
      if (l >= 0) P.legs[l].set(-z + L[l][1] + 1, y - 8, x - L[l][0] - 1, c); else if (x <= -14) P.tail.set(-z, y - 13, x + 14, c); else if (y >= 22 && Math.abs(z) >= 2 && x <= 18) { const k = z > 0 ? 1 : 0; P.ears[k].set(-z + (k ? 3 : -3), y - 22, x - 15, c); } else if ((x >= 7 && y >= 13) || x >= 13) P.head.set(-z, y - 12, x - 9, c); else P.body.set(-z, y, x, c); }
    if (plain) { const B = P.body.m, X = {}; for (const [x, y, z, c] of B.values()) { const q = (X[z] ??= [99, -99, 99, -99, c]); q[0] = Math.min(q[0], x); q[1] = Math.max(q[1], x); q[2] = Math.min(q[2], y); q[3] = Math.max(q[3], y); } for (const [z, [x0, x1, y0, y1, c]] of Object.entries(X)) if (z < 12) for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) if (!B.has(`${x},${y},${z}`) && !((x === x0 || x === x1) && (y === y0 || y === y1))) P.body.set(x, y, +z, B.get(`${x < 0 ? x + 1 : x - 1},${y},${z}`)?.[3] || B.get(`${x},${y - 1},${z}`)?.[3] || c); }   // its back as smooth as the horses': under the stable's lamp the thin steps looked like a zebra's stripes
    collar(P.body, P.head, 12, 9, 2);
    const r = root.LessonCore.voxBeast(THREE, "donkey", P, { D, at: { head: [0, 12, 9], tail: [0, 13, -14], ears: [[3, 10, 6], [-3, 10, 6]], legs: L.map(([x, z]) => [-(z + 1), 8, x + 1]) }, reach: 1.0, dip: 0, s: 4.4, belly: 6, middle: 10.5, rider, acts: acts || (rider ? RIDDEN : undefined), lids: [-4, 4].map((q) => [q, 7, 9.5, 1.16, 2.1, 2.1, "#7f7a76"]) });
    const g = new THREE.Group(); r.group.rotation.y = face; g.add(r.group); return { group: g, tick: r.tick };
  };
  /** A horse, alive, from his pony's model in any colors: vox("leg" | "body" | "tail"). It looks toward +z. */
  const horseIn = (THREE, vox, { D = 0.061, rider = false, acts } = {}) => {
    const L = [[-2, -6], [-2, 4], [2, -6], [2, 4]], P = { body: new Vox(), head: new Vox(), tail: vox("tail"), ears: [new Vox(), new Vox()], legs: L.map(() => { const v = new Vox(); for (const [x, y, z, c] of vox("leg").m.values()) v.set(x, y - 8, z, c); return v; }) };
    for (const [x, y, z, c] of vox("body").m.values()) { if (y >= 21 && Math.abs(x) === 2 && z === 6) P.ears[x > 0 ? 0 : 1].set(0, y - 21, 0, c); else if (z >= 2 && y >= 15) P.head.set(x, y - 14, z - 4, c); else P.body.set(x, y, z, c); }
    collar(P.body, P.head, 14, 4, 1);
    const r = root.LessonCore.voxBeast(THREE, "horse", P, { D, at: { head: [0, 14, 4], tail: [0, 13, -9], ears: [[2, 7, 2], [-2, 7, 2]], legs: L.map(([x, z]) => [x, 8, z]) }, reach: 1.3, dip: 1.5, s: 2.6, belly: 7, middle: 10.5, rider, acts: acts || (rider ? RIDDEN : undefined), lids: [-2, 2].map((q) => [q, 5, 5, 1.12, 2.1, 2.1, c1(vox)]) }); return r;
  };
  const c1 = (vox) => { for (const [x, y, z, c] of vox("body").m.values()) if (x === 2 && y === 17 && z === 9) return c; return "#a06a40"; };
  // a big round water jar of clay: two handles, a painted band, a wooden lid
  const jarVox = () => {
    const v = new Vox(), R = [4, 5, 6, 7, 8, 8, 9, 9, 9, 9, 8, 8, 7, 6, 5, 4, 4, 5];
    R.forEach((r, y) => { for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) { const d = Math.hypot(x, z); if (d <= r + 0.2 && (d > r - 1.6 || y < 1)) v.set(x, y, z, y === 10 || y === 7 ? "#7a3a22" : y > 7 && y < 10 ? ((Math.floor((Math.atan2(z, x) / Math.PI) * 9) + y) % 2 ? "#f0dcb4" : "#a8562e") : pick(["#b8693c", "#b06236", "#c07244"], x, y, z)); } });
    for (const s of [-1, 1]) for (const [x, y] of [[6, 16], [7, 16], [8, 15], [9, 14], [9, 13], [9, 12]]) v.box(s * x, y, -1, s * x, y, 0, "#a05a30");
    for (let x = -4; x <= 4; x++) for (let z = -4; z <= 4; z++) if (Math.hypot(x, z) <= 4.4) v.set(x, 18, z, x % 3 ? "#8a5f36" : "#764e2a"); v.box(-1, 19, -1, 0, 20, 0, "#6a4526");
    return v;
  };
  const oliveVox = (seed = 3) => {                                                                   // his fruit tree's shape in silver-green, with dark olives
    const v = new Vox(), C = { "#7ab854": "#a8b884", "#5f9f48": "#8fa372", "#4a8a3e": "#788e60", "#3a7236": "#647a52" };
    for (const [x, y, z, c] of treeVox(seed, "#3a3444").m.values()) v.set(x, y, z, C[c] || c); return v;
  };
  // a bowl of chicken soup with noodles, carrots and a spoon
  const soupVox = () => {
    const v = new Vox();
    for (let y = 0; y <= 8; y++) { const R = [5, 5, 7, 8, 9, 10, 10, 11, 11][y]; for (let x = -R; x <= R; x++) for (let z = -R; z <= R; z++) { const d = Math.hypot(x, z); if (d > R + 0.3) continue; if (y < 2 || d > R - 1.5) v.set(x, y, z, y === 7 ? "#3a78c2" : y === 8 ? "#ffffff" : "#eef2f6"); else if (y === 6) { const h = hash(x, 3, z); v.set(x, y, z, h > 0.9 ? "#e8782e" : h > 0.82 ? "#5a9a48" : h > 0.62 ? "#fff0c0" : "#f0c860"); } } }
    for (let i = 0; i < 9; i++) v.set(6 + i, 7 + Math.floor(i * 0.7), -3, "#c8ccd4");
    return v;
  };
  /** Something a set offers to a hand (`holds:`), placed by its middle; it waits at `rest`, or out of sight under the ground. */
  const heldVox = (THREE, scene, v, size, rest) => {
    const g = new THREE.Group(), m = v.mesh(THREE, size), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; g.add(m); scene.add(g); m.updateMatrixWorld(true);
    const B = new THREE.Box3(), M = new THREE.Matrix4(), one = new THREE.Box3();
    m.traverse((o) => { if (!o.isInstancedMesh) return; o.geometry.computeBoundingBox(); for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M); B.union(one.copy(o.geometry.boundingBox).applyMatrix4(M).applyMatrix4(o.matrixWorld)); } });
    if (B.isEmpty()) B.setFromObject(m);
    m.position.sub(B.getCenter(new THREE.Vector3())); g.userData.box = B.getSize(new THREE.Vector3());
    if (rest) { rest = [rest[0], rest[1] + g.userData.box.y / 2, rest[2]]; g.userData.rest = rest; } g.userData.home = rest || [0, -9, 0]; g.position.set(...g.userData.home); return g;
  };
  const putBack = (held) => Object.values(held).forEach((g) => { g.position.set(...g.userData.home); g.rotation.set(0, g.userData.turn || 0, 0); });
  // a tall coconut palm: a leaning ringed trunk, long drooping leaves, a bunch of coconuts
  const palmVox = (seed = 1) => {
    const v = new Vox(), H = 62, bend = (y) => Math.round(9 * (y / H) ** 1.7);
    for (let y = 0; y <= H; y++) { const r = y < 4 ? 3.2 : 2.1 - y * 0.008; for (let x = -3; x <= 3; x++) for (let z = -3; z <= 3; z++) if (Math.hypot(x, z) <= r) v.set(bend(y) + x, y, z, y % 5 === 0 ? "#7a6448" : pick(["#a08a68", "#94805e", "#ac9674"], x + seed, y, z)); }
    const cx = bend(H);
    for (let k = 0; k < 11; k++) { const a = k / 11 * Math.PI * 2 + seed * 0.7, L = 25 + hash(k, seed) * 6, up = 5 + hash(k, seed + 2) * 4;
      for (let t = 0; t <= L; t += 0.5) { const q = t / L, y = H + 1 + up * Math.sin(q * 2.0) - q * q * 17, w = Math.max(0, 3.6 * Math.sin(Math.PI * Math.min(1, 0.12 + q * 0.88)));
        for (let s = -Math.ceil(w); s <= Math.ceil(w); s++) { if (Math.abs(s) > w || (s && Math.floor(t) % 3 === 2 && Math.abs(s) > 1)) continue; v.set(Math.round(cx + Math.cos(a) * t - Math.sin(a) * s), Math.round(y - Math.abs(s) * 0.7), Math.round(Math.sin(a) * t + Math.cos(a) * s), s === 0 ? "#a8b858" : pick(["#4f9440", "#5fa84c", "#438438", "#6cb456"], t | 0, s, k)); } } }
    for (const [x, y, z] of [[4, -3, 0], [-3, -3, 3], [0, -4, -4], [1, -4, 4]]) for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) for (let c = -2; c <= 2; c++) if (Math.hypot(a, b, c) <= 2.4) v.set(cx + x + a, H + y + b, z + c, b > 0 ? "#8a9a3e" : pick(["#7a5a30", "#8a6838"], a, b, c));
    return v;
  };
  /** A range of desert mountains in three rows, each paler and bluer: ridges and gullies in blocks, bands of stone, a lit
   *  side and a shaded side, bushes at the foot. */
  const desertRange = (THREE, z0) => {
    const rows = [
      { z: z0, d: 12, cell: 0.5, y: -0.3, tall: 2.6, seed: 1, C: ["#c99c66", "#bd8e5a", "#d4aa74", "#b2834f"], pale: 0.08 },
      { z: z0 - 6, d: 12, cell: 0.75, y: -0.4, tall: 6.2, seed: 4, C: ["#b88560", "#a97654", "#c4936a", "#9c6a4c"], pale: 0.26 },
      { z: z0 - 15, d: 10, cell: 1.2, y: -0.5, tall: 10.5, seed: 9, C: ["#9a7f8c", "#8f7484", "#a68b94", "#846a7c"], pale: 0.42 }];
    const list = [], col = new THREE.Color(), haze = new THREE.Color("#c4cfe0");
    for (const R of rows) {
      const nx = Math.ceil(30 / R.cell) * 2, H = [];
      const high = (i, j) => { const x = (i - nx / 2) * R.cell, u = j / (R.d - 1), a = x * (0.5 / R.cell) * 0.42 + R.seed * 1.7;
        const crest = 0.6 + 0.2 * Math.sin(a * 0.72) + 0.16 * Math.sin(a * 1.63 + 1.1) + 0.1 * Math.sin(a * 3.4 + 2.2) + 0.06 * (hash(i, R.seed) - 0.5);
        const gully = 1 - 0.34 * Math.abs(Math.sin(a * 2.3 + j * 0.24 + Math.sin(a))) * (1 - u * 0.5);
        return Math.max(1, Math.round(R.tall * crest * gully * Math.pow(Math.min(1, (j + 0.6) / (R.d * 0.72)), 0.85) / (R.cell * 0.5))); };
      for (let i = 0; i < nx; i++) { H.push([]); for (let j = 0; j < R.d; j++) H[i].push(high(i, j)); }
      for (let i = 0; i < nx; i++) for (let j = 0; j < R.d; j++) {
        const st = R.cell * 0.5, h = H[i][j], front = j ? H[i][j - 1] : 0, x = (i - nx / 2 + 0.5) * R.cell, z = R.z - j * R.cell, lit = (H[i + 1]?.[j] ?? h) - (H[i - 1]?.[j] ?? h);
        for (let y = Math.min(front, h - 1); y < h; y++) {                 // only the blocks that show from the front
          const band = (y + R.seed) % 5 === 3 ? 0.88 : (y + R.seed) % 7 === 2 ? 1.08 : 1;
          col.set(pick(R.C, i >> 1, y, j)).multiplyScalar(band * (lit > 0 ? 0.86 : lit < 0 ? 1.07 : 1)).lerp(haze, R.pale);
          list.push([x, R.y + (y + 0.5) * st, z, R.cell, st, R.cell, col.getHex()]);
        }
        if (R.pale < 0.1 && hash(i, j, 31) > 0.86) { const s = 0.18 + hash(i, j, 32) * 0.22; for (const [a, b, q] of [[0, 0.4, 1], [0.35, 0.3, 0.7], [-0.3, 0.75, 0.6]]) list.push([x + a * s, R.y + h * st + b * s, z + 0.1, s * q, s * q, s * q, col.set(pick(["#7f8a4a", "#8a9452", "#6f7c40"], i, j, b * 10 | 0)).getHex()]); }
      }
    }
    const m = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ color: "#ffffff" }), list.length), d = new THREE.Object3D();
    list.forEach(([x, y, z, a, b, c, k], i) => { d.position.set(x, y, z); d.scale.set(a, b, c); d.updateMatrix(); m.setMatrixAt(i, d.matrix); m.setColorAt(i, col.setHex(k)); });
    m.frustumCulled = false; return m;
  };

  /** Far hills and mountains with real depth, put into a fineLayer (his question, Dec 28: "did we ensure all 2d mountains
   *  became detailed?"). Each row keeps its skyline `top(x)` (meters) at `z` and comes down toward us over `d` blocks to
   *  `lo`: ridges and gullies, a lit side and a shaded side. `snow(x, y)` says where snow lies, `woods` puts trees on it,
   *  `flip` turns the slope the other way (mountains behind the camera). */
  const farRange = (L, rows) => { const V = L.V; rows.forEach(({ z, top, lo = 0, d = 10, x0 = -30, x1 = 30, C, snow, S = ["#ffffff", "#f3f7fc", "#e8eff8"], woods = 0, W = ["#6e9e58", "#639250"], seed = 0, flip = false }, n) => {
    const a = L.r(x0), b = L.r(x1), Z = L.r(z), base = L.r(lo), q = V / 0.4, H = [], at = (i, k) => H[i - a + 1][Math.max(0, k)];
    for (let i = a - 1; i <= b; i++) { const x = (i + 0.5) * V, t = top(x) / V, row = []; for (let k = 0; k < d; k++) { const u = (k + 1) / d, g = Math.abs(Math.sin(x * 0.68 + k * q * 0.22 + z + seed + Math.sin(x * 0.28) * 1.4)); row.push(t <= base ? base - 1 : Math.round(base + (t - base) * Math.pow(u, 0.72) * (1 - 0.46 * g * (1 - u)) + (u < 1 ? (hash(i, k, n + 9) - 0.5) * 0.9 : 0))); } H.push(row); }
    for (let i = a; i < b; i++) for (let k = 0; k < d; k++) {
      const h = at(i, k), side = at(Math.min(i + 1, b - 1), k) - at(i - 1, k), low = Math.min(h, k ? at(i, k - 1) + 1 : base, at(i - 1, k) + 1, at(Math.min(i + 1, b - 1), k) + 1), lit = side > 0 ? 0.9 : side < 0 ? 1.06 : 0.98, zz = Z + (flip ? -1 : 1) * (d - 1 - k); if (h < base) continue;
      for (let y = Math.max(base, low); y <= h; y++) { const white = snow && snow((i + 0.5) * V, y * V + (hash(i >> 1, k >> 1, 5) - 0.5) * 0.7); L.set(i, y, zz, shade(parseInt((white ? pick(S, i >> 1, y, k) : pick(C, i >> 1, y >> 1, k >> 1)).slice(1), 16), white && lit < 0.95 ? 0.88 : lit * (y === h ? 1.03 : 0.95))); }
      if (woods && k > 0 && k < d - 1 && hash(i, k, 77 + n) < woods) L.ball((i + 0.5) * V, (h + 1) * V, (zz + 0.5) * V, V * 1.4, V * 1.5, V * 1.3, hash(i, k, 78) > 0.5 ? W[0] : W[1], 0.15);
    } }); };

  /** One round far hill where `L.ball` was a smooth dome: the same place and size, with folds, a lit and a shaded side. */
  const farHill = (L, cx, y0, cz, w, h, d, C) => { const V = L.V, tone = (i, y, k) => { const c = Array.isArray(C) ? pick(C, i >> 1, y >> 1, k >> 1) : typeof C === "function" ? C(i, y, k) : mix(C, 0.05)(i >> 1, y, k >> 1); return parseInt(c.slice(1), 16); };
    const up = (i, k) => { const x = (i + 0.5) * V, u = (x - cx) / w, v = ((k + 0.5) * V - cz) / d, r = u * u + v * v; if (r >= 1) return L.r(y0) - 1; const g = Math.abs(Math.sin(x * 0.75 + v * 1.1 + cx + Math.sin(x * 0.31) * 1.3)); return Math.round((y0 + h * Math.sqrt(1 - r) * (1 - 0.2 * g * Math.min(1, Math.sqrt(r) + 0.25))) / V + (hash(i, k, 4) - 0.5) * 0.7); };
    for (let i = L.r(cx - w); i <= L.r(cx + w); i++) for (let k = L.r(cz) - 1; k <= L.r(cz + d); k++) { const t = up(i, k); if (t < L.r(y0)) continue; const side = up(i + 1, k) - up(i - 1, k), lit = side > 0 ? 0.92 : side < 0 ? 1.05 : 0.99; for (let y = Math.max(L.r(y0), Math.min(t, up(i, k + 1) + 1, up(i - 1, k) + 1, up(i + 1, k) + 1)); y <= t; y++) L.set(i, y, k, shade(tone(i, y, k), lit * (y === t ? 1.03 : 0.95))); } };

  // a place shown twice is worked out once (its blocks are shared), so the page opens fast
  const kept = new Map(), again = (key, make) => { if (!kept.has(key)) kept.set(key, make()); return kept.get(key); };
  const plantVox = (THREE, scene, key, make, size, x, z, ry = 0) => { const m = again(key, () => { const L = fineLayer(size); for (const [a, b, c, k] of make().m.values()) L.set(a, b, c, k); return L.mesh(THREE); }).clone(); m.position.set(x, 0, z); m.rotation.y = ry; scene.add(m); return m; };
  /** The banks of the Jordan: reeds, bushes, stones, grass, palms, olive trees, and a desert range behind. */
  const riverBank = (THREE, scene) => {
    const m4 = new THREE.Matrix4();
    scene.fog = new THREE.Fog("#e6dcc4", 16, 46);
    scene.traverse((o) => {                                               // the sand by the water is trodden flat where they stand and walk
      if (!o.isInstancedMesh || Math.abs(o.position.y + 0.25) > 0.001) return;
      for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m4); const e = m4.elements; if (e[13] > 0.25 && Math.abs(e[12]) < 5 && e[14] > 0.3) { e[13] -= 0.25; o.setMatrixAt(i, m4); } }
      o.instanceMatrix.needsUpdate = true;
    });
    // the far side (his note, Dec 23: "needs details, especially the mountain range"): the flat row of hills and the plain palms
    // make room for a mountain range, reeds along the water, willows, bushes, rocks and coconut-kit palms
    for (const o of scene.children) { const g = o.geometry?.parameters; if (o.position.z === -18 || (g && ((g.width === 0.2 && g.height === 0.32) || (g.width === 1.1 && g.height === 0.08) || (g.width === 0.05 && g.depth === 0.05)))) o.visible = false; }
    const bank = again("jordan", () => {
    const F = fineLayer(0.05), G = fineLayer(0.1), edge = (x, s) => (-2 - Math.sin(x * 4 * 0.12) * 2 + s * 6) * 0.25;   // the river's two edges
    for (let i = 0; i < 150; i++) {                                        // reeds, some with brown heads
      const far = i % 5 !== 0, x = -8.5 + hash(i, 41) * 17, z = edge(x, far ? -1 : 1) + (far ? -1 : 1) * (0.05 + hash(i, 42) * 0.3); if (!far && Math.abs(x) < 3.6) continue;
      const t = 0.35 + hash(i, 43) * 0.55, lean = hash(i, 44) > 0.5 ? 0.05 : -0.05; F.box(x, 0, z, x + 0.05, t * 0.6, z + 0.05, pick(["#6a8a3a", "#7a9a44", "#5c7c34"], i, 1, 1)); F.box(x + lean, t * 0.6, z, x + lean + 0.05, t, z + 0.05, "#86a44e"); if (i % 3 === 0) F.box(x + lean, t, z, x + lean + 0.05, t + 0.15, z + 0.05, "#7a5030");
    }
    for (let i = 0; i < 46; i++) {                                         // green bushes near the water, dry ones and stones farther back
      const z = -2.9 - hash(i, 51) * 6.4, x = -10 + hash(i, 52) * 20, q = 0.14 + hash(i, 53) * 0.2; if (hash(i, 54) > 0.42) F.ball(x, q * 0.5, z, q * 1.3, q, q * 1.1, (a, b, c) => pick(z > -5 ? ["#5f8f3e", "#6e9e48", "#528036"] : ["#9a9a56", "#8a8c4a", "#a8a662"], a, b, c), 0.3);
      else F.ball(x, q * 0.3, z, q * 1.2, q * 0.8, q, (a, b, c) => pick(["#c2a47c", "#b0926a", "#d0b48c"], a >> 1, b >> 1, c >> 1), 0.12);
    }
    for (let x = -100; x < 100; x++) for (let k = 0; k < 7; k++) { const X = x * 0.1, z = edge(X, -1) - 0.45 - k * 0.1; if (hash(x >> 1, k, 61) > 0.25 + k * 0.1) G.set(x, 0, Math.round(z * 10), pick(["#7fa048", "#8aac52", "#73943f"], x >> 1, k, 2)); }   // grass along the far edge
    return [desertRange(THREE, -10.4), aside(F.mesh(THREE)), aside(G.mesh(THREE, { cast: false }), 2)]; });
    for (const m of bank) { const c = m.clone(); c.frustumCulled = m.frustumCulled; scene.add(c); }
    [[-5.6, -4.6, 1, 0.05, 0.6], [-6.5, -5.3, 3, 0.042, 2.4], [5.9, -4.9, 2, 0.05, 2.9], [3.6, -6.4, 4, 0.04, 0.2]].forEach(([x, z, n, k, r]) => plantVox(THREE, scene, `palm${n}/${k}`, () => palmVox(n), k, x, z, r));
    [[-3.3, -5.0, 3, 0.07], [1.9, -5.4, 7, 0.062], [7.6, -4.0, 11, 0.075], [-8.2, -3.6, 5, 0.07]].forEach(([x, z, n, k], i) => { const t = plantVox(THREE, scene, `olive${n}/${k}`, () => oliveVox(n), k, x, z, i * 1.3); t.castShadow = true; });
  };
  /** Green country in small blocks: ground that rises and falls, tufts, drifts of flowers, bushes, real trees, and hills far off that go
   *  paler with distance. o: { x: [from, to], z: [from, to], high(x, z): how high the ground is, clear(x, z): true where nothing grows (paths, marks),
   *  paint(x, z, i, k): another color for the ground there, or null; grass, tufts: how many, drifts: [[x, z, color]], bushes: [[x, z, size, bloom]],
   *  trees: [[x, z, size, seed, kind, fruit]] (kind: tree, olive, cypress), far: [[z, height, swing, colors]] (null: none) }. Gives ground(x, z). */
  const meadow = (THREE, scene, o) => {
    const [x0, x1] = o.x || [-13, 13], [z0, z1] = o.z || [-13, 6.5], G = fineLayer(0.1), F = fineLayer(0.05), GR = o.grass || ["#78b04e", "#70a748", "#82b957", "#699e42"], clear = o.clear || (() => false);
    const steps = (x, z) => (o.high ? Math.round(o.high(x, z) / 0.1) : 0), ground = (x, z) => steps(x, z) * 0.1;
    for (let i = Math.round(x0 * 10); i < x1 * 10; i++) for (let k = Math.round(z0 * 10); k < z1 * 10; k++) {
      const x = (i + 0.5) * 0.1, z = (k + 0.5) * 0.1, h = steps(x, z), c = o.paint?.(x, z, i, k) || (hash(i, k, 6) > 0.95 ? "#94c266" : pick(GR, i >> 2, k >> 2, hash(i, k, 9) > 0.75 ? 2 : 1)), low = Math.min(h, steps(x, z + 0.1), steps(x + 0.1, z), steps(x - 0.1, z), steps(x, z - 0.1));
      for (let y = Math.max(low, h - 4); y <= h; y++) G.set(i, y - 1, k, y === h ? c : "#8c7a4c");
    }
    const tuft = (x, z, n) => { const y = ground(x, z), t = 0.08 + hash(n, 71) * 0.12, a = pick(["#5c9440", "#66a048", "#528a3a"], n, 1); F.box(x, y, z, x + 0.05, y + t, z + 0.05, a); F.box(x + 0.05, y, z + 0.05, x + 0.1, y + t * 0.6, z + 0.1, a); F.box(x - 0.05, y, z + 0.05, x, y + t * 0.5, z + 0.1, "#74ac50"); };
    const bloom = (x, z, col, n) => { const y = ground(x, z), t = 0.1 + hash(n, 72) * 0.12; F.box(x, y, z, x + 0.05, y + t, z + 0.05, "#4f8a3a"); F.box(x - 0.05, y + t, z, x + 0.1, y + t + 0.05, z + 0.05, col); F.box(x, y + t, z - 0.05, x + 0.05, y + t + 0.05, z + 0.1, col); F.box(x, y + t + 0.05, z, x + 0.05, y + t + 0.1, z + 0.05, col === "#f0d060" ? "#d88a2a" : "#f8dc5a"); };
    for (let i = 0; i < (o.tufts ?? 420); i++) { const x = x0 + 1 + hash(i, 73) * (x1 - x0 - 2), z = Math.max(z0, -9) + hash(i, 74) * (z1 - Math.max(z0, -9)); if (!clear(x, z)) tuft(x, z, i); }
    (o.drifts || []).forEach(([a, b, col], n) => { for (let i = 0; i < 20; i++) { const t = hash(i, n, 75) * 6.283, q = Math.sqrt(hash(i, n, 76)) * 0.8, x = a + Math.cos(t) * q, z = b + Math.sin(t) * q * 0.7; if (!clear(x, z)) bloom(x, z, col, i + n * 31); } });
    (o.bushes || []).forEach(([x, z, q, col], n) => { const y = ground(x, z); for (const [dx, dy, dz, r] of [[0, 0.55, 0, 1], [0.7, 0.35, 0.25, 0.65], [-0.7, 0.4, 0.1, 0.7], [0.1, 0.3, 0.6, 0.6]]) F.ball(x + dx * q, y + dy * q, z + dz * q, q * r, q * r * 0.8, q * r * 0.85, (p, e, r2) => (col && hash(p, e, r2 + n) > 0.9 ? col : pick(["#4f8a3e", "#5c9848", "#447a36", "#68a452"], p, e, r2)), 0.25); });
    (o.trees || []).forEach(([x, z, s, seed, kind = "tree", fruit = "#6aae4c"], i) => { const m = plantVox(THREE, scene, `${kind}${seed}/${s}/${fruit}`, () => (kind === "olive" ? oliveVox(seed) : kind === "cypress" ? cypressVox(seed) : treeVox(seed, fruit)), s, x, z, i * 1.7); m.position.y = ground(x, z) - 0.03; m.castShadow = m.receiveShadow = true; if (o.tint) { m.material = m.material.clone(); m.material.color.set(o.tint); } });
    const tint = o.tint ? { mat: { color: new THREE.Color(o.tint) } } : {};      // `tint`: the same country at dusk or by night
    if (o.far !== null) { const W = fineLayer(0.4); for (const [z, b, a, cs] of o.far || [[-58, 15, 6, ["#bcd2dc", "#b4ccd6"]], [-46, 9, 4.4, ["#a2c890", "#9abf88", "#aad098"]], [-38, 4.6, 2.6, ["#86b468", "#7eac60", "#8ebc70"]]]) {
      // each row is a real range: slopes that climb back to the crest, ridges and gullies, a lit side and a shaded side, woods on the near ones (his note, Dec 27: "the mountains in the back are 2d")
      const D = z < -50 ? 16 : z < -40 ? 11 : 8, H = new Map(), key = (x, k) => x * 64 + k;
      for (let x = -73; x <= 73; x++) { const top = b + Math.sin(x * 0.13 + z) * a * 0.6 + Math.sin(x * 0.31 + z * 2) * a * 0.35; for (let k = 0; k < D; k++) { const u = (k + 1) / D, g = Math.abs(Math.sin(x * 0.27 + k * 0.22 + z + Math.sin(x * 0.11) * 1.4)); H.set(key(x, k), Math.round(-2 + (top + 2) * Math.pow(u, 0.72) * (1 - 0.42 * g * (1 - u * 0.75)) + (hash(x, k, z) - 0.5) * 0.9)); } }
      for (let x = -72; x <= 72; x++) for (let k = 0; k < D; k++) {
        const h = H.get(key(x, k)), side = H.get(key(x + 1, k)) - H.get(key(x - 1, k)), low = Math.min(h, k ? H.get(key(x, k - 1)) : -2, H.get(key(x - 1, k)), H.get(key(x + 1, k))), lit = side > 0 ? 0.9 : side < 0 ? 1.05 : 0.98;
        for (let y = low; y <= h; y++) W.set(x, y, z - k, shade(new THREE.Color(pick(cs, x >> 1, y >> 1)).getHex(), lit * (y === h ? 1.03 : 0.95)));
        if (z > -50 && hash(x, k, 77 + z) > 0.93) W.ball(x * 0.4, (h + 1) * 0.4, (z - k) * 0.4, 0.55, 0.6, 0.5, hash(x, k, 78) > 0.5 ? "#6e9e58" : "#639250", 0.15);
      }
    } const w = W.mesh(THREE, { cast: false, recv: false, ...tint }); w.position.y = -0.3; scene.add(w); }
    scene.add(aside(G.mesh(THREE, { cast: false, ...tint }), 0.4), aside(F.mesh(THREE, tint), 0.8)); return ground;
  };
  // ───────── living water, for every river, brook, lake, fountain and font (his note, Dec 27: "all water should be new water") ─────────
  // The look of the Lake of Galilee (kits/life-of-jesus.js) as a skin: put it on any flat shape and the shape stays. Rolling light and
  // dark, small ripples, the sky on it at a low angle, sun glints. It moves by itself: `update` in core.js runs its clock.
  //   deep, light, sky, sun: its colors (dusk or night: give darker ones); flow: [x, z] which way it runs, in meters a second;
  //   fine: how small the ripples are (a river 1, a brook 1.6, a font 4, a bowl 9); clear: 1 = nothing seen through it
  const waterMat = (THREE, { deep = "#2b7fae", light = "#62b9d8", sky = "#cfeaf7", sun: glint = "#fff6dc", flow = [0.12, 0.08], fine = 1, clear = 1, shine = 1 } = {}) => {
    const C = (c) => ({ value: new THREE.Color(c) }), glow = new THREE.Color(0, 0, 0), tint = new THREE.Color(1, 1, 1);
    const m = new THREE.ShaderMaterial({ transparent: clear < 1, depthWrite: clear >= 1, fog: true,
      uniforms: { t: root.LessonCore.waterClock, deep: C(deep), light: C(light), sky: C(sky), glint: C(glint), glow: { value: glow }, tint: { value: tint }, flow: { value: new THREE.Vector2(...flow) }, fine: { value: fine }, clear: { value: clear }, shine: { value: shine }, fogColor: C("#ffffff"), fogNear: { value: 1 }, fogFar: { value: 1000 } },
      vertexShader: `varying vec3 vP, vN; varying float vD;
        void main(){ vec4 q = vec4(position, 1.0); vec3 n = normal;
          #ifdef USE_INSTANCING
            q = instanceMatrix * q;
          #endif
          q = modelMatrix * q; vP = q.xyz; vN = normalize(mat3(modelMatrix) * n); vec4 v = viewMatrix * q; vD = -v.z; gl_Position = projectionMatrix * v; }`,
      fragmentShader: `uniform float t, fine, clear, shine, fogNear, fogFar; uniform vec2 flow; uniform vec3 deep, light, sky, glint, glow, tint, fogColor; varying vec3 vP, vN; varying float vD;
        float h2(vec2 p){ p = mod(p, 289.0); return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1,0)), f.x), mix(h2(i + vec2(0,1)), h2(i + vec2(1,1)), f.x), f.y); }
        void main(){
          vec2 p = (vP.xz - flow * t) * fine; float e = 0.06, fade = 1.0 / (1.0 + vD * 0.06 * sqrt(fine));
          vec2 q1 = p * 2.3 + vec2(t * 0.22, t * 0.16), q2 = p * 5.1 - vec2(t * 0.30, -t * 0.22);
          #define N(o) (noise(q1 + (o) * 2.3) * 0.7 + noise(q2 + (o) * 5.1) * 0.3)
          float n0 = N(vec2(0.0)), roll = sin(p.x * 0.82 + p.y * 0.24 + t * 1.1) * 0.5 + sin(p.y * 1.05 - p.x * 0.48 + t * 0.9) * 0.34; vec2 g = vec2(N(vec2(e, 0.0)) - n0, N(vec2(0.0, e)) - n0) / e;
          vec3 nn = normalize(vec3(-g.x * 0.18 * fade, 1.0, -g.y * 0.18 * fade)), v = normalize(cameraPosition - vP), s = normalize(vec3(0.25, 0.62, -0.74));
          vec3 c = mix(deep, light, clamp(0.42 + roll * 0.30 + (n0 - 0.5) * 0.55, 0.0, 1.0));
          c = mix(c, sky, clamp(0.05 + 0.8 * pow(1.0 - max(dot(nn, v), 0.0), 3.0), 0.0, 0.7));
          float ripple = smoothstep(0.70, 0.86, noise(p * 3.1 + vec2(t * 0.35, -t * 0.25)) * 0.6 + noise(p * 6.7 - t * 0.3) * 0.4);
          c += glint * (pow(max(dot(reflect(-s, nn), v), 0.0), 70.0) * 0.7 + ripple * 0.30 * fade) * shine;
          c = mix(c * 0.86, c, step(0.5, vN.y)) * tint + glow * 0.5;                     // a side that shows is a little darker
          gl_FragColor = vec4(mix(c, fogColor, smoothstep(fogNear, fogFar, vD)), clear); }` });
    m.emissive = glow; m.emissiveIntensity = 1; m.color = tint; return m;             // as on a plain material: sets that change these keep working
  };
  /** Put the water skin on a mesh (a layer, a box, a circle). */
  const liveWater = (THREE, mesh, o) => { mesh.material = waterMat(THREE, o); mesh.castShadow = mesh.receiveShadow = false; mesh.userData.water = true; if ((o?.clear ?? 1) < 1) mesh.renderOrder = Math.max(mesh.renderOrder, 2); return mesh; };
  /** Take the water out of a layer that mixes it with land, by its colors, and give it back as a mesh with the water skin. Call it before `layer.mesh`. */
  const drain = (THREE, layer, colors, o = {}) => { const W = fineLayer(layer.V), take = new Set(colors); for (const [k, c] of [...layer.m]) if (take.has(c[3])) { W.m.set(k, [c[0], c[1], c[2], "#4a9ec0"]); layer.m.delete(k); } const m = liveWater(THREE, W.mesh(THREE, { cast: false, recv: false }), o); m.userData.ignoreBounds = true; return m; };

  // ───────── old places in small blocks (his note, Dec 27: "non-detailed backgrounds") ─────────
  // The first places were built of big plain boxes. `dress` goes over a finished place and gives every big box a skin of small blocks, the same
  // size and in the same spot, so marks, shots, solids and parts stay true: walls in cut stone or old plaster, planks, earth or paving underfoot,
  // round leafy trees, turned jars. Boxes that glow, are marked `userData.plain` (a far sea), are see-through, thin as cloth, moving, or already in small blocks are left alone.
  const shade = (hex, k) => "#" + [16, 8, 0].map((q) => Math.max(0, Math.min(255, Math.round(((hex >> q) & 255) * k))).toString(16).padStart(2, "0")).join("");
  const dress = (THREE, scene, { wall = "stone", ground = "earth", least = 0.42, rug = true } = {}) => {
    const md = (a, n) => ((a % n) + n) % n, hsl = { h: 0, s: 0, l: 0 }, done = [];
    for (const o of [...scene.children]) {
      const g = o.geometry?.type === "BoxGeometry" && !o.isInstancedMesh ? o.geometry.parameters : null, m = o.material;
      if (!g || !o.visible || !m?.isMeshLambertMaterial || m.transparent || m.map || m.vertexColors || o.userData.flame || o.userData.plain || o.scale.x !== 1 || (m.emissive && m.emissive.getHex() !== 0)) continue;
      if (["a8623a", "b8724a"].includes(m.color.getHexString()) && g.width === g.depth && g.width >= 0.18 && g.width <= 0.5 && g.height >= g.width * 0.95) {   // a jar made of two boxes: a turned one
        const L = fineLayer(1), W = g.width * 1.2 / 19, Y = g.height * 1.25 / 21; for (const [x, y, z, c] of jarVox().m.values()) L.set(x, y, z, c); const q = L.mesh(THREE, { under: true }).geometry; q.translate(-0.5, 0, -0.5); q.scale(W, Y, W); q.translate(0, -g.height / 2, 0); q.parameters = g; o.geometry = q; o.material = new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true });
        for (const n of scene.children) if (n !== o && n.geometry?.type === "BoxGeometry" && Math.abs(n.position.x - o.position.x) < 0.01 && Math.abs(n.position.z - o.position.z) < 0.01 && n.position.y > o.position.y && n.position.y < o.position.y + g.height) n.visible = false; continue;
      }
      if (rug && wall !== "rock" && g.height < 0.03 && g.width > 1 && g.depth > 0.6 && o.position.y < 0.1 && (m.color.getHSL(hsl), hsl.s > 0.25 && hsl.l < 0.58) && !(hsl.h > 0.17 && hsl.h < 0.6)) {   // a plain rug: a woven one, with a border and a row of diamonds
        const c0 = m.color.getHex(), V = 0.05, L = fineLayer(V), X = Math.round(g.width / V), Z = Math.round(g.depth / V); for (let x = 0; x < X; x++) for (let z = 0; z < Z; z++) { const e = Math.min(x, z, X - 1 - x, Z - 1 - z), u = md(x - (X >> 1), 14) - 6.5, v = md(z - (Z >> 1) + 7, 14) - 6.5, q = Math.abs(u) + Math.abs(v); L.set(x, 0, z, e < 1 ? "#e8d6ac" : e < 3 ? shade(c0, 0.72) : e < 4 ? "#e0bc62" : q < 2 ? "#e8d6ac" : q < 4 ? "#3f5a72" : q < 5.2 ? "#e0bc62" : shade(c0, hash(x >> 1, z) > 0.5 ? 0.93 : 1)); }
        const q = L.mesh(THREE).geometry; q.translate(-X * V / 2, -V / 2, -Z * V / 2); q.scale(g.width / (X * V), g.height / V, g.depth / (Z * V)); q.parameters = g; o.geometry = q; o.material = new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true }); continue;
      }
      const w = g.width, h = g.height, d = g.depth, big = Math.max(w, h, d), mid = w + h + d - big - Math.min(w, h, d), hex = m.color.getHex(); if (big < least || mid < 0.16 || Math.min(w, h, d) < 0.028) continue;
      m.color.getHSL(hsl); const green = hsl.h > 0.17 && hsl.h < 0.46 && hsl.s > 0.1, brown = hsl.h > 0.02 && hsl.h < 0.13 && hsl.l < 0.42 && hsl.s > 0.18, flat = h < 0.4 && w * d > 3, far = o.position.z < -8 || big > 14, V = far || wall === "rock" ? 0.1 : 0.05, seed = Math.round(o.position.x * 37 + o.position.z * 91);
      const T = [0.95, 1, 1.05, 0.9, 1.08].map((k) => shade(hex, k)), L = fineLayer(V), nx = Math.max(1, Math.round(w / V)), ny = Math.max(1, Math.round(h / V)), nz = Math.max(1, Math.round(d / V)); let f, x0 = 0, y0 = 0, z0 = 0;
      if (green && !flat && Math.min(w, h, d) > 0.3) {                      // a block of leaves becomes a round, rough one, a little larger, so the parts of a tree grow together
        const R = [w, h, d].map((q) => q * 0.62), cut = V < 0.1 && big > 1.6 ? 0.1 : V, B = fineLayer(cut); B.ball(0, 0, 0, ...R, (a, b, c) => (hash(a, b, c + seed) > 0.955 ? shade(hex, 1.25) : T[Math.floor(hash(a, b, c) * 5)]), 0.28); const q = B.mesh(THREE, { under: true }); o.geometry.dispose?.(); o.geometry = q.geometry;
      } else {
        if (nx * ny + ny * nz + nx * nz > 90000) continue;
        if (flat) { const pave = ground === "paving", s2 = 7; f = pave ? (x, y, z) => { const r = Math.floor(z / s2), u = x + (r & 1) * 4; return md(u, 9) === 0 || md(z, s2) === 0 ? shade(hex, 0.82) : T[Math.floor(hash(Math.floor(u / 9), r, seed) * 5)]; } : (x, y, z) => { const q = hash(x >> 2, z >> 2, seed) * 0.6 + hash(x >> 1, z >> 1, seed + 1) * 0.4; return T[q < 0.3 ? 0 : q < 0.72 ? 1 : 2]; }; }
        else if (brown || Math.min(w, d) < 0.13 && h < 0.13) { const along = w >= h && w >= d ? 0 : h >= d ? 1 : 2; f = (x, y, z) => { const q = [x, y, z], u = q[along], v = along === 0 ? y + z : along === 1 ? x + z : x + y, plank = v >> 2; return big > 0.9 && md(v, 4) === 0 ? shade(hex, 0.86) : T[Math.floor(hash(plank, (u + Math.floor(hash(plank, 3, seed) * 9)) >> 3, seed) * 3)]; }; }
        else if (wall === "rock") { const dip = seed % 5 - 2; f = (x, y, z) => { const lay = Math.floor((y + ((x + z) * dip) / 9) / 3), q = hash(lay, seed, 3); return hash((x + z) >> 2, y >> 1, seed) > 0.94 ? shade(hex, 0.78) : q > 0.8 ? shade(hex, 0.87) : q < 0.18 ? shade(hex, 1.1) : T[Math.floor(hash(lay, (x + z) >> 3, seed) * 5)]; }; }   // bare rock: layers, tipped a little, with cracks
        else if (wall === "stone") { f = (x, y, z) => { const r = Math.floor(y / 6), u = x + z + (r & 1) * 6 + Math.floor(hash(r, 1, seed) * 3), n = 11; return md(u, n) === 0 || md(y, 6) === 0 ? shade(hex, 0.86) : T[Math.floor(hash(Math.floor(u / n), r, seed) * 5)]; }; }
        else { f = (x, y, z) => { const u = x + z, Y = y * V, old = hash(Math.floor(u / 14), Math.floor(y / 9), seed) > 0.86 && hash(u >> 1, y >> 1, seed) > 0.25; if (Y < 0.12 && h > 1.4) return shade(hex, 0.8); if (old && h > 1.4) return md(y, 3) === 0 || md(u + (Math.floor(y / 3) & 1) * 3, 6) === 0 ? shade(hex, 0.84) : hash(Math.floor(u / 6), Math.floor(y / 3), seed) > 0.5 ? shade(hex, 0.93) : shade(hex, 0.97); const q = hash(u >> 3, y >> 3, seed) * 0.65 + hash(u >> 1, y >> 1, seed + 2) * 0.35; return q < 0.22 ? shade(hex, 0.965) : q > 0.8 ? shade(hex, 1.03) : T[1]; }; }
        for (let x = 0; x < nx; x++) for (let y = 0; y < ny; y++) for (let z = 0; z < nz; z++) if (x === 0 || y === 0 || z === 0 || x === nx - 1 || y === ny - 1 || z === nz - 1) L.set(x, y, z, f(x, y, z));
        const q = L.mesh(THREE, { under: true }); q.geometry.translate(-nx * V / 2, -ny * V / 2, -nz * V / 2); q.geometry.scale(w / (nx * V), h / (ny * V), d / (nz * V)); o.geometry.dispose?.(); o.geometry = q.geometry;
      }
      o.geometry.parameters = g; o.material = new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true, fog: m.fog }); done.push(o);
    }
    return done;
  };

  return { donkeyVox, donkeyIn, horseIn, dress, liveWater, waterMat, drain, meadow, palmVox, desertRange, farRange, farHill, riverBank, plantVox, again, hash, toward, boxer, sun, fineLayer, aside, mix, pick, ashlar, heldVox, putBack, asProp, treeVox, cypressVox, oliveVox, jarVox, soupVox, wellVox, CREAM, WARM, ROOF, LEAF, BLOOM };
  })();
})(typeof window !== "undefined" ? window : globalThis);
